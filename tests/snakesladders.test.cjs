const test = require('node:test');
const assert = require('node:assert/strict');
const SL = require('../js/games/snakesladders.js');

const DUTCH_FORBIDDEN = /Klokdiploma|Hele uren|Halve uren|Kwartieren|Sprongen|Analoog|Digitaal|Tijdsduur|Stationsklok|Time Timer|\bNS\b|هولند|هولَند|الهولند|Woordtrap|Woordspin/i;

test('SnakesLadders board geometry follows exact 10x10 Boustrophedon coordinates from 1 to 100', () => {
    const s1 = SL.squareToCoords(1);
    const s10 = SL.squareToCoords(10);
    const s11 = SL.squareToCoords(11);
    const s20 = SL.squareToCoords(20);
    const s91 = SL.squareToCoords(91);
    const s100 = SL.squareToCoords(100);

    assert.equal(s1.rowFromBottom, 0); assert.equal(s1.col, 0); assert.equal(s1.canvasRow, 9);
    assert.equal(s10.rowFromBottom, 0); assert.equal(s10.col, 9); assert.equal(s10.canvasRow, 9);
    assert.equal(s11.rowFromBottom, 1); assert.equal(s11.col, 9); assert.equal(s11.canvasRow, 8);
    assert.equal(s20.rowFromBottom, 1); assert.equal(s20.col, 0); assert.equal(s20.canvasRow, 8);
    assert.equal(s91.rowFromBottom, 9); assert.equal(s91.col, 9); assert.equal(s91.canvasRow, 0);
    assert.equal(s100.rowFromBottom, 9); assert.equal(s100.col, 0); assert.equal(s100.canvasRow, 0);
});

test('All 8 ladders and 8 snakes are strictly monotonic, within 2..99, and completely disjoint (zero cycles)', () => {
    assert.equal(SL.LADDERS.length, 8);
    assert.equal(SL.SNAKES.length, 8);
    const usedSquares = new Set();

    for (const lad of SL.LADDERS) {
        assert.ok(lad.from >= 2 && lad.from <= 99, `Ladder start out of bounds: ${lad.from}`);
        assert.ok(lad.to >= 2 && lad.to <= 99, `Ladder end out of bounds: ${lad.to}`);
        assert.ok(lad.to > lad.from, `Ladder must go strictly up: ${lad.from} -> ${lad.to}`);
        assert.ok(!usedSquares.has(lad.from), `Duplicate ladder start square: ${lad.from}`);
        assert.ok(!usedSquares.has(lad.to), `Duplicate ladder end square: ${lad.to}`);
        usedSquares.add(lad.from);
        usedSquares.add(lad.to);
    }

    for (const sn of SL.SNAKES) {
        assert.ok(sn.from >= 2 && sn.from <= 99, `Snake head out of bounds: ${sn.from}`);
        assert.ok(sn.to >= 2 && sn.to <= 99, `Snake tail out of bounds: ${sn.to}`);
        assert.ok(sn.to < sn.from, `Snake must go strictly down: ${sn.from} -> ${sn.to}`);
        assert.ok(!usedSquares.has(sn.from), `Snake head collides with existing endpoint: ${sn.from}`);
        assert.ok(!usedSquares.has(sn.to), `Snake tail collides with existing endpoint: ${sn.to}`);
        usedSquares.add(sn.from);
        usedSquares.add(sn.to);
    }
});

test('computeMoveOutcome accurately handles normal rolls, ladders, snakes, Magic Shield, roll-6 bonus streak cap, and square-100 win', () => {
    // Normal roll from start (pos 0 + 3 -> 3)
    const m1 = SL.computeMoveOutcome(0, 3, 0, false);
    assert.equal(m1.landing, 3);
    assert.equal(m1.finalPos, 3);
    assert.equal(m1.event, 'normal');
    assert.equal(m1.extraTurn, false);

    // Ladder climb (pos 0 + 4 -> 4 -> 25)
    const mLad = SL.computeMoveOutcome(0, 4, 0, false);
    assert.equal(mLad.landing, 4);
    assert.equal(mLad.finalPos, 25);
    assert.equal(mLad.event, 'ladder');

    // Snake slide without shield vs with shield (pos 14 + 3 -> 17 -> 7)
    const mSn = SL.computeMoveOutcome(14, 3, 0, false);
    assert.equal(mSn.landing, 17);
    assert.equal(mSn.finalPos, 7);
    assert.equal(mSn.event, 'snake');
    assert.equal(mSn.requiresShield, false);

    const mShield = SL.computeMoveOutcome(14, 3, 0, true);
    assert.equal(mShield.event, 'snake');
    assert.equal(mShield.requiresShield, true);

    // Roll 6 grants bonus turn up to 2 consecutive streaks, then passes turn cleanly
    const b1 = SL.computeMoveOutcome(10, 6, 0, false);
    assert.equal(b1.extraTurn, true);
    assert.equal(b1.nextBonusStreak, 1);

    const b2 = SL.computeMoveOutcome(16, 6, 1, false);
    assert.equal(b2.extraTurn, true);
    assert.equal(b2.nextBonusStreak, 2);

    const bCap = SL.computeMoveOutcome(22, 6, 2, false);
    assert.equal(bCap.extraTurn, false);
    assert.equal(bCap.nextBonusStreak, 0);

    // Reaching or overshooting 100 caps cleanly at 100 and wins immediately
    const mWin = SL.computeMoveOutcome(98, 5, 0, false);
    assert.equal(mWin.landing, 100);
    assert.equal(mWin.finalPos, 100);
    assert.equal(mWin.event, 'win');
    assert.equal(mWin.extraTurn, false);
});

test('MQTT 3.1.1 binary encoder and parser round-trip CONNECT, SUBSCRIBE, PINGREQ, Arabic UTF-8 PUBLISH, multi-byte lengths, and chunked buffers', () => {
    // 1. Variable-length Remaining Length codec across 1-, 2-, and 3-byte thresholds
    for (const len of [0, 1, 127, 128, 300, 16383, 16384, 50000]) {
        const enc = new Uint8Array([0x30, ...SL.encodeRemainingLength(len)]);
        const dec = SL.decodeRemainingLength(enc, 1);
        assert.equal(dec.value, len, `Remaining length round-trip failed for ${len}`);
    }

    // 2. CONNECT, SUBSCRIBE & PINGREQ wire headers match MQTT 3.1.1 specification
    const conn = SL.buildConnectPacket('sl_test_123', 30);
    assert.equal(conn[0], 0x10);
    assert.equal(conn[conn.indexOf(0x4d)], 0x4d); // 'M' in MQTT

    const sub = SL.buildSubscribePacket(7, 'mirna-academy/snakes-v1/room/4829');
    assert.equal(sub[0], 0x82); // MQTT 3.1.1 requires 0x82 fixed header for SUBSCRIBE

    const ping = SL.buildPingReqPacket();
    assert.deepEqual(Array.from(ping), [0xC0, 0x00]);

    // 3. PUBLISH with rich Arabic UTF-8 JSON payload (> 150 bytes to test 2-byte varint!)
    const topic = 'mirna-academy/snakes-v1/room/4829';
    const msgObj = {
        type: 'ROLL',
        room: '4829',
        seq: 5,
        slot: 0,
        dice: 6,
        senderName: 'بابا وميرنا في مغامرة السلم والثعبان أونلاين 🎲🪜🐍',
        note: 'أحسنتِ يا بطلتي الرائعة في أكاديمية ميرنا العالمية!'
    };
    const pub = SL.buildPublishPacket(topic, JSON.stringify(msgObj), true);
    assert.equal(pub[0], 0x31); // QoS 0 + Retain bit set

    // Coalesce CONNACK + PUBLISH + PINGRESP in one stream AND feed in two split chunks!
    const connack = new Uint8Array([0x20, 0x02, 0x00, 0x00]);
    const pingresp = new Uint8Array([0xD0, 0x00]);
    const combined = new Uint8Array(connack.length + pub.length + pingresp.length);
    combined.set(connack, 0);
    combined.set(pub, connack.length);
    combined.set(pingresp, connack.length + pub.length);

    // Split mid-PUBLISH to verify partial chunk reassembly
    const splitAt = connack.length + 25;
    const part1 = SL.parseMqttPackets(combined.slice(0, splitAt));
    assert.equal(part1.packets.length, 1);
    assert.equal(part1.packets[0].type, 'CONNACK');
    assert.equal(part1.packets[0].returnCode, 0);

    const stitched = new Uint8Array(part1.remainder.length + (combined.length - splitAt));
    stitched.set(part1.remainder, 0);
    stitched.set(combined.slice(splitAt), part1.remainder.length);

    const part2 = SL.parseMqttPackets(stitched);
    assert.equal(part2.packets.length, 2);
    assert.equal(part2.packets[0].type, 'PUBLISH');
    assert.equal(part2.packets[0].topic, topic);
    assert.equal(part2.packets[0].retain, true);
    assert.deepEqual(JSON.parse(part2.packets[0].payload), msgObj);
    assert.equal(part2.packets[1].type, 'PINGRESP');
    assert.equal(part2.remainder.length, 0);
});

test('Room code normalization, profile sanitization, and zero Dutch text checks pass cleanly', () => {
    assert.equal(SL.normalizeRoomCode(' ٤٨٢٩ '), '4829');
    assert.equal(SL.normalizeRoomCode('ab-12!34'), 'AB1234');
    assert.ok(/^\d{4}$/.test(SL.generateRoomCode()));

    const clean = SL.cleanStoredProfile({
        playerName: '  ميرنا البطلة  ',
        avatar: 'invalid_emoji',
        photoDataUrl: 'javascript:alert(1)',
        sharePhotoInRoom: true,
        themeId: 'unknown',
        shieldMode: true,
        wins: -4,
        gamesPlayed: '12'
    });
    assert.equal(clean.playerName, 'ميرنا البطلة');
    assert.equal(clean.avatar, '👧🏽');
    assert.equal(clean.photoDataUrl, '');
    assert.equal(clean.themeId, 'royal');
    assert.equal(clean.shieldMode, true);
    assert.equal(clean.wins, 0);
    assert.equal(clean.gamesPlayed, 12);

    // Valid compressed JPEG data URL passes sanitization safely
    const withPhoto = SL.cleanStoredProfile({ photoDataUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==' });
    assert.equal(withPhoto.photoDataUrl, 'data:image/jpeg;base64,/9j/4AAQSkZJRg==');

    for (const em of SL.QUICK_EMOTES) assert.ok(!DUTCH_FORBIDDEN.test(em.text));
    for (const th of SL.BOARD_THEMES) assert.ok(!DUTCH_FORBIDDEN.test(th.name));
    for (const sq of SL.SHIELD_QUESTIONS) assert.ok(!DUTCH_FORBIDDEN.test(sq.q));
});

test('Walkie-Talkie codec picker prioritizes cross-platform audio/mp4 (iOS Safari + Android Chrome) and validates ephemeral voice payloads strictly', () => {
    // Prefer audio/mp4 when supported alongside webm
    const bothSupported = { isTypeSupported: m => m === 'audio/mp4' || m === 'audio/webm;codecs=opus' };
    assert.equal(SL.pickBestAudioMimeType(bothSupported), 'audio/mp4');

    const aacExplicit = { isTypeSupported: m => m === 'audio/mp4;codecs=mp4a.40.2' || m === 'audio/webm;codecs=opus' };
    assert.equal(SL.pickBestAudioMimeType(aacExplicit), 'audio/mp4;codecs=mp4a.40.2');

    // Fallback cleanly to webm opus when mp4 isn't supported
    const webmOnly = { isTypeSupported: m => m === 'audio/webm;codecs=opus' };
    assert.equal(SL.pickBestAudioMimeType(webmOnly), 'audio/webm;codecs=opus');

    // Graceful empty fallback if MediaRecorder unavailable
    assert.equal(SL.pickBestAudioMimeType({}), '');

    // Strict payload validator accepts clean audio clips
    const valid = SL.validateVoicePayload({
        clipId: 'vc_12345',
        mime: 'audio/mp4',
        data: 'AAAAIGZ0eXBpc29t',
        durationSec: 4.35,
        fromName: 'ميرنا البطلة',
        fromSlot: 1
    });
    assert.ok(valid);
    assert.equal(valid.mime, 'audio/mp4');
    assert.equal(valid.durationSec, 4.4);
    assert.equal(valid.fromName, 'ميرنا البطلة');
    assert.equal(valid.fromSlot, 1);

    // Rejects malicious MIME types, invalid base64, empty payloads, and oversized clips
    assert.equal(SL.validateVoicePayload({ mime: 'text/html', data: 'AAAA', durationSec: 2 }), null);
    assert.equal(SL.validateVoicePayload({ mime: 'audio/mp4', data: 'not valid base64!!!', durationSec: 2 }), null);
    assert.equal(SL.validateVoicePayload({ mime: 'audio/mp4', data: '', durationSec: 2 }), null);
    assert.equal(SL.validateVoicePayload({ mime: 'audio/mp4', data: 'A'.repeat(SL.MAX_VOICE_BASE64_LEN + 4), durationSec: 2 }), null);

    // Arabic timer formatting
    assert.equal(SL.formatVoiceTimer(0), '٠:٠٠');
    assert.equal(SL.formatVoiceTimer(7), '٠:٠٧');
    assert.equal(SL.formatVoiceTimer(12), '٠:١٢');

    // Realistic ~20 KB voice clip MQTT 3.1.1 PUBLISH binary round-trip (non-retained!)
    const voicePayload = JSON.stringify({
        type: 'VOICE_CLIP',
        room: '4829',
        clipId: 'vc_large',
        mime: 'audio/mp4',
        data: 'UklGRiQAAABXQVZF'.repeat(1200), // ~19.2 KB base64
        durationSec: 6.2,
        fromName: 'ميرنا'
    });
    const pkt = SL.buildPublishPacket('mirna-academy/snakes-v1/room/4829', voicePayload, false);
    assert.equal(pkt[0], 0x30, 'Voice clips must be non-retained QoS 0 (0x30)');
    const parsed = SL.parseMqttPackets(pkt);
    assert.equal(parsed.packets.length, 1);
    assert.equal(parsed.packets[0].retain, false);
    assert.equal(JSON.parse(parsed.packets[0].payload).clipId, 'vc_large');

    // Lossless Base64 -> Uint8Array binary decode check (RIFF...WAVE header)
    const wavBytes = SL.base64ToUint8Array('UklGRigAAABXQVZF');
    assert.equal(wavBytes.length, 12);
    assert.equal(String.fromCharCode(...wavBytes.slice(0, 4)), 'RIFF');
    assert.equal(String.fromCharCode(...wavBytes.slice(8, 12)), 'WAVE');

    // Mom (slot 2) and Guest (slot 3) voice payloads preserve exact slot index
    const momVoice = SL.validateVoicePayload({ mime: 'audio/mp4', data: 'AAAAIGZ0eXBpc29t', durationSec: 3, fromName: 'ماما', fromSlot: 2 });
    assert.equal(momVoice.fromSlot, 2);
    const p4Voice = SL.validateVoicePayload({ mime: 'audio/mp4', data: 'AAAAIGZ0eXBpc29t', durationSec: 3, fromName: 'ضيف', fromSlot: 3 });
    assert.equal(p4Voice.fromSlot, 3);
});

test('Smart 2-4 player room roster merges deterministically, caps at 4, and computes clean multi-token offsets', () => {
    assert.equal(SL.MAX_PLAYERS, 4);
    assert.equal(SL.PLAYER_PALETTES.length, 4);
    assert.ok(SL.AVATARS.includes('👩🏽'), 'Mom avatar included');
    assert.ok(SL.QUICK_EMOTES.some(e => e.id === 'love_mom' && e.text.includes('ماما')), 'Family quick messages include Mom');
    assert.ok(SL.QUICK_EMOTES.some(e => e.id === 'love_all'), 'Family quick messages include Love-All');

    const ts = 1700000000000;
    const dad = { clientId: 'sl_aaa', joinedAt: ts, name: 'بابا', avatar: '👨🏽' };
    const mirna = { clientId: 'sl_bbb', joinedAt: ts, name: 'ميرنا', avatar: '👧🏽' };
    const mom = { clientId: 'sl_ccc', joinedAt: ts + 50, name: 'ماما', avatar: '👩🏽' };
    const guest = { clientId: 'sl_ddd', joinedAt: ts + 90, name: 'جدو', avatar: '👑' };
    const extra5 = { clientId: 'sl_eee', joinedAt: ts + 120, name: 'خامس', avatar: '🦁' };

    let rA = SL.mergeRoomRoster([dad], mirna).roster;
    rA = SL.mergeRoomRoster(rA, mom).roster;
    let rB = SL.mergeRoomRoster([mirna], dad).roster;
    rB = SL.mergeRoomRoster(rB, mom).roster;
    assert.deepEqual(rA.map(p => p.clientId), ['sl_aaa', 'sl_bbb', 'sl_ccc']);
    assert.deepEqual(rA.map(p => p.clientId), rB.map(p => p.clientId));

    const res4 = SL.mergeRoomRoster(rA, guest);
    assert.equal(res4.accepted, true);
    assert.equal(res4.roster.length, 4);
    const res5 = SL.mergeRoomRoster(res4.roster, extra5);
    assert.equal(res5.accepted, false);
    assert.equal(res5.full, true);
    assert.equal(res5.roster.length, 4);

    for (const count of [1, 2, 3, 4]) {
        const pts = new Set();
        for (let i = 0; i < count; i++) {
            const off = SL.getMultiTokenOffset(i, count);
            pts.add(`${off.dx},${off.dy}`);
            assert.ok(off.radius >= 14 && off.radius <= 19);
        }
        assert.equal(pts.size, count, `All ${count} tokens on same square have distinct positions`);
    }
});


