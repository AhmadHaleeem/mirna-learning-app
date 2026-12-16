const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json' };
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
        const r = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
        return r.result.value;
    }
    async click(selector) {
        const ok = await this.eval(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return false; el.scrollIntoView({block:'center'}); el.click(); return true; })()`);
        if (!ok) throw new Error(`Missing clickable element: ${selector}`);
        await sleep(90);
    }
}

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mirna-pronoun-academy-'));
let chrome, cdp, assertions = 0;
function check(cond, msg) { if (!cond) throw new Error(`Assertion failed: ${msg}`); assertions++; }

(async () => {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const url = `http://127.0.0.1:${server.address().port}/index.html?game=pronouns`;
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
        if (await cdp.eval('typeof PronounAcademy !== "undefined" && document.querySelector("#view-english-studio.active") !== null && document.querySelector(".pa-root") !== null')) break;
        await sleep(120);
    }
    await sleep(250);

    const shot = async (name) => {
        if (process.env.CAPTURE_SHOTS !== '1') return;
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(`/tmp/pa_${name}.png`, Buffer.from(data, 'base64'));
    };

    // 1. Level 1: Explorer & Magic Name Swap
    check(await cdp.eval('document.querySelectorAll(".pa-step-btn").length === 5'), 'All 5 progressive levels display in stepper');
    check(await cdp.eval('document.querySelectorAll(".pa-fam-chip").length === 7'), 'All 7 Pronoun <-> Possessive twin chips display');
    check(await cdp.eval('document.querySelector(".pa-scene-svg") !== null'), 'Montessori SVG ownership scene renders');

    await cdp.click('[data-pa-action="toggle-arabic"]');
    check(await cdp.eval('document.querySelector(".pa-ar-whisper") !== null'), 'Optional Arabic explanation whisper toggles on');
    await shot('level1_laptop');

    await cdp.click('[data-pa-action="select-family"][data-pa-val="you"]');
    check(await cdp.eval('document.querySelector(".pa-spotlight").textContent.includes("This is your pen.")'), 'Selecting You family shows "This is your pen."');

    // Solve Level 1B round 1 (I)
    await cdp.click('[data-pa-action="answer-subject"][data-pa-val="I"]');
    check(await cdp.eval('document.querySelector(".pa-feedback.ok") !== null'), 'Level 1B accepts "I" for Mirna speaking');
    await cdp.click('[data-pa-action="next-subject"]');
    await cdp.click('[data-pa-action="answer-subject"][data-pa-val="You"]');
    check(await cdp.eval('document.querySelector(".pa-feedback.ok") !== null'), 'Level 1B accepts "You" for friend in front');

    // 2. Level 2: Lost & Found Possessive Lab ("This is her book." & "This is your pen.")
    await cdp.click('[data-pa-action="set-level"][data-pa-val="possessive"]');
    check(await cdp.eval('document.querySelector(".pa-lost-stage").textContent.includes("Sara")'), 'Level 2 opens with Sara book ownership scene');
    await cdp.click('[data-pa-action="answer-possessive"][data-pa-val="his"]');
    check(await cdp.eval('document.querySelector(".pa-feedback.warn") !== null'), 'Level 2 gently coaches when picking his instead of her');
    await cdp.click('[data-pa-action="answer-possessive"][data-pa-val="her"]');
    check(await cdp.eval('document.querySelector(".pa-feedback.ok").textContent.includes("This is her book.")'), 'Level 2 celebrates "This is her book."');
    await shot('level2_possessive_laptop');

    await cdp.click('[data-pa-action="next-possessive"]');
    await cdp.click('[data-pa-action="answer-possessive"][data-pa-val="your"]');
    check(await cdp.eval('document.querySelector(".pa-feedback.ok").textContent.includes("This is your pen.")'), 'Level 2 celebrates "This is your pen."');

    // 3. Level 3: Sentence Builder Studio (with trap-word check!)
    await cdp.click('[data-pa-action="set-level"][data-pa-val="builder"]');
    // Mission b1: "This is my bag." (tiles: ['bag.', 'This', 'I', 'my', 'is'])
    // First test trap word "I": This(1), is(4), I(2), bag.(0)
    for (const idx of [1, 4, 2, 0]) await cdp.click(`[data-pa-action="bld-pick"][data-pa-val="${idx}"]`);
    await cdp.click('[data-pa-action="bld-check"]');
    check(await cdp.eval('document.querySelector(".pa-feedback.warn").textContent.includes("trap word")'), 'Level 3 catches trap word "I" in "This is I bag."');
    await cdp.click('[data-pa-action="bld-clear"]');
    // Now build correctly: This(1), is(4), my(3), bag.(0)
    for (const idx of [1, 4, 3, 0]) await cdp.click(`[data-pa-action="bld-pick"][data-pa-val="${idx}"]`);
    await cdp.click('[data-pa-action="bld-check"]');
    check(await cdp.eval('document.querySelector(".pa-feedback.ok").textContent.includes("This is my bag.")'), 'Level 3 accepts "This is my bag."');
    await shot('level3_builder_laptop');

    // 4. Level 4: Twin-Bridge Boss (WHO vs. WHOSE + Mistake Detective)
    await cdp.click('[data-pa-action="set-level"][data-pa-val="bridge"]');
    await cdp.click('[data-pa-action="br-pick-sub"][data-pa-val="I"]');
    await cdp.click('[data-pa-action="br-pick-pos"][data-pa-val="my"]');
    await cdp.click('[data-pa-action="br-check-pair"]');
    check(await cdp.eval('document.querySelector(".pa-feedback.ok").textContent.includes("I am Mirna. This is my bag.")'), 'Level 4 pair challenge passes');
    await shot('level4_bridge_laptop');

    await cdp.click('[data-pa-action="next-bridge"]'); // br2: fix "This is she book." -> her
    await cdp.click('[data-pa-action="br-pick-fix"][data-pa-val="her"]');
    check(await cdp.eval('document.querySelector(".pa-feedback.ok").textContent.includes("This is her book.")'), 'Level 4 Mistake Detective fixes "This is she book." -> "This is her book."');

    // 5. Level 5: Complete 16/16 Formal Mastery Exam & Diploma
    await cdp.click('[data-pa-action="set-level"][data-pa-val="exam"]');
    const totalQ = await cdp.eval('PronounAcademy.EXAM_QUESTIONS.length');
    check(totalQ === 16, 'Formal exam has 16 questions');
    for (let i = 0; i < totalQ; i++) {
        const correct = await cdp.eval(`PronounAcademy.EXAM_QUESTIONS[${i}].correct`);
        await cdp.click(`[data-pa-action="exam-pick"][data-pa-val=${JSON.stringify(correct)}]`);
        if (i < totalQ - 1) await cdp.click('[data-pa-action="exam-next"]');
    }
    await cdp.click('[data-pa-action="exam-submit"]');
    await sleep(120);
    await cdp.eval('(() => { const m = document.getElementById("feedback-modal"); const b = document.getElementById("feedback-btn"); if (m && !m.classList.contains("hidden") && b) b.click(); })()');
    await sleep(120);
    check(await cdp.eval('document.querySelector(".pa-diploma-banner") !== null'), '16/16 unlocks official Pronoun & Possessive Mastery Diploma');
    check(await cdp.eval('document.querySelector(".pa-report-card").textContent.includes("16 / 16")'), 'Report card shows 16 / 16 score');
    await shot('level5_diploma_laptop');

    // 6. Full Responsive Audit across 8 Viewports (320px..1440px)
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
        for (const lv of ['explore', 'possessive', 'builder', 'bridge', 'exam']) {
            await cdp.eval(`PronounAcademy.setLevel(${JSON.stringify(lv)}); window.scrollTo(0, 0);`);
            await sleep(40);
            const overflow = await cdp.eval('document.documentElement.scrollWidth - window.innerWidth');
            check(overflow <= 2, `Zero horizontal overflow at ${w}x${h} level=${lv} (overflow=${overflow}px)`);
        }
        if (w === 768) {
            await cdp.eval('PronounAcademy.setLevel("possessive"); window.scrollTo(0, 0);');
            await sleep(60);
            await shot('level2_tablet');
        }
        if (w === 390) {
            await cdp.eval('PronounAcademy.setLevel("explore"); window.scrollTo(0, 0);');
            await sleep(60);
            await shot('level1_phone');
        }
    }

    // 7. Clean Exit back to Academy Home
    await cdp.eval('app.exitEnglishStudio();');
    await sleep(120);
    check(await cdp.eval('document.querySelector("#view-home").classList.contains("active")'), 'Exit returns cleanly to Academy Home');
    check(cdp.errors.length === 0, 'Zero browser exceptions: ' + cdp.errors.join('\n'));
    console.log(`Pronoun & Possessive Mastery Academy browser checks passed (${assertions} assertions across 8 viewports).`);
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => {
    if (cdp) cdp.ws.close();
    if (chrome && chrome.exitCode === null) {
        const stopped = new Promise(resolve => chrome.once('exit', resolve));
        chrome.kill('SIGTERM');
        await Promise.race([stopped, sleep(3000)]);
    }
    server.close();
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch (e) {}
});
