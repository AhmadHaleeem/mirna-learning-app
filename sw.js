/* ==========================================================================
   Mirna Global Academy — Fast Progressive Web App Service Worker
   Subpath-safe (works at root or GitHub Pages subdirectory).
   Coexists cleanly with songs/song-sw.js (strictly bypasses /songs/ paths
   and only manages mirna-academy-* cache buckets).
   ========================================================================== */
'use strict';

const VERSION = '20261216prn1';
const SHELL_CACHE = `mirna-academy-shell-${VERSION}`;
const RUNTIME_CACHE = `mirna-academy-runtime-${VERSION}`;
const FONT_CACHE = 'mirna-academy-fonts-v1';
const VALID_CACHES = new Set([SHELL_CACHE, RUNTIME_CACHE, FONT_CACHE]);

const ROOT = new URL('./', self.location.href);
const ROOT_PATH = ROOT.pathname;
const SONGS_PREFIX = new URL('songs/', ROOT).pathname;

const CORE_SHELL_PATHS = [
    './',
    'index.html',
    'manifest.json',
    'css/style.css?v=20261028dockicons1',
    'css/academyos.css?v=20261216pwa1',
    'js/data/academycatalog.js?v=20261215vibrant1',
    'js/learning.js',
    'js/utils.js',
    'js/academyos.js?v=20261216pwa1',
    'js/pwa.js?v=20261216pwa1',
    'js/app.js?v=20261216pwa1',
    'images/academy_hero_campus.webp?v=20261216pwa1',
    'images/academy_hero_campus.jpg?v=20261215vibrant1',
    'icons/icon-192.png',
    'icons/icon-512.png',
    'icons/apple-touch-icon.png',
    'icons/favicon-32.png'
];

const CORE_SHELL_URLS = CORE_SHELL_PATHS.map(p => new URL(p, ROOT).href);
const INDEX_URL = new URL('index.html', ROOT).href;

function isFontOrigin(origin) {
    return origin === 'https://fonts.googleapis.com' || origin === 'https://fonts.gstatic.com';
}

function isCacheableStaticPath(pathname) {
    if (!pathname.startsWith(ROOT_PATH)) return false;
    const rel = pathname.slice(ROOT_PATH.length);
    return (
        rel === '' ||
        rel === 'index.html' ||
        rel === 'manifest.json' ||
        rel.startsWith('css/') ||
        rel.startsWith('js/') ||
        rel.startsWith('images/') ||
        rel.startsWith('icons/') ||
        rel.startsWith('audio/')
    );
}

/* ── INSTALL: Precache the lean Critical App Shell (~360 KB total) ──────── */
self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(SHELL_CACHE);
        await Promise.all(CORE_SHELL_URLS.map(async url => {
            try {
                const req = new Request(url, { cache: 'reload' });
                const res = await fetch(req);
                if (res && res.ok && res.status === 200) {
                    await cache.put(url, res);
                }
            } catch (err) {
                // Keep install resilient even if a single optional asset fails transiently
            }
        }));
    })());
});

/* ── ACTIVATE: Prune old mirna-academy-* caches ONLY (never touch song-sw) ─ */
self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        if (typeof caches !== 'undefined' && typeof caches.keys === 'function') {
            const keys = await caches.keys();
            await Promise.all(
                keys
                    .filter(k => k.startsWith('mirna-academy-') && !VALID_CACHES.has(k))
                    .map(k => caches.delete(k))
            );
        }
        await self.clients.claim();
    })());
});

/* ── MESSAGES: Instant update activation & throttled background offline warm ─ */
self.addEventListener('message', event => {
    const data = event.data || {};

    if (data.type === 'SKIP_WAITING') {
        self.skipWaiting();
        return;
    }

    if (data.type === 'WARM_ASSETS' && Array.isArray(data.urls)) {
        event.waitUntil((async () => {
            const runtime = await caches.open(RUNTIME_CACHE);
            const shell = await caches.open(SHELL_CACHE);
            const safeUrls = [];
            const seen = new Set();

            for (const raw of data.urls) {
                try {
                    const u = new URL(String(raw), ROOT);
                    if (u.origin !== ROOT.origin) continue;
                    if (u.pathname.startsWith(SONGS_PREFIX)) continue;
                    if (!isCacheableStaticPath(u.pathname)) continue;
                    if (seen.has(u.href)) continue;
                    seen.add(u.href);
                    safeUrls.push(u.href);
                } catch (e) {}
            }

            let cachedCount = 0;
            const BATCH = 4;
            for (let i = 0; i < safeUrls.length; i += BATCH) {
                const slice = safeUrls.slice(i, i + BATCH);
                await Promise.all(slice.map(async href => {
                    try {
                        if (await shell.match(href) || await runtime.match(href)) {
                            cachedCount++;
                            return;
                        }
                        const res = await fetch(href);
                        if (res && res.ok && res.status === 200) {
                            await runtime.put(href, res);
                            cachedCount++;
                        }
                    } catch (e) {}
                }));
            }

            if (event.ports && event.ports[0]) {
                event.ports[0].postMessage({
                    ok: true,
                    cached: cachedCount,
                    total: safeUrls.length,
                    version: VERSION
                });
            }
        })());
    }
});

/* ── FETCH STRATEGIES ─────────────────────────────────────────────────────── */
async function handleNavigation(request) {
    const shell = await caches.open(SHELL_CACHE);
    const runtime = await caches.open(RUNTIME_CACHE);

    try {
        const fresh = await fetch(request);
        if (fresh && fresh.ok && fresh.status === 200) {
            shell.put(INDEX_URL, fresh.clone()).catch(() => {});
            return fresh;
        }
        const fallback = (await shell.match(INDEX_URL)) || (await runtime.match(INDEX_URL));
        return fallback || fresh;
    } catch (err) {
        const cached = (await shell.match(request, { ignoreSearch: true }))
            || (await shell.match(INDEX_URL))
            || (await runtime.match(INDEX_URL));
        if (cached) return cached;
        throw err;
    }
}

async function handleStaticAsset(request) {
    const shell = await caches.open(SHELL_CACHE);
    const runtime = await caches.open(RUNTIME_CACHE);

    const cached = (await shell.match(request)) || (await runtime.match(request));
    const networkFetch = fetch(request)
        .then(res => {
            if (res && res.ok && res.status === 200 && res.type === 'basic') {
                runtime.put(request, res.clone()).catch(() => {});
            }
            return res;
        })
        .catch(() => null);

    if (cached) {
        // Instant 0ms return from cache + silent background update
        return cached;
    }

    const fresh = await networkFetch;
    if (fresh) return fresh;

    // Fallback: match ignoring version query string if offline
    const loose = (await shell.match(request, { ignoreSearch: true }))
        || (await runtime.match(request, { ignoreSearch: true }));
    if (loose) return loose;

    return new Response('', { status: 504, statusText: 'Offline' });
}

async function handleFontAsset(request) {
    const fontCache = await caches.open(FONT_CACHE);
    const cached = await fontCache.match(request);
    if (cached) return cached;

    try {
        const fresh = await fetch(request);
        if (fresh && (fresh.ok || fresh.type === 'opaque')) {
            fontCache.put(request, fresh.clone()).catch(() => {});
        }
        return fresh;
    } catch (err) {
        return new Response('', { status: 504, statusText: 'Offline font' });
    }
}

self.addEventListener('fetch', event => {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);

    // Leave dedicated Song Garden SW and standalone song page completely untouched
    if (url.origin === ROOT.origin && url.pathname.startsWith(SONGS_PREFIX)) {
        return;
    }
    if (req.referrer) {
        try {
            const refUrl = new URL(req.referrer);
            if (refUrl.origin === ROOT.origin && refUrl.pathname.startsWith(SONGS_PREFIX)) {
                return;
            }
        } catch (e) {}
    }

    // Bypass byte-range audio requests so native streaming works smoothly
    if (req.headers.has('range')) {
        return;
    }

    // Google Fonts: Cache-First (instant Cairo & Amiri online & offline)
    if (isFontOrigin(url.origin)) {
        event.respondWith(handleFontAsset(req));
        return;
    }

    // Ignore other cross-origin requests (CDN confetti, etc.)
    if (url.origin !== ROOT.origin) {
        return;
    }

    // HTML Navigations: Network-First with instant offline shell fallback
    if (req.mode === 'navigate' || url.pathname === ROOT_PATH || url.pathname === new URL(INDEX_URL).pathname) {
        event.respondWith(handleNavigation(req));
        return;
    }

    // Local static assets: Stale-While-Revalidate (instant repeat visits!)
    if (isCacheableStaticPath(url.pathname)) {
        event.respondWith(handleStaticAsset(req));
    }
});
