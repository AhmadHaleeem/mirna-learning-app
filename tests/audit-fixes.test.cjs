const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

function readFile(relPath) {
    return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function exactCaseExists(relPath) {
    const clean = relPath.split(/[?#]/)[0];
    const parts = clean.split('/').filter(Boolean);
    let cur = ROOT;
    for (const part of parts) {
        if (!fs.existsSync(cur)) return false;
        const entries = fs.readdirSync(cur);
        if (!entries.includes(part)) return false;
        cur = path.join(cur, part);
    }
    return true;
}

function makeMemoryStorage() {
    const store = new Map();
    return {
        get length() { return store.size; },
        key(i) { return Array.from(store.keys())[i] ?? null; },
        getItem(k) { return store.has(k) ? store.get(k) : null; },
        setItem(k, v) { store.set(String(k), String(v)); },
        removeItem(k) { store.delete(k); },
        clear() { store.clear(); },
        _dump() { return Object.fromEntries(store.entries()); }
    };
}

function makeFakeElement(tag = 'div') {
    const classes = new Set();
    const attrs = {};
    const listeners = {};
    return {
        tagName: tag.toUpperCase(),
        innerHTML: '',
        textContent: '',
        value: '',
        disabled: false,
        style: {},
        dataset: {},
        children: [],
        classList: {
            add(...cls) { cls.forEach(c => classes.add(c)); },
            remove(...cls) { cls.forEach(c => classes.delete(c)); },
            toggle(c, force) {
                const on = force !== undefined ? !!force : !classes.has(c);
                if (on) classes.add(c); else classes.delete(c);
                return on;
            },
            contains(c) { return classes.has(c); }
        },
        setAttribute(k, v) { attrs[k] = String(v); },
        getAttribute(k) { return attrs[k] ?? null; },
        addEventListener(evt, fn) { (listeners[evt] = listeners[evt] || []).push(fn); },
        removeEventListener(evt, fn) {
            if (!listeners[evt]) return;
            listeners[evt] = listeners[evt].filter(f => f !== fn);
        },
        click() { (listeners.click || []).forEach(fn => fn({ target: this, preventDefault() {}, stopPropagation() {} })); },
        appendChild(child) { this.children.push(child); return child; },
        remove() {},
        querySelector() { return null; },
        querySelectorAll() { return []; },
        closest() { return null; },
        getBoundingClientRect() { return { left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 }; },
        _listeners: listeners
    };
}

// =====================================================================
// 1. REPO HYGIENE, SECURITY & EXACT-CASE ASSET INTEGRITY
// =====================================================================

test('exact-case local asset references in index.html, songs, and arabiclab.js all exist on disk', () => {
    const indexHtml = readFile('index.html');
    const localRefs = [...indexHtml.matchAll(/(?:src|href)="([^"]+)"/g)]
        .map(m => m[1])
        .filter(u => !/^(https?:|data:|#|javascript:|mailto:)/i.test(u));

    assert.ok(localRefs.length > 70, `Expected >70 local refs in index.html, got ${localRefs.length}`);
    for (const ref of localRefs) {
        assert.equal(exactCaseExists(ref), true, `Missing or wrong-case asset in index.html: ${ref}`);
    }

    const songHtml = readFile('songs/al-fayhaa.html');
    const songRefs = [...songHtml.matchAll(/(?:src|href)="([^"]+)"/g)]
        .map(m => m[1])
        .filter(u => !/^(https?:|data:|#)/i.test(u));
    for (const ref of songRefs) {
        const resolved = path.posix.normalize(path.posix.join('songs', ref));
        assert.equal(exactCaseExists(resolved), true, `Missing or wrong-case asset in songs/al-fayhaa.html: ${ref} -> ${resolved}`);
    }

    const swJs = readFile('songs/song-sw.js');
    const swRefs = [...swJs.matchAll(/'(\.\.\/[^']+)'/g)].map(m => m[1]);
    for (const ref of swRefs) {
        const resolved = path.posix.normalize(path.posix.join('songs', ref));
        assert.equal(exactCaseExists(resolved), true, `Missing or wrong-case asset in songs/song-sw.js: ${ref} -> ${resolved}`);
    }

    const arabicLabJs = readFile('js/games/arabiclab.js');
    const imgRefs = [...arabicLabJs.matchAll(/['"](images\/[^'"]+)['"]/g)].map(m => m[1]);
    assert.ok(imgRefs.length >= 10, `Expected >=10 ArabicLab image refs, got ${imgRefs.length}`);
    for (const ref of imgRefs) {
        assert.equal(exactCaseExists(ref), true, `Missing or wrong-case asset in arabiclab.js: ${ref}`);
    }
});

test('no committed OpenAI keys, personal photos, IDE junk, or dead duplicate files remain', () => {
    const forbiddenPaths = [
        'Photos',
        'images/french',
        '.idea',
        '__pycache__',
        'scratch',
        'scratch_build_full_curriculum.py',
        'scratch_generate_curriculum.py',
        'scratch_curriculum.json',
        'science_animal_care.html',
        'mirna_laser_maze.html',
        'js/games/adventurelibrary.js',
        'css/adventurelibrary.css',
        'js/games/wordclinic.js',
        'css/wordclinic.css',
        'js/games/lasermaze.js',
        'css/lasermaze.css'
    ];
    for (const p of forbiddenPaths) {
        assert.equal(fs.existsSync(path.join(ROOT, p)), false, `Forbidden path still exists: ${p}`);
    }

    const checkFiles = [
        'generate_ai_spelling_map.py',
        'js/games/aispellingmap.js',
        'js/games/animalcare.js',
        'js/games/grammarfun.js',
        'js/games/puzzlestudio.js',
        'scripts/generate_science_audio.js',
        'scripts/generate_science_audio.py'
    ];
    for (const f of checkFiles) {
        const txt = readFile(f);
        assert.equal(/sk-proj-[A-Za-z0-9_-]{10,}/.test(txt), false, `Hardcoded OpenAI key found in ${f}`);
        assert.equal(/\/Users\/ahmadabdelhaleem/.test(txt), false, `Hardcoded macOS path found in ${f}`);
    }

    const potionServer = readFile('play_potion_lab.py');
    assert.match(potionServer, /127\.0\.0\.1/, 'play_potion_lab.py must bind to 127.0.0.1');
});

test('static safety invariants: no interpolated French/English onclick quotes, no onvoiceschanged overwrite, no Function eval', () => {
    const frenchJs = readFile('js/games/frenchclub.js');
    assert.equal(/onclick="FrenchClub\.speak(?:Text|Item)\([^"]*\$\{/.test(frenchJs), false, 'FrenchClub still has interpolated onclick speak calls');

    const englishJs = readFile('js/games/englishstudio.js');
    assert.equal(/onclick="EnglishStudio\.speak(?:Text)?\([^"]*\$\{/.test(englishJs), false, 'EnglishStudio still has interpolated onclick speak calls');

    const jsFiles = [];
    (function walk(dir) {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) walk(full);
            else if (entry.name.endsWith('.js')) jsFiles.push(full);
        }
    })(path.join(ROOT, 'js'));

    for (const file of jsFiles) {
        const txt = fs.readFileSync(file, 'utf8');
        assert.equal(/speechSynthesis\.onvoiceschanged\s*=/.test(txt), false, `onvoiceschanged overwrite found in ${path.relative(ROOT, file)}`);
    }

    const verticalJs = readFile('js/math/verticalmath.js');
    assert.equal(/new Function\(|Function\(['"]return/.test(verticalJs), false, 'VerticalMath must not use dynamic Function() eval');
    assert.equal(/app\.addXP\(/.test(verticalJs), false, 'VerticalMath must not call nonexistent app.addXP()');

    const puzzleJs = readFile('js/games/puzzlestudio.js');
    assert.equal(/app\.saveState\(/.test(puzzleJs), false, 'PuzzleStudio must not call nonexistent app.saveState()');
});

test('CSS collision scoping, print cascade, no @import, and accessibility utilities are in place', () => {
    const pastVerbCss = readFile('css/pastverbmaster.css');
    assert.equal(/^\s*:root\s*\{/m.test(pastVerbCss), false, 'pastverbmaster.css should scope :root to #view-past-verb');
    assert.match(pastVerbCss, /#view-past-verb\s+\.pv-hero-card/);

    const placeValueCss = readFile('css/placevaluemaster.css');
    assert.equal(/^\s*:root\s*\{/m.test(placeValueCss), false, 'placevaluemaster.css should scope :root to #view-place-value');
    assert.match(placeValueCss, /#view-place-value\s+\.pv-hero-card/);

    const animalCss = readFile('css/animalcare.css');
    assert.equal(/^\s*:root\s*\{/m.test(animalCss), false, 'animalcare.css should scope :root to #view-animal-care');

    const sciExamCss = readFile('css/scienceexammaster.css');
    assert.equal(/^\s*:root\s*\{/m.test(sciExamCss), false, 'scienceexammaster.css should scope :root to #view-science-exam');

    const pluralsCss = readFile('css/pluralsgame.css');
    assert.equal(/@import\s+url/.test(pluralsCss), false, 'pluralsgame.css must not use render-blocking @import');

    const verticalCss = readFile('css/verticalmath.css');
    assert.match(verticalCss, /#view-vertical-math,\s*#view-vertical-math\s*\*\s*\{\s*visibility:\s*visible\s*!important;/);

    const styleCss = readFile('css/style.css');
    assert.match(styleCss, /\.sr-only\s*\{/);
    assert.match(styleCss, /:focus-visible/);
    assert.match(styleCss, /prefers-reduced-motion:\s*reduce/);
});

// =====================================================================
// 2. RUNTIME LOGIC VERIFICATION
// =====================================================================

test('Utils helpers: escapeHtml, shuffle, normalizeArabic, and scoped clearAppKeys', () => {
    const localStorage = makeMemoryStorage();
    localStorage.setItem('mirna_stars', '10');
    localStorage.setItem('mirna_geo_stars', '5');
    localStorage.setItem('other_app_key', 'keep-me');

    const ctx = {
        window: { matchMedia: () => ({ matches: false }) },
        document: { getElementById: () => null, createElement: () => makeFakeElement(), body: makeFakeElement() },
        localStorage,
        console,
        setTimeout,
        clearTimeout,
        setInterval,
        clearInterval
    };
    ctx.window = ctx;
    vm.runInNewContext(readFile('js/utils.js') + '\nthis.__Utils = Utils;', ctx);
    const Utils = ctx.__Utils;

    assert.equal(Utils.escapeHtml(`<b title="x">'&'</b>`), '&lt;b title=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/b&gt;');
    assert.equal(Utils.normalizeArabic('أَخَذَ إِيمَانٌ آلَةً وَكُرَةً عَلَى'), 'اخذ ايمان اله وكره علي');

    const orig = [1, 2, 3, 4, 5, 6];
    const shuffled = Utils.shuffle(orig);
    assert.deepEqual(orig, [1, 2, 3, 4, 5, 6], 'shuffle must not mutate input');
    assert.deepEqual([...shuffled].sort((a, b) => a - b), orig);

    Utils.storage.clearAppKeys();
    assert.equal(localStorage.getItem('mirna_stars'), null);
    assert.equal(localStorage.getItem('mirna_geo_stars'), null);
    assert.equal(localStorage.getItem('other_app_key'), 'keep-me');
});

test('AudioCoordinator respects mute and matches requested language voice (en/fr/ar)', () => {
    const spoken = [];
    let cancelCount = 0;
    const fakeVoices = [
        { name: 'Arabic Voice', lang: 'ar-SA', localService: true },
        { name: 'English Voice', lang: 'en-US', localService: true },
        { name: 'French Voice', lang: 'fr-FR', localService: true }
    ];
    class FakeUtterance {
        constructor(text) { this.text = text; this.lang = ''; this.voice = null; }
    }
    const ctx = {
        window: {
            speechSynthesis: {
                getVoices: () => fakeVoices,
                speak: u => spoken.push(u),
                cancel: () => { cancelCount++; },
                addEventListener: () => {}
            }
        },
        SpeechSynthesisUtterance: FakeUtterance,
        document: { addEventListener: () => {}, querySelectorAll: () => [], hidden: false },
        console,
        queueMicrotask,
        setTimeout: (fn) => { fn(); return 1; },
        clearTimeout: () => {}
    };
    ctx.speechSynthesis = ctx.window.speechSynthesis;
    vm.runInNewContext(readFile('js/learning.js') + '\nthis.__AC = AudioCoordinator;', ctx);
    const AC = ctx.__AC;
    AC.init(null, false);

    AC.speak('Bonjour', { lang: 'fr-FR' });
    AC.speak('Hello', { lang: 'en-US' });
    AC.speak('مرحبا', { lang: 'ar-SA' });
    assert.equal(spoken.length, 3);
    assert.equal(spoken[0].voice.lang, 'fr-FR');
    assert.equal(spoken[1].voice.lang, 'en-US');
    assert.equal(spoken[2].voice.lang, 'ar-SA');

    AC.setMuted(true);
    assert.equal(AC.isMuted(), true);
    const beforeCancel = cancelCount;
    AC.speak('Should not speak', { lang: 'en-US' });
    assert.equal(spoken.length, 3, 'Muted AudioCoordinator must not speak');
    assert.ok(beforeCancel >= 1);
});

test('PlaceValueMaster._buildValueChoices never produces duplicate "0" choices when targetDigit is 0', () => {
    const localStorage = makeMemoryStorage();
    const ctx = {
        window: {},
        document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] },
        localStorage,
        console,
        Math,
        setTimeout,
        clearTimeout
    };
    ctx.window = ctx;
    vm.runInNewContext(readFile('js/math/placevaluemaster.js') + '\nthis.__PVM = PlaceValueMaster;', ctx);
    const PVM = ctx.__PVM;

    const activePlaces = [
        { multiplier: 1 },
        { multiplier: 10 },
        { multiplier: 100 },
        { multiplier: 1000 },
        { multiplier: 10000 },
        { multiplier: 100000 }
    ];

    for (const place of activePlaces) {
        const choices = PVM._buildValueChoices(0, place, activePlaces, 6);
        assert.equal(choices.length, 4);
        const texts = choices.map(c => c.text);
        assert.equal(new Set(texts).size, 4, `Duplicate choices for mult=${place.multiplier}: ${JSON.stringify(texts)}`);
        const correct = choices.filter(c => c.isCorrect);
        assert.equal(correct.length, 1);
        assert.equal(correct[0].text, '0');
    }
});

test('VerticalMath: 6-digit addition never overflows 999999 and safeEvaluateArithmetic blocks injection', () => {
    const localStorage = makeMemoryStorage();
    const ctx = {
        window: { addEventListener: () => {}, removeEventListener: () => {} },
        document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] },
        localStorage,
        console,
        Math,
        Date,
        setTimeout,
        clearTimeout
    };
    ctx.window = ctx;
    vm.runInNewContext(readFile('js/math/verticalmath.js') + '\nthis.__VM = VerticalMath;', ctx);
    const VM = ctx.__VM;

    for (let i = 0; i < 200; i++) {
        const p = VM._generateDynamicProblem('add');
        assert.ok(p.num1 + p.num2 <= 999999, `Addition overflow: ${p.num1} + ${p.num2} = ${p.num1 + p.num2}`);
        assert.equal(p.operator, '+');
    }

    assert.equal(VM._safeEvaluateArithmetic('12 + 8 * 3'), 36);
    assert.equal(VM._safeEvaluateArithmetic('(12 + 8) * 3 / 2'), 30);
    assert.equal(VM._safeEvaluateArithmetic('50 - 15.5'), 34.5);
    assert.equal(Number.isFinite(VM._safeEvaluateArithmetic('10 / 0')), false);
    assert.equal(Number.isFinite(VM._safeEvaluateArithmetic('process.exit(1)')), false);
    assert.equal(Number.isFinite(VM._safeEvaluateArithmetic('alert(1)')), false);
});

test('WordHunt._buildGrid accommodates 6-letter Arabic words cleanly without truncation', () => {
    const ctx = {
        window: {},
        document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] },
        console,
        Math,
        setTimeout,
        clearTimeout
    };
    ctx.window = ctx;
    vm.runInNewContext(readFile('js/games/wordhunt.js') + '\nthis.__WH = WordHunt;', ctx);
    const WH = ctx.__WH;

    const sixLetterWords = ['برتقال', 'فراولة', 'طباشير'];
    const { grid, placed, gridSize } = WH._buildGrid(sixLetterWords);
    assert.ok(gridSize >= 6 && grid.length >= 6, `Grid size should be >= 6, got ${gridSize}`);
    assert.equal(placed.length, 3, 'All three 6-letter words must be placed');

    for (const pw of placed) {
        const chars = Array.from(pw.word);
        assert.equal(pw.path.length, chars.length);
        pw.path.forEach(({ r, c }, idx) => {
            assert.equal(grid[r][c].letter, chars[idx], `Cell (${r},${c}) mismatch for ${pw.word}`);
        });
    }
});

test('XoArena Infinite 3x3 getWinningMove accounts for oldest-piece dissolution', () => {
    const ctx = {
        window: {},
        document: { getElementById: () => null, createElement: () => makeFakeElement(), body: makeFakeElement() },
        console,
        Math,
        setTimeout,
        clearTimeout
    };
    ctx.window = ctx;
    vm.runInNewContext(readFile('js/games/xoarena.js') + '\nthis.__XO = XoArena;', ctx);
    const XO = ctx.__XO;

    XO.setGridType('infinite3');
    const st = XO._getState();
    // P2 holds [0, 1, 6]. Cell 2 would complete row [0, 1, 2] and cell 3 would complete col [0, 3, 6],
    // EXCEPT cell 0 is the oldest piece and dissolves on P2's next move! (1 and 6 are not colinear.)
    st.board = ['P2', 'P2', null, null, null, null, 'P2', null, null];
    st.p2Moves = [0, 1, 6];
    st.p1Moves = [4, 8];

    assert.equal(XO._getWinningMove('P2'), null, 'Must not treat cell 2 or 3 as a win when cell 0 dissolves');

    // Now make 6 the oldest piece, so [0, 1] remain and cell 2 IS a genuine winning move!
    st.p2Moves = [6, 0, 1];
    assert.equal(XO._getWinningMove('P2'), 2, 'Cell 2 should be recognized as winning when cell 6 dissolves');
});

test('NumberCannon.cleanup prevents pending timers from resurrecting interval', () => {
    let intervalsCreated = 0;
    let intervalsCleared = 0;
    let scheduledFn = null;
    const diffEasyBtn = makeFakeElement('button');
    const diffMedBtn = makeFakeElement('button');
    const diffHardBtn = makeFakeElement('button');
    const ctx = {
        window: {},
        document: {
            getElementById: id => {
                if (id === 'diff-easy') return diffEasyBtn;
                if (id === 'diff-medium') return diffMedBtn;
                if (id === 'diff-hard') return diffHardBtn;
                return makeFakeElement();
            },
            createElement: () => makeFakeElement(),
            querySelectorAll: () => []
        },
        Utils: { playSound: () => {}, triggerConfetti: () => {}, showToast: () => {} },
        console,
        Math,
        setInterval: () => ++intervalsCreated,
        clearInterval: () => { intervalsCleared++; },
        setTimeout: (fn) => { scheduledFn = fn; return 99; },
        clearTimeout: () => { scheduledFn = null; }
    };
    ctx.window = ctx;
    vm.runInNewContext(readFile('js/math/numbercannon.js') + '\nthis.__NC = NumberCannon;', ctx);
    const NC = ctx.__NC;

    NC.init(makeFakeElement());
    diffEasyBtn.click();
    const createdBeforeCleanup = intervalsCreated;
    assert.ok(createdBeforeCleanup >= 1, 'Starting NumberCannon should create a timer interval');
    NC.cleanup();
    // Even if a stale timeout callback somehow fired, it must not spawn a new interval
    if (scheduledFn) scheduledFn();
    assert.equal(intervalsCreated, createdBeforeCleanup, 'No new interval may start after cleanup()');
    assert.ok(intervalsCleared >= createdBeforeCleanup);
});

test('SpotlightReader toggleKaraokeSpeech properly toggles speaking ON then OFF', () => {
    let speakCalls = 0;
    let cancelCalls = 0;
    const btn = makeFakeElement('button');
    const nextBtn = makeFakeElement('button');
    class FakeUtterance { constructor(t) { this.text = t; } }
    const ctx = {
        window: {
            speechSynthesis: {
                speak: () => { speakCalls++; },
                cancel: () => { cancelCalls++; }
            }
        },
        SpeechSynthesisUtterance: FakeUtterance,
        document: {
            getElementById: id => id === 'karaoke-listen-btn' ? btn : id === 'karaoke-next-btn' ? nextBtn : null,
            querySelectorAll: () => []
        },
        Utils: { storage: { get: () => ({}), set: () => {} } },
        console,
        setTimeout: () => 1,
        clearTimeout: () => {}
    };
    vm.runInNewContext(readFile('js/games/spotlightreader.js') + '\nthis.__SR = SpotlightReader;', ctx);
    const SR = ctx.__SR;

    SR._toggleKaraokeSpeech('مرحبا ميرنا', ['مرحبا', ' ', 'ميرنا']);
    assert.equal(SR._getState().isSpeaking, true, 'First toggle must leave isSpeaking === true');
    assert.equal(speakCalls, 1);

    SR._toggleKaraokeSpeech('مرحبا ميرنا', ['مرحبا', ' ', 'ميرنا']);
    assert.equal(SR._getState().isSpeaking, false, 'Second toggle must stop speech and set isSpeaking === false');
    assert.equal(speakCalls, 1, 'Second toggle must not restart speech');
    assert.ok(cancelCalls >= 2);
});

test('ReadingWord.handleTranscript rejects single-character false positives and accepts normalized matches', () => {
    const feedbacks = [];
    const displayEl = makeFakeElement('span');
    const ctx = {
        window: {},
        document: { getElementById: id => id === 'transcript-text' ? displayEl : null },
        Utils: { showFeedback: (ok, msg) => feedbacks.push({ ok, msg }) },
        app: { challengeCompleted: () => {} },
        console,
        setTimeout: fn => { fn(); return 1; },
        clearTimeout: () => {}
    };
    vm.runInNewContext(readFile('js/games/readingword.js') + '\nthis.__RW = ReadingWord;', ctx);
    const RW = ctx.__RW;

    RW.currentChallenge = { word: 'اسْتَيْقَظَ', text: 'استيقظ' };
    RW.handleTranscript('ا');
    assert.equal(feedbacks[0].ok, false, 'Single letter must not pass for 6-letter word');

    RW.handleTranscript('استيقظ');
    assert.equal(feedbacks[1].ok, true, 'Exact normalized word must pass');
});

test('app.addReward doubles Daily Challenge stars, unlocks level5/level10, and claimDailyChest blocks double-click', () => {
    const localStorage = makeMemoryStorage();
    const toasts = [];
    const views = {};

    const utilsCode = readFile('js/utils.js');
    const appCode = readFile('js/app.js');

    const ctx = {
        window: {
            addEventListener: () => {},
            matchMedia: () => ({ matches: false }),
            speechSynthesis: { cancel: () => {}, getVoices: () => [] }
        },
        document: {
            getElementById: id => views[id] || (views[id] = makeFakeElement()),
            querySelector: () => null,
            querySelectorAll: () => [],
            addEventListener: () => {},
            createElement: () => makeFakeElement(),
            body: makeFakeElement()
        },
        localStorage,
        console,
        Math,
        Date,
        setTimeout: () => 1,
        clearTimeout: () => {},
        setInterval: () => 1,
        clearInterval: () => {}
    };
    ctx.window.document = ctx.document;
    ctx.window.localStorage = localStorage;

    vm.runInNewContext(utilsCode + '\n' + appCode + '\nthis.__app = app; this.__Utils = Utils;', ctx);
    const app = ctx.__app;
    ctx.__Utils.showToast = (msg, type) => toasts.push({ msg, type });
    ctx.__Utils.showFeedback = () => {};
    ctx.__Utils.triggerConfetti = () => {};
    ctx.__Utils.playLevelUp = () => {};
    ctx.__Utils.playSound = () => {};

    // Simulate today's daily challenge active
    app.state.stars = 0;
    app.state.xp = 0;
    app.state.level = 1;
    app.state.achievements = {};
    app.state.dailyChallenge = { gameKey: 'clock', date: new Date().toDateString(), completed: false };
    app.state.activeGameKey = 'clock';

    // Earn 5 stars inside today's daily challenge -> doubled to 10!
    app.addReward(5, 50);
    assert.equal(app.state.stars, 10, 'Daily challenge stars must be doubled (5 -> 10)');
    assert.equal(app.state.dailyChallenge.completed, true);
    assert.equal(app.state.achievements.first_star, true);

    // Earn enough XP to reach level 10 -> unlocks both level5 and level10
    app.addReward(1, 1000);
    assert.ok(app.state.level >= 10);
    assert.equal(app.state.achievements.level5, true);
    assert.equal(app.state.achievements.level10, true);

    // Double-click guard on claimDailyChest
    localStorage.removeItem('mirna_lastDailyChest');
    app._claimingDailyChest = false;
    const starsBeforeChest = app.state.stars;
    app.claimDailyChest();
    const starsAfterFirst = app.state.stars;
    app.claimDailyChest();
    assert.ok(starsAfterFirst > starsBeforeChest, 'First chest claim awards stars');
    assert.equal(app.state.stars, starsAfterFirst, 'Second immediate chest claim must be ignored');
});
