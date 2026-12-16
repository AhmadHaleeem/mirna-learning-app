const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

function loadPronounAcademy() {
    const code = fs.readFileSync(path.join(ROOT, 'js/games/pronounacademy.js'), 'utf8');
    const ctx = {
        window: {},
        console,
        Math,
        localStorage: { getItem: () => null, setItem: () => {} }
    };
    vm.runInNewContext(code + '\nthis.__PA = PronounAcademy;', ctx);
    return ctx.__PA;
}

test('PronounAcademy covers all 7 Subject <-> Possessive families with complete rules and examples', () => {
    const PA = loadPronounAcademy();
    assert.equal(PA.FAMILIES.length, 7);

    const pairs = Array.from(PA.FAMILIES, f => `${f.subject}->${f.possessive}`);
    assert.deepEqual(pairs, [
        'I->my',
        'You->your',
        'He->his',
        'She->her',
        'It->its',
        'We->our',
        'They->their'
    ]);

    for (const f of PA.FAMILIES) {
        assert.ok(f.whoRule.length > 10 && f.whoseRule.length > 10);
        assert.ok(f.arSubject.length > 5 && f.arPossessive.length > 5);
        assert.ok(f.subjectSentences.length >= 3 && f.possessiveSentences.length >= 3);
    }

    const sheFam = PA.getFamily('she');
    const youFam = PA.getFamily('you');
    assert.ok(sheFam.possessiveSentences.includes('This is her book.'));
    assert.ok(youFam.possessiveSentences.includes('This is your pen.'));
});

test('Level 1B Subject Missions cover all 7 pronouns and validate answers accurately', () => {
    const PA = loadPronounAcademy();
    assert.equal(PA.SUBJECT_MISSIONS.length, 14);

    const covered = new Set(PA.SUBJECT_MISSIONS.map(m => m.correct));
    for (const p of ['I', 'You', 'He', 'She', 'It', 'We', 'They']) {
        assert.ok(covered.has(p), `Subject missions must include "${p}"`);
    }

    const r1 = PA.validateSubjectChoice('s1', 'I');
    assert.equal(r1.ok, true);
    const rWrong = PA.validateSubjectChoice('s11', 'It'); // Two pencils -> They!
    assert.equal(rWrong.ok, false);
    const rRight = PA.validateSubjectChoice('s11', 'They');
    assert.equal(rRight.ok, true);
});

test('Level 2 Lost & Found Possessive Missions cover all 7 possessives including "This is her book." and "This is your pen."', () => {
    const PA = loadPronounAcademy();
    assert.equal(PA.POSSESSIVE_MISSIONS.length, 16);

    const covered = new Set(PA.POSSESSIVE_MISSIONS.map(m => m.correct));
    for (const pos of ['my', 'your', 'his', 'her', 'its', 'our', 'their']) {
        assert.ok(covered.has(pos), `Possessive missions must include "${pos}"`);
    }

    const herBook = PA.validatePossessiveChoice('p1', 'her');
    assert.equal(herBook.ok, true);
    assert.equal(herBook.fullSentence, 'This is her book.');

    const yourPen = PA.validatePossessiveChoice('p2', 'your');
    assert.equal(yourPen.ok, true);
    assert.equal(yourPen.fullSentence, 'This is your pen.');

    const wrong = PA.validatePossessiveChoice('p1', 'his');
    assert.equal(wrong.ok, false);
});

test('Level 3 Sentence Builder validates exact sentences, detects trap words, order errors, and incomplete builds', () => {
    const PA = loadPronounAcademy();
    assert.equal(PA.BUILDER_MISSIONS.length, 12);

    for (const m of PA.BUILDER_MISSIONS) {
        for (const word of m.target) {
            assert.ok(m.tiles.includes(word), `Mission ${m.id} tiles must contain target word "${word}"`);
        }
        assert.ok(m.tiles.includes(m.trap), `Mission ${m.id} tiles must contain trap word "${m.trap}"`);
    }

    // Exact match: "This is her book."
    const okRes = PA.validateBuilderSentence('b3', ['This', 'is', 'her', 'book.']);
    assert.equal(okRes.ok, true);
    assert.equal(okRes.sentence, 'This is her book.');

    // Trap word detection: "This is she book."
    const trapRes = PA.validateBuilderSentence('b3', ['This', 'is', 'she', 'book.']);
    assert.equal(trapRes.ok, false);
    assert.equal(trapRes.reason, 'trap');

    // Order mistake
    const orderRes = PA.validateBuilderSentence('b2', ['is', 'This', 'your', 'pen.']);
    assert.equal(orderRes.ok, false);
    assert.equal(orderRes.reason, 'order');

    // Too few words
    const shortRes = PA.validateBuilderSentence('b2', ['This', 'is']);
    assert.equal(shortRes.ok, false);
    assert.equal(shortRes.reason, 'length');
});

test('Level 4 Twin-Bridge Boss validates two-blank WHO+WHOSE stories and Mistake Detective fixers', () => {
    const PA = loadPronounAcademy();
    assert.equal(PA.BRIDGE_MISSIONS.length, 14);
    assert.equal(PA.BRIDGE_MISSIONS.filter(m => m.kind === 'pair').length, 7);
    assert.equal(PA.BRIDGE_MISSIONS.filter(m => m.kind === 'fix').length, 7);

    // Pair validation (both blanks)
    const partial = PA.validateBridgeMission('br7', { subject: 'She', possessive: 'his' });
    assert.equal(partial.ok, false);
    assert.equal(partial.subOk, true);
    assert.equal(partial.posOk, false);

    const exactPair = PA.validateBridgeMission('br7', { subject: 'She', possessive: 'her' });
    assert.equal(exactPair.ok, true);
    assert.equal(exactPair.fullStory, 'She is Sara. This is her book.');

    // Mistake Detective validation
    const badFix = PA.validateBridgeMission('br2', { fix: 'his' });
    assert.equal(badFix.ok, false);
    const goodFix = PA.validateBridgeMission('br2', { fix: 'her' });
    assert.equal(goodFix.ok, true);
    assert.equal(goodFix.fixedSentence, 'This is her book.');
});

test('Level 5 Formal Mastery Exam grades 16/16 across 4 domains and cleanProgress sanitizes malformed storage', () => {
    const PA = loadPronounAcademy();
    assert.equal(PA.EXAM_QUESTIONS.length, 16);
    assert.equal(PA.EXAM_DOMAINS.length, 4);

    // Perfect 16/16
    const allRight = {};
    PA.EXAM_QUESTIONS.forEach(q => { allRight[q.id] = q.correct; });
    const perfect = PA.gradeExam(allRight);
    assert.equal(perfect.score, 16);
    assert.equal(perfect.pct, 100);
    assert.equal(perfect.passed, true);
    assert.equal(perfect.distinction, true);
    assert.equal(perfect.mistakes.length, 0);
    for (const d of PA.EXAM_DOMAINS) {
        assert.equal(perfect.domainScores[d.id].correct, 4);
        assert.equal(perfect.domainScores[d.id].total, 4);
    }

    // Partial score (2 mistakes -> 14/16 -> passed, not distinction)
    const almost = { ...allRight, ex5: 'his', ex14: 'This is yours pen.' };
    const res14 = PA.gradeExam(almost);
    assert.equal(res14.score, 14);
    assert.equal(res14.passed, true);
    assert.equal(res14.distinction, false);
    assert.equal(res14.mistakes.length, 2);

    // Corrupt storage sanitization
    const sanitized = PA.cleanProgress({
        exploredIds: ['she', 'she', 'INVALID', 42],
        subjectSolved: ['s1', 'fake'],
        bestExam: 999,
        examAttempts: -5
    });
    assert.deepEqual(Array.from(sanitized.exploredIds), ['she']);
    assert.deepEqual(Array.from(sanitized.subjectSolved), ['s1']);
    assert.equal(sanitized.bestExam, 16);
    assert.equal(sanitized.examAttempts, 0);
    assert.equal(sanitized.diplomaEarned, true);
});
