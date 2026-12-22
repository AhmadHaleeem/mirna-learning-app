/* ==========================================================================
   Mirna Global Academy — Connect 4 Online Studio (أربع كرات في صف أونلاين)
   Fast, joyful, zero-complexity 2-player Connect 4 built for Mirna & Dad:
   - Real-Time Online Multiplayer (zero-dependency MQTT 3.1.1 over TLS WSS
     with multi-broker failover + BroadcastChannel fast-path + auto-sync)
   - Upgraded Dual-Engine Walkie-Talkie Voice Intercom (singleton AudioContext,
     unfragmented recording, Web Audio decodeAudioData + clarity boost +
     persistent Blob-URL <audio> fallback — crystal clear across 100 rounds!)
   - Realistic Gravity & Double-Bounce Disc Physics on High-DPI Canvas (7x6)
   - Live Series Scoreboard, Alternating Rematch Starter, 3 Gorgeous Themes,
     Smart 3-Tier Bot AI (Easy / Smart / Champion Alpha-Beta), Private Local
     Photo Medallion Picker, Quick Heart Emotes, and Phone/Tablet/Laptop UI
   ========================================================================== */

const Connect4Online = (function () {
    'use strict';

    const STORAGE_KEY = 'mirna_connect4_online_v1';
    const TOPIC_PREFIX = 'mirna-academy/connect4-v1/room/';

    const ROWS = 6;
    const COLS = 7;

    // Logical Canvas Dimensions (exact integer grid)
    const CELL = 76;
    const PAD_X = 14;
    const RAIL_H = 74;
    const PAD_B = 14;
    const BOARD_W = PAD_X * 2 + COLS * CELL; // 560
    const BOARD_H = RAIL_H + ROWS * CELL + PAD_B; // 544

    const MQTT_BROKERS = [
        { name: 'EMQX Cloud',    url: 'wss://broker.emqx.io:8084/mqtt' },
        { name: 'HiveMQ Europe', url: 'wss://broker.hivemq.com:8884/mqtt' },
        { name: 'Mosquitto',     url: 'wss://test.mosquitto.org:8081/mqtt' }
    ];

    const MAX_PLAYERS = 2;
    const AVATARS = ['👧🏽', '👩🏽', '👨🏽', '👸🏽', '🦋', '🦄', '🦸🏽‍♀️', '🐱', '🦁', '👑', '🚀', '🦊'];

    const QUICK_EMOTES = [
        { id: 'love_girl', icon: '❤️', text: 'أحبكِ يا بطلتي!' },
        { id: 'love_dad',  icon: '💖', text: 'أحبك يا بابا!' },
        { id: 'smart',     icon: '🧠', text: 'حركة ذكية جداً!' },
        { id: 'watchout',  icon: '😮', text: 'انتبهي.. قريبة من ٤!' },
        { id: 'clap',      icon: '👏', text: 'أحسنتِ يا رائعة!' },
        { id: 'myturn',    icon: '🔥', text: 'دوري الآن!' }
    ];

    const BOT_LEVELS = [
        { id: 'easy',     label: 'هادئ',  icon: '🌸', desc: 'مريح وممتع للبداية' },
        { id: 'smart',    label: 'ذكي',   icon: '🚀', desc: 'يصدّ الفوز ويخطّط' },
        { id: 'champion', label: 'بطل',   icon: '👑', desc: 'تحدّي ذكاء عالٍ!' }
    ];

    const BOARD_THEMES = [
        {
            id: 'sapphire',
            name: 'الياقوت الملكي',
            icon: '💎',
            railBg: '#eff6ff',
            cabTop: '#1d4ed8',
            cabBot: '#163e91',
            cabBorder: '#93c5fd',
            slotBg: '#e2ecff',
            slotRim: '#0f2c73',
            p1Main: '#f43f5e', p1Hi: '#fda4af', p1Dark: '#be123c', // Radiant Ruby Rose (Mirna / P1)
            p2Main: '#fbbf24', p2Hi: '#fef08a', p2Dark: '#b45309'  // Sunlit Gold (Dad / P2)
        },
        {
            id: 'candy',
            name: 'مملكة الحلوى',
            icon: '🍭',
            railBg: '#fff1f2',
            cabTop: '#db2777',
            cabBot: '#9d174d',
            cabBorder: '#f9a8d4',
            slotBg: '#ffe4e6',
            slotRim: '#701a3c',
            p1Main: '#06b6d4', p1Hi: '#a5f3fc', p1Dark: '#0e7490',
            p2Main: '#facc15', p2Hi: '#fef9c3', p2Dark: '#a16207'
        },
        {
            id: 'neon',
            name: 'ليالي المجرة',
            icon: '🌌',
            railBg: '#131632',
            cabTop: '#312e81',
            cabBot: '#1e1b4b',
            cabBorder: '#818cf8',
            slotBg: '#0b0e24',
            slotRim: '#4338ca',
            p1Main: '#fb7185', p1Hi: '#fecdd3', p1Dark: '#be123c',
            p2Main: '#38bdf8', p2Hi: '#bae6fd', p2Dark: '#0369a1'
        }
    ];

    /* ======================================================================
       SECTION A: Pure Testable Connect-4 Board & Alpha-Beta Minimax Bot
       ====================================================================== */
    function createBoard() {
        return Array.from({ length: ROWS }, () => new Array(COLS).fill(0));
    }

    function cloneBoard(board) {
        return board.map(r => r.slice());
    }

    function getLowestEmptyRow(board, col) {
        const c = Math.floor(Number(col));
        if (!Number.isInteger(c) || c < 0 || c >= COLS) return -1;
        for (let r = ROWS - 1; r >= 0; r--) {
            if (board[r][c] === 0) return r;
        }
        return -1;
    }

    function getValidColumns(board) {
        const cols = [];
        // Center-first order gives stronger Alpha-Beta pruning & smarter ties!
        for (const c of [3, 2, 4, 1, 5, 0, 6]) {
            if (board[0][c] === 0) cols.push(c);
        }
        return cols;
    }

    function isBoardFull(board) {
        for (let c = 0; c < COLS; c++) {
            if (board[0][c] === 0) return false;
        }
        return true;
    }

    /**
     * Checks all 4 directions (horizontal, vertical, diag \, diag /) for 4+ in a row.
     * Returns { winner: 1|2, cells: [[r,c], ...] } or null.
     */
    function checkWinner(board) {
        const dirs = [[0, 1], [1, 0], [1, 1], [-1, 1]];
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const p = board[r][c];
                if (p !== 1 && p !== 2) continue;
                for (const [dr, dc] of dirs) {
                    // Only start at the beginning of a line to capture full 4/5/6/7 run
                    const pr = r - dr, pc = c - dc;
                    if (pr >= 0 && pr < ROWS && pc >= 0 && pc < COLS && board[pr][pc] === p) continue;
                    const run = [[r, c]];
                    let nr = r + dr, nc = c + dc;
                    while (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc] === p) {
                        run.push([nr, nc]);
                        nr += dr;
                        nc += dc;
                    }
                    if (run.length >= 4) {
                        return { winner: p, cells: run };
                    }
                }
            }
        }
        return null;
    }

    function applyDrop(board, col, playerNum) {
        const row = getLowestEmptyRow(board, col);
        if (row < 0) return null;
        const next = cloneBoard(board);
        next[row][col] = playerNum;
        const win = checkWinner(next);
        const isDraw = !win && isBoardFull(next);
        return {
            row,
            col,
            playerNum,
            board: next,
            winner: win ? win.winner : 0,
            winCells: win ? win.cells : [],
            isDraw
        };
    }

    /* ── Heuristic & Alpha-Beta Minimax AI (depth 5, center-ordered, < 15ms!) ── */
    function scoreWindow(w, botP, oppP) {
        let botCnt = 0, oppCnt = 0, empCnt = 0;
        for (let i = 0; i < 4; i++) {
            if (w[i] === botP) botCnt++;
            else if (w[i] === oppP) oppCnt++;
            else empCnt++;
        }
        if (botCnt === 4) return 10000;
        if (botCnt === 3 && empCnt === 1) return 14;
        if (botCnt === 2 && empCnt === 2) return 4;
        if (oppCnt === 3 && empCnt === 1) return -18;
        if (oppCnt === 2 && empCnt === 2) return -3;
        return 0;
    }

    function evaluateBoard(board, botP) {
        const oppP = botP === 1 ? 2 : 1;
        let score = 0;
        // Center column preference
        for (let r = 0; r < ROWS; r++) {
            if (board[r][3] === botP) score += 6;
            else if (board[r][3] === oppP) score -= 5;
        }
        // Horizontal windows
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c <= COLS - 4; c++) {
                score += scoreWindow([board[r][c], board[r][c + 1], board[r][c + 2], board[r][c + 3]], botP, oppP);
            }
        }
        // Vertical windows
        for (let c = 0; c < COLS; c++) {
            for (let r = 0; r <= ROWS - 4; r++) {
                score += scoreWindow([board[r][c], board[r + 1][c], board[r + 2][c], board[r + 3][c]], botP, oppP);
            }
        }
        // Diagonal down-right
        for (let r = 0; r <= ROWS - 4; r++) {
            for (let c = 0; c <= COLS - 4; c++) {
                score += scoreWindow([board[r][c], board[r + 1][c + 1], board[r + 2][c + 2], board[r + 3][c + 3]], botP, oppP);
            }
        }
        // Diagonal up-right
        for (let r = 3; r < ROWS; r++) {
            for (let c = 0; c <= COLS - 4; c++) {
                score += scoreWindow([board[r][c], board[r - 1][c + 1], board[r - 2][c + 2], board[r - 3][c + 3]], botP, oppP);
            }
        }
        return score;
    }

    function minimax(board, depth, alpha, beta, maximizing, botP) {
        const oppP = botP === 1 ? 2 : 1;
        const win = checkWinner(board);
        if (win) {
            return { col: -1, score: win.winner === botP ? (100000 + depth * 100) : (-100000 - depth * 100) };
        }
        const valid = getValidColumns(board);
        if (valid.length === 0) return { col: -1, score: 0 };
        if (depth === 0) return { col: valid[0], score: evaluateBoard(board, botP) };

        if (maximizing) {
            let bestScore = -Infinity;
            let bestCol = valid[0];
            for (const c of valid) {
                const r = getLowestEmptyRow(board, c);
                board[r][c] = botP;
                const val = minimax(board, depth - 1, alpha, beta, false, botP).score;
                board[r][c] = 0;
                if (val > bestScore) { bestScore = val; bestCol = c; }
                alpha = Math.max(alpha, bestScore);
                if (alpha >= beta) break;
            }
            return { col: bestCol, score: bestScore };
        } else {
            let bestScore = Infinity;
            let bestCol = valid[0];
            for (const c of valid) {
                const r = getLowestEmptyRow(board, c);
                board[r][c] = oppP;
                const val = minimax(board, depth - 1, alpha, beta, true, botP).score;
                board[r][c] = 0;
                if (val < bestScore) { bestScore = val; bestCol = c; }
                beta = Math.min(beta, bestScore);
                if (alpha >= beta) break;
            }
            return { col: bestCol, score: bestScore };
        }
    }

    function chooseBotMove(board, botP = 2, difficulty = 'smart') {
        const valid = getValidColumns(board);
        if (valid.length === 0) return -1;
        const oppP = botP === 1 ? 2 : 1;

        // Always take an immediate winning column on all difficulties
        for (const c of valid) {
            const res = applyDrop(board, c, botP);
            if (res && res.winner === botP) return c;
        }

        if (difficulty === 'easy') {
            // 45% chance to block immediate threat, otherwise gentle center-biased playful pick
            if (Math.random() < 0.45) {
                for (const c of valid) {
                    const res = applyDrop(board, c, oppP);
                    if (res && res.winner === oppP) return c;
                }
            }
            const pool = valid.slice(0, Math.min(4, valid.length));
            return pool[Math.floor(Math.random() * pool.length)];
        }

        // Smart & Champion always block immediate opponent 4-in-a-row!
        for (const c of valid) {
            const res = applyDrop(board, c, oppP);
            if (res && res.winner === oppP) return c;
        }

        const depth = difficulty === 'champion' ? 5 : 3;
        const copy = cloneBoard(board);
        return minimax(copy, depth, -Infinity, Infinity, true, botP).col;
    }

    /* ======================================================================
       SECTION B: Pure Zero-Dependency MQTT 3.1.1 Codec + Voice Helpers
       ====================================================================== */
    const textEncoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
    const textDecoder = typeof TextDecoder !== 'undefined' ? new TextDecoder() : null;

    function strToUtf8(str) {
        if (textEncoder) return textEncoder.encode(String(str));
        if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(String(str), 'utf8'));
        const arr = [];
        for (let i = 0; i < str.length; i++) arr.push(str.charCodeAt(i) & 0xff);
        return new Uint8Array(arr);
    }

    function utf8ToStr(bytes) {
        if (textDecoder) return textDecoder.decode(bytes);
        if (typeof Buffer !== 'undefined') return Buffer.from(bytes).toString('utf8');
        return String.fromCharCode(...bytes);
    }

    function encodeRemainingLength(len) {
        const out = [];
        let x = Math.max(0, Math.floor(len));
        do {
            let encoded = x % 128;
            x = Math.floor(x / 128);
            if (x > 0) encoded |= 0x80;
            out.push(encoded);
        } while (x > 0);
        return out;
    }

    function decodeRemainingLength(buf, offset = 1) {
        let multiplier = 1, value = 0, pos = offset, encoded;
        do {
            if (pos >= buf.length) return null;
            encoded = buf[pos++];
            value += (encoded & 127) * multiplier;
            multiplier *= 128;
            if (multiplier > 128 * 128 * 128 * 128) throw new Error('Malformed MQTT remaining length');
        } while ((encoded & 128) !== 0);
        return { value, bytesRead: pos - offset };
    }

    function encodeMqttString(str) {
        const bytes = strToUtf8(str);
        const out = new Uint8Array(2 + bytes.length);
        out[0] = (bytes.length >> 8) & 0xff;
        out[1] = bytes.length & 0xff;
        out.set(bytes, 2);
        return out;
    }

    function concatBytes(chunks) {
        let total = 0;
        for (const c of chunks) total += c.length;
        const out = new Uint8Array(total);
        let off = 0;
        for (const c of chunks) { out.set(c, off); off += c.length; }
        return out;
    }

    function buildConnectPacket(clientId, keepAliveSec = 30) {
        const protoName = encodeMqttString('MQTT');
        const varHeader = new Uint8Array(protoName.length + 4);
        varHeader.set(protoName, 0);
        varHeader[protoName.length] = 0x04;
        varHeader[protoName.length + 1] = 0x02;
        varHeader[protoName.length + 2] = (keepAliveSec >> 8) & 0xff;
        varHeader[protoName.length + 3] = keepAliveSec & 0xff;
        const payload = encodeMqttString(clientId);
        const rem = new Uint8Array(encodeRemainingLength(varHeader.length + payload.length));
        return concatBytes([new Uint8Array([0x10]), rem, varHeader, payload]);
    }

    function buildSubscribePacket(packetId, topic) {
        const varHeader = new Uint8Array([(packetId >> 8) & 0xff, packetId & 0xff]);
        const topicBytes = encodeMqttString(topic);
        const qos = new Uint8Array([0x00]);
        const rem = new Uint8Array(encodeRemainingLength(varHeader.length + topicBytes.length + 1));
        return concatBytes([new Uint8Array([0x82]), rem, varHeader, topicBytes, qos]);
    }

    function buildPublishPacket(topic, payloadStr, retain = false) {
        const topicBytes = encodeMqttString(topic);
        const bodyBytes = strToUtf8(payloadStr);
        const rem = new Uint8Array(encodeRemainingLength(topicBytes.length + bodyBytes.length));
        return concatBytes([new Uint8Array([retain ? 0x31 : 0x30]), rem, topicBytes, bodyBytes]);
    }

    function buildPingReqPacket() {
        return new Uint8Array([0xC0, 0x00]);
    }

    function parseMqttPackets(buffer) {
        const packets = [];
        let offset = 0;
        while (offset + 2 <= buffer.length) {
            const firstByte = buffer[offset];
            const type = firstByte & 0xF0;
            const remInfo = decodeRemainingLength(buffer, offset + 1);
            if (!remInfo) break;
            const headerLen = 1 + remInfo.bytesRead;
            const totalLen = headerLen + remInfo.value;
            if (offset + totalLen > buffer.length) break;

            const body = buffer.subarray(offset + headerLen, offset + totalLen);
            if (type === 0x20 && body.length >= 2) {
                packets.push({ type: 'CONNACK', returnCode: body[1] });
            } else if (type === 0x90 && body.length >= 2) {
                packets.push({ type: 'SUBACK', packetId: (body[0] << 8) | body[1] });
            } else if (type === 0xD0) {
                packets.push({ type: 'PINGRESP' });
            } else if (type === 0x30 && body.length >= 2) {
                const topicLen = (body[0] << 8) | body[1];
                const qos = (firstByte >> 1) & 0x03;
                const payloadStart = 2 + topicLen + (qos > 0 ? 2 : 0);
                if (payloadStart <= body.length) {
                    packets.push({
                        type: 'PUBLISH',
                        topic: utf8ToStr(body.subarray(2, 2 + topicLen)),
                        payload: utf8ToStr(body.subarray(payloadStart)),
                        retain: Boolean(firstByte & 0x01)
                    });
                }
            }
            offset += totalLen;
        }
        return { packets, remainder: offset > 0 ? buffer.slice(offset) : buffer };
    }

    function toArabicDigits(val) {
        if (typeof AcademyCatalog !== 'undefined' && typeof AcademyCatalog.toArabicDigits === 'function') {
            return AcademyCatalog.toArabicDigits(val);
        }
        return String(val).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
    }

    function normalizeRoomCode(raw) {
        return String(raw == null ? '' : raw)
            .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
            .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
            .replace(/[^0-9A-Za-z]/g, '')
            .toUpperCase()
            .slice(0, 8);
    }

    function generateRoomCode() {
        return String(Math.floor(1000 + Math.random() * 9000));
    }

    function cleanStoredProfile(raw) {
        const base = {
            playerName: 'ميرنا',
            avatar: '👧🏽',
            photoDataUrl: '',
            sharePhotoInRoom: false,
            themeId: 'sapphire',
            botLevel: 'smart',
            lastRoomCode: '',
            wins: 0,
            gamesPlayed: 0
        };
        if (!raw || typeof raw !== 'object') return base;
        const playerName = String(raw.playerName || 'ميرنا').trim().slice(0, 18) || 'ميرنا';
        const avatar = AVATARS.includes(raw.avatar) ? raw.avatar : '👧🏽';
        const photoDataUrl = (typeof raw.photoDataUrl === 'string' && raw.photoDataUrl.startsWith('data:image/') && raw.photoDataUrl.length < 35000)
            ? raw.photoDataUrl : '';
        const themeId = BOARD_THEMES.some(t => t.id === raw.themeId) ? raw.themeId : 'sapphire';
        const botLevel = BOT_LEVELS.some(b => b.id === raw.botLevel) ? raw.botLevel : 'smart';
        const lastRoomCode = normalizeRoomCode(raw.lastRoomCode || '');
        return {
            playerName,
            avatar,
            photoDataUrl,
            sharePhotoInRoom: Boolean(raw.sharePhotoInRoom),
            themeId,
            botLevel,
            lastRoomCode,
            wins: Math.max(0, parseInt(raw.wins, 10) || 0),
            gamesPlayed: Math.max(0, parseInt(raw.gamesPlayed, 10) || 0)
        };
    }

    /**
     * Pure deterministic roster merger for 2-player Smart Auto-Match Rooms.
     * Both players entering the exact same room code sort identically by (joinedAt, clientId).
     */
    function mergeRoomRoster(existingRoster, newcomer, maxPlayers = MAX_PLAYERS) {
        const list = Array.isArray(existingRoster) ? existingRoster.map(p => ({ ...p })) : [];
        if (!newcomer || !newcomer.clientId) return { roster: list, accepted: false, full: false, isNew: false };
        const cleanId = String(newcomer.clientId).slice(0, 48);
        const cleanJoinedAt = Number.isFinite(Number(newcomer.joinedAt)) ? Number(newcomer.joinedAt) : Date.now();
        const cleanName = String(newcomer.name || '').trim().slice(0, 18) || 'لاعب';
        const cleanAvatar = AVATARS.includes(newcomer.avatar) ? newcomer.avatar : AVATARS[0];
        const cleanPhoto = (typeof newcomer.photo === 'string' && newcomer.photo.startsWith('data:image/') && newcomer.photo.length < 35000)
            ? newcomer.photo : '';

        const existingIdx = list.findIndex(p => p.clientId === cleanId);
        if (existingIdx >= 0) {
            list[existingIdx] = {
                ...list[existingIdx],
                name: cleanName,
                avatar: cleanAvatar,
                photo: cleanPhoto || list[existingIdx].photo || '',
                joinedAt: Math.min(list[existingIdx].joinedAt, cleanJoinedAt)
            };
            list.sort((a, b) => (a.joinedAt - b.joinedAt) || String(a.clientId).localeCompare(String(b.clientId)));
            return { roster: list, accepted: true, full: false, isNew: false };
        }
        if (list.length >= maxPlayers) {
            return { roster: list, accepted: false, full: true, isNew: false };
        }
        list.push({
            clientId: cleanId,
            joinedAt: cleanJoinedAt,
            name: cleanName,
            avatar: cleanAvatar,
            photo: cleanPhoto
        });
        list.sort((a, b) => (a.joinedAt - b.joinedAt) || String(a.clientId).localeCompare(String(b.clientId)));
        return { roster: list, accepted: true, full: false, isNew: true };
    }

    /* ── Walkie-Talkie Voice Helpers (Cross-Platform iOS Safari <-> Android Chrome) ── */
    const MAX_VOICE_SECONDS = 12;
    const MAX_VOICE_BASE64_LEN = 120000;
    const ALLOWED_VOICE_MIME_RE = /^audio\/(mp4|webm|ogg|mpeg|wav)(;\s*codecs=[a-zA-Z0-9.,_-]+)?$/i;
    const BASE64_STRICT_RE = /^[A-Za-z0-9+/]+=*$/;

    function pickBestAudioMimeType(mediaRecorderCtor) {
        const MR = mediaRecorderCtor || (typeof MediaRecorder !== 'undefined' ? MediaRecorder : null);
        if (!MR || typeof MR.isTypeSupported !== 'function') return '';
        for (const mime of ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/webm']) {
            try { if (MR.isTypeSupported(mime)) return mime; } catch (e) {}
        }
        return '';
    }

    function validateVoicePayload(raw) {
        if (!raw || typeof raw !== 'object') return null;
        const mime = String(raw.mime || '').trim();
        if (!ALLOWED_VOICE_MIME_RE.test(mime)) return null;
        const data = String(raw.data || '').replace(/\s+/g, '');
        if (!data || data.length > MAX_VOICE_BASE64_LEN || !BASE64_STRICT_RE.test(data)) return null;
        const durationSec = Math.max(0.2, Math.min(15, Number(raw.durationSec) || 1));
        const fromName = String(raw.fromName || 'لاعب').trim().slice(0, 18) || 'لاعب';
        const fromSlot = raw.fromSlot === 1 ? 1 : 0;
        const clipId = String(raw.clipId || ('vc_' + Date.now())).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || ('vc_' + Date.now());
        return { clipId, mime, data, durationSec: Math.round(durationSec * 10) / 10, fromName, fromSlot };
    }

    function formatVoiceTimer(sec) {
        const s = Math.max(0, Math.floor(Number(sec) || 0));
        const mm = Math.floor(s / 60);
        const ss = s % 60;
        return toArabicDigits(`${mm}:${ss < 10 ? '0' + ss : ss}`);
    }

    function base64ToUint8Array(b64) {
        const clean = String(b64 || '').replace(/\s+/g, '');
        if (!clean) return new Uint8Array(0);
        if (typeof atob === 'function') {
            const bin = atob(clean);
            const out = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
            return out;
        }
        if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(clean, 'base64'));
        return new Uint8Array(0);
    }

    /* ======================================================================
       SECTION C: Hybrid Real-Time Transport (WSS MQTT + BroadcastChannel)
       ====================================================================== */
    function createRoomTransport(roomCode, clientId, handlers = {}) {
        const cleanCode = normalizeRoomCode(roomCode);
        const topic = TOPIC_PREFIX + cleanCode;
        const seenIds = new Set();
        const seenQueue = [];
        let closed = false, ws = null, brokerIndex = 0;
        let pingTimer = null, reconnectTimer = null, connectTimeout = null;
        let recvBuf = new Uint8Array(0), mqttReady = false, packetIdSeq = 1, bc = null;

        function markSeen(msgId) {
            if (!msgId) return false;
            if (seenIds.has(msgId)) return true;
            seenIds.add(msgId);
            seenQueue.push(msgId);
            if (seenQueue.length > 140) seenIds.delete(seenQueue.shift());
            return false;
        }

        function handleIncomingObj(obj) {
            if (!obj || typeof obj !== 'object') return;
            if (obj.senderId === clientId) return;
            if (markSeen(obj.msgId)) return;
            if (typeof handlers.onMessage === 'function') handlers.onMessage(obj);
        }

        if (typeof BroadcastChannel !== 'undefined') {
            try {
                bc = new BroadcastChannel('mirna_c4_room_' + cleanCode);
                bc.onmessage = (ev) => handleIncomingObj(ev.data);
            } catch (e) { bc = null; }
        }

        function clearTimers() {
            if (pingTimer) { clearInterval(pingTimer); pingTimer = null; }
            if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
            if (connectTimeout) { clearTimeout(connectTimeout); connectTimeout = null; }
        }

        function notifyStatus(status, brokerName = '') {
            if (typeof handlers.onStatus === 'function') handlers.onStatus(status, brokerName);
        }

        function connectBroker() {
            if (closed || typeof WebSocket === 'undefined') return;
            clearTimers();
            mqttReady = false;
            recvBuf = new Uint8Array(0);
            const broker = MQTT_BROKERS[brokerIndex % MQTT_BROKERS.length];
            notifyStatus('connecting', broker.name);

            try {
                ws = new WebSocket(broker.url, ['mqtt']);
                ws.binaryType = 'arraybuffer';
            } catch (err) { scheduleFailover(); return; }

            connectTimeout = setTimeout(() => {
                if (!mqttReady && ws) {
                    try { ws.close(); } catch (e) {}
                    scheduleFailover();
                }
            }, 4800);

            ws.onopen = () => {
                if (closed) return;
                try { ws.send(buildConnectPacket(clientId, 30)); } catch (e) { scheduleFailover(); }
            };

            ws.onmessage = (ev) => {
                if (closed) return;
                const chunk = ev.data instanceof ArrayBuffer ? new Uint8Array(ev.data) : strToUtf8(String(ev.data || ''));
                recvBuf = concatBytes([recvBuf, chunk]);
                let parsed;
                try { parsed = parseMqttPackets(recvBuf); } catch (e) { recvBuf = new Uint8Array(0); return; }
                recvBuf = parsed.remainder;

                for (const pkt of parsed.packets) {
                    if (pkt.type === 'CONNACK' && pkt.returnCode === 0) {
                        if (connectTimeout) { clearTimeout(connectTimeout); connectTimeout = null; }
                        mqttReady = true;
                        try { ws.send(buildSubscribePacket(packetIdSeq++, topic)); } catch (e) {}
                        notifyStatus('online', broker.name);
                        pingTimer = setInterval(() => {
                            if (ws && ws.readyState === 1) {
                                try { ws.send(buildPingReqPacket()); } catch (e) {}
                            }
                        }, 24000);
                    } else if (pkt.type === 'PUBLISH' && pkt.topic === topic) {
                        try { handleIncomingObj(JSON.parse(pkt.payload)); } catch (e) {}
                    }
                }
            };

            ws.onerror = () => {};
            ws.onclose = () => {
                if (closed) return;
                mqttReady = false;
                clearTimers();
                scheduleFailover();
            };
        }

        function scheduleFailover() {
            if (closed) return;
            brokerIndex = (brokerIndex + 1) % MQTT_BROKERS.length;
            notifyStatus('reconnecting', MQTT_BROKERS[brokerIndex].name);
            reconnectTimer = setTimeout(connectBroker, 2200);
        }

        function send(payloadObj, retain = false) {
            if (closed) return;
            const envelope = {
                ...payloadObj,
                senderId: clientId,
                msgId: `${clientId}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
            };
            markSeen(envelope.msgId);
            if (bc) { try { bc.postMessage(envelope); } catch (e) {} }
            if (ws && ws.readyState === 1 && mqttReady) {
                try { ws.send(buildPublishPacket(topic, JSON.stringify(envelope), retain)); } catch (e) {}
            }
        }

        function close() {
            closed = true;
            clearTimers();
            if (ws) {
                try { ws.onclose = null; ws.onerror = null; ws.onmessage = null; ws.close(); } catch (e) {}
                ws = null;
            }
            if (bc) { try { bc.close(); } catch (e) {} bc = null; }
        }

        connectBroker();
        return { send, close, getTopic: () => topic, isMqttReady: () => mqttReady };
    }

    /* ======================================================================
       SECTION D: Shared Singleton AudioContext + Offline SFX + Walkie-Talkie
       ====================================================================== */
    let audioCtx = null;

    function isMuted() {
        return typeof app !== 'undefined' && Boolean(app.isMuted);
    }

    function getAudioCtx() {
        if (typeof window === 'undefined') return null;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        if (!audioCtx) {
            try { audioCtx = new AC(); } catch (e) { return null; }
        }
        if (audioCtx.state === 'suspended') {
            try { audioCtx.resume(); } catch (e) {}
        }
        return audioCtx;
    }

    function playTone(freq, dur, type = 'sine', vol = 0.08, delay = 0) {
        if (isMuted()) return;
        const ctx = getAudioCtx();
        if (!ctx) return;
        try {
            const now = ctx.currentTime + delay;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(vol, now + 0.008);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + dur + 0.02);
        } catch (e) {}
    }

    function playDropClack(rowIdx) {
        const base = 320 + (ROWS - rowIdx) * 38;
        playTone(base, 0.09, 'triangle', 0.085, 0);
        playTone(base * 1.28, 0.06, 'sine', 0.055, 0.085);
    }

    function playEmotePop() {
        playTone(660, 0.08, 'sine', 0.06);
        playTone(880, 0.11, 'triangle', 0.06, 0.05);
    }

    function playWinFanfare() {
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => playTone(f, 0.24, 'triangle', 0.095, i * 0.09));
    }

    function playDrawChime() {
        playTone(440, 0.14, 'sine', 0.07, 0);
        playTone(392, 0.18, 'sine', 0.07, 0.12);
    }

    /* ======================================================================
       SECTION E: Runtime State, Walkie-Talkie Engine & Physics Animation
       ====================================================================== */
    let containerEl = null;
    let canvasEl = null;
    let ctx2d = null;
    let rafId = null;
    let mounted = false;
    let transport = null;
    let botTimer = null;
    let helloTimer = null;
    let photoImageCache = new Map();

    // Walkie-Talkie runtime handles (singleton AudioContext + persistent <audio>)
    let activeRecStream = null;
    let activeRecorder = null;
    let recChunks = [];
    let recStartMs = 0;
    let recTickInterval = null;
    let recSourceNode = null;
    let recAnalyser = null;
    let recShouldSend = true;
    let activeBufferSource = null;
    let persistentVoiceAudio = null;
    let activePlayToken = 0;
    let peerRecClearTimer = null;

    const state = {
        profile: cleanStoredProfile(null),
        screen: 'lobby',        // 'lobby' | 'playing'
        mode: 'online',         // 'online' | 'local' | 'bot'
        roomCode: '',
        joinInput: '',
        myClientId: 'c4_' + Math.random().toString(36).slice(2, 10),
        roomJoinedAt: 0,
        mySlot: 0,              // 0 = Player 1 (disc 1), 1 = Player 2 (disc 2)
        connStatus: 'idle',
        brokerName: '',
        peerConnected: false,
        players: [
            { clientId: '', joinedAt: 0, name: 'بابا', avatar: '👨🏽', photo: '', score: 0 },
            { clientId: '', joinedAt: 0, name: 'ميرنا', avatar: '👧🏽', photo: '', score: 0 }
        ],
        localP2Name: 'بابا',
        localP2Avatar: '👨🏽',
        board: createBoard(),
        starterSlot: 0,         // Alternates on every Rematch so both players start fairly!
        turn: 0,
        moveSeq: 0,
        hoverCol: 3,
        hintCol: -1,
        dropping: null,         // { col, targetRow, playerNum, startMs, durationMs, doneCalled, timerId, finish }
        lastMove: null,         // { row, col }
        winnerSlot: null,       // null | 0 | 1 | 'draw'
        winCells: [],
        floatingEmotes: [],
        logEvents: [],
        copyFeedback: '',
        voice: {
            recording: false,
            recSeconds: 0,
            peerRecording: false,
            peerRecordingName: '',
            autoPlay: true,
            playingId: null,
            needsTapId: null,
            errorMsg: '',
            clips: []
        }
    };

    function getPersistentVoiceAudio() {
        if (typeof Audio === 'undefined') return null;
        if (!persistentVoiceAudio) {
            persistentVoiceAudio = new Audio();
            persistentVoiceAudio.setAttribute('playsinline', '');
            persistentVoiceAudio.preload = 'auto';
        }
        return persistentVoiceAudio;
    }

    function unlockVoiceAudio() {
        try {
            const ctx = getAudioCtx();
            if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
        } catch (e) {}
        try {
            const el = getPersistentVoiceAudio();
            if (el && !state.voice.playingId && !el.src) {
                el.muted = true;
                el.play().catch(() => {}).finally(() => {
                    try { el.pause(); el.muted = false; } catch (e) {}
                });
            }
        } catch (e) {}
    }

    function revokeClipBlobUrl(clip) {
        if (clip && clip.blobUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
            try { URL.revokeObjectURL(clip.blobUrl); } catch (e) {}
            clip.blobUrl = '';
        }
    }

    function stopActivePlayback() {
        activePlayToken++;
        if (activeBufferSource) {
            try { activeBufferSource.onended = null; activeBufferSource.stop(); activeBufferSource.disconnect(); } catch (e) {}
            activeBufferSource = null;
        }
        if (persistentVoiceAudio) {
            try {
                persistentVoiceAudio.onended = null;
                persistentVoiceAudio.onerror = null;
                persistentVoiceAudio.pause();
                persistentVoiceAudio.currentTime = 0;
            } catch (e) {}
        }
        if (state.voice.playingId) {
            state.voice.playingId = null;
            renderVoicePanel();
        }
    }

    function releaseMicHardware() {
        if (recTickInterval) { clearInterval(recTickInterval); recTickInterval = null; }
        if (recSourceNode) { try { recSourceNode.disconnect(); } catch (e) {} recSourceNode = null; }
        if (recAnalyser) { try { recAnalyser.disconnect(); } catch (e) {} recAnalyser = null; }
        if (activeRecStream) {
            try { activeRecStream.getTracks().forEach(t => t.stop()); } catch (e) {}
            activeRecStream = null;
        }
    }

    function stopVoiceEngine(clearClips = false) {
        recShouldSend = false;
        if (activeRecorder && activeRecorder.state !== 'inactive') {
            try { activeRecorder.stop(); } catch (e) {}
        }
        activeRecorder = null;
        recChunks = [];
        releaseMicHardware();
        stopActivePlayback();
        if (peerRecClearTimer) { clearTimeout(peerRecClearTimer); peerRecClearTimer = null; }
        state.voice.recording = false;
        state.voice.recSeconds = 0;
        state.voice.peerRecording = false;
        state.voice.peerRecordingName = '';
        state.voice.errorMsg = '';
        state.voice.needsTapId = null;
        if (clearClips) {
            state.voice.clips.forEach(revokeClipBlobUrl);
            state.voice.clips = [];
        }
    }

    function broadcastVoiceTyping(active) {
        if (state.mode !== 'online' || !transport || !state.peerConnected) return;
        const myName = state.players[state.mySlot]?.name || state.profile.playerName;
        transport.send({ type: 'VOICE_TYPING', room: state.roomCode, active: Boolean(active), fromName: myName }, false);
    }

    function updateVoiceMeterVisuals() {
        if (!state.voice.recording || !containerEl) return;
        const elapsedSec = Math.min(MAX_VOICE_SECONDS, (Date.now() - recStartMs) / 1000);
        state.voice.recSeconds = elapsedSec;
        const timerEl = containerEl.querySelector('#c4-rec-timer');
        if (timerEl) timerEl.textContent = `${formatVoiceTimer(elapsedSec)} / ${formatVoiceTimer(MAX_VOICE_SECONDS)}`;

        const bars = containerEl.querySelectorAll('#c4-voice-bars span');
        if (bars.length > 0) {
            let level = 0.25;
            if (recAnalyser) {
                const buf = new Uint8Array(recAnalyser.fftSize);
                recAnalyser.getByteTimeDomainData(buf);
                let sum = 0;
                for (let i = 0; i < buf.length; i++) {
                    const v = (buf[i] - 128) / 128;
                    sum += v * v;
                }
                level = Math.min(1, Math.sqrt(sum / buf.length) * 4.2);
            }
            bars.forEach((bar, i) => {
                const wave = 0.55 + 0.45 * Math.sin(Date.now() * 0.015 + i * 1.3);
                bar.style.height = Math.min(20, Math.max(4, Math.round(5 + (level * 14 + 3) * wave))) + 'px';
            });
        }
        if (elapsedSec >= MAX_VOICE_SECONDS) stopVoiceRecording(true);
    }

    async function startVoiceRecording() {
        if (state.mode !== 'online' || !state.peerConnected) return;
        if (state.voice.recording) { stopVoiceRecording(true); return; }
        state.voice.errorMsg = '';
        stopActivePlayback();

        if (typeof navigator === 'undefined' || !navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function' || typeof MediaRecorder === 'undefined') {
            state.voice.errorMsg = '🎤 هذا المتصفح لا يدعم التسجيل الصوتي — يمكنكِ استخدام أزرار التشجيع السريعة!';
            renderVoicePanel();
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
            });
            if (!mounted || state.screen !== 'playing' || state.mode !== 'online') {
                stream.getTracks().forEach(t => t.stop());
                return;
            }
            activeRecStream = stream;
            const preferredMime = pickBestAudioMimeType();
            const opts = { audioBitsPerSecond: 24000 };
            if (preferredMime) opts.mimeType = preferredMime;

            let recorder;
            try { recorder = new MediaRecorder(stream, opts); }
            catch (e1) { recorder = preferredMime ? new MediaRecorder(stream, { mimeType: preferredMime }) : new MediaRecorder(stream); }

            activeRecorder = recorder;
            recChunks = [];
            recShouldSend = true;
            recStartMs = Date.now();
            state.voice.recording = true;
            state.voice.recSeconds = 0;

            try {
                const sharedCtx = getAudioCtx();
                if (sharedCtx) {
                    recSourceNode = sharedCtx.createMediaStreamSource(stream);
                    recAnalyser = sharedCtx.createAnalyser();
                    recAnalyser.fftSize = 256;
                    recSourceNode.connect(recAnalyser);
                }
            } catch (e) { recSourceNode = null; recAnalyser = null; }

            recorder.ondataavailable = (ev) => {
                if (ev.data && ev.data.size > 0) recChunks.push(ev.data);
            };

            recorder.onstop = () => {
                const sendNow = recShouldSend;
                const elapsedMs = Date.now() - recStartMs;
                const durationSec = Math.max(0.4, elapsedMs / 1000);
                const actualMime = (recorder.mimeType || preferredMime || 'audio/mp4').split(';')[0].trim() || 'audio/mp4';
                const blob = new Blob(recChunks, { type: actualMime });
                recChunks = [];
                activeRecorder = null;
                releaseMicHardware();
                state.voice.recording = false;
                state.voice.recSeconds = 0;
                broadcastVoiceTyping(false);

                try {
                    const ctx = getAudioCtx();
                    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
                } catch (e) {}

                if (!sendNow) { renderVoicePanel(); return; }
                if (elapsedMs < 420 || blob.size < 240) {
                    state.voice.errorMsg = '🎤 اضغطي وتحدّثي لثانية على الأقل ثم اضغطي إرسال!';
                    renderVoicePanel();
                    return;
                }

                const reader = new FileReader();
                reader.onloadend = () => {
                    const res = String(reader.result || '');
                    const commaIdx = res.indexOf(',');
                    if (commaIdx < 0) {
                        state.voice.errorMsg = '⚠️ تعذر تجهيز الرسالة الصوتية، جربي مرة أخرى.';
                        renderVoicePanel();
                        return;
                    }
                    const base64 = res.slice(commaIdx + 1);
                    if (base64.length > MAX_VOICE_BASE64_LEN) {
                        state.voice.errorMsg = '⚠️ المقطع طويل قليلاً، جرّبي رسالة أقصر (حتى ١٠ ثوانٍ).';
                        renderVoicePanel();
                        return;
                    }
                    sendVoiceClipData({ mime: actualMime, data: base64, durationSec });
                };
                reader.readAsDataURL(blob);
            };

            recorder.start();
            broadcastVoiceTyping(true);
            renderVoicePanel();
            recTickInterval = setInterval(updateVoiceMeterVisuals, 90);
        } catch (err) {
            releaseMicHardware();
            state.voice.recording = false;
            state.voice.errorMsg = '🎤 الرجاء السماح بالمايكروفون من المتصفح لتتمكّني من التحدث مع الطرف الآخر!';
            renderVoicePanel();
        }
    }

    function stopVoiceRecording(shouldSend = true) {
        recShouldSend = Boolean(shouldSend);
        if (activeRecorder && activeRecorder.state !== 'inactive') {
            try { activeRecorder.stop(); } catch (e) {
                releaseMicHardware();
                state.voice.recording = false;
                broadcastVoiceTyping(false);
                renderVoicePanel();
            }
        } else {
            releaseMicHardware();
            state.voice.recording = false;
            broadcastVoiceTyping(false);
            renderVoicePanel();
        }
    }

    function sendVoiceClipData(raw) {
        if (state.mode !== 'online' || !transport) return false;
        const myName = state.players[state.mySlot]?.name || state.profile.playerName;
        const clean = validateVoicePayload({
            clipId: 'vc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
            mime: raw && raw.mime,
            data: raw && raw.data,
            durationSec: raw && raw.durationSec,
            fromName: (raw && raw.fromName) || myName,
            fromSlot: state.mySlot
        });
        if (!clean) return false;
        transport.send({ type: 'VOICE_CLIP', room: state.roomCode, ...clean }, false);
        pushVoiceClipToSession({ ...clean, isMine: true });
        addLogEvent(`🎙️ أرسلتَ رسالة صوتية (${toArabicDigits(Math.max(1, Math.round(clean.durationSec)))}ث)`);
        renderVoicePanel();
        return true;
    }

    function pushVoiceClipToSession(clip) {
        const bytes = base64ToUint8Array(clip.data);
        let blobUrl = '';
        if (bytes.length > 0 && typeof Blob !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
            try { blobUrl = URL.createObjectURL(new Blob([bytes], { type: clip.mime })); } catch (e) { blobUrl = ''; }
        }
        const entry = { ...clip, bytes, blobUrl, dataUrl: `data:${clip.mime};base64,${clip.data}` };
        state.voice.clips.unshift(entry);
        while (state.voice.clips.length > 3) revokeClipBlobUrl(state.voice.clips.pop());
        return entry;
    }

    function handleIncomingVoiceClip(msg) {
        const clean = validateVoicePayload(msg);
        if (!clean) return;
        state.voice.peerRecording = false;
        state.voice.peerRecordingName = '';
        if (peerRecClearTimer) { clearTimeout(peerRecClearTimer); peerRecClearTimer = null; }
        const entry = pushVoiceClipToSession({ ...clean, isMine: false });
        spawnFloatingEmote('🎙️', `رسالة صوتية (${toArabicDigits(Math.max(1, Math.round(entry.durationSec)))}ث) 🔊`, entry.fromName);
        addLogEvent(`🎙️ وصلت رسالة صوتية من ${entry.fromName}!`);
        renderVoicePanel();
        if (state.voice.autoPlay && !isMuted() && !state.voice.recording) {
            playVoiceClip(entry.clipId, true);
        }
    }

    function playClipWithPersistentHtmlAudio(clip, token, isAuto) {
        const audio = getPersistentVoiceAudio();
        if (!audio) {
            state.voice.playingId = null;
            if (isAuto) state.voice.needsTapId = clip.clipId;
            renderVoicePanel();
            return;
        }
        try {
            audio.onended = null;
            audio.onerror = null;
            audio.pause();
            audio.muted = false;
            audio.volume = 1.0;
            audio.src = clip.blobUrl || clip.dataUrl;
            audio.load();
            audio.onended = () => { if (token !== activePlayToken) return; state.voice.playingId = null; renderVoicePanel(); };
            audio.onerror = () => { if (token !== activePlayToken) return; state.voice.playingId = null; state.voice.needsTapId = clip.clipId; renderVoicePanel(); };
            const p = audio.play();
            if (p && typeof p.catch === 'function') {
                p.catch(() => {
                    if (token !== activePlayToken) return;
                    state.voice.playingId = null;
                    if (isAuto) state.voice.needsTapId = clip.clipId;
                    renderVoicePanel();
                });
            }
        } catch (e) {
            if (token !== activePlayToken) return;
            state.voice.playingId = null;
            if (isAuto) state.voice.needsTapId = clip.clipId;
            renderVoicePanel();
        }
    }

    function playVoiceClip(clipId, isAuto = false) {
        const clip = state.voice.clips.find(c => c.clipId === clipId);
        if (!clip) return;
        stopActivePlayback();
        const token = activePlayToken;
        state.voice.needsTapId = null;
        state.voice.playingId = clip.clipId;
        renderVoicePanel();

        const ctx = getAudioCtx();
        if (ctx && clip.bytes && clip.bytes.length > 0 && typeof ctx.decodeAudioData === 'function') {
            const tryDecode = () => {
                if (token !== activePlayToken) return;
                const copyBuf = clip.bytes.buffer.slice(clip.bytes.byteOffset, clip.bytes.byteOffset + clip.bytes.byteLength);
                ctx.decodeAudioData(copyBuf).then((decoded) => {
                    if (token !== activePlayToken) return;
                    if (ctx.state !== 'running') { playClipWithPersistentHtmlAudio(clip, token, isAuto); return; }
                    const src = ctx.createBufferSource();
                    src.buffer = decoded;
                    const gain = ctx.createGain();
                    gain.gain.value = 1.55;
                    if (typeof ctx.createDynamicsCompressor === 'function') {
                        const comp = ctx.createDynamicsCompressor();
                        src.connect(gain); gain.connect(comp); comp.connect(ctx.destination);
                    } else {
                        src.connect(gain); gain.connect(ctx.destination);
                    }
                    activeBufferSource = src;
                    src.onended = () => {
                        if (activeBufferSource === src) activeBufferSource = null;
                        if (token !== activePlayToken) return;
                        state.voice.playingId = null;
                        renderVoicePanel();
                    };
                    src.start(0);
                }).catch(() => {
                    if (token !== activePlayToken) return;
                    playClipWithPersistentHtmlAudio(clip, token, isAuto);
                });
            };
            if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
                ctx.resume().then(tryDecode).catch(() => { if (token === activePlayToken) playClipWithPersistentHtmlAudio(clip, token, isAuto); });
            } else {
                tryDecode();
            }
            return;
        }
        playClipWithPersistentHtmlAudio(clip, token, isAuto);
    }

    /* ── Profile, Photos & Helpers ── */
    function loadProfile() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            state.profile = cleanStoredProfile(raw ? JSON.parse(raw) : null);
        } catch (e) {
            state.profile = cleanStoredProfile(null);
        }
        if (!localStorage.getItem(STORAGE_KEY) && typeof app !== 'undefined' && app.state && app.state.userName) {
            state.profile.playerName = app.state.userName;
        }
    }

    function saveProfile() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.profile)); } catch (e) {}
    }

    function getTheme() {
        return BOARD_THEMES.find(t => t.id === state.profile.themeId) || BOARD_THEMES[0];
    }

    function prefersReducedMotion() {
        return typeof window !== 'undefined' &&
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function cropPhotoFileToDataUrl(file, cb) {
        if (!file || typeof FileReader === 'undefined' || typeof document === 'undefined') return;
        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                const size = 96;
                const c = document.createElement('canvas');
                c.width = size; c.height = size;
                const cx = c.getContext('2d');
                const minSide = Math.min(img.width, img.height);
                cx.drawImage(img, (img.width - minSide) / 2, (img.height - minSide) / 2, minSide, minSide, 0, 0, size, size);
                cb(c.toDataURL('image/jpeg', 0.78));
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    }

    function getInviteUrl() {
        if (typeof window === 'undefined') return '';
        return `${window.location.origin}${window.location.pathname}?game=connect4&room=${encodeURIComponent(state.roomCode)}`;
    }

    function addLogEvent(text) {
        state.logEvents.unshift(text);
        if (state.logEvents.length > 5) state.logEvents.pop();
        renderMatchSidebarStatus();
    }

    function spawnFloatingEmote(icon, text, fromName) {
        const id = 'em_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
        state.floatingEmotes.push({ id, icon, text, fromName });
        playEmotePop();
        renderFloatingEmotes();
        setTimeout(() => {
            state.floatingEmotes = state.floatingEmotes.filter(e => e.id !== id);
            renderFloatingEmotes();
        }, 2800);
    }

    /* ── Room & Match Control (Smart Dual-Entry 2-Player Auto-Match) ── */
    function closeTransport(notifyLeave = false) {
        if (helloTimer) { clearInterval(helloTimer); helloTimer = null; }
        stopVoiceEngine(true);
        if (transport) {
            if (notifyLeave && state.mode === 'online' && state.roomCode) {
                try {
                    const myName = state.players[state.mySlot]?.name || state.profile.playerName;
                    transport.send({ type: 'LEAVE', room: state.roomCode, clientId: state.myClientId, name: myName });
                } catch (e) {}
            }
            transport.close();
            transport = null;
        }
        if (botTimer) { clearTimeout(botTimer); botTimer = null; }
        if (state.dropping && state.dropping.timerId) clearTimeout(state.dropping.timerId);
        state.dropping = null;
    }

    function resetRoundBoard(starterSlot = 0) {
        if (state.dropping && state.dropping.timerId) clearTimeout(state.dropping.timerId);
        if (botTimer) { clearTimeout(botTimer); botTimer = null; }
        stopActivePlayback();
        state.voice.needsTapId = null;
        state.voice.peerRecording = false;
        state.voice.peerRecordingName = '';
        state.voice.errorMsg = '';
        unlockVoiceAudio();

        state.board = createBoard();
        state.starterSlot = starterSlot === 1 ? 1 : 0;
        state.turn = state.starterSlot;
        state.moveSeq = 0;
        state.hintCol = -1;
        state.dropping = null;
        state.lastMove = null;
        state.winnerSlot = null;
        state.winCells = [];
        state.logEvents = [];
    }

    function startLocalOrBotMatch(mode) {
        closeTransport(true);
        state.mode = mode;
        state.mySlot = 0;
        state.peerConnected = true;
        state.roomCode = '';

        state.players = [
            { clientId: '', joinedAt: 0, name: state.profile.playerName || 'ميرنا', avatar: state.profile.avatar || '👧🏽', photo: state.profile.photoDataUrl || '', score: 0 },
            mode === 'bot'
                ? { clientId: '', joinedAt: 0, name: 'الروبوت الذكي', avatar: '🤖', photo: '', score: 0 }
                : { clientId: '', joinedAt: 0, name: state.localP2Name || 'بابا', avatar: state.localP2Avatar || '👨🏽', photo: '', score: 0 }
        ];

        resetRoundBoard(0);
        state.screen = 'playing';
        addLogEvent(`🔴 بدأت الجولة! دور ${state.players[0].name}`);
        renderFull();
    }

    function getMyBroadcastProfile() {
        return {
            clientId: state.myClientId,
            joinedAt: state.roomJoinedAt,
            name: state.profile.playerName || 'ميرنا',
            avatar: state.profile.avatar || '👧🏽',
            photo: state.profile.sharePhotoInRoom ? (state.profile.photoDataUrl || '') : ''
        };
    }

    function sendHelloPacket(isAck = false) {
        if (!transport || state.mode !== 'online') return;
        transport.send({
            type: isAck ? 'HELLO_ACK' : 'HELLO',
            room: state.roomCode,
            peer: getMyBroadcastProfile()
        });
    }

    /**
     * Unified Smart Online Room entry supporting BOTH methods seamlessly:
     * 1) Shared Room Code: openOnlineRoom('2026') or openOnlineRoom(false, '2026')
     *    — Both players type the exact same code and auto-connect immediately!
     * 2) Instant Random Room + WhatsApp Invite: openOnlineRoom(true) or openOnlineRoom('')
     */
    function openOnlineRoom(codeOrIsHost, maybeCode) {
        closeTransport(true);
        let code = '';
        let explicitRandom = false;
        if (typeof codeOrIsHost === 'boolean') {
            if (codeOrIsHost) {
                code = normalizeRoomCode(maybeCode) || generateRoomCode();
                explicitRandom = !normalizeRoomCode(maybeCode);
            } else {
                code = normalizeRoomCode(maybeCode);
            }
        } else if (codeOrIsHost === undefined || codeOrIsHost === null || String(codeOrIsHost).trim() === '') {
            code = generateRoomCode();
            explicitRandom = true;
        } else {
            code = normalizeRoomCode(codeOrIsHost);
        }

        if (!code || code.length < 3) {
            state.copyFeedback = 'أدخلا رقم الغرفة أولاً (٣ إلى ٦ أرقام، مثلاً 2026)';
            renderFull();
            return;
        }

        state.mode = 'online';
        state.roomCode = code;
        state.joinInput = code;
        state.profile.lastRoomCode = code;
        saveProfile();
        state.roomJoinedAt = Date.now();
        state.mySlot = 0;
        state.peerConnected = false;
        state.connStatus = 'connecting';
        state.copyFeedback = '';

        const myLocalPhoto = state.profile.photoDataUrl || '';
        state.players = [
            { clientId: state.myClientId, joinedAt: state.roomJoinedAt, name: state.profile.playerName || 'بابا', avatar: state.profile.avatar || '👨🏽', photo: myLocalPhoto, score: 0 },
            { clientId: '', joinedAt: 0, name: 'بانتظار اللاعب الثاني...', avatar: '👧🏽', photo: '', score: 0 }
        ];

        resetRoundBoard(0);
        state.screen = 'playing';
        addLogEvent(explicitRandom
            ? `🌐 تم إنشاء الغرفة ${toArabicDigits(code)} — شارك الرابط أو الرقم مع الطرف الثاني!`
            : `🌐 دخلتَ الغرفة ${toArabicDigits(code)} — بانتظار دخول الطرف الثاني بنفس الرقم...`);

        transport = createRoomTransport(code, state.myClientId, {
            onStatus(status, brokerName) {
                state.connStatus = status;
                state.brokerName = brokerName;
                if (status === 'online') sendHelloPacket(false);
                renderMatchSidebarStatus();
            },
            onMessage(msg) { handleRemoteMessage(msg); }
        });

        setTimeout(() => { if (transport) sendHelloPacket(false); }, 150);
        helloTimer = setInterval(() => {
            if (!transport || state.mode !== 'online') {
                if (helloTimer) { clearInterval(helloTimer); helloTimer = null; }
                return;
            }
            if (!state.peerConnected) sendHelloPacket(false);
        }, 1600);

        renderFull();
    }

    function buildSyncSnapshot() {
        return {
            players: state.players.map((p, idx) => ({
                clientId: p.clientId,
                joinedAt: p.joinedAt,
                name: p.name,
                avatar: p.avatar,
                photo: (idx === state.mySlot)
                    ? (state.profile.sharePhotoInRoom ? p.photo : '')
                    : (p.photo || ''),
                score: p.score
            })),
            board: state.board,
            starterSlot: state.starterSlot,
            turn: state.turn,
            moveSeq: state.moveSeq,
            lastMove: state.lastMove,
            winnerSlot: state.winnerSlot,
            winCells: state.winCells
        };
    }

    function applyMergedRoster(roster) {
        const byId = new Map(state.players.filter(p => p.clientId).map(p => [p.clientId, p]));
        const myLocalPhoto = state.profile.photoDataUrl || '';
        const list = roster.map((r) => {
            const prev = byId.get(r.clientId);
            const isMe = r.clientId === state.myClientId;
            return {
                clientId: r.clientId,
                joinedAt: r.joinedAt,
                name: r.name,
                avatar: r.avatar,
                photo: isMe ? myLocalPhoto : (r.photo || (prev ? prev.photo : '')),
                score: prev ? prev.score : 0
            };
        });
        while (list.length < 2) {
            list.push({ clientId: '', joinedAt: 0, name: 'بانتظار اللاعب الثاني...', avatar: '👧🏽', photo: '', score: 0 });
        }
        state.players = list.slice(0, 2);
        const myIdx = state.players.findIndex(p => p.clientId === state.myClientId);
        state.mySlot = myIdx >= 0 ? myIdx : 0;
        state.peerConnected = Boolean(state.players[0].clientId && state.players[1].clientId);
    }

    function handleRoomFullNotice() {
        closeTransport(false);
        state.screen = 'lobby';
        state.copyFeedback = '⚠️ هذه الغرفة مكتملة حالياً (لاعبان بالفعل) — جرّبا رقم غرفة آخر!';
        renderFull();
    }

    function applyRemoteSnapshot(snap) {
        if (!snap || !Array.isArray(snap.players) || snap.players.length < 2) return false;
        const activeIds = snap.players.map(p => p.clientId).filter(Boolean);
        if (activeIds.length >= 2 && !activeIds.includes(state.myClientId)) {
            handleRoomFullNotice();
            return false;
        }
        const myIdx = snap.players.findIndex(p => p.clientId === state.myClientId);
        if (myIdx < 0) {
            sendHelloPacket(false);
            return false;
        }
        const myLocalPhoto = state.profile.photoDataUrl || '';
        state.mySlot = myIdx;
        for (let i = 0; i < 2; i++) {
            state.players[i].clientId = snap.players[i].clientId || state.players[i].clientId;
            state.players[i].joinedAt = snap.players[i].joinedAt || state.players[i].joinedAt;
            state.players[i].name = snap.players[i].name || state.players[i].name;
            state.players[i].avatar = snap.players[i].avatar || state.players[i].avatar;
            state.players[i].photo = (i === myIdx) ? myLocalPhoto : (snap.players[i].photo || '');
            state.players[i].score = Math.max(0, parseInt(snap.players[i].score, 10) || 0);
        }
        state.peerConnected = Boolean(state.players[0].clientId && state.players[1].clientId);
        if (Array.isArray(snap.board) && snap.board.length === ROWS) state.board = cloneBoard(snap.board);
        state.starterSlot = snap.starterSlot === 1 ? 1 : 0;
        state.turn = snap.turn === 1 ? 1 : 0;
        state.moveSeq = snap.moveSeq || 0;
        state.lastMove = snap.lastMove || null;
        state.winnerSlot = snap.winnerSlot !== undefined ? snap.winnerSlot : null;
        state.winCells = Array.isArray(snap.winCells) ? snap.winCells : [];
        drawBoard(Date.now());
        return true;
    }

    function handleRemoteMessage(msg) {
        if (!msg || msg.room !== state.roomCode) return;

        if (msg.type === 'HELLO' || msg.type === 'HELLO_ACK') {
            const peer = msg.peer;
            if (!peer || !peer.clientId || peer.clientId === state.myClientId) return;

            const currentRoster = state.players
                .filter(p => Boolean(p.clientId))
                .map(p => ({ clientId: p.clientId, joinedAt: p.joinedAt, name: p.name, avatar: p.avatar, photo: p.photo }));
            const merged = mergeRoomRoster(currentRoster, peer, MAX_PLAYERS);
            if (merged.full) {
                if (state.mySlot === 0) {
                    transport.send({ type: 'ROOM_FULL', room: state.roomCode, targetClientId: peer.clientId });
                }
                return;
            }
            const wasConnected = state.peerConnected;
            applyMergedRoster(merged.roster);

            if (!wasConnected && state.peerConnected) {
                const other = state.players[state.mySlot === 0 ? 1 : 0];
                spawnFloatingEmote('🎉', `انضم ${other.name} إلى الغرفة!`, other.name);
                addLogEvent(`🎉 ${other.name} جاهز للتحدّي الآن!`);
            }
            if (msg.type === 'HELLO') sendHelloPacket(true);
            if (state.mySlot === 0 && state.peerConnected && (merged.isNew || !wasConnected || msg.type === 'HELLO')) {
                transport.send({ type: 'SYNC_STATE', room: state.roomCode, snapshot: buildSyncSnapshot() });
            }
            renderMatchSidebarStatus();
            drawBoard(Date.now());
        } else if (msg.type === 'SYNC_STATE') {
            if (!state.dropping && msg.snapshot && msg.snapshot.moveSeq >= state.moveSeq) {
                const applied = applyRemoteSnapshot(msg.snapshot);
                if (applied) {
                    if (state.moveSeq === 0) {
                        addLogEvent(`🟢 متصلان! دور ${state.players[state.turn].name}`);
                    }
                    renderMatchSidebarStatus();
                }
            }
        } else if (msg.type === 'ROOM_FULL') {
            if (msg.targetClientId === state.myClientId) {
                handleRoomFullNotice();
            }
        } else if (msg.type === 'LEAVE') {
            if (msg.name) addLogEvent(`👋 غادر ${msg.name} الغرفة.`);
        } else if (msg.type === 'DROP') {
            if (msg.seq <= state.moveSeq) return;
            state.peerConnected = true;
            executeColumnDrop(msg.col, msg.slot, msg.seq, true);
        } else if (msg.type === 'EMOTE') {
            spawnFloatingEmote(msg.icon || '❤️', msg.text || '', msg.fromName || '');
        } else if (msg.type === 'VOICE_TYPING') {
            state.voice.peerRecording = Boolean(msg.active);
            state.voice.peerRecordingName = String(msg.fromName || '').slice(0, 18);
            if (peerRecClearTimer) { clearTimeout(peerRecClearTimer); peerRecClearTimer = null; }
            if (state.voice.peerRecording) {
                peerRecClearTimer = setTimeout(() => {
                    state.voice.peerRecording = false;
                    state.voice.peerRecordingName = '';
                    renderVoicePanel();
                }, (MAX_VOICE_SECONDS + 3) * 1000);
            }
            renderVoicePanel();
        } else if (msg.type === 'VOICE_CLIP') {
            state.peerConnected = true;
            handleIncomingVoiceClip(msg);
        } else if (msg.type === 'REMATCH') {
            const nextStarter = msg.starterSlot === 1 ? 1 : 0;
            resetRoundBoard(nextStarter);
            addLogEvent(`🔁 جولة جديدة! يبدأ ${state.players[nextStarter].name}`);
            spawnFloatingEmote('🔥', 'جولة جديدة حماسية!', '');
            renderMatchSidebarStatus();
            drawBoard(Date.now());
        }
    }

    /* ── Dropping Mechanics (Wall-Clock Gravity + Double-Bounce Animation) ── */
    function canCurrentPlayerMove() {
        if (state.screen !== 'playing') return false;
        if (state.winnerSlot !== null || state.dropping) return false;
        if (state.mode === 'online') return state.peerConnected && state.turn === state.mySlot;
        if (state.mode === 'bot') return state.turn === 0;
        return true;
    }

    function triggerColumnDrop(col) {
        if (!canCurrentPlayerMove()) return false;
        const c = Math.floor(Number(col));
        if (getLowestEmptyRow(state.board, c) < 0) return false;

        const slot = state.turn;
        const nextSeq = state.moveSeq + 1;
        state.hoverCol = c;

        if (state.mode === 'online' && transport) {
            transport.send({ type: 'DROP', room: state.roomCode, seq: nextSeq, slot, col: c });
        }
        executeColumnDrop(c, slot, nextSeq, false);
        return true;
    }

    function executeColumnDrop(col, slot, seq, isRemote) {
        const targetRow = getLowestEmptyRow(state.board, col);
        if (targetRow < 0) return;

        state.moveSeq = seq;
        state.hintCol = -1;
        const playerNum = slot + 1; // 1 or 2
        const durationMs = prefersReducedMotion() ? 90 : Math.round(250 + targetRow * 46);

        const anim = {
            col,
            targetRow,
            playerNum,
            slot,
            startMs: Date.now(),
            durationMs,
            doneCalled: false,
            timerId: null,
            finish() {
                if (this.doneCalled) return;
                this.doneCalled = true;
                if (this.timerId) { clearTimeout(this.timerId); this.timerId = null; }
                if (state.dropping === this) state.dropping = null;
                finalizeDiscLanding(col, targetRow, slot, playerNum);
            }
        };
        anim.timerId = setTimeout(() => anim.finish(), durationMs + 45);
        state.dropping = anim;
        renderMatchSidebarStatus();
    }

    function finalizeDiscLanding(col, row, slot, playerNum) {
        const res = applyDrop(state.board, col, playerNum);
        if (!res) return;
        state.board = res.board;
        state.lastMove = { row: res.row, col: res.col };
        playDropClack(res.row);

        if (res.winner) {
            state.winnerSlot = slot;
            state.winCells = res.winCells;
            state.players[slot].score++;
            state.profile.gamesPlayed++;
            const isMyWin = (state.mode === 'online' && slot === state.mySlot) || (state.mode !== 'online' && slot === 0);
            if (isMyWin) state.profile.wins++;
            saveProfile();
            playWinFanfare();
            if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
                try { app.addReward(isMyWin ? 3 : 1, isMyWin ? 35 : 15); } catch (e) {}
            }
            if (typeof Utils !== 'undefined' && typeof Utils.triggerConfetti === 'function') {
                try { Utils.triggerConfetti(); } catch (e) {}
            }
            addLogEvent(`🏆 فاز ${state.players[slot].name} بـ ٤ كرات متتالية!`);
        } else if (res.isDraw) {
            state.winnerSlot = 'draw';
            state.winCells = [];
            state.profile.gamesPlayed++;
            saveProfile();
            playDrawChime();
            addLogEvent('🤝 تعادل رائع! اللوحة امتلأت بالكامل!');
        } else {
            state.turn = slot === 0 ? 1 : 0;
            addLogEvent(`🎯 ${state.players[slot].name} أسقط كرة في العمود ${toArabicDigits(col + 1)}`);
        }

        if (state.mode === 'online' && state.mySlot === 0 && transport) {
            transport.send({ type: 'SYNC_STATE', room: state.roomCode, snapshot: buildSyncSnapshot() });
        }

        renderMatchSidebarStatus();
        drawBoard(Date.now());

        // Trigger smart bot move cleanly
        if (state.mode === 'bot' && state.turn === 1 && state.winnerSlot === null) {
            botTimer = setTimeout(() => {
                if (mounted && state.screen === 'playing' && state.mode === 'bot' && state.turn === 1 && !state.dropping && state.winnerSlot === null) {
                    const botCol = chooseBotMove(state.board, 2, state.profile.botLevel);
                    if (botCol >= 0) executeColumnDrop(botCol, 1, state.moveSeq + 1, false);
                }
            }, 520);
        }
    }

    function requestRematch() {
        const nextStarter = state.starterSlot === 0 ? 1 : 0;
        resetRoundBoard(nextStarter);
        addLogEvent(`🔁 جولة جديدة! يبدأ ${state.players[nextStarter].name}`);
        if (state.mode === 'online' && transport) {
            transport.send({ type: 'REMATCH', room: state.roomCode, starterSlot: nextStarter });
        }
        renderMatchSidebarStatus();
        drawBoard(Date.now());
        if (state.mode === 'bot' && state.turn === 1) {
            botTimer = setTimeout(() => {
                if (mounted && state.screen === 'playing' && state.mode === 'bot' && state.turn === 1 && !state.dropping) {
                    const botCol = chooseBotMove(state.board, 2, state.profile.botLevel);
                    if (botCol >= 0) executeColumnDrop(botCol, 1, state.moveSeq + 1, false);
                }
            }, 550);
        }
    }

    function sendEmote(emoteId) {
        const em = QUICK_EMOTES.find(e => e.id === emoteId);
        if (!em) return;
        const senderName = state.mode === 'online' ? state.players[state.mySlot].name : state.players[state.turn].name;
        spawnFloatingEmote(em.icon, em.text, senderName);
        if (state.mode === 'online' && transport) {
            transport.send({ type: 'EMOTE', room: state.roomCode, icon: em.icon, text: em.text, fromName: senderName });
        }
    }

    function triggerSoloHint() {
        if (state.mode !== 'bot' || !canCurrentPlayerMove()) return;
        const bestCol = chooseBotMove(state.board, 1, 'champion');
        if (bestCol >= 0) {
            state.hintCol = bestCol;
            state.hoverCol = bestCol;
            spawnFloatingEmote('💡', `جرّبي العمود ${toArabicDigits(bestCol + 1)}!`, 'تلميح ذكي');
            drawBoard(Date.now());
        }
    }

    /* ======================================================================
       SECTION F: High-DPI 60fps Gravity-Bounce Cabinet Renderer
       ====================================================================== */
    function cellCenter(r, c) {
        return {
            x: PAD_X + c * CELL + CELL / 2,
            y: RAIL_H + r * CELL + CELL / 2
        };
    }

    /**
     * Realistic drop-with-double-bounce ease curve (t in 0..1 -> yFactor in 0..1)
     */
    function bounceEase(t) {
        if (t < 0.72) {
            const p = t / 0.72;
            return p * p; // Gravity acceleration down!
        } else if (t < 0.88) {
            const p = (t - 0.72) / 0.16;
            return 1 - Math.sin(p * Math.PI) * 0.11; // First crisp bounce
        } else {
            const p = (t - 0.88) / 0.12;
            return 1 - Math.sin(p * Math.PI) * 0.035; // Second gentle settle
        }
    }

    function drawDisc(ctx, x, y, radius, main, hi, dark, isWinning = false, pulse = 0) {
        ctx.save();
        // Outer rim
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();

        // Main jewel gradient body
        const grad = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.32, radius * 0.12, x, y, radius);
        grad.addColorStop(0, hi);
        grad.addColorStop(0.55, main);
        grad.addColorStop(1, dark);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, radius - 2, 0, Math.PI * 2);
        ctx.fill();

        // Tactile inner recessed ring (classic Connect 4 disc groove!)
        ctx.strokeStyle = 'rgba(255,255,255,0.42)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(x, y, radius * 0.68, 0, Math.PI * 2);
        ctx.stroke();

        // Specular crescent shine
        ctx.fillStyle = 'rgba(255,255,255,0.34)';
        ctx.beginPath();
        ctx.ellipse(x - radius * 0.24, y - radius * 0.3, radius * 0.32, radius * 0.16, -0.5, 0, Math.PI * 2);
        ctx.fill();

        if (isWinning) {
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 3.5 + pulse * 2;
            ctx.shadowColor = '#fde047';
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.arc(x, y, radius + 1.5, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();
    }

    function drawBoard(nowMs) {
        if (!ctx2d || !canvasEl) return;
        const ctx = ctx2d;
        const theme = getTheme();
        const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.009);
        const discR = CELL * 0.41;

        ctx.clearRect(0, 0, BOARD_W, BOARD_H);

        // 1. Top Hover Rail Backdrop
        ctx.fillStyle = theme.railBg;
        ctx.fillRect(0, 0, BOARD_W, RAIL_H);

        // Subtle column dividers & active floating disc or waiting cue on top rail
        const activeCanDrop = canCurrentPlayerMove();
        if (activeCanDrop && state.hoverCol >= 0 && state.hoverCol < COLS) {
            const hx = PAD_X + state.hoverCol * CELL;
            ctx.fillStyle = 'rgba(37, 99, 235, 0.08)';
            ctx.fillRect(hx, 0, CELL, RAIL_H);

            const targetR = getLowestEmptyRow(state.board, state.hoverCol);
            if (targetR >= 0) {
                const isP1 = state.turn === 0;
                const hoverY = 38 + Math.sin(nowMs * 0.007) * 3.5;
                drawDisc(ctx, hx + CELL / 2, hoverY, discR * 0.88,
                    isP1 ? theme.p1Main : theme.p2Main,
                    isP1 ? theme.p1Hi : theme.p2Hi,
                    isP1 ? theme.p1Dark : theme.p2Dark);
            }
        } else if (!state.dropping && state.winnerSlot === null) {
            const waitingPeer = state.mode === 'online' && !state.peerConnected;
            const waitP = state.players[state.turn];
            const waitCol = state.turn === 0 ? theme.p1Main : theme.p2Main;
            const label = waitingPeer
                ? '⏳ شارك كود الغرفة لينضم الطرف الثاني...'
                : `⏳ بانتظار كرة ${waitP ? waitP.name : ''}...`;
            ctx.save();
            ctx.fillStyle = theme.id === 'neon' ? 'rgba(99, 102, 241, 0.24)' : 'rgba(255, 255, 255, 0.9)';
            ctx.strokeStyle = waitCol;
            ctx.lineWidth = 2;
            const pw = 310, ph = 36, px = (BOARD_W - pw) / 2, py = (RAIL_H - ph) / 2;
            ctx.beginPath();
            ctx.roundRect(px, py, pw, ph, 18);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = theme.id === 'neon' ? '#f8fafc' : '#0f2554';
            ctx.font = '800 15px Cairo, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, BOARD_W / 2, RAIL_H / 2 + 1);
            ctx.restore();
        }

        // Hint spotlight column arrow (Solo Bot mode)
        if (state.hintCol >= 0 && activeCanDrop) {
            const hcx = PAD_X + state.hintCol * CELL + CELL / 2;
            ctx.save();
            ctx.fillStyle = '#10b981';
            ctx.font = '900 18px Cairo, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('💡', hcx, 20);
            ctx.restore();
        }

        // 2. Back Board Layer + Discs (so falling discs glide BEHIND the front cabinet cutouts!)
        ctx.fillStyle = theme.slotBg;
        ctx.fillRect(0, RAIL_H, BOARD_W, BOARD_H - RAIL_H);

        // Ghost Landing Target Ring in active hovered column!
        if (activeCanDrop && state.hoverCol >= 0 && state.hoverCol < COLS) {
            const gr = getLowestEmptyRow(state.board, state.hoverCol);
            if (gr >= 0) {
                const gp = cellCenter(gr, state.hoverCol);
                ctx.save();
                ctx.strokeStyle = state.turn === 0 ? theme.p1Main : theme.p2Main;
                ctx.globalAlpha = 0.45 + 0.3 * pulse;
                ctx.lineWidth = 3.5;
                ctx.setLineDash([6, 5]);
                ctx.beginPath();
                ctx.arc(gp.x, gp.y, discR * 0.86, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
            }
        }

        // Draw settled discs
        const winSet = new Set(state.winCells.map(([r, c]) => `${r},${c}`));
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const val = state.board[r][c];
                if (val === 0) continue;
                const pt = cellCenter(r, c);
                const isP1 = val === 1;
                drawDisc(ctx, pt.x, pt.y, discR,
                    isP1 ? theme.p1Main : theme.p2Main,
                    isP1 ? theme.p1Hi : theme.p2Hi,
                    isP1 ? theme.p1Dark : theme.p2Dark,
                    winSet.has(`${r},${c}`),
                    pulse);
            }
        }

        // Draw currently falling disc with real gravity + double-bounce physics!
        if (state.dropping) {
            const d = state.dropping;
            const progress = Math.min(1, Math.max(0, (Date.now() - d.startMs) / d.durationMs));
            const startY = 38;
            const endPt = cellCenter(d.targetRow, d.col);
            const curY = startY + (endPt.y - startY) * bounceEase(progress);
            const isP1 = d.playerNum === 1;
            drawDisc(ctx, endPt.x, curY, discR,
                isP1 ? theme.p1Main : theme.p2Main,
                isP1 ? theme.p1Hi : theme.p2Hi,
                isP1 ? theme.p1Dark : theme.p2Dark);
            if (progress >= 1) d.finish();
        }

        // 3. Front Royal Cabinet Mask with Even-Odd Circular Cutouts (Authentic 3D Connect-4 Frame!)
        ctx.save();
        const cabGrad = ctx.createLinearGradient(0, RAIL_H, 0, BOARD_H);
        cabGrad.addColorStop(0, theme.cabTop);
        cabGrad.addColorStop(1, theme.cabBot);
        ctx.fillStyle = cabGrad;
        ctx.beginPath();
        // Outer rounded cabinet rectangle
        ctx.rect(0, RAIL_H, BOARD_W, BOARD_H - RAIL_H);
        // Punch 42 crisp circular windows (using evenodd winding rule!)
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const pt = cellCenter(r, c);
                ctx.moveTo(pt.x + discR + 1, pt.y);
                ctx.arc(pt.x, pt.y, discR + 1, 0, Math.PI * 2, true);
            }
        }
        ctx.fill('evenodd');

        // Tactile inner shadow rings around all 42 holes
        ctx.strokeStyle = theme.slotRim;
        ctx.lineWidth = 2.6;
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const pt = cellCenter(r, c);
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, discR + 1, 0, Math.PI * 2);
                ctx.stroke();
            }
        }

        // Last dropped disc subtle sparkle dot
        if (state.lastMove && state.winnerSlot === null) {
            const lp = cellCenter(state.lastMove.row, state.lastMove.col);
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(lp.x, lp.y, 4.5, 0, Math.PI * 2);
            ctx.fill();
        }

        // 4. Radiant Victory Beam connecting all winning discs!
        if (state.winCells.length >= 4) {
            const first = cellCenter(state.winCells[0][0], state.winCells[0][1]);
            const last = cellCenter(state.winCells[state.winCells.length - 1][0], state.winCells[state.winCells.length - 1][1]);
            ctx.save();
            ctx.strokeStyle = 'rgba(254, 240, 138, 0.92)';
            ctx.lineWidth = 7 + pulse * 3;
            ctx.lineCap = 'round';
            ctx.shadowColor = '#facc15';
            ctx.shadowBlur = 22;
            ctx.beginPath();
            ctx.moveTo(first.x, first.y);
            ctx.lineTo(last.x, last.y);
            ctx.stroke();
            ctx.restore();
        }
        ctx.restore();
    }

    function loop(ts) {
        if (!mounted) return;
        if (state.screen === 'playing') drawBoard(ts);
        rafId = window.requestAnimationFrame(loop);
    }

    /* ======================================================================
       SECTION G: Responsive Lobby & Live Match UI Rendering
       ====================================================================== */
    function escapeHtml(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function renderLobbyHtml() {
        const avatarBtns = AVATARS.map(av => `
            <button type="button" class="c4-av-btn ${state.profile.avatar === av ? 'is-active' : ''}" data-c4-avatar="${av}">${av}</button>
        `).join('');

        const themeBtns = BOARD_THEMES.map(t => `
            <button type="button" class="c4-chip-btn ${state.profile.themeId === t.id ? 'is-active' : ''}" data-c4-theme="${t.id}">
                <span>${t.icon}</span><span>${escapeHtml(t.name)}</span>
            </button>
        `).join('');

        const botBtns = BOT_LEVELS.map(b => `
            <button type="button" class="c4-chip-btn ${state.profile.botLevel === b.id ? 'is-active' : ''}" data-c4-bot="${b.id}" title="${escapeHtml(b.desc)}">
                <span>${b.icon}</span><span>${escapeHtml(b.label)}</span>
            </button>
        `).join('');

        const hasPhoto = Boolean(state.profile.photoDataUrl);
        const photoPreview = hasPhoto
            ? `<img src="${state.profile.photoDataUrl}" alt="صورتكِ" class="c4-photo-thumb">`
            : `<span class="c4-photo-emoji">${state.profile.avatar}</span>`;

        return `
            <div class="c4-lobby">
                <div class="c4-hero-card">
                    <div class="c4-hero-badge">🔴🟡 لعبة الذكاء والتحدّي السريع أونلاين مع اللاسلكي الصوتي 🎙️</div>
                    <h2>أربع كرات في صف الملكية (Connect 4)</h2>
                    <p>أسقِطا الكرات المضيئة بضغطة واحدة وتنافسا لصنع <strong>٤ كرات متتالية</strong> (أفقياً أو عمودياً أو مائلاً) مع اللاسلكي الصوتي الفوري بين بابا وميرنا!</p>
                </div>

                <div class="c4-lobby-grid">
                    <!-- Column 1: Player Profile & Themes -->
                    <section class="c4-card">
                        <h3 class="c4-card-title">✨ بطاقة اللاعب</h3>
                        <div class="c4-identity-row">
                            <div class="c4-photo-ring">${photoPreview}</div>
                            <div class="c4-identity-fields">
                                <label class="c4-label" for="c4-name-input">الاسم على اللوحة</label>
                                <input id="c4-name-input" type="text" maxlength="18" class="c4-input" value="${escapeHtml(state.profile.playerName)}" placeholder="مثلاً: ميرنا أو بابا">
                            </div>
                        </div>

                        <div class="c4-photo-controls">
                            <label class="c4-upload-btn">
                                <span>📷 صورة من جهازي (خاصة وآمنة)</span>
                                <input type="file" id="c4-photo-file" accept="image/*" hidden>
                            </label>
                            ${hasPhoto ? `<button type="button" class="c4-ghost-btn" data-c4-action="remove-photo">✕ إزالة</button>` : ''}
                        </div>
                        <p class="c4-privacy-note">🔒 الصورة تبقى على جهازكِ فقط ولا تُرفع أبداً على الإنترنت العام.</p>
                        ${hasPhoto ? `
                            <label class="c4-checkbox-row">
                                <input type="checkbox" id="c4-share-photo-toggle" ${state.profile.sharePhotoInRoom ? 'checked' : ''}>
                                <span>عرض صورتي المصغّرة للطرف الثاني داخل غرفتنا فقط</span>
                            </label>
                        ` : ''}

                        <div class="c4-av-grid">${avatarBtns}</div>

                        <div class="c4-divider"></div>
                        <h4 class="c4-sub-title">🎨 ألوان اللوحة والكرات</h4>
                        <div class="c4-chip-row">${themeBtns}</div>
                    </section>

                    <!-- Column 2: Play Modes & Online Room Hub -->
                    <section class="c4-card">
                        <h3 class="c4-card-title">🌍 اختارا طريقة اللعب</h3>
                        <div class="c4-mode-tabs">
                            <button type="button" class="c4-mode-tab ${state.mode === 'online' ? 'is-active' : ''}" data-c4-mode="online">🌍 أونلاين معاً</button>
                            <button type="button" class="c4-mode-tab ${state.mode === 'local' ? 'is-active' : ''}" data-c4-mode="local">👨‍👧 نفس الجهاز</button>
                            <button type="button" class="c4-mode-tab ${state.mode === 'bot' ? 'is-active' : ''}" data-c4-mode="bot">🤖 ضد الروبوت</button>
                        </div>

                        ${state.mode === 'online' ? `
                            <div class="c4-online-box">
                                <div class="c4-dual-method">
                                    <div class="c4-method-title">🔑 الطريقة ١: دخول مباشر بنفس رقم الغرفة</div>
                                    <p class="c4-pane-desc">اكتبا <strong>نفس الرقم</strong> على جهازيْكما (مثلاً 2026) وسيتفعّل الاتصال بينكما تلقائياً فوراً!</p>
                                    <input id="c4-room-input" type="text" inputmode="numeric" maxlength="8" class="c4-code-input" value="${escapeHtml(state.joinInput)}" placeholder="مثلاً: 2026" dir="ltr">
                                    ${state.copyFeedback ? `<div class="c4-inline-warn">${escapeHtml(state.copyFeedback)}</div>` : ''}
                                    <button type="button" class="c4-primary-btn" data-c4-action="join-room">🚀 دخول الغرفة بهذا الرقم الآن</button>
                                </div>

                                <div class="c4-or-divider"><span>أو</span></div>

                                <div class="c4-dual-method">
                                    <div class="c4-method-title">📲 الطريقة ٢: غرفة جديدة + رابط دعوة واتساب</div>
                                    <button type="button" class="c4-invite-create-btn" data-c4-action="create-room">✨ إنشاء غرفة برقم عشوائي + دعوة واتساب</button>
                                </div>
                            </div>
                        ` : state.mode === 'local' ? `
                            <div class="c4-online-box">
                                <label class="c4-label" for="c4-p2-input">اسم اللاعب الثاني على نفس الجهاز</label>
                                <input id="c4-p2-input" type="text" maxlength="18" class="c4-input" value="${escapeHtml(state.localP2Name)}" placeholder="بابا">
                                <p class="c4-pane-desc" style="margin-top:10px;">تناوبا إسقاط الكرات على نفس الجوال أو التابلت بدون الحاجة لإنترنت!</p>
                                <button type="button" class="c4-primary-btn" data-c4-action="start-local">👨‍👧 ابدأ التحدّي معاً الآن</button>
                            </div>
                        ` : `
                            <div class="c4-online-box">
                                <h4 class="c4-sub-title">🧠 مستوى ذكاء الروبوت</h4>
                                <div class="c4-chip-row" style="margin-bottom:12px;">${botBtns}</div>
                                <p class="c4-pane-desc">هل تستطيعين هزيمة الروبوت وصنع ٤ كرات متتالية قبله؟ يتوفر زر تلميح ذكي 💡!</p>
                                <button type="button" class="c4-primary-btn" data-c4-action="start-bot">🤖 ابدأ اللعب ضد الروبوت</button>
                            </div>
                        `}

                        <div class="c4-mini-rules">
                            <div><span>👆</span><strong>ضغطة واحدة</strong><small>اختاري العمود لتسقط الكرة</small></div>
                            <div><span>✨</span><strong>٤ متتالية = فوز</strong><small>أفقياً أو عمودياً أو مائلاً</small></div>
                            <div><span>🎙️</span><strong>لاسلكي صوتي</strong><small>تحدّثا معاً أونلاين</small></div>
                        </div>
                    </section>
                </div>
            </div>
        `;
    }

    function renderPlayingHtml() {
        const colButtons = Array.from({ length: COLS }, (_, c) => `
            <button type="button" class="c4-col-btn" data-c4-col="${c}" aria-label="إسقاط كرة في العمود ${toArabicDigits(c + 1)}">
                <span>⬇</span><small>${toArabicDigits(c + 1)}</small>
            </button>
        `).join('');

        return `
            <div class="c4-match-grid">
                <!-- Board Column -->
                <div class="c4-board-col">
                    <div id="c4-turn-banner" class="c4-turn-banner"></div>
                    <div class="c4-col-buttons" dir="ltr">${colButtons}</div>
                    <div class="c4-board-frame">
                        <canvas id="c4-board-canvas" class="c4-board-canvas" width="${BOARD_W}" height="${BOARD_H}" aria-label="لوحة أربع كرات في صف"></canvas>
                        <div id="c4-emotes-layer" class="c4-emotes-layer" aria-live="polite"></div>
                        <div id="c4-match-overlay" class="c4-match-overlay hidden"></div>
                    </div>
                </div>

                <!-- Sidebar: Room + Scoreboard + Walkie-Talkie + Emotes + Log -->
                <aside class="c4-sidebar-col">
                    <div id="c4-conn-card"></div>
                    <div id="c4-players-card" class="c4-card"></div>
                    <div id="c4-voice-card"></div>
                    <div class="c4-card c4-emotes-card">
                        <div class="c4-card-title-sm">💌 أرسل تشجيعاً فورياً</div>
                        <div class="c4-emote-bar">
                            ${QUICK_EMOTES.map(em => `
                                <button type="button" class="c4-emote-btn" data-c4-emote="${em.id}">
                                    <span>${em.icon}</span><span>${escapeHtml(em.text)}</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                    <div id="c4-log-card" class="c4-card"></div>
                </aside>
            </div>
        `;
    }

    function renderFloatingEmotes() {
        const layer = containerEl && containerEl.querySelector('#c4-emotes-layer');
        if (!layer) return;
        layer.innerHTML = state.floatingEmotes.map(e => `
            <div class="c4-emote-bubble">
                <span class="c4-em-ico">${e.icon}</span>
                <span>${e.fromName ? `<strong>${escapeHtml(e.fromName)}:</strong> ` : ''}${escapeHtml(e.text)}</span>
            </div>
        `).join('');
    }

    function renderVoicePanel() {
        const host = containerEl && containerEl.querySelector('#c4-voice-card');
        if (!host) return;
        if (state.mode !== 'online') { host.innerHTML = ''; return; }

        const v = state.voice;
        const peerName = state.players[state.mySlot === 0 ? 1 : 0]?.name || 'الطرف الآخر';

        const clipsHtml = v.clips.length > 0 ? `
            <div class="c4-voice-clips">
                ${v.clips.map(c => {
                    const isPlaying = v.playingId === c.clipId;
                    const needsTap = v.needsTapId === c.clipId;
                    const durStr = toArabicDigits(Math.max(1, Math.round(c.durationSec))) + 'ث';
                    const btnLabel = isPlaying ? '⏹️ إيقاف' : (needsTap ? '🔊 اسمع الآن' : '▶️ سماع');
                    return `
                        <div class="c4-voice-clip ${c.isMine ? 'is-mine' : ''} ${isPlaying ? 'is-playing' : ''} ${needsTap ? 'is-needs-tap' : ''}">
                            <div class="c4-vc-meta">
                                <strong>${c.isMine ? '📤 صوتك' : `🎙️ ${escapeHtml(c.fromName)}`}</strong>
                                <small>${isPlaying ? '🔊 جاري التشغيل...' : (needsTap ? 'اضغط للاستماع!' : `رسالة صوتية (${durStr})`)}</small>
                            </div>
                            <button type="button" class="c4-vc-play" data-c4-play-clip="${escapeHtml(c.clipId)}">${btnLabel}</button>
                        </div>
                    `;
                }).join('')}
            </div>
        ` : '';

        host.innerHTML = `
            <div class="c4-card c4-voice-card">
                <div class="c4-voice-head">
                    <div class="c4-card-title-sm">🎙️ اللاسلكي الصوتي الفوري</div>
                    <button type="button" class="c4-voice-mute-btn ${v.autoPlay ? '' : 'is-muted'}" data-c4-action="voice-autoplay" aria-pressed="${v.autoPlay}">
                        ${v.autoPlay ? '🔊 تشغيل تلقائي' : '🔇 متوقف'}
                    </button>
                </div>
                ${v.peerRecording ? `<div class="c4-voice-peer-badge">🎙️ رسالة صوتية جارية من ${escapeHtml(v.peerRecordingName || peerName)}...</div>` : ''}
                ${!state.peerConnected ? `
                    <div class="c4-voice-wait-note">🔒 يفتح اللاسلكي الصوتي تلقائياً فور انضمام الطرف الثاني!</div>
                ` : `
                    <div class="c4-voice-controls">
                        <button type="button" id="c4-ptt-btn" class="c4-ptt-btn ${v.recording ? 'is-recording' : ''}" data-c4-action="voice-toggle">
                            ${v.recording ? '📨 إرسال الصوت الآن!' : `🎙️ اضغط وتحدّث مع ${escapeHtml(peerName)}`}
                        </button>
                        ${v.recording ? `<button type="button" class="c4-ptt-cancel" data-c4-action="voice-cancel" aria-label="إلغاء التسجيل">✕</button>` : ''}
                    </div>
                    ${v.recording ? `
                        <div class="c4-rec-meter">
                            <span class="c4-rec-dot" aria-hidden="true"></span>
                            <div id="c4-voice-bars" class="c4-voice-bars" aria-hidden="true">
                                <span></span><span></span><span></span><span></span><span></span><span></span><span></span>
                            </div>
                            <span id="c4-rec-timer" class="c4-rec-timer">${formatVoiceTimer(v.recSeconds)} / ${formatVoiceTimer(MAX_VOICE_SECONDS)}</span>
                        </div>
                    ` : ''}
                    ${v.errorMsg ? `<div class="c4-voice-err">${escapeHtml(v.errorMsg)}</div>` : ''}
                    ${clipsHtml}
                `}
            </div>
        `;
    }

    function renderMatchSidebarStatus() {
        if (!containerEl || state.screen !== 'playing') return;
        const theme = getTheme();

        // 1. Live Turn Banner above Board
        const bannerEl = containerEl.querySelector('#c4-turn-banner');
        if (bannerEl) {
            const waitingPeer = state.mode === 'online' && !state.peerConnected;
            const activeP = state.players[state.turn];
            const discColor = state.turn === 0 ? theme.p1Main : theme.p2Main;
            let text = '';
            if (state.winnerSlot === 'draw') text = '🤝 تعادل رائع بين البطلين!';
            else if (state.winnerSlot !== null) text = `🏆 فاز ${state.players[state.winnerSlot].name} بـ ٤ كرات متتالية!`;
            else if (waitingPeer) text = `⏳ بانتظار دخول الطرف الثاني بنفس الرقم (${toArabicDigits(state.roomCode)})...`;
            else if (state.mode === 'online' && state.turn !== state.mySlot) text = `⏳ دور ${activeP.name} الآن — انتظر الكرة القادمة!`;
            else text = `✨ دور ${activeP.name} — اضغط على أي عمود لإسقاط كرتك!`;

            bannerEl.innerHTML = `
                <span class="c4-turn-dot" style="background:${discColor}"></span>
                <span>${escapeHtml(text)}</span>
                ${state.mode === 'bot' && canCurrentPlayerMove() ? `<button type="button" class="c4-hint-btn" data-c4-action="hint">💡 تلميح</button>` : ''}
            `;
        }

        // Disable full / non-turn column buttons cleanly
        const canDrop = canCurrentPlayerMove();
        containerEl.querySelectorAll('[data-c4-col]').forEach(btn => {
            const c = parseInt(btn.dataset.c4Col, 10);
            const full = getLowestEmptyRow(state.board, c) < 0;
            btn.disabled = !canDrop || full;
        });

        // 2. Room Connection & Invite Card
        const connHost = containerEl.querySelector('#c4-conn-card');
        if (connHost) {
            if (state.mode === 'online') {
                const inviteUrl = getInviteUrl();
                const waText = encodeURIComponent(`🔴🟡 هيا نلعب أربع كرات في صف (Connect 4) معاً في أكاديمية ميرنا!\n🔑 رقم الغرفة: ${state.roomCode}\n${inviteUrl}`);
                const badge = state.peerConnected
                    ? `<span class="c4-conn-pill is-ok">🟢 متصلان معاً الآن!</span>`
                    : state.connStatus === 'online'
                        ? `<span class="c4-conn-pill is-wait">🟡 اكتبوا الرقم ${toArabicDigits(state.roomCode)} على الجهاز الثاني</span>`
                        : `<span class="c4-conn-pill is-wait">🔄 جاري فتح الاتصال...</span>`;
                connHost.innerHTML = `
                    <div class="c4-card c4-room-card ${state.peerConnected ? 'is-compact' : ''}">
                        <div class="c4-room-top">
                            <div>
                                <span class="c4-room-lbl">${state.peerConnected ? 'الغرفة' : 'رقم الغرفة المشترك'}</span>
                                <strong class="c4-room-code" dir="ltr">${escapeHtml(state.roomCode)}</strong>
                            </div>
                            ${badge}
                        </div>
                        ${!state.peerConnected ? `
                            <div class="c4-share-row">
                                <a class="c4-wa-btn" href="https://wa.me/?text=${waText}" target="_blank" rel="noopener">📲 دعوة عبر واتساب</a>
                                <button type="button" class="c4-copy-btn" data-c4-action="copy-invite">${state.copyFeedback || '📋 نسخ الرابط'}</button>
                            </div>
                        ` : ''}
                    </div>
                `;
            } else {
                connHost.innerHTML = '';
            }
        }

        // 3. Two-Player Series Scoreboard Cards
        const pHost = containerEl.querySelector('#c4-players-card');
        if (pHost) {
            pHost.innerHTML = `
                <div class="c4-players-row">
                    ${state.players.map((p, idx) => {
                        const col = idx === 0 ? theme.p1Main : theme.p2Main;
                        return `
                            <div class="c4-player-pill ${state.turn === idx && state.winnerSlot === null ? 'is-turn' : ''}" style="--p-color:${col}">
                                <div class="c4-p-avatar">
                                    ${p.photo ? `<img src="${p.photo}" alt="${escapeHtml(p.name)}">` : `<span>${p.avatar}</span>`}
                                </div>
                                <div class="c4-p-meta">
                                    <strong>${escapeHtml(p.name)}${state.mode === 'online' && idx === state.mySlot ? ' (أنت)' : ''}</strong>
                                    <span class="c4-p-score"><i class="c4-mini-disc" style="background:${col}"></i> الفوز: <b>${toArabicDigits(p.score)}</b></span>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            `;
        }

        // 4. Walkie-Talkie Panel
        renderVoicePanel();

        // 5. Activity Log
        const logHost = containerEl.querySelector('#c4-log-card');
        if (logHost) {
            logHost.innerHTML = `
                <div class="c4-card-title-sm">📜 أحداث التحدّي</div>
                <ul class="c4-log-list">${state.logEvents.map(ev => `<li>${escapeHtml(ev)}</li>`).join('')}</ul>
            `;
        }

        // 6. Victory / Draw Overlay
        const overlay = containerEl.querySelector('#c4-match-overlay');
        if (overlay) {
            if (state.winnerSlot !== null) {
                const isDraw = state.winnerSlot === 'draw';
                const winP = isDraw ? null : state.players[state.winnerSlot];
                const winColor = state.winnerSlot === 0 ? theme.p1Main : theme.p2Main;
                overlay.classList.remove('hidden');
                overlay.innerHTML = `
                    <div class="c4-modal-card">
                        <div class="c4-win-crown">${isDraw ? '🤝' : '🏆'}</div>
                        ${winP ? `
                            <div class="c4-win-avatar" style="border-color:${winColor}">
                                ${winP.photo ? `<img src="${winP.photo}" alt="${escapeHtml(winP.name)}">` : `<span>${winP.avatar}</span>`}
                            </div>
                        ` : ''}
                        <h3>${isDraw ? 'تعادل رائع ومثير!' : `مبروك الفوز يا ${escapeHtml(winP.name)}! 🎉`}</h3>
                        <p>${isDraw
                            ? 'امتلأت اللوحة بذكاء متكافئ — هيا لجولة الحسم!'
                            : `النتيجة الآن: ${escapeHtml(state.players[0].name)} (${toArabicDigits(state.players[0].score)}) — ${escapeHtml(state.players[1].name)} (${toArabicDigits(state.players[1].score)})`}</p>
                        <div class="c4-modal-actions">
                            <button type="button" class="c4-primary-btn" data-c4-action="rematch">🔁 جولة جديدة معاً!</button>
                            <button type="button" class="c4-secondary-btn" data-c4-action="back-lobby">⚙️ الغرف والإعدادات</button>
                        </div>
                    </div>
                `;
            } else {
                overlay.classList.add('hidden');
                overlay.innerHTML = '';
            }
        }
    }

    function renderFull() {
        if (!containerEl) return;
        containerEl.innerHTML = `
            <div class="c4-app">
                <header class="c4-topbar">
                    <div class="c4-topbar-start">
                        <button type="button" class="c4-exit-btn" data-c4-action="exit">
                            <span>🏠</span><span>الأكاديمية</span>
                        </button>
                        <div class="c4-brand">
                            <h1>🔴🟡 أربع كرات في صف أونلاين</h1>
                            <p>${state.screen === 'playing' && state.mode === 'online'
                                ? `غرفة خاصة #${escapeHtml(state.roomCode)}`
                                : 'تحدّي ٤ كرات متتالية أونلاين مع بابا + اللاسلكي الصوتي 🎙️'}</p>
                        </div>
                    </div>
                    <div class="c4-topbar-actions">
                        ${state.screen === 'playing' ? `
                            <button type="button" class="c4-pill-btn" data-c4-action="rematch">🔁 جولة جديدة</button>
                            <button type="button" class="c4-pill-btn" data-c4-action="back-lobby">⚙️ الغرف</button>
                        ` : ''}
                    </div>
                </header>
                ${state.screen === 'lobby' ? renderLobbyHtml() : renderPlayingHtml()}
            </div>
        `;

        if (state.screen === 'playing') {
            canvasEl = containerEl.querySelector('#c4-board-canvas');
            setupHiDpiCanvas();
            bindCanvasPointerEvents();
            renderMatchSidebarStatus();
            renderFloatingEmotes();
            drawBoard(performance.now ? performance.now() : Date.now());
        } else {
            canvasEl = null;
            ctx2d = null;
        }
    }

    function setupHiDpiCanvas() {
        if (!canvasEl) return;
        const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
        canvasEl.width = Math.round(BOARD_W * dpr);
        canvasEl.height = Math.round(BOARD_H * dpr);
        ctx2d = canvasEl.getContext('2d');
        if (ctx2d) ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function colFromCanvasEvent(ev) {
        if (!canvasEl) return -1;
        const rect = canvasEl.getBoundingClientRect();
        const x = ((ev.clientX - rect.left) * BOARD_W) / Math.max(1, rect.width);
        const col = Math.floor((x - PAD_X) / CELL);
        return Math.max(0, Math.min(COLS - 1, col));
    }

    function bindCanvasPointerEvents() {
        if (!canvasEl) return;
        canvasEl.addEventListener('pointermove', (ev) => {
            if (!canCurrentPlayerMove()) return;
            const c = colFromCanvasEvent(ev);
            if (c >= 0 && c < COLS) state.hoverCol = c;
        });
        canvasEl.addEventListener('pointerdown', (ev) => {
            unlockVoiceAudio();
            if (!canCurrentPlayerMove()) return;
            const c = colFromCanvasEvent(ev);
            if (c >= 0 && c < COLS) {
                state.hoverCol = c;
                triggerColumnDrop(c);
            }
        });
    }

    /* ── DOM & Keyboard Events ── */
    function handleClick(ev) {
        unlockVoiceAudio();

        const avBtn = ev.target.closest('[data-c4-avatar]');
        if (avBtn) { state.profile.avatar = avBtn.dataset.c4Avatar; saveProfile(); renderFull(); return; }

        const thBtn = ev.target.closest('[data-c4-theme]');
        if (thBtn) { state.profile.themeId = thBtn.dataset.c4Theme; saveProfile(); renderFull(); return; }

        const botBtn = ev.target.closest('[data-c4-bot]');
        if (botBtn) { state.profile.botLevel = botBtn.dataset.c4Bot; saveProfile(); renderFull(); return; }

        const modeBtn = ev.target.closest('[data-c4-mode]');
        if (modeBtn) { state.mode = modeBtn.dataset.c4Mode; state.copyFeedback = ''; renderFull(); return; }

        const colBtn = ev.target.closest('[data-c4-col]');
        if (colBtn && !colBtn.disabled) {
            triggerColumnDrop(parseInt(colBtn.dataset.c4Col, 10));
            return;
        }

        const emBtn = ev.target.closest('[data-c4-emote]');
        if (emBtn) { sendEmote(emBtn.dataset.c4Emote); return; }

        const playBtn = ev.target.closest('[data-c4-play-clip]');
        if (playBtn) {
            const cid = playBtn.dataset.c4PlayClip;
            if (state.voice.playingId === cid) stopActivePlayback();
            else playVoiceClip(cid, false);
            return;
        }

        const actEl = ev.target.closest('[data-c4-action]');
        if (!actEl) return;
        const act = actEl.dataset.c4Action;

        if (act === 'exit') {
            if (typeof app !== 'undefined' && typeof app.exitConnect4Online === 'function') app.exitConnect4Online();
            else if (typeof app !== 'undefined' && typeof app.goHome === 'function') app.goHome();
        } else if (act === 'remove-photo') {
            state.profile.photoDataUrl = '';
            state.profile.sharePhotoInRoom = false;
            saveProfile();
            renderFull();
        } else if (act === 'create-room') {
            openOnlineRoom(true);
        } else if (act === 'join-room') {
            const inp = containerEl.querySelector('#c4-room-input');
            state.joinInput = normalizeRoomCode(inp ? inp.value : state.joinInput);
            openOnlineRoom(false, state.joinInput);
        } else if (act === 'start-local') {
            startLocalOrBotMatch('local');
        } else if (act === 'start-bot') {
            startLocalOrBotMatch('bot');
        } else if (act === 'hint') {
            triggerSoloHint();
        } else if (act === 'voice-toggle') {
            if (state.voice.recording) stopVoiceRecording(true);
            else startVoiceRecording();
        } else if (act === 'voice-cancel') {
            stopVoiceRecording(false);
        } else if (act === 'voice-autoplay') {
            state.voice.autoPlay = !state.voice.autoPlay;
            if (!state.voice.autoPlay) stopActivePlayback();
            renderVoicePanel();
        } else if (act === 'rematch') {
            requestRematch();
        } else if (act === 'back-lobby') {
            closeTransport(true);
            state.screen = 'lobby';
            state.copyFeedback = '';
            renderFull();
        } else if (act === 'copy-invite') {
            const link = getInviteUrl();
            if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                navigator.clipboard.writeText(link).catch(() => {});
            }
            state.copyFeedback = '✅ تم نسخ الرابط!';
            renderMatchSidebarStatus();
            setTimeout(() => { state.copyFeedback = ''; renderMatchSidebarStatus(); }, 2200);
        }
    }

    function handleInputOrChange(ev) {
        if (ev.target.id === 'c4-name-input') {
            state.profile.playerName = ev.target.value.slice(0, 18);
            saveProfile();
        } else if (ev.target.id === 'c4-p2-input') {
            state.localP2Name = ev.target.value.slice(0, 18);
        } else if (ev.target.id === 'c4-room-input') {
            state.joinInput = normalizeRoomCode(ev.target.value);
        } else if (ev.target.id === 'c4-share-photo-toggle') {
            state.profile.sharePhotoInRoom = Boolean(ev.target.checked);
            saveProfile();
        } else if (ev.target.id === 'c4-photo-file' && ev.target.files && ev.target.files[0]) {
            cropPhotoFileToDataUrl(ev.target.files[0], (dataUrl) => {
                state.profile.photoDataUrl = dataUrl;
                saveProfile();
                renderFull();
            });
        }
    }

    function handleKeyDown(ev) {
        if (!mounted) return;
        if (ev.key === 'Enter' && ev.target && ev.target.id === 'c4-room-input') {
            ev.preventDefault();
            state.joinInput = normalizeRoomCode(ev.target.value);
            openOnlineRoom(false, state.joinInput);
            return;
        }
        if (state.screen !== 'playing' || !canCurrentPlayerMove()) return;
        if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA')) return;
        if (ev.key >= '1' && ev.key <= '7') {
            ev.preventDefault();
            triggerColumnDrop(parseInt(ev.key, 10) - 1);
        } else if (ev.key === 'ArrowLeft') {
            ev.preventDefault();
            state.hoverCol = Math.max(0, state.hoverCol - 1);
        } else if (ev.key === 'ArrowRight') {
            ev.preventDefault();
            state.hoverCol = Math.min(COLS - 1, state.hoverCol + 1);
        } else if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'ArrowDown') {
            ev.preventDefault();
            triggerColumnDrop(state.hoverCol);
        }
    }

    /* ── Public Lifecycle API ── */
    function init(container, initialRoomCode = '') {
        cleanup();
        containerEl = container || (typeof document !== 'undefined' ? document.getElementById('connect4-online-container') : null);
        if (!containerEl) return;
        mounted = true;
        loadProfile();

        const cleanRoom = normalizeRoomCode(initialRoomCode);
        state.screen = 'lobby';
        state.mode = 'online';
        state.copyFeedback = '';
        state.joinInput = (cleanRoom && cleanRoom.length >= 3) ? cleanRoom : (state.profile.lastRoomCode || '');

        containerEl.addEventListener('click', handleClick);
        containerEl.addEventListener('input', handleInputOrChange);
        containerEl.addEventListener('change', handleInputOrChange);
        if (typeof window !== 'undefined') window.addEventListener('keydown', handleKeyDown);

        renderFull();
        if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
            rafId = window.requestAnimationFrame(loop);
        }
    }

    function cleanup() {
        mounted = false;
        closeTransport(true);
        if (rafId !== null && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
            window.cancelAnimationFrame(rafId);
        }
        rafId = null;
        if (typeof window !== 'undefined') window.removeEventListener('keydown', handleKeyDown);
        if (containerEl) {
            containerEl.removeEventListener('click', handleClick);
            containerEl.removeEventListener('input', handleInputOrChange);
            containerEl.removeEventListener('change', handleInputOrChange);
        }
        canvasEl = null;
        ctx2d = null;
    }

    function getState() {
        return {
            screen: state.screen,
            mode: state.mode,
            roomCode: state.roomCode,
            mySlot: state.mySlot,
            peerConnected: state.peerConnected,
            connStatus: state.connStatus,
            starterSlot: state.starterSlot,
            turn: state.turn,
            moveSeq: state.moveSeq,
            dropping: Boolean(state.dropping),
            winnerSlot: state.winnerSlot,
            winCellsCount: state.winCells.length,
            themeId: state.profile.themeId,
            botLevel: state.profile.botLevel,
            players: state.players.map(p => ({ name: p.name, avatar: p.avatar, score: p.score, hasPhoto: Boolean(p.photo) })),
            board: cloneBoard(state.board),
            floatingEmotesCount: state.floatingEmotes.length,
            voiceRecording: state.voice.recording,
            peerVoiceRecording: state.voice.peerRecording,
            voiceAutoPlay: state.voice.autoPlay,
            voiceClipsCount: state.voice.clips.length
        };
    }

    const api = {
        MAX_PLAYERS, ROWS, COLS, AVATARS, QUICK_EMOTES, BOT_LEVELS, BOARD_THEMES, MQTT_BROKERS,
        MAX_VOICE_SECONDS, MAX_VOICE_BASE64_LEN,
        createBoard, cloneBoard, getLowestEmptyRow, getValidColumns, isBoardFull, checkWinner, applyDrop, chooseBotMove,
        encodeRemainingLength, decodeRemainingLength,
        buildConnectPacket, buildSubscribePacket, buildPublishPacket, buildPingReqPacket, parseMqttPackets,
        normalizeRoomCode, generateRoomCode, cleanStoredProfile, mergeRoomRoster,
        pickBestAudioMimeType, validateVoicePayload, formatVoiceTimer, base64ToUint8Array,
        init, cleanup, openOnlineRoom, startLocalOrBotMatch, triggerColumnDrop, sendEmote, requestRematch,
        sendVoiceClipData, playVoiceClip, getState
    };

    if (typeof window !== 'undefined') window.Connect4Online = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    return api;
})();
