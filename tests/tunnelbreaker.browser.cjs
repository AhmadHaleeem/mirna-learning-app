const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const types = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.webp': 'image/webp',
    '.json': 'application/json'
};
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const server = http.createServer((req, res) => {
    const clean = decodeURIComponent(req.url.split('?')[0]);
    const file = path.resolve(root, clean === '/' ? 'index.html' : clean.replace(/^\/+/, ''));
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404);
        res.end();
        return;
    }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
});

class CDP {
    constructor(ws) {
        this.ws = ws;
        this.id = 0;
        this.pending = new Map();
        this.errors = [];
        ws.addEventListener('message', event => {
            const msg = JSON.parse(event.data);
            if (msg.id && this.pending.has(msg.id)) {
                const { resolve, reject } = this.pending.get(msg.id);
                this.pending.delete(msg.id);
                if (msg.error) reject(new Error(msg.error.message));
                else resolve(msg.result);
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
    async click(selector) {
        const ok = await this.eval(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return false; el.scrollIntoView({block:'center'}); el.click(); return true; })()`);
        if (!ok) throw new Error('Missing clickable selector: ' + selector);
        await sleep(90);
    }
}

let assertions = 0;
function check(cond, msg) {
    assertions++;
    if (!cond) throw new Error('Assertion failed: ' + msg);
}

const DUTCH_FORBIDDEN = /Klokdiploma|Hele uren|Halve uren|Kwartieren|Sprongen|Analoog|Digitaal|Tijdsduur|Stationsklok|Time Timer|\bNS\b|هولند|هولَند|الهولند|Woordtrap|Woordspin/i;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mirna-tunnelbreaker-chrome-'));
let chrome, cdp;

(async () => {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const baseUrl = `http://127.0.0.1:${server.address().port}/index.html`;
    const chromeBin = [
        process.env.CHROME_PATH,
        '/usr/bin/google-chrome',
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser',
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    ].find(p => p && fs.existsSync(p));
    if (!chromeBin) throw new Error('Chrome binary not found');

    chrome = spawn(chromeBin, [
        '--headless=new',
        '--no-sandbox',
        '--disable-gpu',
        '--remote-debugging-port=0',
        `--user-data-dir=${profile}`,
        'about:blank'
    ], { stdio: ['ignore', 'ignore', 'pipe'] });

    const wsUrl = await new Promise((resolve, reject) => {
        let log = '';
        chrome.stderr.on('data', chunk => {
            log += chunk;
            const m = log.match(/DevTools listening on (ws:\/\/\S+)/);
            if (m) resolve(m[1]);
        });
        chrome.on('exit', code => reject(new Error(`Chrome exited ${code}: ${log}`)));
    });

    const list = await (await fetch(`http://${new URL(wsUrl).host}/json/list`)).json();
    const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
    await new Promise(resolve => ws.addEventListener('open', resolve));
    cdp = new CDP(ws);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: baseUrl });

    for (let i = 0; i < 40; i++) {
        if (await cdp.eval('typeof app !== "undefined" && typeof AcademyOS !== "undefined" && typeof TunnelBreaker !== "undefined" && document.querySelector(".aos-hero") !== null')) break;
        await sleep(100);
    }

    const shot = async (name) => {
        if (process.env.CAPTURE_SHOTS !== '1') return;
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(`/tmp/tb_${name}.png`, Buffer.from(data, 'base64'));
    };

    // Seed profile & mute audio for clean headless run
    await cdp.eval(`(() => {
        localStorage.setItem('mirna_userName', 'ميرنا');
        localStorage.removeItem('mirna_tunnel_breaker_v1');
        app.state.userName = 'ميرنا';
        app.isMuted = true;
        app.goHome();
    })()`);
    await sleep(150);

    // 1. Navigate to Logic & Games Faculty and verify Tunnel Breaker appears as flagship top card
    await cdp.click('[data-aos-action="open-faculty"][data-aos-id="logic"]');
    await sleep(120);
    const logicCount = await cdp.eval('document.querySelectorAll(".aos-course-card").length');
    check(logicCount === 6, `Logic & Games faculty lists all 6 games (got ${logicCount})`);
    const hasTBCard = await cdp.eval('document.querySelector("#academy-workspace").innerText.includes("مغامرة نفق المكعبات المضيء")');
    check(hasTBCard, 'Tunnel Breaker flagship card displays in Logic & Games faculty');

    // Launch Tunnel Breaker directly from the Games faculty card!
    await cdp.click('[data-aos-action="launch"][data-aos-id="tunnelBreaker"]');
    await sleep(220);

    check(await cdp.eval('document.getElementById("view-tunnel-breaker").classList.contains("active")'), 'Tunnel Breaker view is active');
    check(await cdp.eval('document.body.classList.contains("academy-immersive")'), 'Immersive full-screen focus mode enabled');
    check(await cdp.eval('(() => { const c = document.getElementById("tb-canvas"); return !!c && c.getBoundingClientRect().width >= 300; })()'), 'High-DPI Canvas rendered cleanly');

    const initState = await cdp.eval('TunnelBreaker.getState()');
    check(initState.levelId === 1 && initState.status === 'ready' && initState.totalBreakable > 400, 'Level 1 Classic Tunnel initialized cleanly');
    await shot('laptop_level1_ready');

    // 2. Launch ball along the glowing Emerald Laser Sight into Level 1 zigzag tunnel and verify real brick breaking!
    await cdp.click('[data-tb-action="launch"]');
    await cdp.click('[data-tb-action="turbo"]'); // Activate 2x cascade turbo!
    await sleep(1650); // Let ball thread zigzag tunnel and smash into upper brick ocean + prisms!

    const midState = await cdp.eval('TunnelBreaker.getState()');
    check(midState.status === 'playing', 'Game is actively playing after launch');
    check(midState.turbo === true, '2x Turbo toggle active');
    check(midState.remainingBreakable < midState.totalBreakable, `Ball threaded tunnel and broke real bricks (${midState.totalBreakable - midState.remainingBreakable} broken!)`);
    check(midState.score > 0, `Score increased from broken bricks (score=${midState.score})`);

    // Trigger Multi-ball & Fireball power-ups right inside the brick ocean for juicy action!
    await cdp.eval('TunnelBreaker.applyPowerup("multi"); TunnelBreaker.applyPowerup("fire");');
    const instantCascade = await cdp.eval('TunnelBreaker.getState()');
    check(instantCascade.ballsCount >= 3, `Multi-ball spawned extra balls immediately (balls=${instantCascade.ballsCount})`);
    await sleep(450);
    await shot('laptop_action');

    // 3. Switch themes live (Classic Screenshot Tribute + Rainbow + Sapphire) & Speed Modes
    await cdp.click('[data-tb-theme="classic"]');
    await sleep(120);
    check(await cdp.eval('TunnelBreaker.getState().themeId === "classic"'), 'Classic screenshot tribute theme activates live');
    await shot('laptop_classic_theme');

    await cdp.click('[data-tb-theme="rainbow"]');
    await sleep(100);
    check(await cdp.eval('TunnelBreaker.getState().themeId === "rainbow"'), 'Rainbow theme activates live');

    await cdp.click('[data-tb-speed="balanced"]');
    await sleep(80);
    check(await cdp.eval('TunnelBreaker.getState().speedMode === "balanced"'), 'Speed mode switches cleanly to balanced');

    // 4. Test Pause & Resume
    await cdp.click('[data-tb-action="pause"]');
    await sleep(80);
    check(await cdp.eval('TunnelBreaker.getState().paused === true && !document.getElementById("tb-stage-overlay").classList.contains("hidden")'), 'Pause overlay opens cleanly');
    await cdp.click('#tb-stage-overlay [data-tb-action="pause"]');
    await sleep(80);
    check(await cdp.eval('TunnelBreaker.getState().paused === false'), 'Resume closes pause overlay cleanly');

    // 5. Open 8-Level Tunnel Map Modal & switch to Level 2 (Twin Chimneys)
    await cdp.click('[data-tb-action="open-levels"]');
    await sleep(120);
    check(await cdp.eval('document.querySelectorAll(".tb-lvl-card").length === 8'), 'Levels modal renders all 8 tunnel worlds');
    await shot('laptop_levels_modal');

    await cdp.click('[data-tb-select-level="1"]');
    await sleep(140);
    check(await cdp.eval('TunnelBreaker.getState().levelId === 2 && TunnelBreaker.getState().status === "ready"'), 'Level 2 Twin Chimneys loads cleanly from modal');

    // Return to Level 1 sapphire theme for crisp Tablet & Phone visual checks
    await cdp.eval('TunnelBreaker.setTheme("sapphire"); TunnelBreaker.loadLevel(0, false);');
    await sleep(140);

    // 6. Full Responsive Audit across all 8 Viewports (320px .. 1440px)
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
        await sleep(90);
        const overflow = await cdp.eval('document.documentElement.scrollWidth - window.innerWidth');
        check(overflow <= 2, `Zero horizontal overflow at ${w}x${h} (overflow=${overflow}px)`);
        const canvasRect = await cdp.eval('(() => { const r = document.getElementById("tb-canvas").getBoundingClientRect(); return { w: r.width, h: r.height }; })()');
        check(canvasRect.w >= 240 && canvasRect.h >= 300, `Canvas remains crisp & playable at ${w}x${h} (${Math.round(canvasRect.w)}x${Math.round(canvasRect.h)})`);
        const txt = await cdp.eval('document.getElementById("view-tunnel-breaker").innerText');
        check(!DUTCH_FORBIDDEN.test(txt), `Zero Dutch words at ${w}x${h}`);

        if (w === 768) await shot('tablet');
        if (w === 390) await shot('phone');
    }

    // 7. Exit back to Academy OS Home cleanly
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp.click('[data-tb-action="exit"]');
    await sleep(150);
    check(await cdp.eval('document.getElementById("view-home").classList.contains("active") && !document.body.classList.contains("academy-immersive")'), 'Exit button restores Academy OS Home cleanly');

    // 8. Verify Direct Deep-Link (?game=breakout)
    await cdp.send('Page.navigate', { url: `${baseUrl}?game=breakout&level=3` });
    for (let i = 0; i < 40; i++) {
        if (await cdp.eval('typeof TunnelBreaker !== "undefined" && document.getElementById("view-tunnel-breaker").classList.contains("active")')) break;
        await sleep(100);
    }
    check(await cdp.eval('TunnelBreaker.getState().levelId === 3'), 'Deep-link ?game=breakout&level=3 launches Level 3 Royal Gem Vault directly');

    check(cdp.errors.length === 0, `Zero runtime exceptions (got: ${cdp.errors.join(' | ')})`);
    console.log(`✅ Tunnel Breaker Arcade E2E Browser Suite passed! (${assertions} assertions across 8 viewports, 0 runtime errors)`);
})().catch(err => {
    console.error('❌ Tunnel Breaker Browser Test Failed:', err);
    process.exitCode = 1;
}).finally(() => {
    try { cdp && cdp.ws.close(); } catch (e) {}
    try { chrome && chrome.kill('SIGKILL'); } catch (e) {}
    try { server.close(); } catch (e) {}
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch (e) {}
});
