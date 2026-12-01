'use strict';
// Dependency-free Chrome/CDP regression suite.
// Run: node tests/wordProblems.browser.cjs
// Set CHROME_PATH when Chrome is installed somewhere else.
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const chromePath = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p)) || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const types = { '.js': 'application/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = path.resolve(root, '.' + pathname);
    if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    fs.readFile(file, (err, contents) => {
        if (err) { res.writeHead(404).end(); return; }
        // Expose private state ONLY in test-server responses, never in production files.
        if (file.endsWith('/wordproblemscoach.js')) contents = Buffer.from(contents.toString().replace('return { init, cleanup, render,', 'window.__coachTest = { current, getState: () => state, getProgress: () => progress };\n    return { init, cleanup, render,'));
        if (file.endsWith('/wordproblemslab.js')) contents = Buffer.from(contents.toString().replace('    return {\n        init,', '    window.__labTest = { getState: () => state, DETECTIVE_QUESTIONS };\n    return {\n        init,'));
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
        const id = ++this.id;
        return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => { this.pending.delete(id); reject(new Error('CDP timeout: ' + method)); }, 15000);
            this.pending.set(id, { resolve: value => { clearTimeout(timeout); resolve(value); }, reject: error => { clearTimeout(timeout); reject(error); } });
            this.ws.send(JSON.stringify({ id, method, params }));
        });
    }
    async eval(expression) {
        const result = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
        if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
        return result.result.value;
    }
    async click(selector) { await this.eval(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) throw new Error('Missing button: ' + ${JSON.stringify(selector)}); el.click(); })()`); }
    async wait(expression) {
        for (let i = 0; i < 120; i++) { if (await this.eval(expression)) return; await sleep(100); }
        throw new Error('Timed out waiting: ' + expression);
    }
}
let chrome, cdp;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mirna-word-problems-chrome-'));
let assertions = 0;
function check(value, message) { assert.ok(value, message); assertions++; }
async function readProgress() { return cdp.eval(`__coachTest.getProgress()`); }
async function fillCurrent(overrides = {}) {
    await cdp.eval(`(() => { const p = __coachTest.current(); const values = { n1: String(p.n1), n2: String(p.n2), op: p.op, answer: String(p.answer), unit: p.unit, final: '', remainder: p.remainder === undefined ? '' : String(p.remainder), intermediate: p.intermediate === undefined ? '' : String(p.intermediate), ...${JSON.stringify(overrides)} }; for (const [name,value] of Object.entries(values)) { const el = document.querySelector('.wpc-answer [name="' + name + '"]'); if (el) { el.value = value; el.dispatchEvent(new Event('input',{bubbles:true})); } } })()`);
}
async function checkTaughtPool() {
    check(await cdp.eval('__coachTest.getState().session.questions.every(p => WordProblemsCoach.isSkillEnabled(p.skill) && ["+","-"].includes(p.op) && p.intermediate === undefined && p.remainder === undefined)'), 'Every question uses only taught skills and operations');
}
async function fireAction(kind, action, value) {
    await cdp.eval(`(() => {const button=document.createElement('button');button.setAttribute(${JSON.stringify(kind === 'coach' ? 'data-wpc' : 'data-wpl-action')},${JSON.stringify(action)});button.setAttribute(${JSON.stringify(kind === 'coach' ? 'data-value' : 'data-wpl-val')},${JSON.stringify(value || '')});document.querySelector('.wpl-container').append(button);button.click();button.remove();})()`);
}
async function finishMission(wrongAt = -1) {
    const length = await cdp.eval('__coachTest.getState().session.questions.length');
    for (let i = 0; i < length; i++) {
        check(await cdp.eval('[...document.querySelector("[name=op]").options].map(o=>o.value).join(",")===",+,-"'), 'Question offers only addition and subtraction');
        await fillCurrent(i === wrongAt ? { answer: '99999' } : {});
        await cdp.click('[data-wpc="submit"]');
        if (await cdp.eval('WordProblemsCoach.isExamActive()')) {
            check(await cdp.eval('!document.querySelector(".wpc-solution")'), 'Exam must not reveal solutions before completion');
            check(await cdp.eval('document.querySelector(".wpc-feedback").textContent.includes("حُفظت")'), 'Exam feedback must not reveal correctness');
        }
        await cdp.click('[data-wpc="next"]');
    }
}
async function setGuideEquation(p, remainder) {
    await cdp.eval(`(() => { const p = ${JSON.stringify(p)}; const click = (action, value) => document.querySelector('[data-wpl-action="' + action + '"]' + (value === undefined ? '' : '[data-wpl-val="' + value + '"]')).click(); for (const [slot,value] of Object.entries({num1:p.num1,num2:p.num2,res:p.answer,...${remainder === undefined ? '{}' : '{remainder:' + JSON.stringify(remainder) + '}'} })) { click('focus-eq-slot',slot); for (const digit of String(value)) click('key',digit); } click('set-eq-op',p.op); })()`);
}
async function checkLayout(width, height, tab = 'journey', question = false) {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    await cdp.eval(`app.startWordProblems(${JSON.stringify(tab)})`);
    if (question) await cdp.click('[data-wpc="begin"]');
    await sleep(80);
    const overflow = await cdp.eval(`(() => { const box = document.querySelector('.wpl-container'); const nav=box.querySelector('.wpl-tabs'); const controls = [...box.querySelectorAll('input,select,[data-wpc],.wpl-tab-btn')].filter(el=>el.getClientRects().length); const rows=[...nav.querySelectorAll('button')].map(el=>el.getBoundingClientRect().top); return { shell: box.scrollWidth - box.clientWidth, nav:nav.scrollWidth-nav.clientWidth, rowCount:new Set(rows.map(n=>Math.round(n))).size, outside: controls.filter(el=> {const r=el.getBoundingClientRect();return r.left < -1 || r.right > innerWidth+1;}).map(el=>el.outerHTML.slice(0,120)) }; })()`);
    check(overflow.shell <= 2 && overflow.nav <= 2 && overflow.outside.length === 0, `Overflow ${width}x${height}, ${tab}/${question}: ${JSON.stringify(overflow)}`);
    check(overflow.rowCount === (width > 980 ? 2 : 3), `Activities form balanced rows at ${width}px`);
}
(async () => {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;
    chrome = spawn(chromePath, ['--headless=new', '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-dev-shm-usage', '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
    chrome.on('error', error => console.error(error));
    const activePortFile = path.join(profile, 'DevToolsActivePort');
    for (let i = 0; i < 150 && !fs.existsSync(activePortFile); i++) await sleep(100);
    check(fs.existsSync(activePortFile), 'Chrome started');
    const debugPort = fs.readFileSync(activePortFile, 'utf8').split('\n')[0];
    const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
    const target = targets.find(t => t.type === 'page');
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise(resolve => ws.addEventListener('open', resolve, { once: true }));
    cdp = new CDP(ws);
    await cdp.send('Runtime.enable'); await cdp.send('Page.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html?game=wordProblems` });
    await cdp.wait('!!document.querySelector(".wpc-home")');
    await cdp.eval(`window.__rewards=[]; window.__daily=0; app.addReward=(...args)=>__rewards.push(args); app.completeDailyChallengeFor=()=>__daily++; Utils.playSound=()=>{}; AudioCoordinator.setMuted(true);`);
    check(await cdp.eval('document.querySelector("#view-word-problems").classList.contains("active")'), 'Deep link opens the section');
    check(await cdp.eval('document.querySelectorAll(".wpc-skill").length===5'), 'Only the five addition/subtraction skills are shown');
    check(await cdp.eval('document.querySelectorAll(".wpl-tabs button").length===5 && !document.querySelector("[data-wpl-val=division],[data-wpl-val=studio]")'), 'Advanced activity tabs are absent');
    await cdp.eval('app.state.dailyChallenge={gameKey:"wordProblems",completed:false};app.startWordProblems();');
    check(await cdp.eval('!app.state.dailyChallenge.completed'), 'Opening alone does not complete the daily challenge');

    // Typed work survives model/help rendering, and focus moves to the visible new DOM.
    await cdp.click('[data-wpc="begin"]');
    check(await cdp.eval('document.activeElement.id === "wpc-question-title"'), 'Question focus is restored after render');
    await fillCurrent();
    const typed = await cdp.eval('document.querySelector("[name=n1]").value');
    await cdp.click('[data-wpc="model"]'); await cdp.click('[data-wpc="model-choice"][data-value="parts"]'); await cdp.click('[data-wpc="join"]');
    check(await cdp.eval('document.querySelectorAll("[data-wpc=model-choice]").length===2 && !document.querySelector("[data-value=groups]")'), 'Only parts and comparison models are available');
    check(await cdp.eval('document.querySelector("[name=n1]").value') === typed, 'Model preserves typed answers');
    check(await cdp.eval('document.querySelector(".wpc-bar-parts").classList.contains("is-joined")'), 'Interactive parts join');
    await cdp.click('[data-wpc="submit"]');
    let progress = await readProgress();
    check(progress.records.length === 1 && !progress.records[0].independent && progress.records[0].assisted, 'Guided completion is not independent mastery');
    await cdp.eval('app.startWordProblems()');

    // Perfect independent mission earns skill evidence once per distinct question.
    await cdp.click('[data-wpc="level"][data-value="solo"]'); await cdp.click('[data-wpc="begin"]');
    const before = (await readProgress()).records.length;
    await finishMission();
    progress = await readProgress();
    check(progress.records.slice(before).length === 6 && progress.records.slice(before).every(r => r.independent && r.correct), 'Independent first attempts recorded correctly');
    check(progress.reviewAt > Date.now(), 'Delayed review scheduled');
    await cdp.click('[data-wpc="home"]');
    check(await cdp.eval('document.querySelector("[data-wpc=select][data-value=whole]").textContent.includes("أداء مستقل قوي")'), 'Six fresh independent answers strengthen a skill');

    // Global reference help also disqualifies independent success; modal keyboard trap works.
    await cdp.click('[data-wpc="begin"]'); await fillCurrent();
    await cdp.click('[data-wpl-action="toggle-cheatsheet"]');
    check(await cdp.eval('document.querySelectorAll(".wpl-rule-row").length===2 && !/[×÷]|الضرب|القسمة/.test(document.querySelector(".wpl-modal-content").textContent)'), 'Reference guide teaches only addition/subtraction');
    check(await cdp.eval('document.activeElement.classList.contains("wpl-close-btn")'), 'Reference guide receives focus');
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', modifiers: 8 });
    check(await cdp.eval('document.activeElement.textContent.includes("فهمت")'), 'Dialog traps reverse Tab');
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape' });
    check(await cdp.eval('!document.querySelector(".wpl-modal-content")'), 'Escape closes guide');
    await cdp.click('[data-wpc="submit"]');
    progress = await readProgress();
    check(!progress.records.at(-1).independent && progress.records.at(-1).assisted, 'Reference-guide help is not counted as independent');

    // Wrong-first retry is a single unsuccessful first attempt, not a second success record.
    await cdp.eval('app.startWordProblems()'); await cdp.click('[data-wpc="level"][data-value="solo"]'); await cdp.click('[data-wpc="begin"]');
    const recordsBeforeRetry = (await readProgress()).records.length;
    await fillCurrent({ answer: '99999' }); await cdp.click('[data-wpc="submit"]');
    await cdp.click('[data-wpc="help"]'); await fillCurrent(); await cdp.click('[data-wpc="submit"]');
    progress = await readProgress();
    check(progress.records.length === recordsBeforeRetry + 1 && !progress.records.at(-1).correct, 'Retry cannot erase the wrong first attempt');
    check(await cdp.eval('__coachTest.getState().session.assisted===1'), 'Help after a failed first attempt is reflected in the session');

    // Mixed assessment with one incorrect answer, delayed feedback, no duplicate awards.
    await cdp.eval('app.startWordProblems()'); await cdp.click('[data-wpc="exam"]');
    check(await cdp.eval('document.querySelector(".wpl-tabs").inert && document.querySelector(".wpl-cheatsheet-btn").disabled && !document.querySelector("[data-wpc=help]")'), 'Exam blocks outside help and topic tabs');
    const skills = await cdp.eval('__coachTest.getState().session.questions.map(p=>p.skill)');
    check(new Set(skills).size === 5 && skills.length === 12, 'Exam has twelve questions across all five taught skills');
    await checkTaughtPool();
    check(await cdp.eval('new Set(__coachTest.getState().session.questions.filter(p=>p.skill==="compare").map(p=>Object.entries(p.model).find(([key,value])=>value===null)[0])).size===3'), 'Exam covers larger, smaller and difference unknowns');
    await finishMission(3);
    progress = await readProgress();
    check(progress.exams.at(-1).score === 11, 'Exam reports exact first-attempt score');
    check(await cdp.eval('document.querySelectorAll(".wpc-review-list details").length===12'), 'Exam reveals a complete review only after completion');
    const rewardsBeforeReplay = await cdp.eval('__rewards.length');
    await cdp.click('[data-wpc="retry"]'); await finishMission(4);
    check(await cdp.eval('__rewards.length') === rewardsBeforeReplay, 'Replaying a passed exam does not duplicate its reward');

    // A genuine delayed review is saved separately from early practice.
    await cdp.eval(`(() => {const p=JSON.parse(localStorage.getItem('mirnaWordProblemsMasteryV1'));p.reviewAt=Date.now()-1;localStorage.setItem('mirnaWordProblemsMasteryV1',JSON.stringify(p));app.startWordProblems();})()`);
    await cdp.click('[data-wpc="review"]');
    await checkTaughtPool();
    check(await cdp.eval('__coachTest.getState().session.delayed'), 'Review recognizes elapsed waiting period');
    await finishMission();
    check((await readProgress()).delayedReviews.at(-1).score === 6, 'Delayed retention score is stored');

    // Paused activities cannot be reached through old starter arguments/actions.
    for (const tab of ['division', 'studio']) {
        await cdp.eval(`app.startWordProblems(${JSON.stringify(tab)})`);
        check(await cdp.eval('!!document.querySelector(".wpc-home")'), 'Old advanced tab safely falls back to the learning map');
        await fireAction('lab', 'set-mode', tab);
        check(await cdp.eval('!!document.querySelector(".wpc-home")'), 'Forged advanced tab action is ignored');
    }
    const divisionCount = await cdp.eval('WordProblemsLab.DIVISION_PROBLEMS.length');
    for (const action of ['select-div','set-div-filter','dist-auto','studio-launch']) await fireAction('lab', action, '0');
    check(await cdp.eval('WordProblemsLab.DIVISION_PROBLEMS.length') === divisionCount, 'Disabled distribution/studio actions cannot create advanced problems');
    for (const skill of ['multiply','share','groups','remainder','twoStep']) {
        await cdp.eval('app.startWordProblems()');
        await fireAction('coach','select',skill); await fireAction('coach','repair',skill);
        check(await cdp.eval('!!document.querySelector(".wpc-home") && WordProblemsCoach.isSkillEnabled(__coachTest.getState().selected)'), 'Disabled selection/repair cannot open ' + skill);
        await cdp.eval(`__coachTest.getState().selected=${JSON.stringify(skill)}`);
        await cdp.click('[data-wpc="begin"]'); await checkTaughtPool();
        await cdp.eval(`__coachTest.getState().selected=${JSON.stringify(skill)};app.startWordProblems()`);
        check(await cdp.eval('WordProblemsCoach.isSkillEnabled(__coachTest.getState().selected)'), 'Reopening normalizes stale selected skill ' + skill);
    }

    // Textbook comparison still assesses both questions; guided keys are + and - only.
    await cdp.eval('app.startWordProblems("textbook")');
    check(await cdp.eval('document.querySelectorAll(".wpl-op-key").length===2'), 'Only two guided operation keys are visible');
    await fireAction('lab','set-eq-op','×');
    check(await cdp.eval('__labTest.getState().eqOp===""'), 'Untaught operation action is ignored');
    await cdp.click('[data-wpl-action="set-step"][data-wpl-val="4"]');
    check(await cdp.eval('!document.querySelector(".wpl-step-content-card").textContent.includes("٢٥٥٧")'), 'Checking step does not expose the solution early');
    await cdp.click('[data-wpl-action="select-tb"][data-wpl-val="1"]');
    const race = await cdp.eval('WordProblemsLab.TEXTBOOK_PROBLEMS[1]'); await setGuideEquation(race);
    await cdp.click('[data-wpl-action="submit-full-equation"]');
    check(await cdp.eval('document.querySelector(".wpl-feedback").classList.contains("error")'), 'The first comparison question must also be answered');
    await cdp.eval('const choice=document.querySelector("[data-wpl-input=comparison]");choice.value="horse";choice.dispatchEvent(new Event("change",{bubbles:true}));');
    await cdp.click('[data-wpl-action="submit-full-equation"]');
    check(await cdp.eval('document.querySelector(".wpl-feedback").classList.contains("success")'), 'Both comparison answers pass');

    await cdp.eval('app.startWordProblems("mental")'); await cdp.click('[data-wpl-action="mental-hint"]');
    check(await cdp.eval('!JSON.parse(localStorage.getItem("mirnaWordProblemsProgressV3")).solvedMental.includes(0)'), 'Viewing mental explanation does not mark solved');
    await cdp.eval('const mental=document.querySelector("[data-wpl-input=mental]");mental.value="٥٠٠٠";mental.dispatchEvent(new Event("input",{bubbles:true}));');
    await cdp.click('[data-wpl-action="solve-mental"]');
    check(await cdp.eval('JSON.parse(localStorage.getItem("mirnaWordProblemsProgressV3")).solvedMental.includes(0)'), 'Arabic-digit mental answer is graded');
    await cdp.eval('app.startWordProblems("detective")'); await cdp.click('[data-wpl-action="choose-op"][data-wpl-val="+"]');
    const detectiveRewards = await cdp.eval('__rewards.length');
    await cdp.click('[data-wpl-action="choose-op"][data-wpl-val="+"]');
    check(await cdp.eval('__rewards.length') === detectiveRewards, 'Detective answers are latched against duplicate rewards');

    await cdp.eval('app.startWordProblems("detective")');
    const expectedIndices = [0,1,4,6,8,9];
    for (const index of expectedIndices) {
        check(await cdp.eval('__labTest.getState().currentDetIndex') === index, 'Detective preserves original bank index ' + index);
        check(await cdp.eval('document.querySelectorAll("[data-wpl-action=choose-op]").length===2'), 'Detective offers only two operations');
        const op = await cdp.eval('__labTest.DETECTIVE_QUESTIONS[__labTest.getState().currentDetIndex].correctOp');
        await cdp.click(`[data-wpl-action="choose-op"][data-wpl-val="${op}"]`);
        await cdp.click('[data-wpl-action="next-detective"]');
    }
    check(await cdp.eval('__labTest.getState().currentDetIndex===0'), 'Detective cycles only through taught content');
    check(await cdp.eval('JSON.parse(localStorage.getItem("mirnaWordProblemsProgressV3")).detectiveSolved.every(i=>[0,1,4,6,8,9].includes(i))'), 'New detective progress uses original taught IDs');

    // Historical future progress is retained but excluded from current metrics.
    await cdp.eval(`(() => {
        const key='mirnaWordProblemsProgressV3';const p=JSON.parse(localStorage.getItem(key));
        p.solvedDivision=['div_cupcakes_4'];p.detectiveSolved.push(2);localStorage.setItem(key,JSON.stringify(p));
        const masteryKey='mirnaWordProblemsMasteryV1';const m=JSON.parse(localStorage.getItem(masteryKey));
        m.records.push({id:'paused:1',skill:'multiply',correct:true,independent:true,assisted:false,at:Date.now()});
        localStorage.setItem(masteryKey,JSON.stringify(m));app.startWordProblems();
    })()`);
    await cdp.click('[data-wpc="begin"]'); await fillCurrent(); await cdp.click('[data-wpc="submit"]');
    check((await readProgress()).records.some(r=>r.id==='paused:1'), 'Dormant mastery history survives saving new answers');
    await cdp.eval('app.startWordProblems("detective")'); await cdp.click('[data-wpl-action="choose-op"][data-wpl-val="+"]');
    check(await cdp.eval('JSON.parse(localStorage.getItem("mirnaWordProblemsProgressV3")).solvedDivision.includes("div_cupcakes_4") && JSON.parse(localStorage.getItem("mirnaWordProblemsProgressV3")).detectiveSolved.includes(2)'), 'Dormant division and detective history is preserved');

    // URL tab parameters are gated as well as direct JS starter arguments.
    for (const tab of ['division','studio']) {
        await cdp.send('Page.navigate',{url:`http://127.0.0.1:${port}/index.html?game=wordProblems&tab=${tab}`});
        await cdp.wait('!!document.querySelector(".wpc-home")');
        check(await cdp.eval('!document.querySelector(".wpl-division-lab,.wpl-studio-box")'), 'Old advanced URL is blocked: ' + tab);
    }

    // Include the old desktop breakpoint bug and normal/wide desktop layouts.
    for (const [width, height] of [[320,740],[360,800],[390,844],[800,1280],[980,800],[981,800],[1280,800],[1440,900],[1920,1080]]) {
        await checkLayout(width,height,'journey'); await checkLayout(width,height,'journey',true);
        for (const tab of ['textbook','extra','mental','detective']) await checkLayout(width,height,tab);
    }
    await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await cdp.eval('app.startWordProblems()');
    check(await cdp.eval('getComputedStyle(document.querySelector(".wpc-mascot")).animationName==="none"'), 'Reduced motion disables new animation');
    await cdp.eval('app.startWordProblems("textbook")');
    check(await cdp.eval('getComputedStyle(document.querySelector(".wpl-carousel-3d")).animationName==="none"'), 'Reduced motion disables legacy animation');
    await cdp.click('[data-wpl-action="exit"]');
    check(await cdp.eval('document.querySelector("#view-home").classList.contains("active") && !WordProblemsCoach.isExamActive()'), 'Exit returns home and cleans assessment state');
    check(cdp.errors.length === 0, 'No browser exceptions: ' + cdp.errors.join('\n'));
    console.log(`PASS: ${assertions} browser assertions; addition/subtraction only, 320–1920px layouts.`);
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => {
    if (cdp) cdp.ws.close();
    if (chrome) { chrome.kill('SIGTERM'); await sleep(500); }
    server.close();
    try { fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:100}); } catch (e) {}
});



