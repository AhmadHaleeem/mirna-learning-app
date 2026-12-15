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

const DUTCH_FORBIDDEN = /Klokdiploma|Hele uren|Halve uren|Kwartieren|Sprongen|Analoog|Digitaal|Tijdsduur|Stationsklok|Time Timer|\bNS\b|هولند|هولَند|الهولند|Woordtrap|Woordspin/i;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mirna-svo-chrome-'));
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
        if (await cdp.eval('typeof app !== "undefined" && typeof SentenceTheater !== "undefined"')) break;
        await sleep(150);
    }

    const shot = async (name) => {
        if (process.env.CAPTURE_SHOTS !== '1') return;
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(`/tmp/st_${name}.png`, Buffer.from(data, 'base64'));
    };

    // 1. Open Story-Director Theater Hub
    await cdp.eval('localStorage.clear(); app.startSentenceTheater();');
    await sleep(300);
    check(await cdp.eval('document.querySelector("#view-sentence-theater").classList.contains("active")'), 'Sentence Theater activates');
    check(await cdp.eval('document.querySelectorAll("#view-sentence-theater .st-station-card").length === 5'), 'Hub displays all 5 creative stations');
    check(await cdp.eval('document.querySelectorAll("#view-sentence-theater .st-legend-pill").length === 3'), 'Hub shows 3 color-coded grammar role pills');
    await shot('hub_laptop');

    // 2. Station 1: Live Discovery Theater (tap Verb/Subject/Object & advance scene)
    await cdp.click('[data-st-action="go-mode"][data-st-val="stage"]');
    await cdp.click('[data-st-action="stage-focus"][data-st-val="subj"]');
    check(await cdp.eval('document.querySelector(".st-director-card.subj").textContent.includes("مَنْ")'), 'Focusing Subject shows the magic Who question');
    await cdp.click('[data-st-action="stage-next"]');
    check(await cdp.eval('document.querySelector(".st-marquee-sentence").textContent.includes("الفَلّاحُ")'), 'Scene 2 loads الفَلّاحُ scene cleanly');
    await shot('stage_laptop');

    // 3. Station 2: Stage Spotlights (Level A pick + Level B full 3-role stamping)
    await cdp.click('[data-st-action="go-mode"][data-st-val="hub"]');
    await cdp.click('[data-st-action="go-mode"][data-st-val="spotlight"]');
    // Case 1 targets verb (idx 0)
    await cdp.click('[data-st-action="sp-word"][data-st-idx="0"]');
    check(await cdp.eval('document.querySelector(".st-banner.ok") !== null'), 'Spotlight Level A accepts exact verb tap');
    // Jump ahead through pick cases to test Level B stamping (case index 7: فتحت ميرنا الكتاب الجديد)
    for (let i = 0; i < 6; i++) {
        await cdp.click('[data-st-action="sp-next"]');
        const targetIdx = i === 0 ? 1 : i === 1 ? 2 : i === 2 ? 1 : i === 3 ? 2 : i === 4 ? 0 : -1;
        if (targetIdx >= 0) await cdp.click(`[data-st-action="sp-word"][data-st-idx="${targetIdx}"]`);
    }
    // Now on Case 7 (sp7: زَرَعَ الطِّفْلُ الشَّجَرَةَ) — stamp all 3 roles!
    await cdp.click('[data-st-action="sp-word"][data-st-idx="0"]'); // verb
    await cdp.click('[data-st-action="sp-word"][data-st-idx="1"]'); // subj
    await cdp.click('[data-st-action="sp-word"][data-st-idx="2"]'); // obj
    check(await cdp.eval('document.querySelector(".st-banner.ok").textContent.includes("الأَرْكانَ الثَّلاثَةَ")'), 'Level B completes full 3-role sentence stamping');
    await shot('spotlight_laptop');

    // 4. Station 3: Scene Director Builder (catch gender mismatch, then build exact sentence + Free Story-Maker!)
    await cdp.click('[data-st-action="go-mode"][data-st-val="hub"]');
    await cdp.click('[data-st-action="go-mode"][data-st-val="builder"]');
    // Mission 1: سَقَتْ ميرنا الوَرْدَةَ — first intentionally pair masculine سَقى with ميرنا!
    await cdp.click('[data-st-action="b-pick"][data-st-idx="1"]'); // سَقى
    await cdp.click('[data-st-action="b-pick"][data-st-idx="2"]'); // ميرنا
    await cdp.click('[data-st-action="b-pick"][data-st-idx="3"]'); // الوَرْدَةَ
    await cdp.click('[data-st-action="b-check"]');
    check(await cdp.eval('document.querySelector(".st-banner.warn").textContent.includes("تاءِ التَّأْنيثِ")'), 'Builder coach catches masculine verb with feminine hero Mirna');
    // Fix verb slot -> سَقَتْ
    await cdp.click('[data-st-action="b-slot"][data-st-val="verb"]');
    await cdp.click('[data-st-action="b-pick"][data-st-idx="0"]');
    await cdp.click('[data-st-action="b-check"]');
    check(await cdp.eval('document.querySelector(".st-banner.ok") !== null'), 'Builder accepts exact vocalized verbal sentence');
    await shot('builder_laptop');

    // Switch to Free Story-Maker -> compose & save to Mirna's Storybook!
    await cdp.click('[data-st-action="builder-tab"][data-st-val="free"]');
    await cdp.click('[data-st-action="free-pick"][data-st-kind="subj"][data-st-val="boy"]');
    check(await cdp.eval('document.querySelector(".st-marquee-sentence").textContent.includes("رَسَمَ")'), 'Free creator auto-conjugates verb to masculine رَسَمَ for الوَلَدُ');
    await cdp.click('[data-st-action="free-pick"][data-st-kind="subj"][data-st-val="mirna"]');
    await cdp.click('[data-st-action="free-pick"][data-st-kind="obj"][data-st-val="butterfly"]');
    await cdp.click('[data-st-action="free-save"]');
    check(await cdp.eval('JSON.parse(localStorage.getItem("mirna_sentence_theater_v1")).authoredStories.length === 1'), 'Free Story-Maker saves authored sentence into localStorage storybook');
    await shot('free_creator_laptop');

    // 5. Station 4: Harakat Crowns & Silly Comedy Fixer
    await cdp.click('[data-st-action="go-mode"][data-st-val="hub"]');
    await cdp.click('[data-st-action="go-mode"][data-st-val="harakat"]');
    await cdp.click('[data-st-action="h-pick"][data-st-val="damma"]');
    check(await cdp.eval('document.querySelector(".st-banner.ok") !== null'), 'Harakat accepts Damma on Subject الفلاحُ');
    await cdp.click('[data-st-action="h-next"]'); // h2: القصةَ (fatha)
    await cdp.click('[data-st-action="h-pick"][data-st-val="fatha"]');
    await cdp.click('[data-st-action="h-next"]'); // h3: silly comedy شرب الحليب القط!
    await shot('harakat_comedy_laptop');
    await cdp.click('[data-st-action="h-pick"][data-st-ok="1"]');
    check(await cdp.eval('document.querySelector(".st-banner.ok") !== null'), 'Comedy Fixer accepts corrected القطُّ الحليبَ');

    // 6. Station 5: Grand Premiere Pro Exam (complete all 10 -> printable golden certificate!)
    await cdp.click('[data-st-action="go-mode"][data-st-val="hub"]');
    await cdp.click('[data-st-action="go-mode"][data-st-val="finale"]');
    for (let i = 0; i < 10; i++) {
        await cdp.click('[data-st-action="f-pick"][data-st-ok="1"]');
        await cdp.click('[data-st-action="f-next"]');
    }
    check(await cdp.eval('document.querySelector(".st-cert") !== null && document.querySelector(".st-cert").textContent.includes("١٠ مِنْ ١٠")'), 'Grand Finale renders 10/10 printable certificate');
    check(await cdp.eval('JSON.parse(localStorage.getItem("mirna_sentence_theater_v1")).bestFinale === 10'), 'Best finale score persists in localStorage');
    await shot('certificate_laptop');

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
        for (const m of ['hub', 'stage', 'spotlight', 'builder', 'harakat', 'finale']) {
            const back = await cdp.eval('document.querySelector(\'[data-st-action="go-mode"][data-st-val="hub"]\') !== null');
            if (back) await cdp.click('[data-st-action="go-mode"][data-st-val="hub"]');
            if (m !== 'hub') await cdp.click(`[data-st-action="go-mode"][data-st-val="${m}"]`);

            const overflow = await cdp.eval('document.documentElement.scrollWidth - window.innerWidth');
            check(overflow <= 2, `Zero horizontal overflow at ${w}x${h} on mode=${m} (overflow=${overflow}px)`);
            const txt = await cdp.eval('document.getElementById("view-sentence-theater").innerText');
            check(!DUTCH_FORBIDDEN.test(txt), `Zero Dutch words at ${w}x${h} on mode=${m}`);

            if (w === 390 && m === 'hub') { await cdp.eval('window.scrollTo(0, 0);'); await sleep(60); await shot('hub_phone'); }
            if (w === 390 && m === 'builder') { await cdp.eval('window.scrollTo(0, 0);'); await sleep(60); await shot('builder_phone'); }
            if (w === 768 && m === 'stage') { await cdp.eval('window.scrollTo(0, 0);'); await sleep(60); await shot('stage_tablet'); }
        }
    }

    // 8. Clean exit back to Wonder Library Home
    await cdp.click('[data-st-action="go-mode"][data-st-val="hub"]');
    await cdp.click('[data-st-action="exit-app"]');
    check(await cdp.eval('document.querySelector("#view-home").classList.contains("active")'), 'Exit returns cleanly to Wonder Library home');
    check(cdp.errors.length === 0, 'Zero browser exceptions: ' + cdp.errors.join('\n'));
    console.log(`Story-Director Sentence Theater browser checks passed (${assertions} assertions across 8 viewports).`);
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
