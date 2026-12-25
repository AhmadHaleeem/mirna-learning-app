const test = require('node:test');
const assert = require('node:assert/strict');
const AcademyCatalog = require('../js/data/academycatalog.js');

test('AcademyCatalog defines 8 faculties and 48 unique courses with valid faculty links and launchers', () => {
    assert.equal(AcademyCatalog.FACULTIES.length, 8);
    assert.equal(AcademyCatalog.COURSES.length, 48);

    const facIds = new Set(AcademyCatalog.FACULTIES.map(f => f.id));
    const courseIds = new Set();
    for (const c of AcademyCatalog.COURSES) {
        assert.ok(!courseIds.has(c.id), `Duplicate course id: ${c.id}`);
        courseIds.add(c.id);
        assert.ok(facIds.has(c.faculty), `Invalid faculty on ${c.id}: ${c.faculty}`);
        assert.ok(c.launch && typeof c.launch.fn === 'string' && c.launch.fn.length > 0, `Missing launcher on ${c.id}`);
        assert.ok(['flagship', 'core', 'exam'].includes(c.tier), `Invalid tier on ${c.id}`);
    }

    // Every faculty must have at least 2 courses
    for (const f of AcademyCatalog.FACULTIES) {
        assert.ok(AcademyCatalog.getFacultyCourses(f.id).length >= 2, `Faculty ${f.id} has too few courses`);
    }

    // All 6 roadmap stages and all 4 Dad presets reference valid courses
    assert.equal(AcademyCatalog.ROADMAP_STAGES.length, 6);
    for (const st of AcademyCatalog.ROADMAP_STAGES) {
        assert.ok(courseIds.has(st.courseId), `Invalid roadmap courseId: ${st.courseId}`);
    }
    assert.equal(AcademyCatalog.DAD_PLAN_PRESETS.length, 4);
    for (const p of AcademyCatalog.DAD_PLAN_PRESETS) {
        for (const id of p.courseIds) {
            assert.ok(courseIds.has(id), `Invalid preset ${p.id} courseId: ${id}`);
        }
    }
});

test('searchCourses supports normalized Arabic, multi-word queries, English keywords, and faculty matching', () => {
    const geoRes = AcademyCatalog.searchCourses('هندسه');
    assert.ok(geoRes.some(c => c.id === 'geometryAtelier'), 'Normalized "هندسه" finds geometryAtelier');
    assert.ok(geoRes.some(c => c.id === 'geometryLab'), 'Normalized "هندسه" finds geometryLab');

    const jarRes = AcademyCatalog.searchCourses('حروف جر');
    assert.ok(jarRes.some(c => c.id === 'sentenceTheater'), 'Searching "حروف جر" finds sentenceTheater');

    const enRes = AcademyCatalog.searchCourses('Pronoun');
    assert.ok(enRes.some(c => c.id === 'english_pronouns'), 'English search finds Pronoun Master');

    const tbAr = AcademyCatalog.searchCourses('نفق المكعبات');
    assert.ok(tbAr.some(c => c.id === 'tunnelBreaker'), 'Arabic search finds Tunnel Breaker Arcade');

    const tbEn = AcademyCatalog.searchCourses('Breakout');
    assert.ok(tbEn.some(c => c.id === 'tunnelBreaker'), 'English search "Breakout" finds Tunnel Breaker Arcade');

    const slAr = AcademyCatalog.searchCourses('سلم وثعبان');
    assert.ok(slAr.some(c => c.id === 'snakesLadders'), 'Arabic search finds Snakes & Ladders Online');

    const slEn = AcademyCatalog.searchCourses('Snakes');
    assert.ok(slEn.some(c => c.id === 'snakesLadders'), 'English search "Snakes" finds Snakes & Ladders Online');

    const c4Ar = AcademyCatalog.searchCourses('أربع كرات');
    assert.ok(c4Ar.some(c => c.id === 'connect4Online'), 'Arabic search finds Connect 4 Online');

    const c4En = AcademyCatalog.searchCourses('Connect 4');
    assert.ok(c4En.some(c => c.id === 'connect4Online'), 'English search "Connect 4" finds Connect 4 Online');

    const bgAr = AcademyCatalog.searchCourses('بينغو');
    assert.ok(bgAr.some(c => c.id === 'bingoDuel'), 'Arabic search finds Bingo Duel Online');

    const bgEn = AcademyCatalog.searchCourses('Bingo');
    assert.ok(bgEn.some(c => c.id === 'bingoDuel'), 'English search "Bingo" finds Bingo Duel Online');

    const empty = AcademyCatalog.searchCourses('كلمةغيرموجودة12345');
    assert.equal(empty.length, 0);
});

test('cleanDadPlan sanitizes corrupt inputs, enforces 1..5 cap, and resets completions on a new date', () => {
    const today = '2026-12-15';
    const clean = AcademyCatalog.cleanDadPlan({
        courseIds: ['sentenceTheater', 'fakeCourse', 'math', 'clock', 'quranJourney', 'wordDetective', 'songGarden'],
        completedIds: ['sentenceTheater', 'fakeCourse', 'songGarden'],
        dateKey: today,
        note: '  أحسنتِ يا بطلة!  '
    }, today);

    assert.equal(clean.courseIds.length, 5);
    assert.deepEqual(clean.courseIds, ['sentenceTheater', 'math', 'clock', 'quranJourney', 'wordDetective']);
    assert.deepEqual(clean.completedIds, ['sentenceTheater']);
    assert.equal(clean.note, 'أحسنتِ يا بطلة!');

    // Stale date clears completedIds automatically
    const nextDay = AcademyCatalog.cleanDadPlan({
        courseIds: ['sentenceTheater', 'math'],
        completedIds: ['sentenceTheater'],
        dateKey: '2026-12-14',
        note: 'يوم جديد'
    }, today);
    assert.deepEqual(nextDay.completedIds, []);
    assert.equal(nextDay.dateKey, today);
});

test('computeLiveAcademyMetrics safely aggregates live localStorage mastery across all 6 studios', () => {
    const fakeStore = {
        data: {
            mirna_sentence_theater_v2: JSON.stringify({
                level1Done: 8, level2Done: 22, level3Done: 10, level4Done: 18,
                bestExam: 19,
                authoredStories: [{ sentence: 'رَسَمَتْ ميرنا الفَراشَةَ فِي الدَّفْتَرِ.', icons: '👧🏽 🎨' }]
            }),
            mirna_multiplication_studio_v2: JSON.stringify({ masteredTables: { 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true, 9: true, 10: true } }),
            mirna_clock_studio_v1: JSON.stringify({ diploma: { 1: 5, 2: 5, 3: 5, 4: 5, 5: 5, 6: 5 } }),
            mirna_geometry_atelier_v1: JSON.stringify({ bestExamScore: 34, completedStations: { a: true, b: true, c: true, d: true, e: true } }),
            mirna_word_detective_v1: '<<<broken-json>>>'
        },
        getItem(k) { return this.data[k] || null; }
    };

    const metrics = AcademyCatalog.computeLiveAcademyMetrics(fakeStore);
    assert.equal(metrics.authoredStories.length, 1);
    assert.equal(metrics.earnedDiplomasCount, 4);
    assert.equal(metrics.stageProgress.math.pct, 100);
    assert.equal(metrics.stageProgress.clock.pct, 100);
    assert.equal(metrics.stageProgress.wordDetective.pct, 0); // Malformed JSON safely ignored
    assert.ok(metrics.stageProgress.sentenceTheater.pct >= 95);
});
