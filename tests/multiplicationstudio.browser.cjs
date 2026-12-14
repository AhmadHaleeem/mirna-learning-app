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

const DUTCH_FORBIDDEN = /Klokdiploma|Hele uren|Halve uren|Kwartieren|Sprongen van 5|Analoog|Digitaal|Tijdsduur|Stationsklok|Time Timer|\bNS\b|هولند|هولَند|الهولند|الهُولَند|التوليب|التّوليب|الطّواحين|Woordtrap|Woordspin/i;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mirna-mult3d-chrome-'));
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
        if (await cdp.eval('typeof app !== "undefined" && typeof MultiplicationStudio !== "undefined" && typeof ClockGame !== "undefined"')) break;
        await sleep(150);
    }

    const shot = async (name) => {
        if (process.env.CAPTURE_SHOTS !== '1') return;
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(`/tmp/ms_${name}.png`, Buffer.from(data, 'base64'));
    };

    // 0. Verify ZERO Dutch words on Home & in Clock Studio!
    const homeText = await cdp.eval('document.getElementById("view-home").innerText');
    check(!DUTCH_FORBIDDEN.test(homeText), 'Home page contains ZERO Dutch words');

    await cdp.eval('localStorage.clear(); app.startClockGame();');
    await sleep(250);
    for (const cm of ['hub', 'lab', 'levels', 'blitz', 'train', 'timer', 'diploma']) {
        if (cm !== 'hub') {
            const exists = await cdp.eval(`document.querySelector('[data-ck-action="go-mode"][data-ck-val="${cm}"]') !== null`);
            if (exists) await cdp.click(`[data-ck-action="go-mode"][data-ck-val="${cm}"]`);
        }
        const ckText = await cdp.eval('document.getElementById("view-clock-game").innerText');
        check(!DUTCH_FORBIDDEN.test(ckText), `Clock Studio mode=${cm} contains ZERO Dutch words`);
        if (cm !== 'hub') {
            const back = await cdp.eval('document.querySelector(\'[data-ck-action="go-mode"][data-ck-val="hub"]\') !== null');
            if (back) await cdp.click('[data-ck-action="go-mode"][data-ck-val="hub"]');
        }
    }
    await cdp.click('[data-ck-action="exit-app"]');

    // 1. Open 3D Multiplication Studio Hub
    await cdp.eval('localStorage.clear(); app.loadMathMap();');
    await sleep(300);
    check(await cdp.eval('document.querySelector("#view-math-map").classList.contains("active")'), 'Multiplication Studio activates');
    check(await cdp.eval('document.querySelectorAll("#view-math-map .ms-world-card").length === 5'), 'Hub displays all 5 interactive worlds');
    check(await cdp.eval('document.querySelectorAll("#view-math-map .ms-table-chip").length === 10'), 'Hub displays quick chips for all 10 tables (1..10)');
    const hubText = await cdp.eval('document.getElementById("view-math-map").innerText');
    check(!DUTCH_FORBIDDEN.test(hubText), 'Multiplication Hub contains ZERO Dutch words');
    await shot('hub_laptop');

    // 2. World 1: 3D Isometric Tower Lab — split 7x8 -> verify 5x8=40 + 2x8=16, test 9x7 ghost minus row, test 3D rotate!
    await cdp.click('[data-ms-action="go-mode"][data-ms-val="lab"]');
    check(await cdp.eval('document.querySelectorAll("#view-math-map .ms-3d-svg polygon").length === 7 * 8 * 3'), '3D isometric tower draws 56 shaded 3-face cubes (168 polygons)');
    await cdp.click('[data-ms-action="lab-toggle-split"]');
    check(await cdp.eval('document.querySelector(".ms-3d-svg").textContent.includes("5 × 8 = 40") && document.querySelector(".ms-3d-svg").textContent.includes("+ 2 × 8 = 16")'), 'Smart Split visually slices 7x8 into 5x8=40 and 2x8=16');
    await shot('lab_split_laptop');
    // Test 9x7 ghost minus row!
    await cdp.click('[data-ms-action="lab-row"][data-ms-val="9"]');
    await cdp.click('[data-ms-action="lab-col"][data-ms-val="7"]');
    check(await cdp.eval('document.querySelector(".ms-3d-svg").textContent.includes("10 × 7 = 70") && document.querySelector(".ms-3d-svg").textContent.includes("− 1 × 7 = −7")'), 'Magic 9 Smart Split lifts ghost 10th row showing 70 - 7 = 63');
    await shot('lab_nine_laptop');
    // Test 3D Commutative Rotation!
    await cdp.click('[data-ms-action="lab-rotate"]');
    check(await cdp.eval('document.querySelector(".ms-eq-hero").textContent.trim() === "7 × 9 = 63"'), '3D Rotation proves commutativity (9x7 -> 7x9 = 63)');

    // 3. World 2: All 10 Tables Map -> Open Table 7 -> reveal 3D hint -> answer all 8 challenges including missing-factor detective!
    await cdp.click('[data-ms-action="go-mode"][data-ms-val="hub"]');
    await cdp.click('[data-ms-action="go-mode"][data-ms-val="tables"]');
    check(await cdp.eval('document.querySelectorAll("#view-math-map .ms-table-card").length === 10'), 'Tables map lists all 10 tables across 3 cognitive tiers');
    await cdp.click('[data-ms-action="open-table"][data-ms-val="7"]');
    await cdp.click('[data-ms-action="table-begin"]');
    await cdp.click('[data-ms-action="table-hint"]');
    check(await cdp.eval('document.querySelector(".ms-formula-card") !== null'), 'Live 3D Smart Split Hint reveals during table quest');
    await shot('table_quest_laptop');
    // Solve all 8 questions (factors [2, 3, 5, 4, 6, 7, 8, 9], missing factor at idx 3, 5, 7)
    const factors = [2, 3, 5, 4, 6, 7, 8, 9];
    for (let i = 0; i < factors.length; i++) {
        const isMissing = (i === 3 || i === 5 || i === 7);
        const ans = isMissing ? factors[i] : 7 * factors[i];
        await cdp.click(`[data-ms-action="table-pick"][data-ms-val="${ans}"]`);
        check(await cdp.eval('document.querySelector(".ms-banner.ok") !== null'), `Table 7 question #${i + 1} accepted`);
        await cdp.click('[data-ms-action="table-next"]');
    }
    check(await cdp.eval('JSON.parse(localStorage.getItem("mirna_multiplication_3d_v1")).completedTables["7"] === true'), 'Completing table 7 saves table seal in localStorage');

    // 4. World 3: Genius Tower-Splitter Studio (4 interactive steps on 7x8!)
    await cdp.click('[data-ms-action="go-mode"][data-ms-val="splitter"]');
    for (let step = 1; step <= 4; step++) {
        await cdp.click('[data-ms-action="split-pick"][data-ms-ok="1"]');
        check(await cdp.eval('document.querySelector(".ms-banner.ok") !== null'), `Splitter step ${step}/4 succeeded`);
    }
    check(await cdp.eval('JSON.parse(localStorage.getItem("mirna_multiplication_3d_v1")).splitSolved.s1 === true'), 'Tower-Splitter completion persists');
    await shot('splitter_laptop');

    // 5. World 4: Adaptive Speed Blitz with live ring timer & +3s streak bonus
    await cdp.click('[data-ms-action="go-mode"][data-ms-val="hub"]');
    await cdp.click('[data-ms-action="go-mode"][data-ms-val="blitz"]');
    await cdp.click('[data-ms-action="blitz-start"]');
    await cdp.click('[data-ms-action="blitz-pick"][data-ms-correct="1"]');
    await cdp.click('[data-ms-action="blitz-pick"][data-ms-correct="1"]');
    await cdp.click('[data-ms-action="blitz-pick"][data-ms-correct="1"]');
    check(await cdp.eval('document.querySelector(".ms-banner.ok").textContent.includes("+٣ ثَوانٍ")'), 'Blitz awards +3 bonus seconds on 3-in-a-row streak');
    await shot('blitz_laptop');
    await cdp.click('[data-ms-action="blitz-stop"]');
    check(await cdp.eval('JSON.parse(localStorage.getItem("mirna_multiplication_3d_v1")).bestBlitz >= 3'), 'Best Blitz score persists in localStorage');

    // 6. World 5: 10x10 Genius Mastery Heatmap (commutative twins lit + click cell -> 3D split preview!)
    await cdp.click('[data-ms-action="go-mode"][data-ms-val="heatmap"]');
    check(await cdp.eval('document.querySelectorAll("#view-math-map .ms-hm-cell").length === 100'), '10x10 Heatmap renders all 100 multiplication cells');
    check(await cdp.eval('document.querySelectorAll("#view-math-map .ms-hm-cell.mastered").length >= 2'), 'Heatmap lights up mastered facts and their commutative twins in emerald');
    await cdp.click('[data-ms-action="heat-cell"][data-ms-a="9"][data-ms-b="8"]');
    check(await cdp.eval('document.querySelector(".ms-eq-hero").textContent.trim() === "9 × 8 = 72"'), 'Clicking 9x8 cell in heatmap renders live 3D split tower for 9x8=72');
    await shot('heatmap_laptop');

    // Dismiss any level-up celebration modal
    await cdp.eval('(() => { const m = document.getElementById("feedback-modal"); if (m) m.classList.add("hidden"); })()');

    // 7. Responsive audit across 8 Mobile, Tablet & Laptop viewports (ZERO overflow + ZERO Dutch words!)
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
        for (const m of ['hub', 'lab', 'tables', 'splitter', 'blitz', 'heatmap', 'diploma']) {
            if (m !== 'hub' && m !== 'diploma') {
                const back = await cdp.eval('document.querySelector(\'[data-ms-action="go-mode"][data-ms-val="hub"]\') !== null');
                if (back) await cdp.click('[data-ms-action="go-mode"][data-ms-val="hub"]');
            }
            const hasTarget = await cdp.eval(`document.querySelector('[data-ms-action="go-mode"][data-ms-val="${m}"]') !== null`);
            if (hasTarget) await cdp.click(`[data-ms-action="go-mode"][data-ms-val="${m}"]`);
            const overflow = await cdp.eval('document.documentElement.scrollWidth - window.innerWidth');
            check(overflow <= 2, `Zero horizontal overflow at ${w}x${h} on mode=${m} (overflow=${overflow}px)`);
            const txt = await cdp.eval('document.getElementById("view-math-map").innerText');
            check(!DUTCH_FORBIDDEN.test(txt), `Zero Dutch words at ${w}x${h} on mode=${m}`);
            if (w === 768 && m === 'lab') { await cdp.eval('window.scrollTo(0, 0);'); await sleep(60); await shot('lab_tablet'); }
            if (w === 390 && m === 'hub') { await cdp.eval('window.scrollTo(0, 0);'); await sleep(60); await shot('hub_phone'); }
            if (w === 390 && m === 'heatmap') { await cdp.eval('window.scrollTo(0, 0);'); await sleep(60); await shot('heatmap_phone'); }
        }
    }

    // 8. Clean exit back to Wonder Library Home
    await cdp.click('[data-ms-action="go-mode"][data-ms-val="hub"]');
    await cdp.click('[data-ms-action="exit-app"]');
    check(await cdp.eval('document.querySelector("#view-home").classList.contains("active")'), 'Exit returns cleanly to Wonder Library home');
    check(cdp.errors.length === 0, 'Zero browser exceptions: ' + cdp.errors.join('\n'));
    console.log(`3D Multiplication Architects Studio browser checks passed (${assertions} assertions across 8 viewports).`);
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
