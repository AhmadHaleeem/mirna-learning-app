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
        const res = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
        if (res.exceptionDetails) throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
        return res.result.value;
    }
    async click(selector) {
        const ok = await this.eval(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return false; el.scrollIntoView({block:'center'}); el.click(); return true; })()`);
        if (!ok) throw new Error('Missing clickable selector: ' + selector);
        await sleep(80);
    }
}

let assertions = 0;
function check(cond, msg) {
    assertions++;
    if (!cond) throw new Error('Assertion failed: ' + msg);
}

const DUTCH_FORBIDDEN = /Klokdiploma|Hele uren|Halve uren|Kwartieren|Sprongen|Analoog|Digitaal|Tijdsduur|Stationsklok|Time Timer|\bNS\b|هولند|هولَند|الهولند|Woordtrap|Woordspin/i;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mirna-academyos-chrome-'));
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
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url });
    for (let i = 0; i < 40; i++) {
        if (await cdp.eval('typeof app !== "undefined" && typeof AcademyOS !== "undefined" && typeof AcademyPWA !== "undefined" && document.querySelector(".aos-hero") !== null')) break;
        await sleep(100);
    }

    // Seed Mirna's profile + realistic live progress across studios (WITHOUT suppressing any daily chest!)
    await cdp.eval(`(() => {
        localStorage.removeItem('mirna_lastDailyChest');
        localStorage.setItem('mirna_userName', 'ميرنا');
        localStorage.setItem('mirna_stars', '78');
        localStorage.setItem('mirna_streak', '6');
        localStorage.setItem('mirna_sentence_theater_v2', JSON.stringify({
            level1Done: 8, level2Done: 18, level3Done: 10, level4Done: 12, bestExam: 19,
            authoredStories: [{ sentence: 'رَسَمَتْ ميرنا الفَراشَةَ فِي الدَّفْتَرِ.', icons: '👧🏽 🎨 🦋 📒' }]
        }));
        localStorage.setItem('mirna_multiplication_studio_v2', JSON.stringify({
            masteredTables: { 1: true, 2: true, 3: true, 4: true, 5: true, 10: true }
        }));
        app.state.userName = 'ميرنا';
        app.state.stars = 78;
        app.state.streak = 6;
        app.state.xp = 240;
        app.state.level = 3;
        app.state.achievements.first_star = true;
        app.state.achievements.streak3 = true;
        app.state.achievements.stars50 = true;
        app.trackLastPlayed('sentenceTheater', false);
        app.goHome();
        app.updateUI();
    })()`);
    // Wait > 1.7s to prove the removed Daily Chest popup NEVER appears on a fresh visit!
    await sleep(1750);

    const shot = async (name) => {
        if (process.env.CAPTURE_SHOTS !== '1') return;
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(`/tmp/aos_${name}.png`, Buffer.from(data, 'base64'));
    };

    // 1. Verify Learning OS App Shell Home ("Today"), Zero Daily Chest, Speed & Real PWA Registration
    check(await cdp.eval('document.getElementById("daily-chest-popup") === null'), 'Daily Chest popup NEVER appears on fresh visit');
    check(await cdp.eval('document.querySelector("#view-home").classList.contains("active")'), 'Home view is active');
    check(await cdp.eval('(() => { const img = document.querySelector(".aos-hero-artwork img"); return !!img && img.complete && img.naturalWidth >= 900; })()'), 'Optimized WebP Academy Campus hero artwork loaded cleanly');
    check(await cdp.eval('document.querySelectorAll("link[rel=stylesheet][media=print]").length === 0'), 'All async module stylesheets transitioned cleanly to media=all');
    check(await cdp.eval('(async () => { const regs = await navigator.serviceWorker.getRegistrations(); return regs.some(r => (r.active || r.installing || r.waiting)?.scriptURL.endsWith("/sw.js")); })()'), 'Root PWA Service Worker (sw.js) registered in browser');
    check(await cdp.eval('document.querySelectorAll(".aos-sidebar .aos-nav-item").length === 5'), 'Desktop sidebar renders all 5 academy doors');
    check(await cdp.eval('document.querySelectorAll(".aos-faculty-portal").length === 8'), 'Home displays all 8 Grand Faculty Portals');
    check(await cdp.eval('!document.querySelector("#continue-banner").classList.contains("hidden")'), 'Continue playing banner displays in Hero');
    check(await cdp.eval('document.querySelectorAll(".aos-course-grid.is-missions .aos-course-card").length === 3'), 'Today missions displays focused 3-card daily plan');
    await shot('today_laptop_top');

    // Verify real Chrome CacheStorage populated by sw.js install precache
    check(await cdp.eval('(async () => { const keys = await caches.keys(); return keys.some(k => k.startsWith("mirna-academy-shell-")); })()'), 'Service Worker populated real Chrome CacheStorage with Core App Shell');

    // Verify PWA Install Guide modal opens & closes cleanly (visual fallback for iOS/Safari)
    await cdp.eval('AcademyPWA.openInstallGuide();');
    await sleep(100);
    check(await cdp.eval('document.getElementById("aos-pwa-guide-modal") !== null'), 'PWA Install Guide modal opens cleanly');
    await shot('pwa_install_modal_laptop');
    await cdp.click('.aos-pwa-guide-done');
    check(await cdp.eval('document.getElementById("aos-pwa-guide-modal") === null'), 'PWA Install Guide modal closes cleanly');

    await cdp.eval('document.querySelector(".aos-faculties-grid").scrollIntoView({ block: "center" });');
    await sleep(120);
    await shot('today_laptop_faculties');
    await cdp.eval('window.scrollTo(0, 0);');

    // 2. Open Dedicated Faculty Interior Page (Arabic & Math) + Tier Filtering
    await cdp.click('[data-aos-action="open-faculty"][data-aos-id="arabic"]');
    check(await cdp.eval('document.querySelector(".aos-faculty-masthead") !== null'), 'Arabic Faculty Interior Masthead renders');
    check(await cdp.eval('document.querySelectorAll(".aos-course-card").length === 12'), 'Arabic Faculty displays all 12 curated courses');
    await shot('faculty_arabic_laptop');

    await cdp.click('[data-aos-action="faculty-tier"][data-aos-id="flagship"]');
    check(await cdp.eval('document.querySelectorAll(".aos-course-card").length === 4'), 'Arabic Flagship filter narrows cleanly to 4 courses');
    await cdp.click('[data-aos-action="open-faculty"][data-aos-id="math"]');
    check(await cdp.eval('document.querySelectorAll(".aos-course-card").length === 9'), 'Math Faculty quick-switcher opens all 9 math courses');
    await shot('faculty_math_laptop');

    // 3. Open Grade-3 Mastery Roadmap & Verify Real Live localStorage Metrics
    await cdp.click('.aos-sidebar [data-aos-nav="roadmap"]');
    check(await cdp.eval('document.querySelectorAll(".aos-roadmap-card").length === 6'), 'Roadmap displays all 6 Grade-3 mastery stages');
    check(await cdp.eval('document.querySelector(".aos-roadmap-list").textContent.includes("١٩ / ٢٠")'), 'Roadmap reflects real live Sentence Theater exam score (19/20)');
    await shot('roadmap_laptop');

    // 4. Open Achievement Vault & Storybook
    await cdp.click('.aos-sidebar [data-aos-nav="vault"]');
    check(await cdp.eval('document.querySelectorAll(".aos-diploma-card").length === 4'), 'Vault displays all 4 academy diplomas');
    check(await cdp.eval('document.querySelector(".aos-stories-grid").textContent.includes("رَسَمَتْ ميرنا")'), 'Vault surfaces Mirna authored storybook sentence');
    await shot('vault_laptop');

    // 5. Open Dad's Daily Planner -> Apply Preset -> Customize Note -> Verify on Home
    await cdp.click('.aos-sidebar [data-aos-nav="planner"]');
    check(await cdp.eval('document.querySelectorAll(".aos-preset-card").length === 4'), 'Dad Planner displays all 4 quick presets');
    await cdp.click('[data-aos-action="apply-preset"][data-aos-id="arabic_boost"]');
    await cdp.eval('(() => { const inp = document.getElementById("aos-dad-note-input"); inp.value = "يا بطلتي ميرنا، أحبكِ كثيراً!"; })()');
    await cdp.click('[data-aos-action="save-note"]');
    await shot('planner_laptop');
    await cdp.click('.aos-sidebar [data-aos-nav="today"]');
    check(await cdp.eval('document.querySelector(".aos-dad-note-bar").textContent.includes("أحبكِ كثيراً")'), 'Custom Dad message appears live on Mirna Home screen');

    // 6. Test Instant Global Search (Normalized Arabic + English + Empty State + Clear)
    await cdp.eval('(() => { const inp = document.getElementById("home-search-input"); inp.value = "هندسه"; app.searchHomeGames(inp.value); })()');
    await sleep(80);
    check(await cdp.eval('document.querySelectorAll(".aos-course-card").length >= 2'), 'Normalized Arabic search "هندسه" finds Geometry courses');
    check(await cdp.eval('!document.getElementById("home-search-clear").classList.contains("hidden")'), 'Clear search button displays');

    await cdp.eval('app.searchHomeGames("Pronoun");');
    await sleep(60);
    check(await cdp.eval('document.querySelector(".aos-course-grid").textContent.includes("Pronoun Master")'), 'English search "Pronoun" finds Pronoun Master');

    await cdp.eval('app.searchHomeGames("كلمةغيرموجودةابدا123");');
    await sleep(60);
    check(await cdp.eval('document.getElementById("home-search-empty") !== null'), 'Unmatched query renders friendly owl empty state');

    await cdp.eval('app.clearHomeSearch();');
    await sleep(60);
    check(await cdp.eval('document.querySelectorAll(".aos-faculty-portal").length === 8'), 'Clear search restores Today Home cleanly');

    // 7. Verify Inner Section Redesign (#view-arabic-kingdom) AND Immersive Studio Launch/Exit (#view-word-detective)
    await cdp.eval('app.loadArabicKingdom();');
    await sleep(320);
    check(await cdp.eval('document.querySelector("#view-arabic-kingdom").classList.contains("active")'), 'Arabic Kingdom inner view activates');
    check(await cdp.eval('document.body.classList.contains("in-inner-view")'), 'Inner section activates in-inner-view chrome mode');
    check(await cdp.eval('document.querySelectorAll("#view-arabic-kingdom .ak-card").length === 10'), 'Arabic Kingdom displays all 10 redesigned cards');
    await shot('inner_arabic_kingdom_laptop');
    await cdp.eval('app.exitArabicKingdom();');
    await sleep(150);

    await cdp.eval('app.startWordDetective();');
    await sleep(150);
    check(await cdp.eval('document.querySelector("#view-word-detective").classList.contains("active") && document.body.classList.contains("academy-immersive")'), 'Immersive studio activates full-screen focus mode');
    await cdp.eval('app.exitWordDetective();');
    await sleep(150);
    check(await cdp.eval('document.querySelector("#view-home").classList.contains("active") && !document.body.classList.contains("academy-immersive")'), 'Returning from immersive studio restores Academy OS cleanly');

    // 8. Full Responsive Audit across 8 Mobile, Tablet & Laptop Viewports (320px .. 1440px)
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
        for (const tab of ['today', 'faculties', 'roadmap', 'vault', 'planner']) {
            await cdp.eval(`AcademyOS.goTab(${JSON.stringify(tab)}); window.scrollTo(0, 0);`);
            await sleep(50);
            const overflow = await cdp.eval('document.documentElement.scrollWidth - window.innerWidth');
            check(overflow <= 2, `Zero horizontal overflow at ${w}x${h} on tab=${tab} (overflow=${overflow}px)`);
            const txt = await cdp.eval('document.getElementById("academy-workspace").innerText');
            check(!DUTCH_FORBIDDEN.test(txt), `Zero Dutch words at ${w}x${h} on tab=${tab}`);
        }
        // Check Arabic Faculty Interior & Arabic Kingdom Inner View overflow too!
        await cdp.eval('AcademyOS.openFaculty("arabic"); window.scrollTo(0, 0);');
        await sleep(50);
        const facOverflow = await cdp.eval('document.documentElement.scrollWidth - window.innerWidth');
        check(facOverflow <= 2, `Zero horizontal overflow at ${w}x${h} on Faculty Interior (overflow=${facOverflow}px)`);

        if (w === 768) {
            await cdp.eval('AcademyOS.goTab("today"); window.scrollTo(0, 0);');
            await sleep(80);
            await shot('today_tablet');
        }
        if (w === 390) {
            await cdp.eval('AcademyOS.goTab("today"); window.scrollTo(0, 0);');
            await sleep(80);
            await shot('today_phone');
            await cdp.eval('AcademyOS.openFaculty("arabic"); window.scrollTo(0, 0);');
            await sleep(80);
            await shot('faculty_phone');
        }
    }

    check(cdp.errors.length === 0, 'Zero browser exceptions: ' + cdp.errors.join('\n'));
    console.log(`Mirna Global Academy Learning OS browser checks passed (${assertions} assertions across 8 viewports).`);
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
