/* ==========================================================================
   Mirna Global Academy — Snakes & Ladders Online Studio
   (السلم والثعبان أونلاين — العب مع بابا أونلاين، على نفس الجهاز، أو ضد الروبوت)
   Features:
   - Real-time Online Multiplayer via zero-dependency MQTT 3.1.1 over TLS WSS
     (multi-broker automatic failover + BroadcastChannel fast-path + auto-sync)
   - Synchronized 3D Tumbling Dice & Step-by-Step Hopping Animation on BOTH screens
   - 100% Private Local Circular Photo Token Picker (never uploaded to GitHub)
   - 3 Illustrated Board Themes, 8 Ladders, 8 Friendly Animated Cartoon Snakes
   - Live Floating Heart & Emote Reactions + Optional Magic Snake Shield Quiz
   - Full Phone (320px+), Tablet & Laptop responsive support + Offline Web Audio
   ========================================================================== */

const SnakesLadders = (function () {
    'use strict';

    const STORAGE_KEY = 'mirna_snakes_ladders_v1';
    const TOPIC_PREFIX = 'mirna-academy/snakes-v1/room/';
    const BOARD_SIZE = 640; // Logical square High-DPI Canvas (10x10 => 64px per cell)
    const CELL = BOARD_SIZE / 10;

    // Multi-broker public TLS WebSocket MQTT 3.1.1 failover endpoints (zero API keys)
    const MQTT_BROKERS = [
        { name: 'EMQX Cloud',    url: 'wss://broker.emqx.io:8084/mqtt' },
        { name: 'HiveMQ Europe', url: 'wss://broker.hivemq.com:8884/mqtt' },
        { name: 'Mosquitto',     url: 'wss://test.mosquitto.org:8081/mqtt' }
    ];

    // 8 Carefully Balanced Ladders (strictly start < end, zero overlap with snakes)
    const LADDERS = [
        { from: 4,  to: 25 },
        { from: 9,  to: 31 },
        { from: 20, to: 38 },
        { from: 28, to: 50 },
        { from: 40, to: 59 },
        { from: 51, to: 67 },
        { from: 63, to: 81 },
        { from: 71, to: 91 }
    ];

    // 8 Friendly Cartoon Snakes (strictly from > to, zero overlap with ladders)
    const SNAKES = [
        { from: 17, to: 7,  body: '#10b981', belly: '#a7f3d0', spot: '#047857' },
        { from: 34, to: 14, body: '#f97316', belly: '#fed7aa', spot: '#c2410c' },
        { from: 47, to: 26, body: '#8b5cf6', belly: '#ddd6fe', spot: '#5b21b6' },
        { from: 62, to: 19, body: '#ec4899', belly: '#fbcfe8', spot: '#be185d' },
        { from: 74, to: 53, body: '#06b6d4', belly: '#a5f3fc', spot: '#0e7490' },
        { from: 87, to: 36, body: '#f43f5e', belly: '#fecdd3', spot: '#be123c' },
        { from: 93, to: 73, body: '#14b8a6', belly: '#99f6e4', spot: '#0f766e' },
        { from: 97, to: 78, body: '#a855f7', belly: '#e9d5ff', spot: '#7e22ce' }
    ];

    const LADDER_MAP = Object.fromEntries(LADDERS.map(l => [l.from, l.to]));
    const SNAKE_MAP = Object.fromEntries(SNAKES.map(s => [s.from, s.to]));

    const MAX_PLAYERS = 4;

    const PLAYER_PALETTES = [
        { color: '#2563eb', ring: '#93c5fd', defaultName: 'بابا',  defaultAvatar: '👨🏽' },
        { color: '#e11d48', ring: '#fda4af', defaultName: 'ميرنا', defaultAvatar: '👧🏽' },
        { color: '#059669', ring: '#6ee7b7', defaultName: 'ماما',  defaultAvatar: '👩🏽' },
        { color: '#7c3aed', ring: '#c4b5fd', defaultName: 'ضيف',   defaultAvatar: '🦁' }
    ];

    const AVATARS = ['👧🏽', '👩🏽', '👨🏽', '👸🏽', '🦋', '🦄', '🦸🏽‍♀️', '🐱', '🦁', '👑', '🚀', '🦊'];

    const QUICK_EMOTES = [
        { id: 'love_all',  icon: '❤️', text: 'أحبكم جميعاً!' },
        { id: 'love_dad',  icon: '💖', text: 'أحبك يا بابا!' },
        { id: 'love_mom',  icon: '💐', text: 'أحبكِ يا ماما!' },
        { id: 'love_girl', icon: '🌟', text: 'أحسنتِ يا بطلتنا!' },
        { id: 'ladder',    icon: '🪜', text: 'يا سلام.. سلّم ذهبي!' },
        { id: 'snake',     icon: '😂', text: 'أوه لا.. ثعبان ظريف!' },
        { id: 'goodluck',  icon: '🎉', text: 'حظاً سعيداً للجميع!' },
        { id: 'yourturn',  icon: '🎲', text: 'دورك الآن!' }
    ];

    const BOARD_THEMES = [
        {
            id: 'royal',
            name: 'حديقة الأكاديمية',
            icon: '👑',
            frameBg: '#163e91',
            tiles: ['#e0f2fe', '#fef9c3', '#dcfce7', '#fce7f3', '#ede9fe'],
            tileStroke: 'rgba(22, 62, 145, 0.14)',
            numColor: '#1e3a8a',
            crownBg: '#fef08a',
            startBg: '#bae6fd',
            ladderWood: '#d97706',
            ladderHi: '#fde68a',
            ladderDark: '#92400e'
        },
        {
            id: 'candy',
            name: 'مملكة الحلوى',
            icon: '🍭',
            frameBg: '#be185d',
            tiles: ['#ffe4e6', '#fef3c7', '#e0f2fe', '#f3e8ff', '#d1fae5'],
            tileStroke: 'rgba(190, 24, 93, 0.14)',
            numColor: '#831843',
            crownBg: '#fde047',
            startBg: '#fbcfe8',
            ladderWood: '#ec4899',
            ladderHi: '#fbcfe8',
            ladderDark: '#9d174d'
        },
        {
            id: 'jungle',
            name: 'غابة المغامرات',
            icon: '🌴',
            frameBg: '#065f46',
            tiles: ['#d1fae5', '#fef3c7', '#e0f2fe', '#ecfccb', '#ffedd5'],
            tileStroke: 'rgba(6, 95, 70, 0.16)',
            numColor: '#064e3b',
            crownBg: '#fde047',
            startBg: '#a7f3d0',
            ladderWood: '#b45309',
            ladderHi: '#fcd34d',
            ladderDark: '#78350f'
        }
    ];

    // Quick optional Magic Snake Shield Questions (fun Grade-3 friendly mix!)
    const SHIELD_QUESTIONS = [
        { q: 'كم يساوي ٦ × ٧ ؟', options: ['٤٢', '٣٦', '٤٨'], answer: 0 },
        { q: 'كم يساوي ٨ × ٤ ؟', options: ['٢٨', '٣٢', '٣٦'], answer: 1 },
        { q: 'كم يساوي ٩ × ٥ ؟', options: ['٤٠', '٥٤', '٤٥'], answer: 2 },
        { q: 'كم يساوي ٧ × ٧ ؟', options: ['٤٩', '٤٢', '٥٦'], answer: 0 },
        { q: 'كم يساوي ٨ × ٨ ؟', options: ['٥٦', '٦٤', '٧٢'], answer: 1 },
        { q: 'كم يساوي ٩ × ٦ ؟', options: ['٥٤', '٤٨', '٦٣'], answer: 0 },
        { q: 'ما ضمير الملكية لـ She؟ (This is ___ book)', options: ['his', 'her', 'their'], answer: 1 },
        { q: 'ما ضمير الملكية لـ He؟ (This is ___ pen)', options: ['her', 'my', 'his'], answer: 2 },
        { q: 'ما ضمير الملكية لـ We؟ (This is ___ school)', options: ['our', 'your', 'its'], answer: 0 },
        { q: 'ما ضمير الملكية لـ You؟ (This is ___ bag)', options: ['my', 'your', 'his'], answer: 1 },
        { q: 'في جملة «رَسَمَتْ ميرنا لوحةً»، أين الفاعل؟', options: ['رَسَمَتْ', 'ميرنا', 'لوحةً'], answer: 1 },
        { q: 'أيّ كلمة هي حرف جرّ؟', options: ['على', 'كبير', 'لعبَ'], answer: 0 },
        { q: 'كم دقيقة في نصف الساعة؟', options: ['١٥ دقيقة', '٣٠ دقيقة', '٤٥ دقيقة'], answer: 1 },
        { q: 'كم ضلعاً للمثلث؟', options: ['٣ أضلاع', '٤ أضلاع', '٥ أضلاع'], answer: 0 },
        { q: 'كم يساوي ٥ × ٨ ؟', options: ['٣٥', '٤٥', '٤٠'], answer: 2 },
        { q: 'ما جمع كلمة «كتاب»؟', options: ['كُتُب', 'مكاتب', 'كاتبون'], answer: 0 }
    ];

    /* ======================================================================
       SECTION A: Pure Zero-Dependency MQTT 3.1.1 Binary Codec (RFC Compliant)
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
        let multiplier = 1;
        let value = 0;
        let pos = offset;
        let encoded;
        do {
            if (pos >= buf.length) return null; // Incomplete frame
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
        for (const c of chunks) {
            out.set(c, off);
            off += c.length;
        }
        return out;
    }

    function buildConnectPacket(clientId, keepAliveSec = 30) {
        const protoName = encodeMqttString('MQTT');
        const varHeader = new Uint8Array(protoName.length + 4);
        varHeader.set(protoName, 0);
        varHeader[protoName.length] = 0x04;     // MQTT 3.1.1
        varHeader[protoName.length + 1] = 0x02; // Clean session
        varHeader[protoName.length + 2] = (keepAliveSec >> 8) & 0xff;
        varHeader[protoName.length + 3] = keepAliveSec & 0xff;

        const payload = encodeMqttString(clientId);
        const rem = new Uint8Array(encodeRemainingLength(varHeader.length + payload.length));
        return concatBytes([new Uint8Array([0x10]), rem, varHeader, payload]);
    }

    function buildSubscribePacket(packetId, topic) {
        const varHeader = new Uint8Array([(packetId >> 8) & 0xff, packetId & 0xff]);
        const topicBytes = encodeMqttString(topic);
        const qos = new Uint8Array([0x00]); // QoS 0
        const rem = new Uint8Array(encodeRemainingLength(varHeader.length + topicBytes.length + 1));
        return concatBytes([new Uint8Array([0x82]), rem, varHeader, topicBytes, qos]);
    }

    function buildPublishPacket(topic, payloadStr, retain = false) {
        const topicBytes = encodeMqttString(topic);
        const bodyBytes = strToUtf8(payloadStr);
        const headerByte = retain ? 0x31 : 0x30; // QoS 0 + optional retain
        const rem = new Uint8Array(encodeRemainingLength(topicBytes.length + bodyBytes.length));
        return concatBytes([new Uint8Array([headerByte]), rem, topicBytes, bodyBytes]);
    }

    function buildPingReqPacket() {
        return new Uint8Array([0xC0, 0x00]);
    }

    /**
     * Parses zero, one, or multiple MQTT 3.1.1 packets from a rolling Uint8Array buffer.
     * Returns { packets: [...], remainder: Uint8Array }.
     */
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
            if (offset + totalLen > buffer.length) break; // Wait for next WS chunk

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

        return {
            packets,
            remainder: offset > 0 ? buffer.slice(offset) : buffer
        };
    }

    /* ======================================================================
       SECTION B: Pure Testable Board Math, Rules & Normalization Helpers
       ====================================================================== */
    function toArabicDigits(val) {
        if (typeof AcademyCatalog !== 'undefined' && typeof AcademyCatalog.toArabicDigits === 'function') {
            return AcademyCatalog.toArabicDigits(val);
        }
        return String(val).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
    }

    function normalizeRoomCode(raw) {
        const latin = String(raw == null ? '' : raw)
            .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
            .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
            .replace(/[^0-9A-Za-z]/g, '')
            .toUpperCase()
            .slice(0, 8);
        return latin;
    }

    function generateRoomCode() {
        return String(Math.floor(1000 + Math.random() * 9000));
    }

    /**
     * Converts board square (1..100) into exact Boustrophedon row/col & canvas center (x, y).
     * Square 1 is bottom-left (rowFromBottom=0, col=0); 10 is bottom-right;
     * 11 is directly above 10 (rowFromBottom=1, col=9); 100 is top-left (rowFromBottom=9, col=0).
     */
    function squareToCoords(sq) {
        const clamped = Math.max(1, Math.min(100, Math.floor(Number(sq) || 1)));
        const idx = clamped - 1;
        const rowFromBottom = Math.floor(idx / 10);
        const posInRow = idx % 10;
        const col = (rowFromBottom % 2 === 0) ? posInRow : (9 - posInRow);
        const canvasRow = 9 - rowFromBottom;
        return {
            square: clamped,
            rowFromBottom,
            canvasRow,
            col,
            x: col * CELL + CELL / 2,
            y: canvasRow * CELL + CELL / 2
        };
    }

    /**
     * Computes deterministic move outcome for a dice roll (1..6) from current square (0..100).
     * - Square 0 means ready at start pad before first roll.
     * - Reaching >= 100 stops cleanly at 100 and wins!
     * - Rolling 6 grants a bonus turn (up to 2 consecutive bonus turns).
     */
    function computeMoveOutcome(currentPos, dice, bonusStreak = 0, shieldMode = false) {
        const from = Math.max(0, Math.min(100, Math.floor(Number(currentPos) || 0)));
        const roll = Math.max(1, Math.min(6, Math.floor(Number(dice) || 1)));
        const landing = Math.min(100, from + roll);

        let event = 'normal';
        let finalPos = landing;
        let requiresShield = false;

        if (landing === 100) {
            event = 'win';
            finalPos = 100;
        } else if (LADDER_MAP[landing]) {
            event = 'ladder';
            finalPos = LADDER_MAP[landing];
        } else if (SNAKE_MAP[landing]) {
            event = 'snake';
            finalPos = SNAKE_MAP[landing];
            requiresShield = Boolean(shieldMode);
        }

        const extraTurn = (event !== 'win') && (roll === 6) && (bonusStreak < 2);
        return {
            from,
            dice: roll,
            landing,
            finalPos,
            event,
            requiresShield,
            extraTurn,
            nextBonusStreak: extraTurn ? bonusStreak + 1 : 0
        };
    }

    function cleanStoredProfile(raw) {
        const base = {
            playerName: 'ميرنا',
            avatar: '👧🏽',
            photoDataUrl: '',
            sharePhotoInRoom: false,
            themeId: 'royal',
            shieldMode: false,
            lastRoomCode: '',
            wins: 0,
            gamesPlayed: 0
        };
        if (!raw || typeof raw !== 'object') return base;
        const playerName = String(raw.playerName || 'ميرنا').trim().slice(0, 18) || 'ميرنا';
        const avatar = AVATARS.includes(raw.avatar) ? raw.avatar : '👧🏽';
        const photoDataUrl = (typeof raw.photoDataUrl === 'string' && raw.photoDataUrl.startsWith('data:image/') && raw.photoDataUrl.length < 35000)
            ? raw.photoDataUrl : '';
        const themeId = BOARD_THEMES.some(t => t.id === raw.themeId) ? raw.themeId : 'royal';
        const lastRoomCode = normalizeRoomCode(raw.lastRoomCode || '');
        return {
            playerName,
            avatar,
            photoDataUrl,
            sharePhotoInRoom: Boolean(raw.sharePhotoInRoom),
            themeId,
            shieldMode: Boolean(raw.shieldMode),
            lastRoomCode,
            wins: Math.max(0, parseInt(raw.wins, 10) || 0),
            gamesPlayed: Math.max(0, parseInt(raw.gamesPlayed, 10) || 0)
        };
    }

    /**
     * Pure deterministic roster merger for Smart Auto-Match Rooms (2..4 players).
     * Any two or more devices entering the exact same room code sort peers identically
     * by (joinedAt asc, clientId asc) so slot 0 is elected Host with zero split-brain!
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

    /**
     * Computes clean visual offsets & token radius when 1, 2, 3, or 4 players share a square.
     */
    function getMultiTokenOffset(idxInGroup, groupCount) {
        if (groupCount <= 1) return { dx: 0, dy: 0, radius: 19 };
        if (groupCount === 2) {
            return idxInGroup === 0 ? { dx: -12, dy: -3, radius: 17 } : { dx: 12, dy: 5, radius: 17 };
        }
        if (groupCount === 3) {
            const tri = [{ dx: 0, dy: -11 }, { dx: -13, dy: 9 }, { dx: 13, dy: 9 }];
            const p = tri[idxInGroup % 3];
            return { dx: p.dx, dy: p.dy, radius: 15.5 };
        }
        const quad = [{ dx: -12, dy: -10 }, { dx: 12, dy: -10 }, { dx: -12, dy: 10 }, { dx: 12, dy: 10 }];
        const p = quad[idxInGroup % 4];
        return { dx: p.dx, dy: p.dy, radius: 14.5 };
    }

    /* ── Walkie-Talkie Voice Pure Helpers (Cross-Platform iOS Safari <-> Android/Chrome) ── */
    const MAX_VOICE_SECONDS = 12;
    const MAX_VOICE_BASE64_LEN = 120000; // ~90 KB binary max (safe under public MQTT WSS limits)
    const ALLOWED_VOICE_MIME_RE = /^audio\/(mp4|webm|ogg|mpeg|wav)(;\s*codecs=[a-zA-Z0-9.,_-]+)?$/i;
    const BASE64_STRICT_RE = /^[A-Za-z0-9+/]+=*$/;

    /**
     * Picks the most universally playable recording MIME type across iOS Safari,
     * Android Chrome, and Desktop browsers (prefers AAC MP4 when supported!).
     */
    function pickBestAudioMimeType(mediaRecorderCtor) {
        const MR = mediaRecorderCtor || (typeof MediaRecorder !== 'undefined' ? MediaRecorder : null);
        if (!MR || typeof MR.isTypeSupported !== 'function') return '';
        const candidates = [
            'audio/mp4;codecs=mp4a.40.2',
            'audio/mp4',
            'audio/webm;codecs=opus',
            'audio/ogg;codecs=opus',
            'audio/webm'
        ];
        for (const mime of candidates) {
            try {
                if (MR.isTypeSupported(mime)) return mime;
            } catch (e) {}
        }
        return '';
    }

    /**
     * Strictly validates & sanitizes an incoming or outgoing ephemeral voice clip payload.
     */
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
        if (typeof Buffer !== 'undefined') {
            return new Uint8Array(Buffer.from(clean, 'base64'));
        }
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
            if (seenQueue.length > 140) {
                seenIds.delete(seenQueue.shift());
            }
            return false;
        }

        function handleIncomingObj(obj) {
            if (!obj || typeof obj !== 'object') return;
            if (obj.senderId === clientId) return;
            if (markSeen(obj.msgId)) return;
            if (typeof handlers.onMessage === 'function') handlers.onMessage(obj);
        }

        // Instant same-browser channel (zero-latency for local multi-tab testing & verification)
        if (typeof BroadcastChannel !== 'undefined') {
            try {
                bc = new BroadcastChannel('mirna_sl_room_' + cleanCode);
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
            } catch (err) {
                scheduleFailover();
                return;
            }

            connectTimeout = setTimeout(() => {
                if (!mqttReady && ws) {
                    try { ws.close(); } catch (e) {}
                    scheduleFailover();
                }
            }, 4800);

            ws.onopen = () => {
                if (closed) return;
                try {
                    ws.send(buildConnectPacket(clientId, 30));
                } catch (e) {
                    scheduleFailover();
                }
            };

            ws.onmessage = (ev) => {
                if (closed) return;
                const chunk = ev.data instanceof ArrayBuffer
                    ? new Uint8Array(ev.data)
                    : strToUtf8(String(ev.data || ''));
                recvBuf = concatBytes([recvBuf, chunk]);
                let parsed;
                try {
                    parsed = parseMqttPackets(recvBuf);
                } catch (e) {
                    recvBuf = new Uint8Array(0);
                    return;
                }
                recvBuf = parsed.remainder;

                for (const pkt of parsed.packets) {
                    if (pkt.type === 'CONNACK' && pkt.returnCode === 0) {
                        if (connectTimeout) { clearTimeout(connectTimeout); connectTimeout = null; }
                        mqttReady = true;
                        try {
                            ws.send(buildSubscribePacket(packetIdSeq++, topic));
                        } catch (e) {}
                        notifyStatus('online', broker.name);
                        pingTimer = setInterval(() => {
                            if (ws && ws.readyState === 1) {
                                try { ws.send(buildPingReqPacket()); } catch (e) {}
                            }
                        }, 24000);
                    } else if (pkt.type === 'PUBLISH' && pkt.topic === topic) {
                        try {
                            const obj = JSON.parse(pkt.payload);
                            handleIncomingObj(obj);
                        } catch (e) {}
                    }
                }
            };

            ws.onerror = () => {
                // Handled gracefully by onclose failover
            };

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

            if (bc) {
                try { bc.postMessage(envelope); } catch (e) {}
            }
            if (ws && ws.readyState === 1 && mqttReady) {
                try {
                    ws.send(buildPublishPacket(topic, JSON.stringify(envelope), retain));
                } catch (e) {}
            }
        }

        function close() {
            closed = true;
            clearTimers();
            if (ws) {
                try { ws.onclose = null; ws.onerror = null; ws.onmessage = null; ws.close(); } catch (e) {}
                ws = null;
            }
            if (bc) {
                try { bc.close(); } catch (e) {}
                bc = null;
            }
        }

        connectBroker();
        return { send, close, getTopic: () => topic, isMqttReady: () => mqttReady };
    }

    /* ======================================================================
       SECTION D: Offline Web Audio Sound Effects (Respects app.isMuted)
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
            gain.gain.exponentialRampToValueAtTime(vol, now + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + dur + 0.02);
        } catch (e) {}
    }

    function playDiceRattle() {
        for (let i = 0; i < 6; i++) {
            playTone(220 + (i % 3) * 85 + Math.random() * 40, 0.055, 'triangle', 0.06, i * 0.075);
        }
    }

    function playHopSound(stepIdx) {
        const scale = [392, 440, 493.88, 523.25, 587.33, 659.25];
        playTone(scale[stepIdx % scale.length], 0.09, 'sine', 0.075);
    }

    function playLadderFanfare() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.16, 'triangle', 0.085, i * 0.07));
    }

    function playSnakeSlide() {
        [520, 440, 360, 290, 220].forEach((f, i) => playTone(f, 0.11, 'sine', 0.07, i * 0.065));
    }

    function playShieldSave() {
        [587.33, 783.99, 1174.66].forEach((f, i) => playTone(f, 0.18, 'triangle', 0.09, i * 0.08));
    }

    function playEmotePop() {
        playTone(660, 0.08, 'sine', 0.06);
        playTone(880, 0.11, 'triangle', 0.06, 0.05);
    }

    function playWinMusic() {
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => playTone(f, 0.24, 'triangle', 0.095, i * 0.095));
    }

    /* ======================================================================
       SECTION E: Runtime State & Illustrated Board Renderer
       ====================================================================== */
    let containerEl = null;
    let canvasEl = null;
    let ctx2d = null;
    let rafId = null;
    let mounted = false;
    let transport = null;
    let botTimer = null;
    let rollAnimTimer = null;
    let helloTimer = null;
    let photoImageCache = new Map();

    const state = {
        profile: cleanStoredProfile(null),
        screen: 'lobby',        // 'lobby' | 'playing'
        mode: 'online',         // 'online' | 'local' | 'bot'
        roomCode: '',
        joinInput: '',
        myClientId: 'sl_' + Math.random().toString(36).slice(2, 10),
        roomJoinedAt: 0,
        mySlot: 0,              // 0..3 (slot 0 is deterministic Host)
        connStatus: 'idle',     // 'idle' | 'connecting' | 'online' | 'reconnecting'
        brokerName: '',
        peerConnected: false,
        players: [
            { clientId: '', joinedAt: 0, name: 'بابا', avatar: '👨🏽', photo: '', pos: 0, color: '#2563eb', ring: '#93c5fd', rolls: 0, ladders: 0, snakes: 0 },
            { clientId: '', joinedAt: 0, name: 'ميرنا', avatar: '👧🏽', photo: '', pos: 0, color: '#e11d48', ring: '#fda4af', rolls: 0, ladders: 0, snakes: 0 }
        ],
        localPlayerCount: 3,    // 2, 3, or 4 players on same device!
        localExtraNames: ['بابا', 'ماما', 'ضيف'],
        localExtraAvatars: ['👨🏽', '👩🏽', '🦁'],
        starterSlot: 0,
        turn: 0,
        turnSeq: 0,
        bonusStreak: 0,
        lastDice: 1,
        diceRolling: false,
        diceResultBanner: '',
        animating: false,
        animToken: null, // { slot, points: [{x,y}], segIdx, segT, kind: 'hop'|'ladder'|'snake', onDone }
        pendingShield: null, // { slot, from, to, question, outcome }
        winner: null,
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

    /* ── Walkie-Talkie Voice Runtime Engine (Bulletproof Multi-Round Dual Audio Engine) ── */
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

    function getPersistentVoiceAudio() {
        if (typeof Audio === 'undefined') return null;
        if (!persistentVoiceAudio) {
            persistentVoiceAudio = new Audio();
            persistentVoiceAudio.setAttribute('playsinline', '');
            persistentVoiceAudio.preload = 'auto';
        }
        return persistentVoiceAudio;
    }

    /**
     * Re-unlocks and resumes audio cleanly on EVERY user interaction (roll, rematch,
     * emote, mic tap, play tap) so mobile OS audio suspension between Round 1/2/3 never
     * silences incoming voice clips!
     */
    function unlockVoiceAudio() {
        try {
            const ctx = getAudioCtx();
            if (ctx && ctx.state === 'suspended') {
                ctx.resume().catch(() => {});
            }
        } catch (e) {}
        try {
            const el = getPersistentVoiceAudio();
            // Prime element silently only when idle & empty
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
        if (recSourceNode) {
            try { recSourceNode.disconnect(); } catch (e) {}
            recSourceNode = null;
        }
        if (recAnalyser) {
            try { recAnalyser.disconnect(); } catch (e) {}
            recAnalyser = null;
        }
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
        const myName = state.players[state.mySlot] ? state.players[state.mySlot].name : state.profile.playerName;
        transport.send({ type: 'VOICE_TYPING', room: state.roomCode, active: Boolean(active), fromName: myName }, false);
    }

    function updateVoiceMeterVisuals() {
        if (!state.voice.recording || !containerEl) return;
        const elapsedSec = Math.min(MAX_VOICE_SECONDS, (Date.now() - recStartMs) / 1000);
        state.voice.recSeconds = elapsedSec;
        const timerEl = containerEl.querySelector('#sl-rec-timer');
        if (timerEl) {
            timerEl.textContent = `${formatVoiceTimer(elapsedSec)} / ${formatVoiceTimer(MAX_VOICE_SECONDS)}`;
        }
        const bars = containerEl.querySelectorAll('#sl-voice-bars span');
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
                const h = Math.round(5 + (level * 14 + 3) * wave);
                bar.style.height = Math.min(20, Math.max(4, h)) + 'px';
            });
        }
        if (elapsedSec >= MAX_VOICE_SECONDS) {
            stopVoiceRecording(true);
        }
    }

    async function startVoiceRecording() {
        if (state.mode !== 'online' || !state.peerConnected) return;
        if (state.voice.recording) {
            stopVoiceRecording(true);
            return;
        }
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
            try {
                recorder = new MediaRecorder(stream, opts);
            } catch (e1) {
                recorder = preferredMime ? new MediaRecorder(stream, { mimeType: preferredMime }) : new MediaRecorder(stream);
            }

            activeRecorder = recorder;
            recChunks = [];
            recShouldSend = true;
            recStartMs = Date.now();
            state.voice.recording = true;
            state.voice.recSeconds = 0;

            // Reuse the SINGLE shared AudioContext (never create/close per recording — avoids hardware limit crash on Round 2/3!)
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
                const rawMime = (recorder.mimeType || preferredMime || 'audio/mp4').trim();
                const actualMime = rawMime.split(';')[0].trim() || 'audio/mp4';
                const blob = new Blob(recChunks, { type: actualMime });
                recChunks = [];
                activeRecorder = null;
                releaseMicHardware();
                state.voice.recording = false;
                state.voice.recSeconds = 0;
                broadcastVoiceTyping(false);

                // Resume shared AudioContext immediately after mic release (fixes mobile iOS/Android playback routing!)
                try {
                    const ctx = getAudioCtx();
                    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
                } catch (e) {}

                if (!sendNow) {
                    renderVoicePanel();
                    return;
                }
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
                    sendVoiceClipData({
                        mime: actualMime,
                        data: base64,
                        durationSec
                    });
                };
                reader.readAsDataURL(blob);
            };

            // Record WITHOUT timeslice so browsers emit ONE clean, unfragmented container header!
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
        const myName = (state.players[state.mySlot] && state.players[state.mySlot].name) || state.profile.playerName;
        const clean = validateVoicePayload({
            clipId: 'vc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
            mime: raw && raw.mime,
            data: raw && raw.data,
            durationSec: raw && raw.durationSec,
            fromName: (raw && raw.fromName) || myName,
            fromSlot: state.mySlot
        });
        if (!clean) return false;

        // Always ephemeral (retain = false): NEVER cached on MQTT broker!
        transport.send({
            type: 'VOICE_CLIP',
            room: state.roomCode,
            ...clean
        }, false);

        pushVoiceClipToSession({ ...clean, isMine: true });
        addLogEvent(`🎙️ أرسلتَ رسالة صوتية (${toArabicDigits(Math.max(1, Math.round(clean.durationSec)))}ث)`);
        renderVoicePanel();
        return true;
    }

    function pushVoiceClipToSession(clip) {
        const bytes = base64ToUint8Array(clip.data);
        let blobUrl = '';
        if (bytes.length > 0 && typeof Blob !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
            try {
                blobUrl = URL.createObjectURL(new Blob([bytes], { type: clip.mime }));
            } catch (e) { blobUrl = ''; }
        }
        const entry = {
            ...clip,
            bytes,
            blobUrl,
            dataUrl: `data:${clip.mime};base64,${clip.data}`
        };
        state.voice.clips.unshift(entry);
        while (state.voice.clips.length > 3) {
            revokeClipBlobUrl(state.voice.clips.pop());
        }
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

            audio.onended = () => {
                if (token !== activePlayToken) return;
                state.voice.playingId = null;
                renderVoicePanel();
            };
            audio.onerror = () => {
                if (token !== activePlayToken) return;
                state.voice.playingId = null;
                state.voice.needsTapId = clip.clipId;
                renderVoicePanel();
            };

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

        // Primary Engine: Shared Web Audio API decodeAudioData + soft clarity boost (immune to multi-round <audio> bugs!)
        const ctx = getAudioCtx();
        if (ctx && clip.bytes && clip.bytes.length > 0 && typeof ctx.decodeAudioData === 'function') {
            const tryDecode = () => {
                if (token !== activePlayToken) return;
                const copyBuf = clip.bytes.buffer.slice(clip.bytes.byteOffset, clip.bytes.byteOffset + clip.bytes.byteLength);
                ctx.decodeAudioData(copyBuf).then((decoded) => {
                    if (token !== activePlayToken) return;
                    if (ctx.state !== 'running') {
                        playClipWithPersistentHtmlAudio(clip, token, isAuto);
                        return;
                    }
                    const src = ctx.createBufferSource();
                    src.buffer = decoded;
                    const gain = ctx.createGain();
                    gain.gain.value = 1.55; // Warm clarity boost for kids speaking to tablets/phones
                    if (typeof ctx.createDynamicsCompressor === 'function') {
                        const comp = ctx.createDynamicsCompressor();
                        src.connect(gain);
                        gain.connect(comp);
                        comp.connect(ctx.destination);
                    } else {
                        src.connect(gain);
                        gain.connect(ctx.destination);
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
                ctx.resume().then(tryDecode).catch(() => {
                    if (token !== activePlayToken) return;
                    playClipWithPersistentHtmlAudio(clip, token, isAuto);
                });
            } else {
                tryDecode();
            }
            return;
        }

        // Fallback Engine: Persistent unlocked <audio playsinline> with Blob ObjectURL
        playClipWithPersistentHtmlAudio(clip, token, isAuto);
    }

    function loadProfile() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            state.profile = cleanStoredProfile(raw ? JSON.parse(raw) : null);
        } catch (e) {
            state.profile = cleanStoredProfile(null);
        }
        // Sync default name with Academy OS if first run
        if (!localStorage.getItem(STORAGE_KEY) && typeof app !== 'undefined' && app.state && app.state.userName) {
            state.profile.playerName = app.state.userName;
        }
    }

    function saveProfile() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state.profile));
        } catch (e) {}
    }

    function getTheme() {
        return BOARD_THEMES.find(t => t.id === state.profile.themeId) || BOARD_THEMES[0];
    }

    function getCachedPhoto(dataUrl) {
        if (!dataUrl || typeof Image === 'undefined') return null;
        let entry = photoImageCache.get(dataUrl);
        if (!entry) {
            const img = new Image();
            entry = { img, loaded: false };
            img.onload = () => { entry.loaded = true; };
            img.src = dataUrl;
            photoImageCache.set(dataUrl, entry);
        }
        return entry.loaded ? entry.img : null;
    }

    function cropPhotoFileToDataUrl(file, cb) {
        if (!file || typeof FileReader === 'undefined' || typeof document === 'undefined') return;
        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                const size = 96;
                const c = document.createElement('canvas');
                c.width = size;
                c.height = size;
                const cx = c.getContext('2d');
                const minSide = Math.min(img.width, img.height);
                const sx = (img.width - minSide) / 2;
                const sy = (img.height - minSide) / 2;
                cx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
                const dataUrl = c.toDataURL('image/jpeg', 0.78);
                cb(dataUrl);
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    }

    function getInviteUrl() {
        if (typeof window === 'undefined') return '';
        const base = window.location.origin + window.location.pathname;
        return `${base}?game=snakes&room=${encodeURIComponent(state.roomCode)}`;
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

    /* ── Match Setup & Smart 2–4 Player Online Room Sync ── */
    function makePlayerEntry(slotIdx, info = {}) {
        const pal = PLAYER_PALETTES[slotIdx % PLAYER_PALETTES.length];
        return {
            clientId: info.clientId || '',
            joinedAt: Number.isFinite(Number(info.joinedAt)) ? Number(info.joinedAt) : 0,
            name: String(info.name || pal.defaultName).trim().slice(0, 18) || pal.defaultName,
            avatar: AVATARS.includes(info.avatar) ? info.avatar : (info.avatar === '🤖' ? '🤖' : pal.defaultAvatar),
            photo: info.photo || '',
            pos: Math.max(0, Math.min(100, parseInt(info.pos, 10) || 0)),
            color: pal.color,
            ring: pal.ring,
            rolls: Math.max(0, parseInt(info.rolls, 10) || 0),
            ladders: Math.max(0, parseInt(info.ladders, 10) || 0),
            snakes: Math.max(0, parseInt(info.snakes, 10) || 0)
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
        if (rollAnimTimer) { clearTimeout(rollAnimTimer); rollAnimTimer = null; }
    }

    function resetBoardPositions(starterSlot = 0) {
        if (state.animToken && state.animToken.timerId) {
            clearTimeout(state.animToken.timerId);
        }
        if (rollAnimTimer) { clearTimeout(rollAnimTimer); rollAnimTimer = null; }
        if (botTimer) { clearTimeout(botTimer); botTimer = null; }
        stopActivePlayback();
        state.voice.needsTapId = null;
        state.voice.peerRecording = false;
        state.voice.peerRecordingName = '';
        state.voice.errorMsg = '';
        unlockVoiceAudio();

        for (const p of state.players) {
            p.pos = 0; p.rolls = 0; p.ladders = 0; p.snakes = 0;
        }
        const safeStarter = (state.players.length > 0) ? (Math.max(0, parseInt(starterSlot, 10) || 0) % state.players.length) : 0;
        state.starterSlot = safeStarter;
        state.turn = safeStarter;
        state.turnSeq = 0;
        state.bonusStreak = 0;
        state.lastDice = 1;
        state.diceRolling = false;
        state.diceResultBanner = '';
        state.animating = false;
        state.animToken = null;
        state.pendingShield = null;
        state.winner = null;
        state.logEvents = [];
    }

    function startLocalOrBotMatch(mode) {
        closeTransport(true);
        state.mode = mode;
        state.mySlot = 0;
        state.peerConnected = true;
        state.roomCode = '';

        const p1Photo = state.profile.photoDataUrl || '';
        const list = [
            makePlayerEntry(0, {
                name: state.profile.playerName || 'ميرنا',
                avatar: state.profile.avatar || '👧🏽',
                photo: p1Photo
            })
        ];

        if (mode === 'bot') {
            list.push(makePlayerEntry(1, { name: 'الروبوت الذكي', avatar: '🤖', photo: '' }));
        } else {
            const count = Math.max(2, Math.min(MAX_PLAYERS, parseInt(state.localPlayerCount, 10) || 2));
            for (let i = 1; i < count; i++) {
                const extraIdx = i - 1;
                const defPal = PLAYER_PALETTES[i % PLAYER_PALETTES.length];
                list.push(makePlayerEntry(i, {
                    name: state.localExtraNames[extraIdx] || defPal.defaultName,
                    avatar: state.localExtraAvatars[extraIdx] || defPal.defaultAvatar,
                    photo: ''
                }));
            }
        }

        state.players = list;
        resetBoardPositions(0);
        state.screen = 'playing';
        addLogEvent(`🎲 بدأت المباراة (${toArabicDigits(state.players.length)} لاعبين)! دور ${state.players[0].name}`);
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
            shieldMode: state.profile.shieldMode
        });
    }

    /**
     * Unified Smart Online Room entry supporting BOTH methods seamlessly:
     * 1) Shared Room Code: openOnlineRoom('2026') or openOnlineRoom(false, '2026')
     *    — Any 2–4 family members entering the exact same code auto-connect instantly!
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
            makePlayerEntry(0, {
                clientId: state.myClientId,
                joinedAt: state.roomJoinedAt,
                name: state.profile.playerName || 'ميرنا',
                avatar: state.profile.avatar || '👧🏽',
                photo: myLocalPhoto
            })
        ];

        resetBoardPositions(0);
        state.screen = 'playing';
        addLogEvent(explicitRandom
            ? `🌐 تم إنشاء الغرفة ${toArabicDigits(code)} — شارك الرابط أو الرقم مع العائلة (حتى ٤ لاعبين)!`
            : `🌐 دخلتَ الغرفة ${toArabicDigits(code)} — بانتظار دخول باقي العائلة بنفس الرقم...`);

        transport = createRoomTransport(code, state.myClientId, {
            onStatus(status, brokerName) {
                state.connStatus = status;
                state.brokerName = brokerName;
                if (status === 'online') {
                    sendHelloPacket(false);
                }
                renderMatchSidebarStatus();
            },
            onMessage(msg) {
                handleRemoteMessage(msg);
            }
        });

        // Fast local/BroadcastChannel + resilient cross-network HELLO discovery pulse
        setTimeout(() => { if (transport) sendHelloPacket(false); }, 150);
        helloTimer = setInterval(() => {
            if (!transport || state.mode !== 'online') {
                if (helloTimer) { clearInterval(helloTimer); helloTimer = null; }
                return;
            }
            if (!state.peerConnected) {
                sendHelloPacket(false);
            }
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
                pos: p.pos,
                rolls: p.rolls,
                ladders: p.ladders,
                snakes: p.snakes
            })),
            starterSlot: state.starterSlot,
            turn: state.turn,
            turnSeq: state.turnSeq,
            bonusStreak: state.bonusStreak,
            lastDice: state.lastDice,
            shieldMode: state.profile.shieldMode,
            winner: state.winner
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
                pos: prev ? prev.pos : 0,
                rolls: prev ? prev.rolls : 0,
                ladders: prev ? prev.ladders : 0,
                snakes: prev ? prev.snakes : 0
            });
        });
        const myIdx = state.players.findIndex(p => p.clientId === state.myClientId);
        state.mySlot = myIdx >= 0 ? myIdx : 0;
        state.peerConnected = state.players.length >= 2;
        if (state.turn >= state.players.length) state.turn = 0;
    }

    function applyRemoteSnapshot(snap) {
        if (!snap || !Array.isArray(snap.players) || snap.players.length < 2) return false;
        const myIdx = snap.players.findIndex(p => p.clientId === state.myClientId);
        if (myIdx < 0) {
            // Snapshot doesn't include us yet -> request admission if room still has space!
            if (snap.players.length < MAX_PLAYERS) {
                sendHelloPacket(false);
            } else {
                handleRoomFullNotice(MAX_PLAYERS);
            }
            return false;
        }
        const myLocalPhoto = state.profile.photoDataUrl || '';
        const prevCount = state.players.length;
        state.players = snap.players.slice(0, MAX_PLAYERS).map((sp, idx) => makePlayerEntry(idx, {
            clientId: sp.clientId,
            joinedAt: sp.joinedAt,
            name: sp.name,
            avatar: sp.avatar,
            photo: idx === myIdx ? myLocalPhoto : (sp.photo || ''),
            pos: sp.pos,
            rolls: sp.rolls,
            ladders: sp.ladders,
            snakes: sp.snakes
        }));
        state.mySlot = myIdx;
        state.peerConnected = state.players.length >= 2;
        state.starterSlot = Math.max(0, parseInt(snap.starterSlot, 10) || 0) % state.players.length;
        state.turn = Math.max(0, parseInt(snap.turn, 10) || 0) % state.players.length;
        state.turnSeq = Math.max(0, parseInt(snap.turnSeq, 10) || 0);
        state.bonusStreak = snap.bonusStreak || 0;
        state.lastDice = snap.lastDice || 1;
        state.profile.shieldMode = Boolean(snap.shieldMode);
        state.winner = snap.winner !== undefined ? snap.winner : null;
        if (state.players.length > prevCount && prevCount >= 2) {
            const newest = state.players[state.players.length - 1];
            spawnFloatingEmote('🎉', `انضم ${newest.name} إلى الغرفة (${toArabicDigits(state.players.length)} لاعبين)!`, newest.name);
        }
        return true;
    }

    function handleRoomFullNotice(maxP) {
        closeTransport(false);
        state.screen = 'lobby';
        state.copyFeedback = `⚠️ هذه الغرفة مكتملة حالياً (${toArabicDigits(maxP)}/${toArabicDigits(maxP)} لاعبين) — جرّبوا رقم غرفة آخر!`;
        renderFull();
    }

    function handleRemoteMessage(msg) {
        if (!msg || msg.room !== state.roomCode) return;

        if (msg.type === 'HELLO' || msg.type === 'HELLO_ACK') {
            const peer = msg.peer;
            if (!peer || !peer.clientId || peer.clientId === state.myClientId) return;

            if (state.turnSeq > 0) {
                // Match already started: only authoritative Host (slot 0) admits late family members cleanly!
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
                const newSlot = state.players.length;
                const added = makePlayerEntry(newSlot, {
                    clientId: peer.clientId,
                    joinedAt: peer.joinedAt || Date.now(),
                    name: peer.name,
                    avatar: peer.avatar,
                    photo: peer.photo || '',
                    pos: 0
                });
                state.players.push(added);
                state.peerConnected = true;
                spawnFloatingEmote('🎉', `انضم ${added.name} إلى العائلة (${toArabicDigits(state.players.length)} لاعبين)!`, added.name);
                addLogEvent(`🎉 ${added.name} انضم للغرفة الآن (${toArabicDigits(state.players.length)} لاعبين)!`);
                transport.send({ type: 'SYNC_STATE', room: state.roomCode, snapshot: buildSyncSnapshot() });
                renderMatchSidebarStatus();
                drawBoard(Date.now());
                return;
            }

            // Pre-move lobby handshake: deterministic roster merge across all devices!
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
                addLogEvent(`🎉 ${peer.name || 'لاعب'} جاهز للعب الآن (${toArabicDigits(state.players.length)} لاعبين)!`);
            }
            if (msg.type === 'HELLO') {
                sendHelloPacket(true);
            }
            if (state.mySlot === 0 && (merged.isNew || state.players.length !== prevCount || msg.type === 'HELLO')) {
                if (typeof msg.shieldMode === 'boolean' && state.players.length === 2 && state.turnSeq === 0 && !state.profile.shieldMode) {
                    state.profile.shieldMode = state.profile.shieldMode || msg.shieldMode;
                }
                transport.send({ type: 'SYNC_STATE', room: state.roomCode, snapshot: buildSyncSnapshot() });
            }
            renderMatchSidebarStatus();
            drawBoard(Date.now());
        } else if (msg.type === 'SYNC_STATE') {
            if (!state.animating && msg.snapshot && (msg.snapshot.turnSeq >= state.turnSeq || (msg.snapshot.players && msg.snapshot.players.length > state.players.length))) {
                const applied = applyRemoteSnapshot(msg.snapshot);
                if (applied) {
                    if (state.turnSeq === 0) {
                        addLogEvent(`🟢 متصلون (${toArabicDigits(state.players.length)} لاعبين)! دور ${state.players[state.turn].name}`);
                    }
                    renderMatchSidebarStatus();
                    drawBoard(Date.now());
                }
            }
        } else if (msg.type === 'ROOM_FULL') {
            if (msg.targetClientId === state.myClientId) {
                handleRoomFullNotice(msg.maxPlayers || MAX_PLAYERS);
            }
        } else if (msg.type === 'LEAVE') {
            if (msg.name) {
                addLogEvent(`👋 غادر ${msg.name} الغرفة.`);
            }
        } else if (msg.type === 'ROLL') {
            if (msg.seq <= state.turnSeq) return;
            if (!state.players[msg.slot]) return;
            state.peerConnected = true;
            executeRollSequence(msg.slot, msg.dice, msg.seq, msg.questionIdx, true);
        } else if (msg.type === 'SHIELD_DECISION') {
            if (state.pendingShield && msg.seq === state.turnSeq) {
                resolveShieldOutcome(Boolean(msg.saved), true);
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
            resetBoardPositions(nextStarter);
            addLogEvent(`🔁 جولة جديدة! يبدأ ${state.players[nextStarter]?.name || ''}`);
            spawnFloatingEmote('🎲', 'جولة جديدة حماسية!', '');
            renderMatchSidebarStatus();
            drawBoard(Date.now());
        }
    }

    /* ── Synchronized Dice Roll, 3D Cube Spin, Step-by-Step Hop, Ladder/Snake Glide ── */
    function canCurrentPlayerRoll() {
        if (state.screen !== 'playing') return false;
        if (state.winner !== null || state.diceRolling || state.animating || state.pendingShield) return false;
        if (state.mode === 'online') {
            return state.peerConnected && state.turn === state.mySlot;
        }
        if (state.mode === 'bot') {
            return state.turn === 0;
        }
        return true; // Local Pass & Play
    }

    function triggerDiceRoll() {
        if (!canCurrentPlayerRoll()) return;
        const slot = state.turn;
        const dice = 1 + Math.floor(Math.random() * 6);
        const nextSeq = state.turnSeq + 1;
        const questionIdx = Math.floor(Math.random() * SHIELD_QUESTIONS.length);

        if (state.mode === 'online' && transport) {
            transport.send({
                type: 'ROLL',
                room: state.roomCode,
                seq: nextSeq,
                slot,
                dice,
                questionIdx
            });
        }
        executeRollSequence(slot, dice, nextSeq, questionIdx, false);
    }

    function executeRollSequence(slot, dice, seq, questionIdx, isRemote) {
        state.turnSeq = seq;
        state.diceRolling = true;
        state.lastDice = dice;
        state.diceResultBanner = '';
        state.players[slot].rolls++;
        playDiceRattle();
        renderDiceAndControls();

        const cubeEl = containerEl && containerEl.querySelector('#sl-dice-cube');
        if (cubeEl) {
            cubeEl.classList.remove('is-landed');
            cubeEl.classList.add('is-rolling');
        }

        const spinDuration = prefersReducedMotion() ? 220 : 780;
        rollAnimTimer = setTimeout(() => {
            state.diceRolling = false;
            if (cubeEl) {
                cubeEl.classList.remove('is-rolling');
                cubeEl.dataset.face = String(dice);
                cubeEl.classList.add('is-landed');
            }
            const player = state.players[slot];
            state.diceResultBanner = `🎲 ${player.name}: طلع الرقم ${toArabicDigits(dice)}!`;
            renderDiceAndControls();

            const outcome = computeMoveOutcome(player.pos, dice, state.bonusStreak, state.profile.shieldMode);
            animateHopPath(slot, outcome, questionIdx);
        }, spinDuration);
    }

    function prefersReducedMotion() {
        return typeof window !== 'undefined' &&
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function startTokenAnimation(slot, points, speed, kind, onDone) {
        if (state.animToken && state.animToken.timerId) {
            clearTimeout(state.animToken.timerId);
        }
        const segCount = Math.max(1, points.length - 1);
        const durationMs = Math.max(90, Math.round((segCount / Math.max(0.5, speed)) * 1000));
        const anim = {
            slot,
            points,
            segIdx: 0,
            segT: 0,
            lastHeardSeg: 0,
            kind,
            startMs: Date.now(),
            durationMs,
            doneCalled: false,
            timerId: null,
            finish() {
                if (this.doneCalled) return;
                this.doneCalled = true;
                if (this.timerId) { clearTimeout(this.timerId); this.timerId = null; }
                if (state.animToken === this) state.animToken = null;
                if (typeof onDone === 'function') onDone();
            }
        };
        anim.timerId = setTimeout(() => anim.finish(), durationMs + 50);
        state.animToken = anim;
    }

    function animateHopPath(slot, outcome, questionIdx) {
        state.animating = true;
        const points = [];
        const startSquare = Math.max(1, outcome.from);
        if (outcome.from === 0) {
            // Start slightly below square 1
            const s1 = squareToCoords(1);
            points.push({ x: s1.x, y: BOARD_SIZE - 12 });
            for (let sq = 1; sq <= outcome.landing; sq++) {
                points.push(squareToCoords(sq));
            }
        } else {
            for (let sq = startSquare; sq <= outcome.landing; sq++) {
                points.push(squareToCoords(sq));
            }
        }

        if (points.length <= 1) {
            finishHopLanding(slot, outcome, questionIdx);
            return;
        }

        startTokenAnimation(slot, points, prefersReducedMotion() ? 18 : 4.2, 'hop', () => {
            finishHopLanding(slot, outcome, questionIdx);
        });
    }

    function finishHopLanding(slot, outcome, questionIdx) {
        const player = state.players[slot];
        player.pos = outcome.landing;
        state.animToken = null;

        if (outcome.event === 'win') {
            state.animating = false;
            declareWinner(slot);
            return;
        }

        if (outcome.event === 'ladder') {
            player.ladders++;
            playLadderFanfare();
            addLogEvent(`🪜 ${player.name} تسلق سلّماً سحرياً من ${toArabicDigits(outcome.landing)} إلى ${toArabicDigits(outcome.finalPos)}!`);
            spawnFloatingEmote('🪜', `سلّم سحري إلى ${toArabicDigits(outcome.finalPos)}!`, player.name);

            const pStart = squareToCoords(outcome.landing);
            const pEnd = squareToCoords(outcome.finalPos);
            startTokenAnimation(slot, [pStart, pEnd], prefersReducedMotion() ? 12 : 1.5, 'ladder', () => {
                player.pos = outcome.finalPos;
                state.animating = false;
                concludeTurn(slot, outcome);
            });
            return;
        }

        if (outcome.event === 'snake') {
            if (outcome.requiresShield) {
                // Pause for Magic Shield Challenge!
                state.animating = false;
                const question = SHIELD_QUESTIONS[questionIdx % SHIELD_QUESTIONS.length];
                state.pendingShield = { slot, from: outcome.landing, to: outcome.finalPos, question, outcome };
                addLogEvent(`🛡️ تحدّي درع الثعبان لـ ${player.name}!`);
                renderMatchSidebarStatus();
                // If bot hits snake in shield mode, bot auto-answers after 900ms
                if (state.mode === 'bot' && slot === 1) {
                    botTimer = setTimeout(() => resolveShieldOutcome(Math.random() < 0.5, false), 900);
                }
                return;
            }
            animateSnakeSlide(slot, outcome);
            return;
        }

        state.animating = false;
        addLogEvent(`🎲 ${player.name} تقدّم إلى المربع ${toArabicDigits(outcome.landing)}`);
        concludeTurn(slot, outcome);
    }

    function animateSnakeSlide(slot, outcome) {
        const player = state.players[slot];
        player.snakes++;
        state.animating = true;
        playSnakeSlide();
        addLogEvent(`🐍 أوه! ثعبان ظريف زحلق ${player.name} من ${toArabicDigits(outcome.landing)} إلى ${toArabicDigits(outcome.finalPos)}`);
        spawnFloatingEmote('🐍', `زحليقة إلى ${toArabicDigits(outcome.finalPos)}!`, player.name);

        const pStart = squareToCoords(outcome.landing);
        const pEnd = squareToCoords(outcome.finalPos);
        // Generate smooth S-curve waypoints matching the drawn snake spine
        const pts = [];
        const dx = pEnd.x - pStart.x;
        const dy = pEnd.y - pStart.y;
        const nx = -dy * 0.24;
        const ny = dx * 0.24;
        const c1 = { x: pStart.x + dx * 0.33 + nx, y: pStart.y + dy * 0.33 + ny };
        const c2 = { x: pStart.x + dx * 0.66 - nx, y: pStart.y + dy * 0.66 - ny };
        for (let i = 0; i <= 10; i++) {
            const t = i / 10;
            const u = 1 - t;
            pts.push({
                x: u * u * u * pStart.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * pEnd.x,
                y: u * u * u * pStart.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * pEnd.y
            });
        }

        startTokenAnimation(slot, pts, prefersReducedMotion() ? 24 : 11, 'snake', () => {
            player.pos = outcome.finalPos;
            state.animating = false;
            concludeTurn(slot, outcome);
        });
    }

    function submitShieldAnswer(choiceIdx) {
        if (!state.pendingShield) return;
        const { slot, question } = state.pendingShield;
        if (state.mode === 'online' && slot !== state.mySlot) return;
        const saved = choiceIdx === question.answer;
        if (state.mode === 'online' && transport) {
            transport.send({ type: 'SHIELD_DECISION', room: state.roomCode, seq: state.turnSeq, saved });
        }
        resolveShieldOutcome(saved, false);
    }

    function resolveShieldOutcome(saved) {
        if (!state.pendingShield) return;
        const { slot, outcome } = state.pendingShield;
        const player = state.players[slot];
        state.pendingShield = null;
        renderMatchSidebarStatus();

        if (saved) {
            playShieldSave();
            addLogEvent(`🛡️ برافو! درع السحر أنقذ ${player.name} من الثعبان!`);
            spawnFloatingEmote('🛡️', `الدرع أنقذ ${player.name}!`, player.name);
            concludeTurn(slot, outcome);
        } else {
            animateSnakeSlide(slot, outcome);
        }
    }

    function concludeTurn(slot, outcome) {
        if (outcome.extraTurn) {
            state.turn = slot;
            state.bonusStreak = outcome.nextBonusStreak;
            addLogEvent(`⭐ طلع ٦! رمية إضافية لـ ${state.players[slot].name}!`);
        } else {
            state.turn = (slot + 1) % Math.max(1, state.players.length);
            state.bonusStreak = 0;
        }

        if (state.mode === 'online' && state.mySlot === 0 && transport) {
            transport.send({ type: 'SYNC_STATE', room: state.roomCode, snapshot: buildSyncSnapshot() });
        }

        renderMatchSidebarStatus();
        drawBoard(Date.now());

        // Trigger smart bot turn automatically
        if (state.mode === 'bot' && state.turn === 1 && state.winner === null) {
            botTimer = setTimeout(() => {
                if (mounted && state.screen === 'playing' && state.mode === 'bot' && state.turn === 1 && !state.animating && !state.diceRolling) {
                    const botDice = 1 + Math.floor(Math.random() * 6);
                    executeRollSequence(1, botDice, state.turnSeq + 1, Math.floor(Math.random() * SHIELD_QUESTIONS.length), false);
                }
            }, 900);
        }
    }

    function declareWinner(slot) {
        state.winner = slot;
        state.profile.gamesPlayed++;
        const isMyWin = (state.mode === 'online' && slot === state.mySlot) || (state.mode !== 'online' && slot === 0);
        if (isMyWin) state.profile.wins++;
        saveProfile();
        playWinMusic();

        if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
            try { app.addReward(isMyWin ? 3 : 1, isMyWin ? 40 : 15); } catch (e) {}
        }
        if (typeof Utils !== 'undefined' && typeof Utils.triggerConfetti === 'function') {
            try { Utils.triggerConfetti(); } catch (e) {}
        }
        addLogEvent(`🏆 فاز ${state.players[slot].name} بالكأس الذهبي!`);
        renderMatchSidebarStatus();
        drawBoard(Date.now());
    }

    function sendEmote(emoteId) {
        const em = QUICK_EMOTES.find(e => e.id === emoteId);
        if (!em) return;
        const activePlayer = state.mode === 'online' ? state.players[state.mySlot] : state.players[state.turn];
        const senderName = activePlayer ? activePlayer.name : state.profile.playerName;
        spawnFloatingEmote(em.icon, em.text, senderName);
        if (state.mode === 'online' && transport) {
            transport.send({ type: 'EMOTE', room: state.roomCode, icon: em.icon, text: em.text, fromName: senderName });
        }
    }

    function requestRematch() {
        const nextStarter = (state.starterSlot + 1) % Math.max(1, state.players.length);
        resetBoardPositions(nextStarter);
        addLogEvent(`🔁 جولة جديدة حماسية! يبدأ ${state.players[nextStarter]?.name || ''}`);
        if (state.mode === 'online' && transport) {
            transport.send({ type: 'REMATCH', room: state.roomCode, starterSlot: nextStarter });
        }
        renderMatchSidebarStatus();
        drawBoard(Date.now());
        if (state.mode === 'bot' && state.turn === 1) {
            botTimer = setTimeout(() => {
                if (mounted && state.screen === 'playing' && state.mode === 'bot' && state.turn === 1 && !state.animating && !state.diceRolling) {
                    const botDice = 1 + Math.floor(Math.random() * 6);
                    executeRollSequence(1, botDice, state.turnSeq + 1, Math.floor(Math.random() * SHIELD_QUESTIONS.length), false);
                }
            }, 750);
        }
    }

    /* ======================================================================
       SECTION F: High-DPI Illustrated Canvas Rendering Loop
       ====================================================================== */
    let lastTs = 0;

    function tickAnimation() {
        if (!state.animToken) return;
        const a = state.animToken;
        const progress = Math.min(1, Math.max(0, (Date.now() - a.startMs) / a.durationMs));
        const segCount = Math.max(1, a.points.length - 1);
        const scaled = progress * segCount;
        a.segIdx = Math.min(segCount - 1, Math.floor(scaled));
        a.segT = scaled - a.segIdx;

        if (a.kind === 'hop' && a.segIdx > a.lastHeardSeg) {
            a.lastHeardSeg = a.segIdx;
            playHopSound(a.segIdx);
        }

        if (progress >= 1) {
            a.finish();
        }
    }

    function drawBoard(nowMs) {
        if (!ctx2d || !canvasEl) return;
        const ctx = ctx2d;
        const theme = getTheme();

        ctx.clearRect(0, 0, BOARD_SIZE, BOARD_SIZE);

        // 1. 10x10 Alternating Jewel Pastel Tiles + Numerals + Direction Arrows
        for (let sq = 1; sq <= 100; sq++) {
            const pt = squareToCoords(sq);
            const x = pt.col * CELL;
            const y = pt.canvasRow * CELL;

            let bg = theme.tiles[(pt.rowFromBottom * 3 + pt.col) % theme.tiles.length];
            if (sq === 100) bg = theme.crownBg;
            else if (sq === 1) bg = theme.startBg;

            ctx.fillStyle = bg;
            ctx.fillRect(x, y, CELL, CELL);
            ctx.strokeStyle = theme.tileStroke;
            ctx.lineWidth = 1;
            ctx.strokeRect(x + 0.5, y + 0.5, CELL - 1, CELL - 1);

            // Subtle inner highlight on top edge
            ctx.fillStyle = 'rgba(255,255,255,0.45)';
            ctx.fillRect(x + 1, y + 1, CELL - 2, 2);

            // Square number in clear Arabic digits
            ctx.fillStyle = sq === 100 ? '#92400e' : theme.numColor;
            ctx.font = sq === 100 ? '900 15px Cairo, sans-serif' : '800 13px Cairo, sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.fillText(toArabicDigits(sq), x + 5, y + 4);

            // Special Crown on 100 & Rocket on 1
            if (sq === 100) {
                ctx.font = '24px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('👑', x + CELL / 2, y + CELL / 2 + 7);
            } else if (sq === 1) {
                ctx.font = '18px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('🚀', x + CELL / 2 + 8, y + CELL / 2 + 9);
            } else if (sq % 10 === 0 && sq < 100) {
                // Upward turn arrow at row end
                ctx.fillStyle = 'rgba(30, 58, 138, 0.28)';
                ctx.font = '900 11px sans-serif';
                ctx.textAlign = 'right';
                ctx.textBaseline = 'bottom';
                ctx.fillText('↑', x + CELL - 5, y + CELL - 3);
            }
        }

        // 2. 3D Wooden Ladders
        for (const lad of LADDERS) {
            drawWoodenLadder(ctx, squareToCoords(lad.from), squareToCoords(lad.to), theme, nowMs);
        }

        // 3. Friendly Animated Cartoon Snakes
        for (let i = 0; i < SNAKES.length; i++) {
            drawFriendlySnake(ctx, squareToCoords(SNAKES[i].from), squareToCoords(SNAKES[i].to), SNAKES[i], nowMs, i);
        }

        // 4. Glowing Player Medallion Tokens (Photo OR Emoji Avatar!)
        drawPlayerTokens(ctx, nowMs);
    }

    function drawWoodenLadder(ctx, p1, p2, theme, nowMs) {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 1) return;
        const ux = dx / dist;
        const uy = dy / dist;
        const px = -uy * 10;
        const py = ux * 10;

        ctx.save();
        // Soft drop shadow
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.2)';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p1.x + px + 3, p1.y + py + 4);
        ctx.lineTo(p2.x + px + 3, p2.y + py + 4);
        ctx.moveTo(p1.x - px + 3, p1.y - py + 4);
        ctx.lineTo(p2.x - px + 3, p2.y - py + 4);
        ctx.stroke();

        // Rungs
        const steps = Math.max(4, Math.floor(dist / 22));
        for (let i = 1; i < steps; i++) {
            const t = i / steps;
            const rx = p1.x + dx * t;
            const ry = p1.y + dy * t;
            ctx.strokeStyle = theme.ladderDark;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(rx - px, ry - py);
            ctx.lineTo(rx + px, ry + py);
            ctx.stroke();

            ctx.strokeStyle = theme.ladderHi;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(rx - px, ry - py - 1);
            ctx.lineTo(rx + px, ry + py - 1);
            ctx.stroke();
        }

        // Twin wooden side rails
        for (const sign of [-1, 1]) {
            ctx.strokeStyle = theme.ladderDark;
            ctx.lineWidth = 6.5;
            ctx.beginPath();
            ctx.moveTo(p1.x + px * sign, p1.y + py * sign);
            ctx.lineTo(p2.x + px * sign, p2.y + py * sign);
            ctx.stroke();

            ctx.strokeStyle = theme.ladderWood;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(p1.x + px * sign, p1.y + py * sign);
            ctx.lineTo(p2.x + px * sign, p2.y + py * sign);
            ctx.stroke();

            ctx.strokeStyle = theme.ladderHi;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(p1.x + px * sign - 0.8, p1.y + py * sign - 0.8);
            ctx.lineTo(p2.x + px * sign - 0.8, p2.y + py * sign - 0.8);
            ctx.stroke();
        }

        // Gentle sparkle at base of ladder
        const sp = 0.45 + 0.55 * Math.sin(nowMs * 0.005 + p1.x);
        ctx.fillStyle = `rgba(253, 224, 71, ${sp.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p1.x, p1.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    function drawFriendlySnake(ctx, head, tail, style, nowMs, idx) {
        const dx = tail.x - head.x;
        const dy = tail.y - head.y;
        const nx = -dy * 0.24;
        const ny = dx * 0.24;
        const c1 = { x: head.x + dx * 0.33 + nx, y: head.y + dy * 0.33 + ny };
        const c2 = { x: head.x + dx * 0.66 - nx, y: head.y + dy * 0.66 - ny };

        ctx.save();
        ctx.lineCap = 'round';

        // Soft cast shadow
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.18)';
        ctx.lineWidth = 13;
        ctx.beginPath();
        ctx.moveTo(head.x + 2, head.y + 4);
        ctx.bezierCurveTo(c1.x + 2, c1.y + 4, c2.x + 2, c2.y + 4, tail.x + 2, tail.y + 4);
        ctx.stroke();

        // Outer cartoon body stroke
        ctx.strokeStyle = style.spot;
        ctx.lineWidth = 13;
        ctx.beginPath();
        ctx.moveTo(head.x, head.y);
        ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, tail.x, tail.y);
        ctx.stroke();

        // Main vibrant body
        ctx.strokeStyle = style.body;
        ctx.lineWidth = 9.5;
        ctx.beginPath();
        ctx.moveTo(head.x, head.y);
        ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, tail.x, tail.y);
        ctx.stroke();

        // Cute polka dots along spine
        for (let i = 1; i <= 7; i++) {
            const t = i / 8;
            const u = 1 - t;
            const sx = u * u * u * head.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * tail.x;
            const sy = u * u * u * head.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * tail.y;
            ctx.fillStyle = style.belly;
            ctx.beginPath();
            ctx.arc(sx, sy, 2.7 * (1 - t * 0.45), 0, Math.PI * 2);
            ctx.fill();
        }

        // Friendly Cartoon Head
        const angle = Math.atan2(head.y - c1.y, head.x - c1.x);
        ctx.translate(head.x, head.y);
        ctx.rotate(angle);

        // Cute flicking tongue
        if (Math.sin(nowMs * 0.004 + idx * 1.7) > 0.45) {
            ctx.strokeStyle = '#fb7185';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(10, 0);
            ctx.lineTo(17, 0);
            ctx.lineTo(20, -3);
            ctx.moveTo(17, 0);
            ctx.lineTo(20, 3);
            ctx.stroke();
        }

        ctx.fillStyle = style.body;
        ctx.strokeStyle = style.spot;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 11.5, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Big expressive friendly eyes (blink gently every few seconds)
        const blinking = Math.sin(nowMs * 0.002 + idx * 2.1) > 0.96;
        for (const ey of [-4.2, 4.2]) {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(3.5, ey, 3.6, 0, Math.PI * 2);
            ctx.fill();
            if (!blinking) {
                ctx.fillStyle = '#0f172a';
                ctx.beginPath();
                ctx.arc(4.6, ey, 1.8, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(5.1, ey - 0.7, 0.7, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.restore();
    }

    function getTokenPosition(slot) {
        const a = state.animToken;
        if (a && a.slot === slot && a.points.length > 1) {
            const p0 = a.points[a.segIdx];
            const p1 = a.points[Math.min(a.points.length - 1, a.segIdx + 1)];
            const t = Math.max(0, Math.min(1, a.segT));
            const hopLift = a.kind === 'hop' ? Math.sin(t * Math.PI) * 16 : 0;
            return {
                x: p0.x + (p1.x - p0.x) * t,
                y: p0.y + (p1.y - p0.y) * t - hopLift,
                radius: 19
            };
        }

        const p = state.players[slot];
        if (!p) return { x: 0, y: 0, radius: 19 };
        // Find all static players currently standing on the same position (including pos === 0 start pad)
        const samePosSlots = [];
        for (let i = 0; i < state.players.length; i++) {
            if (a && a.slot === i) continue;
            if (state.players[i].pos === p.pos) samePosSlots.push(i);
        }
        const idxInGroup = Math.max(0, samePosSlots.indexOf(slot));
        const off = getMultiTokenOffset(idxInGroup, samePosSlots.length);

        const base = p.pos <= 0 ? squareToCoords(1) : squareToCoords(p.pos);
        const startPadShiftY = p.pos <= 0 ? 8 : 0;
        return {
            x: base.x + off.dx,
            y: base.y + off.dy + startPadShiftY,
            radius: off.radius
        };
    }

    function drawPlayerTokens(ctx, nowMs) {
        // Draw inactive players first, active turn player LAST so they stay crisp on top!
        const order = [];
        for (let i = 0; i < state.players.length; i++) {
            if (i !== state.turn) order.push(i);
        }
        if (state.turn >= 0 && state.turn < state.players.length) order.push(state.turn);

        for (const slot of order) {
            const p = state.players[slot];
            if (!p) continue;
            const pt = getTokenPosition(slot);
            const isActive = (state.turn === slot && state.winner === null);
            const r = pt.radius || 19;

            ctx.save();
            // Breathing glowing halo on active player's token
            if (isActive) {
                const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.008);
                ctx.strokeStyle = p.color;
                ctx.globalAlpha = 0.35 + 0.45 * pulse;
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, r + 4 + pulse * 4, 0, Math.PI * 2);
                ctx.stroke();
                ctx.globalAlpha = 1;
            }

            // Ground shadow
            ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
            ctx.beginPath();
            ctx.ellipse(pt.x, pt.y + r - 2, r * 0.85, 5.5, 0, 0, Math.PI * 2);
            ctx.fill();

            // Medallion ring
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, r - 3, 0, Math.PI * 2);
            ctx.fill();

            // Render Real Cropped Circular Photo if available, otherwise Crisp Emoji Avatar!
            const photoImg = p.photo ? getCachedPhoto(p.photo) : null;
            if (photoImg) {
                ctx.save();
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, r - 3.3, 0, Math.PI * 2);
                ctx.clip();
                ctx.drawImage(photoImg, pt.x - (r - 3.3), pt.y - (r - 3.3), (r - 3.3) * 2, (r - 3.3) * 2);
                ctx.restore();
            } else {
                const emojiPx = Math.round(r * 1.08);
                ctx.font = `${emojiPx}px sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(p.avatar, pt.x, pt.y + 1);
            }

            // Crisp outer glossy border
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
    }

    function loop(ts) {
        if (!mounted) return;
        if (!lastTs) lastTs = ts;
        const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
        lastTs = ts;

        if (state.screen === 'playing') {
            tickAnimation(dt);
            drawBoard(ts);
        }
        rafId = window.requestAnimationFrame(loop);
    }

    /* ======================================================================
       SECTION G: Clean Responsive UI Rendering (Lobby + Live Match Studio)
       ====================================================================== */
    function escapeHtml(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function renderDiceCubeHtml() {
        const pip = '<span class="sl-pip"></span>';
        return `
            <div class="sl-dice-scene" aria-live="polite">
                <div id="sl-dice-cube" class="sl-dice-cube" data-face="${state.lastDice}">
                    <div class="sl-face sl-f1">${pip}</div>
                    <div class="sl-face sl-f2">${pip}${pip}</div>
                    <div class="sl-face sl-f3">${pip}${pip}${pip}</div>
                    <div class="sl-face sl-f4">${pip}${pip}${pip}${pip}</div>
                    <div class="sl-face sl-f5">${pip}${pip}${pip}${pip}${pip}</div>
                    <div class="sl-face sl-f6">${pip}${pip}${pip}${pip}${pip}${pip}</div>
                </div>
            </div>
        `;
    }

    function renderLobbyHtml() {
        const avatarBtns = AVATARS.map(av => `
            <button type="button" class="sl-av-btn ${state.profile.avatar === av ? 'is-active' : ''}" data-sl-avatar="${av}">${av}</button>
        `).join('');

        const themeBtns = BOARD_THEMES.map(t => `
            <button type="button" class="sl-chip-btn ${state.profile.themeId === t.id ? 'is-active' : ''}" data-sl-theme="${t.id}">
                <span>${t.icon}</span><span>${escapeHtml(t.name)}</span>
            </button>
        `).join('');

        const hasPhoto = Boolean(state.profile.photoDataUrl);
        const photoPreviewHtml = hasPhoto
            ? `<img src="${state.profile.photoDataUrl}" alt="صورتكِ الشخصية" class="sl-photo-thumb">`
            : `<span class="sl-photo-emoji">${state.profile.avatar}</span>`;

        const localExtrasCount = Math.max(1, Math.min(MAX_PLAYERS - 1, (parseInt(state.localPlayerCount, 10) || 2) - 1));
        const localNameInputsHtml = Array.from({ length: localExtrasCount }, (_, idx) => {
            const slotNum = idx + 2;
            const pal = PLAYER_PALETTES[(idx + 1) % PLAYER_PALETTES.length];
            const val = state.localExtraNames[idx] !== undefined ? state.localExtraNames[idx] : pal.defaultName;
            return `
                <div class="sl-local-field">
                    <label class="sl-label" for="sl-local-p-${idx}">اسم اللاعب ${toArabicDigits(slotNum)} (${pal.defaultAvatar})</label>
                    <input id="sl-local-p-${idx}" type="text" maxlength="18" class="sl-input" data-sl-local-name="${idx}" value="${escapeHtml(val)}" placeholder="${escapeHtml(pal.defaultName)}">
                </div>
            `;
        }).join('');

        return `
            <div class="sl-lobby">
                <div class="sl-hero-card">
                    <div class="sl-hero-badge">🎲 لعب عائلي أونلاين حتى ٤ لاعبين (بابا + ميرنا + ماما!) + لاسلكي صوتي 🎙️</div>
                    <h2>مغامرة السلم والثعبان العائلية 🪜🐍</h2>
                    <p>ادخلوا معاً بكتابة <strong>نفس رقم الغرفة</strong> أو عبر <strong>رابط دعوة واتساب</strong> — وارموا النرد ثلاثي الأبعاد وتحدّثوا جميعاً باللاسلكي الصوتي في نفس الوقت!</p>
                </div>

                <div class="sl-lobby-grid">
                    <!-- Column 1: Player Identity & Private Local Photo Picker -->
                    <section class="sl-card">
                        <h3 class="sl-card-title">✨ بطاقة اللاعب (الاسم والصورة)</h3>
                        <div class="sl-identity-row">
                            <div class="sl-photo-ring">${photoPreviewHtml}</div>
                            <div class="sl-identity-fields">
                                <label class="sl-label" for="sl-name-input">الاسم على اللوحة</label>
                                <input id="sl-name-input" type="text" maxlength="18" class="sl-input" value="${escapeHtml(state.profile.playerName)}" placeholder="مثلاً: ميرنا أو بابا أو ماما">
                            </div>
                        </div>

                        <div class="sl-photo-controls">
                            <label class="sl-upload-btn">
                                <span>📷 اختيار صورة من جهازي (خاصة وآمنة)</span>
                                <input type="file" id="sl-photo-file" accept="image/*" hidden>
                            </label>
                            ${hasPhoto ? `<button type="button" class="sl-ghost-btn" data-sl-action="remove-photo">✕ إزالة الصورة</button>` : ''}
                        </div>
                        <p class="sl-privacy-note">🔒 تبقى الصورة محفوظة على جهازكِ فقط ولا تُرفع أبداً على الإنترنت العام.</p>
                        ${hasPhoto ? `
                            <label class="sl-checkbox-row">
                                <input type="checkbox" id="sl-share-photo-toggle" ${state.profile.sharePhotoInRoom ? 'checked' : ''}>
                                <span>عرض صورتي الدائرية المصغّرة لعائلتي داخل غرفتنا الخاصة فقط</span>
                            </label>
                        ` : ''}

                        <div class="sl-av-grid">${avatarBtns}</div>

                        <div class="sl-divider"></div>
                        <h4 class="sl-sub-title">🎨 تصميم اللوحة</h4>
                        <div class="sl-chip-row">${themeBtns}</div>

                        <label class="sl-shield-toggle">
                            <input type="checkbox" id="sl-shield-toggle" ${state.profile.shieldMode ? 'checked' : ''}>
                            <span><strong>🛡️ تفعيل «درع الثعبان السحري»</strong><small>سؤال ذكي سريع ينقذ اللاعب من لدغة الثعبان!</small></span>
                        </label>
                    </section>

                    <!-- Column 2: Play Mode & Dual-Entry Online Family Room Hub -->
                    <section class="sl-card sl-modes-card">
                        <h3 class="sl-card-title">🌍 كيف تودّون اللعب الآن؟</h3>

                        <div class="sl-mode-tabs">
                            <button type="button" class="sl-mode-tab ${state.mode === 'online' ? 'is-active' : ''}" data-sl-mode="online">🌍 أونلاين (٢–٤)</button>
                            <button type="button" class="sl-mode-tab ${state.mode === 'local' ? 'is-active' : ''}" data-sl-mode="local">👨‍👩‍👧 نفس الجهاز</button>
                            <button type="button" class="sl-mode-tab ${state.mode === 'bot' ? 'is-active' : ''}" data-sl-mode="bot">🤖 ضد الروبوت</button>
                        </div>

                        ${state.mode === 'online' ? `
                            <div class="sl-online-box">
                                <div class="sl-dual-method">
                                    <div class="sl-method-title">🔑 الطريقة ١: دخول مباشر بنفس رقم الغرفة</div>
                                    <p class="sl-pane-desc">اكتبوا <strong>نفس الرقم</strong> على كل الأجهزة (بابا، ميرنا، ماما...) وسيتفعّل الاتصال تلقائياً فوراً!</p>
                                    <input id="sl-room-input" type="text" inputmode="numeric" maxlength="8" class="sl-code-input"
                                        value="${escapeHtml(state.joinInput)}" placeholder="مثلاً: 2026" dir="ltr">
                                    ${state.copyFeedback ? `<div class="sl-inline-warn">${escapeHtml(state.copyFeedback)}</div>` : ''}
                                    <button type="button" class="sl-primary-btn" data-sl-action="join-room">🚀 دخول الغرفة بهذا الرقم الآن</button>
                                </div>

                                <div class="sl-or-divider"><span>أو</span></div>

                                <div class="sl-dual-method">
                                    <div class="sl-method-title">📲 الطريقة ٢: غرفة جديدة + رابط دعوة واتساب</div>
                                    <button type="button" class="sl-invite-create-btn" data-sl-action="create-room">✨ إنشاء غرفة برقم عشوائي + دعوة واتساب</button>
                                </div>
                            </div>
                        ` : state.mode === 'local' ? `
                            <div class="sl-online-box">
                                <h4 class="sl-sub-title">👥 عدد اللاعبين على نفس الجهاز</h4>
                                <div class="sl-chip-row" style="margin-bottom:10px;">
                                    ${[2, 3, 4].map(n => `
                                        <button type="button" class="sl-chip-btn ${state.localPlayerCount === n ? 'is-active' : ''}" data-sl-local-count="${n}">
                                            <span>${toArabicDigits(n)} لاعبين</span>
                                        </button>
                                    `).join('')}
                                </div>
                                <div class="sl-local-grid">${localNameInputsHtml}</div>
                                <p class="sl-pane-desc" style="margin-top:10px;">تناوبوا رمي النرد ثلاثي الأبعاد معاً على نفس التابلت أو الجوال بدون الحاجة لإنترنت!</p>
                                <button type="button" class="sl-primary-btn" data-sl-action="start-local">🎲 ابدأ اللعب العائلي الآن</button>
                            </div>
                        ` : `
                            <div class="sl-online-box">
                                <p class="sl-pane-desc">تحدّي الروبوت الذكي في سباق ممتع نحو المربع ١٠٠ 👑 مع السلالم الذهبية والثعابين الظريفة!</p>
                                <button type="button" class="sl-primary-btn" data-sl-action="start-bot">🤖 ابدأ التحدي ضد الروبوت</button>
                            </div>
                        `}

                        <div class="sl-mini-rules">
                            <div><span>👨‍👩‍👧</span><strong>حتى ٤ لاعبين</strong><small>بابا وميرنا وماما معاً!</small></div>
                            <div><span>🎲</span><strong>رقم ٦ = هدية!</strong><small>رمية إضافية فورية</small></div>
                            <div><span>🎙️</span><strong>لاسلكي عائلي</strong><small>الكل يسمع بعضه فوراً</small></div>
                        </div>
                    </section>
                </div>
            </div>
        `;
    }

    function renderPlayingHtml() {
        return `
            <div class="sl-match-grid">
                <!-- Board Column -->
                <div class="sl-board-col">
                    <div class="sl-board-frame">
                        <canvas id="sl-board-canvas" class="sl-board-canvas" width="${BOARD_SIZE}" height="${BOARD_SIZE}" aria-label="لوحة السلم والثعبان"></canvas>
                        <div id="sl-emotes-layer" class="sl-emotes-layer" aria-live="polite"></div>
                        <div id="sl-match-overlay" class="sl-match-overlay hidden"></div>
                    </div>
                </div>

                <!-- Interactive Dice, Walkie-Talkie, Players, Invite & Reactions Sidebar -->
                <aside class="sl-sidebar-col">
                    <div id="sl-conn-card"></div>
                    <div id="sl-players-card" class="sl-card"></div>
                    <div id="sl-dice-card" class="sl-card sl-dice-card">
                        ${renderDiceCubeHtml()}
                        <div id="sl-dice-controls"></div>
                    </div>
                    <div id="sl-voice-card"></div>
                    <div class="sl-card sl-emotes-card">
                        <div class="sl-card-title-sm">💌 رسائل العائلة السريعة</div>
                        <div class="sl-emote-bar">
                            ${QUICK_EMOTES.map(em => `
                                <button type="button" class="sl-emote-btn" data-sl-emote="${em.id}" title="${escapeHtml(em.text)}">
                                    <span>${em.icon}</span><span>${escapeHtml(em.text)}</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                    <div id="sl-log-card" class="sl-card sl-log-card"></div>
                </aside>
            </div>
        `;
    }

    function renderFloatingEmotes() {
        const layer = containerEl && containerEl.querySelector('#sl-emotes-layer');
        if (!layer) return;
        layer.innerHTML = state.floatingEmotes.map(e => `
            <div class="sl-emote-bubble">
                <span class="sl-em-ico">${e.icon}</span>
                <span>${e.fromName ? `<strong>${escapeHtml(e.fromName)}:</strong> ` : ''}${escapeHtml(e.text)}</span>
            </div>
        `).join('');
    }

    function renderDiceAndControls() {
        const host = containerEl && containerEl.querySelector('#sl-dice-controls');
        if (!host) return;
        const canRoll = canCurrentPlayerRoll();
        const activePlayer = state.players[state.turn] || state.players[0];
        const waitingPeer = state.mode === 'online' && !state.peerConnected;

        let statusText = '';
        if (state.winner !== null && state.players[state.winner]) {
            statusText = `🏆 فاز ${state.players[state.winner].name}!`;
        } else if (waitingPeer) {
            statusText = '⏳ بانتظار دخول لاعب ثانٍ بنفس الرقم...';
        } else if (state.diceRolling) {
            statusText = `🎲 ${activePlayer.name} يرمي النرد...`;
        } else if (state.mode === 'online' && state.turn !== state.mySlot) {
            statusText = `⏳ دور ${activePlayer.name} الآن — انتظر الرمية!`;
        } else {
            statusText = `✨ دور ${activePlayer.name} الآن!`;
        }

        host.innerHTML = `
            <div class="sl-dice-banner ${state.diceResultBanner ? 'is-shown' : ''}">${escapeHtml(state.diceResultBanner || statusText)}</div>
            <button type="button" id="sl-roll-btn" class="sl-roll-btn ${canRoll ? 'is-ready' : ''}" data-sl-action="roll" ${canRoll ? '' : 'disabled'}>
                ${state.diceRolling ? '🎲 جاري الرمي...' : (canRoll ? `🎲 ارمِ النرد يا ${escapeHtml(activePlayer.name)}!` : statusText)}
            </button>
        `;
    }

    function renderVoicePanel() {
        const host = containerEl && containerEl.querySelector('#sl-voice-card');
        if (!host) return;
        if (state.mode !== 'online') {
            host.innerHTML = '';
            return;
        }
        const v = state.voice;
        const otherPlayers = state.players.filter((_, i) => i !== state.mySlot);
        const talkTarget = otherPlayers.length >= 2
            ? `العائلة (${toArabicDigits(state.players.length)} لاعبين)`
            : (otherPlayers[0]?.name || 'العائلة');

        const clipsHtml = v.clips.length > 0 ? `
            <div class="sl-voice-clips">
                ${v.clips.map(c => {
                    const isPlaying = v.playingId === c.clipId;
                    const needsTap = v.needsTapId === c.clipId;
                    const durStr = toArabicDigits(Math.max(1, Math.round(c.durationSec))) + 'ث';
                    const btnLabel = isPlaying ? '⏹️ إيقاف' : (needsTap ? '🔊 اسمع الآن' : '▶️ سماع');
                    return `
                        <div class="sl-voice-clip ${c.isMine ? 'is-mine' : ''} ${isPlaying ? 'is-playing' : ''} ${needsTap ? 'is-needs-tap' : ''}">
                            <div class="sl-vc-meta">
                                <strong>${c.isMine ? '📤 صوتك' : `🎙️ ${escapeHtml(c.fromName)}`}</strong>
                                <small>${isPlaying ? '🔊 جاري التشغيل...' : (needsTap ? 'اضغط للاستماع!' : `رسالة صوتية (${durStr})`)}</small>
                            </div>
                            <button type="button" class="sl-vc-play" data-sl-play-clip="${escapeHtml(c.clipId)}">${btnLabel}</button>
                        </div>
                    `;
                }).join('')}
            </div>
        ` : '';

        host.innerHTML = `
            <div class="sl-card sl-voice-card">
                <div class="sl-voice-head">
                    <div class="sl-card-title-sm">🎙️ اللاسلكي الصوتي العائلي</div>
                    <button type="button" class="sl-voice-mute-btn ${v.autoPlay ? '' : 'is-muted'}" data-sl-action="voice-autoplay" aria-pressed="${v.autoPlay}">
                        ${v.autoPlay ? '🔊 تشغيل تلقائي' : '🔇 متوقف'}
                    </button>
                </div>
                ${v.peerRecording ? `
                    <div class="sl-voice-peer-badge">🎙️ رسالة صوتية جارية من ${escapeHtml(v.peerRecordingName || 'اللاعب')}...</div>
                ` : ''}
                ${!state.peerConnected ? `
                    <div class="sl-voice-wait-note">🔒 يفتح اللاسلكي الصوتي تلقائياً فور انضمام لاعب ثانٍ للغرفة!</div>
                ` : `
                    <div class="sl-voice-controls">
                        <button type="button" id="sl-ptt-btn" class="sl-ptt-btn ${v.recording ? 'is-recording' : ''}" data-sl-action="voice-toggle">
                            ${v.recording ? '📨 إرسال الصوت للجميع!' : `🎙️ اضغط وتحدّث مع ${escapeHtml(talkTarget)}`}
                        </button>
                        ${v.recording ? `<button type="button" class="sl-ptt-cancel" data-sl-action="voice-cancel" aria-label="إلغاء التسجيل">✕</button>` : ''}
                    </div>
                    ${v.recording ? `
                        <div class="sl-rec-meter">
                            <span class="sl-rec-dot" aria-hidden="true"></span>
                            <div id="sl-voice-bars" class="sl-voice-bars" aria-hidden="true">
                                <span></span><span></span><span></span><span></span><span></span><span></span><span></span>
                            </div>
                            <span id="sl-rec-timer" class="sl-rec-timer">${formatVoiceTimer(v.recSeconds)} / ${formatVoiceTimer(MAX_VOICE_SECONDS)}</span>
                        </div>
                    ` : ''}
                    ${v.errorMsg ? `<div class="sl-voice-err">${escapeHtml(v.errorMsg)}</div>` : ''}
                    ${clipsHtml}
                `}
            </div>
        `;
    }

    function renderMatchSidebarStatus() {
        if (!containerEl || state.screen !== 'playing') return;

        // 0. Sync topbar family player count live
        const brandSub = containerEl.querySelector('#sl-brand-sub');
        if (brandSub && state.mode === 'online') {
            brandSub.textContent = `غرفة عائلية #${state.roomCode} (${toArabicDigits(state.players.length)}/${toArabicDigits(MAX_PLAYERS)} لاعبين)`;
        }

        // 1. Online Room Invite & Connection Card (supports 2–4 family players!)
        const connHost = containerEl.querySelector('#sl-conn-card');
        if (connHost) {
            if (state.mode === 'online') {
                const inviteUrl = getInviteUrl();
                const waText = encodeURIComponent(`🎲 هيا نلعب السلم والثعبان العائلية معاً في أكاديمية ميرنا!\n🔑 رقم الغرفة: ${state.roomCode}\n${inviteUrl}`);
                const pCount = state.players.length;
                const canAddMore = pCount < MAX_PLAYERS;
                const statusBadge = state.peerConnected
                    ? `<span class="sl-conn-pill is-ok">🟢 متصلون (${toArabicDigits(pCount)}/${toArabicDigits(MAX_PLAYERS)})</span>`
                    : state.connStatus === 'online'
                        ? `<span class="sl-conn-pill is-wait">🟡 اكتبوا الرقم ${toArabicDigits(state.roomCode)} على باقي الأجهزة</span>`
                        : `<span class="sl-conn-pill is-wait">🔄 جاري فتح الاتصال الفوري...</span>`;
                connHost.innerHTML = `
                    <div class="sl-card sl-room-card ${state.peerConnected ? 'is-compact' : ''}">
                        <div class="sl-room-top">
                            <div>
                                <span class="sl-room-lbl">${state.peerConnected ? 'الغرفة' : 'رقم الغرفة المشترك'}</span>
                                <strong class="sl-room-code" dir="ltr">${escapeHtml(state.roomCode)}</strong>
                            </div>
                            ${statusBadge}
                        </div>
                        ${!state.peerConnected ? `
                            <div class="sl-share-row">
                                <a class="sl-wa-btn" href="https://wa.me/?text=${waText}" target="_blank" rel="noopener">📲 دعوة عبر واتساب</a>
                                <button type="button" class="sl-copy-btn" data-sl-action="copy-invite">${state.copyFeedback || '📋 نسخ الرابط'}</button>
                            </div>
                        ` : (canAddMore ? `
                            <div class="sl-mini-invite-row">
                                <a class="sl-mini-wa" href="https://wa.me/?text=${waText}" target="_blank" rel="noopener">📲 دعوة ماما / لاعب إضافي</a>
                                <button type="button" class="sl-mini-copy" data-sl-action="copy-invite">${state.copyFeedback || '📋 نسخ'}</button>
                            </div>
                        ` : '')}
                    </div>
                `;
            } else {
                connHost.innerHTML = '';
            }
        }

        // 2. Family Players Scoreboard Cards (2, 3, or 4 players cleanly!)
        const pHost = containerEl.querySelector('#sl-players-card');
        if (pHost) {
            const waitingSlotHtml = (state.mode === 'online' && state.players.length < 2) ? `
                <div class="sl-player-pill is-waiting">
                    <div class="sl-p-avatar"><span>⏳</span></div>
                    <div class="sl-p-meta">
                        <strong>بانتظار باقي العائلة...</strong>
                        <span>يمكن دخول حتى ٤ لاعبين</span>
                    </div>
                </div>
            ` : '';
            pHost.innerHTML = `
                <div class="sl-players-row ${state.players.length >= 3 ? 'is-family' : ''}">
                    ${state.players.map((p, idx) => `
                        <div class="sl-player-pill ${state.turn === idx && state.winner === null ? 'is-turn' : ''}" style="--p-color:${p.color}">
                            <div class="sl-p-avatar">
                                ${p.photo ? `<img src="${p.photo}" alt="${escapeHtml(p.name)}">` : `<span>${p.avatar}</span>`}
                            </div>
                            <div class="sl-p-meta">
                                <strong>${escapeHtml(p.name)}${state.mode === 'online' && idx === state.mySlot ? ' (أنت)' : ''}</strong>
                                <span>المربع <b>${toArabicDigits(p.pos)}</b> / ١٠٠</span>
                            </div>
                        </div>
                    `).join('')}
                    ${waitingSlotHtml}
                </div>
            `;
        }

        // 3. Dice Controls & Walkie-Talkie Voice Panel
        renderDiceAndControls();
        renderVoicePanel();

        // 4. Activity Log
        const logHost = containerEl.querySelector('#sl-log-card');
        if (logHost) {
            logHost.innerHTML = `
                <div class="sl-card-title-sm">📜 أحداث اللوحة</div>
                <ul class="sl-log-list">
                    ${state.logEvents.map(ev => `<li>${escapeHtml(ev)}</li>`).join('')}
                </ul>
            `;
        }

        // 5. Overlay (Magic Snake Shield Quiz OR Victory Trophy!)
        const overlay = containerEl.querySelector('#sl-match-overlay');
        if (overlay) {
            if (state.winner !== null && state.players[state.winner]) {
                const winP = state.players[state.winner];
                overlay.classList.remove('hidden');
                overlay.innerHTML = `
                    <div class="sl-modal-card is-win">
                        <div class="sl-win-crown">🏆</div>
                        <div class="sl-win-avatar" style="border-color:${winP.color}">
                            ${winP.photo ? `<img src="${winP.photo}" alt="${escapeHtml(winP.name)}">` : `<span>${winP.avatar}</span>`}
                        </div>
                        <h3>مبروك الفوز يا ${escapeHtml(winP.name)}! 🎉</h3>
                        <p>وصل إلى القمة (المربع ١٠٠ 👑) بعد ${toArabicDigits(winP.rolls)} رميات وتسلّق ${toArabicDigits(winP.ladders)} سلالم!</p>
                        <div class="sl-modal-actions">
                            <button type="button" class="sl-primary-btn" data-sl-action="rematch">🔁 جولة جديدة معاً!</button>
                            <button type="button" class="sl-secondary-btn" data-sl-action="back-lobby">⚙️ العودة لقاعة الغرف</button>
                        </div>
                    </div>
                `;
            } else if (state.pendingShield) {
                const { slot, from, to, question } = state.pendingShield;
                const activeP = state.players[slot] || state.players[0];
                const canAnswer = state.mode !== 'online' || slot === state.mySlot;
                overlay.classList.remove('hidden');
                overlay.innerHTML = `
                    <div class="sl-modal-card is-shield">
                        <div class="sl-win-crown">🛡️🐍</div>
                        <h3>درع الثعبان السحري!</h3>
                        <p>${canAnswer ? `أجب صح لتحمي نفسك من النزول من ${toArabicDigits(from)} إلى ${toArabicDigits(to)}!` : `⏳ بانتظار إجابة ${escapeHtml(activeP.name)} لتفعيل الدرع السحري...`}</p>
                        <div class="sl-shield-q">${escapeHtml(question.q)}</div>
                        <div class="sl-shield-opts">
                            ${question.options.map((opt, idx) => `
                                <button type="button" class="sl-shield-opt" data-sl-shield-ans="${idx}" ${canAnswer ? '' : 'disabled'}>${escapeHtml(opt)}</button>
                            `).join('')}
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
            <div class="sl-app">
                <header class="sl-topbar">
                    <div class="sl-topbar-start">
                        <button type="button" class="sl-exit-btn" data-sl-action="exit">
                            <span>🏠</span><span>الأكاديمية</span>
                        </button>
                        <div class="sl-brand">
                            <h1>🪜 السلم والثعبان العائلية</h1>
                            <p id="sl-brand-sub">${state.screen === 'playing' && state.mode === 'online'
                                ? `غرفة عائلية #${escapeHtml(state.roomCode)} (${toArabicDigits(state.players.length)}/${toArabicDigits(MAX_PLAYERS)} لاعبين)`
                                : 'العبوا معاً أونلاين حتى ٤ لاعبين + لاسلكي صوتي عائلي 🎙️'}</p>
                        </div>
                    </div>
                    <div class="sl-topbar-actions">
                        ${state.screen === 'playing' ? `
                            <button type="button" class="sl-pill-btn" data-sl-action="rematch">🔁 جولة جديدة</button>
                            <button type="button" class="sl-pill-btn" data-sl-action="back-lobby">⚙️ الغرف</button>
                        ` : ''}
                    </div>
                </header>

                ${state.screen === 'lobby' ? renderLobbyHtml() : renderPlayingHtml()}
            </div>
        `;

        if (state.screen === 'playing') {
            canvasEl = containerEl.querySelector('#sl-board-canvas');
            setupHiDpiCanvas();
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
        canvasEl.width = Math.round(BOARD_SIZE * dpr);
        canvasEl.height = Math.round(BOARD_SIZE * dpr);
        ctx2d = canvasEl.getContext('2d');
        if (ctx2d) ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    /* ── DOM Event Delegation ── */
    function handleClick(ev) {
        unlockVoiceAudio();

        const avBtn = ev.target.closest('[data-sl-avatar]');
        if (avBtn) {
            state.profile.avatar = avBtn.dataset.slAvatar;
            saveProfile();
            renderFull();
            return;
        }

        const thBtn = ev.target.closest('[data-sl-theme]');
        if (thBtn) {
            state.profile.themeId = thBtn.dataset.slTheme;
            saveProfile();
            renderFull();
            return;
        }

        const modeBtn = ev.target.closest('[data-sl-mode]');
        if (modeBtn) {
            state.mode = modeBtn.dataset.slMode;
            state.copyFeedback = '';
            renderFull();
            return;
        }

        const countBtn = ev.target.closest('[data-sl-local-count]');
        if (countBtn) {
            state.localPlayerCount = Math.max(2, Math.min(MAX_PLAYERS, parseInt(countBtn.dataset.slLocalCount, 10) || 2));
            renderFull();
            return;
        }

        const emBtn = ev.target.closest('[data-sl-emote]');
        if (emBtn) {
            sendEmote(emBtn.dataset.slEmote);
            return;
        }

        const playBtn = ev.target.closest('[data-sl-play-clip]');
        if (playBtn) {
            const cid = playBtn.dataset.slPlayClip;
            if (state.voice.playingId === cid) stopActivePlayback();
            else playVoiceClip(cid, false);
            return;
        }

        const shieldAns = ev.target.closest('[data-sl-shield-ans]');
        if (shieldAns && !shieldAns.disabled) {
            submitShieldAnswer(parseInt(shieldAns.dataset.slShieldAns, 10));
            return;
        }

        const actEl = ev.target.closest('[data-sl-action]');
        if (!actEl) return;
        const act = actEl.dataset.slAction;

        if (act === 'exit') {
            if (typeof app !== 'undefined' && typeof app.exitSnakesLadders === 'function') app.exitSnakesLadders();
            else if (typeof app !== 'undefined' && typeof app.goHome === 'function') app.goHome();
        } else if (act === 'remove-photo') {
            state.profile.photoDataUrl = '';
            state.profile.sharePhotoInRoom = false;
            saveProfile();
            renderFull();
        } else if (act === 'create-room') {
            openOnlineRoom(true);
        } else if (act === 'join-room') {
            const inp = containerEl.querySelector('#sl-room-input');
            const code = inp ? inp.value : state.joinInput;
            state.joinInput = normalizeRoomCode(code);
            openOnlineRoom(false, state.joinInput);
        } else if (act === 'start-local') {
            startLocalOrBotMatch('local');
        } else if (act === 'start-bot') {
            startLocalOrBotMatch('bot');
        } else if (act === 'roll') {
            triggerDiceRoll();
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
            setTimeout(() => {
                state.copyFeedback = '';
                renderMatchSidebarStatus();
            }, 2200);
        }
    }

    function handleInputOrChange(ev) {
        if (ev.target.id === 'sl-name-input') {
            state.profile.playerName = ev.target.value.slice(0, 18);
            saveProfile();
        } else if (ev.target.dataset && ev.target.dataset.slLocalName !== undefined) {
            const idx = parseInt(ev.target.dataset.slLocalName, 10);
            if (idx >= 0 && idx < MAX_PLAYERS - 1) {
                state.localExtraNames[idx] = ev.target.value.slice(0, 18);
            }
        } else if (ev.target.id === 'sl-room-input') {
            state.joinInput = normalizeRoomCode(ev.target.value);
        } else if (ev.target.id === 'sl-shield-toggle') {
            state.profile.shieldMode = Boolean(ev.target.checked);
            saveProfile();
        } else if (ev.target.id === 'sl-share-photo-toggle') {
            state.profile.sharePhotoInRoom = Boolean(ev.target.checked);
            saveProfile();
        } else if (ev.target.id === 'sl-photo-file' && ev.target.files && ev.target.files[0]) {
            cropPhotoFileToDataUrl(ev.target.files[0], (dataUrl) => {
                state.profile.photoDataUrl = dataUrl;
                saveProfile();
                renderFull();
            });
        }
    }

    function handleKeyDown(ev) {
        if (ev.key === 'Enter' && ev.target && ev.target.id === 'sl-room-input') {
            ev.preventDefault();
            state.joinInput = normalizeRoomCode(ev.target.value);
            openOnlineRoom(false, state.joinInput);
        }
    }

    /* ── Public Lifecycle API ── */
    function init(container, initialRoomCode = '') {
        cleanup();
        containerEl = container || (typeof document !== 'undefined' ? document.getElementById('snakes-ladders-container') : null);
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
        lastTs = 0;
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
        if (containerEl) {
            containerEl.removeEventListener('click', handleClick);
            containerEl.removeEventListener('input', handleInputOrChange);
            containerEl.removeEventListener('change', handleInputOrChange);
            containerEl.removeEventListener('keydown', handleKeyDown);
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
            turnSeq: state.turnSeq,
            lastDice: state.lastDice,
            diceRolling: state.diceRolling,
            animating: state.animating,
            winner: state.winner,
            shieldMode: state.profile.shieldMode,
            themeId: state.profile.themeId,
            playersCount: state.players.length,
            players: state.players.map(p => ({ name: p.name, avatar: p.avatar, pos: p.pos, rolls: p.rolls, color: p.color, hasPhoto: Boolean(p.photo) })),
            floatingEmotesCount: state.floatingEmotes.length,
            voiceRecording: state.voice.recording,
            peerVoiceRecording: state.voice.peerRecording,
            voiceAutoPlay: state.voice.autoPlay,
            voiceClipsCount: state.voice.clips.length
        };
    }

    const api = {
        MAX_PLAYERS, PLAYER_PALETTES,
        LADDERS, SNAKES, LADDER_MAP, SNAKE_MAP, AVATARS, QUICK_EMOTES, BOARD_THEMES, SHIELD_QUESTIONS, MQTT_BROKERS,
        MAX_VOICE_SECONDS, MAX_VOICE_BASE64_LEN,
        encodeRemainingLength, decodeRemainingLength,
        buildConnectPacket, buildSubscribePacket, buildPublishPacket, buildPingReqPacket, parseMqttPackets,
        normalizeRoomCode, generateRoomCode, squareToCoords, computeMoveOutcome, cleanStoredProfile,
        mergeRoomRoster, getMultiTokenOffset,
        pickBestAudioMimeType, validateVoicePayload, formatVoiceTimer, base64ToUint8Array,
        init, cleanup, openOnlineRoom, startLocalOrBotMatch, triggerDiceRoll, sendEmote, requestRematch,
        sendVoiceClipData, playVoiceClip, getState
    };

    if (typeof window !== 'undefined') window.SnakesLadders = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    return api;
})();
