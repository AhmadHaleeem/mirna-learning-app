const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

function exactCaseExists(relPath) {
    const clean = relPath.split(/[?#]/)[0];
    if (!clean || clean === './' || clean === '.') return true;
    const parts = clean.split('/').filter(Boolean);
    let cur = ROOT;
    for (const part of parts) {
        if (!fs.existsSync(cur)) return false;
        if (!fs.readdirSync(cur).includes(part)) return false;
        cur = path.join(cur, part);
    }
    return true;
}

function makeFakeCaches() {
    const buckets = new Map();
    const open = async name => {
        if (!buckets.has(name)) buckets.set(name, new Map());
        const map = buckets.get(name);
        return {
            async put(req, res) {
                const key = typeof req === 'string' ? req : req.url;
                map.set(key, res);
            },
            async match(req, opts = {}) {
                const key = typeof req === 'string' ? req : req.url;
                if (map.has(key)) return map.get(key);
                if (opts && opts.ignoreSearch) {
                    const bare = key.split('?')[0];
                    for (const [k, v] of map.entries()) {
                        if (k.split('?')[0] === bare) return v;
                    }
                }
                return undefined;
            }
        };
    };
    return {
        open,
        async keys() { return Array.from(buckets.keys()); },
        async delete(name) { return buckets.delete(name); },
        _buckets: buckets
    };
}

function loadServiceWorker(fetchImpl, originUrl = 'https://ahmadhaleeem.github.io/mirna-learning-app/sw.js') {
    const listeners = {};
    const caches = makeFakeCaches();
    let skipped = false;
    let claimed = false;

    const self = {
        location: { href: originUrl },
        addEventListener(type, fn) { listeners[type] = fn; },
        skipWaiting() { skipped = true; return Promise.resolve(); },
        clients: { claim() { claimed = true; return Promise.resolve(); } }
    };

    const FakeRequest = class {
        constructor(url, opts = {}) {
            this.url = typeof url === 'string' ? url : url.url;
            this.method = opts.method || 'GET';
            this.mode = opts.mode || 'cors';
            this.headers = new Map(Object.entries(opts.headers || {}));
        }
    };

    const FakeResponse = class {
        constructor(body, opts = {}) {
            this._body = body;
            this.status = opts.status || 200;
            this.ok = this.status >= 200 && this.status < 300;
            this.type = opts.type || 'basic';
            this.headers = new Map(Object.entries(opts.headers || {}));
        }
        clone() { return new FakeResponse(this._body, { status: this.status, type: this.type }); }
        async text() { return String(this._body ?? ''); }
    };

    const ctx = {
        self,
        caches,
        URL,
        Request: FakeRequest,
        Response: FakeResponse,
        fetch: fetchImpl || (async req => new FakeResponse(`body:${typeof req === 'string' ? req : req.url}`, { status: 200 })),
        console
    };

    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), ctx);
    return {
        listeners,
        caches,
        FakeRequest,
        FakeResponse,
        wasSkipped: () => skipped,
        wasClaimed: () => claimed
    };
}

test('manifest.json meets full installable PWA criteria with exact-case icons and shortcuts', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
    assert.equal(manifest.display, 'standalone');
    assert.equal(manifest.dir, 'rtl');
    assert.equal(manifest.lang, 'ar');
    assert.equal(manifest.theme_color, '#163e91');
    assert.equal(manifest.background_color, '#f1f5fd');
    assert.ok(manifest.icons.length >= 4, 'Must define 192 & 512 any + maskable icons');

    const has192Any = manifest.icons.some(i => i.sizes === '192x192' && i.purpose === 'any');
    const has512Any = manifest.icons.some(i => i.sizes === '512x512' && i.purpose === 'any');
    const has192Mask = manifest.icons.some(i => i.sizes === '192x192' && i.purpose === 'maskable');
    const has512Mask = manifest.icons.some(i => i.sizes === '512x512' && i.purpose === 'maskable');
    assert.ok(has192Any && has512Any && has192Mask && has512Mask, 'Must include any and maskable 192/512 PNG icons');

    for (const icon of manifest.icons) {
        assert.equal(exactCaseExists(icon.src), true, `Missing manifest icon: ${icon.src}`);
    }
    assert.ok(Array.isArray(manifest.shortcuts) && manifest.shortcuts.length >= 4, 'Must define 4 quick-launch PWA shortcuts');
    for (const sc of manifest.shortcuts) {
        assert.ok(sc.url.startsWith('./index.html?game='), `Shortcut URL should deep-link cleanly: ${sc.url}`);
    }
});

test('index.html enforces fast Core-First boot: only 2 render-blocking CSS files, all local scripts deferred, WebP hero preloaded', () => {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

    // Count render-blocking local stylesheets (excluding media="print" async sheets)
    const linkTags = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)].map(m => m[0]);
    const blockingLocal = linkTags.filter(tag => !/media="print"/.test(tag) && !/https?:\/\//.test(tag));
    assert.equal(blockingLocal.length, 2, `Expected exactly 2 render-blocking CSS files, got ${blockingLocal.length}: ${blockingLocal.join(' | ')}`);
    assert.ok(blockingLocal[0].includes('css/style.css'));
    assert.ok(blockingLocal[1].includes('css/academyos.css'));

    // Ensure WebP hero preload & Apple touch icon exist on disk
    assert.ok(html.includes('href="images/academy_hero_campus.webp'), 'WebP hero preload missing');
    assert.equal(exactCaseExists('images/academy_hero_campus.webp'), true);
    assert.equal(exactCaseExists('icons/apple-touch-icon.png'), true);
    assert.equal(exactCaseExists('icons/favicon-32.png'), true);

    // Every local <script src=...> must be deferred, and external scripts must be async (never defer-blocking!)
    const scriptTags = [...html.matchAll(/<script\b[^>]*src="([^"]+)"[^>]*>/g)];
    const externalScripts = scriptTags.filter(m => /^https?:\/\//.test(m[1]));
    for (const [fullTag, src] of externalScripts) {
        assert.ok(/\basync\b/.test(fullTag) && !/\bdefer\b/.test(fullTag), `External CDN script must use async (never defer): ${src}`);
    }
    const localScripts = scriptTags.filter(m => !/^https?:\/\//.test(m[1]));
    assert.ok(localScripts.length >= 55, 'All curriculum modules must remain referenced');
    for (const [fullTag, src] of localScripts) {
        assert.ok(/\bdefer\b/.test(fullTag), `Script must use defer for non-blocking parse: ${src}`);
    }
    const firstSix = localScripts.slice(0, 6).map(m => m[1].split('?')[0]);
    assert.deepEqual(firstSix, [
        'js/data/academycatalog.js',
        'js/learning.js',
        'js/utils.js',
        'js/academyos.js',
        'js/pwa.js',
        'js/app.js'
    ], 'Core Academy Shell scripts must boot FIRST before game modules');
});

test('sw.js precache paths exist on disk, preserves songs/song-sw.js, caches offline, and handles SKIP_WAITING & WARM_ASSETS', async () => {
    const swCode = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
    const pathsBlock = swCode.match(/const CORE_SHELL_PATHS = \[([\s\S]*?)\];/);
    assert.ok(pathsBlock, 'CORE_SHELL_PATHS must exist in sw.js');
    const paths = [...pathsBlock[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
    assert.ok(paths.length >= 12);
    for (const p of paths) {
        assert.equal(exactCaseExists(p), true, `Missing sw.js precache asset: ${p}`);
    }

    let online = true;
    const sw = loadServiceWorker(async req => {
        if (!online) throw new Error('offline');
        const url = typeof req === 'string' ? req : req.url;
        return new sw.FakeResponse(`fresh:${url}`, { status: 200 });
    });

    // 1. Install precaches core shell
    let waitP = null;
    sw.listeners.install({ waitUntil(p) { waitP = p; } });
    await waitP;
    const versionMatch = swCode.match(/const VERSION = '([^']+)'/);
    const shellBucket = sw.caches._buckets.get(`mirna-academy-shell-${versionMatch[1]}`);
    assert.ok(shellBucket && shellBucket.size >= 12, 'Install must precache core shell assets');

    // 2. Activate removes old mirna-academy-* caches ONLY, leaving mirna-song-fayhaa-v1 untouched!
    await sw.caches.open('mirna-academy-shell-old');
    await sw.caches.open('mirna-song-fayhaa-v1');
    sw.listeners.activate({ waitUntil(p) { waitP = p; } });
    await waitP;
    assert.equal(sw.wasClaimed(), true);
    assert.equal(sw.caches._buckets.has('mirna-academy-shell-old'), false, 'Old academy cache must be pruned');
    assert.equal(sw.caches._buckets.has('mirna-song-fayhaa-v1'), true, 'Song Garden SW cache must NEVER be deleted');

    // 3. /songs/ requests must be bypassed completely
    let responded = false;
    sw.listeners.fetch({
        request: new sw.FakeRequest('https://ahmadhaleeem.github.io/mirna-learning-app/songs/al-fayhaa.html', { mode: 'navigate' }),
        respondWith() { responded = true; }
    });
    assert.equal(responded, false, 'Root sw.js must bypass /songs/ so songs/song-sw.js owns it');

    // 4. Offline navigation falls back seamlessly to cached index.html
    online = false;
    let navPromise = null;
    sw.listeners.fetch({
        request: new sw.FakeRequest('https://ahmadhaleeem.github.io/mirna-learning-app/index.html?source=pwa', { mode: 'navigate' }),
        respondWith(p) { navPromise = p; }
    });
    assert.ok(navPromise, 'Navigation should be handled');
    const navRes = await navPromise;
    assert.equal(navRes.status, 200);
    assert.ok((await navRes.text()).includes('index.html'));

    // 5. WARM_ASSETS caches same-origin static files & ignores foreign/songs URLs
    online = true;
    const portMessages = [];
    sw.listeners.message({
        data: {
            type: 'WARM_ASSETS',
            urls: [
                'css/sentencetheater.css?v=20261215jar2',
                'js/games/sentencetheater.js?v=20261215jar2',
                'songs/al-fayhaa.html',
                'https://evil.example/script.js'
            ]
        },
        ports: [{ postMessage(msg) { portMessages.push(msg); } }],
        waitUntil(p) { waitP = p; }
    });
    await waitP;
    assert.equal(portMessages.length, 1);
    assert.equal(portMessages[0].ok, true);
    assert.equal(portMessages[0].total, 2, 'Only same-origin non-/songs/ static assets may be warmed');
    assert.equal(portMessages[0].cached, 2);

    // 6. SKIP_WAITING calls self.skipWaiting()
    sw.listeners.message({ data: { type: 'SKIP_WAITING' } });
    assert.equal(sw.wasSkipped(), true);
});
