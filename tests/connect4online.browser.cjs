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
        await sleep(90);
    }
}

let assertions = 0;
function check(cond, msg) {
    assertions++;
    if (!cond) throw new Error('Assertion failed: ' + msg);
}

const DUTCH_FORBIDDEN = /Klokdiploma|Hele uren|Halve uren|Kwartieren|Sprongen|Analoog|Digitaal|Tijdsduur|Stationsklok|Time Timer|\bNS\b|هولند|هولَند|الهولند|Woordtrap|Woordspin/i;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mirna-connect4-chrome-'));
let chrome, cdpDad, cdpMirna;

async function connectTab(wsDebuggerUrl) {
    const ws = new WebSocket(wsDebuggerUrl);
    await new Promise(resolve => ws.addEventListener('open', resolve));
    const client = new CDP(ws);
    await client.send('Page.enable');
    await client.send('Runtime.enable');
    return client;
}

async function waitDropSettled(expectedSeq) {
    for (let i = 0; i < 40; i++) {
        const dS = await cdpDad.eval('Connect4Online.getState()');
        const mS = await cdpMirna.eval('Connect4Online.getState()');
        if (!dS.dropping && !mS.dropping && dS.moveSeq >= expectedSeq && mS.moveSeq >= expectedSeq) {
            return { dS, mS };
        }
        await sleep(80);
    }
    throw new Error(`Timed out waiting for synced drop seq ${expectedSeq}`);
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

    // Open a SECOND live Chrome tab for Mirna!
    const tab2Res = await fetch(`http://${host}/json/new?about:blank`, { method: 'PUT' });
    const tab2Info = await tab2Res.json();
    cdpMirna = await connectTab(tab2Info.webSocketDebuggerUrl);

    await cdpDad.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdpMirna.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

    const shot = async (cdpClient, name) => {
        if (process.env.CAPTURE_SHOTS !== '1') return;
        const { data } = await cdpClient.send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(`/tmp/c4_${name}.png`, Buffer.from(data, 'base64'));
    };

    // 1. TAB 1 (Dad): Open Academy OS Home -> Logic & Games Faculty -> Launch Connect 4 Online!
    await cdpDad.send('Page.navigate', { url: baseUrl });
    for (let i = 0; i < 40; i++) {
        if (await cdpDad.eval('typeof app !== "undefined" && typeof Connect4Online !== "undefined" && document.querySelector(".aos-hero") !== null')) break;
        await sleep(100);
    }

    await cdpDad.eval(`(() => {
        localStorage.setItem('mirna_userName', 'ميرنا');
        localStorage.removeItem('mirna_connect4_online_v1');
        app.isMuted = true;
        app.goHome();
    })()`);
    await sleep(120);

    await cdpDad.click('[data-aos-action="open-faculty"][data-aos-id="logic"]');
    await sleep(120);
    check(await cdpDad.eval('document.querySelector("#academy-workspace").innerText.includes("أربع كرات في صف أونلاين")'), 'Connect 4 Online flagship card displays in Logic & Games faculty');

    await cdpDad.click('[data-aos-action="launch"][data-aos-id="connect4Online"]');
    for (let i = 0; i < 20; i++) {
        if (await cdpDad.eval('getComputedStyle(document.querySelector(".c4-topbar")).borderRadius === "18px"')) break;
        await sleep(50);
    }

    check(await cdpDad.eval('document.getElementById("view-connect4-online").classList.contains("active")'), 'Connect 4 Online view activates');
    check(await cdpDad.eval('document.body.classList.contains("academy-immersive")'), 'Immersive full-screen focus mode enabled');
    check(await cdpDad.eval('getComputedStyle(document.querySelector(".c4-topbar")).borderRadius === "18px"'), 'Connect 4 stylesheet activated with zero FOUC');
    await shot(cdpDad, 'lobby_laptop');

    // Configure Dad's profile & create an Online Room
    await cdpDad.eval(`(() => {
        const inp = document.getElementById('c4-name-input');
        inp.value = 'بابا';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await cdpDad.click('[data-c4-avatar="👨🏽"]');
    await cdpDad.click('[data-c4-action="create-room"]');
    await sleep(220);

    const dadCreated = await cdpDad.eval('Connect4Online.getState()');
    check(dadCreated.screen === 'playing' && dadCreated.mode === 'online', 'Dad entered Online Room match screen');
    check(/^\d{4}$/.test(dadCreated.roomCode), `Dad generated 4-digit room code (${dadCreated.roomCode})`);
    check(dadCreated.peerConnected === false, 'Waiting cleanly for Mirna to join');

    // 2. TAB 2 (Mirna): Open Dad's direct WhatsApp invite deep-link (?game=connect4&room=<CODE>)!
    await cdpMirna.send('Page.navigate', { url: `${baseUrl}?game=connect4&room=${dadCreated.roomCode}` });
    for (let i = 0; i < 40; i++) {
        if (await cdpMirna.eval('typeof Connect4Online !== "undefined" && document.getElementById("view-connect4-online").classList.contains("active")')) break;
        await sleep(100);
    }
    await sleep(150);

    const prefilledCode = await cdpMirna.eval('document.getElementById("c4-room-input")?.value || ""');
    check(prefilledCode === dadCreated.roomCode, `WhatsApp invite deep-link pre-filled room code (${prefilledCode})`);

    await cdpMirna.eval(`(() => {
        app.isMuted = true;
        const inp = document.getElementById('c4-name-input');
        inp.value = 'ميرنا';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await cdpMirna.click('[data-c4-avatar="👧🏽"]');
    await cdpMirna.click('[data-c4-action="join-room"]');

    // Wait for live handshake between Tab 1 (Dad) and Tab 2 (Mirna)
    for (let i = 0; i < 25; i++) {
        const dConn = await cdpDad.eval('Connect4Online.getState().peerConnected');
        const mConn = await cdpMirna.eval('Connect4Online.getState().peerConnected');
        if (dConn && mConn) break;
        await sleep(100);
    }

    const dadSynced = await cdpDad.eval('Connect4Online.getState()');
    const mirnaSynced = await cdpMirna.eval('Connect4Online.getState()');
    check(dadSynced.peerConnected === true && mirnaSynced.peerConnected === true, 'Both Dad & Mirna tabs connected in real time!');
    check(dadSynced.players[1].name === 'ميرنا' && mirnaSynced.players[0].name === 'بابا', 'Both players see each other names live!');
    check(await cdpDad.eval('document.querySelector(".c4-room-card.is-compact") !== null'), 'Compact connected room header displays once joined');

    // 3. PLAY FULL REAL-TIME SYNCED MATCH TO 4-IN-A-ROW VICTORY!
    // Sequence: Dad(col 3), Mirna(col 2), Dad(col 3), Mirna(col 2), Dad(col 3), Mirna(col 2), Dad(col 3) -> Dad wins vertically!
    const moves = [
        [cdpDad, 3],
        [cdpMirna, 2],
        [cdpDad, 3],
        [cdpMirna, 2],
        [cdpDad, 3],
        [cdpMirna, 2],
        [cdpDad, 3]
    ];
    for (let i = 0; i < moves.length; i++) {
        const [tab, col] = moves[i];
        await tab.click(`[data-c4-col="${col}"]`);
        const { dS, mS } = await waitDropSettled(i + 1);
        check(JSON.stringify(dS.board) === JSON.stringify(mS.board), `Move ${i + 1} board state 100% synced across both tabs`);
    }

    const dadWon = await cdpDad.eval('Connect4Online.getState()');
    const mirnaSawWin = await cdpMirna.eval('Connect4Online.getState()');
    check(dadWon.winnerSlot === 0 && mirnaSawWin.winnerSlot === 0, 'Both tabs declare Dad 4-in-a-row winner simultaneously!');
    check(dadWon.winCellsCount === 4 && mirnaSawWin.winCellsCount === 4, 'Exact 4 winning discs highlighted on both boards!');
    check(dadWon.players[0].score === 1 && mirnaSawWin.players[0].score === 1, 'Series scoreboard incremented to 1-0 on both screens!');
    check(await cdpDad.eval('!document.getElementById("c4-match-overlay").classList.contains("hidden")'), 'Victory celebration modal renders cleanly');
    await shot(cdpDad, 'win_laptop');

    // 4. REAL-TIME HEART EMOTE: Mirna sends "💖 أحبك يا بابا!" -> floats onto Dad's board!
    await cdpMirna.click('[data-c4-emote="love_dad"]');
    await sleep(220);
    check(await cdpDad.eval('document.getElementById("c4-emotes-layer").innerText.includes("أحبك يا بابا")'), 'Mirna live heart emote floats onto Dad screen!');

    // 5. WALKIE-TALKIE VOICE INTERCOM ACROSS ROUND 1, ROUND 2 REMATCH & ROUND 3 REMATCH + ALTERNATING STARTER!
    check(await cdpDad.eval('document.getElementById("c4-ptt-btn") !== null'), 'Walkie-Talkie Push-to-Talk button renders cleanly');
    const makePlayableWavBase64 = () => {
        const sr = 8000, samples = 960;
        const buf = Buffer.alloc(44 + samples);
        buf.write('RIFF', 0); buf.writeUInt32LE(36 + samples, 4); buf.write('WAVE', 8);
        buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
        buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr, 28); buf.writeUInt16LE(1, 32); buf.writeUInt16LE(8, 34);
        buf.write('data', 36); buf.writeUInt32LE(samples, 40);
        for (let i = 0; i < samples; i++) buf[44 + i] = Math.round(128 + 60 * Math.sin((2 * Math.PI * 440 * i) / sr));
        return buf.toString('base64');
    };
    const playableWavB64 = makePlayableWavBase64();

    await cdpDad.eval('app.isMuted = false;');
    check(await cdpMirna.eval(`Connect4Online.sendVoiceClipData({ mime: 'audio/wav', data: ${JSON.stringify(playableWavB64)}, durationSec: 2.3, fromName: 'ميرنا' })`) === true, 'Round 1: Mirna sends real WAV voice clip');
    await sleep(260);
    check(await cdpDad.eval('Connect4Online.getState().voiceClipsCount === 1 && document.getElementById("c4-voice-card").innerText.includes("ميرنا")'), 'Round 1: Dad receives Mirna voice clip');

    // Round 2 Rematch -> Starter alternates to slot 1 (Mirna goes FIRST!)
    await cdpDad.click('[data-c4-action="rematch"]');
    await sleep(220);
    const dadR2 = await cdpDad.eval('Connect4Online.getState()');
    const mirnaR2 = await cdpMirna.eval('Connect4Online.getState()');
    check(dadR2.starterSlot === 1 && mirnaR2.starterSlot === 1 && dadR2.turn === 1 && mirnaR2.turn === 1, 'Round 2 Rematch alternates starter to Mirna (slot 1) on BOTH tabs!');
    check(dadR2.players[0].score === 1, 'Series score persists across rematches!');

    // Mirna drops first in Round 2 (col 4), Dad drops second (col 3) -> capture live match screenshots!
    await cdpMirna.click('[data-c4-col="4"]');
    await waitDropSettled(1);
    await cdpDad.click('[data-c4-col="3"]');
    await waitDropSettled(2);

    check(await cdpMirna.eval(`Connect4Online.sendVoiceClipData({ mime: 'audio/wav', data: ${JSON.stringify(playableWavB64)}, durationSec: 3.1, fromName: 'ميرنا' })`) === true, 'Round 2: Mirna sends WAV voice clip after rematch');
    await sleep(260);

    // Round 3 Rematch -> Starter alternates back to slot 0 (Dad goes FIRST!)
    await cdpDad.click('[data-c4-action="rematch"]');
    await sleep(220);
    const dadR3 = await cdpDad.eval('Connect4Online.getState()');
    check(dadR3.starterSlot === 0 && dadR3.turn === 0, 'Round 3 Rematch alternates starter back to Dad (slot 0)!');
    check(await cdpMirna.eval(`Connect4Online.sendVoiceClipData({ mime: 'audio/wav', data: ${JSON.stringify(playableWavB64)}, durationSec: 3.6, fromName: 'ميرنا' })`) === true, 'Round 3: Mirna sends WAV voice clip after 2nd rematch');
    await sleep(260);
    check(await cdpDad.eval('Connect4Online.getState().voiceClipsCount === 3'), 'All 3 session voice clips cleanly stored & playable');

    // Manual replay on Round 3 & auto-play toggle
    await cdpDad.click('.c4-vc-play');
    await sleep(220);
    await cdpDad.click('[data-c4-action="voice-autoplay"]');
    check(await cdpDad.eval('Connect4Online.getState().voiceAutoPlay === false'), 'Voice auto-play toggles off cleanly');
    await cdpDad.click('[data-c4-action="voice-autoplay"]');
    check(await cdpDad.eval('Connect4Online.getState().voiceAutoPlay === true'), 'Voice auto-play toggles back on cleanly');
    await cdpDad.eval('app.isMuted = true;');

    // Drop 4 colorful discs so Dad's active turn (floating hover disc + ghost target ring + active column buttons) is showcased!
    await cdpDad.click('[data-c4-col="3"]');
    await waitDropSettled(1);
    await cdpMirna.click('[data-c4-col="4"]');
    await waitDropSettled(2);
    await cdpDad.click('[data-c4-col="2"]');
    await waitDropSettled(3);
    await cdpMirna.click('[data-c4-col="3"]');
    await waitDropSettled(4);
    await sleep(100);
    await shot(cdpDad, 'match_laptop');

    // 6. FULL RESPONSIVE AUDIT ACROSS ALL 8 VIEWPORTS (320px .. 1440px)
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
        await cdpDad.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
        await sleep(80);
        const overflow = await cdpDad.eval('document.documentElement.scrollWidth - window.innerWidth');
        check(overflow <= 2, `Zero horizontal overflow at ${w}x${h} (overflow=${overflow}px)`);
        const txt = await cdpDad.eval('document.getElementById("view-connect4-online").innerText');
        check(!DUTCH_FORBIDDEN.test(txt), `Zero Dutch words at ${w}x${h}`);
        if (w === 768) await shot(cdpDad, 'tablet');
        if (w === 390) await shot(cdpDad, 'phone');
    }

    // 7. BOT MODE + SMART HINT + AUTO BOT RESPONSE + CLEAN EXIT TO HOME
    await cdpDad.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdpDad.click('[data-c4-action="back-lobby"]');
    await sleep(100);
    await cdpDad.click('[data-c4-mode="bot"]');
    await cdpDad.click('[data-c4-bot="champion"]');
    await cdpDad.click('[data-c4-action="start-bot"]');
    await sleep(140);
    check(await cdpDad.eval('Connect4Online.getState().mode === "bot" && Connect4Online.getState().screen === "playing"'), 'Champion Bot mode launches cleanly');

    await cdpDad.click('[data-c4-action="hint"]');
    await sleep(100);
    check(await cdpDad.eval('document.getElementById("c4-emotes-layer").innerText.includes("العمود")'), 'Solo Hint highlights smart column cleanly');

    await cdpDad.click('[data-c4-col="3"]');
    for (let i = 0; i < 30; i++) {
        const s = await cdpDad.eval('Connect4Online.getState()');
        if (s.moveSeq >= 2 && !s.dropping && s.turn === 0) break;
        await sleep(100);
    }
    const afterBot = await cdpDad.eval('Connect4Online.getState()');
    check(afterBot.moveSeq === 2 && afterBot.turn === 0, 'Champion Bot responds automatically after player move!');

    await cdpDad.click('[data-c4-action="exit"]');
    await sleep(150);
    check(await cdpDad.eval('document.getElementById("view-home").classList.contains("active") && !document.body.classList.contains("academy-immersive")'), 'Exit restores Academy OS Home cleanly');

    check(cdpDad.errors.length === 0 && cdpMirna.errors.length === 0,
        `Zero runtime exceptions across both tabs (Dad=${cdpDad.errors.join('|')}, Mirna=${cdpMirna.errors.join('|')})`);

    console.log(`✅ Connect 4 Online 2-Tab Multiplayer E2E Suite passed! (${assertions} assertions across 2 synced tabs & 8 viewports, 0 runtime errors)`);
})().catch(err => {
    console.error('❌ Connect 4 Browser Test Failed:', err);
    process.exitCode = 1;
}).finally(() => {
    try { cdpDad && cdpDad.ws.close(); } catch (e) {}
    try { cdpMirna && cdpMirna.ws.close(); } catch (e) {}
    try { chrome && chrome.kill('SIGKILL'); } catch (e) {}
    try { server.close(); } catch (e) {}
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch (e) {}
});
