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
