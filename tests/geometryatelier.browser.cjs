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

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mirna-lightpaper-chrome-'));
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

    const shot = async (name) => {
        if (process.env.CAPTURE_SHOTS !== '1') return;
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(`/tmp/ga2_${name}.png`, Buffer.from(data, 'base64'));
    };

    // 1. Living Island Map (6 glowing islands, zero text wall)
    await cdp.eval('localStorage.clear(); app.startGeometryAtelier();');
    await sleep(500);
    check(await cdp.eval('document.querySelector("#view-geometry-atelier").classList.contains("active")'), 'Adventure world activates');
    check(await cdp.eval('document.querySelectorAll("#view-geometry-atelier .ga-island").length === 6'), 'Map displays all 6 illustrated adventure islands');
    await shot('map_tablet');

    // 2. World 1: Laser Gates Sandbox + Live Lantern Map (Q1)
    await cdp.click('[data-ga-action="go-world"][data-ga-val="laser"]');
    await cdp.click('[data-ga-action="gate-mode"][data-ga-val="ray"]');
    check(await cdp.eval('document.querySelector(".ga-laser-svg").textContent.includes("نِصْفُ مُسْتَقِيم")'), 'Laser gate sandbox demonstrates ray [ ع م )');
    await cdp.click('[data-ga-action="gate-mode"][data-ga-val="dot"]');
    check(await cdp.eval('document.querySelector(".ga-laser-svg").textContent.includes("النُّقْطَةُ")'), 'Pencil-dot sandbox demonstrates point');
    await cdp.click('[data-ga-action="laser-to-missions"]');
    await cdp.eval(`(() => {
        document.querySelector('[data-ga-action="bp-point"][data-ga-val="ع"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
        document.querySelector('[data-ga-action="bp-point"][data-ga-val="م"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    })()`);
    await sleep(50);
    await cdp.click('[data-ga-action="bp-check"]');
    check(await cdp.eval('document.querySelector(".ga-banner.ok") !== null'), 'Lantern map accepts valid segment [ع م]');
    await shot('laser_tablet');

    // 3. World 2: Real Finger-Swipe Origami Slicer (face_square trap + left_triangle horizontal swipe!)
    await cdp.click('[data-ga-action="go-world"][data-ga-val="origami"]');
    await cdp.click('[data-ga-action="origami-pick"][data-ga-val="3"]'); // face_square
    // Simulate real horizontal finger swipe -> must show warning (eyes on mouth!)
    await cdp.eval(`(() => {
        const svg = document.querySelector('[data-ga-origami-pad]');
        const r = svg.getBoundingClientRect();
        svg.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + 30, clientY: r.top + r.height / 2 }));
        window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: r.right - 30, clientY: r.top + r.height / 2 }));
        window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    })()`);
    await sleep(60);
    check(await cdp.eval('document.querySelector(".ga-banner.warn") !== null'), 'Real horizontal finger-swipe on face_square triggers clear visual warning');
    // Now real vertical finger swipe -> success!
    await cdp.eval(`(() => {
        const svg = document.querySelector('[data-ga-origami-pad]');
        const r = svg.getBoundingClientRect();
        svg.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + 20 }));
        window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.bottom - 20 }));
        window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    })()`);
    await sleep(60);
    check(await cdp.eval('document.querySelector(".ga-banner.ok") !== null'), 'Real vertical finger-swipe on face_square succeeds');
    await shot('origami_tablet');

    // Left-pointing triangle -> horizontal swipe succeeds!
    await cdp.click('[data-ga-action="origami-pick"][data-ga-val="4"]');
    await cdp.eval(`(() => {
        const svg = document.querySelector('[data-ga-origami-pad]');
        const r = svg.getBoundingClientRect();
        svg.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + 30, clientY: r.top + r.height / 2 }));
        window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: r.right - 30, clientY: r.top + r.height / 2 }));
        window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    })()`);
    await sleep(60);
    check(await cdp.eval('document.querySelector(".ga-banner.ok") !== null'), 'Real horizontal finger-swipe on left_triangle succeeds');

    // 4. World 3: 3D Tactile Workshop & Train Tracks
    await cdp.click('[data-ga-action="go-world"][data-ga-val="solids"]');
    await cdp.click('[data-ga-action="cube-stamp"]');
    await cdp.click('[data-ga-action="cube-stamp"]');
    await cdp.click('[data-ga-action="cube-unfold"]');
    check(await cdp.eval('document.querySelector(".ga-3d-svg").textContent.includes("٦ سُطوحٍ")'), 'Cube unfolds to 6 flat squares');
    await cdp.click('[data-ga-action="solid-tab"][data-ga-val="cuboid"]');
    await cdp.click('[data-ga-action="cuboid-light"]');
    await cdp.click('[data-ga-action="cuboid-light"]');
    await cdp.click('[data-ga-action="cuboid-light"]');
    check(await cdp.eval('document.querySelector("#view-geometry-atelier").textContent.includes("١٢ / ١٢")'), 'Cuboid lights all 12 edges');
    await cdp.click('[data-ga-action="solid-tab"][data-ga-val="pyramid"]');
    await cdp.click('[data-ga-action="pyramid-crown"]');
    check(await cdp.eval('document.querySelector("#view-geometry-atelier").textContent.includes("قاعِدَةٌ وَرَأْسٌ واحِد")'), 'Pyramid crowns single apex');
    await cdp.click('[data-ga-action="solid-tab"][data-ga-val="lines"]');
    await cdp.click('[data-ga-action="lines-set"][data-ga-val="90"]');
    check(await cdp.eval('document.querySelector(".ga-3d-svg").textContent.includes("٤ زَوايا طَبوقَة")'), 'Perpendicular lines display 4 congruent right angles');

    // 5. World 4: Visual Trickster Theater (Q4 — catch trick + repair!)
    await cdp.click('[data-ga-action="go-world"][data-ga-val="trickster"]');
    await cdp.click('[data-ga-action="trick-judge"][data-ga-val="true"]'); // tf1 is true
    check(await cdp.eval('document.querySelector(".ga-banner.ok") !== null'), 'Trickster accepts true claim tf1');
    await cdp.click('[data-ga-action="trick-next"]'); // tf2 parallel crash (false)
    await cdp.click('[data-ga-action="trick-judge"][data-ga-val="false"]');
    await cdp.click('[data-ga-action="trick-fix"][data-ga-val="لا يلتقيان أبداً"]');
    check(await cdp.eval('document.querySelector(".ga-fixed-word") !== null && document.querySelector(".ga-banner.ok") !== null'), 'Trickster heals false parallel claim');
    await shot('trickster_tablet');

    // 6. World 5: Audio-Picture Word Bridge (Q3 shapes + Q2 MCQ)
    await cdp.click('[data-ga-action="go-world"][data-ga-val="bridge"]');
    await cdp.click('[data-ga-action="bridge-shape-pick"][data-ga-val="خط منحني مفتوح"]');
    check(await cdp.eval('document.querySelector(".ga-banner.ok") !== null'), 'Word bridge matches Q3 open_curve shape');
    await cdp.click('[data-ga-action="bridge-mode"][data-ga-val="mcq"]');
    await cdp.click('[data-ga-action="bridge-mcq-pick"][data-ga-val="٦ سطوح"]');
    check(await cdp.eval('document.querySelector(".ga-banner.ok") !== null'), 'Word bridge matches Q2 cube 6 faces MCQ');

    // 7. World 6: Complete 35/35 Audio-Assisted Exam + Parent Modal
    await cdp.click('[data-ga-action="go-world"][data-ga-val="exam"]');
    await cdp.eval(`(() => {
        const pick = (sec, qid, val) => {
            const el = document.querySelector(\`[data-ga-action="exam-pick"][data-ga-sec="\${sec}"][data-ga-qid="\${qid}"][data-ga-val="\${val}"]\`);
            if (!el) throw new Error('Missing exam pill: ' + sec + '/' + qid + '/' + val);
            el.click();
        };
        GeometryAtelier.EXAM_Q1_ITEMS.forEach(it => pick('q1', it.id, it.correctText));
        GeometryAtelier.MCQ_QUESTIONS.forEach(q => pick('q2', q.id, q.correct));
        GeometryAtelier.SHAPE_ID_ITEMS.forEach(sh => pick('q3', sh.id, sh.label));
        GeometryAtelier.TF_STATEMENTS.forEach(st => {
            pick('q4Mark', st.id, st.isTrue ? 'true' : 'false');
            if (!st.isTrue) pick('q4Fix', st.id, st.correctFix);
        });
        GeometryAtelier.ORIGAMI_SHAPES.forEach(sh => pick('q5', sh.id, sh.validAxes[0]));
    })()`);
    await sleep(80);
    await cdp.click('[data-ga-action="exam-submit"]');
    check(await cdp.eval('document.querySelector(".ga-result-score").textContent.includes("٣٥ / ٣٥")'), 'Exam awards exact 35/35 score');
    check(await cdp.eval('document.querySelector(".ga-certificate") !== null'), 'Certificate renders');
    check(await cdp.eval('JSON.parse(localStorage.getItem("mirna_geometry_atelier_v1")).bestExamScore === 35'), 'Best score 35 persists in localStorage');
    check(await cdp.eval('app.state.stars >= 10'), 'Perfect exam awards stars via app.addReward');
    // Dismiss any level-up modal
    await cdp.eval('const m = document.getElementById("feedback-modal"); if (m) m.classList.add("hidden");');

    // Open & close Parent Mastery Modal
    await cdp.click('[data-ga-action="open-parent"]');
    check(await cdp.eval('document.querySelector(".ga-modal-card") !== null && document.querySelector(".ga-modal-card").textContent.includes("٣٥ / ٣٥")'), 'Parent mastery report modal shows live 35/35 progress');
    await cdp.click('[data-ga-action="close-parent"]');

    // 8. Responsive audit across 8 Phone, Tablet & Desktop viewports (zero horizontal overflow!)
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
        for (const wld of ['map', 'laser', 'origami', 'solids', 'trickster', 'bridge', 'exam']) {
            await cdp.click(`[data-ga-action="go-world"][data-ga-val="${wld}"]`);
            const overflow = await cdp.eval('document.documentElement.scrollWidth - window.innerWidth');
            check(overflow <= 2, `No horizontal overflow at ${w}x${h} on world=${wld} (overflow=${overflow}px)`);
            if (w === 390 && wld === 'map') { await cdp.eval('window.scrollTo(0, 0);'); await sleep(60); await shot('map_phone'); }
            if (w === 390 && wld === 'origami') { await cdp.eval('window.scrollTo(0, 0);'); await sleep(60); await shot('origami_phone'); }
        }
    }

    // 9. Clean exit back to app home
    await cdp.click('[data-ga-action="go-world"][data-ga-val="map"]');
    await cdp.click('[data-ga-action="exit-app"]');
    check(await cdp.eval('document.querySelector("#view-home").classList.contains("active")'), 'Exit returns cleanly to home');
    check(cdp.errors.length === 0, 'Zero browser exceptions: ' + cdp.errors.join('\n'));
    console.log(`Light & Paper Geometry Adventure browser checks passed (${assertions} assertions across 8 viewports).`);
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
