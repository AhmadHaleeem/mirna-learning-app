const test = require('node:test');
const assert = require('node:assert/strict');
const Connect4Online = require('../js/games/connect4online.js');

const DUTCH_FORBIDDEN = /Klokdiploma|Hele uren|Halve uren|Kwartieren|Sprongen|Analoog|Digitaal|Tijdsduur|Stationsklok|Time Timer|\bNS\b|هولند|هولَند|الهولند|Woordtrap|Woordspin/i;

test('Connect4Online board initialization, gravity drop, and full-column rejection work accurately', () => {
    const b = Connect4Online.createBoard();
    assert.equal(b.length, 6);
    assert.equal(b[0].length, 7);
    assert.equal(Connect4Online.getLowestEmptyRow(b, 3), 5);
    assert.equal(Connect4Online.getLowestEmptyRow(b, -1), -1);
    assert.equal(Connect4Online.getLowestEmptyRow(b, 7), -1);
    assert.deepEqual(Connect4Online.getValidColumns(b), [3, 2, 4, 1, 5, 0, 6]);

    // Fill column 2 completely (6 rows)
    let cur = b;
    for (let i = 0; i < 6; i++) {
        const res = Connect4Online.applyDrop(cur, 2, (i % 2) + 1);
        assert.ok(res, `Drop ${i} succeeds`);
        assert.equal(res.row, 5 - i);
        cur = res.board;
    }
    // Original board stays untouched (immutable applyDrop)
    assert.equal(b[5][2], 0);
    // 7th drop in full column is cleanly rejected
    assert.equal(Connect4Online.getLowestEmptyRow(cur, 2), -1);
    assert.equal(Connect4Online.applyDrop(cur, 2, 1), null);
    assert.ok(!Connect4Online.getValidColumns(cur).includes(2));
});

test('Connect4Online checkWinner detects horizontal, vertical, both diagonals, 5-in-a-row, and exact draws', () => {
    // 1. Horizontal win (bottom row cols 1..4)
    const hBoard = Connect4Online.createBoard();
    [1, 2, 3, 4].forEach(c => { hBoard[5][c] = 1; });
    const hWin = Connect4Online.checkWinner(hBoard);
    assert.equal(hWin.winner, 1);
    assert.equal(hWin.cells.length, 4);

    // 2. Vertical win (col 5 rows 2..5)
    const vBoard = Connect4Online.createBoard();
    [2, 3, 4, 5].forEach(r => { vBoard[r][5] = 2; });
    const vWin = Connect4Online.checkWinner(vBoard);
    assert.equal(vWin.winner, 2);
    assert.equal(vWin.cells.length, 4);

    // 3. Diagonal \ win
    const d1Board = Connect4Online.createBoard();
    [[2, 1], [3, 2], [4, 3], [5, 4]].forEach(([r, c]) => { d1Board[r][c] = 1; });
    const d1Win = Connect4Online.checkWinner(d1Board);
    assert.equal(d1Win.winner, 1);
    assert.equal(d1Win.cells.length, 4);

    // 4. Diagonal / win
    const d2Board = Connect4Online.createBoard();
    [[5, 1], [4, 2], [3, 3], [2, 4]].forEach(([r, c]) => { d2Board[r][c] = 2; });
    const d2Win = Connect4Online.checkWinner(d2Board);
    assert.equal(d2Win.winner, 2);
    assert.equal(d2Win.cells.length, 4);

    // 5. 5-in-a-row run capture
    const fiveBoard = Connect4Online.createBoard();
    [1, 2, 3, 4, 5].forEach(c => { fiveBoard[5][c] = 1; });
    const fiveWin = Connect4Online.checkWinner(fiveBoard);
    assert.equal(fiveWin.winner, 1);
    assert.equal(fiveWin.cells.length, 5);

    // 6. Full board draw with zero 4-in-a-row
    const drawBoard = [
        [1, 1, 2, 1, 1, 2, 1],
        [2, 2, 1, 2, 2, 1, 2],
        [1, 1, 2, 1, 1, 2, 1],
        [2, 2, 1, 2, 2, 1, 2],
        [1, 1, 2, 1, 1, 2, 1],
        [2, 2, 1, 2, 2, 1, 2]
    ];
    assert.equal(Connect4Online.checkWinner(drawBoard), null);
    assert.equal(Connect4Online.isBoardFull(drawBoard), true);
});

test('Connect4Online Alpha-Beta Bot finds immediate wins, blocks threats, and stays ultra-fast', () => {
    // Immediate win on col 3
    const winNow = Connect4Online.createBoard();
    winNow[5][0] = 2; winNow[5][1] = 2; winNow[5][2] = 2;
    for (const lvl of ['easy', 'smart', 'champion']) {
        assert.equal(Connect4Online.chooseBotMove(winNow, 2, lvl), 3, `${lvl} bot takes immediate win`);
    }

    // Immediate opponent threat on col 4
    const mustBlock = Connect4Online.createBoard();
    mustBlock[5][1] = 1; mustBlock[5][2] = 1; mustBlock[5][3] = 1;
    mustBlock[5][0] = 2; // prevent double-sided open win ambiguity
    for (const lvl of ['smart', 'champion']) {
        assert.equal(Connect4Online.chooseBotMove(mustBlock, 2, lvl), 4, `${lvl} bot blocks opponent 3-in-a-row`);
    }

    // Champion Minimax avoids donating an immediate win right above its drop
    const trapBoard = Connect4Online.createBoard();
    // Row 4 has P1 at cols 1, 2, 3 -> col 4 row 4 would complete P1's horizontal 4 if col 4 row 5 is filled!
    trapBoard[5][1] = 2; trapBoard[5][2] = 1; trapBoard[5][3] = 2;
    trapBoard[4][1] = 1; trapBoard[4][2] = 1; trapBoard[4][3] = 1;
    const t0 = Date.now();
    const champMove = Connect4Online.chooseBotMove(trapBoard, 2, 'champion');
    const elapsed = Date.now() - t0;
    assert.notEqual(champMove, 4, 'Champion bot refuses to donate row-4 winning cell to opponent');
    assert.ok(elapsed < 400, `Champion Minimax completes rapidly (${elapsed}ms)`);
});

test('Connect4Online MQTT 3.1.1 binary framing roundtrips Arabic UTF-8 messages cleanly', () => {
    for (const len of [0, 127, 128, 16383, 16384, 65535]) {
        const enc = Connect4Online.encodeRemainingLength(len);
        const dec = Connect4Online.decodeRemainingLength(new Uint8Array(enc), 0);
        assert.equal(dec.value, len);
        assert.equal(dec.bytesRead, enc.length);
    }

    const conn = Connect4Online.buildConnectPacket('c4_test_client');
    assert.equal(conn[0], 0x10);
    const sub = Connect4Online.buildSubscribePacket(7, 'mirna-academy/connect4-v1/room/4829');
    assert.equal(sub[0], 0x82);
    const ping = Connect4Online.buildPingReqPacket();
    assert.deepEqual(Array.from(ping), [0xc0, 0x00]);

    const payload = JSON.stringify({ type: 'DROP', room: '4829', col: 3, note: 'أحسنتِ يا ميرنا 🔴🟡' });
    const pub1 = Connect4Online.buildPublishPacket('mirna-academy/connect4-v1/room/4829', payload, false);
    const pub2 = Connect4Online.buildPublishPacket('mirna-academy/connect4-v1/room/4829', '{"type":"EMOTE","text":"أحبك يا بابا"}', false);
    const combined = new Uint8Array(pub1.length + pub2.length);
    combined.set(pub1, 0);
    combined.set(pub2, pub1.length);

    const parsed = Connect4Online.parseMqttPackets(combined);
    assert.equal(parsed.packets.length, 2);
    assert.equal(parsed.remainder.length, 0);
    assert.deepEqual(JSON.parse(parsed.packets[0].payload), JSON.parse(payload));
    assert.equal(JSON.parse(parsed.packets[1].payload).type, 'EMOTE');
});

test('Connect4Online Walkie-Talkie validation, binary Base64 decoding, and profile sanitization', () => {
    assert.equal(Connect4Online.normalizeRoomCode('٤٨٢٩'), '4829');
    assert.equal(Connect4Online.normalizeRoomCode(' 12-34 '), '1234');
    assert.match(Connect4Online.generateRoomCode(), /^\d{4}$/);

    const clean = Connect4Online.cleanStoredProfile({
        playerName: '  ميرنا البطلة  ',
        avatar: 'invalid_emoji',
        themeId: 'candy',
        botLevel: 'champion',
        photoDataUrl: 'javascript:alert(1)',
        wins: -5,
        gamesPlayed: 12
    });
    assert.equal(clean.playerName, 'ميرنا البطلة');
    assert.equal(clean.avatar, '👧🏽');
    assert.equal(clean.themeId, 'candy');
    assert.equal(clean.botLevel, 'champion');
    assert.equal(clean.photoDataUrl, '');
    assert.equal(clean.wins, 0);
    assert.equal(clean.gamesPlayed, 12);

    // Voice codec & payload validation
    const rawBytes = new Uint8Array([82, 73, 70, 70, 12, 34, 56, 78]);
    const b64 = Buffer.from(rawBytes).toString('base64');
    assert.deepEqual(Array.from(Connect4Online.base64ToUint8Array(b64)), Array.from(rawBytes));

    const validVoice = Connect4Online.validateVoicePayload({
        clipId: 'vc_123',
        mime: 'audio/webm;codecs=opus',
        data: b64,
        durationSec: 4.2,
        fromName: 'بابا',
        fromSlot: 0
    });
    assert.ok(validVoice);
    assert.equal(validVoice.mime, 'audio/webm;codecs=opus');
    assert.equal(validVoice.fromName, 'بابا');

    assert.equal(Connect4Online.validateVoicePayload({ mime: 'text/html', data: b64 }), null);
    assert.equal(Connect4Online.validateVoicePayload({ mime: 'audio/webm', data: 'not!valid!base64' }), null);
    assert.equal(Connect4Online.validateVoicePayload({ mime: 'audio/webm', data: 'A'.repeat(Connect4Online.MAX_VOICE_BASE64_LEN + 8) }), null);

    // Zero Dutch strings in UI constants
    const uiBlob = JSON.stringify([Connect4Online.BOT_LEVELS, Connect4Online.BOARD_THEMES, Connect4Online.QUICK_EMOTES]);
    assert.ok(!DUTCH_FORBIDDEN.test(uiBlob), 'Zero Dutch words in Connect 4 UI constants');
});

test('Connect4Online Smart 2-player room roster auto-matches deterministically and enforces 2-player cap', () => {
    assert.equal(Connect4Online.MAX_PLAYERS, 2);
    assert.ok(Connect4Online.AVATARS.includes('👩🏽'), 'Mom avatar available for 1v1 matches too');

    const ts = 1700000000000;
    const dad = { clientId: 'c4_111', joinedAt: ts, name: 'بابا', avatar: '👨🏽' };
    const mirna = { clientId: 'c4_222', joinedAt: ts, name: 'ميرنا', avatar: '👧🏽' };
    const third = { clientId: 'c4_333', joinedAt: ts + 40, name: 'ثالث', avatar: '👩🏽' };

    const fromDad = Connect4Online.mergeRoomRoster([dad], mirna);
    const fromMirna = Connect4Online.mergeRoomRoster([mirna], dad);
    assert.equal(fromDad.accepted, true);
    assert.deepEqual(fromDad.roster.map(p => p.clientId), ['c4_111', 'c4_222']);
    assert.deepEqual(fromDad.roster.map(p => p.clientId), fromMirna.roster.map(p => p.clientId));

    // 3rd player is politely rejected as full
    const extra = Connect4Online.mergeRoomRoster(fromDad.roster, third);
    assert.equal(extra.accepted, false);
    assert.equal(extra.full, true);

    // lastRoomCode normalized cleanly in cleanStoredProfile
    const prof = Connect4Online.cleanStoredProfile({ lastRoomCode: ' ٢٠٢٦ ' });
    assert.equal(prof.lastRoomCode, '2026');
});

