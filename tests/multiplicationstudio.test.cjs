const test = require('node:test');
const assert = require('node:assert/strict');
const MultiplicationStudio = require('../js/math/multiplicationstudio.js');

test('Multiplication Studio covers all 10 tables (1..10) across 3 cognitive tiers and 12 tough splitter cases', () => {
    assert.equal(MultiplicationStudio.TABLES_META.length, 10);
    const nums = new Set(MultiplicationStudio.TABLES_META.map(t => t.n));
    for (let n = 1; n <= 10; n++) {
        assert.equal(nums.has(n), true, `Missing table ${n}`);
    }
    assert.equal(MultiplicationStudio.SPLITTER_CASES.length, 12);
    for (const c of MultiplicationStudio.SPLITTER_CASES) {
        assert.ok(c.a >= 1 && c.a <= 10 && c.b >= 1 && c.b <= 10);
    }
});

test('computeSmartSplit produces mathematically exact decompositions for ALL 100 facts (1..10 x 1..10)', () => {
    for (let a = 1; a <= 10; a++) {
        for (let b = 1; b <= 10; b++) {
            const s = MultiplicationStudio.computeSmartSplit(a, b);
            assert.equal(s.total, a * b, `total mismatch for ${a}x${b}`);
            if (s.kind === 'sub') {
                assert.equal(s.p1 - s.p2, a * b, `sub split mismatch for ${a}x${b}`);
                assert.equal(s.part1A - s.part2A, a);
            } else {
                assert.equal(s.p1 + s.p2, a * b, `add/direct split mismatch for ${a}x${b}`);
                assert.equal(s.part1A + s.part2A, a);
            }
            assert.ok(s.title.length > 0 && s.hintAr.length > 0);
        }
    }
    // Check iconic smart splits explicitly
    const s78 = MultiplicationStudio.computeSmartSplit(7, 8);
    assert.equal(s78.kind, 'add');
    assert.equal(s78.part1A, 5);
    assert.equal(s78.part2A, 2);
    assert.equal(s78.p1, 40);
    assert.equal(s78.p2, 16);
    assert.equal(s78.total, 56);

    const s97 = MultiplicationStudio.computeSmartSplit(9, 7);
    assert.equal(s97.kind, 'sub');
    assert.equal(s97.part1A, 10);
    assert.equal(s97.part2A, 1);
    assert.equal(s97.p1, 70);
    assert.equal(s97.p2, 7);
    assert.equal(s97.total, 63);
});

test('recordFactResult automatically credits commutative twin on correct answers and updates mastery counts', () => {
    let p = MultiplicationStudio.cleanProgress(null);
    assert.equal(MultiplicationStudio.getMasteredCount(p).mastered, 0);

    // Answer 7 x 8 correctly twice -> BOTH 7x8 AND 8x7 become mastered!
    p = MultiplicationStudio.recordFactResult(p, 7, 8, true);
    assert.equal(MultiplicationStudio.getFactStatus(p, 7, 8), 'learning');
    assert.equal(MultiplicationStudio.getFactStatus(p, 8, 7), 'learning');

    p = MultiplicationStudio.recordFactResult(p, 7, 8, true);
    assert.equal(MultiplicationStudio.getFactStatus(p, 7, 8), 'mastered');
    assert.equal(MultiplicationStudio.getFactStatus(p, 8, 7), 'mastered');
    assert.equal(MultiplicationStudio.getMasteredCount(p).mastered, 2);

    // Wrong answer on 6 x 9 marks only 6x9 as weak (not mastered)
    p = MultiplicationStudio.recordFactResult(p, 6, 9, false);
    assert.equal(MultiplicationStudio.getFactStatus(p, 6, 9), 'weak');
});

test('pickAdaptiveFact prioritizes weak facts heavily and avoids immediate repeats', () => {
    let p = MultiplicationStudio.cleanProgress(null);
    // Mark all facts mastered except 7x8 which is weak
    for (let a = 1; a <= 10; a++) {
        for (let b = 1; b <= 10; b++) {
            p.facts[`${a}x${b}`] = { right: 3, wrong: 0, streak: 3 };
        }
    }
    p.facts['7x8'] = { right: 0, wrong: 3, streak: 0 };

    // Deterministic sweep across 100 samples of rng
    let weakHits = 0;
    for (let i = 0; i < 100; i++) {
        const pick = MultiplicationStudio.pickAdaptiveFact(p, 'adaptive', '2x2', () => i / 100);
        assert.notEqual(`${pick.a}x${pick.b}`, '2x2');
        if (pick.a === 7 && pick.b === 8) weakHits++;
    }
    assert.ok(weakHits >= 10, `Expected weak fact 7x8 to be strongly prioritized, got ${weakHits}%`);
});

test('3D Isometric Tower SVG and Frog-Hop SVG render cleanly without errors for all boundary sizes', () => {
    const svg1 = MultiplicationStudio.render3DTowerSVG(1, 1, { splitMode: false });
    const svg78 = MultiplicationStudio.render3DTowerSVG(7, 8, { splitMode: true });
    const svg97 = MultiplicationStudio.render3DTowerSVG(9, 7, { splitMode: true });
    const svg10 = MultiplicationStudio.render3DTowerSVG(10, 10, { splitMode: false });
    const frog = MultiplicationStudio.renderFrogHopSVG(7, 8, false);

    assert.ok(svg1.includes('<svg') && svg1.includes('<polygon'));
    assert.ok(svg78.includes('5 × 8 = 40') && svg78.includes('+ 2 × 8 = 16'));
    assert.ok(svg97.includes('10 × 7 = 70') && svg97.includes('− 1 × 7 = −7'));
    assert.ok(svg10.includes('<svg'));
    assert.ok(frog.includes('🐸') && frog.includes('56'));
});

test('cleanProgress safely sanitizes corrupt storage payloads', () => {
    const clean = MultiplicationStudio.cleanProgress({
        completedTables: { 1: true, 99: true, 7: true },
        facts: { '7x8': { right: 2, wrong: 0, streak: 2 }, 'bad': { right: 5 } },
        splitSolved: { s1: true, fake: true },
        bestBlitz: -5,
        totalCorrect: 'NaN'
    });
    assert.equal(clean.completedTables[7], true);
    assert.equal(clean.completedTables[99], undefined);
    assert.equal(clean.facts['7x8'].right, 2);
    assert.equal(clean.facts['bad'], undefined);
    assert.equal(clean.splitSolved.s1, true);
    assert.equal(clean.splitSolved.fake, undefined);
    assert.equal(clean.bestBlitz, 0);
    assert.equal(clean.totalCorrect, 0);
});
