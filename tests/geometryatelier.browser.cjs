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

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mirna-atelier-chrome-'));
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
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 768, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url });
    for (let i = 0; i < 40; i++) {
        if (await cdp.eval('typeof app !== "undefined" && typeof GeometryAtelier !== "undefined"')) break;
        await sleep(150);
    }

    // 1. Open Geometry Atelier from the home Math realm
    await cdp.eval('localStorage.clear(); app.startGeometryAtelier();');
    await sleep(500);
    check(await cdp.eval('document.querySelector("#view-geometry-atelier").classList.contains("active")'), 'Atelier view activates');
    check(await cdp.eval('document.querySelectorAll("#view-geometry-atelier .ga-station-card").length === 4'), 'Home displays all 4 interactive training stations');

    // Optional visual verification screenshots in /tmp when CAPTURE_SHOTS=1
    const shot = async (name) => {
        if (process.env.CAPTURE_SHOTS !== '1') return;
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(`/tmp/ga_${name}.png`, Buffer.from(data, 'base64'));
    };
    await shot('home_tablet');

    // 2. Station 1: Live Blueprint Explorer (tap ع then م -> segment [ع م])
    await cdp.click('[data-ga-action="nav"][data-ga-val="blueprint"]');
    await cdp.eval(`(() => {
        document.querySelector('[data-ga-action="bp-point"][data-ga-val="ع"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
        document.querySelector('[data-ga-action="bp-point"][data-ga-val="م"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    })()`);
    await sleep(50);
    await cdp.click('[data-ga-action="bp-check"]');
    check(await cdp.eval('document.querySelector(".ga-feedback.ok") !== null'), 'Blueprint accepts valid segment [ع م]');
    await shot('blueprint_tablet');

    // 3. Station 2: 3D Polyhedra & Perpendicular Lines
    await cdp.click('[data-ga-action="nav"][data-ga-val="solids"]');
    await cdp.click('[data-ga-action="cube-paint"]');
    await cdp.click('[data-ga-action="cube-paint"]');
    await shot('cube_tablet');
    await cdp.click('[data-ga-action="cube-unfold"]');
    check(await cdp.eval('document.querySelector(".ga-3d-svg").textContent.includes("شبكة المكعب")'), 'Cube unfolds to 2D net');
    await cdp.click('[data-ga-action="solid-mode"][data-ga-val="cuboid"]');
    await cdp.click('[data-ga-action="cuboid-edges"]');
    await cdp.click('[data-ga-action="cuboid-edges"]');
    await cdp.click('[data-ga-action="cuboid-edges"]');
    check(await cdp.eval('document.querySelector("#view-geometry-atelier").textContent.includes("١٢ / ١٢")'), 'Cuboid highlights all 12 edges');
    await cdp.click('[data-ga-action="solid-mode"][data-ga-val="lines"]');
    await cdp.click('[data-ga-action="lines-preset"][data-ga-val="90"]');
    check(await cdp.eval('document.querySelector(".ga-3d-svg").textContent.includes("٤ زوايا طبوقة")'), 'Perpendicular lines show 4 congruent right angles');
    await shot('solids_tablet');

    // 4. Station 3: Origami Symmetry Fold Studio (face_square trap + left_triangle horizontal!)
    await cdp.click('[data-ga-action="nav"][data-ga-val="origami"]');
    await cdp.click('[data-ga-action="origami-pick"][data-ga-val="3"]'); // face_square
    await cdp.click('[data-ga-action="origami-axis"][data-ga-val="horizontal"]');
    await cdp.click('[data-ga-action="origami-fold"]');
    check(await cdp.eval('document.querySelector(".ga-feedback.warn") !== null'), 'Face-square rejects horizontal fold with clear visual feedback');
    await cdp.click('[data-ga-action="origami-axis"][data-ga-val="vertical"]');
    await cdp.click('[data-ga-action="origami-fold"]');
    check(await cdp.eval('document.querySelector(".ga-feedback.ok") !== null'), 'Face-square accepts vertical fold');
    await cdp.click('[data-ga-action="origami-pick"][data-ga-val="4"]'); // left_triangle
    await cdp.click('[data-ga-action="origami-axis"][data-ga-val="horizontal"]');
    await cdp.click('[data-ga-action="origami-fold"]');
    check(await cdp.eval('document.querySelector(".ga-feedback.ok") !== null'), 'Left-pointing triangle accepts horizontal fold');
    await shot('origami_tablet');

    // 5. Station 4: Court & Error Surgeon (s4 false statement + fix!)
    await cdp.click('[data-ga-action="nav"][data-ga-val="court"]');
    await cdp.click('[data-ga-action="court-tab"][data-ga-val="tf"]');
    await cdp.click('[data-ga-action="court-tf-step"][data-ga-val="1"]'); // tf2 (parallel lines false)
    await cdp.click('[data-ga-action="court-tf-mark"][data-ga-val="false"]');
    await cdp.click('[data-ga-action="court-tf-fix"][data-ga-val="لا يلتقيان أبداً"]');
    check(await cdp.eval('document.querySelector(".ga-feedback.ok") !== null && document.querySelector(".ga-fixed-highlight") !== null'), 'Error surgeon highlights and heals corrected statement');

    // 6. Station 5: Complete 35/35 Official Exam in the DOM
    await cdp.click('[data-ga-action="nav"][data-ga-val="exam"]');
    await cdp.eval(`(() => {
        const setSel = (sec, qid, val) => {
            const el = document.querySelector(\`select[data-ga-exam="\${sec}"][data-ga-qid="\${qid}"]\`);
            el.value = val;
            el.dispatchEvent(new Event('change', { bubbles: true }));
        };
        GeometryAtelier.EXAM_Q1_ITEMS.forEach(it => setSel('q1', it.id, it.correctText));
        GeometryAtelier.MCQ_QUESTIONS.forEach(q => {
            document.querySelector(\`[data-ga-action="exam-q2"][data-ga-qid="\${q.id}"][data-ga-val="\${q.correct}"]\`).click();
        });
        GeometryAtelier.SHAPE_ID_ITEMS.forEach(sh => setSel('q3', sh.id, sh.label));
        GeometryAtelier.TF_STATEMENTS.forEach(st => {
            const mark = st.isTrue ? 'true' : 'false';
            document.querySelector(\`[data-ga-action="exam-q4-mark"][data-ga-qid="\${st.id}"][data-ga-val="\${mark}"]\`).click();
            if (!st.isTrue) setSel('q4fix', st.id, st.correctFix);
        });
        GeometryAtelier.ORIGAMI_SHAPES.forEach(sh => setSel('q5', sh.id, sh.validAxes[0]));
    })()`);
    await sleep(80);
    await cdp.click('[data-ga-action="exam-submit"]');
    check(await cdp.eval('document.querySelector(".ga-result-score").textContent.includes("٣٥ / ٣٥")'), 'Exam awards exact 35/35 score in UI');
    check(await cdp.eval('document.querySelector(".ga-certificate") !== null'), 'Certificate renders after exam');
    check(await cdp.eval('JSON.parse(localStorage.getItem("mirna_geometry_atelier_v1")).bestExamScore === 35'), 'Best exam score 35 persists in localStorage');
    check(await cdp.eval('app.state.stars >= 10'), 'Perfect exam awards app stars via app.addReward');
    // Dismiss any level-up celebration modal before responsive screenshot pass
    await cdp.eval('const m = document.getElementById("feedback-modal"); if (m) m.classList.add("hidden");');

    // 7. Responsive layout audit across Phone, Tablet & Desktop viewports (zero horizontal overflow!)
    const viewports = [
        [320, 740, true],
        [360, 800, true],
        [390, 844, true],
        [768, 1024, true],
        [800, 1280, true],
        [1024, 768, false],
        [1280, 800, false],
        [1440, 900, false]
    ];
    for (const [w, h, mobile] of viewports) {
        await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
        for (const st of ['home', 'blueprint', 'solids', 'origami', 'court', 'exam']) {
            await cdp.click(`[data-ga-action="nav"][data-ga-val="${st}"]`);
            const overflow = await cdp.eval('document.documentElement.scrollWidth - window.innerWidth');
            check(overflow <= 2, `No horizontal overflow at ${w}x${h} on station=${st} (overflow=${overflow}px)`);
            if (w === 390 && st === 'origami') { await cdp.eval('window.scrollTo(0, 0);'); await sleep(60); await shot('origami_phone'); }
            if (w === 390 && st === 'blueprint') { await cdp.eval('window.scrollTo(0, 0);'); await sleep(60); await shot('blueprint_phone'); }
        }
    }

    // 8. Clean exit back to home
    await cdp.click('[data-ga-action="exit-app"]');
    check(await cdp.eval('document.querySelector("#view-home").classList.contains("active")'), 'Exit returns cleanly to home');
    check(cdp.errors.length === 0, 'Zero browser exceptions: ' + cdp.errors.join('\n'));
    console.log(`Geometry Atelier browser checks passed (${assertions} assertions across 8 viewports).`);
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
