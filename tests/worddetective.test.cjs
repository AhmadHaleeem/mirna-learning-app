const test = require('node:test');
const assert = require('node:assert/strict');
const WD = require('../js/games/worddetective.js');

test('WordDetective curriculum has complete exam codes, Dutch ladders, spider/root webs, and context stories', () => {
    assert.equal(WD.CODE_CASES.length, 16);
    assert.equal(WD.WORD_LADDERS.length, 8);
    assert.equal(WD.WORD_SPIDERS.length, 8);
    assert.equal(WD.CONTEXT_STORIES.length, 12);

    // Every exam code references a valid gadget and includes its correct action answer
    WD.CODE_CASES.forEach(c => {
        assert.ok(WD.GADGETS[c.correctGadget], `Valid gadget for ${c.id}`);
        assert.ok(c.actionOptions.includes(c.actionAnswer), `Action options include answer for ${c.id}`);
    });
    // Every Dutch ladder has exactly 4 graduated steps
    WD.WORD_LADDERS.forEach(l => assert.equal(l.words.length, 4, `${l.id} has 4 graduated steps`));
    // Every spider web has 3 slots with valid answer in options
    WD.WORD_SPIDERS.forEach(sp => {
        assert.equal(sp.slots.length, 3);
        sp.slots.forEach(sl => assert.ok(sl.options.includes(sl.answer)));
    });
});

test('validateGadgetPick, validateLadderOrder, and validateWebSlot validate answers accurately', () => {
    assert.equal(WD.validateGadgetPick('c1', 'extract').ok, true);
    assert.equal(WD.validateGadgetPick('c1', 'asc').ok, false);
    assert.equal(WD.validateGadgetPick('c4', 'reason').ok, true);

    const soundWords = WD.WORD_LADDERS[0].words.map(w => w.word);
    assert.equal(WD.validateLadderOrder('l_sound', soundWords).ok, true);
    assert.equal(WD.validateLadderOrder('l_sound', soundWords.slice().reverse()).ok, false);
    assert.equal(WD.validateLadderOrder('l_sound', soundWords.slice().reverse()).firstWrongIdx, 0);

    assert.equal(WD.validateWebSlot('sp_root_ktb', 0, 'مَكْتَبَةٌ').ok, true);
    assert.equal(WD.validateWebSlot('sp_root_ktb', 0, 'مَطْبَخٌ').ok, false);
    assert.equal(WD.validateWebSlot('sp_root_ktb', 2, 'كُرَةٌ').ok, true);
});

test('buildCustomWordCase creates playable custom weekly words and rejects blank inputs', () => {
    assert.equal(WD.buildCustomWordCase({ word: '   ', meaning: 'معنى' }), null);
    assert.equal(WD.buildCustomWordCase({ word: 'كلمة', meaning: '' }), null);

    const built = WD.buildCustomWordCase({
        word: 'مُثابِر',
        meaning: 'يُحاوِلُ وَلا يَسْتَسْلِم',
        sentence: 'التِّلْميذُ المُثابِرُ يَنْجَحُ',
        opposite: 'كَسول'
    });
    assert.ok(built);
    assert.equal(built.isCustom, true);
    assert.equal(built.word, 'مُثابِر');
    assert.equal(built.meaning, 'يُحاوِلُ وَلا يَسْتَسْلِم');
    assert.equal(built.distractors.length, 2);
});

test('getDetectiveRank and cleanProgress handle ranks and malformed storage safely', () => {
    assert.equal(WD.getDetectiveRank(0).level, 1);
    assert.equal(WD.getDetectiveRank(6).level, 2);
    assert.equal(WD.getDetectiveRank(14).level, 3);
    assert.equal(WD.getDetectiveRank(24).level, 4);

    const bad = WD.cleanProgress({ escapesWon: -99, customWords: 'oops', codesSolved: { c1: true, fake: true } });
    assert.equal(bad.escapesWon, 0);
    assert.deepEqual(bad.customWords, []);
    assert.deepEqual(bad.codesSolved, { c1: true });
});
