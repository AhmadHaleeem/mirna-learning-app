const test = require('node:test');
const assert = require('node:assert/strict');
const SentenceTheater = require('../js/games/sentencetheater.js');

test('SentenceTheater curriculum covers all 4 progressive levels, 8 prepositions, and 20-question formal exam', () => {
    assert.deepEqual(Object.keys(SentenceTheater.ROLE_META), ['verb', 'subj', 'obj', 'prep', 'mjr']);

    // Level 1: Verb + Subject only
    assert.equal(SentenceTheater.LEVEL1_SCENES.length, 4);
    assert.equal(SentenceTheater.LEVEL1_CHALLENGES.length, 8);
    assert.equal(SentenceTheater.LEVEL1_CHALLENGES.filter(c => c.kind === 'pick').length, 4);
    assert.equal(SentenceTheater.LEVEL1_CHALLENGES.filter(c => c.kind === 'build2').length, 4);

    // Level 2: Verb + Subject + Object
    assert.equal(SentenceTheater.DISCOVERY_SCENES.length, 6);
    assert.equal(SentenceTheater.SPOTLIGHT_CASES.length, 12);
    assert.equal(SentenceTheater.BUILDER_MISSIONS.length, 10);
    for (const c of SentenceTheater.SPOTLIGHT_CASES) {
        const roles = c.words.map(w => w.role);
        assert.equal(roles.filter(r => r === 'verb').length, 1, `Case ${c.id} verb count`);
        assert.equal(roles.filter(r => r === 'subj').length, 1, `Case ${c.id} subj count`);
        assert.equal(roles.filter(r => r === 'obj').length, 1, `Case ${c.id} obj count`);
    }
    for (const m of SentenceTheater.BUILDER_MISSIONS) {
        const texts = m.bank.map(x => x.text);
        assert.ok(texts.includes(m.correct.verb), `Mission ${m.id} missing correct verb`);
        assert.ok(texts.includes(m.correct.subj), `Mission ${m.id} missing correct subj`);
        assert.ok(texts.includes(m.correct.obj), `Mission ${m.id} missing correct obj`);
    }

    // Level 3: All 8 Arabic Prepositions + 10 Drills
    assert.equal(SentenceTheater.PREPOSITIONS_MAP.length, 8);
    assert.deepEqual(
        SentenceTheater.PREPOSITIONS_MAP.map(p => p.word),
        ['مِنْ', 'إِلى', 'عَنْ', 'عَلى', 'فِي', 'بِـ', 'لِـ', 'كَـ']
    );
    assert.equal(SentenceTheater.LEVEL3_PREPO_DRILLS.length, 10);
    const tagJarDrills = SentenceTheater.LEVEL3_PREPO_DRILLS.filter(d => d.kind === 'tag-jar');
    assert.equal(tagJarDrills.length, 5);
    for (const d of tagJarDrills) {
        assert.equal(d.words.filter(w => w.role === 'prep').length, 1, `Drill ${d.id} prep count`);
        assert.equal(d.words.filter(w => w.role === 'mjr').length, 1, `Drill ${d.id} mjr count`);
    }

    // Level 4: 8 Full 5-Part Sentences + 10 3-Way Harakat/Comedy cases
    assert.equal(SentenceTheater.LEVEL4_FULL_SENTENCES.length, 8);
    for (const f of SentenceTheater.LEVEL4_FULL_SENTENCES) {
        const roles = f.words.map(w => w.role);
        for (const r of ['verb', 'subj', 'obj', 'prep', 'mjr']) {
            assert.equal(roles.filter(x => x === r).length, 1, `Full sentence ${f.id} missing ${r}`);
        }
    }
    assert.equal(SentenceTheater.HARAKAT_CASES.length, 10);
    assert.ok(SentenceTheater.HARAKAT_CASES.some(h => h.correctEnding === 'damma'));
    assert.ok(SentenceTheater.HARAKAT_CASES.some(h => h.correctEnding === 'fatha'));
    assert.ok(SentenceTheater.HARAKAT_CASES.some(h => h.correctEnding === 'kasra'));
    assert.ok(SentenceTheater.HARAKAT_CASES.some(h => h.kind === 'comedy'));

    // Formal Comprehensive Exam: 5 Domains × 4 Questions = 20 Points
    assert.equal(SentenceTheater.EXAM_DOMAINS.length, 5);
    assert.equal(SentenceTheater.COMPREHENSIVE_EXAM.length, 20);
    for (const dom of SentenceTheater.EXAM_DOMAINS) {
        const qs = SentenceTheater.COMPREHENSIVE_EXAM.filter(q => q.domain === dom.id);
        assert.equal(qs.length, 4, `Domain ${dom.id} must have exactly 4 exam questions`);
    }
});

test('validateRoleSelection handles Level 1 pick, Level 2 extra words, Level 3 prep/mjr, and Level 4 5-part tagging', () => {
    const l1Pick = SentenceTheater.LEVEL1_CHALLENGES[0]; // أشرقتِ الشمسُ (target: verb)
    assert.equal(SentenceTheater.validateRoleSelection(l1Pick, 0).ok, true);
    assert.equal(SentenceTheater.validateRoleSelection(l1Pick, 1).ok, false);

    const extraCase = SentenceTheater.SPOTLIGHT_CASES[7]; // فتحت ميرنا الكتاب الجديد (idx 3 = extra)
    assert.equal(SentenceTheater.validateRoleSelection(extraCase, 0, 'verb').ok, true);
    assert.equal(SentenceTheater.validateRoleSelection(extraCase, 2, 'obj').ok, true);
    const extraRes = SentenceTheater.validateRoleSelection(extraCase, 3, 'obj');
    assert.equal(extraRes.ok, false);
    assert.equal(extraRes.reason, 'extra_word');

    const jarCase = SentenceTheater.LEVEL3_PREPO_DRILLS[5]; // جلست ميرنا على الكرسيّ
    assert.equal(SentenceTheater.validateRoleSelection(jarCase, 2, 'prep').ok, true);
    assert.equal(SentenceTheater.validateRoleSelection(jarCase, 3, 'mjr').ok, true);
    assert.equal(SentenceTheater.validateRoleSelection(jarCase, 1, 'mjr').ok, false);

    const fullCase = SentenceTheater.LEVEL4_FULL_SENTENCES[0]; // وضعت ميرنا الكتاب على الطاولة
    assert.equal(SentenceTheater.validateRoleSelection(fullCase, 0, 'verb').ok, true);
    assert.equal(SentenceTheater.validateRoleSelection(fullCase, 1, 'subj').ok, true);
    assert.equal(SentenceTheater.validateRoleSelection(fullCase, 2, 'obj').ok, true);
    assert.equal(SentenceTheater.validateRoleSelection(fullCase, 3, 'prep').ok, true);
    assert.equal(SentenceTheater.validateRoleSelection(fullCase, 4, 'mjr').ok, true);
});

test('validateSentenceBuild validates both 2-part (Level 1) and 3-part (Level 2) missions with gender and swap checks', () => {
    // Level 1 (2-part: جَلَسَتْ ميرنا)
    const l1m = SentenceTheater.LEVEL1_CHALLENGES[4];
    const l1Exact = SentenceTheater.validateSentenceBuild(l1m, { verb: 'جَلَسَتْ', subj: 'ميرنا' });
    assert.equal(l1Exact.ok, true);
    assert.equal(l1Exact.code, 'exact');
    assert.equal(l1Exact.sentence, 'جَلَسَتْ ميرنا.');

    const l1Gender = SentenceTheater.validateSentenceBuild(l1m, { verb: 'جَلَسَ', subj: 'ميرنا' });
    assert.equal(l1Gender.ok, false);
    assert.equal(l1Gender.code, 'gender_mismatch');

    const l1Inc = SentenceTheater.validateSentenceBuild(l1m, { verb: 'جَلَسَتْ', subj: null });
    assert.equal(l1Inc.ok, false);
    assert.equal(l1Inc.code, 'incomplete');

    // Level 2 (3-part: سَقَتْ ميرنا الوَرْدَةَ)
    const m1 = SentenceTheater.BUILDER_MISSIONS[0];
    const exact = SentenceTheater.validateSentenceBuild(m1, { verb: 'سَقَتْ', subj: 'ميرنا', obj: 'الوَرْدَةَ' });
    assert.equal(exact.ok, true);
    assert.equal(exact.code, 'exact');

    const genderErr = SentenceTheater.validateSentenceBuild(m1, { verb: 'سَقى', subj: 'ميرنا', obj: 'الوَرْدَةَ' });
    assert.equal(genderErr.ok, false);
    assert.equal(genderErr.code, 'gender_mismatch');

    const swapErr = SentenceTheater.validateSentenceBuild(m1, { verb: 'سَقَتْ', subj: 'الوَرْدَةَ', obj: 'ميرنا' });
    assert.equal(swapErr.ok, false);
    assert.equal(swapErr.code, 'swapped_subj_obj');
});

test('composeFreeSentence conjugates verbs accurately for both 3-part and 5-part (Jar & Majroor) sentences', () => {
    const mirna3 = SentenceTheater.composeFreeSentence('draw', 'mirna', 'painting', 'none');
    assert.equal(mirna3.hasJar, false);
    assert.equal(mirna3.verb, 'رَسَمَتْ');
    assert.equal(mirna3.sentence, 'رَسَمَتْ ميرنا اللَّوْحَةَ.');

    const girl5 = SentenceTheater.composeFreeSentence('draw', 'girl', 'butterfly', 'notebook');
    assert.equal(girl5.hasJar, true);
    assert.equal(girl5.verb, 'رَسَمَتِ');
    assert.equal(girl5.prep, 'فِي');
    assert.equal(girl5.mjr, 'الدَّفْتَرِ');
    assert.equal(girl5.sentence, 'رَسَمَتِ الطِّفْلَةُ الفَراشَةَ فِي الدَّفْتَرِ.');

    const boy5 = SentenceTheater.composeFreeSentence('carry', 'boy', 'book', 'school');
    assert.equal(boy5.verb, 'حَمَلَ');
    assert.equal(boy5.sentence, 'حَمَلَ الوَلَدُ الكِتابَ إِلى المَدْرَسَةِ.');
});

test('validateHarakatChoice verifies 3-way endings (Damma, Fatha, Kasra) and Comedy Fixers', () => {
    const hDamma = SentenceTheater.HARAKAT_CASES[0]; // الفلاحُ
    assert.equal(SentenceTheater.validateHarakatChoice(hDamma, 'damma').ok, true);
    assert.equal(SentenceTheater.validateHarakatChoice(hDamma, 'kasra').ok, false);

    const hFatha = SentenceTheater.HARAKAT_CASES[1]; // القصةَ
    assert.equal(SentenceTheater.validateHarakatChoice(hFatha, 'fatha').ok, true);
    assert.equal(SentenceTheater.validateHarakatChoice(hFatha, 'damma').ok, false);

    const hKasra = SentenceTheater.HARAKAT_CASES[2]; // إلى المدرسةِ
    assert.equal(SentenceTheater.validateHarakatChoice(hKasra, 'kasra').ok, true);
    assert.equal(SentenceTheater.validateHarakatChoice(hKasra, 'fatha').ok, false);

    const hCom = SentenceTheater.HARAKAT_CASES[3]; // شرب القطُّ الحليبَ
    assert.equal(SentenceTheater.validateHarakatChoice(hCom, 0).ok, true);
    assert.equal(SentenceTheater.validateHarakatChoice(hCom, 1).ok, false);
});

test('gradeComprehensiveExam computes 20/20 mastery, 5-domain diagnostics, and mistake review accurately', () => {
    const perfect = Object.fromEntries(SentenceTheater.COMPREHENSIVE_EXAM.map(q => [q.id, q.correctIdx]));
    const fullRes = SentenceTheater.gradeComprehensiveExam(perfect);
    assert.equal(fullRes.score, 20);
    assert.equal(fullRes.total, 20);
    assert.equal(fullRes.passed, true);
    assert.equal(fullRes.mistakes.length, 0);
    assert.equal(fullRes.domains.length, 5);
    assert.ok(fullRes.domains.every(d => d.score === 4 && d.total === 4 && d.mastered === true));

    // Partial: miss 3 questions in domain 'prep' (e9, e10, e11) -> 17/20 total, prep domain weak (1/4)
    const partialAnswers = { ...perfect, e9: 0, e10: 2, e11: 0 };
    const partRes = SentenceTheater.gradeComprehensiveExam(partialAnswers);
    assert.equal(partRes.score, 17);
    assert.equal(partRes.passed, true);
    assert.equal(partRes.mistakes.length, 3);
    const prepDom = partRes.domains.find(d => d.id === 'prep');
    assert.equal(prepDom.score, 1);
    assert.equal(prepDom.mastered, false);
    assert.equal(prepDom.levelLink, 'level3');

    // Empty submission
    const emptyRes = SentenceTheater.gradeComprehensiveExam({});
    assert.equal(emptyRes.score, 0);
    assert.equal(emptyRes.passed, false);
    assert.equal(emptyRes.mistakes.length, 20);
    assert.equal(emptyRes.mistakes[0].pickedText, 'لَمْ تُجِب');
});

test('cleanProgress safely sanitizes malformed v2 storage payloads', () => {
    const clean = SentenceTheater.cleanProgress({
        level1Done: 99,
        level2Done: -4,
        level3Done: 7,
        level4Done: 100,
        bestExam: 25,
        authoredStories: [
            { sentence: 'رَسَمَتْ ميرنا الفَراشَةَ فِي الدَّفْتَرِ.', icons: '👧🏽 🎨 🦋 📒' },
            { bad: true }
        ],
        starsEarned: 'NaN'
    });
    assert.equal(clean.level1Done, 8);
    assert.equal(clean.level2Done, 0);
    assert.equal(clean.level3Done, 7);
    assert.equal(clean.level4Done, 18);
    assert.equal(clean.bestExam, 20);
    assert.equal(clean.authoredStories.length, 1);
    assert.equal(clean.starsEarned, 0);
});
