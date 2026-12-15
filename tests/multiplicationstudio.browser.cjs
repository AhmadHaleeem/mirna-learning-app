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
        const ok = await this.eval(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return false; if (typeof el.scrollIntoView === 'function') el.scrollIntoView({block:'center'}); if (typeof el.click === 'function') el.click(); else el.dispatchEvent(new MouseEvent('click', { bubbles: true })); return true; })()`);
        if (!ok) throw new Error('Missing clickable selector: ' + selector);
        await sleep(60);
    }
}

let assertions = 0;
function check(cond, msg) {
    assertions++;
    if (!cond) throw new Error('Assertion failed: ' + msg);
}

const DUTCH_FORBIDDEN = /Klokdiploma|Hele uren|Halve uren|Kwartieren|Sprongen van 5|Analoog|Digitaal|Tijdsduur|Stationsklok|Time Timer|\bNS\b|هولند|هولَند|الهولند|الهُولَند|التوليب|التّوليب|الطّواحين|Woordtrap|Woordspin/i;
const SCARY_ALGEBRA = /\(\d+\s*×\s*\d+\)\s*[+−-]/;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mirna-calm-mult-chrome-'));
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
        if (await cdp.eval('typeof app !== "undefined" && typeof MultiplicationStudio !== "undefined"')) break;
        await sleep(150);
    }

    const shot = async (name) => {
        if (process.env.CAPTURE_SHOTS !== '1') return;
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(`/tmp/mw_${name}.png`, Buffer.from(data, 'base64'));
    };

    const verifyEquationsVisualOrder = async (ctx) => {
        const res = await cdp.eval(`(() => {
            const pills = Array.from(document.querySelectorAll('#view-math-map .mw-eq-pill'));
            for (const p of pills) {
                if (p.textContent.includes('؟')) return 'Arabic RTL question mark inside LTR pill';
                const parts = Array.from(p.children).map(el => el.getBoundingClientRect().left);
                for (let i = 1; i < parts.length; i++) {
                    if (parts[i] <= parts[i - 1]) return 'Visual order scrambled: ' + parts.join(',');
                }
            }
            return 'OK';
        })()`);
        check(res === 'OK', `Equation visual LTR check (${ctx}): ${res}`);
    };

    // 1. Open Magical Multiplication Kingdom Hub
    await cdp.eval('localStorage.clear(); app.loadMathMap();');
    await sleep(300);
    check(await cdp.eval('document.querySelector("#view-math-map").classList.contains("active")'), 'Multiplication Kingdom activates');
    check(await cdp.eval('document.querySelectorAll("#view-math-map .mw-world-tile").length === 10'), 'Hub displays all 10 living storybook worlds');
    check(await cdp.eval('document.querySelectorAll("#view-math-map .mw-studio-card").length === 3'), 'Hub displays 3 creative studios');
    const hubText = await cdp.eval('document.getElementById("view-math-map").innerText');
    check(!DUTCH_FORBIDDEN.test(hubText) && !SCARY_ALGEBRA.test(hubText), 'Hub has zero Dutch words and zero scary algebra');

    // 2. Open Table 4 (Butterflies World): Verify Manual Step-by-Step, Full 10-Row Board, AND Calm Guided Lesson Pacing!
    await cdp.click('[data-mw-action="open-world"][data-mw-val="4"]');
    await verifyEquationsVisualOrder('world-4-discover');
    check(await cdp.eval('document.querySelectorAll("#view-math-map .mw-table-row-btn").length === 10'), 'Full 10-row living table card renders all 10 facts');

    // Test manual Next/Prev step buttons + Addition Bridge explanation
    await cdp.click('[data-mw-action="song-next"]');
    check(await cdp.eval('document.querySelector(".mw-eq-b").textContent.trim() === "2" && document.querySelector(".mw-step-bridge").textContent.includes("4 + 4 = 8")'), 'Manual Next steps to 4 x 2 = 8 and explains 4 + 4 = 8 addition bridge');
    await cdp.click('[data-mw-action="song-prev"]');
    check(await cdp.eval('document.querySelector(".mw-eq-b").textContent.trim() === "1"'), 'Manual Prev returns cleanly to 4 x 1 = 4');

    // Test Calm Guided Song Lesson: must NOT rush past step 1 within 1.5s, and must enter Listen -> Repeat cue!
    await cdp.click('[data-mw-action="toggle-song"]');
    check(await cdp.eval('document.querySelector(".mw-coach-cue.listen") !== null'), 'Guided song starts with clear Listen cue');
    await sleep(1500);
    check(await cdp.eval('document.querySelector(".mw-eq-b").textContent.trim() === "1"'), 'Guided song is still calmly on Step 1 after 1.5s (no rushed 1.3s cutoff!)');
    await sleep(1000);
    check(await cdp.eval('document.querySelector(".mw-coach-cue.repeat") !== null'), 'Guided song transitions to Repeat-Aloud cue with visual progress bar');
    await shot('discover_calm_laptop');
    // Pause song cleanly
    await cdp.click('[data-mw-action="toggle-song"]');
    check(await cdp.eval('document.querySelector(".mw-coach-cue") === null'), 'Pausing guided song stops timer cleanly');

    // 3. Open Table 4 Star Mandala directly from World 4: verify Story Explainer, Tens/Ones Spotlight, Single-Step, and Calm Auto-Weave!
    await cdp.click('[data-mw-action="open-world-mandala"]');
    check(await cdp.eval('document.querySelector(".mw-story-explainer") !== null && document.querySelector(".mw-ones-spotlight") !== null'), 'Mandala renders plain-Arabic Story Explainer and Ones-Digit Spotlight');
    check(await cdp.eval('document.querySelectorAll(".mw-pattern-cell").length === 10'), 'Mandala renders 10-cell highlighted ones-digit pattern grid');

    // Test single-step forward 3 times to reach 4 x 3 = 12 -> verify Tens [1] + Ones [2] split!
    await cdp.click('[data-mw-action="mandala-step"]');
    await cdp.click('[data-mw-action="mandala-step"]');
    await cdp.click('[data-mw-action="mandala-step"]');
    check(await cdp.eval('document.querySelector(".mw-digit-box.tens .mw-digit-num").textContent.trim() === "1" && document.querySelector(".mw-digit-box.ones .mw-digit-num").textContent.trim() === "2"'), 'Mandala visually splits 4 x 3 = 12 into Tens [1] and glowing Ones [2]');
    await shot('mandala_spotlight_laptop');

    // Test Mandala Prev button
    await cdp.click('[data-mw-action="mandala-prev"]');
    check(await cdp.eval('document.querySelectorAll("#view-math-map .mw-mandala-svg line").length === 2'), 'Mandala Prev steps back 1 line cleanly');

    // Test Calm Mandala Auto-Weave: reset, start auto, and assert after 1.5s it has drawn ONLY 1 line (proving old 420ms blur is 100% gone!)
    await cdp.click('[data-mw-action="mandala-reset"]');
    await cdp.click('[data-mw-action="mandala-auto"]');
    await sleep(1500);
    check(await cdp.eval('document.querySelectorAll("#view-math-map .mw-mandala-svg line").length === 1'), 'Calm Mandala Auto-Weave stays on Step 1 after 1.5s instead of zipping 4 lines in 1.5s');
    await cdp.click('[data-mw-action="mandala-auto"]'); // Pause auto

    // Complete Table 3 Mandala via direct node taps to verify interactive completion still works
    await cdp.click('[data-mw-action="mandala-table"][data-mw-val="3"]');
    for (const digit of [3, 6, 9, 2, 5, 8, 1, 4, 7, 0]) {
        await cdp.click(`[data-mw-action="mandala-tap"][data-mw-digit="${digit}"]`);
    }
    check(await cdp.eval('JSON.parse(localStorage.getItem("mirna_multiplication_worlds_v2")).mandalaDone["3"] === true'), 'Completed Mandala persists');

    // 4. World 4 Bubbles -> Numpad -> Crown flow
    await cdp.click('[data-mw-action="go-mode"][data-mw-val="hub"]');
    await cdp.click('[data-mw-action="open-world"][data-mw-val="4"]');
    await cdp.click('[data-mw-action="world-phase"][data-mw-val="bubbles"]');
    for (let i = 0; i < 8; i++) {
        await cdp.click('[data-mw-action="bubble-pop"][data-mw-ok="1"]');
        await cdp.click('[data-mw-action="bubble-next"]');
    }
    for (let i = 0; i < 6; i++) {
        const answerStr = await cdp.eval(`(() => {
            const a = Number(document.querySelector('.mw-eq-a').textContent);
            const b = Number(document.querySelector('.mw-eq-b').textContent);
            return String(a * b);
        })()`);
        for (const digit of answerStr) {
            await cdp.click(`[data-mw-action="numpad-key"][data-mw-val="${digit}"]`);
        }
        await cdp.click('[data-mw-action="numpad-submit"]');
        await cdp.click('[data-mw-action="numpad-next"]');
    }
    check(await cdp.eval('JSON.parse(localStorage.getItem("mirna_multiplication_worlds_v2")).crownedWorlds["4"] === true'), 'Completing World 4 awards golden crown');

    // 5. Studio 3 (10-Fingers) & Studio 4 (Memory Match)
    await cdp.click('[data-mw-action="go-mode"][data-mw-val="hub"]');
    await cdp.click('[data-mw-action="go-mode"][data-mw-val="fingers"]');
    await cdp.click('[data-mw-action="finger-tap"][data-mw-val="7"]');
    check(await cdp.eval('document.querySelector(".mw-eq-res").textContent.trim() === "63"'), 'Tapping Finger #7 displays 9 x 7 = 63');

    await cdp.click('[data-mw-action="go-mode"][data-mw-val="hub"]');
    await cdp.click('[data-mw-action="go-mode"][data-mw-val="memory"]');
    check(await cdp.eval('document.querySelectorAll("#view-math-map .mw-mem-card").length === 12'), 'Memory Match deals 12 flip-cards');

    // Dismiss any app level-up modal
    await cdp.eval('(() => { const m = document.getElementById("feedback-modal"); if (m) m.classList.add("hidden"); })()');

    // 6. Responsive Audit across 8 Mobile, Tablet & Laptop viewports (320px..1440px)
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
        for (const m of ['hub', 'mandala', 'fingers', 'memory']) {
            const back = await cdp.eval('document.querySelector(\'[data-mw-action="go-mode"][data-mw-val="hub"]\') !== null');
            if (back) await cdp.click('[data-mw-action="go-mode"][data-mw-val="hub"]');
            if (m !== 'hub') await cdp.click(`[data-mw-action="go-mode"][data-mw-val="${m}"]`);

            const overflow = await cdp.eval('document.documentElement.scrollWidth - window.innerWidth');
            check(overflow <= 2, `Zero horizontal overflow at ${w}x${h} on mode=${m} (overflow=${overflow}px)`);
            const txt = await cdp.eval('document.getElementById("view-math-map").innerText');
            check(!DUTCH_FORBIDDEN.test(txt) && !SCARY_ALGEBRA.test(txt), `Pure Arabic & zero scary algebra at ${w}x${h} on mode=${m}`);
            await verifyEquationsVisualOrder(`${w}x${h}-${m}`);

            if (w === 390 && m === 'mandala') {
                await cdp.click('[data-mw-action="mandala-step"]');
                await cdp.click('[data-mw-action="mandala-step"]');
                await cdp.click('[data-mw-action="mandala-step"]');
                await cdp.eval('window.scrollTo(0, 0);');
                await sleep(80);
                await shot('mandala_phone_top');
                await cdp.eval('window.scrollTo(0, 460);');
                await sleep(80);
                await shot('mandala_phone_spotlight');
            }
        }
        if (w === 390) {
            await cdp.click('[data-mw-action="go-mode"][data-mw-val="hub"]');
            await cdp.click('[data-mw-action="open-world"][data-mw-val="4"]');
            await cdp.click('[data-mw-action="song-next"]');
            await cdp.click('[data-mw-action="song-next"]');
            const ov = await cdp.eval('document.documentElement.scrollWidth - window.innerWidth');
            check(ov <= 2, `Zero overflow on 390px phone World Discover (overflow=${ov}px)`);
            await cdp.eval('window.scrollTo(0, 0);');
            await sleep(80);
            await shot('discover_phone');
        }
    }

    // 7. Clean exit back to Wonder Library Home
    await cdp.click('[data-mw-action="go-mode"][data-mw-val="hub"]');
    await cdp.click('[data-mw-action="exit-app"]');
    check(await cdp.eval('document.querySelector("#view-home").classList.contains("active")'), 'Exit returns cleanly to Wonder Library home');
    check(cdp.errors.length === 0, 'Zero browser exceptions: ' + cdp.errors.join('\n'));
    console.log(`Magical Multiplication Kingdom calm-pacing browser checks passed (${assertions} assertions across 8 viewports).`);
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
