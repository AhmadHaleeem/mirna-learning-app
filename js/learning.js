// Shared audio coordination and Arabic dictation preferences.

const AudioCoordinator = (() => {
    let music = null;
    let muted = false;
    let musicDesired = false;
    let speechActive = false;
    let resumeAfterSpeech = false;
    let generation = 0;
    let resumeTimer = null;
    let nativeSpeak = null;
    let nativeCancel = null;
    let externalCanceller = null;

    function safePlayMusic() {
        if (!music || muted || !musicDesired || speechActive || document.hidden) return;
        const result = music.play();
        if (result && typeof result.catch === 'function') result.catch(() => {});
    }

    function beginSpeech() {
        clearTimeout(resumeTimer);
        if (!speechActive) resumeAfterSpeech = resumeAfterSpeech || Boolean(music && !music.paused);
        speechActive = true;
        if (music && !music.paused) music.pause();
    }

    function finishSpeech(token) {
        if (token !== generation) return;
        speechActive = false;
        clearTimeout(resumeTimer);
        resumeTimer = setTimeout(() => {
            if (token !== generation || speechActive) return;
            if (resumeAfterSpeech) safePlayMusic();
            resumeAfterSpeech = false;
        }, 150);
    }

    function coordinatedSpeak(utterance) {
        if (!utterance || !nativeSpeak) return;
        if (muted) {
            queueMicrotask(() => utterance.onend?.({ type: 'end', muted: true }));
            return;
        }
        const token = ++generation;
        const userStart = utterance.onstart;
        const userEnd = utterance.onend;
        const userError = utterance.onerror;
        beginSpeech();
        utterance.onstart = event => {
            beginSpeech();
            if (typeof userStart === 'function') userStart.call(utterance, event);
        };
        utterance.onend = event => {
            if (typeof userEnd === 'function') userEnd.call(utterance, event);
            finishSpeech(token);
        };
        utterance.onerror = event => {
            if (typeof userError === 'function') userError.call(utterance, event);
            finishSpeech(token);
        };
        nativeSpeak(utterance);
    }

    function cancelSpeech({ resumeMusic = true } = {}) {
        const shouldResume = resumeAfterSpeech;
        generation++;
        speechActive = false;
        clearTimeout(resumeTimer);
        if (externalCanceller) externalCanceller();
        if (nativeCancel) nativeCancel();
        document.querySelectorAll('.speaking,.playing').forEach(element => element.classList.remove('speaking', 'playing'));
        if (resumeMusic && shouldResume) {
            const token = generation;
            resumeTimer = setTimeout(() => {
                if (token === generation && !speechActive) safePlayMusic();
            }, 150);
        } else if (!resumeMusic) {
            resumeAfterSpeech = false;
        }
    }

    function init(backgroundMusic, initialMuted = false) {
        music = backgroundMusic || null;
        muted = Boolean(initialMuted);
        if ('speechSynthesis' in window) {
            const synth = window.speechSynthesis;
            if (!nativeSpeak) nativeSpeak = synth.speak.bind(synth);
            if (!nativeCancel) nativeCancel = synth.cancel.bind(synth);
            try {
                synth.speak = coordinatedSpeak;
                synth.cancel = () => cancelSpeech();
            } catch (error) {
                console.warn('تعذر تنسيق النطق العام في هذا المتصفح', error);
            }
        }
    }

    function requestMusicFromGesture() {
        musicDesired = Boolean(music);
        safePlayMusic();
    }

    function setMuted(value) {
        muted = Boolean(value);
        if (muted) {
            cancelSpeech({ resumeMusic: false });
            if (music && !music.paused) music.pause();
        } else {
            safePlayMusic();
        }
    }

    function speak(text, options = {}) {
        if (!text || !nativeSpeak || typeof SpeechSynthesisUtterance === 'undefined') {
            options.onerror?.({ error: 'not-supported' });
            return null;
        }
        if (options.cancelPrevious !== false) {
            const shouldResume = resumeAfterSpeech || Boolean(music && !music.paused);
            cancelSpeech({ resumeMusic: false });
            resumeAfterSpeech = shouldResume;
        }
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = options.lang || 'ar-SA';
        utterance.rate = options.rate || 0.8;
        utterance.pitch = options.pitch || 1.05;
        utterance.volume = options.volume ?? 1;
        utterance.onstart = options.onstart || null;
        utterance.onend = options.onend || null;
        utterance.onerror = options.onerror || null;
        utterance.onboundary = options.onboundary || null;
        const voices = window.speechSynthesis.getVoices();
        const langPrefix = String(utterance.lang || 'ar').split(/[-_]/)[0].toLowerCase();
        const langRegex = new RegExp(`^${langPrefix}([_-]|$)`, 'i');
        const voice = options.voice
            || voices.find(item => item.lang && item.lang.toLowerCase() === utterance.lang.toLowerCase())
            || voices.find(item => item.lang && langRegex.test(item.lang));
        if (voice) utterance.voice = voice;
        coordinatedSpeak(utterance);
        return utterance;
    }

    function stopAllForNavigation() { cancelSpeech({ resumeMusic: false }); }
    function isMuted() { return muted; }

    function startExternalSpeech() {
        const token = ++generation;
        if (nativeCancel) nativeCancel();
        beginSpeech();
        return token;
    }

    function finishExternalSpeech(token) { finishSpeech(token); }
    function registerExternalCanceller(callback) { externalCanceller = callback; }

    return {
        init, requestMusicFromGesture, setMuted, speak, cancelSpeech, stopAllForNavigation, isMuted,
        startExternalSpeech, finishExternalSpeech, registerExternalCanceller,
    };
})();

const ArabicVoice = (() => {
    const MAX_SEGMENT_LENGTH = 180;
    let currentAudio = null;
    let playGeneration = 0;

    function splitText(text) {
        const clean = String(text || '').replace(/\s+/g, ' ').trim();
        if (!clean) return [];
        const sentences = clean.match(/[^.!؟؛]+[.!؟؛]?/g) || [clean];
        const segments = [];
        sentences.forEach(sentence => {
            const value = sentence.trim();
            if (value.length <= MAX_SEGMENT_LENGTH) {
                if (value) segments.push(value);
                return;
            }
            let part = '';
            value.split(' ').forEach(word => {
                if (part && `${part} ${word}`.length > MAX_SEGMENT_LENGTH) {
                    segments.push(part);
                    part = word;
                } else {
                    part = part ? `${part} ${word}` : word;
                }
            });
            if (part) segments.push(part);
        });
        return segments;
    }

    function buildUrl(text) {
        const params = new URLSearchParams({ ie: 'UTF-8', client: 'tw-ob', tl: 'ar', q: text });
        return `https://translate.google.com/translate_tts?${params}`;
    }

    function stopAudio() {
        playGeneration++;
        if (!currentAudio) return;
        currentAudio.onplaying = null;
        currentAudio.onended = null;
        currentAudio.onerror = null;
        currentAudio.pause();
        currentAudio.removeAttribute('src');
        currentAudio.load();
        currentAudio = null;
    }

    function cancel() { AudioCoordinator.cancelSpeech(); }

    function speak(text, options = {}) {
        stopAudio();
        if (AudioCoordinator.isMuted()) {
            queueMicrotask(() => options.onend?.({ type: 'end', muted: true }));
            return null;
        }
        const segments = splitText(text);
        if (!segments.length) return null;
        const recordedSources = Array.isArray(options.sources) ? options.sources.filter(Boolean) : [];
        let provider = recordedSources.length ? 'recorded' : 'cloud';
        let sources = recordedSources.length ? recordedSources : segments.map(buildUrl);
        const localGeneration = playGeneration;
        const coordinatorToken = AudioCoordinator.startExternalSpeech();
        let index = 0;
        let started = false;
        let fallbackStarted = false;

        function clearCurrentWithoutCancelling() {
            if (!currentAudio) return;
            currentAudio.onplaying = null;
            currentAudio.onended = null;
            currentAudio.onerror = null;
            currentAudio.pause();
            currentAudio.removeAttribute('src');
            currentAudio.load();
            currentAudio = null;
        }

        function fallbackToDevice(error, failedIndex) {
            if (fallbackStarted || localGeneration !== playGeneration) return;
            fallbackStarted = true;
            clearCurrentWithoutCancelling();
            AudioCoordinator.finishExternalSpeech(coordinatorToken);
            options.onfallback?.(error);
            AudioCoordinator.speak(segments.slice(failedIndex).join(' '), {
                lang: 'ar-SA',
                rate: options.fallbackRate || (options.playbackRate && options.playbackRate < 0.9 ? 0.68 : 0.82),
                pitch: 1.02,
                onstart: options.onstart,
                onend: options.onend,
                onerror: options.onerror,
            });
        }

        function sourceFailed(error) {
            const failedIndex = Math.max(0, index - 1);
            if (provider === 'recorded') {
                clearCurrentWithoutCancelling();
                provider = 'cloud';
                sources = segments.map(buildUrl);
                index = failedIndex;
                options.onproviderchange?.({ provider: 'cloud' });
                playNext();
                return;
            }
            fallbackToDevice(error, failedIndex);
        }

        function playNext() {
            if (localGeneration !== playGeneration) return;
            if (index >= sources.length) {
                currentAudio = null;
                AudioCoordinator.finishExternalSpeech(coordinatorToken);
                options.onend?.({ type: 'end', provider });
                return;
            }
            const audio = new Audio(sources[index++]);
            currentAudio = audio;
            audio.preload = 'auto';
            audio.playbackRate = options.playbackRate || 1;
            audio.preservesPitch = true;
            audio.onplaying = () => {
                if (started) return;
                started = true;
                options.onstart?.({ type: 'start', provider });
            };
            audio.onended = playNext;
            audio.onerror = () => sourceFailed({ error: `${provider}-unavailable` });
            const promise = audio.play();
            if (promise && typeof promise.catch === 'function') {
                promise.catch(sourceFailed);
            }
        }

        playNext();
        return { cancel, provider };
    }

    AudioCoordinator.registerExternalCanceller(stopAudio);
    return { speak, cancel, splitText, buildUrl };
})();

const LearningEngine = (() => {
    const PROFILE_KEY = 'dictationTextLength';
    const PROGRESS_KEY = 'arabicDictationProgress';
    const PROFILES = {
        short: {
            key: 'short', label: 'نص قصير', icon: '🌱', wordRange: '8–15 كلمة',
            description: 'جملة مركزة لبناء الدقة والثقة',
            coach: 'ابدئي بنص قصير، واستمعي إلى الجملة كاملة قبل كتابتها.',
        },
        medium: {
            key: 'medium', label: 'نص متوسط', icon: '🌿', wordRange: '20–35 كلمة',
            description: 'فقرة صغيرة لتدريب الذاكرة والترابط',
            coach: 'قسّمي النص المتوسط إلى مقاطع، ثم اربطيها في فقرة واحدة.',
        },
        long: {
            key: 'long', label: 'نص طويل', icon: '🌳', wordRange: '45–70 كلمة',
            description: 'فقرة متكاملة للطلاقة وعلامات الترقيم',
            coach: 'استمعي للنص الطويل كاملاً، ثم اكتبيه مقطعاً مقطعاً وراجعيه في النهاية.',
        },
    };
    let profileKey = 'short';

    function safeGet(key, fallback) {
        try { return Utils.storage.get(key, fallback); }
        catch (error) { return fallback; }
    }

    function init() {
        const saved = safeGet(PROFILE_KEY, 'short');
        profileKey = PROFILES[saved] ? saved : 'short';
        renderProfileSelector();
        renderCoach();
    }

    function getProfile() { return PROFILES[profileKey]; }

    function setProfile(key) {
        if (!PROFILES[key]) return;
        profileKey = key;
        Utils.storage.set(PROFILE_KEY, key);
        renderProfileSelector();
        renderCoach();
        Utils.showToast(`${PROFILES[key].icon} تم اختيار ${PROFILES[key].label} للإملاء`, 'success');
    }

    function renderProfileSelector() {
        const root = document.getElementById('learning-session-selector');
        if (!root) return;
        root.querySelectorAll('[data-profile]').forEach(button => {
            const active = button.dataset.profile === profileKey;
            button.classList.toggle('active', active);
            button.setAttribute('aria-pressed', String(active));
        });
        const profile = getProfile();
        const summary = document.getElementById('learning-session-summary');
        if (summary) summary.textContent = `${profile.description} · ${profile.wordRange}`;
    }

    function completedLevels(progress) {
        const completed = new Set();
        Object.entries(progress).forEach(([key, record]) => {
            if (Number(record?.score) < 70) return;
            const levelId = String(key).split(':')[0];
            if (/^[1-5]$/.test(levelId)) completed.add(levelId);
        });
        return completed.size;
    }

    function renderCoach() {
        const message = document.getElementById('coach-message');
        const count = document.getElementById('coach-due-count');
        if (!message || !count) return;
        const progress = safeGet(PROGRESS_KEY, {});
        const completed = completedLevels(progress && typeof progress === 'object' ? progress : {});
        count.textContent = String(completed);
        if (completed === 0) message.textContent = getProfile().coach;
        else if (completed >= 5) message.textContent = 'رائع يا ميرنا! أتممتِ المحطات الخمس. اختاري نصا طويلا لتثبيت مهارات الكاتبة المحترفة.';
        else message.textContent = `أنجزتِ ${completed} من 5 محطات. ${getProfile().coach}`;
    }

    return { PROFILES, init, getProfile, setProfile, renderProfileSelector, renderCoach };
})();

