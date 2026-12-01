'use strict';
// Run: node --test tests/geometryJourney.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const Journey = require('../js/games/geometryJourney.js');
const KEY = 'mirna_geometry_journey_v1';
const DAY = 86400000;

function setup(raw) {
    const values = new Map(raw ? [[KEY, JSON.stringify(raw)]] : []);
    let rewards = 0, spoken = '';
    global.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
    global.document = { getElementById: () => null, querySelectorAll: () => [] };
    Journey.init({ render() {}, speak: text => { spoken = text; }, reward: stars => { rewards += stars; } });
    return { progress: () => JSON.parse(values.get(KEY) || '{"records":[],"completed":[]}'),
        rewards: () => rewards, spoken: () => spoken, values };
}
function finishPlay(skill) {
    Journey.handle('start', skill);
    Journey.handle('try');
    const actions = {
        point: ['stamp'], segment: ['أ', 'د', 'longer', 'longer'], ray: ['extend', 'extend'],
        line: ['left', 'right'], angle: ['هـ', 'wider'],
        open_curve: ['toggle'], closed_curve: ['toggle'], broken_line: ['add', 'add', 'add']
    };
    for (const action of actions[skill]) Journey.handle('play', action);
    Journey.handle('check');
}
function correct(skill, kind, variant = 0) { return Journey.createQuestion(skill, kind, variant).correct; }
function finishQuestions(skill, variant = 0) {
    for (const kind of ['identify', 'property']) {
        Journey.handle('answer', correct(skill, kind, variant));
        Journey.handle('next');
    }
}
function record(skill, kind, at, overrides = {}) {
    return { skill, kind, variant: 0, correct: true, assisted: false, at, ...overrides };
}

test('all eight school concepts have unambiguous shuffled visual and property questions', () => {
    assert.equal(Journey.LESSONS.length, 8);
    for (const { id } of Journey.LESSONS) {
        for (const kind of ['identify', 'property']) for (let variant = 0; variant < 4; variant++) {
            const question = Journey.createQuestion(id, kind, variant, () => 0.3);
            assert.equal(question.options.filter(option => option.value === question.correct).length, 1);
            assert.equal(new Set(question.options.map(option => option.value)).size, question.options.length);
            assert.equal(question.kind, kind);
        }
    }
    assert.throws(() => Journey.createQuestion('unknown', 'identify'));
});

test('each mission requires its hands-on task before the independent checks', () => {
    for (const { id } of Journey.LESSONS) {
        const env = setup();
        Journey.handle('start', id);
        Journey.handle('check');
        Journey.handle('answer', id);
        assert.equal(env.progress().records.length, 0);
        finishPlay(id);
        assert.match(Journey.render(), /id="gj-question"/);
        finishQuestions(id);
        assert.deepEqual(env.progress().completed, [id]);
        assert.equal(env.progress().records.length, 2);
        assert.equal(env.rewards(), 3);
        assert.equal(Journey.evidence(id, Date.now(), env.progress()).firstPairAt > 0, true);
        assert.match(Journey.render(), /٢ من ٢/);
    }
});

test('a wrong first attempt remains wrong after retry and does not become independent success', () => {
    const env = setup();
    finishPlay('ray');
    Journey.handle('answer', 'segment');
    Journey.handle('answer', 'ray');
    Journey.handle('answer', 'ray');
    assert.equal(env.progress().records.length, 1);
    assert.equal(env.progress().records[0].correct, false);
    Journey.handle('next');
    Journey.handle('answer', correct('ray', 'property'));
    Journey.handle('next');
    const info = Journey.evidence('ray', Date.now(), env.progress());
    assert.equal(info.firstPairAt, 0);
    assert.equal(info.needsPractice, true, 'A correct second question cannot hide the first misconception');
    assert.equal(env.rewards(), 3, 'Practice still receives encouragement');
});

test('hints and reference navigation flag help; listening to instructions does not', () => {
    for (const help of [() => Journey.handle('help'), () => Journey.noteHelp()]) {
        const env = setup();
        finishPlay('point');
        help();
        Journey.handle('answer', 'point');
        assert.equal(env.progress().records[0].assisted, true);
        assert.equal(Journey.evidence('point', Date.now(), env.progress()).independent.length, 0);
    }
    const env = setup();
    finishPlay('point');
    Journey.handle('listen');
    assert.match(env.spoken(), /أين النقطة/);
    Journey.handle('answer', 'point');
    assert.equal(env.progress().records[0].assisted, false);
});

test('replay rotates drawings, persists progress, and cannot award mission stars twice', () => {
    const env = setup();
    finishPlay('segment'); finishQuestions('segment');
    const saved = env.progress();
    const restored = setup(saved);
    assert.match(Journey.render(), /١ من ٨/);
    finishPlay('segment'); finishQuestions('segment', 1);
    assert.deepEqual(restored.progress().records.map(r => r.variant), [0, 0, 1, 1]);
    assert.equal(restored.rewards(), 0);
});

test('delayed recall requires both kinds after at least 24 hours, not same-day repetition', () => {
    const start = Date.now() - 3 * DAY;
    const source = { version: 1, completed: ['line'], records: [
        record('line', 'identify', start), record('line', 'property', start + 1000)
    ] };
    let info = Journey.evidence('line', start + DAY, source);
    assert.equal(info.due, false, 'The interval starts only when both kinds have evidence');
    assert.equal(info.recalled, false);
    source.records.push(record('line', 'identify', start + DAY + 1000, { variant: 1 }));
    info = Journey.evidence('line', start + DAY + 2000, source);
    assert.equal(info.due, true);
    assert.equal(info.recalled, false);
    source.records.push(record('line', 'property', start + DAY + 2000, { variant: 1, assisted: true }));
    assert.equal(Journey.evidence('line', Date.now(), source).recalled, false);
    source.records.push(record('line', 'property', start + DAY + 3000, { variant: 2 }));
    assert.equal(Journey.evidence('line', Date.now(), source).recalled, true);
    source.records.push(record('line', 'identify', start + 2 * DAY, { variant: 2, correct: false }));
    assert.equal(Journey.evidence('line', Date.now(), source).label, 'نراجع بهدوء');
});

test('later questions also cover measurement, continued rays, angle structure, and line classification', () => {
    const measurement = Journey.createQuestion('segment', 'property', 2);
    assert.deepEqual(measurement.settings, { length: 3 });
    assert.equal(measurement.correct, '٣ وحدات');
    assert.equal(Journey.createQuestion('ray', 'property', 2).correct, 'لا، يستمر بعدها');
    assert.equal(Journey.createQuestion('angle', 'property', 2).correct, 'نصفي مستقيمين لهما رأس مشترك');
    assert.equal(Journey.createQuestion('broken_line', 'property', 2).correct, '٣ قطع');
    assert.deepEqual(Journey.createQuestion('closed_curve', 'property', 2).settings, { insidePoint: true });
    setup();
    Journey.init({ render() {}, reward() {}, speak: (text, onError) => onError() });
    finishPlay('point');
    Journey.handle('listen');
    assert.match(Journey.render(), /تعذّر تشغيل الصوت/);
});

test('malformed or legacy storage never becomes evidence, and save failure is visible', () => {
    assert.throws(() => Journey.cleanProgress({ version: 0, completed: ['point'] }));
    const clean = Journey.cleanProgress({ version: 1, completed: ['point', 'fake', 'point'], records: [
        { skill: 'point', correct: true }, record('fake', 'identify', Date.now()),
        record('point', 'identify', Date.now(), { variant: 9 }), record('point', 'property', Date.now())
    ] });
    assert.deepEqual(clean.completed, ['point']);
    assert.equal(clean.records.length, 1);
    setup();
    const warn = console.warn;
    console.warn = () => {};
    try {
        global.localStorage.getItem = () => '{invalid';
        Journey.init({ render() {}, reward() {}, speak() {} });
        assert.match(Journey.render(), /role="alert"/);
        setup();
        global.localStorage.setItem = () => { throw new Error('Storage disabled'); };
        finishPlay('point');
        Journey.handle('answer', 'point');
        assert.match(Journey.render(), /تعذّر حفظ التقدم/);
    } finally { console.warn = warn; }
});

test.after(() => { Journey.cleanup(); delete global.localStorage; delete global.document; });
