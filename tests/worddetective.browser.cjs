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

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mirna-worddetective-chrome-'));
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
        if (await cdp.eval('typeof app !== "undefined" && typeof WordDetective !== "undefined"')) break;
        await sleep(150);
    }

    const shot = async (name) => {
        if (process.env.CAPTURE_SHOTS !== '1') return;
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(`/tmp/wd_${name}.png`, Buffer.from(data, 'base64'));
    };

    // 1. Launch Word-Detective Agency HQ
    await cdp.eval('localStorage.clear(); app.startWordDetective();');
    await sleep(500);
    check(await cdp.eval('document.querySelector("#view-word-detective").classList.contains("active")'), 'Word Detective view activates');
    check(await cdp.eval('document.querySelectorAll("#view-word-detective .wd-door").length === 4'), 'HQ shows all 4 Dutch-inspired gadget doors');
    await shot('hq_laptop');

    // 2. Start 3-Key Daily Escape Mission -> Key 1 (Two-phase Exam Code Breaker)
    await cdp.click('[data-wd-action="start-escape"]');
    await cdp.click('[data-wd-action="code-hint"]');
    check(await cdp.eval('document.querySelector(".wd-banner.hint") !== null'), 'Colloquial Levantine hint displays on tap');
    await cdp.click('[data-wd-action="code-pick-gadget"][data-wd-val="extract"]');
    check(await cdp.eval('document.querySelector(".wd-action-box") !== null'), 'Correct gadget unlocks Phase 2 live micro-task');
    await cdp.click('[data-wd-action="code-run-action"][data-wd-val="الأَرْنَبُ"]');
    check(await cdp.eval('document.querySelector(".wd-banner.ok") !== null'), 'Completing Phase 2 solves Code Case & earns Key 1');
    await shot('codes_laptop');

    // 3. Key 2: Dutch Word-Strength Ladder (Woordtrap)
    await cdp.click('[data-wd-action="code-next"]'); // transitions straight to Ladder in escape mission!
    await cdp.click('[data-wd-action="ladder-place"][data-wd-val="هَمَسَ"]');
    await cdp.click('[data-wd-action="ladder-place"][data-wd-val="تَكَلَّمَ"]');
    await cdp.click('[data-wd-action="ladder-place"][data-wd-val="صاحَ"]');
    await cdp.click('[data-wd-action="ladder-place"][data-wd-val="زَأَرَ"]');
    await cdp.click('[data-wd-action="ladder-check"]');
    check(await cdp.eval('document.querySelector(".wd-banner.ok") !== null'), 'Dutch Word-Strength Ladder accepts graduated order & earns Key 2');
    await shot('ladder_laptop');

    // 4. Key 3: Context-Clue Magnifying Lens + Golden Vault Unlock!
    await cdp.click('[data-wd-action="ladder-next"]'); // transitions straight to Context Lens!
    await cdp.click('[data-wd-action="lens-toggle"]');
    check(await cdp.eval('document.querySelector(".wd-clue-lit") !== null'), 'Magnifying lens illuminates hidden context clue words');
    await cdp.click('[data-wd-action="lens-pick"][data-wd-val="كَثيراً وَقَوِيّاً جِدّاً"]');
    check(await cdp.eval('document.querySelector(".wd-banner.ok") !== null'), 'Context Detective solves mystery, earns Key 3 & unlocks vault');
    await shot('lens_laptop');

    // Dismiss any celebration level-up modal
    await cdp.eval('(() => { const m = document.getElementById("feedback-modal"); if (m) m.classList.add("hidden"); })()');

    // 5. Return to HQ via Golden Vault celebration button -> open Gadget 3 (Spider / Root Tree)
    await cdp.click('[data-wd-action="lens-next"]');
    check(await cdp.eval('document.querySelector(".wd-escape-box").textContent.includes("قَضِيَّة جَديدَة")'), 'Daily 3-Key Escape Mission unlocks Golden Vault on HQ');
    await cdp.click('[data-wd-action="go-mode"][data-wd-val="spider"]');
    await cdp.click('[data-wd-action="spider-jump"][data-wd-val="4"]'); // Root ك-ت-ب
    await cdp.click('[data-wd-action="spider-pick"][data-wd-val="مَكْتَبَةٌ"]');
    await cdp.click('[data-wd-action="spider-pick"][data-wd-val="كاتِبٌ"]');
    await cdp.click('[data-wd-action="spider-pick"][data-wd-val="كُرَةٌ"]');
    check(await cdp.eval('document.querySelector(".wd-banner.ok") !== null && document.querySelectorAll(".wd-slot-card.done").length === 3'), 'Arabic Root Tree completes all 3 threads');

    // 6. Parent Weekly Words Modal -> add custom word -> verify it plays in Lens & appears in Vault!
    await cdp.click('[data-wd-action="open-parent"]');
    await cdp.eval(`(() => {
        document.getElementById('wd-cw-word').value = 'مُبْتَكِر';
        document.getElementById('wd-cw-meaning').value = 'يَصْنَعُ أَفْكاراً جَديدَة';
        document.getElementById('wd-cw-sentence').value = 'العالِمُ المُبْتَكِرُ يَخْتَرِعُ أَشْياءَ مُفيدَة';
        document.getElementById('wd-cw-opposite').value = 'مُقَلِّد';
        document.getElementById('wd-custom-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    })()`);
    await sleep(60);
    check(await cdp.eval('document.querySelector(".wd-modal-card").textContent.includes("مُبْتَكِر")'), 'Parent custom weekly word saves and displays immediately');
    await cdp.click('[data-wd-action="close-parent"]');

    await cdp.click('[data-wd-action="go-mode"][data-wd-val="vault"]');
    check(await cdp.eval('document.querySelector(".wd-vault-grid").textContent.includes("مُبْتَكِر") && document.querySelector(".wd-vault-grid").textContent.includes("غَزيراً")'), 'Treasure Vault holds both discovered & custom weekly words');

    // 7. Responsive layout audit across 8 Mobile, Tablet & Laptop viewports (ZERO horizontal overflow!)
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
        for (const m of ['hq', 'codes', 'ladder', 'spider', 'lens', 'vault']) {
            if (m !== 'hq' && m !== 'vault') {
                const backHq = await cdp.eval('document.querySelector(\'[data-wd-action="go-mode"][data-wd-val="hq"]\') !== null');
                if (backHq) await cdp.click('[data-wd-action="go-mode"][data-wd-val="hq"]');
            }
            const hasTarget = await cdp.eval(`document.querySelector('[data-wd-action="go-mode"][data-wd-val="${m}"]') !== null`);
            if (hasTarget) await cdp.click(`[data-wd-action="go-mode"][data-wd-val="${m}"]`);
            const overflow = await cdp.eval('document.documentElement.scrollWidth - window.innerWidth');
            check(overflow <= 2, `Zero horizontal overflow at ${w}x${h} on mode=${m} (overflow=${overflow}px)`);
            if (w === 768 && m === 'hq') { await cdp.eval('window.scrollTo(0, 0);'); await sleep(60); await shot('hq_tablet'); }
            if (w === 390 && m === 'codes') { await cdp.eval('window.scrollTo(0, 0);'); await sleep(60); await shot('codes_phone'); }
        }
    }

    // 8. Clean exit back to Wonder Library home
    await cdp.click('[data-wd-action="go-mode"][data-wd-val="hq"]');
    await cdp.click('[data-wd-action="exit-app"]');
    check(await cdp.eval('document.querySelector("#view-home").classList.contains("active")'), 'Exit returns cleanly to Wonder Library home');
    check(cdp.errors.length === 0, 'Zero browser exceptions: ' + cdp.errors.join('\n'));
    console.log(`Word-Detective Agency browser checks passed (${assertions} assertions across 8 viewports).`);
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
