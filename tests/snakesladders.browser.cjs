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
        const ok = await this.eval(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return false; el.scrollIntoView({block:'center'}); el.click(); return true; })()`);
        if (!ok) throw new Error('Missing clickable selector: ' + selector);
        await sleep(90);
    }
}

let assertions = 0;
function check(cond, msg) {
    assertions++;
    if (!cond) throw new Error('Assertion failed: ' + msg);
}

const DUTCH_FORBIDDEN = /Klokdiploma|Hele uren|Halve uren|Kwartieren|Sprongen|Analoog|Digitaal|Tijdsduur|Stationsklok|Time Timer|\bNS\b|هولند|هولَند|الهولند|Woordtrap|Woordspin/i;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mirna-snakes-chrome-'));
let chrome, cdpDad, cdpMirna;

async function connectTab(wsDebuggerUrl) {
    const ws = new WebSocket(wsDebuggerUrl);
    await new Promise(resolve => ws.addEventListener('open', resolve));
    const client = new CDP(ws);
    await client.send('Page.enable');
    await client.send('Runtime.enable');
    return client;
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
        fs.writeFileSync(`/tmp/sl_${name}.png`, Buffer.from(data, 'base64'));
    };

    // 1. TAB 1 (Dad): Open Academy OS Home -> Logic & Games Faculty -> Launch Snakes & Ladders Online!
    await cdpDad.send('Page.navigate', { url: baseUrl });
    for (let i = 0; i < 40; i++) {
        if (await cdpDad.eval('typeof app !== "undefined" && typeof SnakesLadders !== "undefined" && document.querySelector(".aos-hero") !== null')) break;
        await sleep(100);
    }

    await cdpDad.eval(`(() => {
        localStorage.setItem('mirna_userName', 'ميرنا');
        localStorage.removeItem('mirna_snakes_ladders_v1');
        app.isMuted = true;
        app.goHome();
    })()`);
    await sleep(120);

    await cdpDad.click('[data-aos-action="open-faculty"][data-aos-id="logic"]');
    await sleep(120);
    check(await cdpDad.eval('document.querySelector("#academy-workspace").innerText.includes("السلم والثعبان أونلاين")'), 'Snakes & Ladders flagship card displays in Games faculty');

    await cdpDad.click('[data-aos-action="launch"][data-aos-id="snakesLadders"]');
    await sleep(180);

    check(await cdpDad.eval('document.getElementById("view-snakes-ladders").classList.contains("active")'), 'Snakes & Ladders view activates');
    check(await cdpDad.eval('document.body.classList.contains("academy-immersive")'), 'Immersive full-screen focus mode enabled');
    await shot(cdpDad, 'lobby_laptop');

    // Configure Dad's profile & create an Online Room
    await cdpDad.eval(`(() => {
        const inp = document.getElementById('sl-name-input');
        inp.value = 'بابا';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await cdpDad.click('[data-sl-avatar="👨🏽"]');
    await cdpDad.click('[data-sl-action="create-room"]');
    await sleep(250);

    const dadCreated = await cdpDad.eval('SnakesLadders.getState()');
    check(dadCreated.screen === 'playing' && dadCreated.mode === 'online', 'Dad entered Online Room match screen');
    check(/^\d{4}$/.test(dadCreated.roomCode), `Dad generated 4-digit room code (${dadCreated.roomCode})`);
    check(dadCreated.peerConnected === false, 'Waiting cleanly for Mirna to join');

    // 2. TAB 2 (Mirna): Open Dad's direct WhatsApp invite deep-link (?game=snakes&room=<CODE>)!
    await cdpMirna.send('Page.navigate', { url: `${baseUrl}?game=snakes&room=${dadCreated.roomCode}` });
    for (let i = 0; i < 40; i++) {
        if (await cdpMirna.eval('typeof SnakesLadders !== "undefined" && document.getElementById("view-snakes-ladders").classList.contains("active")')) break;
        await sleep(100);
    }
    await sleep(150);

    const prefilledCode = await cdpMirna.eval('document.getElementById("sl-room-input")?.value || ""');
    check(prefilledCode === dadCreated.roomCode, `WhatsApp invite deep-link pre-filled room code (${prefilledCode})`);

    await cdpMirna.eval(`(() => {
        app.isMuted = true;
        const inp = document.getElementById('sl-name-input');
        inp.value = 'ميرنا';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await cdpMirna.click('[data-sl-avatar="👧🏽"]');
    await cdpMirna.click('[data-sl-action="join-room"]');

    // Wait for live handshake between Tab 1 (Dad) and Tab 2 (Mirna)
    for (let i = 0; i < 25; i++) {
        const dConn = await cdpDad.eval('SnakesLadders.getState().peerConnected');
        const mConn = await cdpMirna.eval('SnakesLadders.getState().peerConnected');
        if (dConn && mConn) break;
        await sleep(100);
    }

    const dadSynced = await cdpDad.eval('SnakesLadders.getState()');
    const mirnaSynced = await cdpMirna.eval('SnakesLadders.getState()');
    check(dadSynced.peerConnected === true && mirnaSynced.peerConnected === true, 'Both Dad & Mirna tabs connected in real time!');
    check(dadSynced.players[1].name === 'ميرنا' && mirnaSynced.players[0].name === 'بابا', 'Both players see each other names live!');

    // 3. REAL-TIME SYNCHRONIZED DICE ROLL: Dad rolls in Tab 1 -> Mirna receives EXACT same dice & position in Tab 2!
    await cdpDad.click('[data-sl-action="roll"]');
    // Wait for 3D dice animation + hop animation to settle on both tabs
    for (let i = 0; i < 45; i++) {
        const dS = await cdpDad.eval('SnakesLadders.getState()');
        const mS = await cdpMirna.eval('SnakesLadders.getState()');
        if (!dS.diceRolling && !dS.animating && !mS.diceRolling && !mS.animating && dS.turnSeq >= 1 && mS.turnSeq >= 1) break;
        await sleep(150);
    }

    const dadAfterRoll = await cdpDad.eval('SnakesLadders.getState()');
    const mirnaAfterRoll = await cdpMirna.eval('SnakesLadders.getState()');
    check(dadAfterRoll.lastDice >= 1 && dadAfterRoll.lastDice <= 6, `Dad rolled valid dice (${dadAfterRoll.lastDice})`);
    check(dadAfterRoll.lastDice === mirnaAfterRoll.lastDice, `BOTH players saw the EXACT SAME dice result! (Dad=${dadAfterRoll.lastDice}, Mirna=${mirnaAfterRoll.lastDice})`);
    check(dadAfterRoll.players[0].pos > 0 && dadAfterRoll.players[0].pos === mirnaAfterRoll.players[0].pos, `BOTH boards synced Dad's exact square (${dadAfterRoll.players[0].pos})`);

    // 4. REAL-TIME HEART EMOTE: Mirna sends "💖 أحبك يا بابا!" -> appears on Dad's board!
    await cdpMirna.click('[data-sl-emote="love_dad"]');
    await sleep(220);
    const dadHasEmote = await cdpDad.eval('document.getElementById("sl-emotes-layer").innerText.includes("أحبك يا بابا")');
    check(dadHasEmote, 'Mirna live heart emote bubble floats onto Dad screen in real time!');

    // 4b. REAL-TIME WALKIE-TALKIE VOICE INTERCOM across Round 1, Round 2 Rematch & Round 3 Rematch!
    check(await cdpDad.eval('document.getElementById("sl-ptt-btn") !== null'), 'Walkie-Talkie Push-to-Talk button renders once peers connect');
    // Generate a genuine playable 120ms 8kHz 8-bit PCM WAV clip (real RIFF/WAVE decodable by Web Audio decodeAudioData!)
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

    // Unmute Dad temporarily to test real playback path across 3 rounds!
    await cdpDad.eval('app.isMuted = false;');
    const sentVoice1 = await cdpMirna.eval(`SnakesLadders.sendVoiceClipData({ mime: 'audio/wav', data: ${JSON.stringify(playableWavB64)}, durationSec: 2.5, fromName: 'ميرنا' })`);
    check(sentVoice1 === true, 'Round 1: Mirna sends real playable WAV voice clip');
    await sleep(260);
    check(await cdpDad.eval('SnakesLadders.getState().voiceClipsCount >= 1 && document.getElementById("sl-voice-card").innerText.includes("ميرنا")'), 'Round 1: Dad receives & renders Mirna voice clip');

    // 5. If it is now Mirna's turn, Mirna rolls in Tab 2 -> Dad sees Mirna's exact dice & position!
    if (mirnaAfterRoll.turn === 1) {
        await cdpMirna.click('[data-sl-action="roll"]');
        for (let i = 0; i < 45; i++) {
            const dS = await cdpDad.eval('SnakesLadders.getState()');
            const mS = await cdpMirna.eval('SnakesLadders.getState()');
            if (!dS.diceRolling && !dS.animating && !mS.diceRolling && !mS.animating && dS.turnSeq >= 2 && mS.turnSeq >= 2) break;
            await sleep(150);
        }
        const d2 = await cdpDad.eval('SnakesLadders.getState()');
        const m2 = await cdpMirna.eval('SnakesLadders.getState()');
        check(d2.lastDice === m2.lastDice && d2.players[1].pos === m2.players[1].pos && d2.players[1].pos > 0,
            `Mirna's turn synced across BOTH screens (dice=${m2.lastDice}, pos=${m2.players[1].pos})`);
    }

    // 5b. Trigger Round 2 Rematch -> send voice clip -> Trigger Round 3 Rematch -> send voice clip!
    await cdpDad.click('[data-sl-action="rematch"]');
    await sleep(180);
    const sentVoice2 = await cdpMirna.eval(`SnakesLadders.sendVoiceClipData({ mime: 'audio/wav', data: ${JSON.stringify(playableWavB64)}, durationSec: 3.1, fromName: 'ميرنا' })`);
    check(sentVoice2 === true, 'Round 2 (after rematch): Mirna sends voice clip cleanly');
    await sleep(260);
    await cdpDad.click('[data-sl-action="rematch"]');
    await sleep(180);
    const sentVoice3 = await cdpMirna.eval(`SnakesLadders.sendVoiceClipData({ mime: 'audio/wav', data: ${JSON.stringify(playableWavB64)}, durationSec: 3.8, fromName: 'ميرنا' })`);
    check(sentVoice3 === true, 'Round 3 (after 2nd rematch): Mirna sends voice clip cleanly');
    await sleep(260);
    const dadVoiceAfterR3 = await cdpDad.eval('SnakesLadders.getState()');
    check(dadVoiceAfterR3.voiceClipsCount === 3, `Round 3: All 3 session voice clips cleanly stored & playable (clips=${dadVoiceAfterR3.voiceClipsCount})`);
    // Manually replay latest clip on Round 3 and confirm zero errors / clean playback trigger
    await cdpDad.click('.sl-vc-play');
    await sleep(220);

    // Toggle auto-play cleanly and back on
    await cdpDad.click('[data-sl-action="voice-autoplay"]');
    check(await cdpDad.eval('SnakesLadders.getState().voiceAutoPlay === false'), 'Voice auto-play toggles off cleanly');
    await cdpDad.click('[data-sl-action="voice-autoplay"]');
    check(await cdpDad.eval('SnakesLadders.getState().voiceAutoPlay === true'), 'Voice auto-play toggles back on cleanly');
    await cdpDad.eval('app.isMuted = true;');

    await shot(cdpDad, 'online_laptop');

    // 6. Full Responsive Audit across ALL 8 Viewports (320px .. 1440px) on BOTH Playing Screen & Lobby!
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
        const txt = await cdpDad.eval('document.getElementById("view-snakes-ladders").innerText');
        check(!DUTCH_FORBIDDEN.test(txt), `Zero Dutch words at ${w}x${h}`);
        if (w === 768) await shot(cdpDad, 'tablet');
        if (w === 390) await shot(cdpDad, 'phone');
    }

    // 7. Test Local Pass & Play + Bot Mode + Clean Exit back to Home
    await cdpDad.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdpDad.click('[data-sl-action="back-lobby"]');
    await sleep(100);
    await cdpDad.click('[data-sl-mode="bot"]');
    await cdpDad.click('[data-sl-action="start-bot"]');
    await sleep(140);
    check(await cdpDad.eval('SnakesLadders.getState().mode === "bot" && SnakesLadders.getState().screen === "playing"'), 'Bot mode launches cleanly');

    await cdpDad.click('[data-sl-action="exit"]');
    await sleep(150);
    check(await cdpDad.eval('document.getElementById("view-home").classList.contains("active") && !document.body.classList.contains("academy-immersive")'), 'Exit restores Academy OS Home cleanly');

    check(cdpDad.errors.length === 0 && cdpMirna.errors.length === 0,
        `Zero runtime exceptions across both tabs (Dad=${cdpDad.errors.join('|')}, Mirna=${cdpMirna.errors.join('|')})`);

    console.log(`✅ Snakes & Ladders Online 2-Tab Multiplayer E2E Suite passed! (${assertions} assertions across 2 synced tabs & 8 viewports, 0 runtime errors)`);
})().catch(err => {
    console.error('❌ Snakes & Ladders Browser Test Failed:', err);
    process.exitCode = 1;
}).finally(() => {
    try { cdpDad && cdpDad.ws.close(); } catch (e) {}
    try { cdpMirna && cdpMirna.ws.close(); } catch (e) {}
    try { chrome && chrome.kill('SIGKILL'); } catch (e) {}
    try { server.close(); } catch (e) {}
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch (e) {}
});
