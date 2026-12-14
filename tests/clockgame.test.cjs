const test = require('node:test');
const assert = require('node:assert/strict');
const CK = require('../js/games/clockgame.js');

test('Dutch Clock Studio covers all 6 Klokdiploma levels and 8 NS Railway station missions', () => {
    assert.equal(CK.LEVELS.length, 6);
    assert.equal(CK.TRAIN_MISSIONS.length, 8);
    for (let lv = 1; lv <= 6; lv++) {
        const tasks = CK.buildLevelTasks(lv);
        assert.equal(tasks.length, 6, `Level ${lv} has 6 varied interactive tasks`);
    }
    CK.TRAIN_MISSIONS.forEach(tr => {
        if (tr.kind === 'countdown') {
            assert.ok(tr.options.includes(tr.answer), `${tr.id} options include exact countdown answer`);
        } else {
            const expected = CK.addMinutes(tr.nowH, tr.nowM, tr.addMins);
            assert.equal(expected.hour24, tr.targetH);
            assert.equal(expected.minute, tr.targetM);
        }
    });
});

test('Arabic time phrasing, 24h digital format, geared hand angles, and sky periods are mathematically exact', () => {
    assert.equal(CK.formatArabicTime(3, 0), 'الثّالِثَةُ تَماماً');
    assert.equal(CK.formatArabicTime(3, 15), 'الثّالِثَةُ وَالرُّبْع');
    assert.equal(CK.formatArabicTime(3, 30), 'الثّالِثَةُ وَالنِّصْف');
    assert.equal(CK.formatArabicTime(3, 45), 'الرّابِعَةُ إِلّا رُبْعاً');
    assert.equal(CK.formatArabicTime(11, 45), 'الثّانِيَةَ عَشْرَةَ إِلّا رُبْعاً');
    assert.equal(CK.formatArabicTime(12, 40), 'الواحِدَةُ إِلّا ثُلْثاً');

    assert.equal(CK.formatDigitalTime(16, 45, true), '16:45');
    assert.equal(CK.formatDigitalTime(16, 45, false), '04:45');

    // Geared continuous hour hand: at 3:30 hour hand is halfway between 3 (90°) and 4 (120°) = 105°
    const ang330 = CK.computeHandAngles(3, 30);
    assert.equal(ang330.hourDeg, 105);
    assert.equal(ang330.minuteDeg, 180);

    // At 3:45 hour hand is 3/4 of the way from 3 to 4 = 112.5°, minute hand = 270°
    const ang345 = CK.computeHandAngles(3, 45);
    assert.equal(ang345.hourDeg, 112.5);
    assert.equal(ang345.minuteDeg, 270);

    // Midnight wrap-around arithmetic
    const wrapped = CK.addMinutes(23, 50, 25);
    assert.equal(wrapped.hour24, 0);
    assert.equal(wrapped.minute, 15);

    assert.equal(CK.getSkyPeriod(7).id, 'dawn');
    assert.equal(CK.getSkyPeriod(13).id, 'day');
    assert.equal(CK.getSkyPeriod(17).id, 'eve');
    assert.equal(CK.getSkyPeriod(22).id, 'night');
});

test('diagnoseClockAttempt catches exact matches, the classic "إلّا ربع" trap, swapped hands, and 24h AM/PM mismatch', () => {
    // Exact 12h match
    assert.equal(CK.diagnoseClockAttempt(3, 45, 15, 45, false).ok, true);
    // Classic Dutch/Arabic "voor / إلّا ربع" trap: target 3:45 (الرابعة إلّا ربعاً), user sets 4:45
    const voor = CK.diagnoseClockAttempt(3, 45, 4, 45, false);
    assert.equal(voor.ok, false);
    assert.equal(voor.code, 'voor_trap');

    // Swapped hands: target 3:00, user sets 12:15
    const swapped = CK.diagnoseClockAttempt(3, 0, 12, 15, false);
    assert.equal(swapped.ok, false);
    assert.equal(swapped.code, 'swapped_hands');

    // 24h mode: target 16:45, user sets 04:45 (right hands, wrong AM/PM)
    const ampm = CK.diagnoseClockAttempt(16, 45, 4, 45, true);
    assert.equal(ampm.ok, false);
    assert.equal(ampm.code, 'ampm');
    assert.equal(CK.diagnoseClockAttempt(16, 45, 16, 45, true).ok, true);
});

test('cleanProgress rejects malformed or forged storage values cleanly', () => {
    const bad = CK.cleanProgress({ bestBlitz: -50, levelsDone: { 1: true, 99: true, 2: 'yes' }, trainsDone: 'nope' });
    assert.equal(bad.bestBlitz, 0);
    assert.deepEqual(bad.levelsDone, { 1: true });
    assert.deepEqual(bad.trainsDone, {});
});
