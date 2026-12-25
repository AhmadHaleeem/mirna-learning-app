/* ==========================================================================
   Mirna Global Academy — BINGO Duel 1–25 Online Studio
   (تحدّي بينغو الأرقام السري أونلاين — العبوا معاً ٢–٤ لاعبين + اللاسلكي الصوتي 🎙️)
   Features:
   - Authentic Secret 5×5 (1..25 B-I-N-G-O) & Quick 4×4 (1..16 B-I-N-G) Cards
   - Real-Time Online Multiplayer (2–4 Family Players) via zero-dependency
     MQTT 3.1.1 over TLS WSS (multi-broker failover + BroadcastChannel)
   - Smart Dual-Entry Online Rooms: Shared Room Number Auto-Match (e.g. 2026)
     OR Instant Random Room + WhatsApp Invite Link (?game=bingo&room=XXXX)
   - Zero-Peeking Secret Cards during play + Live B-I-N-G-O Opponent Progress
     + Joyful End-of-Round Secret Board Reveal ("اكشف لوحات الجميع!")
   - Pre-Game 1-Tap Shuffle & Cell Swap + Animated Marker Cross-Out & Glowing
     Completed Line Beams (Rows, Columns & Diagonals)
   - Upgraded Dual-Engine Group Walkie-Talkie Voice Intercom (singleton
     AudioContext, unfragmented recording, decodeAudioData + clarity boost +
     persistent Blob-URL <audio> fallback) + Family Quick Messages
   - 3-Tier Smart Bot AI + 💡 Solo Hint + Pass-and-Play Privacy Curtain
   ========================================================================== */

const BingoDuel = (function () {
    'use strict';

    const STORAGE_KEY = 'mirna_bingo_duel_v1';
    const TOPIC_PREFIX = 'mirna-academy/bingo-v1/room/';
    const MAX_PLAYERS = 4;

    const MQTT_BROKERS = [
        { name: 'EMQX Cloud',    url: 'wss://broker.emqx.io:8084/mqtt' },
        { name: 'HiveMQ Europe', url: 'wss://broker.hivemq.com:8884/mqtt' },
        { name: 'Mosquitto',     url: 'wss://test.mosquitto.org:8081/mqtt' }
    ];

    const PLAYER_PALETTES = [
        { color: '#2563eb', ring: '#93c5fd', markBg: '#dbeafe', defaultName: 'بابا',  defaultAvatar: '👨🏽' },
        { color: '#e11d48', ring: '#fda4af', markBg: '#ffe4e6', defaultName: 'ميرنا', defaultAvatar: '👧🏽' },
        { color: '#059669', ring: '#6ee7b7', markBg: '#d1fae5', defaultName: 'ماما',  defaultAvatar: '👩🏽' },
        { color: '#7c3aed', ring: '#c4b5fd', markBg: '#ede9fe', defaultName: 'ضيف',   defaultAvatar: '🦁' }
    ];

    const AVATARS = ['👧🏽', '👩🏽', '👨🏽', '👸🏽', '🦋', '🦄', '🦸🏽‍♀️', '🐱', '🦁', '👑', '🚀', '🦊'];

    const QUICK_EMOTES = [
        { id: 'love_all',  icon: '❤️', text: 'أحبكم جميعاً!' },
        { id: 'love_dad',  icon: '💖', text: 'أحبك يا بابا!' },
        { id: 'love_mom',  icon: '💐', text: 'أحبكِ يا ماما!' },
        { id: 'close',     icon: '😱', text: 'قريبة جداً من بينغو!' },
        { id: 'had_it',    icon: '🎯', text: 'هذا الرقم ساعدني!' },
        { id: 'new_line',  icon: '🔥', text: 'يا سلام.. خط جديد!' },
        { id: 'bravo',     icon: '👏', text: 'أحسنتِ يا بطلتنا!' },
        { id: 'goodluck',  icon: '🎉', text: 'حظاً سعيداً للجميع!' }
    ];

    const BOT_LEVELS = [
        { id: 'easy',     label: 'هادئ',  icon: '🌸', desc: 'اختيار مريح وممتع للبداية' },
        { id: 'smart',    label: 'ذكي',   icon: '🚀', desc: 'يبحث عن الخطوط القريبة' },
        { id: 'champion', label: 'بطل',   icon: '👑', desc: 'يصطاد التقاطعات والخطوط المزدوجة!' }
    ];

    const BOARD_THEMES = [
        {
            id: 'classic',
            name: 'الورقة الكلاسيكية',
            icon: '📝',
            cardClass: 'is-theme-classic',
            lineStroke: 'rgba(244, 63, 94, 0.78)'
        },
        {
            id: 'candy',
            name: 'مملكة الحلوى',
            icon: '🍭',
            cardClass: 'is-theme-candy',
            lineStroke: 'rgba(219, 39, 119, 0.8)'
        },
        {
            id: 'neon',
            name: 'ليالي النيون',
            icon: '🌌',
            cardClass: 'is-theme-neon',
            lineStroke: 'rgba(56, 189, 248, 0.88)'
        }
    ];

    const BINGO_LETTERS_5 = ['B', 'I', 'N', 'G', 'O'];
    const BINGO_LETTERS_4 = ['B', 'I', 'N', 'G'];

    /* ======================================================================
       SECTION A: Pure Testable Bingo Board, Line Completion & Smart Bot AI
       ====================================================================== */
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

    function sanitizeGridSize(size) {
        return Number(size) === 4 ? 4 : 5;
    }

    /**
     * Generates a fresh randomly shuffled N×N Bingo board containing exact integers 1..(N*N).
     */
    function generateBingoBoard(size = 5, rng = Math.random) {
        const n = sanitizeGridSize(size);
        const total = n * n;
        const arr = Array.from({ length: total }, (_, i) => i + 1);
        for (let i = total - 1; i > 0; i--) {
            const j = Math.floor(rng() * (i + 1));
            const tmp = arr[i];
            arr[i] = arr[j];
            arr[j] = tmp;
        }
        return arr;
    }

    function isValidBingoBoard(board, size = 5) {
        const n = sanitizeGridSize(size);
        const total = n * n;
        if (!Array.isArray(board) || board.length !== total) return false;
        const seen = new Set();
        for (const v of board) {
            const num = Number(v);
            if (!Number.isInteger(num) || num < 1 || num > total || seen.has(num)) return false;
            seen.add(num);
        }
        return seen.size === total;
    }

    function swapBoardCells(board, idxA, idxB) {
        if (!Array.isArray(board)) return [];
        const next = board.slice();
        if (idxA < 0 || idxB < 0 || idxA >= next.length || idxB >= next.length || idxA === idxB) return next;
        const tmp = next[idxA];
        next[idxA] = next[idxB];
        next[idxB] = tmp;
        return next;
    }

    /**
     * Returns all straight winning line definitions for an N×N board:
     * N rows + N columns + 2 diagonals, each with { id, kind, index, indices, x1, y1, x2, y2 }
     * in normalized 0..100 SVG coordinates!
     */
    function getAllLineDefs(size = 5) {
        const n = sanitizeGridSize(size);
        const lines = [];
        // Horizontal rows
        for (let r = 0; r < n; r++) {
            const indices = [];
            for (let c = 0; c < n; c++) indices.push(r * n + c);
            const y = ((r + 0.5) / n) * 100;
            lines.push({ id: `row_${r}`, kind: 'row', index: r, indices, x1: 5, y1: y, x2: 95, y2: y });
        }
        // Vertical columns
        for (let c = 0; c < n; c++) {
            const indices = [];
            for (let r = 0; r < n; r++) indices.push(r * n + c);
            const x = ((c + 0.5) / n) * 100;
            lines.push({ id: `col_${c}`, kind: 'col', index: c, indices, x1: x, y1: 5, x2: x, y2: 95 });
        }
        // Main diagonal (\)
        const d1 = [];
        for (let i = 0; i < n; i++) d1.push(i * n + i);
        lines.push({ id: 'diag_main', kind: 'diag', index: 0, indices: d1, x1: 6, y1: 6, x2: 94, y2: 94 });
        // Anti-diagonal (/)
        const d2 = [];
        for (let i = 0; i < n; i++) d2.push(i * n + (n - 1 - i));
        lines.push({ id: 'diag_anti', kind: 'diag', index: 1, indices: d2, x1: 94, y1: 6, x2: 6, y2: 94 });

        return lines;
    }

    /**
     * Evaluates a secret Bingo board against the set/array of called numbers.
     * Returns { completedLines, count, isBingo, completedCellSet }.
     */
    function evaluateBingoBoard(board, calledList, size = 5) {
        const n = sanitizeGridSize(size);
        if (!Array.isArray(board) || board.length !== n * n) {
            return { completedLines: [], count: 0, isBingo: false, completedCellSet: new Set() };
        }
        const calledSet = calledList instanceof Set ? calledList : new Set(calledList || []);
        const defs = getAllLineDefs(n);
        const completedLines = [];
        const completedCellSet = new Set();

        for (const def of defs) {
            if (def.indices.every(idx => calledSet.has(board[idx]))) {
                completedLines.push(def);
                for (const idx of def.indices) completedCellSet.add(idx);
            }
        }
        return {
            completedLines,
            count: completedLines.length,
            isBingo: completedLines.length >= n,
            completedCellSet
        };
    }

    /**
     * Smart Bot AI choosing the highest-value uncalled number on its own secret board.
     * - easy: mostly playful random pick (30% smart)
     * - smart: prioritizes completing an imminent line (n-1 marked) or growing longest lines
     * - champion: explicitly scores multi-line intersection combos (e.g. completing 2+ lines at once!)
     */
    function chooseBotBingoNumber(board, calledList, size = 5, level = 'smart', rng = Math.random) {
        const n = sanitizeGridSize(size);
        const calledSet = calledList instanceof Set ? calledList : new Set(calledList || []);
        const uncalledIndices = [];
        for (let i = 0; i < board.length; i++) {
            if (!calledSet.has(board[i])) uncalledIndices.push(i);
        }
        if (uncalledIndices.length === 0) return -1;

        if (level === 'easy' && rng() < 0.7) {
            return board[uncalledIndices[Math.floor(rng() * uncalledIndices.length)]];
        }

        const defs = getAllLineDefs(n);
        const cellLines = Array.from({ length: n * n }, () => []);
        for (const def of defs) {
            let marked = 0;
            for (const idx of def.indices) {
                if (calledSet.has(board[idx])) marked++;
            }
            const remaining = n - marked;
            for (const idx of def.indices) {
                cellLines[idx].push({ def, marked, remaining });
            }
        }

        let bestIdx = uncalledIndices[0];
        let bestScore = -Infinity;
        for (const idx of uncalledIndices) {
            let score = 0;
            let immediateCompletes = 0;
            const linesHere = cellLines[idx];
            for (const info of linesHere) {
                if (info.remaining === 1) {
                    immediateCompletes++;
                    score += 1000;
                } else if (info.remaining === 2) {
                    score += level === 'champion' ? 120 : 60;
                } else if (info.remaining === 3) {
                    score += 18;
                } else if (info.remaining >= 4) {
                    score += 5;
                }
            }
            // Champion bonus for multi-line intersections (e.g. center cell sits on 4 lines!)
            if (level === 'champion') {
                if (immediateCompletes >= 2) score += immediateCompletes * 900;
                score += linesHere.length * 14;
            } else {
                score += linesHere.length * 4;
            }
            // Gentle tie-breaking randomness
            score += rng() * 1.5;
            if (score > bestScore) {
                bestScore = score;
                bestIdx = idx;
            }
        }
        return board[bestIdx];
    }

    function cleanStoredProfile(raw) {
        const base = {
            playerName: 'ميرنا',
            avatar: '👧🏽',
            photoDataUrl: '',
            sharePhotoInRoom: false,
            themeId: 'classic',
            gridSize: 5,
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
        const themeId = BOARD_THEMES.some(t => t.id === raw.themeId) ? raw.themeId : 'classic';
        const gridSize = sanitizeGridSize(raw.gridSize);
        const botLevel = BOT_LEVELS.some(b => b.id === raw.botLevel) ? raw.botLevel : 'smart';
        const lastRoomCode = normalizeRoomCode(raw.lastRoomCode || '');
        return {
            playerName,
            avatar,
            photoDataUrl,
            sharePhotoInRoom: Boolean(raw.sharePhotoInRoom),
            themeId,
            gridSize,
            botLevel,
            lastRoomCode,
            wins: Math.max(0, parseInt(raw.wins, 10) || 0),
            gamesPlayed: Math.max(0, parseInt(raw.gamesPlayed, 10) || 0)
        };
    }

    /**
     * Pure deterministic roster merger for 2–4 player Smart Auto-Match Rooms.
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

    /* ======================================================================
       SECTION B: MQTT 3.1.1 Binary Codec + Walkie-Talkie Validation Helpers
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
                    const topic = utf8ToStr(body.subarray(2, 2 + topicLen));
                    const payload = utf8ToStr(body.subarray(payloadStart));
                    packets.push({ type: 'PUBLISH', topic, payload, retain: Boolean(firstByte & 0x01) });
                }
            }
            offset += totalLen;
        }
        return { packets, remainder: offset > 0 ? buffer.slice(offset) : buffer };
    }

    /* ── Walkie-Talkie Pure Helpers ── */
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
        const parsedSlot = parseInt(raw.fromSlot, 10);
        const fromSlot = (Number.isInteger(parsedSlot) && parsedSlot >= 0 && parsedSlot < MAX_PLAYERS) ? parsedSlot : 0;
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
        let closed = false;
        let ws = null;
        let brokerIndex = 0;
        let pingTimer = null;
        let reconnectTimer = null;
        let connectTimeout = null;
        let recvBuf = new Uint8Array(0);
        let mqttReady = false;
        let packetIdSeq = 1;
        let bc = null;

        function markSeen(msgId) {
            if (!msgId) return false;
            if (seenIds.has(msgId)) return true;
            seenIds.add(msgId);
            seenQueue.push(msgId);
            if (seenQueue.length > 320) seenIds.delete(seenQueue.shift());
            return false;
        }

        function handleIncomingObj(obj) {
            if (closed || !obj || typeof obj !== 'object') return;
            if (obj.senderId === clientId) return;
            if (markSeen(obj.msgId)) return;
            if (typeof handlers.onMessage === 'function') handlers.onMessage(obj);
        }

        if (typeof BroadcastChannel !== 'undefined') {
            try {
                bc = new BroadcastChannel('mirna_bingo_duel_' + cleanCode);
                bc.onmessage = (ev) => handleIncomingObj(ev.data);
            } catch (e) { bc = null; }
        }

        function clearTimers() {
            if (pingTimer) { clearInterval(pingTimer); pingTimer = null; }
            if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
            if (connectTimeout) { clearTimeout(connectTimeout); connectTimeout = null; }
        }

        function notifyStatus(status, brokerName) {
            if (!closed && typeof handlers.onStatus === 'function') handlers.onStatus(status, brokerName);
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
       SECTION D: Tactile Offline Web Audio SFX (Marker Stroke, Line Chime, Bingo!)
       ====================================================================== */
    let audioCtx = null;
    function getAudioCtx() {
        if (typeof window === 'undefined') return null;
        if (!audioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (Ctx) audioCtx = new Ctx();
        }
        if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        return audioCtx;
    }

    function isMuted() {
        return typeof app !== 'undefined' && Boolean(app.isMuted);
    }

    function playTone(freq, dur, type = 'sine', gainVal = 0.08, delay = 0) {
        if (isMuted()) return;
        const ctx = getAudioCtx();
        if (!ctx) return;
        const t = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.exponentialRampToValueAtTime(gainVal, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.02);
    }

    function playMarkerStroke() {
        playTone(420, 0.08, 'triangle', 0.09, 0);
        playTone(620, 0.07, 'sine', 0.06, 0.045);
    }

    function playLineChime(lineNum) {
        const base = 523.25 * Math.pow(1.06, Math.min(6, lineNum));
        playTone(base, 0.14, 'triangle', 0.095, 0);
        playTone(base * 1.25, 0.16, 'triangle', 0.095, 0.08);
        playTone(base * 1.5, 0.22, 'sine', 0.09, 0.16);
    }

    function playBingoFanfare() {
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => playTone(f, 0.26, 'triangle', 0.1, i * 0.085));
    }

    function playEmotePop() {
        playTone(720, 0.08, 'sine', 0.06, 0);
        playTone(980, 0.1, 'sine', 0.06, 0.06);
    }

    /* ======================================================================
       SECTION E: Runtime State & Dual-Engine Walkie-Talkie Voice Intercom
       ====================================================================== */
    let containerEl = null;
    let mounted = false;
    let transport = null;
    let botTimer = null;
    let helloTimer = null;

    // Bulletproof Multi-Round Dual-Engine Walkie-Talkie handles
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
        gridSize: 5,            // 5 (B-I-N-G-O, 1..25) or 4 (B-I-N-G, 1..16)
        roomCode: '',
        joinInput: '',
        myClientId: 'bg_' + Math.random().toString(36).slice(2, 10),
        roomJoinedAt: 0,
        mySlot: 0,
        connStatus: 'idle',
        brokerName: '',
        peerConnected: false,
        players: [],            // [{ clientId, joinedAt, name, avatar, photo, color, ring, markBg, score, linesCount, revealedBoard }]
        localPlayerCount: 2,    // 2..4 on same device with privacy curtain!
        localExtraNames: ['بابا', 'ماما', 'ضيف'],
        localExtraAvatars: ['👨🏽', '👩🏽', '🦁'],
        localBoards: [],        // Separate secret board per slot in local/bot mode
        localPrivacyGate: false, // True between turns in same-device mode so next player taps to reveal!
        myBoard: [],            // My secret N×N array of integers 1..(N*N)
        swapMode: false,
        swapSelectedIdx: -1,
        calledNumbers: [],      // Ordered list of called numbers (shared identically across all players!)
        lastCall: null,         // { num, callerSlot, callerName }
        hintNum: -1,
        starterSlot: 0,
        turn: 0,
        callSeq: 0,
        winnerSlots: [],        // Array of winning slot indices (1 winner, or 2+ on simultaneous Bingo!)
        showRevealModal: false, // End-of-round secret boards reveal view!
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
        if (activeRecStream) { try { activeRecStream.getTracks().forEach(t => t.stop()); } catch (e) {} activeRecStream = null; }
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
        const timerEl = containerEl.querySelector('#bg-rec-timer');
        if (timerEl) timerEl.textContent = `${formatVoiceTimer(elapsedSec)} / ${formatVoiceTimer(MAX_VOICE_SECONDS)}`;
        const bars = containerEl.querySelectorAll('#bg-voice-bars span');
        if (bars.length > 0) {
            let level = 0.25;
            if (recAnalyser) {
                const buf = new Uint8Array(recAnalyser.fftSize);
                recAnalyser.getByteTimeDomainData(buf);
                let sumSq = 0;
                for (let i = 0; i < buf.length; i++) {
                    const v = (buf[i] - 128) / 128;
                    sumSq += v * v;
                }
                level = Math.min(1, Math.sqrt(sumSq / buf.length) * 3.8);
            }
            bars.forEach((b, i) => {
                const wave = 0.45 + 0.55 * Math.abs(Math.sin(Date.now() * 0.012 + i * 0.9));
                b.style.height = `${Math.round(5 + Math.max(0.18, level) * wave * 18)}px`;
            });
        }
        if (elapsedSec >= MAX_VOICE_SECONDS) stopVoiceRecording(true);
    }

    async function startVoiceRecording() {
        if (state.mode !== 'online' || !state.peerConnected || state.voice.recording) return;
        stopActivePlayback();
        unlockVoiceAudio();
        state.voice.errorMsg = '';

        if (typeof navigator === 'undefined' || !navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function' || typeof MediaRecorder === 'undefined') {
            state.voice.errorMsg = '⚠️ المتصفح لا يدعم التسجيل الصوتي هنا — جرّب فتح اللعبة في Chrome أو Safari.';
            renderVoicePanel();
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }
            });
            activeRecStream = stream;
            const mime = pickBestAudioMimeType(MediaRecorder);
            const opts = { audioBitsPerSecond: 24000 };
            if (mime) opts.mimeType = mime;

            let recorder;
            try { recorder = new MediaRecorder(stream, opts); }
            catch (e) { recorder = new MediaRecorder(stream); }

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
            } catch (e) {}

            recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) recChunks.push(ev.data); };
            recorder.onstop = () => {
                const durationSec = Math.max(0.4, (Date.now() - recStartMs) / 1000);
                const actualMime = (recorder.mimeType || mime || 'audio/webm').split(',')[0].trim();
                const chunksCopy = recChunks.slice();
                const shouldSend = recShouldSend;
                recChunks = [];
                activeRecorder = null;
                releaseMicHardware();
                state.voice.recording = false;
                state.voice.recSeconds = 0;
                broadcastVoiceTyping(false);

                if (!shouldSend || chunksCopy.length === 0) { renderVoicePanel(); return; }
                const blob = new Blob(chunksCopy, { type: actualMime });
                if (blob.size < 180) {
                    state.voice.errorMsg = '🎤 المقطع قصير جداً — اضغط وتكلّم ثم اضغط إرسال.';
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
            state.voice.errorMsg = '🎤 الرجاء السماح بالمايكروفون من المتصفح لتتمكّني من التحدث مع العائلة!';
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
        state.gridSize = state.profile.gridSize;
    }

    function saveProfile() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.profile)); } catch (e) {}
    }

    function getTheme() {
        return BOARD_THEMES.find(t => t.id === state.profile.themeId) || BOARD_THEMES[0];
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
        return `${window.location.origin}${window.location.pathname}?game=bingo&room=${encodeURIComponent(state.roomCode)}`;
    }

    function addLogEvent(text) {
        state.logEvents.unshift(text);
        if (state.logEvents.length > 5) state.logEvents.pop();
        renderMatchSidebarStatus();
    }

    function spawnFloatingEmote(icon, text, fromName) {
        const id = 'em_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
        state.floatingEmotes.push({ id, icon, text, fromName });
        while (state.floatingEmotes.length > 2) state.floatingEmotes.shift();
        playEmotePop();
        renderFloatingEmotes();
        setTimeout(() => {
            state.floatingEmotes = state.floatingEmotes.filter(e => e.id !== id);
            renderFloatingEmotes();
        }, 2600);
    }

    /* ======================================================================
       SECTION F: Smart 2–4 Player Auto-Match Rooms & Secret Bingo Gameplay
       ====================================================================== */
    function makePlayerEntry(slotIdx, info = {}) {
        const pal = PLAYER_PALETTES[slotIdx % PLAYER_PALETTES.length];
        return {
            clientId: info.clientId || '',
            joinedAt: Number.isFinite(Number(info.joinedAt)) ? Number(info.joinedAt) : 0,
            name: String(info.name || pal.defaultName).trim().slice(0, 18) || pal.defaultName,
            avatar: AVATARS.includes(info.avatar) ? info.avatar : (info.avatar === '🤖' ? '🤖' : pal.defaultAvatar),
            photo: info.photo || '',
            color: pal.color,
            ring: pal.ring,
            markBg: pal.markBg,
            score: Math.max(0, parseInt(info.score, 10) || 0),
            linesCount: Math.max(0, parseInt(info.linesCount, 10) || 0),
            revealedBoard: Array.isArray(info.revealedBoard) ? info.revealedBoard.slice() : null
        };
    }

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
    }

    function resetRoundState(starterSlot = 0) {
        if (botTimer) { clearTimeout(botTimer); botTimer = null; }
        stopActivePlayback();
        state.voice.needsTapId = null;
        state.voice.peerRecording = false;
        state.voice.peerRecordingName = '';
        state.voice.errorMsg = '';
        unlockVoiceAudio();

        state.calledNumbers = [];
        state.lastCall = null;
        state.hintNum = -1;
        state.swapMode = false;
        state.swapSelectedIdx = -1;
        state.callSeq = 0;
        state.winnerSlots = [];
        state.showRevealModal = false;
        state.localPrivacyGate = false;
        state.logEvents = [];

        for (const p of state.players) {
            p.linesCount = 0;
            p.revealedBoard = null;
        }

        const safeStarter = state.players.length > 0 ? (Math.max(0, parseInt(starterSlot, 10) || 0) % state.players.length) : 0;
        state.starterSlot = safeStarter;
        state.turn = safeStarter;

        if (state.mode === 'online') {
            state.myBoard = generateBingoBoard(state.gridSize);
        } else {
            state.localBoards = state.players.map(() => generateBingoBoard(state.gridSize));
            state.myBoard = state.localBoards[0];
        }
    }

    function getActiveDisplayBoard() {
        if (state.mode === 'online') return state.myBoard;
        if (state.mode === 'bot') return state.localBoards[0] || state.myBoard;
        return state.localBoards[state.turn] || state.localBoards[0] || state.myBoard;
    }

    function startLocalOrBotMatch(mode) {
        closeTransport(true);
        state.mode = mode;
        state.gridSize = sanitizeGridSize(state.profile.gridSize);
        state.mySlot = 0;
        state.peerConnected = true;
        state.roomCode = '';

        const list = [
            makePlayerEntry(0, {
                name: state.profile.playerName || 'ميرنا',
                avatar: state.profile.avatar || '👧🏽',
                photo: state.profile.photoDataUrl || ''
            })
        ];
        if (mode === 'bot') {
            list.push(makePlayerEntry(1, { name: 'الروبوت الذكي', avatar: '🤖', photo: '' }));
        } else {
            const count = Math.max(2, Math.min(MAX_PLAYERS, parseInt(state.localPlayerCount, 10) || 2));
            for (let i = 1; i < count; i++) {
                const pal = PLAYER_PALETTES[i % PLAYER_PALETTES.length];
                list.push(makePlayerEntry(i, {
                    name: state.localExtraNames[i - 1] || pal.defaultName,
                    avatar: state.localExtraAvatars[i - 1] || pal.defaultAvatar,
                    photo: ''
                }));
            }
        }
        state.players = list;
        resetRoundState(0);
        state.screen = 'playing';
        addLogEvent(`🎯 بدأت جولة بينغو (${toArabicDigits(state.gridSize)}×${toArabicDigits(state.gridSize)})! دور ${state.players[0].name}`);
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
            peer: getMyBroadcastProfile(),
            gridSize: state.gridSize
        });
    }

    /**
     * Smart Dual-Entry Online Room:
     * 1) Shared Room Code: openOnlineRoom('2026') or openOnlineRoom(false, '2026')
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
            state.copyFeedback = 'أدخلوا رقم الغرفة أولاً (٣ إلى ٦ أرقام، مثلاً 2026)';
            renderFull();
            return;
        }

        state.mode = 'online';
        state.gridSize = sanitizeGridSize(state.profile.gridSize);
        state.roomCode = code;
        state.joinInput = code;
        state.profile.lastRoomCode = code;
        saveProfile();
        state.roomJoinedAt = Date.now();
        state.mySlot = 0;
        state.peerConnected = false;
        state.connStatus = 'connecting';
        state.copyFeedback = '';

        state.players = [
            makePlayerEntry(0, {
                clientId: state.myClientId,
                joinedAt: state.roomJoinedAt,
                name: state.profile.playerName || 'بابا',
                avatar: state.profile.avatar || '👨🏽',
                photo: state.profile.photoDataUrl || ''
            })
        ];

        resetRoundState(0);
        state.screen = 'playing';
        addLogEvent(explicitRandom
            ? `🌐 تم إنشاء غرفة بينغو ${toArabicDigits(code)} — شارك الرابط أو الرقم مع العائلة!`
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
            gridSize: state.gridSize,
            players: state.players.map((p, idx) => ({
                clientId: p.clientId,
                joinedAt: p.joinedAt,
                name: p.name,
                avatar: p.avatar,
                photo: (idx === state.mySlot) ? (state.profile.sharePhotoInRoom ? p.photo : '') : (p.photo || ''),
                score: p.score,
                linesCount: p.linesCount,
                revealedBoard: state.winnerSlots.length > 0 ? p.revealedBoard : null
            })),
            calledNumbers: state.calledNumbers,
            lastCall: state.lastCall,
            starterSlot: state.starterSlot,
            turn: state.turn,
            callSeq: state.callSeq,
            winnerSlots: state.winnerSlots
        };
    }

    function applyMergedRoster(roster) {
        const byId = new Map(state.players.map(p => [p.clientId, p]));
        const myLocalPhoto = state.profile.photoDataUrl || '';
        state.players = roster.map((r, idx) => {
            const prev = byId.get(r.clientId);
            const isMe = r.clientId === state.myClientId;
            return makePlayerEntry(idx, {
                clientId: r.clientId,
                joinedAt: r.joinedAt,
                name: r.name,
                avatar: r.avatar,
                photo: isMe ? myLocalPhoto : (r.photo || (prev ? prev.photo : '')),
                score: prev ? prev.score : 0,
                linesCount: prev ? prev.linesCount : 0,
                revealedBoard: prev ? prev.revealedBoard : null
            });
        });
        const myIdx = state.players.findIndex(p => p.clientId === state.myClientId);
        state.mySlot = myIdx >= 0 ? myIdx : 0;
        state.peerConnected = state.players.length >= 2;
        if (state.turn >= state.players.length) state.turn = 0;
    }

    function handleRoomFullNotice(maxP) {
        closeTransport(false);
        state.screen = 'lobby';
        state.copyFeedback = `⚠️ هذه الغرفة مكتملة حالياً (${toArabicDigits(maxP)}/${toArabicDigits(maxP)} لاعبين) — جرّبوا رقم غرفة آخر!`;
        renderFull();
    }

    function applyRemoteSnapshot(snap) {
        if (!snap || !Array.isArray(snap.players) || snap.players.length < 2) return false;
        const myIdx = snap.players.findIndex(p => p.clientId === state.myClientId);
        if (myIdx < 0) {
            if (snap.players.length < MAX_PLAYERS) sendHelloPacket(false);
            else handleRoomFullNotice(MAX_PLAYERS);
            return false;
        }

        const nextSize = sanitizeGridSize(snap.gridSize || 5);
        if (nextSize !== state.gridSize || !isValidBingoBoard(state.myBoard, nextSize)) {
            state.gridSize = nextSize;
            state.myBoard = generateBingoBoard(nextSize);
        }

        const myLocalPhoto = state.profile.photoDataUrl || '';
        const prevCount = state.players.length;
        state.players = snap.players.slice(0, MAX_PLAYERS).map((sp, idx) => makePlayerEntry(idx, {
            clientId: sp.clientId,
            joinedAt: sp.joinedAt,
            name: sp.name,
            avatar: sp.avatar,
            photo: idx === myIdx ? myLocalPhoto : (sp.photo || ''),
            score: sp.score,
            linesCount: sp.linesCount,
            revealedBoard: Array.isArray(sp.revealedBoard) ? sp.revealedBoard : (state.players[idx]?.revealedBoard || null)
        }));
        state.mySlot = myIdx;
        state.peerConnected = state.players.length >= 2;
        state.calledNumbers = Array.isArray(snap.calledNumbers) ? snap.calledNumbers.slice() : [];
        state.lastCall = snap.lastCall || null;
        state.starterSlot = Math.max(0, parseInt(snap.starterSlot, 10) || 0) % state.players.length;
        state.turn = Math.max(0, parseInt(snap.turn, 10) || 0) % state.players.length;
        state.callSeq = Math.max(0, parseInt(snap.callSeq, 10) || 0);
        state.winnerSlots = Array.isArray(snap.winnerSlots) ? snap.winnerSlots.slice() : [];

        // Re-evaluate my secret board's exact lines against synced calledNumbers
        const myEval = evaluateBingoBoard(state.myBoard, state.calledNumbers, state.gridSize);
        state.players[state.mySlot].linesCount = myEval.count;

        if (state.players.length > prevCount && prevCount >= 2) {
            const newest = state.players[state.players.length - 1];
            spawnFloatingEmote('🎉', `انضم ${newest.name} إلى الغرفة (${toArabicDigits(state.players.length)} لاعبين)!`, newest.name);
        }
        return true;
    }

    function broadcastMyProgress(seq, shareBoard = false) {
        if (state.mode !== 'online' || !transport) return;
        const ev = evaluateBingoBoard(state.myBoard, state.calledNumbers, state.gridSize);
        if (state.players[state.mySlot]) {
            state.players[state.mySlot].linesCount = ev.count;
            if (shareBoard) state.players[state.mySlot].revealedBoard = state.myBoard.slice();
        }
        transport.send({
            type: 'PROGRESS',
            room: state.roomCode,
            clientId: state.myClientId,
            slot: state.mySlot,
            seq,
            linesCount: ev.count,
            isBingo: ev.isBingo,
            revealedBoard: (shareBoard || ev.isBingo) ? state.myBoard.slice() : null
        });
    }

    function finalizeWinners(winSlots) {
        if (!Array.isArray(winSlots) || winSlots.length === 0) return;
        const alreadyWon = state.winnerSlots.length > 0;
        const unique = Array.from(new Set(winSlots.filter(s => s >= 0 && s < state.players.length)));
        if (unique.length === 0) return;

        state.winnerSlots = unique;
        if (!alreadyWon) {
            for (const s of unique) state.players[s].score++;
            state.profile.gamesPlayed++;
            const isMyWin = (state.mode === 'online' && unique.includes(state.mySlot)) ||
                            (state.mode !== 'online' && unique.includes(0));
            if (isMyWin) state.profile.wins++;
            saveProfile();
            playBingoFanfare();
            if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
                try { app.addReward(isMyWin ? 3 : 1, isMyWin ? 40 : 15); } catch (e) {}
            }
            if (typeof Utils !== 'undefined' && typeof Utils.triggerConfetti === 'function') {
                try { Utils.triggerConfetti(); } catch (e) {}
            }
            const names = unique.map(s => state.players[s].name).join(' و ');
            addLogEvent(`🏆 بينغو!! فاز ${names}!`);

            // Reveal ALL secret boards cleanly for post-round fun!
            if (state.mode === 'online') {
                if (state.players[state.mySlot]) state.players[state.mySlot].revealedBoard = state.myBoard.slice();
                broadcastMyProgress(state.callSeq, true);
                if (state.mySlot === 0 && transport) {
                    transport.send({ type: 'SYNC_STATE', room: state.roomCode, snapshot: buildSyncSnapshot() });
                }
            } else {
                state.players.forEach((p, idx) => { p.revealedBoard = (state.localBoards[idx] || []).slice(); });
            }
        }
        renderBoardArea();
        renderMatchSidebarStatus();
    }

    function canCurrentPlayerCall() {
        if (state.screen !== 'playing') return false;
        if (state.winnerSlots.length > 0 || state.localPrivacyGate) return false;
        if (state.mode === 'online') return state.peerConnected && state.turn === state.mySlot;
        if (state.mode === 'bot') return state.turn === 0;
        return true;
    }

    function triggerCallNumber(num) {
        if (!canCurrentPlayerCall()) return false;
        const n = Math.floor(Number(num));
        const maxVal = state.gridSize * state.gridSize;
        if (!Number.isInteger(n) || n < 1 || n > maxVal) return false;
        if (state.calledNumbers.includes(n)) return false;

        const callerSlot = state.turn;
        const nextSeq = state.callSeq + 1;
        state.swapMode = false;
        state.swapSelectedIdx = -1;
        state.hintNum = -1;

        if (state.mode === 'online' && transport) {
            transport.send({
                type: 'CALL_NUM',
                room: state.roomCode,
                seq: nextSeq,
                slot: callerSlot,
                num: n
            });
        }
        applyCalledNumber(n, callerSlot, nextSeq);
        return true;
    }

    function applyCalledNumber(num, callerSlot, seq) {
        if (state.calledNumbers.includes(num) || state.winnerSlots.length > 0) return;
        state.callSeq = Math.max(state.callSeq, seq);
        state.calledNumbers.push(num);
        const callerName = state.players[callerSlot]?.name || 'لاعب';
        state.lastCall = { num, callerSlot, callerName };
        state.swapMode = false;
        state.swapSelectedIdx = -1;
        state.hintNum = -1;

        playMarkerStroke();
        addLogEvent(`🎯 ${callerName} اختار الرقم ${num}`);

        if (state.mode === 'online') {
            const prevMyLines = state.players[state.mySlot]?.linesCount || 0;
            const myEval = evaluateBingoBoard(state.myBoard, state.calledNumbers, state.gridSize);
            if (state.players[state.mySlot]) state.players[state.mySlot].linesCount = myEval.count;

            if (myEval.count > prevMyLines && !myEval.isBingo) {
                playLineChime(myEval.count);
                const letter = (state.gridSize === 5 ? BINGO_LETTERS_5 : BINGO_LETTERS_4)[Math.min(state.gridSize - 1, myEval.count - 1)];
                spawnFloatingEmote('✨', `اكتمل خط جديد! أضاء حرف ${letter}!`, state.players[state.mySlot]?.name || '');
            }

            if (myEval.isBingo) {
                if (state.players[state.mySlot]) state.players[state.mySlot].revealedBoard = state.myBoard.slice();
                broadcastMyProgress(state.callSeq, true);
                if (transport) {
                    transport.send({
                        type: 'WIN_CLAIM',
                        room: state.roomCode,
                        slot: state.mySlot,
                        seq: state.callSeq,
                        revealedBoard: state.myBoard.slice()
                    });
                }
                finalizeWinners([state.mySlot]);
                return;
            }

            // Advance turn & broadcast live B-I-N-G-O progress count (WITHOUT leaking secret board!)
            state.turn = (callerSlot + 1) % Math.max(1, state.players.length);
            broadcastMyProgress(state.callSeq, false);
            renderBoardArea();
            renderMatchSidebarStatus();
            return;
        }

        // Local or Bot mode: evaluate ALL players' secret boards simultaneously!
        const winnersNow = [];
        for (let i = 0; i < state.players.length; i++) {
            const prevLines = state.players[i].linesCount || 0;
            const ev = evaluateBingoBoard(state.localBoards[i], state.calledNumbers, state.gridSize);
            state.players[i].linesCount = ev.count;
            if (ev.count > prevLines && !ev.isBingo && i === (state.mode === 'bot' ? 0 : callerSlot)) {
                playLineChime(ev.count);
            }
            if (ev.isBingo) winnersNow.push(i);
        }

        if (winnersNow.length > 0) {
            finalizeWinners(winnersNow);
            return;
        }

        state.turn = (callerSlot + 1) % state.players.length;
        if (state.mode === 'local') {
            // Brief privacy curtain so players on one tablet don't peek at each other's secret boards!
            state.localPrivacyGate = true;
        }
        renderBoardArea();
        renderMatchSidebarStatus();

        // Trigger smart bot move cleanly
        if (state.mode === 'bot' && state.turn === 1 && state.winnerSlots.length === 0) {
            botTimer = setTimeout(() => {
                if (mounted && state.screen === 'playing' && state.mode === 'bot' && state.turn === 1 && state.winnerSlots.length === 0) {
                    const botNum = chooseBotBingoNumber(state.localBoards[1], state.calledNumbers, state.gridSize, state.profile.botLevel);
                    if (botNum > 0) applyCalledNumber(botNum, 1, state.callSeq + 1);
                }
            }, 680);
        }
    }

    function handleRemoteMessage(msg) {
        if (!msg || msg.room !== state.roomCode) return;

        if (msg.type === 'HELLO' || msg.type === 'HELLO_ACK') {
            const peer = msg.peer;
            if (!peer || !peer.clientId || peer.clientId === state.myClientId) return;

            if (state.callSeq > 0) {
                if (state.mySlot !== 0) return;
                const existingIdx = state.players.findIndex(p => p.clientId === peer.clientId);
                if (existingIdx >= 0) {
                    state.players[existingIdx].name = String(peer.name || state.players[existingIdx].name).slice(0, 18);
                    if (AVATARS.includes(peer.avatar)) state.players[existingIdx].avatar = peer.avatar;
                    if (peer.photo) state.players[existingIdx].photo = peer.photo;
                    transport.send({ type: 'SYNC_STATE', room: state.roomCode, snapshot: buildSyncSnapshot() });
                    renderMatchSidebarStatus();
                    return;
                }
                if (state.players.length >= MAX_PLAYERS) {
                    transport.send({ type: 'ROOM_FULL', room: state.roomCode, targetClientId: peer.clientId, maxPlayers: MAX_PLAYERS });
                    return;
                }
                const added = makePlayerEntry(state.players.length, {
                    clientId: peer.clientId,
                    joinedAt: peer.joinedAt || Date.now(),
                    name: peer.name,
                    avatar: peer.avatar,
                    photo: peer.photo || ''
                });
                state.players.push(added);
                state.peerConnected = true;
                spawnFloatingEmote('🎉', `انضم ${added.name} إلى الغرفة (${toArabicDigits(state.players.length)} لاعبين)!`, added.name);
                addLogEvent(`🎉 ${added.name} انضم للعبة الآن!`);
                transport.send({ type: 'SYNC_STATE', room: state.roomCode, snapshot: buildSyncSnapshot() });
                renderMatchSidebarStatus();
                return;
            }

            const currentRoster = state.players.map(p => ({
                clientId: p.clientId,
                joinedAt: p.joinedAt,
                name: p.name,
                avatar: p.avatar,
                photo: p.photo
            }));
            const merged = mergeRoomRoster(currentRoster, peer, MAX_PLAYERS);
            if (merged.full) {
                if (state.mySlot === 0) {
                    transport.send({ type: 'ROOM_FULL', room: state.roomCode, targetClientId: peer.clientId, maxPlayers: MAX_PLAYERS });
                }
                return;
            }
            const prevCount = state.players.length;
            applyMergedRoster(merged.roster);

            if (merged.isNew) {
                spawnFloatingEmote('🎉', `انضم ${peer.name || 'لاعب'} إلى الغرفة (${toArabicDigits(state.players.length)} لاعبين)!`, peer.name || '');
                addLogEvent(`🎉 ${peer.name || 'لاعب'} جاهز لتحدّي بينغو الآن!`);
            }
            if (msg.type === 'HELLO') sendHelloPacket(true);
            if (state.mySlot === 0 && (merged.isNew || state.players.length !== prevCount || msg.type === 'HELLO')) {
                transport.send({ type: 'SYNC_STATE', room: state.roomCode, snapshot: buildSyncSnapshot() });
            }
            renderBoardArea();
            renderMatchSidebarStatus();
        } else if (msg.type === 'SYNC_STATE') {
            if (msg.snapshot && (msg.snapshot.callSeq >= state.callSeq || (msg.snapshot.players && msg.snapshot.players.length > state.players.length))) {
                const applied = applyRemoteSnapshot(msg.snapshot);
                if (applied) {
                    if (state.callSeq === 0) {
                        addLogEvent(`🟢 متصلون (${toArabicDigits(state.players.length)} لاعبين)! دور ${state.players[state.turn].name}`);
                    }
                    renderBoardArea();
                    renderMatchSidebarStatus();
                }
            }
        } else if (msg.type === 'ROOM_FULL') {
            if (msg.targetClientId === state.myClientId) {
                handleRoomFullNotice(msg.maxPlayers || MAX_PLAYERS);
            }
        } else if (msg.type === 'LEAVE') {
            if (msg.name) addLogEvent(`👋 غادر ${msg.name} الغرفة.`);
        } else if (msg.type === 'CALL_NUM') {
            if (msg.seq <= state.callSeq) return;
            state.peerConnected = true;
            applyCalledNumber(msg.num, msg.slot, msg.seq);
        } else if (msg.type === 'PROGRESS') {
            const idx = state.players.findIndex(p => p.clientId === msg.clientId);
            if (idx >= 0) {
                state.players[idx].linesCount = Math.max(0, Math.min(state.gridSize * 2 + 2, parseInt(msg.linesCount, 10) || 0));
                if (Array.isArray(msg.revealedBoard) && isValidBingoBoard(msg.revealedBoard, state.gridSize)) {
                    state.players[idx].revealedBoard = msg.revealedBoard.slice();
                }
                if (msg.isBingo && state.winnerSlots.length === 0) {
                    finalizeWinners([idx]);
                    return;
                }
                renderMatchSidebarStatus();
                if (state.showRevealModal) renderBoardArea();
            }
        } else if (msg.type === 'WIN_CLAIM') {
            const winSlot = parseInt(msg.slot, 10);
            if (winSlot >= 0 && winSlot < state.players.length) {
                if (Array.isArray(msg.revealedBoard) && isValidBingoBoard(msg.revealedBoard, state.gridSize)) {
                    state.players[winSlot].revealedBoard = msg.revealedBoard.slice();
                }
                if (state.winnerSlots.length === 0) {
                    finalizeWinners([winSlot]);
                } else {
                    if (!state.winnerSlots.includes(winSlot) && msg.seq === state.callSeq) {
                        state.winnerSlots.push(winSlot);
                        state.players[winSlot].score++;
                    }
                    renderBoardArea();
                    renderMatchSidebarStatus();
                }
            }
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
            const nextStarter = Math.max(0, parseInt(msg.starterSlot, 10) || 0) % Math.max(1, state.players.length);
            resetRoundState(nextStarter);
            addLogEvent(`🔁 جولة جديدة بلوحات سرية جديدة! يبدأ ${state.players[nextStarter]?.name || ''}`);
            spawnFloatingEmote('🎯', 'لوحات سرية جديدة — بالتوفيق!', '');
            renderBoardArea();
            renderMatchSidebarStatus();
        }
    }

    function requestRematch() {
        const nextStarter = (state.starterSlot + 1) % Math.max(1, state.players.length);
        resetRoundState(nextStarter);
        addLogEvent(`🔁 جولة جديدة بلوحات سرية جديدة! يبدأ ${state.players[nextStarter]?.name || ''}`);
        if (state.mode === 'online' && transport) {
            transport.send({ type: 'REMATCH', room: state.roomCode, starterSlot: nextStarter });
        }
        renderBoardArea();
        renderMatchSidebarStatus();
        if (state.mode === 'bot' && state.turn === 1) {
            botTimer = setTimeout(() => {
                if (mounted && state.screen === 'playing' && state.mode === 'bot' && state.turn === 1 && state.winnerSlots.length === 0) {
                    const botNum = chooseBotBingoNumber(state.localBoards[1], state.calledNumbers, state.gridSize, state.profile.botLevel);
                    if (botNum > 0) applyCalledNumber(botNum, 1, state.callSeq + 1);
                }
            }, 680);
        }
    }

    function sendEmote(emoteId) {
        const em = QUICK_EMOTES.find(e => e.id === emoteId);
        if (!em) return;
        const activeP = state.mode === 'online' ? state.players[state.mySlot] : state.players[state.turn];
        const senderName = activeP ? activeP.name : state.profile.playerName;
        spawnFloatingEmote(em.icon, em.text, senderName);
        if (state.mode === 'online' && transport) {
            transport.send({ type: 'EMOTE', room: state.roomCode, icon: em.icon, text: em.text, fromName: senderName });
        }
    }

    function triggerSoloHint() {
        if (state.mode !== 'bot' || !canCurrentPlayerCall()) return;
        const bestNum = chooseBotBingoNumber(state.localBoards[0], state.calledNumbers, state.gridSize, 'champion');
        if (bestNum > 0) {
            state.hintNum = bestNum;
            spawnFloatingEmote('💡', `جرّبي الرقم ${bestNum}!`, 'تلميح ذكي');
            renderBoardArea();
        }
    }

    /* ======================================================================
       SECTION G: Responsive Lobby, Classic Marker Card & Secret Reveal UI
       ====================================================================== */
    function escapeHtml(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function renderMiniBingoBadges(linesCount, gridSize) {
        const letters = gridSize === 5 ? BINGO_LETTERS_5 : BINGO_LETTERS_4;
        return letters.map((ch, idx) => `
            <span class="bg-mini-letter ${idx < linesCount ? 'is-lit' : ''}">${ch}</span>
        `).join('');
    }

    function renderLobbyHtml() {
        const avatarBtns = AVATARS.map(av => `
            <button type="button" class="bg-av-btn ${state.profile.avatar === av ? 'is-active' : ''}" data-bg-avatar="${av}">${av}</button>
        `).join('');

        const themeBtns = BOARD_THEMES.map(t => `
            <button type="button" class="bg-chip-btn ${state.profile.themeId === t.id ? 'is-active' : ''}" data-bg-theme="${t.id}">
                <span>${t.icon}</span><span>${escapeHtml(t.name)}</span>
            </button>
        `).join('');

        const botBtns = BOT_LEVELS.map(b => `
            <button type="button" class="bg-chip-btn ${state.profile.botLevel === b.id ? 'is-active' : ''}" data-bg-bot="${b.id}" title="${escapeHtml(b.desc)}">
                <span>${b.icon}</span><span>${escapeHtml(b.label)}</span>
            </button>
        `).join('');

        const hasPhoto = Boolean(state.profile.photoDataUrl);
        const photoPreview = hasPhoto
            ? `<img src="${state.profile.photoDataUrl}" alt="صورتكِ" class="bg-photo-thumb">`
            : `<span class="bg-photo-emoji">${state.profile.avatar}</span>`;

        const localExtrasCount = Math.max(1, Math.min(MAX_PLAYERS - 1, (parseInt(state.localPlayerCount, 10) || 2) - 1));
        const localNameInputsHtml = Array.from({ length: localExtrasCount }, (_, idx) => {
            const pal = PLAYER_PALETTES[(idx + 1) % PLAYER_PALETTES.length];
            const val = state.localExtraNames[idx] !== undefined ? state.localExtraNames[idx] : pal.defaultName;
            return `
                <div class="bg-local-field">
                    <label class="bg-label" for="bg-local-p-${idx}">اسم اللاعب ${toArabicDigits(idx + 2)} (${pal.defaultAvatar})</label>
                    <input id="bg-local-p-${idx}" type="text" maxlength="18" class="bg-input" data-bg-local-name="${idx}" value="${escapeHtml(val)}" placeholder="${escapeHtml(pal.defaultName)}">
                </div>
            `;
        }).join('');

        return `
            <div class="bg-lobby">
                <div class="bg-hero-card">
                    <div class="bg-hero-badge">🎯 تحدّي بينغو الأرقام السري أونلاين (٢–٤ لاعبين) + اللاسلكي الصوتي 🎙️</div>
                    <h2>بينغو الأرقام الملكية — B·I·N·G·O (1 ← 25)</h2>
                    <p>لكل لاعب <strong>لوحة سرّية مختلفة</strong> بالأرقام من ١ إلى ٢٥! اختاروا رقماً بالدور ليُشطب عند الجميع، وأول من يُكمل <strong>٥ خطوط</strong> ويضيء كلمة <strong>BINGO</strong> يفوز فوراً!</p>
                </div>

                <div class="bg-lobby-grid">
                    <!-- Column 1: Profile, Size & Visual Theme -->
                    <section class="bg-card">
                        <h3 class="bg-card-title">✨ بطاقة اللاعب وإعدادات الورقة</h3>
                        <div class="bg-identity-row">
                            <div class="bg-photo-ring">${photoPreview}</div>
                            <div class="bg-identity-fields">
                                <label class="bg-label" for="bg-name-input">الاسم على اللوحة</label>
                                <input id="bg-name-input" type="text" maxlength="18" class="bg-input" value="${escapeHtml(state.profile.playerName)}" placeholder="مثلاً: ميرنا أو بابا أو ماما">
                            </div>
                        </div>

                        <div class="bg-photo-controls">
                            <label class="bg-upload-btn">
                                <span>📷 صورة من جهازي (خاصة وآمنة)</span>
                                <input type="file" id="bg-photo-file" accept="image/*" hidden>
                            </label>
                            ${hasPhoto ? `<button type="button" class="bg-ghost-btn" data-bg-action="remove-photo">✕ إزالة</button>` : ''}
                        </div>
                        <p class="bg-privacy-note">🔒 الصورة تبقى على جهازكِ فقط ولا تُرفع أبداً على الإنترنت العام.</p>
                        ${hasPhoto ? `
                            <label class="bg-checkbox-row">
                                <input type="checkbox" id="bg-share-photo-toggle" ${state.profile.sharePhotoInRoom ? 'checked' : ''}>
                                <span>عرض صورتي المصغّرة لعائلتي داخل غرفتنا الخاصة فقط</span>
                            </label>
                        ` : ''}

                        <div class="bg-av-grid">${avatarBtns}</div>

                        <div class="bg-divider"></div>
                        <h4 class="bg-sub-title">📐 حجم لوحة البينغو</h4>
                        <div class="bg-size-row">
                            <button type="button" class="bg-chip-btn ${state.profile.gridSize === 5 ? 'is-active' : ''}" data-bg-size="5">
                                <span>🏆</span><span>٥×٥ الكلاسيكية (١–٢٥ · BINGO)</span>
                            </button>
                            <button type="button" class="bg-chip-btn ${state.profile.gridSize === 4 ? 'is-active' : ''}" data-bg-size="4">
                                <span>⚡</span><span>٤×٤ السريعة (١–١٦ · BING)</span>
                            </button>
                        </div>

                        <h4 class="bg-sub-title" style="margin-top:10px;">🎨 شكل الورقة والأقلام</h4>
                        <div class="bg-chip-row">${themeBtns}</div>
                    </section>

                    <!-- Column 2: Play Modes & Dual-Entry Online Family Room Hub -->
                    <section class="bg-card">
                        <h3 class="bg-card-title">🌍 كيف تودّون اللعب الآن؟</h3>
                        <div class="bg-mode-tabs">
                            <button type="button" class="bg-mode-tab ${state.mode === 'online' ? 'is-active' : ''}" data-bg-mode="online">🌍 أونلاين (٢–٤)</button>
                            <button type="button" class="bg-mode-tab ${state.mode === 'local' ? 'is-active' : ''}" data-bg-mode="local">👨‍👩‍👧 نفس الجهاز</button>
                            <button type="button" class="bg-mode-tab ${state.mode === 'bot' ? 'is-active' : ''}" data-bg-mode="bot">🤖 ضد الروبوت</button>
                        </div>

                        ${state.mode === 'online' ? `
                            <div class="bg-online-box">
                                <div class="bg-dual-method">
                                    <div class="bg-method-title">🔑 الطريقة ١: دخول مباشر بنفس رقم الغرفة</div>
                                    <p class="bg-pane-desc">اكتبوا <strong>نفس الرقم</strong> على كل الأجهزة (بابا، ميرنا، ماما...) وسيتفعّل الاتصال تلقائياً فوراً!</p>
                                    <input id="bg-room-input" type="text" inputmode="numeric" maxlength="8" class="bg-code-input" value="${escapeHtml(state.joinInput)}" placeholder="مثلاً: 2026" dir="ltr">
                                    ${state.copyFeedback ? `<div class="bg-inline-warn">${escapeHtml(state.copyFeedback)}</div>` : ''}
                                    <button type="button" class="bg-primary-btn" data-bg-action="join-room">🚀 دخول الغرفة بهذا الرقم الآن</button>
                                </div>

                                <div class="bg-or-divider"><span>أو</span></div>

                                <div class="bg-dual-method">
                                    <div class="bg-method-title">📲 الطريقة ٢: غرفة جديدة + رابط دعوة واتساب</div>
                                    <button type="button" class="bg-invite-create-btn" data-bg-action="create-room">✨ إنشاء غرفة برقم عشوائي + دعوة واتساب</button>
                                </div>
                            </div>
                        ` : state.mode === 'local' ? `
                            <div class="bg-online-box">
                                <h4 class="bg-sub-title">👥 عدد اللاعبين على نفس الجهاز</h4>
                                <div class="bg-chip-row" style="margin-bottom:10px;">
                                    ${[2, 3, 4].map(n => `
                                        <button type="button" class="bg-chip-btn ${state.localPlayerCount === n ? 'is-active' : ''}" data-bg-local-count="${n}">
                                            <span>${toArabicDigits(n)} لاعبين</span>
                                        </button>
                                    `).join('')}
                                </div>
                                <div class="bg-local-grid">${localNameInputsHtml}</div>
                                <p class="bg-pane-desc" style="margin-top:10px;">مع شاشة حماية سرية بين الأدوار حتى لا يرى أي لاعب لوحة الآخر!</p>
                                <button type="button" class="bg-primary-btn" data-bg-action="start-local">🎯 ابدأ التحدّي على نفس الجهاز</button>
                            </div>
                        ` : `
                            <div class="bg-online-box">
                                <h4 class="bg-sub-title">🧠 مستوى ذكاء الروبوت</h4>
                                <div class="bg-chip-row" style="margin-bottom:12px;">${botBtns}</div>
                                <p class="bg-pane-desc">تحدّي الروبوت في سباق B·I·N·G·O! من يُكمل ٥ خطوط أولاً يفوز، مع زر تلميح ذكي 💡!</p>
                                <button type="button" class="bg-primary-btn" data-bg-action="start-bot">🤖 ابدأ اللعب ضد الروبوت</button>
                            </div>
                        `}

                        <div class="bg-mini-rules">
                            <div><span>🔒</span><strong>لوحة سرّية</strong><small>لا أحد يرى ترتيب أرقامك</small></div>
                            <div><span>✏️</span><strong>٥ خطوط = فوز</strong><small>أفقي أو عمودي أو قُطري</small></div>
                            <div><span>👀</span><strong>كشف النهاية</strong><small>نرى لوحات الجميع بعد الفوز</small></div>
                        </div>
                    </section>
                </div>
            </div>
        `;
    }

    function renderPlayingHtml() {
        return `
            <div class="bg-match-grid">
                <!-- Board Column -->
                <div class="bg-board-col">
                    <div id="bg-turn-banner" class="bg-turn-banner"></div>
                    <div id="bg-board-stage" class="bg-board-stage"></div>
                </div>

                <!-- Sidebar: Room + Live BINGO Progress Scoreboard + Walkie-Talkie + Family Emotes + Log -->
                <aside class="bg-sidebar-col">
                    <div id="bg-conn-card"></div>
                    <div id="bg-players-card" class="bg-card"></div>
                    <div id="bg-voice-card"></div>
                    <div class="bg-card bg-emotes-card">
                        <div class="bg-card-title-sm">💌 رسائل العائلة السريعة</div>
                        <div class="bg-emote-bar">
                            ${QUICK_EMOTES.map(em => `
                                <button type="button" class="bg-emote-btn" data-bg-emote="${em.id}">
                                    <span>${em.icon}</span><span>${escapeHtml(em.text)}</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                    <div id="bg-log-card" class="bg-card"></div>
                </aside>
            </div>
        `;
    }

    function renderRevealBoardsHtml() {
        const calledSet = new Set(state.calledNumbers);
        const n = state.gridSize;
        const letters = n === 5 ? BINGO_LETTERS_5 : BINGO_LETTERS_4;
        return `
            <div class="bg-reveal-modal">
                <div class="bg-reveal-head">
                    <h3>👀 كشف لوحات الجميع السرية!</h3>
                    <button type="button" class="bg-ghost-btn" data-bg-action="close-reveal">✕ رجوع</button>
                </div>
                <div class="bg-reveal-grid">
                    ${state.players.map((p, idx) => {
                        const board = p.revealedBoard || (state.mode === 'online' && idx === state.mySlot ? state.myBoard : null);
                        const isWinner = state.winnerSlots.includes(idx);
                        if (!board || board.length !== n * n) {
                            return `
                                <div class="bg-rev-card">
                                    <div class="bg-rev-title" style="color:${p.color}">${p.avatar} ${escapeHtml(p.name)}</div>
                                    <div class="bg-rev-wait">⏳ جاري استلام لوحة ${escapeHtml(p.name)}...</div>
                                </div>
                            `;
                        }
                        const ev = evaluateBingoBoard(board, calledSet, n);
                        return `
                            <div class="bg-rev-card ${isWinner ? 'is-winner' : ''}" style="--p-color:${p.color}">
                                <div class="bg-rev-title">
                                    <span>${p.avatar} ${escapeHtml(p.name)} ${isWinner ? '🏆' : ''}</span>
                                    <span class="bg-rev-letters">${letters.map((ch, i) => `<i class="${i < ev.count ? 'is-lit' : ''}">${ch}</i>`).join('')}</span>
                                </div>
                                <div class="bg-rev-mini-board" style="--bg-n:${n}" dir="ltr">
                                    ${board.map((num, ci) => `
                                        <span class="bg-rev-cell ${calledSet.has(num) ? 'is-marked' : ''} ${ev.completedCellSet.has(ci) ? 'is-line' : ''}">${num}</span>
                                    `).join('')}
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
                <div class="bg-modal-actions" style="margin-top:12px;">
                    <button type="button" class="bg-primary-btn" data-bg-action="rematch">🔁 جولة جديدة بلوحات جديدة!</button>
                </div>
            </div>
        `;
    }

    function renderBoardArea() {
        if (!containerEl || state.screen !== 'playing') return;
        const theme = getTheme();
        const n = state.gridSize;
        const letters = n === 5 ? BINGO_LETTERS_5 : BINGO_LETTERS_4;
        const activeP = state.players[state.turn] || state.players[0];
        const myP = state.players[state.mode === 'online' ? state.mySlot : (state.mode === 'bot' ? 0 : state.turn)] || state.players[0];
        const canCall = canCurrentPlayerCall();
        const canEditBoard = state.calledNumbers.length === 0 && state.winnerSlots.length === 0 && !state.localPrivacyGate;

        // 1. Live Turn + Last Called Number Banner
        const bannerEl = containerEl.querySelector('#bg-turn-banner');
        if (bannerEl) {
            const waitingPeer = state.mode === 'online' && !state.peerConnected;
            let text = '';
            if (state.winnerSlots.length > 0) {
                const names = state.winnerSlots.map(s => state.players[s]?.name || '').join(' و ');
                text = `🏆 بينغو!! فاز ${names}!`;
            } else if (waitingPeer) {
                text = `⏳ بانتظار دخول الطرف الثاني بنفس الرقم (${toArabicDigits(state.roomCode)})...`;
            } else if (state.localPrivacyGate) {
                text = `🙈 مرّروا الجهاز إلى ${activeP.name} — اضغط لكشف اللوحة!`;
            } else if (state.mode === 'online' && state.turn !== state.mySlot) {
                text = `⏳ دور ${activeP.name} — انتظر الرقم الذي سيختاره!`;
            } else {
                text = `✨ دور ${activeP.name} — اضغط على أي رقم لتشطبه عند الجميع!`;
            }

            const lastCallBadge = state.lastCall
                ? `<span class="bg-last-call-pill">🎯 آخر رقم: <b>${state.lastCall.num}</b></span>`
                : '';

            bannerEl.innerHTML = `
                <span class="bg-turn-dot" style="background:${activeP ? activeP.color : '#2563eb'}"></span>
                <span class="bg-turn-text">${escapeHtml(text)}</span>
                ${lastCallBadge}
                ${state.mode === 'bot' && canCall ? `<button type="button" class="bg-hint-btn" data-bg-action="hint">💡 تلميح</button>` : ''}
            `;
        }

        // 2. Main Paper Card Stage
        const stage = containerEl.querySelector('#bg-board-stage');
        if (!stage) return;

        const board = getActiveDisplayBoard();
        const calledSet = new Set(state.calledNumbers);
        const evalRes = evaluateBingoBoard(board, calledSet, n);

        // Pre-game Shuffle & Swap toolbar (locked cleanly once 1st number is called)
        const setupBarHtml = canEditBoard ? `
            <div class="bg-setup-bar">
                <button type="button" class="bg-setup-btn" data-bg-action="shuffle-board">🔀 خلط أرقامي</button>
                <button type="button" class="bg-setup-btn ${state.swapMode ? 'is-active' : ''}" data-bg-action="toggle-swap">
                    ${state.swapMode ? '✅ اختر رقمين للتبديل' : '👆 تبديل مكان رقمين'}
                </button>
                <span class="bg-secret-tag">🔒 لوحتك السرية (${escapeHtml(myP.name)})</span>
            </div>
        ` : `
            <div class="bg-setup-bar is-locked">
                <span class="bg-secret-tag">🔒 لوحة ${escapeHtml(myP.name)} السرية</span>
                <span class="bg-called-count">تم شطب ${toArabicDigits(state.calledNumbers.length)} / ${toArabicDigits(n * n)}</span>
            </div>
        `;

        // SVG glowing lines overlay for all completed rows, columns & diagonals!
        const linesSvg = `
            <svg class="bg-lines-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                ${evalRes.completedLines.map(ln => `
                    <line x1="${ln.x1}" y1="${ln.y1}" x2="${ln.x2}" y2="${ln.y2}"
                        stroke="${theme.lineStroke}" stroke-width="2.6" stroke-linecap="round" />
                `).join('')}
            </svg>
        `;

        // Overlay: Same-Device Privacy Gate OR Victory Modal OR Secret Board Reveal
        let overlayHtml = '';
        if (state.localPrivacyGate && state.winnerSlots.length === 0) {
            overlayHtml = `
                <div class="bg-match-overlay">
                    <div class="bg-modal-card is-privacy">
                        <div class="bg-win-crown">🙈🔒</div>
                        <h3>دور ${escapeHtml(activeP.name)} الآن!</h3>
                        <p>مرّروا الجهاز إلى <strong>${escapeHtml(activeP.name)}</strong> حتى لا يرى أحد لوحته السرية، ثم اضغطوا الزر:</p>
                        <button type="button" class="bg-primary-btn" data-bg-action="unlock-privacy">👀 اكشف لوحة ${escapeHtml(activeP.name)}</button>
                    </div>
                </div>
            `;
        } else if (state.winnerSlots.length > 0) {
            if (state.showRevealModal) {
                overlayHtml = `<div class="bg-match-overlay is-reveal">${renderRevealBoardsHtml()}</div>`;
            } else {
                const isTie = state.winnerSlots.length > 1;
                const winP = state.players[state.winnerSlots[0]];
                const names = state.winnerSlots.map(s => state.players[s]?.name || '').join(' و ');
                overlayHtml = `
                    <div class="bg-match-overlay">
                        <div class="bg-modal-card">
                            <div class="bg-win-crown">${isTie ? '🤝🏆' : '🏆'}</div>
                            ${!isTie && winP ? `
                                <div class="bg-win-avatar" style="border-color:${winP.color}">
                                    ${winP.photo ? `<img src="${winP.photo}" alt="${escapeHtml(winP.name)}">` : `<span>${winP.avatar}</span>`}
                                </div>
                            ` : ''}
                            <h3>${isTie ? `بينغو مزدوج رائع لـ ${escapeHtml(names)}! 🎉` : `بينغو!! مبروك يا ${escapeHtml(winP.name)}! 🎉`}</h3>
                            <p>أكمل ${toArabicDigits(n)} خطوط متكاملة في ${toArabicDigits(state.calledNumbers.length)} أرقام فقط!</p>
                            <div class="bg-modal-actions">
                                <button type="button" class="bg-reveal-btn" data-bg-action="open-reveal">👀 كشف لوحات الجميع السرية!</button>
                                <button type="button" class="bg-primary-btn" data-bg-action="rematch">🔁 جولة جديدة معاً!</button>
                                <button type="button" class="bg-secondary-btn" data-bg-action="back-lobby">⚙️ الغرف والإعدادات</button>
                            </div>
                        </div>
                    </div>
                `;
            }
        }

        stage.innerHTML = `
            <div class="bg-paper-card ${theme.cardClass}" style="--p-color:${myP.color}; --p-mark-bg:${myP.markBg}; --bg-n:${n}">
                ${setupBarHtml}
                <div class="bg-grid-wrap">
                    <div class="bg-grid" dir="ltr">
                        ${board.map((num, idx) => {
                            const marked = calledSet.has(num);
                            const isLast = state.lastCall && state.lastCall.num === num;
                            const isLineCell = evalRes.completedCellSet.has(idx);
                            const isHint = state.hintNum === num && !marked;
                            const isSwapSel = state.swapMode && state.swapSelectedIdx === idx;
                            const disabled = state.swapMode
                                ? !canEditBoard
                                : (marked || !canCall);
                            return `
                                <button type="button"
                                    class="bg-cell ${marked ? 'is-marked' : ''} ${isLast ? 'is-last' : ''} ${isLineCell ? 'is-in-line' : ''} ${isHint ? 'is-hint' : ''} ${isSwapSel ? 'is-swap-sel' : ''}"
                                    data-bg-idx="${idx}" data-bg-num="${num}"
                                    ${disabled ? 'disabled' : ''}
                                    aria-label="الرقم ${num}${marked ? ' مشطوب' : ''}">
                                    <span class="bg-cell-num">${num}</span>
                                    ${marked ? '<span class="bg-marker-x" aria-hidden="true"></span>' : ''}
                                </button>
                            `;
                        }).join('')}
                    </div>
                    ${linesSvg}
                </div>
                <div class="bg-bingo-letters" dir="ltr" aria-label="تقدّم حروف بينغو">
                    ${letters.map((ch, idx) => `
                        <div class="bg-letter-tile ${idx < evalRes.count ? 'is-lit' : ''}">
                            <span>${ch}</span>
                        </div>
                    `).join('')}
                </div>
                <div id="bg-emotes-layer" class="bg-emotes-layer" aria-live="polite"></div>
                ${overlayHtml}
            </div>
        `;
        renderFloatingEmotes();
    }

    function renderFloatingEmotes() {
        const layer = containerEl && containerEl.querySelector('#bg-emotes-layer');
        if (!layer) return;
        layer.innerHTML = state.floatingEmotes.map(e => `
            <div class="bg-emote-bubble">
                <span class="bg-em-ico">${e.icon}</span>
                <span>${e.fromName ? `<strong>${escapeHtml(e.fromName)}:</strong> ` : ''}${escapeHtml(e.text)}</span>
            </div>
        `).join('');
    }

    function renderVoicePanel() {
        const host = containerEl && containerEl.querySelector('#bg-voice-card');
        if (!host) return;
        if (state.mode !== 'online') { host.innerHTML = ''; return; }

        const v = state.voice;
        const otherPlayers = state.players.filter((_, i) => i !== state.mySlot);
        const talkTarget = otherPlayers.length >= 2
            ? `العائلة (${toArabicDigits(state.players.length)} لاعبين)`
            : (otherPlayers[0]?.name || 'العائلة');

        const clipsHtml = v.clips.length > 0 ? `
            <div class="bg-voice-clips">
                ${v.clips.map(c => {
                    const isPlaying = v.playingId === c.clipId;
                    const needsTap = v.needsTapId === c.clipId;
                    const durStr = toArabicDigits(Math.max(1, Math.round(c.durationSec))) + 'ث';
                    const btnLabel = isPlaying ? '⏹️ إيقاف' : (needsTap ? '🔊 اسمع الآن' : '▶️ سماع');
                    return `
                        <div class="bg-voice-clip ${c.isMine ? 'is-mine' : ''} ${isPlaying ? 'is-playing' : ''} ${needsTap ? 'is-needs-tap' : ''}">
                            <div class="bg-vc-meta">
                                <strong>${c.isMine ? '📤 صوتك' : `🎙️ ${escapeHtml(c.fromName)}`}</strong>
                                <small>${isPlaying ? '🔊 جاري التشغيل...' : (needsTap ? 'اضغط للاستماع!' : `رسالة صوتية (${durStr})`)}</small>
                            </div>
                            <button type="button" class="bg-vc-play" data-bg-play-clip="${escapeHtml(c.clipId)}">${btnLabel}</button>
                        </div>
                    `;
                }).join('')}
            </div>
        ` : '';

        host.innerHTML = `
            <div class="bg-card bg-voice-card">
                <div class="bg-voice-head">
                    <div class="bg-card-title-sm">🎙️ اللاسلكي الصوتي العائلي</div>
                    <button type="button" class="bg-voice-mute-btn ${v.autoPlay ? '' : 'is-muted'}" data-bg-action="voice-autoplay" aria-pressed="${v.autoPlay}">
                        ${v.autoPlay ? '🔊 تشغيل تلقائي' : '🔇 متوقف'}
                    </button>
                </div>
                ${v.peerRecording ? `<div class="bg-voice-peer-badge">🎙️ رسالة صوتية جارية من ${escapeHtml(v.peerRecordingName || 'اللاعب')}...</div>` : ''}
                ${!state.peerConnected ? `
                    <div class="bg-voice-wait-note">🔒 يفتح اللاسلكي الصوتي تلقائياً فور انضمام لاعب ثانٍ للغرفة!</div>
                ` : `
                    <div class="bg-voice-controls">
                        <button type="button" id="bg-ptt-btn" class="bg-ptt-btn ${v.recording ? 'is-recording' : ''}" data-bg-action="voice-toggle">
                            ${v.recording ? '📨 إرسال الصوت للجميع!' : `🎙️ اضغط وتحدّث مع ${escapeHtml(talkTarget)}`}
                        </button>
                        ${v.recording ? `<button type="button" class="bg-ptt-cancel" data-bg-action="voice-cancel" aria-label="إلغاء التسجيل">✕</button>` : ''}
                    </div>
                    ${v.recording ? `
                        <div class="bg-rec-meter">
                            <span class="bg-rec-dot" aria-hidden="true"></span>
                            <div id="bg-voice-bars" class="bg-voice-bars" aria-hidden="true">
                                <span></span><span></span><span></span><span></span><span></span><span></span><span></span>
                            </div>
                            <span id="bg-rec-timer" class="bg-rec-timer">${formatVoiceTimer(v.recSeconds)} / ${formatVoiceTimer(MAX_VOICE_SECONDS)}</span>
                        </div>
                    ` : ''}
                    ${v.errorMsg ? `<div class="bg-voice-err">${escapeHtml(v.errorMsg)}</div>` : ''}
                    ${clipsHtml}
                `}
            </div>
        `;
    }

    function renderMatchSidebarStatus() {
        if (!containerEl || state.screen !== 'playing') return;

        // 0. Live topbar subtitle sync
        const brandSub = containerEl.querySelector('#bg-brand-sub');
        if (brandSub && state.mode === 'online') {
            brandSub.textContent = `غرفة بينغو #${state.roomCode} (${toArabicDigits(state.players.length)}/${toArabicDigits(MAX_PLAYERS)} لاعبين)`;
        }

        // 1. Online Room Card (Dual-entry + Extra Family Invite!)
        const connHost = containerEl.querySelector('#bg-conn-card');
        if (connHost) {
            if (state.mode === 'online') {
                const inviteUrl = getInviteUrl();
                const waText = encodeURIComponent(`🎯 هيا نلعب بينغو الأرقام (1–25) معاً في أكاديمية ميرنا!\n🔑 رقم الغرفة: ${state.roomCode}\n${inviteUrl}`);
                const pCount = state.players.length;
                const canAddMore = pCount < MAX_PLAYERS;
                const badge = state.peerConnected
                    ? `<span class="bg-conn-pill is-ok">🟢 متصلون (${toArabicDigits(pCount)}/${toArabicDigits(MAX_PLAYERS)})</span>`
                    : state.connStatus === 'online'
                        ? `<span class="bg-conn-pill is-wait">🟡 اكتبوا الرقم ${toArabicDigits(state.roomCode)} على باقي الأجهزة</span>`
                        : `<span class="bg-conn-pill is-wait">🔄 جاري فتح الاتصال...</span>`;
                connHost.innerHTML = `
                    <div class="bg-card bg-room-card ${state.peerConnected ? 'is-compact' : ''}">
                        <div class="bg-room-top">
                            <div>
                                <span class="bg-room-lbl">${state.peerConnected ? 'الغرفة' : 'رقم الغرفة المشترك'}</span>
                                <strong class="bg-room-code" dir="ltr">${escapeHtml(state.roomCode)}</strong>
                            </div>
                            ${badge}
                        </div>
                        ${!state.peerConnected ? `
                            <div class="bg-share-row">
                                <a class="bg-wa-btn" href="https://wa.me/?text=${waText}" target="_blank" rel="noopener">📲 دعوة عبر واتساب</a>
                                <button type="button" class="bg-copy-btn" data-bg-action="copy-invite">${state.copyFeedback || '📋 نسخ الرابط'}</button>
                            </div>
                        ` : (canAddMore ? `
                            <div class="bg-mini-invite-row">
                                <a class="bg-mini-wa" href="https://wa.me/?text=${waText}" target="_blank" rel="noopener">📲 دعوة ماما / لاعب إضافي</a>
                                <button type="button" class="bg-mini-copy" data-bg-action="copy-invite">${state.copyFeedback || '📋 نسخ'}</button>
                            </div>
                        ` : '')}
                    </div>
                `;
            } else {
                connHost.innerHTML = '';
            }
        }

        // 2. Family Players Scoreboard + Secret Live B-I-N-G-O Progress Letters!
        const pHost = containerEl.querySelector('#bg-players-card');
        if (pHost) {
            const waitingHtml = (state.mode === 'online' && state.players.length < 2) ? `
                <div class="bg-player-pill is-waiting">
                    <div class="bg-p-avatar"><span>⏳</span></div>
                    <div class="bg-p-meta">
                        <strong>بانتظار باقي العائلة...</strong>
                        <span class="bg-p-sub">حتى ٤ لاعبين معاً!</span>
                    </div>
                </div>
            ` : '';
            pHost.innerHTML = `
                <div class="bg-players-row ${state.players.length >= 3 ? 'is-family' : ''}">
                    ${state.players.map((p, idx) => `
                        <div class="bg-player-pill ${state.turn === idx && state.winnerSlots.length === 0 ? 'is-turn' : ''}" style="--p-color:${p.color}">
                            <div class="bg-p-avatar">
                                ${p.photo ? `<img src="${p.photo}" alt="${escapeHtml(p.name)}">` : `<span>${p.avatar}</span>`}
                            </div>
                            <div class="bg-p-meta">
                                <div class="bg-p-top">
                                    <strong>${escapeHtml(p.name)}${state.mode === 'online' && idx === state.mySlot ? ' (أنت)' : ''}</strong>
                                    <span class="bg-p-wins">🏆 ${toArabicDigits(p.score)}</span>
                                </div>
                                <div class="bg-mini-bingo" dir="ltr">${renderMiniBingoBadges(p.linesCount, state.gridSize)}</div>
                            </div>
                        </div>
                    `).join('')}
                    ${waitingHtml}
                </div>
            `;
        }

        // 3. Walkie-Talkie
        renderVoicePanel();

        // 4. Activity Log
        const logHost = containerEl.querySelector('#bg-log-card');
        if (logHost) {
            logHost.innerHTML = `
                <div class="bg-card-title-sm">📜 أحداث التحدّي</div>
                <ul class="bg-log-list">${state.logEvents.map(ev => `<li>${escapeHtml(ev)}</li>`).join('')}</ul>
            `;
        }
    }

    function renderFull() {
        if (!containerEl) return;
        containerEl.innerHTML = `
            <div class="bg-app">
                <header class="bg-topbar">
                    <div class="bg-topbar-start">
                        <button type="button" class="bg-exit-btn" data-bg-action="exit">
                            <span>🏠</span><span>الأكاديمية</span>
                        </button>
                        <div class="bg-brand">
                            <h1>🎯 بينغو الأرقام السري أونلاين</h1>
                            <p id="bg-brand-sub">${state.screen === 'playing' && state.mode === 'online'
                                ? `غرفة بينغو #${escapeHtml(state.roomCode)} (${toArabicDigits(state.players.length)}/${toArabicDigits(MAX_PLAYERS)} لاعبين)`
                                : 'تحدّي B·I·N·G·O (١ ← ٢٥) أونلاين مع العائلة + اللاسلكي الصوتي 🎙️'}</p>
                        </div>
                    </div>
                    <div class="bg-topbar-actions">
                        ${state.screen === 'playing' ? `
                            <button type="button" class="bg-pill-btn" data-bg-action="rematch">🔁 جولة جديدة</button>
                            <button type="button" class="bg-pill-btn" data-bg-action="back-lobby">⚙️ الغرف</button>
                        ` : ''}
                    </div>
                </header>
                ${state.screen === 'lobby' ? renderLobbyHtml() : renderPlayingHtml()}
            </div>
        `;

        if (state.screen === 'playing') {
            renderBoardArea();
            renderMatchSidebarStatus();
        }
    }

    /* ── DOM & Keyboard Event Handlers ── */
    function handleClick(ev) {
        unlockVoiceAudio();

        const avBtn = ev.target.closest('[data-bg-avatar]');
        if (avBtn) { state.profile.avatar = avBtn.dataset.bgAvatar; saveProfile(); renderFull(); return; }

        const thBtn = ev.target.closest('[data-bg-theme]');
        if (thBtn) { state.profile.themeId = thBtn.dataset.bgTheme; saveProfile(); renderFull(); return; }

        const szBtn = ev.target.closest('[data-bg-size]');
        if (szBtn) {
            state.profile.gridSize = sanitizeGridSize(szBtn.dataset.bgSize);
            state.gridSize = state.profile.gridSize;
            saveProfile();
            renderFull();
            return;
        }

        const botBtn = ev.target.closest('[data-bg-bot]');
        if (botBtn) { state.profile.botLevel = botBtn.dataset.bgBot; saveProfile(); renderFull(); return; }

        const modeBtn = ev.target.closest('[data-bg-mode]');
        if (modeBtn) { state.mode = modeBtn.dataset.bgMode; state.copyFeedback = ''; renderFull(); return; }

        const countBtn = ev.target.closest('[data-bg-local-count]');
        if (countBtn) {
            state.localPlayerCount = Math.max(2, Math.min(MAX_PLAYERS, parseInt(countBtn.dataset.bgLocalCount, 10) || 2));
            renderFull();
            return;
        }

        // Cell click: either Pre-Game Swap OR Live Call Number!
        const cellBtn = ev.target.closest('[data-bg-idx]');
        if (cellBtn && !cellBtn.disabled) {
            const idx = parseInt(cellBtn.dataset.bgIdx, 10);
            const num = parseInt(cellBtn.dataset.bgNum, 10);
            if (state.swapMode && state.calledNumbers.length === 0) {
                if (state.swapSelectedIdx < 0) {
                    state.swapSelectedIdx = idx;
                } else if (state.swapSelectedIdx === idx) {
                    state.swapSelectedIdx = -1;
                } else {
                    if (state.mode === 'online') {
                        state.myBoard = swapBoardCells(state.myBoard, state.swapSelectedIdx, idx);
                    } else {
                        const slot = state.mode === 'bot' ? 0 : state.turn;
                        state.localBoards[slot] = swapBoardCells(state.localBoards[slot], state.swapSelectedIdx, idx);
                        if (slot === 0) state.myBoard = state.localBoards[0];
                    }
                    state.swapSelectedIdx = -1;
                    playMarkerStroke();
                }
                renderBoardArea();
                return;
            }
            triggerCallNumber(num);
            return;
        }

        const emBtn = ev.target.closest('[data-bg-emote]');
        if (emBtn) { sendEmote(emBtn.dataset.bgEmote); return; }

        const playBtn = ev.target.closest('[data-bg-play-clip]');
        if (playBtn) {
            const cid = playBtn.dataset.bgPlayClip;
            if (state.voice.playingId === cid) stopActivePlayback();
            else playVoiceClip(cid, false);
            return;
        }

        const actEl = ev.target.closest('[data-bg-action]');
        if (!actEl) return;
        const act = actEl.dataset.bgAction;

        if (act === 'exit') {
            if (typeof app !== 'undefined' && typeof app.exitBingoDuel === 'function') app.exitBingoDuel();
            else if (typeof app !== 'undefined' && typeof app.goHome === 'function') app.goHome();
        } else if (act === 'remove-photo') {
            state.profile.photoDataUrl = '';
            state.profile.sharePhotoInRoom = false;
            saveProfile();
            renderFull();
        } else if (act === 'create-room') {
            openOnlineRoom(true);
        } else if (act === 'join-room') {
            const inp = containerEl.querySelector('#bg-room-input');
            state.joinInput = normalizeRoomCode(inp ? inp.value : state.joinInput);
            openOnlineRoom(false, state.joinInput);
        } else if (act === 'start-local') {
            startLocalOrBotMatch('local');
        } else if (act === 'start-bot') {
            startLocalOrBotMatch('bot');
        } else if (act === 'shuffle-board' && state.calledNumbers.length === 0) {
            if (state.mode === 'online') {
                state.myBoard = generateBingoBoard(state.gridSize);
            } else {
                const slot = state.mode === 'bot' ? 0 : state.turn;
                state.localBoards[slot] = generateBingoBoard(state.gridSize);
                if (slot === 0) state.myBoard = state.localBoards[0];
            }
            state.swapSelectedIdx = -1;
            playMarkerStroke();
            renderBoardArea();
        } else if (act === 'toggle-swap' && state.calledNumbers.length === 0) {
            state.swapMode = !state.swapMode;
            state.swapSelectedIdx = -1;
            renderBoardArea();
        } else if (act === 'unlock-privacy') {
            state.localPrivacyGate = false;
            renderBoardArea();
        } else if (act === 'open-reveal') {
            state.showRevealModal = true;
            renderBoardArea();
        } else if (act === 'close-reveal') {
            state.showRevealModal = false;
            renderBoardArea();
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
            state.copyFeedback = '✅ تم النسخ!';
            renderMatchSidebarStatus();
            setTimeout(() => { state.copyFeedback = ''; renderMatchSidebarStatus(); }, 2200);
        }
    }

    function handleInputOrChange(ev) {
        if (ev.target.id === 'bg-name-input') {
            state.profile.playerName = ev.target.value.slice(0, 18);
            saveProfile();
        } else if (ev.target.dataset && ev.target.dataset.bgLocalName !== undefined) {
            const idx = parseInt(ev.target.dataset.bgLocalName, 10);
            if (idx >= 0 && idx < MAX_PLAYERS - 1) state.localExtraNames[idx] = ev.target.value.slice(0, 18);
        } else if (ev.target.id === 'bg-room-input') {
            state.joinInput = normalizeRoomCode(ev.target.value);
        } else if (ev.target.id === 'bg-share-photo-toggle') {
            state.profile.sharePhotoInRoom = Boolean(ev.target.checked);
            saveProfile();
        } else if (ev.target.id === 'bg-photo-file' && ev.target.files && ev.target.files[0]) {
            cropPhotoFileToDataUrl(ev.target.files[0], (dataUrl) => {
                state.profile.photoDataUrl = dataUrl;
                saveProfile();
                renderFull();
            });
        }
    }

    function handleKeyDown(ev) {
        if (ev.key === 'Enter' && ev.target && ev.target.id === 'bg-room-input') {
            ev.preventDefault();
            state.joinInput = normalizeRoomCode(ev.target.value);
            openOnlineRoom(false, state.joinInput);
        }
    }

    /* ── Public Lifecycle API ── */
    function init(container, initialRoomCode = '') {
        cleanup();
        containerEl = container || (typeof document !== 'undefined' ? document.getElementById('bingo-duel-container') : null);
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
        containerEl.addEventListener('keydown', handleKeyDown);

        renderFull();
    }

    function cleanup() {
        mounted = false;
        closeTransport(true);
        if (containerEl) {
            containerEl.removeEventListener('click', handleClick);
            containerEl.removeEventListener('input', handleInputOrChange);
            containerEl.removeEventListener('change', handleInputOrChange);
            containerEl.removeEventListener('keydown', handleKeyDown);
        }
    }

    function getState() {
        const myBoard = getActiveDisplayBoard();
        const myEval = evaluateBingoBoard(myBoard, state.calledNumbers, state.gridSize);
        return {
            screen: state.screen,
            mode: state.mode,
            gridSize: state.gridSize,
            roomCode: state.roomCode,
            mySlot: state.mySlot,
            peerConnected: state.peerConnected,
            connStatus: state.connStatus,
            starterSlot: state.starterSlot,
            turn: state.turn,
            callSeq: state.callSeq,
            calledCount: state.calledNumbers.length,
            calledNumbers: state.calledNumbers.slice(),
            lastCall: state.lastCall,
            myBoard: myBoard.slice(),
            myLinesCount: myEval.count,
            winnerSlots: state.winnerSlots.slice(),
            showRevealModal: state.showRevealModal,
            localPrivacyGate: state.localPrivacyGate,
            playersCount: state.players.length,
            players: state.players.map(p => ({
                name: p.name,
                avatar: p.avatar,
                score: p.score,
                linesCount: p.linesCount,
                hasRevealedBoard: Boolean(p.revealedBoard),
                hasPhoto: Boolean(p.photo)
            })),
            floatingEmotesCount: state.floatingEmotes.length,
            voiceRecording: state.voice.recording,
            peerVoiceRecording: state.voice.peerRecording,
            voiceAutoPlay: state.voice.autoPlay,
            voiceClipsCount: state.voice.clips.length
        };
    }

    const api = {
        MAX_PLAYERS, PLAYER_PALETTES, AVATARS, QUICK_EMOTES, BOT_LEVELS, BOARD_THEMES,
        BINGO_LETTERS_5, BINGO_LETTERS_4, MQTT_BROKERS, MAX_VOICE_SECONDS, MAX_VOICE_BASE64_LEN,
        sanitizeGridSize, generateBingoBoard, isValidBingoBoard, swapBoardCells,
        getAllLineDefs, evaluateBingoBoard, chooseBotBingoNumber,
        normalizeRoomCode, generateRoomCode, cleanStoredProfile, mergeRoomRoster,
        encodeRemainingLength, decodeRemainingLength,
        buildConnectPacket, buildSubscribePacket, buildPublishPacket, buildPingReqPacket, parseMqttPackets,
        pickBestAudioMimeType, validateVoicePayload, formatVoiceTimer, base64ToUint8Array,
        init, cleanup, openOnlineRoom, startLocalOrBotMatch, triggerCallNumber, sendEmote, requestRematch,
        sendVoiceClipData, playVoiceClip, getState
    };

    if (typeof window !== 'undefined') window.BingoDuel = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    return api;
})();
