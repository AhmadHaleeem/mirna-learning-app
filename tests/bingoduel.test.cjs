const test = require('node:test');
const assert = require('node:assert/strict');
const BingoDuel = require('../js/games/bingoduel.js');

const DUTCH_FORBIDDEN = /Klokdiploma|Hele uren|Halve uren|Kwartieren|Sprongen|Analoog|Digitaal|Tijdsduur|Stationsklok|Time Timer|\bNS\b|هولند|هولَند|الهولند|Woordtrap|Woordspin/i;

test('BingoDuel generates valid random secret 5x5 (1-25) and 4x4 (1-16) boards and swaps immutably', () => {
    assert.equal(BingoDuel.sanitizeGridSize(5), 5);
    assert.equal(BingoDuel.sanitizeGridSize(4), 4);
    assert.equal(BingoDuel.sanitizeGridSize(99), 5);

    const b5a = BingoDuel.generateBingoBoard(5);
    const b5b = BingoDuel.generateBingoBoard(5);
    assert.equal(b5a.length, 25);
    assert.equal(BingoDuel.isValidBingoBoard(b5a, 5), true);
    assert.equal(BingoDuel.isValidBingoBoard(b5b, 5), true);
    assert.equal(new Set(b5a).size, 25);
    assert.equal(Math.min(...b5a), 1);
    assert.equal(Math.max(...b5a), 25);
    // Reject duplicates, out-of-range, and wrong-size boards
    assert.equal(BingoDuel.isValidBingoBoard([...b5a.slice(0, 24), b5a[0]], 5), false);
    assert.equal(BingoDuel.isValidBingoBoard([...b5a.slice(0, 24), 26], 5), false);
    assert.equal(BingoDuel.isValidBingoBoard(b5a.slice(0, 16), 5), false);

    const b4 = BingoDuel.generateBingoBoard(4);
    assert.equal(b4.length, 16);
    assert.equal(BingoDuel.isValidBingoBoard(b4, 4), true);
    assert.equal(Math.max(...b4), 16);

    // Immutable swapBoardCells
    const swapped = BingoDuel.swapBoardCells(b5a, 0, 24);
    assert.equal(swapped[0], b5a[24]);
    assert.equal(swapped[24], b5a[0]);
    assert.notEqual(swapped, b5a);
    assert.equal(BingoDuel.isValidBingoBoard(swapped, 5), true);
    // Out-of-bounds swap returns safe copy without corruption
    assert.deepEqual(BingoDuel.swapBoardCells(b5a, -1, 5), b5a);
});

test('BingoDuel line geometry & evaluation detect rows, cols, diagonals, multi-line intersections, and exact BINGO win threshold', () => {
    assert.equal(BingoDuel.getAllLineDefs(5).length, 12); // 5 rows + 5 cols + 2 diagonals
    assert.equal(BingoDuel.getAllLineDefs(4).length, 10); // 4 rows + 4 cols + 2 diagonals

    // Deterministic ordered 5x5 board: 1..25
    const ordered5 = Array.from({ length: 25 }, (_, i) => i + 1);

    // 1. Empty calls -> 0 lines
    let ev = BingoDuel.evaluateBingoBoard(ordered5, [], 5);
    assert.equal(ev.count, 0);
    assert.equal(ev.isBingo, false);

    // 2. Row 0 (1..5) + Main Diagonal (1,7,13,19,25) -> 2 lines
    ev = BingoDuel.evaluateBingoBoard(ordered5, [1, 2, 3, 4, 5, 7, 13, 19, 25], 5);
    assert.equal(ev.count, 2);
    assert.equal(ev.isBingo, false);
    assert.ok(ev.completedLines.some(l => l.id === 'row_0'));
    assert.ok(ev.completedLines.some(l => l.id === 'diag_main'));

    // 3. Anti-diagonal (5,9,13,17,21) + Col 0 (1,6,11,16,21) -> 4 lines total (still not BINGO!)
    ev = BingoDuel.evaluateBingoBoard(ordered5, [1, 2, 3, 4, 5, 7, 13, 19, 25, 9, 17, 21, 6, 11, 16], 5);
    assert.equal(ev.count, 4);
    assert.equal(ev.isBingo, false);

    // 4. Complete Col 4 (5,10,15,20,25) -> 5 lines => B-I-N-G-O!
    ev = BingoDuel.evaluateBingoBoard(ordered5, [1, 2, 3, 4, 5, 7, 13, 19, 25, 9, 17, 21, 6, 11, 16, 10, 15, 20], 5);
    assert.equal(ev.count, 5);
    assert.equal(ev.isBingo, true);
    assert.equal(ev.completedCellSet.has(12), true); // center cell 13 is on both diagonals

    // 5. 4x4 Quick mode wins at 4 lines (B-I-N-G)
    const ordered4 = Array.from({ length: 16 }, (_, i) => i + 1);
    const ev4 = BingoDuel.evaluateBingoBoard(ordered4, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], 4);
    assert.equal(ev4.count, 10);
    assert.equal(ev4.isBingo, true);
});

test('BingoDuel Smart Bot prioritizes immediate line completions and Champion double-line intersections', () => {
    const ordered5 = Array.from({ length: 25 }, (_, i) => i + 1);

    // Cell 13 (center, index 12) completes BOTH Row 2 (11,12,13,14,15) AND Col 2 (3,8,13,18,23) simultaneously!
    const almostDouble = [11, 12, 14, 15, 3, 8, 18, 23];
    assert.equal(BingoDuel.chooseBotBingoNumber(ordered5, almostDouble, 5, 'smart'), 13);
    assert.equal(BingoDuel.chooseBotBingoNumber(ordered5, almostDouble, 5, 'champion'), 13);

    // On an empty 5x5 board, Champion picks center cell (13) because it lies on 4 lines (row, col, 2 diagonals)
    assert.equal(BingoDuel.chooseBotBingoNumber(ordered5, [], 5, 'champion'), 13);

    // Full board returns -1 cleanly
    assert.equal(BingoDuel.chooseBotBingoNumber(ordered5, ordered5, 5, 'smart'), -1);
});

test('BingoDuel 2-4 player family roster merges deterministically and rejects 5th player', () => {
    assert.equal(BingoDuel.MAX_PLAYERS, 4);
    assert.ok(BingoDuel.AVATARS.includes('👩🏽'), 'Mom avatar included');
    assert.ok(BingoDuel.AVATARS.includes('👨🏽'), 'Dad avatar included');

    const ts = 1700000000000;
    const dad = { clientId: 'bg_100', joinedAt: ts, name: 'بابا', avatar: '👨🏽' };
    const mirna = { clientId: 'bg_200', joinedAt: ts, name: 'ميرنا', avatar: '👧🏽' };
    const mom = { clientId: 'bg_300', joinedAt: ts + 10, name: 'ماما', avatar: '👩🏽' };
    const guest = { clientId: 'bg_400', joinedAt: ts + 20, name: 'خالو', avatar: '🧑🏽' };
    const fifth = { clientId: 'bg_500', joinedAt: ts + 30, name: 'خامس', avatar: '🦊' };

    const fromDad = BingoDuel.mergeRoomRoster([dad], mirna);
    const fromMirna = BingoDuel.mergeRoomRoster([mirna], dad);
    assert.deepEqual(fromDad.roster.map(p => p.clientId), ['bg_100', 'bg_200']);
    assert.deepEqual(fromDad.roster.map(p => p.clientId), fromMirna.roster.map(p => p.clientId));

    const r3 = BingoDuel.mergeRoomRoster(fromDad.roster, mom);
    assert.equal(r3.accepted, true);
    assert.equal(r3.roster.length, 3);

    const r4 = BingoDuel.mergeRoomRoster(r3.roster, guest);
    assert.equal(r4.accepted, true);
    assert.equal(r4.roster.length, 4);

    const r5 = BingoDuel.mergeRoomRoster(r4.roster, fifth);
    assert.equal(r5.accepted, false);
    assert.equal(r5.full, true);
    assert.equal(r5.roster.length, 4);
});

test('BingoDuel MQTT 3.1.1 binary framing, Walkie-Talkie slots 0..3, profile hygiene, and zero Dutch words', () => {
    for (const len of [0, 127, 128, 16383, 16384]) {
        const enc = BingoDuel.encodeRemainingLength(len);
        const dec = BingoDuel.decodeRemainingLength(new Uint8Array(enc), 0);
        assert.equal(dec.value, len);
        assert.equal(dec.bytesRead, enc.length);
    }

    const payload = JSON.stringify({ type: 'CALL_NUM', room: '2026', seq: 1, slot: 0, num: 13, note: 'بينغو يا ميرنا 🎯' });
    const pub = BingoDuel.buildPublishPacket('mirna-academy/bingo-v1/room/2026', payload, false);
    const parsed = BingoDuel.parseMqttPackets(pub);
    assert.equal(parsed.packets.length, 1);
    assert.deepEqual(JSON.parse(parsed.packets[0].payload), JSON.parse(payload));

    assert.equal(BingoDuel.normalizeRoomCode('٢٠٢٦'), '2026');
    assert.match(BingoDuel.generateRoomCode(), /^\d{4}$/);

    const clean = BingoDuel.cleanStoredProfile({
        playerName: '  بابا البطل  ',
        avatar: 'bad_emoji',
        themeId: 'neon',
        gridSize: 4,
        botLevel: 'champion',
        photoDataUrl: 'javascript:alert(1)',
        wins: -3,
        gamesPlayed: 9
    });
    assert.equal(clean.playerName, 'بابا البطل');
    assert.equal(clean.avatar, '👧🏽');
    assert.equal(clean.themeId, 'neon');
    assert.equal(clean.gridSize, 4);
    assert.equal(clean.botLevel, 'champion');
    assert.equal(clean.photoDataUrl, '');
    assert.equal(clean.wins, 0);
    assert.equal(clean.gamesPlayed, 9);

    const rawBytes = new Uint8Array([82, 73, 70, 70, 10, 20, 30, 40]);
    const b64 = Buffer.from(rawBytes).toString('base64');
    assert.deepEqual(Array.from(BingoDuel.base64ToUint8Array(b64)), Array.from(rawBytes));

    for (const slot of [0, 1, 2, 3]) {
        const v = BingoDuel.validateVoicePayload({
            clipId: `vc_s${slot}`,
            mime: 'audio/wav',
            data: b64,
            durationSec: 2.5,
            fromName: 'ماما',
            fromSlot: slot
        });
        assert.ok(v);
        assert.equal(v.fromSlot, slot);
    }
    assert.equal(BingoDuel.validateVoicePayload({ mime: 'text/html', data: b64 }), null);
    assert.equal(BingoDuel.validateVoicePayload({ mime: 'audio/wav', data: 'A'.repeat(BingoDuel.MAX_VOICE_BASE64_LEN + 8) }), null);

    const uiBlob = JSON.stringify([BingoDuel.PLAYER_PALETTES, BingoDuel.BOT_LEVELS, BingoDuel.BOARD_THEMES, BingoDuel.QUICK_EMOTES]);
    assert.ok(!DUTCH_FORBIDDEN.test(uiBlob), 'Zero Dutch words in Bingo Duel UI constants');
});
