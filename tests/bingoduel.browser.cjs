const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const types = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.webp': 'image/webp',
    '.json': 'application/json'
};
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const server = http.createServer((req, res) => {
    const clean = decodeURIComponent(req.url.split('?')[0]);
    const file = path.resolve(root, clean === '/' ? 'index.html' : clean.replace(/^\/+/, ''));
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404);
        res.end();
        return;
    }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
});

class CDP {
    constructor(ws) {
        this.ws = ws;
        this.id = 0;
        this.pending = new Map();
        this.errors = [];
        ws.addEventListener('message', event => {
            const msg = JSON.parse(event.data);
            if (msg.id && this.pending.has(msg.id)) {
                const { resolve, reject } = this.pending.get(msg.id);
                this.pending.delete(msg.id);
                if (msg.error) reject(new Error(msg.error.message));
                else resolve(msg.result);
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
        const ok = await this.eval(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el || el.disabled) return false; el.scrollIntoView({block:'center'}); el.click(); return true; })()`);
        if (!ok) throw new Error('Missing or disabled clickable selector: ' + selector);
        await sleep(80);
    }
}

let assertions = 0;
function check(cond, msg) {
    assertions++;
    if (!cond) throw new Error('Assertion failed: ' + msg);
}

function createTinyValidWavBase64() {
    const sampleRate = 8000;
    const numSamples = 1600;
    const buf = Buffer.alloc(44 + numSamples * 2);
    buf.write('RIFF', 0);
    buf.writeUInt32LE(36 + numSamples * 2, 4);
    buf.write('WAVEfmt ', 8);
    buf.writeUInt32LE(16, 16);
    buf.writeUInt16LE(1, 20);
    buf.writeUInt16LE(1, 22);
    buf.writeUInt32LE(sampleRate, 24);
    buf.writeUInt32LE(sampleRate * 2, 28);
    buf.writeUInt16LE(2, 32);
    buf.writeUInt16LE(16, 34);
    buf.write('data', 36);
    buf.writeUInt32LE(numSamples * 2, 40);
    for (let i = 0; i < numSamples; i++) {
        buf.writeInt16LE(Math.round(Math.sin((2 * Math.PI * 440 * i) / sampleRate) * 9000), 44 + i * 2);
    }
    return buf.toString('base64');
}

const DUTCH_FORBIDDEN = /Klokdiploma|Hele uren|Halve uren|Kwartieren|Sprongen|Analoog|Digitaal|Tijdsduur|Stationsklok|Time Timer|\bNS\b|هولند|هولَند|الهولند|Woordtrap|Woordspin/i;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mirna-bingo-family-chrome-'));
let chrome, cdpDad, cdpMirna, cdpMom;

async function connectTab(wsDebuggerUrl) {
    const ws = new WebSocket(wsDebuggerUrl);
    await new Promise(resolve => ws.addEventListener('open', resolve));
    const client = new CDP(ws);
    await client.send('Page.enable');
    await client.send('Runtime.enable');
    return client;
}

async function openFreshTab(host, baseUrl) {
    const res = await fetch(`http://${host}/json/new?about:blank`, { method: 'PUT' });
    const info = await res.json();
    const cdp = await connectTab(info.webSocketDebuggerUrl);
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: baseUrl });
    for (let i = 0; i < 40; i++) {
        if (await cdp.eval('typeof app !== "undefined" && typeof BingoDuel !== "undefined" && document.querySelector(".aos-hero") !== null')) break;
        await sleep(100);
    }
    return cdp;
}

(async () => {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const baseUrl = `http://127.0.0.1:${server.address().port}/index.html`;
    const chromeBin = [
        process.env.CHROME_PATH,
        '/usr/bin/google-chrome',
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser',
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    ].find(p => p && fs.existsSync(p));
    if (!chromeBin) throw new Error('Chrome binary not found');

    chrome = spawn(chromeBin, [
        '--headless=new',
        '--no-sandbox',
        '--disable-gpu',
        '--remote-debugging-port=0',
        `--user-data-dir=${profile}`,
        'about:blank'
    ], { stdio: ['ignore', 'ignore', 'pipe'] });

    const wsUrl = await new Promise((resolve, reject) => {
        let log = '';
        chrome.stderr.on('data', chunk => {
            log += chunk;
            const m = log.match(/DevTools listening on (ws:\/\/\S+)/);
            if (m) resolve(m[1]);
        });
        chrome.on('exit', code => reject(new Error(`Chrome exited ${code}: ${log}`)));
    });

    const host = new URL(wsUrl).host;
    const list1 = await (await fetch(`http://${host}/json/list`)).json();
    cdpDad = await connectTab(list1.find(t => t.type === 'page').webSocketDebuggerUrl);
    await cdpDad.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

    const shot = async (cdpClient, name) => {
        if (process.env.CAPTURE_SHOTS !== '1') return;
        const { data } = await cdpClient.send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(`/tmp/bg_${name}.png`, Buffer.from(data, 'base64'));
    };

    // 1. TAB 1 (Dad): Launch Secret BINGO Duel Online from Academy OS Logic & Games faculty
    await cdpDad.send('Page.navigate', { url: baseUrl });
    for (let i = 0; i < 40; i++) {
        if (await cdpDad.eval('typeof app !== "undefined" && typeof BingoDuel !== "undefined" && document.querySelector(".aos-hero") !== null')) break;
        await sleep(100);
    }

    await cdpDad.eval(`(() => {
        localStorage.setItem('mirna_userName', 'ميرنا');
        localStorage.removeItem('mirna_bingo_duel_v1');
        app.isMuted = true;
        app.goHome();
    })()`);
    await sleep(100);

    await cdpDad.click('[data-aos-action="open-faculty"][data-aos-id="logic"]');
    await sleep(100);
    check(await cdpDad.eval('document.querySelector("#academy-workspace").innerText.includes("بينغو الأرقام السري")'), 'BINGO Duel Online displays at top of Logic & Games faculty');

    await cdpDad.click('[data-aos-action="launch"][data-aos-id="bingoDuel"]');
    for (let i = 0; i < 20; i++) {
        if (await cdpDad.eval('getComputedStyle(document.querySelector(".bg-topbar")).borderRadius === "18px"')) break;
        await sleep(50);
    }
    check(await cdpDad.eval('document.getElementById("view-bingo-duel").classList.contains("active")'), 'Bingo Duel view activates');
    check(await cdpDad.eval('getComputedStyle(document.querySelector(".bg-topbar")).borderRadius === "18px"'), 'Bingo Duel CSS loads with zero FOUC');
    check(await cdpDad.eval('document.getElementById("bg-room-input") !== null && document.querySelector("[data-bg-action=create-room]") !== null'), 'BOTH Shared Room Code input AND Instant WhatsApp Invite button appear directly on Lobby');
    await shot(cdpDad, 'lobby_laptop');

    // 2. METHOD 1 (SHARED ROOM CODE "2026"): Dad + Mirna + Mom all enter "2026" -> auto-match 3 players!
    await cdpDad.eval(`(() => {
        const n = document.getElementById('bg-name-input'); n.value = 'بابا'; n.dispatchEvent(new Event('input', { bubbles: true }));
        const r = document.getElementById('bg-room-input'); r.value = '2026'; r.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await cdpDad.click('[data-bg-avatar="👨🏽"]');
    await cdpDad.click('[data-bg-action="join-room"]');
    await sleep(120);

    // Pre-game shuffle & swap test before 1st number is called
    const boardBeforeShuffle = await cdpDad.eval('BingoDuel.getState().myBoard');
    await cdpDad.click('[data-bg-action="shuffle-board"]');
    const boardAfterShuffle = await cdpDad.eval('BingoDuel.getState().myBoard');
    check(boardBeforeShuffle.join(',') !== boardAfterShuffle.join(','), 'Pre-game 1-tap Shuffle rearranges secret 5x5 board');

    await cdpDad.click('[data-bg-action="toggle-swap"]');
    await cdpDad.click('[data-bg-idx="0"]');
    await cdpDad.click('[data-bg-idx="24"]');
    const boardAfterSwap = await cdpDad.eval('BingoDuel.getState().myBoard');
    check(boardAfterSwap[0] === boardAfterShuffle[24] && boardAfterSwap[24] === boardAfterShuffle[0], 'Pre-game 2-tap Cell Swap exchanges exact chosen numbers');
    await cdpDad.click('[data-bg-action="toggle-swap"]');

    // Open Tab 2 (Mirna) & Tab 3 (Mom) and enter SAME code 2026
    cdpMirna = await openFreshTab(host, baseUrl);
    await cdpMirna.eval('app.isMuted = true; app.startBingoDuel();');
    await sleep(100);
    await cdpMirna.eval(`(() => {
        const n = document.getElementById('bg-name-input'); n.value = 'ميرنا'; n.dispatchEvent(new Event('input', { bubbles: true }));
        const r = document.getElementById('bg-room-input'); r.value = '2026'; r.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await cdpMirna.click('[data-bg-avatar="👧🏽"]');
    await cdpMirna.click('[data-bg-action="join-room"]');

    cdpMom = await openFreshTab(host, baseUrl);
    await cdpMom.eval('app.isMuted = true; app.startBingoDuel();');
    await sleep(100);
    await cdpMom.eval(`(() => {
        const n = document.getElementById('bg-name-input'); n.value = 'ماما'; n.dispatchEvent(new Event('input', { bubbles: true }));
        const r = document.getElementById('bg-room-input'); r.value = '2026'; r.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await cdpMom.click('[data-bg-avatar="👩🏽"]');
    await cdpMom.click('[data-bg-action="join-room"]');

    const allTabs = [cdpDad, cdpMirna, cdpMom];
    let connected3 = false;
    for (let i = 0; i < 40; i++) {
        const states = await Promise.all(allTabs.map(t => t.eval('BingoDuel.getState()')));
        if (states.every(s => s.peerConnected && s.playersCount === 3)) {
            connected3 = true;
            break;
        }
        await sleep(120);
    }
    check(connected3, 'Dad, Mirna, and Mom auto-matched into 3-player BINGO room using ONLY shared code 2026');

    const initStates = await Promise.all(allTabs.map(t => t.eval('BingoDuel.getState()')));
    check(new Set(initStates.map(s => s.mySlot)).size === 3, 'All 3 family tabs hold distinct slots 0, 1, 2');
    check(new Set(initStates.map(s => s.myBoard.join(','))).size === 3, 'Each family player has a genuinely DIFFERENT secret 5x5 board');
    check(initStates.every(s => s.players.every(p => !p.hasRevealedBoard)), 'Secret boards remain strictly private (zero leak) before round end');

    // 3. Play synced alternating 3-player turns until someone achieves B-I-N-G-O (5 lines)!
    const tabBySlot = new Map();
    initStates.forEach((s, idx) => tabBySlot.set(s.mySlot, allTabs[idx]));

    let midShotTaken = false;
    for (let step = 1; step <= 25; step++) {
        const curState = await cdpDad.eval('BingoDuel.getState()');
        if (curState.winnerSlots.length > 0) break;

        const activeTab = tabBySlot.get(curState.turn);
        const pickedNum = await activeTab.eval(`(() => {
            const st = BingoDuel.getState();
            const best = BingoDuel.chooseBotBingoNumber(st.myBoard, st.calledNumbers, st.gridSize, 'champion');
            return best;
        })()`);
        check(pickedNum >= 1 && pickedNum <= 25, `Step ${step}: active player picks valid uncalled number ${pickedNum}`);

        await activeTab.click(`[data-bg-num="${pickedNum}"]`);

        // Wait until all 3 tabs synchronize this callSeq
        let synced = false;
        for (let w = 0; w < 30; w++) {
            const stAll = await Promise.all(allTabs.map(t => t.eval('BingoDuel.getState()')));
            if (stAll.every(s => s.callSeq >= step)) {
                synced = true;
                // Mid-match screenshot once someone has at least 2 completed glowing lines!
                if (!midShotTaken && stAll[0].myLinesCount >= 2 && stAll[0].winnerSlots.length === 0) {
                    midShotTaken = true;
                    await shot(cdpDad, 'match_laptop');
                }
                break;
            }
            await sleep(70);
        }
        check(synced, `All 3 tabs synced callSeq=${step} (num=${pickedNum})`);

        // Check mid-game privacy: while no winner yet, nobody sees opponents' secret boards
        const checkStates = await Promise.all(allTabs.map(t => t.eval('BingoDuel.getState()')));
        if (checkStates[0].winnerSlots.length === 0) {
            check(checkStates[0].players.every(p => !p.hasRevealedBoard), `Step ${step}: zero board leakage mid-game`);
        } else {
            break;
        }
    }

    // Wait briefly for all 3 tabs to synchronize winner + revealed boards
    let revealReady = false;
    for (let i = 0; i < 30; i++) {
        const stAll = await Promise.all(allTabs.map(t => t.eval('BingoDuel.getState()')));
        if (stAll.every(s => s.winnerSlots.length > 0 && s.players.every(p => p.hasRevealedBoard))) {
            revealReady = true;
            break;
        }
        await sleep(100);
    }
    check(revealReady, 'All 3 tabs reach synced BINGO victory AND exchange all 3 secret boards for end-of-round Reveal');

    // Open End-of-Round Secret Board Reveal Modal and verify all 3 revealed cards render!
    await cdpDad.click('[data-bg-action="open-reveal"]');
    await sleep(120);
    const revCards = await cdpDad.eval('document.querySelectorAll(".bg-rev-card").length');
    check(revCards === 3, `Secret Board Reveal modal renders all 3 family cards (got ${revCards})`);
    await shot(cdpDad, 'reveal_laptop');

    // 4. Test Family Quick Emotes + Group WAV Walkie-Talkie across 3 alternating rematches!
    await cdpDad.click('[data-bg-action="close-reveal"]');
    const wavB64 = createTinyValidWavBase64();
    for (let round = 1; round <= 3; round++) {
        await cdpDad.click('[data-bg-action="rematch"]');
        await sleep(180);
        const sender = round % 2 === 1 ? cdpMirna : cdpMom;
        const sent = await sender.eval(`BingoDuel.sendVoiceClipData({ mime: 'audio/wav', data: ${JSON.stringify(wavB64)}, durationSec: 2.0 })`);
        check(sent === true, `Round ${round} family WAV Walkie-Talkie sends cleanly`);

        let dadReceived = false;
        for (let i = 0; i < 20; i++) {
            const clips = await cdpDad.eval('BingoDuel.getState().voiceClipsCount');
            if (clips >= Math.min(3, round)) { dadReceived = true; break; }
            await sleep(90);
        }
        check(dadReceived, `Round ${round} Dad receives family WAV voice clip cleanly after rematch`);
    }

    // Live Family Quick Emote sync
    await cdpMom.click('[data-bg-emote="love_all"]');
    let emoteArrived = false;
    for (let i = 0; i < 20; i++) {
        if (await cdpDad.eval('document.querySelector("#bg-emotes-layer").innerText.includes("ماما")')) { emoteArrived = true; break; }
        await sleep(80);
    }
    check(emoteArrived, 'Mom family quick emote broadcasts live to Dad screen');

    // 5. Responsive 10-Viewport Overflow & Samsung Galaxy Tab Zero-Scroll Fit Audit!
    const viewports = [
        [320, 640, true, ''],
        [360, 740, true, ''],
        [390, 844, true, 'phone'],
        [412, 915, true, ''],
        [768, 1024, true, ''],
        [800, 1280, true, 'samsung_tab_port'],
        [1024, 640, false, ''],
        [1280, 720, false, 'samsung_tab_land'],
        [1280, 800, false, ''],
        [1440, 900, false, '']
    ];
    // Play 4 quick turns so the Samsung Tablet screenshots show vibrant marker crosses on the paper card!
    for (let k = 0; k < 4; k++) {
        const cur = await cdpDad.eval('BingoDuel.getState()');
        const activeTab = tabBySlot.get(cur.turn);
        const num = await activeTab.eval('BingoDuel.chooseBotBingoNumber(BingoDuel.getState().myBoard, BingoDuel.getState().calledNumbers, 5, "champion")');
        await activeTab.click(`[data-bg-num="${num}"]`);
        await sleep(160);
    }

    for (const [w, h, mobile, shotName] of viewports) {
        await cdpDad.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
        await sleep(90);
        const metrics = await cdpDad.eval(`(() => {
            const card = document.querySelector('.bg-paper-card');
            const rect = card ? card.getBoundingClientRect() : null;
            return {
                overflow: document.documentElement.scrollWidth - window.innerWidth,
                cardBottom: rect ? Math.round(rect.bottom) : 0,
                winH: window.innerHeight,
                text: document.getElementById('view-bingo-duel').innerText
            };
        })()`);
        check(metrics.overflow <= 1, `Zero horizontal overflow at ${w}x${h} (diff=${metrics.overflow})`);
        check(!DUTCH_FORBIDDEN.test(metrics.text), `Zero Dutch words at ${w}x${h}`);
        if (w >= 1024 && h <= 800) {
            check(metrics.cardBottom <= metrics.winH + 8, `Samsung Tab Zero-Scroll fit at ${w}x${h}: cardBottom=${metrics.cardBottom} <= ${metrics.winH + 8}`);
        }
        if (shotName) await shot(cdpDad, shotName);
    }
    await cdpDad.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

    // 6. METHOD 2 (WHATSAPP INVITE LINK ?game=bingo&room=XXXX): Random room + deep link prefill!
    await cdpDad.click('[data-bg-action="back-lobby"]');
    await cdpDad.click('[data-bg-action="create-room"]');
    const randCode = await cdpDad.eval('BingoDuel.getState().roomCode');
    check(/^\d{4}$/.test(randCode), `Random room code created: ${randCode}`);

    await cdpMirna.send('Page.navigate', { url: `${baseUrl}?game=bingo&room=${randCode}` });
    for (let i = 0; i < 40; i++) {
        if (await cdpMirna.eval('document.getElementById("view-bingo-duel")?.classList.contains("active") && document.getElementById("bg-room-input") !== null')) break;
        await sleep(100);
    }
    check(await cdpMirna.eval('document.getElementById("bg-room-input").value') === randCode, 'WhatsApp invite link pre-fills room code in Bingo lobby');
    await cdpMirna.click('[data-bg-action="join-room"]');
    let inviteConnected = false;
    for (let i = 0; i < 30; i++) {
        if (await cdpDad.eval('BingoDuel.getState().peerConnected') && await cdpMirna.eval('BingoDuel.getState().peerConnected')) {
            inviteConnected = true;
            break;
        }
        await sleep(100);
    }
    check(inviteConnected, 'WhatsApp invite deep-link auto-connects Dad and Mirna');

    // 7. Test Smart Bot + Hint AND Same-Device Mode Privacy Curtain + Clean Exit!
    await cdpDad.send('Page.bringToFront');
    await cdpDad.click('[data-bg-action="back-lobby"]');
    await cdpDad.click('[data-bg-mode="bot"]');
    await cdpDad.click('[data-bg-action="start-bot"]');
    await sleep(100);
    await cdpDad.click('[data-bg-action="hint"]');
    check(await cdpDad.eval('document.querySelector(".bg-cell.is-hint") !== null'), 'Solo Smart Bot Hint highlights optimal number on board');
    await cdpDad.click('.bg-cell.is-hint');
    let botReplied = false;
    for (let i = 0; i < 25; i++) {
        if (await cdpDad.eval('BingoDuel.getState().calledCount >= 2')) { botReplied = true; break; }
        await sleep(100);
    }
    check(botReplied, 'Smart Bot replies cleanly after player calls number');

    await cdpDad.click('[data-bg-action="back-lobby"]');
    await cdpDad.click('[data-bg-mode="local"]');
    await cdpDad.click('[data-bg-action="start-local"]');
    await sleep(100);
    await cdpDad.click('[data-bg-idx="0"]');
    await sleep(100);
    check(await cdpDad.eval('BingoDuel.getState().localPrivacyGate === true && document.querySelector("[data-bg-action=unlock-privacy]") !== null'), 'Same-Device mode activates Privacy Curtain between turns');
    await cdpDad.click('[data-bg-action="unlock-privacy"]');
    check(await cdpDad.eval('BingoDuel.getState().localPrivacyGate === false'), 'Tapping unlock reveals next player secret board cleanly');

    await cdpDad.click('[data-bg-action="exit"]');
    await sleep(120);
    check(await cdpDad.eval('document.getElementById("view-home").classList.contains("active")'), 'Exit returns cleanly to Academy Home');

    check(cdpDad.errors.length === 0, `Zero runtime errors on Tab 1: ${cdpDad.errors.join('; ')}`);
    check(cdpMirna.errors.length === 0, `Zero runtime errors on Tab 2: ${cdpMirna.errors.join('; ')}`);
    check(cdpMom.errors.length === 0, `Zero runtime errors on Tab 3: ${cdpMom.errors.join('; ')}`);

    console.log(`PASS: Secret BINGO Duel Online 3-Tab Family E2E (${assertions} assertions, 0 runtime errors)`);
})().catch(err => {
    console.error('FAIL:', err.stack || err.message);
    process.exitCode = 1;
}).finally(() => {
    try { cdpDad && cdpDad.ws.close(); } catch (e) {}
    try { cdpMirna && cdpMirna.ws.close(); } catch (e) {}
    try { cdpMom && cdpMom.ws.close(); } catch (e) {}
    try { chrome && chrome.kill('SIGKILL'); } catch (e) {}
    try { server.close(); } catch (e) {}
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch (e) {}
});
