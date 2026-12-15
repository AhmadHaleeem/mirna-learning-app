const test = require('node:test');
const assert = require('node:assert/strict');
const SentenceTheater = require('../js/games/sentencetheater.js');

test('SentenceTheater curriculum covers all 5 stations with complete vocalized Arabic content', () => {
    assert.equal(SentenceTheater.DISCOVERY_SCENES.length, 6);
    assert.equal(SentenceTheater.SPOTLIGHT_CASES.length, 12);
    assert.equal(SentenceTheater.BUILDER_MISSIONS.length, 10);
    assert.equal(SentenceTheater.HARAKAT_CASES.length, 10);
    assert.equal(SentenceTheater.FINALE_EXAM.length, 10);

    // Every spotlight case must contain exactly 1 verb, 1 subj, and 1 obj
    for (const c of SentenceTheater.SPOTLIGHT_CASES) {
        const roles = c.words.map(w => w.role);
        assert.equal(roles.filter(r => r === 'verb').length, 1, `Case ${c.id} verb count`);
        assert.equal(roles.filter(r => r === 'subj').length, 1, `Case ${c.id} subj count`);
        assert.equal(roles.filter(r => r === 'obj').length, 1, `Case ${c.id} obj count`);
    }

    // Every builder mission must have its exact correct verb/subj/obj in bank
    for (const m of SentenceTheater.BUILDER_MISSIONS) {
        const texts = m.bank.map(x => x.text);
        assert.ok(texts.includes(m.correct.verb), `Mission ${m.id} missing correct verb`);
        assert.ok(texts.includes(m.correct.subj), `Mission ${m.id} missing correct subj`);
        assert.ok(texts.includes(m.correct.obj), `Mission ${m.id} missing correct obj`);
    }
});

test('validateRoleSelection accurately distinguishes verb, subject, object, and extra descriptive words', () => {
    const pickCase = SentenceTheater.SPOTLIGHT_CASES[1]; // ركل اللاعبُ الكرةَ (target: subj)
    assert.equal(SentenceTheater.validateRoleSelection(pickCase, 1).ok, true);
    assert.equal(SentenceTheater.validateRoleSelection(pickCase, 2).ok, false);

    const extraCase = SentenceTheater.SPOTLIGHT_CASES[7]; // فتحت ميرنا الكتاب الجديد (idx 3 = extra)
    assert.equal(SentenceTheater.validateRoleSelection(extraCase, 0, 'verb').ok, true);
    assert.equal(SentenceTheater.validateRoleSelection(extraCase, 1, 'subj').ok, true);
    assert.equal(SentenceTheater.validateRoleSelection(extraCase, 2, 'obj').ok, true);
    const extraRes = SentenceTheater.validateRoleSelection(extraCase, 3, 'obj');
    assert.equal(extraRes.ok, false);
    assert.equal(extraRes.reason, 'extra_word');
});

test('validateSentenceBuild catches exact matches, gender agreement errors, and swapped subject/object traps', () => {
    const m1 = SentenceTheater.BUILDER_MISSIONS[0]; // سَقَتْ ميرنا الوَرْدَةَ
    const exact = SentenceTheater.validateSentenceBuild(m1, { verb: 'سَقَتْ', subj: 'ميرنا', obj: 'الوَرْدَةَ' });
    assert.equal(exact.ok, true);
    assert.equal(exact.code, 'exact');

    const genderErr = SentenceTheater.validateSentenceBuild(m1, { verb: 'سَقى', subj: 'ميرنا', obj: 'الوَرْدَةَ' });
    assert.equal(genderErr.ok, false);
    assert.equal(genderErr.code, 'gender_mismatch');

    const swapErr = SentenceTheater.validateSentenceBuild(m1, { verb: 'سَقَتْ', subj: 'الوَرْدَةَ', obj: 'ميرنا' });
    assert.equal(swapErr.ok, false);
    assert.equal(swapErr.code, 'swapped_subj_obj');

    const inc = SentenceTheater.validateSentenceBuild(m1, { verb: 'سَقَتْ', subj: null, obj: 'الوَرْدَةَ' });
    assert.equal(inc.ok, false);
    assert.equal(inc.code, 'incomplete');
});

test('composeFreeSentence handles feminine Al-prefix (kasra), feminine proper noun (sukoon), and masculine verbs accurately', () => {
    const mirnaDraw = SentenceTheater.composeFreeSentence('draw', 'mirna', 'painting');
    assert.equal(mirnaDraw.verb, 'رَسَمَتْ');
    assert.equal(mirnaDraw.sentence, 'رَسَمَتْ ميرنا اللَّوْحَةَ.');

    const girlDraw = SentenceTheater.composeFreeSentence('draw', 'girl', 'painting');
    assert.equal(girlDraw.verb, 'رَسَمَتِ');
    assert.equal(girlDraw.sentence, 'رَسَمَتِ الطِّفْلَةُ اللَّوْحَةَ.');

    const boyDraw = SentenceTheater.composeFreeSentence('draw', 'boy', 'painting');
    assert.equal(boyDraw.verb, 'رَسَمَ');
    assert.equal(boyDraw.sentence, 'رَسَمَ الوَلَدُ اللَّوْحَةَ.');
});

test('validateHarakatChoice and gradeFinale score endings, comedy fixes, and full pro exam accurately', () => {
    const hSubj = SentenceTheater.HARAKAT_CASES[0]; // الفلاحُ
    assert.equal(SentenceTheater.validateHarakatChoice(hSubj, 'damma').ok, true);
    assert.equal(SentenceTheater.validateHarakatChoice(hSubj, 'fatha').ok, false);

    const hObj = SentenceTheater.HARAKAT_CASES[1]; // القصةَ
    assert.equal(SentenceTheater.validateHarakatChoice(hObj, 'fatha').ok, true);
    assert.equal(SentenceTheater.validateHarakatChoice(hObj, 'damma').ok, false);

    const hCom = SentenceTheater.HARAKAT_CASES[2]; // شرب القطُّ الحليبَ
    assert.equal(SentenceTheater.validateHarakatChoice(hCom, 0).ok, true);
    assert.equal(SentenceTheater.validateHarakatChoice(hCom, 1).ok, false);

    const perfectAnswers = Object.fromEntries(SentenceTheater.FINALE_EXAM.map(q => [q.id, q.correctIdx]));
    const res = SentenceTheater.gradeFinale(perfectAnswers);
    assert.equal(res.score, 10);
    assert.equal(res.total, 10);
    assert.equal(res.passed, true);

    const emptyRes = SentenceTheater.gradeFinale({});
    assert.equal(emptyRes.score, 0);
    assert.equal(emptyRes.passed, false);
});

test('cleanProgress safely sanitizes malformed storage payloads', () => {
    const clean = SentenceTheater.cleanProgress({
        discovered: { d1: true, fake: true },
        spotlightDone: 999,
        builderDone: { b1: true, b99: true },
        harakatDone: -5,
        bestFinale: 10,
        authoredStories: [{ sentence: 'رَسَمَتْ ميرنا اللَّوْحَةَ.', icons: '👧🏽 🎨 🖼️' }, { bad: true }],
        starsEarned: 'NaN'
    });
    assert.equal(clean.discovered.d1, true);
    assert.equal(clean.discovered.fake, undefined);
    assert.equal(clean.spotlightDone, 12);
    assert.equal(clean.builderDone.b1, true);
    assert.equal(clean.builderDone.b99, undefined);
    assert.equal(clean.harakatDone, 0);
    assert.equal(clean.bestFinale, 10);
    assert.equal(clean.authoredStories.length, 1);
    assert.equal(clean.starsEarned, 0);
});
