const test = require('node:test');
const assert = require('node:assert/strict');
const MultiplicationStudio = require('../js/math/multiplicationstudio.js');

test('Magical Multiplication Kingdom covers all 10 living storybook worlds (1..10) with complete metadata and patternRule', () => {
    assert.equal(MultiplicationStudio.WORLDS.length, 10);
    const nums = new Set(MultiplicationStudio.WORLDS.map(w => w.n));
    for (let n = 1; n <= 10; n++) {
        assert.equal(nums.has(n), true, `Missing world for table ${n}`);
    }
    for (const w of MultiplicationStudio.WORLDS) {
        assert.ok(w.name.length > 0 && w.secret.length > 0 && w.mandalaNote.length > 0 && w.patternRule.length > 0);
        // Ensure zero scary parenthesized algebraic splits exist in hints
        assert.equal(/\(\d+\s*×\s*\d+\)\s*\+/.test(w.secret), false);
    }
});

test('getPacingTimings enforces calm, human-paced durations (>= 4s per step in default slow mode) and splitProductDigits isolates ones digit cleanly', () => {
    const slow = MultiplicationStudio.getPacingTimings('slow');
    const normal = MultiplicationStudio.getPacingTimings('normal');

    assert.equal(slow.mode, 'slow');
    assert.ok(slow.songListenMinMs + slow.songRepeatMs >= 4500, 'Slow song mode must give >= 4.5s per table row for listening + repeating');
    assert.ok(slow.mandalaStepMinMs + slow.mandalaObserveMs >= 4000, 'Slow mandala mode must give >= 4.0s per golden thread');
    assert.ok(normal.songListenMinMs + normal.songRepeatMs >= 3000, 'Normal mode must still give >= 3.0s per row');
    assert.ok(normal.mandalaStepMinMs + normal.mandalaObserveMs >= 2600, 'Normal mandala mode must still give >= 2.6s per thread');

    assert.deepEqual(MultiplicationStudio.splitProductDigits(4), { product: 4, tensPrefix: null, ones: 4 });
    assert.deepEqual(MultiplicationStudio.splitProductDigits(12), { product: 12, tensPrefix: 1, ones: 2 });
    assert.deepEqual(MultiplicationStudio.splitProductDigits(100), { product: 100, tensPrefix: 10, ones: 0 });
});

test('renderEquationHTML enforces strict LTR structure and never embeds RTL Arabic question mark', () => {
    const htmlBlank = MultiplicationStudio.renderEquationHTML(4, 7, '?');
    const htmlSolved = MultiplicationStudio.renderEquationHTML(4, 7, 28);
    assert.ok(htmlBlank.includes('dir="ltr"'));
    assert.ok(htmlBlank.includes('<span class="mw-eq-a">4</span>'));
    assert.ok(htmlBlank.includes('<span class="mw-eq-b">7</span>'));
    assert.ok(htmlBlank.includes('<span class="mw-eq-blank">?</span>'));
    assert.equal(htmlBlank.includes('؟'), false, 'Arabic RTL question mark must never appear inside LTR equation');
    assert.ok(htmlSolved.includes('<span class="mw-eq-res">28</span>'));
});

test('computeStarMandalaPoints generates exact 10-point Waldorf geometry and mirror symmetries', () => {
    const m3 = MultiplicationStudio.computeStarMandalaPoints(3, 10);
    const m7 = MultiplicationStudio.computeStarMandalaPoints(7, 10);
    assert.equal(m3.nodes.length, 10);
    assert.equal(m3.segments.length, 10);
    assert.deepEqual(m3.sequence.map(s => s.digit), [3, 6, 9, 2, 5, 8, 1, 4, 7, 0]);
    assert.deepEqual(m7.sequence.map(s => s.digit), [7, 4, 1, 8, 5, 2, 9, 6, 3, 0]);
    // Every segment of table 3 is the exact mirror reverse of table 7!
    const edges3 = new Set(m3.segments.map(s => `${Math.min(s.from, s.to)}-${Math.max(s.from, s.to)}`));
    const edges7 = new Set(m7.segments.map(s => `${Math.min(s.from, s.to)}-${Math.max(s.from, s.to)}`));
    assert.deepEqual(edges3, edges7);
});

test('computeNineFingers computes exact Tens and Ones for all 10 fingers (9 x 1 through 9 x 10)', () => {
    for (let f = 1; f <= 10; f++) {
        const res = MultiplicationStudio.computeNineFingers(f);
        assert.equal(res.bentFinger, f);
        assert.equal(res.tens, f - 1);
        assert.equal(res.ones, 10 - f);
        assert.equal(res.tens * 10 + res.ones, 9 * f);
        assert.equal(res.product, 9 * f);
    }
});

test('buildMemoryDeck produces 12 cards (6 pairs) with strictly unique products to avoid ambiguous matches', () => {
    for (const key of ['1', '4', '7', '9', 'easy', 'mid', 'hard']) {
        const deck = MultiplicationStudio.buildMemoryDeck(key);
        assert.equal(deck.length, 12, `Deck for ${key} must have 12 cards`);
        const eqCards = deck.filter(c => c.kind === 'eq');
        const ansCards = deck.filter(c => c.kind === 'ans');
        assert.equal(eqCards.length, 6);
        assert.equal(ansCards.length, 6);
        const uniqueProducts = new Set(eqCards.map(c => c.product));
        assert.equal(uniqueProducts.size, 6, `All 6 pairs in ${key} deck must have distinct products`);
        for (const eq of eqCards) {
            assert.equal(eq.a * eq.b, eq.product);
            assert.ok(ansCards.some(a => a.pairId === eq.pairId && a.product === eq.product));
        }
    }
});

test('generateBubbleChoices always yields 4 unique positive answers including the exact product', () => {
    for (let n = 1; n <= 10; n++) {
        for (let b = 2; b <= 9; b++) {
            const ans = n * b;
            const choices = MultiplicationStudio.generateBubbleChoices(ans, n);
            assert.equal(choices.length, 4);
            assert.equal(new Set(choices).size, 4);
            assert.ok(choices.includes(ans));
            assert.ok(choices.every(v => v >= 1 && v <= 100));
        }
    }
});

test('cleanProgress safely sanitizes corrupt storage payloads', () => {
    const clean = MultiplicationStudio.cleanProgress({
        crownedWorlds: { 1: true, 4: true, 99: true },
        mandalaDone: { 3: true, 0: true },
        fingerWins: -3,
        memoryWins: 'bad',
        starsEarned: 25
    });
    assert.equal(clean.crownedWorlds[4], true);
    assert.equal(clean.crownedWorlds[99], undefined);
    assert.equal(clean.mandalaDone[3], true);
    assert.equal(clean.mandalaDone[0], undefined);
    assert.equal(clean.fingerWins, 0);
    assert.equal(clean.memoryWins, 0);
    assert.equal(clean.starsEarned, 25);
});
