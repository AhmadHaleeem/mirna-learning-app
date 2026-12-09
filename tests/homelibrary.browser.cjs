const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const server = http.createServer((req, res) => {
    const clean = decodeURIComponent(req.url.split('?')[0]);
    const file = path.resolve(root, clean === '/' ? 'index.html' : clean.replace(/^\/+/, ''));
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
});

class CDP {
    constructor(ws) {
        this.ws = ws; this.id = 0; this.pending = new Map(); this.errors = [];
        ws.addEventListener('message', event => {
            const msg = JSON.parse(event.data);
            if (msg.id && this.pending.has(msg.id)) {
                const { resolve, reject } = this.pending.get(msg.id); this.pending.delete(msg.id);
                if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
            } else if (msg.method === 'Runtime.exceptionThrown') {
                const d = msg.params.exceptionDetails;
                this.errors.push(d.exception?.description || d.text);
            }
        });
    }
    send(method, params = {}) {
        const id = ++this.id;
        return new Promise((resolve, reject) => {
            this.pending.set(id, { resolve, reject });
            this.ws.send(JSON.stringify({ id, method, params }));
        });
    }
    async eval(expression) {
        const res = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
        if (res.exceptionDetails) throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
        return res.result.value;
    }
}

let assertions = 0;
function check(cond, msg) {
    assertions++;
    if (!cond) throw new Error('Assertion failed: ' + msg);
}

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mirna-homelibrary-chrome-'));
let chrome, cdp;

(async () => {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const url = `http://127.0.0.1:${server.address().port}/index.html`;
    const chromeBin = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p));
    if (!chromeBin) throw new Error('Chrome binary not found');

    chrome = spawn(chromeBin, ['--headless=new', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
    const wsUrl = await new Promise((resolve, reject) => {
        let log = '';
        chrome.stderr.on('data', chunk => { log += chunk; const m = log.match(/DevTools listening on (ws:\/\/\S+)/); if (m) resolve(m[1]); });
        chrome.on('exit', code => reject(new Error(`Chrome exited ${code}: ${log}`)));
    });
    const list = await (await fetch(`http://${new URL(wsUrl).host}/json/list`)).json();
    const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
    await new Promise(resolve => ws.addEventListener('open', resolve));
    cdp = new CDP(ws);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url });
    for (let i = 0; i < 40; i++) {
        if (await cdp.eval('typeof app !== "undefined" && document.querySelector("#view-home") !== null')) break;
        await sleep(150);
    }

    // Set up Mirna's profile + last played so both Continue Banner & Daily Challenge display cleanly
    await cdp.eval(`(() => {
        const today = new Date().toISOString().split('T')[0];
        Utils.storage.set('lastDailyChest', today);
        localStorage.setItem('mirna_userName', 'ميرنا');
        localStorage.setItem('mirna_stars', '42');
        localStorage.setItem('mirna_streak', '5');
        app.state.userName = 'ميرنا';
        app.state.stars = 42;
        app.state.streak = 5;
        app.trackLastPlayed('geometryAtelier', false);
        app.goHome();
        app.updateUI();
        const chest = document.getElementById('daily-chest-popup');
        if (chest) chest.remove();
    })()`);
    await sleep(500);

    const shot = async (name) => {
        if (process.env.CAPTURE_SHOTS !== '1') return;
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(`/tmp/hl_${name}.png`, Buffer.from(data, 'base64'));
    };

    // 1. Verify Wonder Library Hero & Artwork loaded cleanly
    check(await cdp.eval('document.querySelector("#view-home").classList.contains("active")'), 'Home view is active');
    check(await cdp.eval('(() => { const img = document.querySelector(".wonder-hero-art img"); return !!img && img.complete && img.naturalWidth >= 800; })()'), 'Wonder Library hero illustration loaded cleanly');
    check(await cdp.eval('document.querySelectorAll("#view-home .hub-realm-box").length === 8'), 'All 8 library wings are present');
    check(await cdp.eval('!document.querySelector("#continue-banner").classList.contains("hidden")'), 'Continue playing ribbon displays when lastPlayed exists');
    await shot('laptop_top');

    // Scroll to Arabic & Math book-cover wings and capture
    await cdp.eval('document.getElementById("hub-math").scrollIntoView({ block: "start" });');
    await sleep(150);
    await shot('laptop_wings');
    await cdp.eval('window.scrollTo(0, 0);');
    await sleep(80);

    // 2. Test Smart Instant Search (Arabic normalized + English + empty state + clear)
    await cdp.eval(`(() => {
        const inp = document.getElementById('home-search-input');
        inp.value = 'هندسه';
        app.searchHomeGames(inp.value);
    })()`);
    await sleep(60);
    check(await cdp.eval('document.querySelectorAll("#view-home .hub-realm-box:not(.search-hidden)").length >= 1'), 'Normalized Arabic search "هندسه" finds Geometry wings');
    check(await cdp.eval('document.querySelector("#home-search-empty").classList.contains("hidden")'), 'Empty state stays hidden when matches exist');
    check(await cdp.eval('!document.querySelector("#home-search-clear").classList.contains("hidden")'), 'Search clear button becomes visible');

    await cdp.eval('app.searchHomeGames("Pronoun");');
    await sleep(60);
    check(await cdp.eval('!document.getElementById("hub-english").classList.contains("search-hidden")'), 'English search "Pronoun" surfaces English wing');

    await cdp.eval('app.searchHomeGames("كلمةغيرموجودةابدا123");');
    await sleep(60);
    check(await cdp.eval('!document.getElementById("home-search-empty").classList.contains("hidden")'), 'Unmatched query shows friendly empty state');

    await cdp.eval('app.clearHomeSearch();');
    await sleep(60);
    check(await cdp.eval('document.querySelectorAll("#view-home .hub-realm-box:not(.search-hidden):not(.is-hidden)").length === 8'), 'Clear search restores all 8 library wings');

    // 3. Test Library Wing Category Filter
    await cdp.eval('app.filterCategory("math");');
    await sleep(60);
    check(await cdp.eval('document.querySelectorAll("#view-home .hub-realm-box:not(.is-hidden)").length === 1 && !document.getElementById("hub-math").classList.contains("is-hidden")'), 'Filtering to Math shows only Math wing');
    await cdp.eval('app.filterCategory("all");');
    await sleep(60);
    check(await cdp.eval('document.querySelectorAll("#view-home .hub-realm-box:not(.is-hidden)").length === 8'), 'Filtering to All restores all 8 wings');

    // 4. Test Quick-Launch Bookmark opens Geometry Adventure & exits cleanly
    await cdp.eval('document.querySelector(".wonder-pick-btn.is-primary").click();');
    await sleep(150);
    check(await cdp.eval('document.querySelector("#view-geometry-atelier").classList.contains("active")'), 'Quick-launch bookmark opens Light & Paper Geometry Adventure');
    await cdp.eval('app.exitGeometryAtelier();');
    await sleep(150);
    check(await cdp.eval('document.querySelector("#view-home").classList.contains("active")'), 'Returning from game restores Wonder Library home cleanly');

    // 5. Responsive layout audit across 8 Mobile, Tablet & Laptop viewports (ZERO horizontal overflow!)
    const viewports = [
        [320, 740, true],
        [360, 800, true],
        [390, 844, true],
        [768, 1024, true],
        [820, 1180, true],
        [1024, 768, false],
        [1280, 800, false],
        [1440, 900, false]
    ];
    for (const [w, h, mobile] of viewports) {
        await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
        await cdp.eval('(() => { const c = document.getElementById("daily-chest-popup"); if (c) c.remove(); window.scrollTo(0, 0); })()');
        await sleep(80);
        const overflow = await cdp.eval('document.documentElement.scrollWidth - window.innerWidth');
        check(overflow <= 2, `Zero horizontal overflow at ${w}x${h} (overflow=${overflow}px)`);
        if (w === 768) await shot('tablet_top');
        if (w === 390) {
            await shot('phone_top');
            await cdp.eval('document.getElementById("hub-math").scrollIntoView({ block: "start" });');
            await sleep(80);
            await shot('phone_math');
        }
    }

    check(cdp.errors.length === 0, 'Zero browser exceptions: ' + cdp.errors.join('\n'));
    console.log(`Wonder Library Home browser checks passed (${assertions} assertions across 8 viewports).`);
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => {
    if (cdp) cdp.ws.close();
    if (chrome && chrome.exitCode === null) {
        const stopped = new Promise(resolve => chrome.once('exit', resolve));
        chrome.kill('SIGTERM');
        await Promise.race([stopped, sleep(3000)]);
        if (chrome.exitCode === null) chrome.kill('SIGKILL');
    }
    await new Promise(resolve => server.close(resolve));
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch (e) {}
});
