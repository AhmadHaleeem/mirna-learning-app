const test = require('node:test');
const assert = require('node:assert/strict');
const GA = require('../js/games/geometryatelier.js');

test('GeometryAtelier curriculum sums to exact 35 points matching both school worksheets', () => {
    const q1Pts = GA.EXAM_Q1_ITEMS.length; // 6
    const q2Pts = GA.MCQ_QUESTIONS.length; // 5
    const q3Pts = GA.SHAPE_ID_ITEMS.length; // 8
    const q4Pts = GA.TF_STATEMENTS.reduce((s, st) => s + (st.isTrue ? 1 : 2), 0); // 11 (3*1 + 4*2)
    const q5Pts = GA.ORIGAMI_SHAPES.length; // 5
    assert.equal(q1Pts, 6);
    assert.equal(q2Pts, 5);
    assert.equal(q3Pts, 8);
    assert.equal(q4Pts, 11);
    assert.equal(q5Pts, 5);
    assert.equal(q1Pts + q2Pts + q3Pts + q4Pts + q5Pts, 35);
});

test('Blueprint Q1 validation accepts any mathematically valid answer and rejects invalid geometry', () => {
    assert.equal(GA.validateBlueprintSelection('segment', ['ع', 'م']).ok, true);
    assert.equal(GA.validateBlueprintSelection('segment', ['و', 'هـ']).ok, true);
    assert.equal(GA.validateBlueprintSelection('segment', ['و', 'ل']).ok, false, 'Non-collinear points cannot form a segment');

    assert.equal(GA.validateBlueprintSelection('ray', ['ع', 'ق']).ok, true);
    assert.equal(GA.validateBlueprintSelection('ray', ['م', 'ب']).ok, true);
    assert.equal(GA.validateBlueprintSelection('ray', ['ق', 'س']).ok, false);

    assert.equal(GA.validateBlueprintSelection('line', ['و', 'هـ']).ok, true);
    assert.equal(GA.validateBlueprintSelection('line', ['ق', 'ب']).ok, true);

    assert.equal(GA.validateBlueprintSelection('parallel', ['س', 'ل']).ok, true);
    assert.equal(GA.validateBlueprintSelection('parallel', ['س', 'م']).ok, true);
    assert.equal(GA.validateBlueprintSelection('parallel', ['و', 'هـ']).ok, false);
    assert.equal(GA.validateBlueprintSelection('parallel', ['ق', 'ب']).ok, false);

    assert.equal(GA.validateBlueprintSelection('angle', ['و', 'ع', 'ق']).ok, true);
    assert.equal(GA.validateBlueprintSelection('angle', ['س', 'م', 'ب']).ok, true);
    assert.equal(GA.validateBlueprintSelection('angle', ['ع', 'و', 'ق']).ok, false);
    assert.equal(GA.validateBlueprintSelection('angle', ['و', 'ع', 'هـ']).ok, false);

    assert.equal(GA.validateBlueprintSelection('point', ['ع']).ok, true);
    assert.equal(GA.validateBlueprintSelection('point', ['م']).ok, true);
    assert.equal(GA.validateBlueprintSelection('point', []).ok, false);
});

test('Origami Q5 symmetry validation & finger-swipe axis classifier work accurately', () => {
    for (const verticalId of ['bee', 'trapezoid', 'apple', 'face_square']) {
        assert.equal(GA.validateSymmetryAxis(verticalId, 'vertical').ok, true, `${verticalId} accepts vertical`);
        assert.equal(GA.validateSymmetryAxis(verticalId, 'horizontal').ok, false, `${verticalId} rejects horizontal`);
    }
    assert.equal(GA.validateSymmetryAxis('left_triangle', 'horizontal').ok, true, 'left_triangle accepts horizontal');
    assert.equal(GA.validateSymmetryAxis('left_triangle', 'vertical').ok, false, 'left_triangle rejects vertical');

    // Finger-swipe gesture classifier
    assert.equal(GA.classifySwipeAxis(4, 95), 'vertical');
    assert.equal(GA.classifySwipeAxis(-10, -80), 'vertical');
    assert.equal(GA.classifySwipeAxis(110, 8), 'horizontal');
    assert.equal(GA.classifySwipeAxis(-90, -12), 'horizontal');
    assert.equal(GA.classifySwipeAxis(70, 68), 'diagonal');
    assert.equal(GA.classifySwipeAxis(5, 6), null, 'Short accidental tap is ignored');
});

test('gradeExam scores 35/35 for perfect answers, 0/35 for blank, and partial credit on Q4 false-mark without fix', () => {
    const emptyRes = GA.gradeExam({});
    assert.equal(emptyRes.total, 0);
    assert.equal(emptyRes.max, 35);
    assert.ok(emptyRes.mistakes.length > 0);

    const perfectAnswers = {
        q1: Object.fromEntries(GA.EXAM_Q1_ITEMS.map(it => [it.id, it.correctText])),
        q2: Object.fromEntries(GA.MCQ_QUESTIONS.map(q => [q.id, q.correct])),
        q3: Object.fromEntries(GA.SHAPE_ID_ITEMS.map(sh => [sh.id, sh.label])),
        q4Mark: Object.fromEntries(GA.TF_STATEMENTS.map(st => [st.id, st.isTrue ? 'true' : 'false'])),
        q4Fix: Object.fromEntries(GA.TF_STATEMENTS.filter(st => !st.isTrue).map(st => [st.id, st.correctFix])),
        q5: Object.fromEntries(GA.ORIGAMI_SHAPES.map(sh => [sh.id, sh.validAxes[0]]))
    };
    const perfectRes = GA.gradeExam(perfectAnswers);
    assert.equal(perfectRes.total, 35);
    assert.equal(perfectRes.mistakes.length, 0);

    // Partial credit on Q4: mark false correctly on tf2 without fix -> loses 1 pt; wrong left_triangle -> loses 1 pt
    const partialAnswers = JSON.parse(JSON.stringify(perfectAnswers));
    partialAnswers.q4Fix.tf2 = '';
    partialAnswers.q5.left_triangle = 'vertical';
    const partialRes = GA.gradeExam(partialAnswers);
    assert.equal(partialRes.total, 33);
    assert.equal(partialRes.mistakes.length, 2);
    assert.ok(partialRes.mistakes.some(m => m.world === 'trickster'));
    assert.ok(partialRes.mistakes.some(m => m.world === 'origami'));
});

test('cleanProgress safely rejects malformed or out-of-range storage data', () => {
    const bad = GA.cleanProgress({ bestExamScore: 999, examAttempts: -10, solidsDone: 'nope' });
    assert.equal(bad.bestExamScore, 0);
    assert.equal(bad.examAttempts, 0);
    assert.deepEqual(bad.solidsDone, { cube: false, cuboid: false, pyramid: false, lines: false });

    const partial = GA.cleanProgress({
        bestExamScore: 34,
        examAttempts: 2,
        origamiSolved: { bee: true, fake: true },
        solidsDone: { cube: true, fake: true }
    });
    assert.equal(partial.bestExamScore, 34);
    assert.equal(partial.examAttempts, 2);
    assert.deepEqual(partial.origamiSolved, { bee: true });
    assert.deepEqual(partial.solidsDone, { cube: true, cuboid: false, pyramid: false, lines: false });
});
