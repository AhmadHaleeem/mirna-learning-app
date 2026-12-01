'use strict';
// Run: node --test tests/songGarden.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Data = require('../js/data/songGardenData.js');

test('eleven complete sung phrases cover all three textbook sections', () => {
    assert.equal(Data.PHRASES.length, 11);
    assert.equal(new Set(Data.PHRASES.map(phrase => phrase.id)).size, 11);
    assert.deepEqual([0, 1, 2].map(section => Data.PHRASES.filter(p => p.section === section).length), [4, 3, 4]);
    for (const phrase of Data.PHRASES) {
        assert.ok(phrase.text && phrase.cue && phrase.gesture && phrase.meaning);
        assert.ok(phrase.end > phrase.start && phrase.start > 0 && phrase.end < 113.774875);
        assert.ok(phrase.end - phrase.start >= 3 && phrase.end - phrase.start < 6);
    }
    assert.deepEqual(Data.sectionIndexes(6), [4, 5, 6], 'Chaining starts at the current stanza, not the beginning of the song');
    assert.deepEqual(Data.sectionIndexes(10), [7, 8, 9, 10]);
    assert.throws(() => Data.sectionIndexes(-1));
    assert.ok(fs.statSync(path.join(__dirname, '../audio/songs/al-fayhaa.m4a')).size < 1000000, 'Mobile download is under 1 MB');
});

test('full playback cues retain the song repetitions while practice skips musical interludes', () => {
    assert.equal(Data.CUES.filter(cue => cue.index === 0).length, 3);
    assert.equal(Data.CUES.filter(cue => cue.index === 1).length, 3);
    for (const cue of Data.CUES) {
        assert.ok(Data.validIndex(cue.index));
        assert.ok(cue.start < cue.end);
    }
    assert.ok(Data.PHRASES[4].start - Data.PHRASES[3].end > 20);
});

test('malformed, incomplete and foreign progress cannot invent completion or recall', () => {
    assert.throws(() => Data.cleanProgress({ version: 0 }));
    const restored = Data.cleanProgress({ version: 1, cursor: 99, round: 99, phase: 'pass', assisted: 'yes',
        completed: [0, 0, '1', 1, -1, 55], records: [
            { index: 0, recalled: true },
            { index: 0, recalled: true, assisted: false, at: 100 },
            { index: 99, recalled: true, assisted: false, at: 100 },
            { index: 0, recalled: true, assisted: false, at: '100' }
        ] });
    assert.deepEqual(restored.completed, [0, 1]);
    assert.equal(restored.records.length, 1);
    assert.equal(restored.cursor, 0);
    assert.equal(restored.phase, 'listen');
    assert.equal(restored.assisted, false);
    assert.equal(Data.reviewStatus(restored, 1).label, 'تدرّبتِ عليها');
});

test('self-reported recall is labeled honestly and next-day review requires 24 hours', () => {
    const progress = Data.blankProgress();
    const now = Date.now();
    progress.records.push({ index: 0, recalled: true, assisted: true, at: now - 2 * Data.DAY });
    assert.equal(Data.reviewStatus(progress, 0, now).due, false);
    assert.equal(Data.reviewStatus(progress, 0, now).needsHelp, true);
    progress.records.push({ index: 0, recalled: true, assisted: false, at: now });
    assert.equal(Data.reviewStatus(progress, 0, now + Data.DAY - 1).due, false);
    assert.equal(Data.reviewStatus(progress, 0, now + Data.DAY).due, true);
    progress.records.push({ index: 0, recalled: true, assisted: false, at: now + Data.DAY });
    assert.match(Data.reviewStatus(progress, 0, now + Data.DAY).label, /قلتِ.*يوم آخر/);
    assert.equal(Data.reviewStatus(progress, 0, now + Data.DAY).due, false);
    progress.records.push({ index: 0, recalled: false, assisted: false, at: now + 2 * Data.DAY });
    assert.equal(Data.reviewStatus(progress, 0, now + 2 * Data.DAY).needsHelp, true);
});

test('recommendation resumes unfinished work and offers a fresh recall before replaying old audio', () => {
    const progress = Data.blankProgress();
    progress.cursor = 3; progress.round = 1;
    assert.deepEqual(Data.recommendation(progress), { index: 3, resume: true });
    progress.phase = 'done'; progress.completed = [0, 1, 2, 3];
    assert.deepEqual(Data.recommendation(progress), { index: 4, review: false });
    progress.records.push({ index: 0, recalled: true, assisted: false, at: Date.now() - 2 * Data.DAY });
    assert.deepEqual(Data.recommendation(progress), { index: 0, review: true });
});

function worker() {
    const handlers = {};
    const cache = new Map();
    const assets = new Map();
    let failed = false;
    const context = {
        URL, Response, Request, Number, console, setTimeout, clearTimeout,
        self: { location: { href: 'https://school.example/my-app/songs/song-sw.js' },
            addEventListener: (type, handler) => { handlers[type] = handler; }, skipWaiting: async () => {},
            clients: { claim: async () => {} } },
        caches: { open: async () => ({
            match: async url => cache.get(String(url))?.clone(),
            put: async (url, response) => cache.set(String(url), response.clone())
        }) },
        fetch: async input => {
            const url = typeof input === 'string' ? input : input.url;
            if (failed) throw new Error('Offline');
            assets.set(url, true);
            return new Response(url.endsWith('.m4a') ? new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7]) : 'asset',
                { status: 200, headers: { 'Content-Type': url.endsWith('.m4a') ? 'audio/mp4' : 'text/plain' } });
        }
    };
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../songs/song-sw.js'), 'utf8'), context);
    return {
        cache, assets,
        fail: () => { failed = true; },
        async save() {
            let result, pending;
            handlers.message({ data: { type: 'CACHE_SONG' }, ports: [{ postMessage: value => { result = value; } }], waitUntil: promise => { pending = promise; } });
            await pending;
            return result;
        },
        async fetch(url, range) {
            let pending;
            handlers.fetch({ request: new Request(url, { headers: range ? { Range: range } : {} }), respondWith: promise => { pending = promise; } });
            return pending;
        }
    };
}

test('offline download caches the exact versioned page, code and audio under a hosted subdirectory', async () => {
    const sw = worker();
    assert.equal((await sw.save()).ok, true);
    assert.equal(sw.assets.size, 5);
    assert.ok([...sw.assets.keys()].every(url => url.startsWith('https://school.example/my-app/')));
    sw.fail();
    const page = await sw.fetch('https://school.example/my-app/songs/al-fayhaa.html?shared=1');
    assert.equal(await page.text(), 'asset');
    assert.equal(await sw.fetch('https://school.example/my-app/index.html'), undefined, 'Main app stays outside the song worker');
});

test('offline AAC supports Safari-style byte ranges, suffixes and malformed-range rejection', async () => {
    const sw = worker();
    await sw.save(); sw.fail();
    const url = 'https://school.example/my-app/audio/songs/al-fayhaa.m4a';
    for (const [range, expected, header] of [
        ['bytes=0-1', [0, 1], 'bytes 0-1/8'], ['bytes=4-', [4, 5, 6, 7], 'bytes 4-7/8'],
        ['bytes=-2', [6, 7], 'bytes 6-7/8'], ['bytes=6-99', [6, 7], 'bytes 6-7/8']
    ]) {
        const response = await sw.fetch(url, range);
        assert.equal(response.status, 206);
        assert.equal(response.headers.get('Content-Range'), header);
        assert.deepEqual([...new Uint8Array(await response.arrayBuffer())], expected);
    }
    for (const range of ['bytes=9-10', 'bytes=3-2', 'bytes=-0', 'bytes=-', 'bytes=1-2,4-5', 'garbage']) {
        assert.equal((await sw.fetch(url, range)).status, 416, range);
    }
});

test('failed offline downloads never report ready or replace a working cached asset', async () => {
    const sw = worker();
    await sw.save();
    const previous = sw.cache.size;
    sw.fail();
    const warn = console.warn;
    console.warn = () => {};
    try { assert.equal((await sw.save()).ok, false); } finally { console.warn = warn; }
    assert.equal(sw.cache.size, previous);
    assert.equal(await (await sw.fetch('https://school.example/my-app/songs/al-fayhaa.html')).text(), 'asset');
});
