/* Only the dedicated song page is controlled; the rest of the learning app is untouched. */
'use strict';
const CACHE = 'mirna-song-fayhaa-v1';
const ROOT = new URL('../', self.location.href);
const ASSETS = [
    'songs/al-fayhaa.html',
    'css/songgarden.css?v=20261124a',
    'js/data/songgardendata.js?v=20261124a',
    'js/games/songgarden.js?v=20261124a',
    'audio/songs/al-fayhaa.m4a'
].map(path => new URL(path, ROOT).href);
const PAGE = ASSETS[0];
const AUDIO = ASSETS[4];

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
    if (typeof caches !== 'undefined' && typeof caches.keys === 'function') {
        const keys = await caches.keys();
        await Promise.all(keys.filter(key => key.startsWith('mirna-song-fayhaa-') && key !== CACHE).map(key => caches.delete(key)));
    }
    await self.clients.claim();
})()));

self.addEventListener('message', event => {
    if (event.data?.type !== 'CACHE_SONG') return;
    event.waitUntil((async () => {
        try {
            // Fetch everything before replacing any cached resource.
            const responses = await Promise.all(ASSETS.map(async url => {
                const response = await fetch(url, { cache: 'reload' });
                if (!response.ok || response.status !== 200 || response.type === 'opaque') throw new Error('Song asset download failed');
                return response;
            }));
            const cache = await caches.open(CACHE);
            await Promise.all(ASSETS.map((url, index) => cache.put(url, responses[index])));
            const ready = await Promise.all(ASSETS.map(url => cache.match(url)));
            if (ready.some(response => !response)) throw new Error('Song cache incomplete');
            event.ports[0]?.postMessage({ ok: true });
        } catch (error) {
            console.warn('Song offline cache failed:', error);
            event.ports[0]?.postMessage({ ok: false, error: 'Offline download incomplete' });
        }
    })());
});

async function rangedAudio(request, response) {
    const bytes = await response.arrayBuffer();
    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || '');
    const unsatisfied = () => new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${bytes.byteLength}` } });
    if (!range || (!range[1] && !range[2])) return unsatisfied();
    const size = bytes.byteLength;
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] ? (range[2] ? Math.min(Number(range[2]), size - 1) : size - 1) : size - 1;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start >= size || end < start) return unsatisfied();
    return new Response(bytes.slice(start, end + 1), {
        status: 206,
        headers: {
            'Content-Type': 'audio/mp4',
            'Content-Length': String(end - start + 1),
            'Content-Range': `bytes ${start}-${end}/${size}`,
            'Accept-Ranges': 'bytes'
        }
    });
}

self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;
    const url = new URL(event.request.url);
    const isPage = url.origin === ROOT.origin && url.pathname === new URL(PAGE).pathname;
    if (!ASSETS.includes(url.href) && !isPage) return;
    event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        const response = await cache.match(isPage ? PAGE : url.href);
        if (isPage) {
            try {
                const fresh = await fetch(event.request);
                if (fresh.ok || !response) return fresh;
                console.warn('Opening saved song page after HTTP error:', fresh.status);
            } catch (error) {
                if (!response) throw error;
                console.info('Opening saved song page while offline.');
            }
        }
        if (!response) return fetch(event.request);
        if (url.href === AUDIO && event.request.headers.has('range')) return rangedAudio(event.request, response);
        return response;
    })());
});
