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
    async click(selector) {
        const ok = await this.eval(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return false; el.scrollIntoView({block:'center'}); el.click(); return true; })()`);
        if (!ok) throw new Error('Missing clickable selector: ' + selector);
        await sleep(60);
    }
}

let assertions = 0;
function check(cond, msg) {
    assertions++;
    if (!cond) throw new Error('Assertion failed: ' + msg);
}

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mirna-clockstudio-chrome-'));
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
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url });
    for (let i = 0; i < 40; i++) {
        if (await cdp.eval('typeof app !== "undefined" && typeof ClockGame !== "undefined"')) break;
        await sleep(150);
    }

    const shot = async (name) => {
        if (process.env.CAPTURE_SHOTS !== '1') return;
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(`/tmp/ck_${name}.png`, Buffer.from(data, 'base64'));
    };

    // 1. Open Dutch Clock & Time Studio Hub
    await cdp.eval('localStorage.clear(); app.startClockGame();');
    await sleep(450);
    check(await cdp.eval('document.querySelector("#view-clock-game").classList.contains("active")'), 'Clock Studio view activates');
    check(await cdp.eval('document.querySelectorAll("#view-clock-game .ck-world-card").length === 5'), 'Hub displays all 5 Dutch clock worlds');
    await shot('hub_laptop');

    // 2. World 1: Gear & Sky Lab (real pointer drag to 9 o'clock = :45 -> updates Arabic phrase & 24h toggle!)
    await cdp.click('[data-ck-action="go-mode"][data-ck-val="lab"]');
    await cdp.eval(`(() => {
        const svg = document.querySelector('[data-ck-dial]');
        const r = svg.getBoundingClientRect();
        // Drag pointer to the left side of the dial (9 o'clock = 45 minutes!)
        svg.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + 20, clientY: r.top + r.height / 2 }));
        window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    })()`);
    await sleep(70);
    check(await cdp.eval('document.querySelector(".ck-arabic-phrase").textContent.includes("إِلّا رُبْعاً")'), 'Pointer dragging minute hand to 9 o\'clock displays "إِلّا رُبْعاً"');
    await cdp.click('[data-ck-action="toggle-24h"]');
    await cdp.click('[data-ck-action="jump-time"][data-ck-h="16"][data-ck-m="45"]');
    check(await cdp.eval('document.querySelector(".ck-digital-time").textContent.includes("16:45")'), '24h mode displays 16:45 for afternoon play time');
    await shot('lab_laptop');

    // 3. World 2: Level 3 ("وَرُبْع وَإِلّا رُبْعاً") -> Set hands + Check diagnostic + Solve Read task
    await cdp.click('[data-ck-action="go-mode"][data-ck-val="levels"]');
    await cdp.click('[data-ck-action="start-level"][data-ck-val="3"]');
    // Task 1 of Level 3 is 3:15 -> tap +1h three times & +15m once
    await cdp.click('[data-ck-action="nudge-time"][data-ck-val="60"]');
    await cdp.click('[data-ck-action="nudge-time"][data-ck-val="60"]');
    await cdp.click('[data-ck-action="nudge-time"][data-ck-val="60"]');
    await cdp.click('[data-ck-action="nudge-time"][data-ck-val="15"]');
    await cdp.click('[data-ck-action="level-check-set"]');
    check(await cdp.eval('document.querySelector(".ck-banner.ok") !== null'), 'Level 3 accepts 3:15 set via tactile hand controls');
    await cdp.click('[data-ck-action="level-next"]'); // Task 2: Read 7:15
    await cdp.click('[data-ck-action="level-pick-read"][data-ck-val="1"]');
    check(await cdp.eval('document.querySelector(".ck-banner.ok") !== null'), 'Level 3 Read task accepts exact match');
    // Task 3: 3:45 (الرابعة إلّا ربعاً) — verify "إلّا ربع" trap diagnostic catches 4:45!
    await cdp.click('[data-ck-action="level-next"]');
    await cdp.click('[data-ck-action="nudge-time"][data-ck-val="60"]');
    await cdp.click('[data-ck-action="nudge-time"][data-ck-val="60"]');
    await cdp.click('[data-ck-action="nudge-time"][data-ck-val="60"]');
    await cdp.click('[data-ck-action="nudge-time"][data-ck-val="60"]');
    await cdp.click('[data-ck-action="nudge-time"][data-ck-val="15"]');
    await cdp.click('[data-ck-action="nudge-time"][data-ck-val="15"]');
    await cdp.click('[data-ck-action="nudge-time"][data-ck-val="15"]');
    await cdp.click('[data-ck-action="level-check-set"]');
    check(await cdp.eval('document.querySelector(".ck-banner.warn").textContent.includes("فَخِّ «إِلّا»")'), 'Smart Dutch coach catches 4:45 trap when asked for الرابعة إلّا ربعاً');
    await shot('level_laptop');

    // 4. World 3: Speed Blitz Arcade with Live Ring Timer (answer 3 streak -> verify score + stop cleanly)
    await cdp.click('[data-ck-action="go-mode"][data-ck-val="hub"]');
    await cdp.click('[data-ck-action="go-mode"][data-ck-val="blitz"]');
    await cdp.click('[data-ck-action="blitz-start"]');
    await cdp.click('[data-ck-action="blitz-pick"][data-ck-val="1"]');
    await cdp.click('[data-ck-action="blitz-pick"][data-ck-val="1"]');
    await cdp.click('[data-ck-action="blitz-pick"][data-ck-val="1"]');
    check(await cdp.eval('document.querySelector(".ck-blitz-bar").textContent.includes("٣") && document.querySelector(".ck-banner.ok").textContent.includes("+٣ ثَوانٍ")'), 'Blitz awards +3 bonus seconds on 3-in-a-row streak');
    await shot('blitz_laptop');
    await cdp.click('[data-ck-action="blitz-stop"]');
    check(await cdp.eval('JSON.parse(localStorage.getItem("mirna_dutch_clock_v1")).bestBlitz >= 3'), 'Best Blitz score persists in localStorage');

    // 5. World 4: Dutch NS Railway Station Clock (NS Stationsklok)
    await cdp.click('[data-ck-action="go-mode"][data-ck-val="hub"]');
    await cdp.click('[data-ck-action="go-mode"][data-ck-val="train"]');
    await cdp.click('[data-ck-action="train-pick"][data-ck-val="١٥ دَقيقَة"]');
    check(await cdp.eval('document.querySelector(".ck-banner.ok") !== null'), 'NS Train countdown mission succeeds');
    await shot('train_laptop');

    // 6. World 5: Real Visual Dutch Classroom Time Timer (ticks live!)
    await cdp.click('[data-ck-action="go-mode"][data-ck-val="hub"]');
    await cdp.click('[data-ck-action="go-mode"][data-ck-val="timer"]');
    await cdp.click('[data-ck-action="timer-preset"][data-ck-val="10"]');
    check(await cdp.eval('document.querySelector(".ck-timer-readout").textContent.trim() === "10:00"'), 'Visual Time Timer sets 10:00 preset');
    await cdp.click('[data-ck-action="timer-start"]');
    await sleep(1150);
    check(await cdp.eval('document.querySelector(".ck-timer-readout").textContent.trim() !== "10:00"'), 'Visual Time Timer counts down live every second');
    await shot('timer_laptop');
    await cdp.click('[data-ck-action="timer-pause"]');

    // Dismiss any level-up celebration modal
    await cdp.eval('(() => { const m = document.getElementById("feedback-modal"); if (m) m.classList.add("hidden"); })()');

    // 7. Responsive audit across 8 Mobile, Tablet & Laptop viewports (ZERO horizontal overflow!)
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
        for (const m of ['hub', 'lab', 'levels', 'blitz', 'train', 'timer', 'diploma']) {
            if (m !== 'hub' && m !== 'diploma') {
                const back = await cdp.eval('document.querySelector(\'[data-ck-action="go-mode"][data-ck-val="hub"]\') !== null');
                if (back) await cdp.click('[data-ck-action="go-mode"][data-ck-val="hub"]');
            }
            const hasTarget = await cdp.eval(`document.querySelector('[data-ck-action="go-mode"][data-ck-val="${m}"]') !== null`);
            if (hasTarget) await cdp.click(`[data-ck-action="go-mode"][data-ck-val="${m}"]`);
            const overflow = await cdp.eval('document.documentElement.scrollWidth - window.innerWidth');
            check(overflow <= 2, `Zero horizontal overflow at ${w}x${h} on mode=${m} (overflow=${overflow}px)`);
            if (w === 768 && m === 'lab') { await cdp.eval('window.scrollTo(0, 0);'); await sleep(60); await shot('lab_tablet'); }
            if (w === 390 && m === 'hub') { await cdp.eval('window.scrollTo(0, 0);'); await sleep(60); await shot('hub_phone'); }
            if (w === 390 && m === 'timer') { await cdp.eval('window.scrollTo(0, 0);'); await sleep(60); await shot('timer_phone'); }
        }
    }

    // 8. Clean exit back to Wonder Library Home
    await cdp.click('[data-ck-action="go-mode"][data-ck-val="hub"]');
    await cdp.click('[data-ck-action="exit-app"]');
    check(await cdp.eval('document.querySelector("#view-home").classList.contains("active")'), 'Exit returns cleanly to Wonder Library home');
    check(cdp.errors.length === 0, 'Zero browser exceptions: ' + cdp.errors.join('\n'));
    console.log(`Dutch Clock & Time Studio browser checks passed (${assertions} assertions across 8 viewports).`);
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
