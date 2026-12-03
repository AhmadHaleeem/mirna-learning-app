const test = require('node:test');
const assert = require('node:assert/strict');
const GA = require('../js/games/geometryatelier.js');

test('GeometryAtelier curriculum sums to exact 35 points matching both school worksheets', () => {
    const q1Pts = GA.EXAM_Q1_ITEMS.length; // 6
    const q2Pts = GA.MCQ_QUESTIONS.length; // 5
    const q3Pts = GA.SHAPE_ID_ITEMS.length; // 8
    const q4Pts = GA.TF_STATEMENTS.reduce((s, st) => s + st.points, 0); // 11 (3*1 + 4*2)
    const q5Pts = GA.ORIGAMI_SHAPES.length; // 5
    assert.equal(q1Pts, 6);
    assert.equal(q2Pts, 5);
    assert.equal(q3Pts, 8);
    assert.equal(q4Pts, 11);
    assert.equal(q5Pts, 5);
    assert.equal(q1Pts + q2Pts + q3Pts + q4Pts + q5Pts, 35);
});

test('Blueprint Q1 validation accepts any mathematically valid answer and rejects invalid geometry', () => {
    // Valid segments, rays, lines on shared lines
    assert.equal(GA.validateBlueprintSelection('segment', ['ع', 'م']).ok, true);
    assert.equal(GA.validateBlueprintSelection('segment', ['و', 'هـ']).ok, true);
    assert.equal(GA.validateBlueprintSelection('segment', ['و', 'ل']).ok, false, 'Non-collinear points cannot form a segment on the diagram');

    assert.equal(GA.validateBlueprintSelection('ray', ['ع', 'ق']).ok, true);
    assert.equal(GA.validateBlueprintSelection('ray', ['م', 'ب']).ok, true);
    assert.equal(GA.validateBlueprintSelection('ray', ['ق', 'س']).ok, false);

    assert.equal(GA.validateBlueprintSelection('line', ['و', 'هـ']).ok, true);
    assert.equal(GA.validateBlueprintSelection('line', ['ق', 'ب']).ok, true);

    // Parallel to (و هـ) must be on right vertical (س ل)
    assert.equal(GA.validateBlueprintSelection('parallel', ['س', 'ل']).ok, true);
    assert.equal(GA.validateBlueprintSelection('parallel', ['س', 'م']).ok, true);
    assert.equal(GA.validateBlueprintSelection('parallel', ['و', 'هـ']).ok, false, 'Must not accept the same line (و هـ)');
    assert.equal(GA.validateBlueprintSelection('parallel', ['ق', 'ب']).ok, false, 'Transversal intersects (و هـ), not parallel');

    // Angles: vertex (ع or م) must be in the middle, legs on different lines
    assert.equal(GA.validateBlueprintSelection('angle', ['و', 'ع', 'ق']).ok, true);
    assert.equal(GA.validateBlueprintSelection('angle', ['س', 'م', 'ب']).ok, true);
    assert.equal(GA.validateBlueprintSelection('angle', ['ع', 'و', 'ق']).ok, false, 'Vertex must be middle letter');
    assert.equal(GA.validateBlueprintSelection('angle', ['و', 'ع', 'هـ']).ok, false, 'Collinear points do not form a non-straight angle');

    // Point
    assert.equal(GA.validateBlueprintSelection('point', ['ع']).ok, true);
    assert.equal(GA.validateBlueprintSelection('point', ['م']).ok, true);
    assert.equal(GA.validateBlueprintSelection('point', []).ok, false);
});

test('Origami Q5 symmetry validation handles vertical shapes, face-square trap, and horizontal left-triangle', () => {
    for (const verticalId of ['bee', 'trapezoid', 'apple', 'face_square']) {
        assert.equal(GA.validateSymmetryAxis(verticalId, 'vertical').ok, true, `${verticalId} must accept vertical axis`);
        assert.equal(GA.validateSymmetryAxis(verticalId, 'horizontal').ok, false, `${verticalId} must reject horizontal axis`);
    }
    // Left-pointing triangle has horizontal symmetry only!
    assert.equal(GA.validateSymmetryAxis('left_triangle', 'horizontal').ok, true, 'left_triangle must accept horizontal axis');
    assert.equal(GA.validateSymmetryAxis('left_triangle', 'vertical').ok, false, 'left_triangle must reject vertical axis');
});

test('gradeExam scores 35/35 for perfect answers, 0/35 for blank, and partial credit on Q4 false-mark without fix', () => {
    const emptyRes = GA.gradeExam({});
    assert.equal(emptyRes.score, 0);
    assert.equal(emptyRes.maxScore, 35);
    assert.ok(emptyRes.mistakes.length > 0);

    const perfectAnswers = {
        q1: Object.fromEntries(GA.EXAM_Q1_ITEMS.map(it => [it.id, it.correctText])),
        q2: Object.fromEntries(GA.MCQ_QUESTIONS.map(q => [q.id, q.correct])),
        q3: Object.fromEntries(GA.SHAPE_ID_ITEMS.map(sh => [sh.id, sh.label])),
        q4: Object.fromEntries(GA.TF_STATEMENTS.map(st => [st.id, st.isTrue ? { mark: 'true' } : { mark: 'false', fix: st.correctFix }])),
        q5: Object.fromEntries(GA.ORIGAMI_SHAPES.map(sh => [sh.id, sh.validAxes[0]]))
    };
    const perfectRes = GA.gradeExam(perfectAnswers);
    assert.equal(perfectRes.score, 35);
    assert.equal(perfectRes.percent, 100);
    assert.equal(perfectRes.mistakes.length, 0);

    // Partial credit on Q4: mark false correctly on tf2, but omit fix -> 1 pt instead of 2, and appears in mistakes -> recommends 'court'
    const partialAnswers = JSON.parse(JSON.stringify(perfectAnswers));
    partialAnswers.q4.tf2 = { mark: 'false', fix: '' };
    partialAnswers.q5.left_triangle = 'vertical'; // wrong axis -> recommends 'origami'
    const partialRes = GA.gradeExam(partialAnswers);
    assert.equal(partialRes.score, 33);
    assert.equal(partialRes.mistakes.length, 2);
    assert.ok(partialRes.recommendedStations.includes('court'));
    assert.ok(partialRes.recommendedStations.includes('origami'));
});

test('cleanProgress safely rejects malformed or out-of-range storage data', () => {
    const bad = GA.cleanProgress({ version: 99, bestExamScore: 999, stationsDone: 'nope' });
    assert.equal(bad.bestExamScore, 0);
    assert.deepEqual(bad.stationsDone, {});

    const partialBad = GA.cleanProgress({ version: 1, bestExamScore: 999, lastExamScore: -5, examAttempts: 3, stationsDone: { origami: true, fake: 'yes' } });
    assert.equal(partialBad.bestExamScore, 0);
    assert.equal(partialBad.lastExamScore, null);
    assert.equal(partialBad.examAttempts, 3);
    assert.deepEqual(partialBad.stationsDone, { origami: true });
});
