'use strict';
// Run: node tests/songGarden.browser.cjs. Optional: CHROME_PATH, SONG_SCREENSHOT_DIR.
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const prefix = '/learning/';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const types = { '.js': 'application/javascript', '.css': 'text/css', '.html': 'text/html', '.m4a': 'audio/mp4', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg' };
const requests = [];
const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    requests.push(url.pathname);
    if (!url.pathname.startsWith(prefix)) return res.writeHead(404).end();
    const file = path.resolve(root, decodeURIComponent(url.pathname.slice(prefix.length)));
    if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
    fs.readFile(file, (error, contents) => {
        if (error) return res.writeHead(404).end();
        if (file.endsWith('/songgarden.js')) contents = Buffer.from(contents.toString().replace('    return { init, cleanup };',
            '    window.__songTest = { progress: () => progress, state: () => state, audio: () => audio, recorder: () => recorder, stream: () => stream, blob: () => recordingBlob };\n    return { init, cleanup };'));
        const headers = { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Accept-Ranges': 'bytes' };
        if (req.headers.range) {
            const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
            if (!range) return res.writeHead(416).end();
            const start = Number(range[1]), end = range[2] ? Math.min(Number(range[2]), contents.length - 1) : contents.length - 1;
            if (start >= contents.length || end < start) return res.writeHead(416).end();
            res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${contents.length}`, 'Content-Length': end - start + 1 });
            res.end(contents.subarray(start, end + 1));
        } else {
            res.writeHead(200, { ...headers, 'Content-Length': contents.length });
            res.end(contents);
        }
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
            const timer = setTimeout(() => { this.pending.delete(id); reject(new Error('CDP timeout: ' + method)); }, 20000);
            this.pending.set(id, { resolve: value => { clearTimeout(timer); resolve(value); }, reject: error => { clearTimeout(timer); reject(error); } });
            this.ws.send(JSON.stringify({ id, method, params }));
        });
    }
    async eval(expression) {
        const result = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
        if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
        return result.result.value;
    }
    click(selector) {
        return this.eval(`(() => {const button=[...document.querySelectorAll(${JSON.stringify(selector)})].find(el=>el.getClientRects().length);if(!button)throw new Error('Missing visible control: '+${JSON.stringify(selector)});button.click();})()`);
    }
    async wait(expression, limit = 200) {
        for (let i = 0; i < limit; i++) { if (await this.eval(expression)) return; await sleep(75); }
        throw new Error('Timed out: ' + expression + '\n' + await this.eval('document.body.innerText.slice(0,2000)'));
    }
}
let chrome, cdp;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mirna-song-chrome-'));
let assertions = 0;
const check = (value, message) => { assert.ok(value, message); assertions++; };
const action = (name, value) => cdp.click(`[data-sg="${name}"]${value === undefined ? '' : `[data-value="${value}"]`}`);
async function openPanel(text) {
    await cdp.eval(`for(const summary of document.querySelectorAll("details>summary"))if(summary.textContent.includes(${JSON.stringify(text)}))summary.parentElement.open=true`);
}
async function finishPlayback(fast = true) {
    await cdp.wait('__songTest.state().playing && !__songTest.audio().paused');
    if (fast) await cdp.eval('window.__songFast=setInterval(()=>{const a=__songTest.audio();if(a&&!a.paused)a.playbackRate=8},30)');
    await cdp.wait('!__songTest.state().playing', 400);
    if (fast) await cdp.eval('clearInterval(window.__songFast)');
}
async function lesson(index) {
    await openPanel('أختار جملة');
    await action('select', index);
    await action('listen'); await finishPlayback();
    check(await cdp.eval('__songTest.state().turn'), 'Complete playback hands the turn to Mirna');
    await action('echo-next');
    await action('listen'); await finishPlayback();
    check(await cdp.eval('!!document.querySelector(".sg-gap")'), 'Words are gradually hidden after the second listen');
    await action('echo-next');
    check(await cdp.eval('__songTest.progress().phase==="recall" && __songTest.audio().paused'), 'Recall begins silently without playing the answer');
    await action('recall-yes');
    if (await cdp.eval('__songTest.progress().phase==="chain"')) {
        check(await cdp.eval('document.querySelectorAll(".sg-chain-pictures>div").length===SongGardenData.sectionIndexes(__songTest.progress().cursor).length'), 'Chaining includes the current stanza prefix');
        await action('listen'); await finishPlayback();
        await action('chain-done');
    }
    check(await cdp.eval('__songTest.progress().phase==="done"'), 'Mission reaches a finite rest screen');
    await action('home');
}
async function layout(width, height) {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    const result = await cdp.eval(`(() => {const shell=document.querySelector(".sg-shell");return {overflow:shell.scrollWidth-shell.clientWidth,outside:[...shell.querySelectorAll("button,a,input,textarea")].filter(el=>el.getClientRects().length).filter(el=>{const r=el.getBoundingClientRect();return r.left < -1 || r.right > innerWidth+1;}).map(el=>el.textContent)}})()`);
    check(result.overflow <= 2 && result.outside.length === 0, `Phone/tablet layout ${width}: ${JSON.stringify(result)}`);
}
async function screenshot(name) {
    if (!process.env.SONG_SCREENSHOT_DIR) return;
    const result = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    fs.mkdirSync(process.env.SONG_SCREENSHOT_DIR, { recursive: true });
    fs.writeFileSync(path.join(process.env.SONG_SCREENSHOT_DIR, name + '.png'), Buffer.from(result.data, 'base64'));
}
(async () => {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;
    const chromeBin = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p));
    chrome = spawn(chromeBin || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        ['--headless=new', '--no-sandbox', '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
            '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
    chrome.on('error', error => console.error(error));
    const activePort = path.join(profile, 'DevToolsActivePort');
    for (let i = 0; i < 150 && !fs.existsSync(activePort); i++) await sleep(100);
    check(fs.existsSync(activePort), 'Chrome started');
    const debugPort = fs.readFileSync(activePort, 'utf8').split('\n')[0];
    const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
    const ws = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
    await new Promise(resolve => ws.addEventListener('open', resolve, { once: true }));
    cdp = new CDP(ws);
    await cdp.send('Runtime.enable'); await cdp.send('Page.enable'); await cdp.send('Network.enable'); await cdp.send('Page.bringToFront');
    const base = `http://127.0.0.1:${port}${prefix}`;
    await cdp.send('Page.navigate', { url: base + 'index.html?game=songGarden' });
    await cdp.wait('!!document.querySelector(".sg-hero")');
    check(await cdp.eval('app.activeGameInstance===SongGarden && document.querySelector("#view-song-garden").classList.contains("active")'), 'Main-app deep link opens the activity');
    check(await cdp.eval('document.querySelector("[data-sg=begin]")!==null'), 'The entry screen has one obvious primary action');
    await action('exit');
    check(await cdp.eval('app.activeGameInstance===null && document.querySelector("#view-home").classList.contains("active")'), 'Exit cleans up and restores the home screen');

    const beforeStandalone = requests.length;
    await cdp.send('Page.navigate', { url: base + 'songs/al-fayhaa.html' });
    await cdp.wait('!!document.querySelector(".sg-hero")');
    check(requests.slice(beforeStandalone).filter(p => /\.(js|css)$/.test(p)).length === 3, 'Shared page loads only its two scripts and one stylesheet');
    for (const [width, height] of [[360, 800], [390, 844], [800, 1024], [1280, 800]]) await layout(width, height);
    await layout(390, 844); await screenshot('song-home-phone');
    await cdp.eval('document.querySelector("[data-sg=begin]").focus()');
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    check(await cdp.eval('document.activeElement.id==="sg-title" && __songTest.progress().cursor===0'), 'Native keyboard activation starts the saved lesson and focuses its heading');
    await screenshot('song-listen-phone');
    check(await cdp.eval('__songTest.audio().paused'), 'No audio autoplays on entry');
    await action('listen');
    await cdp.wait('!__songTest.audio().paused');
    check(await cdp.eval('__songTest.audio().duration>113 && __songTest.audio().duration<115'), 'The real supplied recording decodes');
    await action('stop');
    check(await cdp.eval('!__songTest.state().turn && __songTest.audio().paused'), 'Stopping midway does not count as hearing a phrase');
    await action('listen'); await finishPlayback(false);
    check(await cdp.eval('__songTest.state().turn && Math.abs(__songTest.audio().currentTime-SongGardenData.PHRASES[0].end)<0.2'), 'At normal speed playback stops at the actual phrase boundary');
    await action('echo-next');
    await cdp.send('Page.reload', {});
    await cdp.wait('!!document.querySelector(".sg-hero")');
    await action('begin');
    check(await cdp.eval('__songTest.progress().round===1 && __songTest.progress().cursor===0'), 'Bookmark survives refresh without marking a response correct');
    await action('home');

    for (let index = 0; index < 11; index++) await lesson(index);
    check(await cdp.eval('__songTest.progress().completed.length===11 && __songTest.progress().records.length===11'), 'All eleven phrases can be practiced, chained and saved');
    check(await cdp.eval('__songTest.progress().records.every(record=>record.recalled&&!record.assisted)'), 'Recall reports are stored separately from practice completion');
    await lesson(0);
    check(await cdp.eval('__songTest.progress().records.length===11 && __songTest.progress().completed.length===11'), 'Same-day replay cannot inflate flowers or first recall reports');

    // Review starts cold: no automatic replay and no displayed lyric.
    await cdp.eval(`(() => {const p=__songTest.progress();p.records.find(r=>r.index===0).at=Date.now()-2*86400000;localStorage.setItem(SongGardenData.KEY,JSON.stringify(p));})()`);
    await cdp.send('Page.reload', {}); await cdp.wait('!!document.querySelector(".sg-hero")'); await action('begin');
    check(await cdp.eval('__songTest.progress().phase==="recall" && __songTest.audio().paused && !document.querySelector(".sg-words").innerHTML.includes(SongGardenData.PHRASES[0].text)'), 'Next-day recall uses a picture, not the answer');
    check(await cdp.eval('document.querySelector(".sg-lesson .sg-scene").getBoundingClientRect().height>100'), 'Recall always retains the visible picture cue');
    await screenshot('song-recall-phone');
    await action('words');
    await cdp.send('Page.reload', {}); await cdp.wait('!!document.querySelector(".sg-hero")'); await action('begin');
    check(await cdp.eval('__songTest.progress().assisted'), 'Help is preserved across a refresh');
    await action('recall-yes');
    check(await cdp.eval('__songTest.progress().records.at(-1).assisted'), 'A review with shown words is not recorded as unassisted recall');
    await action('home');

    // Optional real MediaRecorder and late-permission cleanup.
    await openPanel('أسجّل صوتي');
    await action('record'); await cdp.wait('__songTest.state().recording');
    check(await cdp.eval('__songTest.stream().getTracks().every(track=>track.readyState==="live")'), 'Microphone is requested only after explicit action');
    await sleep(600); await action('record');
    await cdp.wait('!!__songTest.blob()');
    check(await cdp.eval('__songTest.stream()===null && document.querySelector("[data-record-download]").download.startsWith("mirna-al-fayhaa-")'), 'Recorded audio is downloadable and the microphone stops');
    await action('share-recording');
    check(await cdp.eval('!__songTest.state().recording'), 'Sharing never restarts capture');
    await screenshot('song-recording-phone');
    await action('delete-recording');
    check(await cdp.eval('__songTest.blob()===null && document.querySelector("[data-recording-card]").hidden'), 'The recording can be deleted without leaving the browser');
    await cdp.eval(`window.__realMic=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException("Denied","NotAllowedError")}`);
    await action('record');
    await cdp.wait('__songTest.state().recordStatus.includes("لم يُسمح")');
    check(await cdp.eval('!__songTest.state().pendingRecording'), 'Denied microphone leaves a usable optional path');
    await cdp.eval(`(async()=>{navigator.mediaDevices.getUserMedia=__realMic;window.__lateStream=await __realMic({audio:true});navigator.mediaDevices.getUserMedia=()=>new Promise(resolve=>window.__resolveMic=resolve)})()`);
    await openPanel('أختار جملة'); await action('select', 1);
    await openPanel('أسجّل صوتي'); await action('record'); await action('home');
    await cdp.eval('__resolveMic(__lateStream);navigator.mediaDevices.getUserMedia=__realMic');
    await cdp.wait('__lateStream.getTracks().every(track=>track.readyState==="ended")');
    check(await cdp.eval('!__songTest.state().recording && !__songTest.state().pendingRecording'), 'A late microphone permission cannot capture after navigation');

    await openPanel('أحفظ الأنشودة');
    await action('share-link');
    check(await cdp.eval('__songTest.state().message.includes("رابط محلي")'), 'Local-only links are never presented as usable in another country');
    await action('offline');
    await cdp.wait('__songTest.state().offlineReady', 700);
    await cdp.wait('!!navigator.serviceWorker.controller');
    check(await cdp.eval('__songTest.state().offlineReady'), 'Offline success follows a complete acknowledged download');
    await cdp.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
    await cdp.send('Page.reload', {});
    await cdp.wait('!!document.querySelector(".sg-hero")');
    check(await cdp.eval('__songTest.progress().completed.length===11'), 'Offline reload retains progress and renders without third-party assets');
    const range = await cdp.eval(`(async()=>{const r=await fetch("../audio/songs/al-fayhaa.m4a",{headers:{Range:"bytes=0-1"}});return {status:r.status,size:(await r.arrayBuffer()).byteLength,range:r.headers.get("Content-Range")}})()`);
    check(range.status === 206 && range.size === 2, 'Offline audio serves the byte ranges needed by mobile Safari');
    await openPanel('أختار جملة'); await action('select', 6); await action('listen'); await finishPlayback();
    check(await cdp.eval('__songTest.state().turn'), 'Real phrase audio works after an offline reload');
    await layout(360, 800); await screenshot('song-offline-phone');
    await cdp.eval('SongGarden.cleanup()');
    check(await cdp.eval('__songTest.audio()===null && __songTest.stream()===null'), 'Cleanup releases playback and all microphone resources');
    check(cdp.errors.length === 0, 'No browser exceptions: ' + cdp.errors.join('\n'));
    console.log(`Song garden browser checks passed (${assertions} assertions).`);
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => {
    if (cdp) cdp.ws.close();
    if (chrome && chrome.exitCode === null) {
        const stopped = new Promise(resolve => chrome.once('exit', resolve));
        chrome.kill('SIGTERM'); await Promise.race([stopped, sleep(3000)]);
        if (chrome.exitCode === null) chrome.kill('SIGKILL');
    }
    await new Promise(resolve => server.close(resolve));
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch (e) {}
});
