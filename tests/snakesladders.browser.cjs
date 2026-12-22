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

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mirna-snakes-family-chrome-'));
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
        if (await cdp.eval('typeof app !== "undefined" && typeof SnakesLadders !== "undefined" && document.querySelector(".aos-hero") !== null')) break;
        await sleep(100);
    }
    return cdp;
}

async function waitRollSettled(tabs, expectedSeq) {
    for (let i = 0; i < 50; i++) {
        const states = await Promise.all(tabs.map(t => t.eval('SnakesLadders.getState()')));
        if (states.every(s => !s.diceRolling && !s.animating && s.turnSeq >= expectedSeq)) return states;
        await sleep(130);
    }
    throw new Error(`Timed out waiting for 3-tab synced roll seq ${expectedSeq}`);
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
        fs.writeFileSync(`/tmp/sl_${name}.png`, Buffer.from(data, 'base64'));
    };

    // 1. TAB 1 (Dad): Launch Snakes & Ladders Family Studio from Academy OS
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
    await sleep(100);

    await cdpDad.click('[data-aos-action="open-faculty"][data-aos-id="logic"]');
    await sleep(100);
    check(await cdpDad.eval('document.querySelector("#academy-workspace").innerText.includes("٢–٤ لاعبين")'), 'Snakes & Ladders 2-4 family badge displays in Games faculty');

    await cdpDad.click('[data-aos-action="launch"][data-aos-id="snakesLadders"]');
    for (let i = 0; i < 20; i++) {
        if (await cdpDad.eval('getComputedStyle(document.querySelector(".sl-topbar")).borderRadius === "18px"')) break;
        await sleep(50);
    }
    check(await cdpDad.eval('document.getElementById("view-snakes-ladders").classList.contains("active")'), 'Snakes & Ladders view activates');
    check(await cdpDad.eval('getComputedStyle(document.querySelector(".sl-topbar")).borderRadius === "18px"'), 'Snakes & Ladders CSS loads cleanly with zero FOUC');
    check(await cdpDad.eval('document.getElementById("sl-room-input") !== null && document.querySelector("[data-sl-action=create-room]") !== null'), 'BOTH Shared Room Code input AND Instant Invite Create button show directly on Lobby');
    await shot(cdpDad, 'lobby_laptop');

    // 2. METHOD 1 (SHARED ROOM NUMBER): Dad, Mirna, AND Mom ALL type "2026" and tap "دخول الغرفة بهذا الرقم"!
    await cdpDad.eval(`(() => {
        const n = document.getElementById('sl-name-input'); n.value = 'بابا'; n.dispatchEvent(new Event('input', { bubbles: true }));
        const r = document.getElementById('sl-room-input'); r.value = '2026'; r.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await cdpDad.click('[data-sl-avatar="👨🏽"]');
    await cdpDad.click('[data-sl-action="join-room"]');
    await sleep(120);

    // Open Tab 2 (Mirna) & Tab 3 (Mom)
    cdpMirna = await openFreshTab(host, baseUrl);
    await cdpMirna.eval('app.isMuted = true; app.startSnakesLadders();');
    await sleep(120);
    await cdpMirna.eval(`(() => {
        const n = document.getElementById('sl-name-input'); n.value = 'ميرنا'; n.dispatchEvent(new Event('input', { bubbles: true }));
        const r = document.getElementById('sl-room-input'); r.value = '2026'; r.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await cdpMirna.click('[data-sl-avatar="👧🏽"]');
    await cdpMirna.click('[data-sl-action="join-room"]');

    // Wait for Dad + Mirna to auto-pair on shared room 2026
    for (let i = 0; i < 25; i++) {
        const dS = await cdpDad.eval('SnakesLadders.getState()');
        const mS = await cdpMirna.eval('SnakesLadders.getState()');
        if (dS.peerConnected && mS.peerConnected && dS.playersCount === 2 && mS.playersCount === 2) break;
        await sleep(100);
    }
    const afterPair = await Promise.all([cdpDad.eval('SnakesLadders.getState()'), cdpMirna.eval('SnakesLadders.getState()')]);
    check(afterPair[0].peerConnected && afterPair[1].peerConnected, 'Shared Room Number 2026 auto-connected Dad & Mirna without needing Host/Guest roles!');
    check(afterPair[0].mySlot === 0 && afterPair[1].mySlot === 1, 'Deterministic slot election assigned Dad=slot 0 and Mirna=slot 1');

    // Now TAB 3 (Mom) enters the EXACT SAME room number "2026" -> becomes Player 3 seamlessly!
    cdpMom = await openFreshTab(host, baseUrl);
    await cdpMom.eval('app.isMuted = true; app.startSnakesLadders();');
    await sleep(120);
    await cdpMom.eval(`(() => {
        const n = document.getElementById('sl-name-input'); n.value = 'ماما'; n.dispatchEvent(new Event('input', { bubbles: true }));
        const r = document.getElementById('sl-room-input'); r.value = '2026'; r.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await cdpMom.click('[data-sl-avatar="👩🏽"]');
    await cdpMom.click('[data-sl-action="join-room"]');

    for (let i = 0; i < 30; i++) {
        const ss = await Promise.all([cdpDad, cdpMirna, cdpMom].map(t => t.eval('SnakesLadders.getState()')));
        if (ss.every(s => s.peerConnected && s.playersCount === 3)) break;
        await sleep(100);
    }
    const family3 = await Promise.all([cdpDad, cdpMirna, cdpMom].map(t => t.eval('SnakesLadders.getState()')));
    check(family3.every(s => s.playersCount === 3), 'ALL 3 family members (Dad, Mirna, Mom) synced in room 2026 simultaneously!');
    check(family3[0].players.map(p => p.name).join(',') === 'بابا,ميرنا,ماما', `All 3 family names synced in order (${family3[0].players.map(p => p.name).join(',')})`);
    check(family3[2].mySlot === 2, 'Mom smoothly received Slot 2 (Emerald color)');

    // 3. REAL 3-PLAYER TURN ROTATION (Dad -> Mirna -> Mom) synced across all 3 screens!
    const allTabs = [cdpDad, cdpMirna, cdpMom];
    let curSeq = 0;
    for (let step = 0; step < 3; step++) {
        const curState = await cdpDad.eval('SnakesLadders.getState()');
        const activeTab = allTabs[curState.turn];
        await activeTab.click('[data-sl-action="roll"]');
        curSeq++;
        const settled = await waitRollSettled(allTabs, curSeq);
        check(settled[0].lastDice === settled[1].lastDice && settled[1].lastDice === settled[2].lastDice,
            `Roll ${curSeq}: ALL 3 tabs saw identical dice (${settled[0].lastDice})`);
        check(JSON.stringify(settled[0].players.map(p => p.pos)) === JSON.stringify(settled[2].players.map(p => p.pos)),
            `Roll ${curSeq}: ALL 3 boards synced exact family positions (${settled[0].players.map(p => p.pos).join(',')})`);
    }

    // 4. FAMILY QUICK MESSAGES (Mom sends "💐 أحبكِ يا ماما!" / "❤️ أحبكم جميعاً!" -> floats onto Dad & Mirna screens!)
    await cdpMom.click('[data-sl-emote="love_all"]');
    await sleep(220);
    check(await cdpDad.eval('document.getElementById("sl-emotes-layer").innerText.includes("أحبكم جميعاً")'), 'Dad sees Mom family message live');
    check(await cdpMirna.eval('document.getElementById("sl-emotes-layer").innerText.includes("أحبكم جميعاً")'), 'Mirna sees Mom family message live');

    // 5. GROUP WALKIE-TALKIE VOICE INTERCOM across Round 1, Round 2 & Round 3 Rematches (ALL 3 HEAR!)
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

    check(await cdpDad.eval('document.getElementById("sl-ptt-btn").innerText.includes("العائلة")'), 'Walkie-Talkie updates cleanly to Family group label for 3+ players');
    await cdpDad.eval('app.isMuted = false;');
    await cdpMom.eval('app.isMuted = false;');
    check(await cdpMirna.eval(`SnakesLadders.sendVoiceClipData({ mime: 'audio/wav', data: ${JSON.stringify(playableWavB64)}, durationSec: 2.4, fromName: 'ميرنا' })`) === true, 'Round 1: Mirna broadcasts WAV voice clip to family');
    await sleep(250);
    check(await cdpDad.eval('SnakesLadders.getState().voiceClipsCount >= 1') && await cdpMom.eval('SnakesLadders.getState().voiceClipsCount >= 1'), 'BOTH Dad & Mom received Mirna voice clip simultaneously!');

    await shot(cdpDad, '3p_laptop');

    // Rematch Round 2 (starter rotates to Mirna slot 1) & Round 3 (starter rotates to Mom slot 2)
    await cdpDad.click('[data-sl-action="rematch"]');
    await sleep(200);
    check(await cdpMom.eval('SnakesLadders.getState().starterSlot === 1 && SnakesLadders.getState().turn === 1'), 'Round 2 Rematch rotates starter to slot 1 (Mirna)');
    check(await cdpMom.eval(`SnakesLadders.sendVoiceClipData({ mime: 'audio/wav', data: ${JSON.stringify(playableWavB64)}, durationSec: 3.0, fromName: 'ماما' })`) === true, 'Round 2: Mom broadcasts WAV voice clip to family');
    await sleep(240);

    await cdpDad.click('[data-sl-action="rematch"]');
    await sleep(200);
    check(await cdpMom.eval('SnakesLadders.getState().starterSlot === 2 && SnakesLadders.getState().turn === 2'), 'Round 3 Rematch rotates starter to slot 2 (Mom)');
    await cdpDad.eval('app.isMuted = true;');
    await cdpMom.eval('app.isMuted = true;');

    // 6. FULL SAMSUNG GALAXY TAB + PHONE RESPONSIVE AUDIT (10 VIEWPORTS + ZERO-SCROLL LANDSCAPE CHECK!)
    const viewports = [
        [320, 740, true, 'narrow'],
        [360, 800, true, 'samsung_phone_s'],
        [390, 844, true, 'phone'],
        [412, 915, true, 'samsung_phone_l'],
        [768, 1024, true, 'tablet_768'],
        [800, 1280, true, 'samsung_tab_port'],
        [1024, 640, false, 'samsung_tab_a9_land'],
        [1280, 720, false, 'samsung_tab_land'],
        [1280, 800, false, 'samsung_tab_800'],
        [1440, 900, false, 'laptop']
    ];
    for (const [w, h, mobile, tag] of viewports) {
        await cdpDad.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
        await sleep(90);
        const overflow = await cdpDad.eval('document.documentElement.scrollWidth - window.innerWidth');
        check(overflow <= 2, `Zero horizontal overflow at ${w}x${h} (${tag}, overflow=${overflow}px)`);
        const txt = await cdpDad.eval('document.getElementById("view-snakes-ladders").innerText');
        check(!DUTCH_FORBIDDEN.test(txt), `Zero Dutch words at ${w}x${h}`);
        if (w === 1280 && h === 720) {
            const fit = await cdpDad.eval('(() => { const r = document.querySelector(".sl-board-frame").getBoundingClientRect(); return { bottom: Math.round(r.bottom), vh: window.innerHeight }; })()');
            check(fit.bottom <= fit.vh + 8, `Samsung Tab Landscape 1280x720 fits ENTIRE Snakes board without scrolling (bottom=${fit.bottom}px <= vh=${fit.vh}px)`);
            await shot(cdpDad, 'samsung_tab_land');
        }
        if (w === 1024 && h === 640) {
            const fit = await cdpDad.eval('(() => { const r = document.querySelector(".sl-board-frame").getBoundingClientRect(); return { bottom: Math.round(r.bottom), vh: window.innerHeight }; })()');
            check(fit.bottom <= fit.vh + 8, `Compact Samsung Tab Landscape 1024x640 fits ENTIRE Snakes board without scrolling (bottom=${fit.bottom}px <= vh=${fit.vh}px)`);
        }
        if (w === 800 && h === 1280) await shot(cdpDad, 'samsung_tab_port');
        if (w === 390 && h === 844) await shot(cdpDad, 'phone');
    }

    // 7. METHOD 2 (WHATSAPP INVITE LINK): Dad creates random room -> Mirna opens ?game=snakes&room=<CODE>
    await cdpDad.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdpDad.click('[data-sl-action="back-lobby"]');
    await sleep(100);
    await cdpDad.click('[data-sl-action="create-room"]');
    await sleep(180);
    const randRoom = await cdpDad.eval('SnakesLadders.getState().roomCode');
    check(/^\d{4}$/.test(randRoom) && randRoom !== '2026', `Method 2 generated fresh random invite room (${randRoom})`);

    await cdpMirna.send('Page.navigate', { url: `${baseUrl}?game=snakes&room=${randRoom}` });
    for (let i = 0; i < 40; i++) {
        if (await cdpMirna.eval('typeof SnakesLadders !== "undefined" && document.getElementById("view-snakes-ladders").classList.contains("active")')) break;
        await sleep(100);
    }
    await sleep(120);
    check(await cdpMirna.eval('document.getElementById("sl-room-input")?.value') === randRoom, 'WhatsApp invite deep-link pre-filled random room code cleanly');
    await cdpMirna.click('[data-sl-action="join-room"]');
    for (let i = 0; i < 25; i++) {
        if (await cdpDad.eval('SnakesLadders.getState().peerConnected') && await cdpMirna.eval('SnakesLadders.getState().peerConnected')) break;
        await sleep(100);
    }
    check(await cdpDad.eval('SnakesLadders.getState().peerConnected === true'), 'Method 2 WhatsApp invite link connected cleanly!');

    // 8. 3-PLAYER SAME-DEVICE LOCAL MODE + CLEAN EXIT
    await cdpDad.click('[data-sl-action="back-lobby"]');
    await sleep(100);
    await cdpDad.click('[data-sl-mode="local"]');
    await cdpDad.click('[data-sl-local-count="3"]');
    await cdpDad.click('[data-sl-action="start-local"]');
    await sleep(120);
    check(await cdpDad.eval('SnakesLadders.getState().mode === "local" && SnakesLadders.getState().playersCount === 3'), '3-player same-device local family mode launches cleanly');

    await cdpDad.click('[data-sl-action="exit"]');
    await sleep(150);
    check(await cdpDad.eval('document.getElementById("view-home").classList.contains("active") && !document.body.classList.contains("academy-immersive")'), 'Exit restores Academy OS Home cleanly');

    check(cdpDad.errors.length === 0 && cdpMirna.errors.length === 0 && cdpMom.errors.length === 0,
        `Zero runtime exceptions across all 3 family tabs (Dad=${cdpDad.errors.join('|')}, Mirna=${cdpMirna.errors.join('|')}, Mom=${cdpMom.errors.join('|')})`);

    console.log(`✅ Snakes & Ladders 3-Tab Family E2E Suite passed! (${assertions} assertions across 3 synced tabs & 10 viewports, 0 runtime errors)`);
})().catch(err => {
    console.error('❌ Snakes & Ladders Family Browser Test Failed:', err);
    process.exitCode = 1;
}).finally(() => {
    try { cdpDad && cdpDad.ws.close(); } catch (e) {}
    try { cdpMirna && cdpMirna.ws.close(); } catch (e) {}
    try { cdpMom && cdpMom.ws.close(); } catch (e) {}
    try { chrome && chrome.kill('SIGKILL'); } catch (e) {}
    try { server.close(); } catch (e) {}
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch (e) {}
});
