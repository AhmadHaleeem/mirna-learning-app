'use strict';
// Dependency-free integration checks. Run: node tests/geometryJourney.browser.cjs
// Set CHROME_PATH if Chrome is installed somewhere else.
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const types = { '.js': 'application/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
    const file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
    if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
    fs.readFile(file, (error, contents) => {
        if (error) return res.writeHead(404).end();
        if (file.endsWith('/geometrylab.js')) contents = Buffer.from(contents.toString().replace('    return {\n        init,', '    window.__geoTest = { state, PAPER_EXAM, QUIZ_QUESTIONS };\n    return {\n        init,'));
        res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
        res.end(contents);
    });
});
class CDP {
    constructor(ws) {
        this.ws = ws; this.id = 0; this.pending = new Map(); this.errors = [];
        ws.addEventListener('message', event => {
            const message = JSON.parse(event.data);
            if (message.method === 'Runtime.exceptionThrown') this.errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
            const pending = this.pending.get(message.id);
            if (!pending) return;
            this.pending.delete(message.id);
            if (message.error) pending.reject(new Error(JSON.stringify(message.error))); else pending.resolve(message.result);
        });
    }
    send(method, params = {}) {
        return new Promise((resolve, reject) => {
            const id = ++this.id;
            const timer = setTimeout(() => { this.pending.delete(id); reject(new Error('CDP timeout: ' + method)); }, 15000);
            this.pending.set(id, { resolve: value => { clearTimeout(timer); resolve(value); }, reject: error => { clearTimeout(timer); reject(error); } });
            this.ws.send(JSON.stringify({ id, method, params }));
        });
    }
    async eval(expression) {
        const result = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
        if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
        return result.result.value;
    }
    click(selector) {
        return this.eval(`(() => {const button=document.querySelector(${JSON.stringify(selector)});if(!button)throw new Error('Missing ${selector}');button.click();})()`);
    }
    async wait(expression) {
        for (let i = 0; i < 120; i++) { if (await this.eval(expression)) return; await sleep(100); }
        throw new Error('Timed out: ' + expression);
    }
}
let chrome, cdp;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mirna-geometry-chrome-'));
let count = 0;
const check = (value, message) => { assert.ok(value, message); count++; };
const key = 'mirna_geometry_journey_v1';
const action = (name, value) => cdp.click(`[data-gj="${name}"]${value === undefined ? '' : `[data-value="${value}"]`}`);
const stored = () => cdp.eval(`JSON.parse(localStorage.getItem('${key}'))`);
async function screenshot(name) {
    if (!process.env.GEOMETRY_SCREENSHOT_DIR) return;
    const result = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    fs.mkdirSync(process.env.GEOMETRY_SCREENSHOT_DIR, { recursive: true });
    fs.writeFileSync(path.join(process.env.GEOMETRY_SCREENSHOT_DIR, name + '.png'), Buffer.from(result.data, 'base64'));
}
async function playLesson(skill) {
    await cdp.eval(`document.querySelector('.gj-map').open=true`);
    await action('start', skill);
    check(await cdp.eval('document.activeElement.id==="gj-title"'), 'Mission heading receives focus');
    await action('try');
    const actions = { point: ['stamp'], segment: ['أ', 'د', 'longer', 'longer'], ray: ['extend', 'extend'], line: ['left', 'right'],
        angle: ['هـ', 'wider'], open_curve: ['toggle'], closed_curve: ['toggle'], broken_line: ['add', 'add', 'add'] };
    for (const value of actions[skill]) await action('play', value);
    await action('check');
}
async function finishQuestions(skill, variant = 0) {
    for (const kind of ['identify', 'property']) {
        const answer = await cdp.eval(`GeometryJourney.createQuestion('${skill}','${kind}',${variant}).correct`);
        await action('answer', answer);
        check(await cdp.eval('[...document.querySelectorAll("[data-gj=answer]")].every(button=>button.disabled)'), 'Successful answer locks options');
        await action('next');
    }
}
async function layout(width, height) {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    const result = await cdp.eval(`(() => { const shell=document.querySelector('.geo-shell'); return {overflow:shell.scrollWidth-shell.clientWidth, outside:[...shell.querySelectorAll('button,summary')].filter(el=>el.getClientRects().length).filter(el=>{const r=el.getBoundingClientRect();return r.left < -1 || r.right > innerWidth+1;}).map(el=>el.textContent)};})()`);
    check(result.overflow <= 2 && result.outside.length === 0, `No overflow at ${width}x${height}: ${JSON.stringify(result)}`);
}
(async () => {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;
    const chromeBin = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p));
    chrome = spawn(chromeBin || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        ['--headless=new', '--no-sandbox', '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
    chrome.on('error', error => console.error(error));
    const activePort = path.join(profile, 'DevToolsActivePort');
    for (let i = 0; i < 150 && !fs.existsSync(activePort); i++) await sleep(100);
    check(fs.existsSync(activePort), 'Chrome started');
    const debugPort = fs.readFileSync(activePort, 'utf8').split('\n')[0];
    const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
    const ws = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
    await new Promise(resolve => ws.addEventListener('open', resolve, { once: true }));
    cdp = new CDP(ws);
    await cdp.send('Runtime.enable'); await cdp.send('Page.enable');
    await cdp.send('Page.bringToFront');
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html?game=geometryLab` });
    await cdp.wait('!!document.querySelector(".gj-home")');
    await cdp.eval('app.isMuted=true;AudioCoordinator.setMuted(true)');
    check(await cdp.eval('!document.querySelector(".geo-extras").open'), 'Extras are collapsed by default');
    check(await cdp.eval('document.querySelectorAll(".gj-map [data-gj=start]").length===8'), 'All eight concepts are available');
    for (const [width, height] of [[360, 800], [390, 844], [800, 1024], [1280, 800]]) await layout(width, height);
    await layout(390, 844);
    await screenshot('geometry-home-phone');
    await cdp.eval('document.querySelector(".gj-home [data-gj=start]").focus()');
    check(await cdp.eval('document.activeElement.dataset.gj==="start"'), 'Native start button receives keyboard focus');
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r', unmodifiedText: '\r' });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    check(await cdp.eval('!!document.querySelector("[data-gj=try]")'), 'A keyboard Enter starts a mission');
    await action('home');

    for (const skill of ['point', 'segment', 'ray', 'line', 'angle', 'open_curve', 'closed_curve', 'broken_line']) {
        await playLesson(skill);
        check(await cdp.eval('!document.querySelector(".gj-choices").innerText.includes("المستقيم")'), 'Recognition options do not reveal concept names');
        await layout(360, 800);
        check(await cdp.eval('[...document.querySelectorAll(".gj-choice")].every(el=>el.getBoundingClientRect().bottom<=innerHeight)'), 'All three drawings fit on a phone without scrolling');
        if (skill === 'ray') await screenshot('geometry-question-phone');
        await finishQuestions(skill);
        await action('home');
    }
    let progress = await stored();
    check(progress.completed.length === 8 && progress.records.length === 16, 'Every concept has two saved independent first attempts');
    check(await cdp.eval('__geoTest.state.stars===24'), 'One participation reward per mission');
    await cdp.eval('app.startGeometryLab()');
    check((await stored()).completed.length === 8, 'Progress survives reentry');
    await playLesson('segment'); await finishQuestions('segment', 1); await action('home');
    check(await cdp.eval('__geoTest.state.stars===24'), 'Replay cannot duplicate mission stars');
    await playLesson('segment');
    await action('answer', 'segment'); await action('next');
    check(await cdp.eval('document.querySelector(".gj-board path[d=\\"M55 85 H160\\"]")!==null'), 'The three-unit segment spans exactly three ruler intervals');
    await action('answer', '٣ وحدات'); await action('next'); await action('home');

    // Help from extras is tracked, even if a different tab supplied it.
    await playLesson('ray');
    await cdp.eval('GeometryLab.setTab("heroes");GeometryLab.setTab("journey")');
    await action('answer', 'ray');
    check((await stored()).records.at(-1).assisted, 'Reference navigation disqualifies independence');
    await action('next');
    const rayAnswer = await cdp.eval('GeometryJourney.createQuestion("ray","property",1).correct');
    await action('answer', rayAnswer); await action('next'); await action('home');
    await playLesson('angle');
    await action('answer', 'ray'); await action('answer', 'angle'); await action('answer', 'angle');
    progress = await stored();
    check(progress.records.at(-1).correct === false, 'Wrong-first retry never overwrites the original result');
    const before = progress.records.length;
    await action('answer', 'angle');
    check((await stored()).records.length === before, 'Repeated answer clicks do not duplicate records');
    await action('home');

    // A next-day review uses a new drawing and cannot simply inherit a completion flag.
    await cdp.eval(`(() => {const p=JSON.parse(localStorage.getItem('${key}'));p.records=p.records.filter(r=>r.skill!=="point");const at=Date.now()-2*86400000;p.records.push(...["identify","property"].map(kind=>({skill:"point",kind,variant:0,correct:true,assisted:false,at})));localStorage.setItem('${key}',JSON.stringify(p));app.startGeometryLab();document.querySelector(".gj-parent").open=true;})()`);
    await action('review', 'point');
    await finishQuestions('point', 1);
    await action('home');
    check(await cdp.eval('GeometryJourney.evidence("point").recalled'), 'Both fresh next-day answers produce delayed-recall evidence');
    await cdp.eval('document.querySelector(".gj-parent").open=true');
    await layout(1280, 800);
    await cdp.eval('document.querySelector(".gj-parent").scrollIntoView()');
    await screenshot('geometry-parent-desktop');

    // The existing quiz ends exactly once and only its first responses score.
    await cdp.eval('GeometryLab.setTab("quiz");GeometryLab.restartQuiz()');
    const starsBeforeQuiz = await cdp.eval('__geoTest.state.stars');
    for (let i = 0; i < 12; i++) {
        await cdp.eval(`GeometryLab.answerQuiz(__geoTest.QUIZ_QUESTIONS[${i}].correct);GeometryLab.answerQuiz(__geoTest.QUIZ_QUESTIONS[${i}].correct);GeometryLab.nextQuiz()`);
    }
    check(await cdp.eval('__geoTest.state.quizFinished && __geoTest.state.quizScore===12'), 'Quiz has a finite twelve-question round');
    check(await cdp.eval(`__geoTest.state.stars===${starsBeforeQuiz + 24}`), 'Quiz repeated clicks cannot inflate rewards');
    await cdp.eval('GeometryLab.restartQuiz();GeometryLab.answerQuiz(__geoTest.QUIZ_QUESTIONS[0].correct)');
    check(await cdp.eval(`__geoTest.state.stars===${starsBeforeQuiz + 24}`), 'Quiz reward keys survive replay');

    // Answer reveal is a worked example, not a result or an achievement.
    await cdp.eval('GeometryLab.setTab("exam");GeometryLab.resetExam();GeometryLab.setExamAnswer("part1",1,"المستقيم")');
    check(await cdp.eval('!document.querySelector(".geo-exam-progress-wrap").innerText.includes("نتيجة")'), 'No live correctness oracle during the paper');
    await cdp.eval('GeometryLab.gradeExam()');
    check(await cdp.eval('!__geoTest.state.examGraded && !!__geoTest.state.examMessage'), 'Incomplete paper is explicitly flagged');
    const starsBeforeModel = await cdp.eval('__geoTest.state.stars');
    await cdp.eval('GeometryLab.solveExam100();GeometryLab.gradeExam();GeometryLab.openCertificate()');
    check(await cdp.eval(`!__geoTest.state.showCertificate && __geoTest.state.stars===${starsBeforeModel}`), 'Model answers cannot unlock a certificate or stars');
    await cdp.eval('GeometryLab.resetExam();for(const part of __geoTest.PAPER_EXAM.parts)for(const item of part.items)GeometryLab.setExamAnswer(part.id,item.id,item.correct);GeometryLab.gradeExam();GeometryLab.gradeExam()');
    check(await cdp.eval(`__geoTest.state.showCertificate && __geoTest.state.stars===${starsBeforeModel + 20}`), 'A submitted paper earns at most one reward');
    await cdp.eval('GeometryLab.closeCertificate();GeometryLab.setExamAnswer("part1",1,"نصف المستقيم")');
    check(await cdp.eval('__geoTest.state.examAnswers.part1[1]==="المستقيم"'), 'Graded answers cannot be edited without resetting');

    // Every optional activity remains usable on a phone and tablet.
    for (const tab of ['journey', 'heroes', 'sandbox', 'quiz', 'symbols', 'exam']) {
        await cdp.eval(`GeometryLab.setTab('${tab}')`);
        await layout(360, 800); await layout(800, 1024);
    }
    await cdp.eval('GeometryLab.cleanup();app.startGeometryLab()');
    await playLesson('point');
    await action('answer', 'point');
    check(await cdp.eval('__geoTest.state.stars===Number(localStorage.getItem("mirna_geo_stars"))'), 'Stars persist consistently');
    check(cdp.errors.length === 0, 'No browser exceptions: ' + cdp.errors.join('\n'));
    console.log(`Geometry browser checks passed (${count} assertions).`);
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
