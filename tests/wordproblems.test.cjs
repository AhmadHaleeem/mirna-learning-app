'use strict';
// Run: node --test tests/wordProblems.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const Coach = require('../js/math/wordProblemsCoach.js');

function seeded(seed) {
    return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
}
function answer(p, overrides = {}) {
    return { n1: String(p.n1), n2: String(p.n2), op: p.op, answer: String(p.answer), unit: p.unit,
        remainder: p.remainder === undefined ? '' : String(p.remainder),
        intermediate: p.intermediate === undefined ? '' : String(p.intermediate), final: '', ...overrides };
}

test('current curriculum enables only addition/subtraction and their five skills', () => {
    assert.deepEqual(Coach.CURRICULUM.operations, ['+', '-']);
    assert.deepEqual(Coach.CURRICULUM.skillIds, ['whole', 'part', 'start', 'change', 'compare']);
    for (const id of Coach.CURRICULUM.skillIds) {
        assert.equal(Coach.isSkillEnabled(id), true);
        assert.equal(Coach.isOperationEnabled(Coach.createProblem(id).op), true);
    }
    for (const id of ['multiply', 'share', 'groups', 'remainder', 'twoStep']) {
        assert.equal(Coach.isSkillEnabled(id), false);
        assert.ok(Coach.SKILLS.some(s => s.id === id), 'Future content is preserved');
    }
    assert.equal(Coach.isOperationEnabled('×'), false);
    assert.equal(Coach.isOperationEnabled('÷'), false);
});

test('all skills generate consistent arithmetic, including larger regrouping numbers', () => {
    const rng = seeded(20261106);
    for (const skill of Coach.SKILLS) {
        for (let i = 0; i < 250; i++) {
            const p = Coach.createProblem(skill.id, rng, i % 3, i % 2 === 0);
            let result;
            if (p.op === '+') result = p.n1 + p.n2;
            if (p.op === '-') result = p.n1 - p.n2;
            if (p.op === '×') result = p.n1 * p.n2;
            if (p.op === '÷') result = Math.floor(p.n1 / p.n2);
            assert.equal(p.answer, result);
            assert.ok(p.answer >= 0);
            assert.ok(p.units.includes(p.unit));
            assert.equal(Coach.gradeAnswer(p, answer(p)).correct, true, p.text);
            assert.equal(Coach.gradeAnswer(p, answer(p, { answer: String(p.answer + 1) })).correct, false);
            if (p.remainder !== undefined) {
                assert.equal(p.n1, p.n2 * p.answer + p.remainder);
                assert.ok(p.remainder >= 0 && p.remainder < p.n2);
            }
        }
    }
});

test('division requires the exact remainder and distinguishes missing from zero', () => {
    const p = Coach.createProblem('remainder', seeded(5));
    assert.equal(Coach.gradeAnswer(p, answer(p, { remainder: '' })).category, 'missing');
    assert.equal(Coach.gradeAnswer(p, answer(p, { remainder: '0' })).category, 'remainder');
    assert.equal(Coach.gradeAnswer(p, answer(p, { remainder: String(p.n2) })).correct, false);
    const exact = { ...p, n1: p.n2 * p.answer, remainder: 0 };
    assert.equal(Coach.gradeAnswer(exact, answer(exact)).correct, true);
});

test('Arabic and Persian digits are accepted; decimals and malformed values are rejected', () => {
    const p = Coach.createProblem('whole', seeded(10));
    const ar = s => String(s).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
    const fa = s => String(s).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
    assert.equal(Coach.gradeAnswer(p, answer(p, { n1: ar(p.n1), n2: fa(p.n2), answer: ar(p.answer) })).correct, true);
    for (const value of ['', 'NaN', '1e3', '2.5', '-2', '<script>', '١٢a']) {
        assert.equal(Coach.gradeAnswer(p, answer(p, { n1: value })).category, 'missing');
    }
});

test('feedback separates relationships, computation, units, and explicit final answers', () => {
    const p = Coach.createProblem('whole', seeded(20));
    assert.equal(Coach.gradeAnswer(p, answer(p, { op: '-' })).category, 'reasoning');
    assert.equal(Coach.gradeAnswer(p, answer(p, { answer: '99999' })).category, 'calculation');
    assert.equal(Coach.gradeAnswer(p, answer(p, { unit: 'wrong unit' })).category, 'unit');
    assert.equal(Coach.gradeAnswer(p, answer(p, { final: '99999' })).category, 'answer');
});

test('commutative and equivalent missing-part equations are accepted with the correct final answer', () => {
    for (const skill of ['whole', 'multiply']) {
        const p = Coach.createProblem(skill, seeded(7));
        assert.equal(Coach.gradeAnswer(p, answer(p, { n1: String(p.n2), n2: String(p.n1) })).correct, true);
    }
    const p = Coach.createProblem('part', seeded(8));
    const equivalent = answer(p, { n1: String(p.n2), n2: String(p.answer), op: '+', answer: String(p.n1), final: String(p.answer) });
    assert.equal(Coach.gradeAnswer(p, equivalent).correct, true);
    assert.equal(Coach.gradeAnswer(p, { ...equivalent, final: '99999' }).correct, false);
    assert.equal(Coach.gradeAnswer(p, answer(p, { n1: String(p.n2), n2: String(p.n1) })).category, 'reasoning');
});

test('remainder quotients vary and irrelevant wording does not make identical arithmetic fresh', () => {
    const rng = seeded(12);
    const quotients = new Set(Array.from({ length: 60 }, () => Coach.createProblem('remainder', rng).answer));
    assert.ok(quotients.size >= 6);
    const first = Coach.createProblem('whole', seeded(33), 0);
    const changedWording = Coach.createProblem('whole', seeded(33), 2);
    assert.equal(first.id, changedWording.id);
});

test('two-step tasks require a correct intermediate answer', () => {
    const p = Coach.createProblem('twoStep', seeded(77));
    assert.equal(Coach.gradeAnswer(p, answer(p, { intermediate: '' })).category, 'missing');
    assert.equal(Coach.gradeAnswer(p, answer(p, { intermediate: '1' })).category, 'reasoning');
});

test('invalid and legacy completion storage do not become independent mastery', () => {
    let raw = '{invalid';
    global.localStorage = { getItem: () => raw, setItem() {} };
    const originalWarn = console.warn;
    console.warn = () => {};
    try {
        Coach.init();
        assert.match(Coach.render(), /٠ \/ ٥/);
        raw = JSON.stringify({ version: 1, records: [{ skill: 'whole', correct: true }], seen: 'bad', rewarded: null, exams: [{ score: 100 }] });
        Coach.init();
        assert.match(Coach.render(), /٠ \/ ٥/);
        raw = JSON.stringify({ solvedTextbook: ['tb_carousel'], solvedMental: [0] });
        Coach.init();
        assert.match(Coach.render(), /٠ \/ ٥/);
    } finally { console.warn = originalWarn; delete global.localStorage; }
});

test('saved future mastery stays outside the current skill cards and metrics', () => {
    const raw = JSON.stringify({ version: 1, records: Array.from({ length: 6 }, (_, i) => ({
        id: 'future:' + i, skill: 'multiply', correct: true, independent: true, assisted: false, at: Date.now()
    })), exams: [{ score: 12, at: Date.now() }] });
    global.localStorage = { getItem: () => raw, setItem() {} };
    try {
        Coach.init();
        const html = Coach.render();
        assert.match(html, /٠ \/ ٥/);
        assert.equal((html.match(/data-wpc="select"/g) || []).length, 5);
        for (const id of ['multiply', 'share', 'groups', 'remainder', 'twoStep']) {
            assert.ok(!html.includes(`data-value="${id}"`));
        }
        assert.ok(!html.includes('آخر تحدٍّ للجمع والطرح:'), 'Old mixed scores are not relabeled as addition/subtraction scores');
    } finally { delete global.localStorage; }
});


