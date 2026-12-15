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
        await sleep(55);
    }
}

let assertions = 0;
function check(cond, msg) {
    assertions++;
    if (!cond) throw new Error('Assertion failed: ' + msg);
}

const DUTCH_FORBIDDEN = /Klokdiploma|Hele uren|Halve uren|Kwartieren|Sprongen|Analoog|Digitaal|Tijdsduur|Stationsklok|Time Timer|\bNS\b|هولند|هولَند|الهولند|Woordtrap|Woordspin/i;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mirna-svo2-chrome-'));
let chrome, cdp;

(async () => {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const basePort = server.address().port;
    const url = `http://127.0.0.1:${basePort}/index.html`;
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
        if (await cdp.eval('typeof app !== "undefined" && typeof SentenceTheater !== "undefined"')) break;
        await sleep(150);
    }

    const shot = async (name) => {
        if (process.env.CAPTURE_SHOTS !== '1') return;
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(`/tmp/st2_${name}.png`, Buffer.from(data, 'base64'));
    };

    // 1. Open Story-Director Theater Hub (5-Role Legend + 5 Ladder Cards)
    await cdp.eval('localStorage.clear(); app.startSentenceTheater();');
    await sleep(500);
    check(await cdp.eval('document.querySelector("#view-sentence-theater").classList.contains("active")'), 'Sentence Theater activates');
    check(await cdp.eval('document.querySelectorAll("#view-sentence-theater .st-legend-pill").length === 5'), 'Hub displays all 5 color-coded grammar role pills');
    check(await cdp.eval('document.querySelectorAll("#view-sentence-theater .st-station-card").length === 5'), 'Hub displays 4 progressive levels + Formal Exam card');
    await shot('hub_laptop');

    // 2. Level 1: Verb + Subject Foundation (Scenes + Pick + 2-Word Build with gender check)
    await cdp.click('[data-st-action="go-mode"][data-st-val="level1"]');
    await cdp.click('[data-st-action="l1-focus"][data-st-val="subj"]');
    check(await cdp.eval('document.querySelector(".st-director-card.subj").textContent.includes("القِطُّ")'), 'Level 1 Scene 1 highlights Subject القِطُّ');
    await cdp.click('[data-st-action="l1-scene-next"]');
    check(await cdp.eval('document.querySelector(".st-marquee-sentence").textContent.includes("الطِّفْلَةُ")'), 'Level 1 Scene 2 loads ضَحِكَتِ الطِّفْلَةُ');
    await shot('level1_laptop');

    await cdp.click('[data-st-action="l1-tab"][data-st-val="practice"]');
    await cdp.click('[data-st-action="l1-pick"][data-st-idx="0"]'); // أشرقتِ
    check(await cdp.eval('document.querySelector(".st-banner.ok") !== null'), 'Level 1 Pick Q1 accepts verb أَشْرَقَتِ');
    // Advance to build2 (l1c5: جَلَسَتْ ميرنا)
    for (let i = 0; i < 4; i++) {
        await cdp.click('[data-st-action="l1-next"]');
        const pickIdx = i === 0 ? 1 : i === 1 ? 1 : i === 2 ? 0 : -1;
        if (pickIdx >= 0) await cdp.click(`[data-st-action="l1-pick"][data-st-idx="${pickIdx}"]`);
    }
    // Intentionally trigger gender mismatch (جَلَسَ + ميرنا)
    await cdp.click('[data-st-action="l1-bank"][data-st-idx="1"]'); // جَلَسَ
    await cdp.click('[data-st-action="l1-bank"][data-st-idx="2"]'); // ميرنا
    await cdp.click('[data-st-action="l1-check"]');
    check(await cdp.eval('document.querySelector(".st-banner.warn").textContent.includes("تاءِ التَّأْنيثِ")'), 'Level 1 Builder catches masculine verb with feminine Mirna');
    await cdp.click('[data-st-action="l1-slot"][data-st-val="verb"]');
    await cdp.click('[data-st-action="l1-bank"][data-st-idx="0"]'); // جَلَسَتْ
    await cdp.click('[data-st-action="l1-check"]');
    check(await cdp.eval('document.querySelector(".st-banner.ok") !== null'), 'Level 1 Builder accepts exact جَلَسَتْ ميرنا');

    // 3. Level 2: Object (Discovery + Spotlight + 3-Part Builder)
    await cdp.click('[data-st-action="go-mode"][data-st-val="hub"]');
    await cdp.click('[data-st-action="go-mode"][data-st-val="level2"]');
    await cdp.click('[data-st-action="stage-focus"][data-st-val="obj"]');
    check(await cdp.eval('document.querySelector(".st-director-card.obj").textContent.includes("اللَّوْحَةَ")'), 'Level 2 Scene 1 highlights Object اللَّوْحَةَ');
    await cdp.click('[data-st-action="l2-tab"][data-st-val="spotlight"]');
    await cdp.click('[data-st-action="sp-word"][data-st-idx="0"]');
    check(await cdp.eval('document.querySelector(".st-banner.ok") !== null'), 'Level 2 Spotlight accepts verb');
    await cdp.click('[data-st-action="l2-tab"][data-st-val="builder"]');
    await cdp.click('[data-st-action="b-pick"][data-st-idx="0"]'); // سَقَتْ
    await cdp.click('[data-st-action="b-pick"][data-st-idx="2"]'); // ميرنا
    await cdp.click('[data-st-action="b-pick"][data-st-idx="3"]'); // الوَرْدَةَ
    await cdp.click('[data-st-action="b-check"]');
    check(await cdp.eval('document.querySelector(".st-banner.ok") !== null'), 'Level 2 Builder accepts exact 3-part sentence');

    // 4. Level 3: Prepositions Magnet Map (all 8) + Jar/Majroor Drills
    await cdp.click('[data-st-action="go-mode"][data-st-val="hub"]');
    await cdp.click('[data-st-action="go-mode"][data-st-val="level3"]');
    check(await cdp.eval('document.querySelectorAll(".st-prep-card").length === 8'), 'Level 3 Map displays all 8 Arabic prepositions');
    await cdp.click('[data-st-action="l3-prep"][data-st-val="bi"]');
    check(await cdp.eval('document.querySelector(".st-theater-box").textContent.includes("بِالقَلَمِ")'), 'Tapping attached prep بِـ displays بِالقَلَمِ example');
    await shot('level3_map_laptop');

    await cdp.click('[data-st-action="l3-tab"][data-st-val="drills"]');
    await cdp.click('[data-st-action="l3-choose"][data-st-ok="1"]');
    check(await cdp.eval('document.querySelector(".st-banner.ok") !== null'), 'Level 3 Choose-Prep Q1 accepts عَلى');
    // Advance through p2..p5 to p6 (tag-jar: جَلَسَتْ ميرنا عَلى الكُرْسِيِّ)
    for (let i = 0; i < 5; i++) {
        await cdp.click('[data-st-action="l3-next"]');
        if (i < 4) await cdp.click('[data-st-action="l3-choose"][data-st-ok="1"]');
    }
    await cdp.click('[data-st-action="l3-word"][data-st-idx="2"]'); // prep: عَلى
    await cdp.click('[data-st-action="l3-word"][data-st-idx="3"]'); // mjr: الكُرْسِيِّ
    check(await cdp.eval('document.querySelector(".st-banner.ok").textContent.includes("الاِسْمَ المَجْرورَ")'), 'Level 3 Tag-Jar completes prep + mjr stamping');
    await shot('level3_drill_laptop');

    // 5. Level 4: Full 5-Part Sentence Stamping + 3-Way Harakat (Damma/Fatha/Kasra) + 5-Part Free Story-Maker
    await cdp.click('[data-st-action="go-mode"][data-st-val="hub"]');
    await cdp.click('[data-st-action="go-mode"][data-st-val="level4"]');
    for (let idx = 0; idx < 5; idx++) {
        await cdp.click(`[data-st-action="l4-word"][data-st-idx="${idx}"]`);
    }
    check(await cdp.eval('document.querySelector(".st-banner.ok").textContent.includes("الأَرْكانَ الخَمْسَةَ")'), 'Level 4 completes full 5-part sentence stamping');
    await shot('level4_5part_laptop');

    await cdp.click('[data-st-action="l4-tab"][data-st-val="harakat"]');
    await cdp.click('[data-st-action="h-pick"][data-st-val="damma"]');
    check(await cdp.eval('document.querySelector(".st-banner.ok") !== null'), 'Level 4 Harakat accepts Damma on الفَلّاحُ');
    await cdp.click('[data-st-action="h-next"]');
    await cdp.click('[data-st-action="h-pick"][data-st-val="fatha"]');
    check(await cdp.eval('document.querySelector(".st-banner.ok") !== null'), 'Level 4 Harakat accepts Fatha on القِصَّةَ');
    await cdp.click('[data-st-action="h-next"]'); // h3: إِلى المَدْرَسَةِ -> Kasra!
    await shot('level4_harakat_laptop');
    await cdp.click('[data-st-action="h-pick"][data-st-val="kasra"]');
    check(await cdp.eval('document.querySelector(".st-banner.ok") !== null'), 'Level 4 Harakat accepts Kasra on المَدْرَسَةِ');

    await cdp.click('[data-st-action="l4-tab"][data-st-val="free"]');
    await cdp.click('[data-st-action="free-pick"][data-st-kind="subj"][data-st-val="girl"]');
    await cdp.click('[data-st-action="free-pick"][data-st-kind="jar"][data-st-val="garden"]');
    check(await cdp.eval('document.querySelectorAll(".st-marquee-sentence .st-word-tile").length === 5'), 'Free Story-Maker renders all 5 parts when Jar phrase selected');
    check(await cdp.eval('document.querySelector(".st-marquee-sentence").textContent.includes("رَسَمَتِ")'), 'Free Story-Maker accurately conjugates رَسَمَتِ for الطِّفْلَةُ');
    await cdp.click('[data-st-action="free-save"]');
    check(await cdp.eval('JSON.parse(localStorage.getItem("mirna_sentence_theater_v2")).authoredStories.length === 1'), 'Free 5-part story persists in localStorage v2');

    // 6. Formal Comprehensive Exam (20 Questions) — test Diagnostic Report Card (17/20) + Perfect Certificate (20/20)!
    await cdp.click('[data-st-action="go-mode"][data-st-val="hub"]');
    await cdp.click('[data-st-action="go-mode"][data-st-val="exam"]');
    await cdp.eval('(() => { const m = document.getElementById("feedback-modal"); if (m) m.classList.add("hidden"); window.scrollTo(0, 0); })()');
    await sleep(80);
    await shot('exam_question_laptop');
    for (let i = 0; i < 20; i++) {
        // Intentionally miss 3 questions in Domain 3 (indices 8, 9, 10) to test Diagnostic Weak-Domain Report Card
        const sel = (i === 8 || i === 9 || i === 10) ? '[data-st-action="exam-pick"][data-st-ok="0"]' : '[data-st-action="exam-pick"][data-st-ok="1"]';
        await cdp.click(sel);
        await cdp.click('[data-st-action="exam-next"]');
    }
    check(await cdp.eval('document.querySelectorAll(".st-skill-card").length === 5'), 'Exam report displays all 5 graded skill domains');
    check(await cdp.eval('document.querySelectorAll(".st-skill-card.weak").length === 1'), 'Diagnostic card flags weak domain 3 (Prepositions)');
    check(await cdp.eval('document.querySelectorAll(".st-mistake-item").length === 3'), 'Mistake review lists the exact 3 missed questions with explanations');
    await cdp.eval('(() => { const m = document.getElementById("feedback-modal"); if (m) m.classList.add("hidden"); window.scrollTo(0, 0); })()');
    await sleep(80);
    await shot('exam_report_partial_laptop');

    // Now retake exam for full 20/20 perfection!
    await cdp.click('[data-st-action="exam-restart"]');
    for (let i = 0; i < 20; i++) {
        await cdp.click('[data-st-action="exam-pick"][data-st-ok="1"]');
        await cdp.click('[data-st-action="exam-next"]');
    }
    check(await cdp.eval('document.querySelector(".st-cert").textContent.includes("٢٠ مِنْ ٢٠")'), 'Formal Exam certificate renders 20/20 mastery');
    check(await cdp.eval('document.querySelectorAll(".st-skill-card.ok").length === 5'), 'All 5 skill domains marked mastered on 20/20');
    check(await cdp.eval('JSON.parse(localStorage.getItem("mirna_sentence_theater_v2")).bestExam === 20'), 'Best exam score (20) persists in localStorage v2');
    await cdp.eval('(() => { const m = document.getElementById("feedback-modal"); if (m) m.classList.add("hidden"); window.scrollTo(0, 0); })()');
    await sleep(80);
    await shot('exam_cert_laptop');

    // Dismiss any global level-up modal
    await cdp.eval('(() => { const m = document.getElementById("feedback-modal"); if (m) m.classList.add("hidden"); })()');

    // 7. Responsive Audit across 8 Mobile, Tablet & Laptop viewports (320px..1440px)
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
        for (const m of ['hub', 'level1', 'level2', 'level3', 'level4', 'exam']) {
            const back = await cdp.eval('document.querySelector(\'[data-st-action="go-mode"][data-st-val="hub"]\') !== null');
            if (back) await cdp.click('[data-st-action="go-mode"][data-st-val="hub"]');
            if (m !== 'hub') await cdp.click(`[data-st-action="go-mode"][data-st-val="${m}"]`);

            const overflow = await cdp.eval('document.documentElement.scrollWidth - window.innerWidth');
            check(overflow <= 2, `Zero horizontal overflow at ${w}x${h} on mode=${m} (overflow=${overflow}px)`);
            const txt = await cdp.eval('document.getElementById("view-sentence-theater").innerText');
            check(!DUTCH_FORBIDDEN.test(txt), `Zero Dutch words at ${w}x${h} on mode=${m}`);

            if (w === 390 && m === 'hub') { await cdp.eval('window.scrollTo(0, 0);'); await sleep(50); await shot('hub_phone'); }
            if (w === 390 && m === 'level3') { await cdp.eval('window.scrollTo(0, 0);'); await sleep(50); await shot('level3_phone'); }
            if (w === 768 && m === 'level4') { await cdp.eval('window.scrollTo(0, 0);'); await sleep(50); await shot('level4_tablet'); }
        }
    }

    // Also verify 320px certificate/report card overflow check!
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 320, height: 740, deviceScaleFactor: 1, mobile: true });
    for (let i = 0; i < 20; i++) {
        await cdp.click('[data-st-action="exam-pick"][data-st-ok="1"]');
        await cdp.click('[data-st-action="exam-next"]');
    }
    const certOverflow = await cdp.eval('document.documentElement.scrollWidth - window.innerWidth');
    check(certOverflow <= 2, `Zero horizontal overflow on 320px Exam Certificate & Report Card (overflow=${certOverflow}px)`);

    // 8. Verify ?game=jar deep-link opens directly into Level 3, then clean exit to Home
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${basePort}/index.html?game=jar` });
    for (let i = 0; i < 40; i++) {
        if (await cdp.eval('document.querySelectorAll("#view-sentence-theater .st-prep-card").length === 8')) break;
        await sleep(100);
    }
    check(await cdp.eval('document.querySelectorAll("#view-sentence-theater .st-prep-card").length === 8'), '?game=jar deep-link opens Level 3 Prepositions Map directly');
    await cdp.click('[data-st-action="go-mode"][data-st-val="hub"]');
    await cdp.click('[data-st-action="exit-app"]');
    check(await cdp.eval('document.querySelector("#view-home").classList.contains("active")'), 'Exit returns cleanly to Wonder Library home');
    check(cdp.errors.length === 0, 'Zero browser exceptions: ' + cdp.errors.join('\n'));
    console.log(`Sentence Theater 5-Level Ladder & Formal Exam browser checks passed (${assertions} assertions across 8 viewports).`);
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
