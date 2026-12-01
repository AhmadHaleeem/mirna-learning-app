// ============================================================
// إملاء سور القرآن الكريم — سورة الشرح وسورة العلق
// Surah Al-Sharh (Full 8 Ayat) & Surah Al-Alaq (Ayat 1-5)
// 4 Phases: Learn · Fill Blanks · Type · Paper & Camera Upload
// Native Quran audio (Mishary Al-Afasy) + TTS fallback
// ============================================================

const QuranDictation = (() => {

    // ── SURAH REGISTRY ───────────────────────────────────────────
    const SURAH_REGISTRY = {
        alsharh: {
            id:         'alsharh',
            name:       'سُورَةُ الشَّرْح',
            shortName:  'سورة الشرح',
            number:     94,
            subtitle:   'سورة مكية — ٨ آيات كريمة كاملة',
            badgeText:  'سورة كاملة (٨ آيات) 🌟',
            intro:      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
            audioUrls: [
                'https://everyayah.com/data/Alafasy_128kbps/094001.mp3', // 94:1  ألم نشرح لك صدرك
                'https://everyayah.com/data/Alafasy_128kbps/094002.mp3', // 94:2  ووضعنا عنك وزرك
                'https://everyayah.com/data/Alafasy_128kbps/094003.mp3', // 94:3  الذي أنقض ظهرك
                'https://everyayah.com/data/Alafasy_128kbps/094004.mp3', // 94:4  ورفعنا لك ذكرك
                'https://everyayah.com/data/Alafasy_128kbps/094005.mp3', // 94:5  فإن مع العسر يسرا
                'https://everyayah.com/data/Alafasy_128kbps/094006.mp3', // 94:6  إن مع العسر يسرا
                'https://everyayah.com/data/Alafasy_128kbps/094007.mp3', // 94:7  فإذا فرغت فانصب
                'https://everyayah.com/data/Alafasy_128kbps/094008.mp3', // 94:8  وإلى ربك فارغب
            ],
            writingTips: [
                '• "أَلَمْ نَشْرَحْ" — حاء ساكنة في آخر "نَشْرَحْ"، والصاد في "صَدْرَكَ" مفخمة وليست سيناً',
                '• "وَوَضَعْنَا عَنكَ وِزْرَكَ" — واوان متتاليتان، وضاد مفخمة، والوزر هو الحِمل والمشقة',
                '• "الَّذِي أَنقَضَ ظَهْرَكَ" — أنقض بالقاف والضاد المفخمة، وظهرك بالظاء المشالة والهاء الساكنة',
                '• "وَرَفَعْنَا لَكَ ذِكْرَكَ" — ذِكْرَكَ بحرف الذال المعجم وليس دالاً، مع كاف ساكنة',
                '• "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا" — همزة مكسورة تحت الألف في "فَإِنَّ"، وتنوين فتح مع ألف في "يُسْرًا"',
                '• "إِنَّ مَعَ الْعُسْرِ يُسْرًا" — تبدأ بـ "إِنَّ" مباشرة بدون فاء في بدايتها تأكيداً للبشارة',
                '• "فَإِذَا فَرَغْتَ فَانصَبْ" — فرغت بالغين المفتوحة، وفانصب بالصاد وقلقلة حرف الباء',
                '• "وَإِلَىٰ رَبِّكَ فَارْغَب" — إلى تنتهي بألف مقصورة (ىٰ)، وفارغب بالغين المفتوحة وقلقلة الباء'
            ],
            ayat: [
                {
                    num: 1,
                    full:    'أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ',
                    simple:  'ألم نشرح لك صدرك',
                    meaning: 'ألم نملأ صدرك وقلبك يا محمد بالهدى والإيمان والنور والطمأنينة والفرح؟',
                    words:   ['أَلَمْ', 'نَشْرَحْ', 'لَكَ', 'صَدْرَكَ'],
                    blankIdx:[1, 3],
                    color:   '#16a085',
                    light:   '#e8f8f5',
                },
                {
                    num: 2,
                    full:    'وَوَضَعْنَا عَنكَ وِزْرَكَ',
                    simple:  'ووضعنا عنك وزرك',
                    meaning: 'وحططنا وخففنا عنك الحِمْل الثقيل والمشقة التي كانت تتعبك',
                    words:   ['وَوَضَعْنَا', 'عَنكَ', 'وِزْرَكَ'],
                    blankIdx:[0, 2],
                    color:   '#0d5c8f',
                    light:   '#d0eeff',
                },
                {
                    num: 3,
                    full:    'الَّذِي أَنقَضَ ظَهْرَكَ',
                    simple:  'الذي أنقض ظهرك',
                    meaning: 'الحِمل الثقيل الذي أثقل ظهرك الشريف وكاد يكسره من شدته',
                    words:   ['الَّذِي', 'أَنقَضَ', 'ظَهْرَكَ'],
                    blankIdx:[1, 2],
                    color:   '#6b3a1a',
                    light:   '#fff3e0',
                },
                {
                    num: 4,
                    full:    'وَرَفَعْنَا لَكَ ذِكْرَكَ',
                    simple:  'ورفعنا لك ذكرك',
                    meaning: 'وجعلنا اسمك ومكانتك عالية مقترنة باسم الله في الأذان والصلاة والتشهد في كل مكان',
                    words:   ['وَرَفَعْنَا', 'لَكَ', 'ذِكْرَكَ'],
                    blankIdx:[0, 2],
                    color:   '#4a1a6b',
                    light:   '#f0e0ff',
                },
                {
                    num: 5,
                    full:    'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا',
                    simple:  'فإن مع العسر يسرا',
                    meaning: 'فمع كل ضيق وصعوبة ومحنة يأتي فرج وتيسير وسهولة عظيمة من الله الكريم',
                    words:   ['فَإِنَّ', 'مَعَ', 'الْعُسْرِ', 'يُسْرًا'],
                    blankIdx:[2, 3],
                    color:   '#1a3a6b',
                    light:   '#e0eaff',
                },
                {
                    num: 6,
                    full:    'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
                    simple:  'إن مع العسر يسرا',
                    meaning: 'تأكيد إلهي عظيم بأن الشدة لا تدوم وأن العسر يتبعه يسران وفرج مضاعف',
                    words:   ['إِنَّ', 'مَعَ', 'الْعُسْرِ', 'يُسْرًا'],
                    blankIdx:[0, 3],
                    color:   '#2e7d32',
                    light:   '#e8f5e9',
                },
                {
                    num: 7,
                    full:    'فَإِذَا فَرَغْتَ فَانصَبْ',
                    simple:  'فإذا فرغت فانصب',
                    meaning: 'فإذا انتهيت من أعمالك وأشغالك فاجتهد في عبادة الله وطاعته والدعاء والشكر',
                    words:   ['فَإِذَا', 'فَرَغْتَ', 'فَانصَبْ'],
                    blankIdx:[1, 2],
                    color:   '#c0392b',
                    light:   '#fdedec',
                },
                {
                    num: 8,
                    full:    'وَإِلَىٰ رَبِّكَ فَارْغَب',
                    simple:  'وإلى ربك فارغب',
                    meaning: 'واجعل رغبتك ورجاءك وتوكلك ودعاءك دائماً في ربك الكريم وحده',
                    words:   ['وَإِلَىٰ', 'رَبِّكَ', 'فَارْغَب'],
                    blankIdx:[0, 2],
                    color:   '#d35400',
                    light:   '#fef5e7',
                },
            ]
        },
        alalaq: {
            id:         'alalaq',
            name:       'سُورَةُ الْعَلَق',
            shortName:  'سورة العلق',
            number:     96,
            subtitle:   'الآيات ١ – ٥',
            badgeText:  'الآيات ١ – ٥ ☽',
            intro:      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
            audioUrls: [
                'https://everyayah.com/data/Alafasy_128kbps/096001.mp3', // 96:1  اقرأ باسم ربك الذي خلق
                'https://everyayah.com/data/Alafasy_128kbps/096002.mp3', // 96:2  خلق الإنسان من علق
                'https://everyayah.com/data/Alafasy_128kbps/096003.mp3', // 96:3  اقرأ وربك الأكرم
                'https://everyayah.com/data/Alafasy_128kbps/096004.mp3', // 96:4  الذي علّم بالقلم
                'https://everyayah.com/data/Alafasy_128kbps/096005.mp3', // 96:5  علّم الإنسان ما لم يعلم
            ],
            writingTips: [
                '• "اقْرَأْ" — همزة على الألف مع حركات واضحة',
                '• "عَلَقٍ" — تنوين الكسر في الآخر',
                '• "الْإِنسَانَ" — لام ساكنة مع همزة وصل',
                '• "بِالْقَلَمِ" — الباء مكسورة في البداية'
            ],
            ayat: [
                {
                    num: 1,
                    full:    'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ',
                    simple:  'اقرأ باسم ربك الذي خلق',
                    meaning: 'اقرأ يا محمد باسم ربّك الكريم، الذي خلق كلّ شيء',
                    words:   ['اقْرَأْ', 'بِاسْمِ', 'رَبِّكَ', 'الَّذِي', 'خَلَقَ'],
                    blankIdx:[1, 3],
                    color:   '#1a6b3c',
                    light:   '#d4f8e8',
                },
                {
                    num: 2,
                    full:    'خَلَقَ الْإِنسَانَ مِنْ عَلَقٍ',
                    simple:  'خلق الإنسان من علق',
                    meaning: 'خلق الإنسان من قطعة دم صغيرة',
                    words:   ['خَلَقَ', 'الْإِنسَانَ', 'مِنْ', 'عَلَقٍ'],
                    blankIdx:[1, 3],
                    color:   '#0d5c8f',
                    light:   '#d0eeff',
                },
                {
                    num: 3,
                    full:    'اقْرَأْ وَرَبُّكَ الْأَكْرَمُ',
                    simple:  'اقرأ وربك الأكرم',
                    meaning: 'اقرأ، وربّك هو الأكرم والأعظم',
                    words:   ['اقْرَأْ', 'وَرَبُّكَ', 'الْأَكْرَمُ'],
                    blankIdx:[1, 2],
                    color:   '#6b3a1a',
                    light:   '#fff3e0',
                },
                {
                    num: 4,
                    full:    'الَّذِي عَلَّمَ بِالْقَلَمِ',
                    simple:  'الذي علّم بالقلم',
                    meaning: 'الذي علّم الإنسان الكتابة بالقلم',
                    words:   ['الَّذِي', 'عَلَّمَ', 'بِالْقَلَمِ'],
                    blankIdx:[0, 2],
                    color:   '#4a1a6b',
                    light:   '#f0e0ff',
                },
                {
                    num: 5,
                    full:    'عَلَّمَ الْإِنسَانَ مَا لَمْ يَعْلَمْ',
                    simple:  'علّم الإنسان ما لم يعلم',
                    meaning: 'علّم الإنسان كلّ ما لم يكن يعرفه',
                    words:   ['عَلَّمَ', 'الْإِنسَانَ', 'مَا', 'لَمْ', 'يَعْلَمْ'],
                    blankIdx:[1, 3, 4],
                    color:   '#1a3a6b',
                    light:   '#e0eaff',
                },
            ]
        }
    };

    // ── STATE ────────────────────────────────────────────────────
    let st = {
        container:       null,
        surahKey:        'alsharh',
        phase:           'lobby',
        ayaIdx:          0,
        learnSeen:       new Set(),
        completeAnswers: [],
        writeAnswers:    [],
        photoData:       null,      // uploaded photo base64
        selfCorrect:     0,         // self-grading count (photo mode)
        parentStars:     0,
        score:           0,
        _filledBlanks:   {},
        _currentBlankTarget: null,
    };

    let _audioEl      = null;  // shared <audio> element
    let _bgWasPlaying = false; // track bg music state
    let _audioTimer   = null;  // active audio fallback timeout
    let _uiTimers     = [];    // tracked UI timeouts

    function _scheduleUI(fn, ms) {
        const id = setTimeout(() => {
            _uiTimers = _uiTimers.filter(t => t !== id);
            fn();
        }, ms);
        _uiTimers.push(id);
        return id;
    }

    function _clearUITimers() {
        _uiTimers.forEach(id => clearTimeout(id));
        _uiTimers = [];
    }

    // ── HELPERS ──────────────────────────────────────────────────
    function getCurrentSurah() {
        return SURAH_REGISTRY[st.surahKey] || SURAH_REGISTRY.alsharh;
    }

    function getCurrentAyat() {
        return getCurrentSurah().ayat;
    }

    function getCurrentAudioUrls() {
        return getCurrentSurah().audioUrls;
    }

    function getCurrentWritingTips() {
        return getCurrentSurah().writingTips;
    }

    function daysToSunday() {
        const d = new Date().getDay();
        return d === 0 ? 0 : 7 - d;
    }

    function normalizeArabic(t) {
        return (t || '')
            .replace(/[ًٌٍَُِّْٰـ]/g, '')
            .replace(/[أإآٱ]/g, 'ا')
            .replace(/ة/g, 'ه')
            .replace(/ى/g, 'ي')
            .replace(/[^\u0600-\u06FF\s]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    // ── NATIVE AUDIO PLAYER ──────────────────────────────────────
    function getBgMusic() {
        return document.getElementById('bg-music');
    }

    function pauseBgMusic() {
        const bg = getBgMusic();
        if (bg && !bg.paused) {
            _bgWasPlaying = true;
            bg.pause();
        }
    }

    function restoreBgMusic() {
        const bg = getBgMusic();
        if (bg && _bgWasPlaying) {
            try { bg.play(); } catch(e){}
            _bgWasPlaying = false;
        }
    }

    function getAudio() {
        if (!_audioEl) {
            _audioEl = document.createElement('audio');
            _audioEl.preload = 'auto';
        }
        return _audioEl;
    }

    /**
     * Play Aya via CDN (Mishary Al-Afasy).
     * Falls back to browser TTS if network fails.
     * @param {number} idx  0-based Aya index
     * @param {string} btnId  ID of listen button to animate
     */
    function playAya(idx, btnId) {
        const urls = getCurrentAudioUrls();
        const ayat = getCurrentAyat();
        const url  = urls[idx];
        const aya  = ayat[idx];
        const btn  = btnId ? document.getElementById(btnId) : null;
        const ico  = btnId ? document.getElementById(btnId + '-icon') : null;

        stopAudio();
        pauseBgMusic();

        function markPlaying() {
            if (btn) btn.classList.add('speaking');
            if (ico) ico.textContent = '⏸';
        }
        function markStopped() {
            if (btn) btn.classList.remove('speaking');
            if (ico) ico.textContent = '🔊';
        }

        markPlaying();

        const audio = getAudio();
        audio.src   = url;

        audio.oncanplay = () => audio.play().catch(() => ttsFallback(aya.full, markStopped));
        audio.onerror   = () => {
            if (_audioTimer) { clearTimeout(_audioTimer); _audioTimer = null; }
            ttsFallback(aya.full, markStopped);
        };
        audio.onended   = () => {
            if (_audioTimer) { clearTimeout(_audioTimer); _audioTimer = null; }
            markStopped();
        };

        audio.load();

        // If it doesn't load within 3 s, fall back
        _audioTimer = setTimeout(() => {
            _audioTimer = null;
            if (audio.readyState < 2) {
                audio.oncanplay = null;
                audio.onerror   = null;
                ttsFallback(aya.full, markStopped);
            }
        }, 3000);
    }

    function playWord(word) {
        stopAudio();
        ttsFallback(word, () => {});
    }

    function stopAudio() {
        if (_audioTimer) {
            clearTimeout(_audioTimer);
            _audioTimer = null;
        }
        if (_audioEl) {
            _audioEl.oncanplay = null;
            _audioEl.onerror   = null;
            _audioEl.onended   = null;
            try { _audioEl.pause(); } catch(e){}
        }
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            try { window.speechSynthesis.cancel(); } catch(e){}
        }
    }

    function ttsFallback(text, onEnd) {
        if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
            if (typeof onEnd === 'function') onEnd();
            return;
        }
        try { window.speechSynthesis.cancel(); } catch(e){}
        const u   = new SpeechSynthesisUtterance(text);
        u.lang    = 'ar-SA';
        u.rate    = 0.72;
        u.pitch   = 1.0;
        u.onend   = onEnd;
        u.onerror = onEnd;
        try { window.speechSynthesis.speak(u); } catch(e) { if (typeof onEnd === 'function') onEnd(); }
    }

    function render(html) {
        if (st.container) st.container.innerHTML = html;
    }
    function $$(sel) {
        return st.container ? [...st.container.querySelectorAll(sel)] : [];
    }

    // ── INIT ─────────────────────────────────────────────────────
    function init(container, surahKey = 'alsharh') {
        cleanup();
        st.container       = container;
        st.surahKey        = SURAH_REGISTRY[surahKey] ? surahKey : 'alsharh';
        resetSurahState();
        pauseBgMusic();
        showLobby();
    }

    function resetSurahState() {
        const ayat = getCurrentAyat();
        st.phase           = 'lobby';
        st.ayaIdx          = 0;
        st.learnSeen       = new Set();
        st.completeAnswers = Array(ayat.length).fill(null);
        st.writeAnswers    = Array(ayat.length).fill('');
        st.photoData       = null;
        st.selfCorrect     = 0;
        st.parentStars     = 0;
        st.score           = 0;
        st._filledBlanks   = {};
        st._currentBlankTarget = null;
    }

    function switchSurah(surahKey) {
        if (!SURAH_REGISTRY[surahKey]) return;
        _clearUITimers();
        stopAudio();
        st.surahKey = surahKey;
        resetSurahState();
        showLobby();
    }

    function cleanup() {
        _clearUITimers();
        stopAudio();
        restoreBgMusic();
    }

    // ═══════════════════════════════════════════════════════════
    //  L O B B Y
    // ═══════════════════════════════════════════════════════════
    function showLobby() {
        st.phase = 'lobby';
        stopAudio();

        const surah = getCurrentSurah();
        const ayat  = getCurrentAyat();
        const days  = daysToSunday();
        const urgency = days === 0
            ? `<div class="qd-today-badge">⚠️ الاختبار اليوم! بالتوفيق يا ميرنا! 🌟</div>`
            : days === 1
            ? `<div class="qd-countdown urgent">⏰ باقي يوم واحد على الاختبار!</div>`
            : `<div class="qd-countdown">📅 باقي <strong>${days}</strong> أيام على اختبار الأحد</div>`;

        render(`
        <div class="qd-lobby">
            <div class="qd-stars-bg" aria-hidden="true">
                ${Array.from({length:22},(_,i)=>`<span class="qd-star" style="--d:${i*0.35}s;--x:${(i*13)%100}%;--s:${0.5+(i%5)*0.2}"></span>`).join('')}
            </div>
            <div class="qd-lobby-inner">

                <!-- Surah Switcher Tabs -->
                <div class="qd-surah-switcher" role="tablist" aria-label="اختيار السورة">
                    <button class="qd-surah-tab ${st.surahKey === 'alsharh' ? 'active' : ''}"
                        onclick="QuranDictation.switchSurah('alsharh')" role="tab" aria-selected="${st.surahKey === 'alsharh'}">
                        <span class="qd-st-icon">🌟</span>
                        <div class="qd-st-info">
                            <span class="qd-st-name">سُورَةُ الشَّرْح</span>
                            <span class="qd-st-count">٨ آيات كاملة (جديد!)</span>
                        </div>
                    </button>
                    <button class="qd-surah-tab ${st.surahKey === 'alalaq' ? 'active' : ''}"
                        onclick="QuranDictation.switchSurah('alalaq')" role="tab" aria-selected="${st.surahKey === 'alalaq'}">
                        <span class="qd-st-icon">☽</span>
                        <div class="qd-st-info">
                            <span class="qd-st-name">سُورَةُ الْعَلَق</span>
                            <span class="qd-st-count">الآيات ١ – ٥</span>
                        </div>
                    </button>
                </div>

                <div class="qd-header-badge">
                    <div class="qd-basmala">${surah.intro}</div>
                    <div class="qd-crescent">${st.surahKey === 'alsharh' ? '🌟' : '☽'}</div>
                    <h1 class="qd-surah-title">${surah.name}</h1>
                    <div class="qd-surah-num">${surah.subtitle}</div>
                </div>

                ${urgency}

                <div class="qd-audio-note">
                    🎙 تلاوة الشيخ مشاري العفاسي — انقري على 🔊 لتسمعي كل آية بصوت خاشع ونقي
                </div>

                <div class="qd-ayat-preview">
                    ${ayat.map((a,i) => `
                    <div class="qd-aya-preview-row" onclick="QuranDictation._learnAya(${i})" style="--clr:${a.color};">
                        <div class="qd-apr-num">${i+1}</div>
                        <div class="qd-apr-text">${a.full}</div>
                        <button class="qd-apr-play" onclick="event.stopPropagation();QuranDictation._playFromLobby(${i})" aria-label="استمعي">🔊</button>
                    </div>`).join('')}
                </div>

                <div class="qd-phases">
                    <button class="qd-phase-btn phase-learn" onclick="QuranDictation._startLearn()">
                        <div class="qd-pb-icon">📖</div>
                        <div class="qd-pb-label">تعلّمي وتدبّري</div>
                        <div class="qd-pb-desc">اقرئي واستمعي وتدبري كل آية</div>
                    </button>
                    <button class="qd-phase-btn phase-complete" onclick="QuranDictation._startComplete()">
                        <div class="qd-pb-icon">✏️</div>
                        <div class="qd-pb-label">أكملي الفراغات</div>
                        <div class="qd-pb-desc">اختاري الكلمة الصحيحة للآية</div>
                    </button>
                    <button class="qd-phase-btn phase-write" onclick="QuranDictation._startWrite()">
                        <div class="qd-pb-icon">⌨️</div>
                        <div class="qd-pb-label">اكتبي على الشاشة</div>
                        <div class="qd-pb-desc">اكتبي الآيات غيباً بعد الاستماع</div>
                    </button>
                    <button class="qd-phase-btn phase-paper" onclick="QuranDictation._startPaper()">
                        <div class="qd-pb-icon">📷</div>
                        <div class="qd-pb-label">ورقة وقلم</div>
                        <div class="qd-pb-desc">اكتبي على ورقة وصوّريها للتصحيح الذكي</div>
                    </button>
                </div>

                <div class="qd-tip">
                    💡 ابدئي بـ "تعلّمي" لتتقني الحفظ والنطق الصحيح، ثم جرّبي الإملاء على ورقة كما في الاختبار
                </div>
            </div>
        </div>`);
    }

    function _playFromLobby(idx) {
        playAya(idx, null);
    }

    // ═══════════════════════════════════════════════════════════
    //  P H A S E  1 :  L E A R N
    // ═══════════════════════════════════════════════════════════
    function _startLearn() {
        st.phase = 'learn';
        st.ayaIdx = 0;
        showLearnAya();
    }

    function _learnAya(idx) {
        st.phase = 'learn';
        st.ayaIdx = idx;
        showLearnAya();
    }

    function showLearnAya() {
        const surah = getCurrentSurah();
        const ayat  = getCurrentAyat();
        const idx   = st.ayaIdx;
        const a     = ayat[idx];
        st.learnSeen.add(idx);

        render(`
        <div class="qd-learn">
            <div class="qd-nav">
                <button class="qd-back" onclick="QuranDictation._lobby()">← القائمة</button>
                <div class="qd-nav-dots">
                    ${ayat.map((_,i)=>`<span class="qd-dot ${i===idx?'active':''} ${st.learnSeen.has(i)?'seen':''}" onclick="QuranDictation._learnAya(${i})"></span>`).join('')}
                </div>
                <div class="qd-nav-num">الآية ${idx+1} / ${ayat.length}</div>
            </div>

            <div class="qd-aya-card" style="--clr:${a.color};--lgt:${a.light};">
                <div class="qd-ac-num-badge">الآية ${a.num}</div>
                ${idx === 0 ? `<div class="qd-basmala-small">${surah.intro}</div>` : ''}
                <div class="qd-ac-text quran-text">${a.full}</div>
                <div class="qd-ac-words">
                    ${a.words.map(w=>`<span class="qd-word-chip">${w}</span>`).join('')}
                </div>
                <button class="qd-listen-big" id="qd-listen-btn" onclick="QuranDictation._speakAya()" style="background:${a.color};">
                    <span id="qd-listen-btn-icon">🔊</span> استمعي للآية
                </button>
                <div class="qd-audio-reciter">🎙 تلاوة الشيخ مشاري العفاسي</div>
            </div>

            <div class="qd-meaning-card" style="border-color:${a.color}44;">
                <div class="qd-mc-label">💡 المعنى البسيط لميرنا:</div>
                <div class="qd-mc-text">"${a.meaning}"</div>
            </div>

            <div class="qd-word-by-word">
                <div class="qd-wbw-label">📝 انقري على أي كلمة لتسمعي نطقها:</div>
                <div class="qd-wbw-grid">
                    ${a.words.map((w,i)=>`
                    <button class="qd-wbw-cell" onclick="QuranDictation._speakWord('${w}',this)" title="انقري للاستماع">
                        <div class="qd-wbw-ar">${w}</div>
                        <div class="qd-wbw-num">${i+1}</div>
                    </button>`).join('')}
                </div>
            </div>

            <div class="qd-learn-nav">
                ${idx > 0 ? `<button class="qd-nav-btn prev" onclick="QuranDictation._prevAya()">← السابقة</button>` : '<span></span>'}
                ${idx < ayat.length-1
                    ? `<button class="qd-nav-btn next" style="background:${a.color};" onclick="QuranDictation._nextAya()">التالية ←</button>`
                    : `<button class="qd-nav-btn done" onclick="QuranDictation._startComplete()">✅ جاهزة للتمرين!</button>`}
            </div>
        </div>`);

        _scheduleUI(() => _speakAya(), 600);
    }

    function _speakAya()        { playAya(st.ayaIdx, 'qd-listen-btn'); }
    function _speakWriteAya()   { playAya(st.ayaIdx, 'qd-write-listen'); }
    function _speak(idx)        { playAya(idx, null); }
    function _speakWord(w, el)  {
        $$('.qd-wbw-cell').forEach(c => c.classList.remove('active'));
        if (el) el.classList.add('active');
        playWord(w);
        _scheduleUI(() => { if (el) el.classList.remove('active'); }, 1400);
    }
    function _prevAya() {
        if (st.ayaIdx > 0) { st.ayaIdx--; showLearnAya(); }
    }
    function _nextAya() {
        const ayat = getCurrentAyat();
        if (st.ayaIdx < ayat.length-1) { st.ayaIdx++; showLearnAya(); }
    }

    // ═══════════════════════════════════════════════════════════
    //  P H A S E  2 :  F I L L  T H E  G A P
    // ═══════════════════════════════════════════════════════════
    function _startComplete() {
        const ayat = getCurrentAyat();
        st.phase = 'complete';
        st.ayaIdx = 0;
        st.completeAnswers = Array(ayat.length).fill(null);
        showCompleteAya();
    }

    function showCompleteAya() {
        const ayat = getCurrentAyat();
        const idx  = st.ayaIdx;
        const a    = ayat[idx];

        const blankedWords = a.words.map((w, wi) =>
            a.blankIdx.includes(wi)
                ? `<span class="qd-blank" data-wi="${wi}" id="qd-blank-${wi}">_____</span>`
                : `<span class="qd-given">${w}</span>`
        );

        const correctOpts  = a.blankIdx.map(bi => a.words[bi]);
        const allWords     = ayat.flatMap(ay => ay.words);
        const distractors  = allWords.filter(w => !correctOpts.includes(w)).sort(() => Math.random()-0.5).slice(0,2);
        const options      = [...correctOpts, ...distractors].sort(() => Math.random()-0.5);

        render(`
        <div class="qd-complete">
            <div class="qd-nav">
                <button class="qd-back" onclick="QuranDictation._lobby()">← القائمة</button>
                <div class="qd-phase-badge complete-badge">✏️ أكملي الفراغات</div>
                <div class="qd-nav-num">${idx+1} / ${ayat.length}</div>
            </div>
            <div class="qd-progress-bar-wrap"><div class="qd-progress-fill" style="width:${(idx/ayat.length)*100}%;background:${a.color};"></div></div>

            <div class="qd-complete-card" style="--clr:${a.color};--lgt:${a.light};">
                <div class="qd-cc-label">الآية ${a.num}</div>
                <button class="qd-mini-listen" onclick="QuranDictation._speak(${idx})">🔊 استمعي للآية</button>
                <div class="qd-cc-sentence quran-text">${blankedWords.join(' ')}</div>
                <div class="qd-cc-hint">انقري على الكلمة الصحيحة لملء الفراغ المضيء</div>
            </div>

            <div class="qd-word-bank" id="qd-word-bank">
                ${options.map(w=>`<button class="qd-opt-btn" data-word="${w}" onclick="QuranDictation._selectWord('${w}',this)">${w}</button>`).join('')}
            </div>

            <div class="qd-complete-feedback hidden" id="qd-cfeedback"></div>

            <div class="qd-complete-actions">
                <button class="qd-action-btn clear-btn" onclick="QuranDictation._clearBlanks()">🗑️ مسح</button>
                <button class="qd-action-btn check-btn" style="background:${a.color};" onclick="QuranDictation._checkComplete()">✅ تحقق</button>
            </div>
        </div>`);

        st._filledBlanks       = {};
        st._currentBlankTarget = a.blankIdx[0];
        _highlightNextBlank();
    }

    function _highlightNextBlank() {
        const ayat     = getCurrentAyat();
        const a        = ayat[st.ayaIdx];
        const nextBlank= a.blankIdx.find(wi => !st._filledBlanks[wi]);
        st._currentBlankTarget = nextBlank !== undefined ? nextBlank : null;
        $$('.qd-blank').forEach(b => b.classList.remove('qd-blank-active'));
        if (nextBlank !== undefined) {
            const el = document.getElementById(`qd-blank-${nextBlank}`);
            if (el) el.classList.add('qd-blank-active');
        }
    }

    function _selectWord(word, btn) {
        if (st._currentBlankTarget === null) return;
        const wi = st._currentBlankTarget;
        const el = document.getElementById(`qd-blank-${wi}`);
        if (!el) return;
        st._filledBlanks[wi] = word;
        el.textContent = word;
        el.classList.add('filled');
        if (btn) btn.classList.add('used');
        _highlightNextBlank();
    }

    function _clearBlanks() {
        const ayat = getCurrentAyat();
        const a    = ayat[st.ayaIdx];
        st._filledBlanks = {};
        a.blankIdx.forEach(wi => {
            const el = document.getElementById(`qd-blank-${wi}`);
            if (el) { el.textContent = '_____'; el.classList.remove('filled','correct','wrong'); }
        });
        $$('.qd-opt-btn').forEach(b => b.classList.remove('used'));
        st._currentBlankTarget = a.blankIdx[0];
        _highlightNextBlank();
        const fb = document.getElementById('qd-cfeedback');
        if (fb) fb.classList.add('hidden');
    }

    function _checkComplete() {
        const ayat = getCurrentAyat();
        const a    = ayat[st.ayaIdx];
        const fb   = document.getElementById('qd-cfeedback');
        if (!a.blankIdx.every(wi => st._filledBlanks[wi])) {
            if (fb) {
                fb.className = 'qd-complete-feedback warning';
                fb.textContent = '⚠️ أكملي جميع الفراغات أولاً يا ميرنا';
            }
            return;
        }
        let allCorrect = true;
        a.blankIdx.forEach(wi => {
            const el = document.getElementById(`qd-blank-${wi}`);
            const ok = normalizeArabic(st._filledBlanks[wi]) === normalizeArabic(a.words[wi]);
            if (!ok) allCorrect = false;
            if (el) el.classList.add(ok ? 'correct' : 'wrong');
        });
        st.completeAnswers[st.ayaIdx] = allCorrect ? 'correct' : 'wrong';
        if (allCorrect) {
            if (fb) {
                fb.className = 'qd-complete-feedback success';
                fb.textContent = '🌟 ممتاز! إجابة صحيحة تماماً!';
            }
            try { Utils.playSound('correct-sound'); } catch(e){}
            _scheduleUI(() => {
                if (st.phase !== 'complete') return;
                if (st.ayaIdx < ayat.length-1) {
                    st.ayaIdx++;
                    showCompleteAya();
                } else {
                    _startWrite();
                }
            }, 1300);
        } else {
            if (fb) {
                fb.className = 'qd-complete-feedback error';
                fb.textContent = '💪 بعض الكلمات تحتاج لتعديل، حاولي مجدداً!';
            }
            try { Utils.playSound('wrong-sound'); } catch(e){}
            _scheduleUI(_clearBlanks, 1900);
        }
    }

    // ═══════════════════════════════════════════════════════════
    //  P H A S E  3 :  T Y P E  F R O M  M E M O R Y
    // ═══════════════════════════════════════════════════════════
    function _startWrite() {
        const ayat = getCurrentAyat();
        st.phase = 'write';
        st.ayaIdx = 0;
        st.writeAnswers = Array(ayat.length).fill('');
        showWriteAya();
    }

    function showWriteAya() {
        const ayat = getCurrentAyat();
        const idx  = st.ayaIdx;
        const a    = ayat[idx];

        render(`
        <div class="qd-write">
            <div class="qd-nav">
                <button class="qd-back" onclick="QuranDictation._lobby()">← القائمة</button>
                <div class="qd-phase-badge write-badge">⌨️ اكتبي على الشاشة</div>
                <div class="qd-nav-num">${idx+1} / ${ayat.length}</div>
            </div>
            <div class="qd-progress-bar-wrap"><div class="qd-progress-fill" style="width:${(idx/ayat.length)*100}%;background:${a.color};"></div></div>

            <div class="qd-write-card" style="--clr:${a.color};--lgt:${a.light};">
                <div class="qd-wc-num">الآية ${a.num}</div>
                <div class="qd-wc-listen-row">
                    <div class="qd-wc-hint">استمعي بتركيز ثم اكتبي غيباً بدون النظر</div>
                    <button class="qd-listen-btn" id="qd-write-listen" onclick="QuranDictation._speakWriteAya()" style="border-color:${a.color};color:${a.color};">
                        <span id="qd-write-listen-icon">🔊</span> استمعي
                    </button>
                </div>
                <div class="qd-quran-notebook">
                    <div class="qd-notebook-header">✏️ دفتر الإملاء القرآني:</div>
                    <textarea id="qd-write-input" class="qd-quran-textarea" dir="rtl"
                        placeholder="اكتبي الآية الكريمة هنا..." rows="3"
                        autocomplete="off" autocorrect="off" spellcheck="false">${st.writeAnswers[idx]||''}</textarea>
                </div>
                <div class="qd-write-actions">
                    <button class="qd-action-btn clear-btn" onclick="document.getElementById('qd-write-input').value=''">🗑️ مسح</button>
                    <button class="qd-action-btn listen-again-btn" onclick="QuranDictation._speakWriteAya()" style="border:2px solid ${a.color};color:${a.color};">🔊 مرة أخرى</button>
                    <button class="qd-action-btn submit-btn" style="background:${a.color};" onclick="QuranDictation._submitWrite()">
                        ${idx < ayat.length-1 ? 'التالية ←' : '🏆 النتائج'}
                    </button>
                </div>
                <div class="qd-write-tip">💡 اعتمدي على سماعكِ وحفظكِ المبارك!</div>
            </div>
        </div>`);

        _scheduleUI(_speakWriteAya, 500);
    }

    function _submitWrite() {
        const ayat = getCurrentAyat();
        const inp  = document.getElementById('qd-write-input');
        st.writeAnswers[st.ayaIdx] = inp ? inp.value.trim() : '';
        if (st.ayaIdx < ayat.length-1) {
            st.ayaIdx++;
            showWriteAya();
        } else {
            showResults('write');
        }
    }

    // ═══════════════════════════════════════════════════════════
    //  P H A S E  4 :  P A P E R  +  P H O T O
    // ═══════════════════════════════════════════════════════════
    function _startPaper() {
        st.phase       = 'paper';
        st.photoData   = null;
        st.selfCorrect = 0;
        st.parentStars = 0;
        showPaperInstructions();
    }

    function showPaperInstructions() {
        const surah = getCurrentSurah();
        const ayat  = getCurrentAyat();

        render(`
        <div class="qd-paper">
            <div class="qd-nav">
                <button class="qd-back" onclick="QuranDictation._lobby()">← القائمة</button>
                <div class="qd-phase-badge paper-badge">📷 ورقة وقلم</div>
                <div class="qd-nav-num">${surah.shortName}</div>
            </div>

            <!-- Steps -->
            <div class="qd-paper-steps">
                <div class="qd-ps-step"><div class="qd-ps-num">1</div><div class="qd-ps-text">خذي ورقة بيضاء وقلم</div></div>
                <div class="qd-ps-step"><div class="qd-ps-num">2</div><div class="qd-ps-text">اسمعي كل آية واكتبيها بخطك الجميل</div></div>
                <div class="qd-ps-step"><div class="qd-ps-num">3</div><div class="qd-ps-text">صوّري الورقة بكاميرا الهاتف أو التابلت</div></div>
                <div class="qd-ps-step"><div class="qd-ps-num">4</div><div class="qd-ps-text">النظام يصحح كتابتكِ ويعطيكِ النجوم!</div></div>
            </div>

            <!-- Listen to each Aya -->
            <div class="qd-paper-listen-card">
                <div class="qd-plc-title">🔊 استمعي لآيات ${surah.shortName} بالترتيب:</div>
                <div class="qd-plc-tip">يمكنكِ الاستماع لكل آية عدة مرات وتكرارها بهدوء أثناء الكتابة</div>
                ${ayat.map((a,i) => `
                <div class="qd-plc-row" style="border-right-color:${a.color};">
                    <div class="qd-plc-num" style="background:${a.color};">${i+1}</div>
                    <button class="qd-plc-btn" id="qd-plc-${i}" onclick="QuranDictation._playPaperAya(${i})" style="border-color:${a.color};color:${a.color};">
                        <span id="qd-plc-icon-${i}">🔊</span> استمعي للآية ${i+1}
                    </button>
                </div>`).join('')}
            </div>

            <!-- Upload -->
            <div class="qd-upload-zone" id="qd-upload-zone">
                <div class="qd-uz-icon">📷</div>
                <div class="qd-uz-title">ارفعي صورة ورقة كتابتكِ</div>
                <div class="qd-uz-sub">بعد الانتهاء من كتابة السورة على الورقة</div>
                <label class="qd-upload-label" for="qd-photo-input">
                    التقطي صورة أو اختاري ملفاً 📎
                </label>
                <input type="file" id="qd-photo-input" accept="image/*" capture="environment"
                    style="display:none;" onchange="QuranDictation._onPhotoUpload(event)">
                <div class="qd-uz-hint">يعمل بالكاميرا مباشرة أو اختيار صورة ملتقطة مسبقاً</div>
            </div>
        </div>`);
    }

    function _playPaperAya(idx) {
        stopAudio();
        const ayat = getCurrentAyat();
        const urls = getCurrentAudioUrls();

        ayat.forEach((_,i) => {
            const btn = document.getElementById(`qd-plc-${i}`);
            const ico = document.getElementById(`qd-plc-icon-${i}`);
            if (btn) btn.classList.remove('speaking');
            if (ico) ico.textContent = '🔊';
        });
        const btn  = document.getElementById(`qd-plc-${idx}`);
        const ico  = document.getElementById(`qd-plc-icon-${idx}`);
        if (btn) btn.classList.add('speaking');
        if (ico) ico.textContent = '⏸';

        const resetBtn = () => {
            if (btn) btn.classList.remove('speaking');
            if (ico) ico.textContent = '🔊';
        };

        const audio = getAudio();
        audio.src   = urls[idx];
        audio.oncanplay = () => audio.play().catch(() => ttsFallback(ayat[idx].full, resetBtn));
        audio.onerror = () => {
            if (_audioTimer) { clearTimeout(_audioTimer); _audioTimer = null; }
            ttsFallback(ayat[idx].full, resetBtn);
        };
        audio.onended = () => {
            if (_audioTimer) { clearTimeout(_audioTimer); _audioTimer = null; }
            resetBtn();
        };
        audio.load();

        _audioTimer = setTimeout(() => {
            _audioTimer = null;
            if (audio.readyState < 2) {
                audio.oncanplay = null;
                audio.onerror = null;
                ttsFallback(ayat[idx].full, resetBtn);
            }
        }, 3000);
    }

    function _onPhotoUpload(event) {
        const file = event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            st.photoData = e.target.result;
            _showOCRLoading(e.target.result);
        };
        reader.readAsDataURL(file);
    }

    // ── OCR: LOADING SCREEN ───────────────────────────────────────
    function _showOCRLoading(imageData) {
        render(`
        <div class="qd-paper">
            <div class="qd-nav">
                <button class="qd-back" onclick="QuranDictation._startPaper()">← إعادة</button>
                <div class="qd-phase-badge paper-badge">🔍 جاري التصحيح الذكي...</div>
                <div class="qd-nav-num"></div>
            </div>
            <div class="qd-ocr-loading">
                <div class="qd-ocrl-img-wrap">
                    <img src="${imageData}" class="qd-ocrl-img" alt="كتابة ميرنا" />
                    <div class="qd-ocrl-scan-line"></div>
                </div>
                <div class="qd-ocrl-title">🔍 النظام يقرأ خط يدكِ الجميل...</div>
                <div class="qd-ocrl-sub">انتظري ثوانٍ معدودة — يجري التحقق من كل آية وكلمة!</div>
                <div class="qd-ocrl-bar-wrap">
                    <div class="qd-ocrl-bar" id="qd-ocr-bar"></div>
                </div>
                <div class="qd-ocrl-pct" id="qd-ocr-pct">0%</div>
                <div class="qd-ocrl-steps" id="qd-ocr-steps">جاري التهيئة...</div>
            </div>
        </div>`);
        _runOCR(imageData);
    }

    function _runOCR(imageData) {
        const STEP_LABELS = {
            loading_tesseract_core:       'تحميل محرك القراءة العربي...',
            loading_language_traineddata: 'تحميل بيانات الخط واللغة العربية...',
            initializing_tesseract:       'إعداد المحرك...',
            initializing_api:             'تهيئة النظام...',
            recognizing_text:             'قراءة الكلمات ومقارنة الآيات...',
        };
        function doRecognize() {
            Tesseract.recognize(imageData, 'ara', {
                logger: m => {
                    const bar  = document.getElementById('qd-ocr-bar');
                    const pct  = document.getElementById('qd-ocr-pct');
                    const step = document.getElementById('qd-ocr-steps');
                    const p    = Math.round((m.progress || 0) * 100);
                    if (bar)  bar.style.width  = p + '%';
                    if (pct)  pct.textContent  = p + '%';
                    if (step && STEP_LABELS[m.status]) step.textContent = STEP_LABELS[m.status];
                }
            }).then(({ data: { text } }) => {
                _gradeOCRResult(text);
            }).catch(err => {
                console.warn('OCR fallback triggered:', err);
                _showManualCompare();
            });
        }
        if (typeof Tesseract !== 'undefined') {
            doRecognize();
        } else {
            const s = document.createElement('script');
            s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
            s.onload  = doRecognize;
            s.onerror = _showManualCompare;
            document.head.appendChild(s);
        }
    }

    function _gradeOCRResult(ocrText) {
        const ayat     = getCurrentAyat();
        const normOCR  = normalizeArabic(ocrText);
        const ocrWords = normOCR.split(/\s+/).filter(w => w.length > 1);

        const grades = ayat.map(a => {
            const normCorrect  = normalizeArabic(a.simple);
            const correctWords = normCorrect.split(' ').filter(w => w.length > 1);
            let matched = 0;
            correctWords.forEach(cw => {
                if (ocrWords.some(ow => ow === cw)) { matched += 1; return; }
                if (ocrWords.some(ow =>
                    ow.length > 2 && cw.length > 2 &&
                    (ow.includes(cw.slice(0,-1)) || cw.includes(ow.slice(0,-1)))
                )) matched += 0.75;
            });
            return {
                pct: correctWords.length ? Math.min(100, Math.round((matched/correctWords.length)*100)) : 0,
                aya: a,
            };
        });

        const totalPct = Math.round(grades.reduce((s,g) => s+g.pct, 0) / grades.length);
        _showOCRResults(grades, totalPct);
    }

    function _showOCRResults(grades, totalPct) {
        const surah = getCurrentSurah();
        const ayat  = getCurrentAyat();
        const tips  = getCurrentWritingTips();
        const stars = totalPct>=90?3:totalPct>=70?2:totalPct>=50?1:0;
        const days  = daysToSunday();
        const emoji = totalPct>=90?'🏆':totalPct>=70?'🌟':totalPct>=50?'👍':'💪';
        const msg   = totalPct>=90
            ? `ما شاء الله تبارك الله! كتابتكِ لـ ${surah.shortName} ممتازة جداً — أنتِ مستعدة تماماً للاختبار!`
            : totalPct>=70
            ? `أحسنتِ كثيراً يا ميرنا! راجعي الآيات التي لم تكتمل وستصلين للعلامة الكاملة!`
            : totalPct>=50
            ? `جيد جداً! التكرار يقوّي الحفظ والكتابة — استمعي مرة أخرى وحاولي!`
            : `واصلي التدريب يا بطلة — كل محاولة تجعل خطكِ وحفظكِ أقوى وأجمل!`;

        try { if (stars>=2) Utils.triggerConfetti(); } catch(e){}
        try { if (app && app.addReward) app.addReward(stars, totalPct); } catch(e){}

        render(`
        <div class="qd-photo-compare">
            <div class="qd-nav">
                <button class="qd-back" onclick="QuranDictation._startPaper()">← إعادة المحاولة</button>
                <div class="qd-phase-badge paper-badge">✅ نتيجة التصحيح</div>
                <div class="qd-nav-num">${surah.shortName}</div>
            </div>

            <div class="qd-ocr-score-header">
                <div class="qd-ocr-emoji">${emoji}</div>
                <div class="qd-ocr-score">${totalPct}%</div>
                <div class="qd-ocr-stars">${stars>0?'⭐'.repeat(stars):'—'}</div>
                <div class="qd-ocr-msg">${msg}</div>
                <div class="qd-ocr-disclaimer">🤖 قراءة ذكية للخط اليدوي — يمكنكِ دائماً التحقق مع والدتكِ</div>
            </div>

            ${days>0
                ? `<div class="qd-sunday-reminder">📅 اختبار الأحد بعد <strong>${days}</strong> ${days===1?'يوم':'أيام'}!</div>`
                : `<div class="qd-sunday-reminder urgent">⚡ الاختبار اليوم! بالتوفيق يا ميرنا!</div>`}

            <div class="qd-ocr-breakdown">
                <div class="qd-rb-title">📋 تفصيل تصحيح الآيات:</div>
                ${grades.map((g,i) => {
                    const a   = ayat[i];
                    const cls = g.pct>=90?'perfect':g.pct>=60?'good':'weak';
                    return `
                    <div class="qd-rb-row ${cls}">
                        <div class="qd-rb-num">${i+1}</div>
                        <div class="qd-rb-body">
                            <div class="qd-ocr-row-header">
                                <div class="qd-rb-correct quran-text">${a.full}</div>
                                <div class="qd-rb-pct">${g.pct}%</div>
                            </div>
                            <div class="qd-ocr-mini-bar">
                                <div class="qd-ocr-mini-fill" style="width:${g.pct}%;background:${g.pct>=70?'#27ae60':g.pct>=50?'#f1c40f':'#e74c3c'}"></div>
                            </div>
                            ${g.pct<70?`<div class="qd-ocr-tip">💡 استمعي لهذه الآية واكتبيها مرة أخرى لتثبيتها</div>`:''}
                        </div>
                    </div>`;
                }).join('')}
            </div>

            <div class="qd-compare-layout">
                <div class="qd-compare-col photo-col">
                    <div class="qd-col-label">📷 صورة خط يدكِ:</div>
                    <img src="${st.photoData}" class="qd-uploaded-img" alt="كتابة ميرنا" />
                </div>
                <div class="qd-compare-col correct-col">
                    <div class="qd-col-label">✅ النص القرآني الصحيح:</div>
                    <div class="qd-basmala-ref-small">${surah.intro}</div>
                    ${ayat.map((a,i) => `
                    <div class="qd-correct-aya-row" onclick="QuranDictation._speak(${i})" style="border-right-color:${a.color};">
                        <span class="qd-car-num">${i+1}</span>
                        <span class="qd-car-text quran-text">${a.full}</span>
                        <span class="qd-car-play">🔊</span>
                    </div>`).join('')}
                </div>
            </div>

            <div class="qd-writing-tips">
                <div class="qd-wt-title">💡 نصائح ذهبية لإملاء ${surah.shortName}:</div>
                ${tips.map(t => `<div class="qd-wt-tip">${t}</div>`).join('')}
            </div>

            <div class="qd-photo-actions">
                <button class="qd-action-btn clear-btn" onclick="QuranDictation._startPaper()">🔄 صورة جديدة</button>
                <button class="qd-action-btn submit-btn" style="background:#1a6b3c;" onclick="QuranDictation._lobby()">🏠 الرئيسية</button>
            </div>
        </div>`);
    }

    // Fallback: manual self-grade
    function _showManualCompare() {
        const surah = getCurrentSurah();
        const ayat  = getCurrentAyat();

        render(`
        <div class="qd-photo-compare">
            <div class="qd-nav">
                <button class="qd-back" onclick="QuranDictation._startPaper()">← إعادة</button>
                <div class="qd-phase-badge paper-badge">📷 المقارنة الذاتية</div>
                <div class="qd-nav-num">${surah.shortName}</div>
            </div>
            <div class="qd-compare-header">
                <div class="qd-ch-title">قارني كتابتكِ بالآيات الصحيحة</div>
                <div class="qd-ch-sub">انظري بعناية للحروف والهمزات والحركات</div>
            </div>
            <div class="qd-compare-layout">
                <div class="qd-compare-col photo-col">
                    <div class="qd-col-label">📷 صورة ورقتكِ:</div>
                    <img src="${st.photoData}" class="qd-uploaded-img" alt="كتابة ميرنا" />
                </div>
                <div class="qd-compare-col correct-col">
                    <div class="qd-col-label">✅ الآيات الصحيحة:</div>
                    <div class="qd-basmala-ref-small">${surah.intro}</div>
                    ${ayat.map((a,i) => `
                    <div class="qd-correct-aya-row" onclick="QuranDictation._speak(${i})" style="border-right-color:${a.color};">
                        <span class="qd-car-num">${i+1}</span>
                        <span class="qd-car-text quran-text">${a.full}</span>
                        <span class="qd-car-play">🔊</span>
                    </div>`).join('')}
                </div>
            </div>
            <div class="qd-self-grade">
                <div class="qd-sg-title">🎯 كم آية كتبتها ميرنا بشكل صحيح؟</div>
                <div class="qd-sg-hint">قارني بعدل واختاري عدد الآيات المتقنة</div>
                <div class="qd-sg-counter">
                    <button class="qd-sg-btn minus" onclick="QuranDictation._adjustSelf(-1)">−</button>
                    <div class="qd-sg-display"><span id="qd-self-num" class="qd-sg-num">0</span><span class="qd-sg-of">من ${ayat.length}</span></div>
                    <button class="qd-sg-btn plus" onclick="QuranDictation._adjustSelf(1)">+</button>
                </div>
            </div>
            <div class="qd-encourage" id="qd-encourage"></div>
            <div class="qd-photo-actions">
                <button class="qd-action-btn clear-btn" onclick="QuranDictation._startPaper()">🔄 صورة جديدة</button>
                <button class="qd-action-btn submit-btn" style="background:#1a6b3c;" onclick="QuranDictation._submitPhoto()">✅ حفظ النتيجة</button>
            </div>
        </div>`);
        st.selfCorrect = 0;
        st.parentStars = 0;
        _updateEncourage();
    }

    function _adjustSelf(delta) {
        const ayat = getCurrentAyat();
        st.selfCorrect = Math.max(0, Math.min(ayat.length, st.selfCorrect + delta));
        const el = document.getElementById('qd-self-num');
        if (el) el.textContent = st.selfCorrect;
        _updateEncourage();
    }

    function _parentStar(n) {
        st.parentStars = n;
        for (let i = 1; i <= 3; i++) {
            const btn = document.getElementById(`qd-pv-star-${i}`);
            if (btn) btn.classList.toggle('active', i <= n);
        }
        _updateEncourage();
    }

    function _updateEncourage() {
        const el   = document.getElementById('qd-encourage');
        if (!el) return;
        const n    = st.selfCorrect;
        const ayat = getCurrentAyat();
        const total= ayat.length;
        const surah= getCurrentSurah();

        let msg = { text: '', cls: '' };
        if (n === total) {
            msg = { text: `🏆 ما شاء الله تبارك الله! جميع آيات ${surah.shortName} صحيحة ومتقنة! أنتِ بطلة متميزة!`, cls: 'perfect' };
        } else if (n >= total - 1) {
            msg = { text: `🌟 ممتاز جداً! آية واحدة فقط تحتاج مراجعة — مستواكِ رائع جداً!`, cls: 'great' };
        } else if (n >= Math.ceil(total * 0.6)) {
            msg = { text: `👍 جيد جداً! أغلب الآيات صحيحة — تدربي على الباقي لتصلي للدرجة النهائية!`, cls: 'good' };
        } else if (n >= 2) {
            msg = { text: `💪 بداية طيبة! التكرار والاستماع مفتاح الحفظ والإتقان — حاولي مرة أخرى!`, cls: 'ok' };
        } else {
            msg = { text: `📚 استمعي للشيخ مشاري واكتبي الآيات بهدوء وستتحسنين سريعاً يا ميرنا!`, cls: 'keep-going' };
        }
        el.className = `qd-encourage ${msg.cls}`;
        el.textContent = msg.text;
    }

    function _submitPhoto() {
        const ayat       = getCurrentAyat();
        const selfScore  = Math.round((st.selfCorrect / ayat.length) * 100);
        const finalScore = st.parentStars > 0 ? Math.round((st.parentStars / 3) * 100) : selfScore;
        const stars      = st.parentStars > 0 ? st.parentStars : (finalScore >= 90 ? 3 : finalScore >= 70 ? 2 : 1);
        try { if (stars >= 2) Utils.triggerConfetti(); } catch(e){}
        try { if (app && app.addReward) app.addReward(stars, finalScore); } catch(e){}
        showPhotoResult(finalScore, stars);
    }

    function showPhotoResult(score, stars) {
        const surah = getCurrentSurah();
        const ayat  = getCurrentAyat();
        const tips  = getCurrentWritingTips();
        const emoji = stars === 3 ? '🏆' : stars === 2 ? '🌟' : '👍';
        const days  = daysToSunday();
        const msg   = score >= 90
            ? `ما شاء الله! إملاؤكِ القرآني لـ ${surah.shortName} رائع — أنتِ جاهزة ومتمكنة!`
            : score >= 70
            ? `أحسنتِ كثيراً يا ميرنا! راجعي الآيات البسيطة مرة أخرى!`
            : `واصلي التدريب — الاستماع وتكرار الكتابة يصنعان الإتقان!`;

        render(`
        <div class="qd-results">
            <div class="qd-results-header">
                <div class="qd-results-emoji">${emoji}</div>
                <div class="qd-results-title">نتيجة إملاء الورقة — ${surah.shortName}</div>
                <div class="qd-results-score">${score}%</div>
                <div class="qd-results-stars">${'⭐'.repeat(stars)}</div>
                <div class="qd-results-msg">${msg}</div>
            </div>

            ${days > 0
                ? `<div class="qd-sunday-reminder">📅 اختبار الأحد بعد <strong>${days}</strong> ${days===1?'يوم':'أيام'} — استمري بالتميز!</div>`
                : `<div class="qd-sunday-reminder urgent">⚡ الاختبار اليوم! بالتوفيق يا ميرنا!</div>`}

            <div class="qd-photo-result-layout">
                <div class="qd-prl-img-wrap">
                    <div class="qd-prl-label">صورة خط يدكِ:</div>
                    <img src="${st.photoData}" class="qd-prl-img" alt="كتابة ميرنا"/>
                </div>
            </div>

            <div class="qd-ref-card">
                <div class="qd-ref-title">📖 الآيات الصحيحة — ${surah.shortName}</div>
                <div class="qd-basmala-ref">${surah.intro}</div>
                ${ayat.map((a,i) => `
                <div class="qd-ref-row" onclick="QuranDictation._speak(${i})" style="cursor:pointer;">
                    <span class="qd-ref-num">${a.num}</span>
                    <span class="qd-ref-text quran-text">${a.full}</span>
                    <span class="qd-ref-play">🔊</span>
                </div>`).join('')}
            </div>

            <div class="qd-writing-tips">
                <div class="qd-wt-title">💡 نصائح للإملاء القرآني:</div>
                ${tips.map(t => `<div class="qd-wt-tip">${t}</div>`).join('')}
            </div>

            <div class="qd-results-actions">
                <button class="qd-ra-btn retry" onclick="QuranDictation._startPaper()">🔄 حاولي مجدداً</button>
                <button class="qd-ra-btn practice" onclick="QuranDictation._startLearn()">📖 راجعي الآيات</button>
                <button class="qd-ra-btn home" onclick="QuranDictation._lobby()">🏠 الرئيسية</button>
            </div>
        </div>`);
    }

    // ═══════════════════════════════════════════════════════════
    //  T Y P E  R E S U L T S
    // ═══════════════════════════════════════════════════════════
    function showResults() {
        st.phase = 'results';
        stopAudio();

        const surah  = getCurrentSurah();
        const ayat   = getCurrentAyat();
        const grades = ayat.map((a,i) => {
            const written = st.writeAnswers[i] || '';
            const normW   = normalizeArabic(written);
            const normC   = normalizeArabic(a.simple);
            const cWords  = normC.split(' ');
            const wWords  = normW.split(' ');
            let matches   = 0;
            cWords.forEach(cw => { if (wWords.includes(cw)) matches++; });
            const pct = cWords.length ? Math.round((matches/cWords.length)*100) : 0;
            return { pct, written, correct: a.full };
        });

        const totalPct = Math.round(grades.reduce((s,g)=>s+g.pct,0)/grades.length);
        const stars    = totalPct>=90?3:totalPct>=70?2:totalPct>=50?1:0;
        const days     = daysToSunday();
        const emoji    = totalPct>=90?'🏆':totalPct>=70?'🌟':'💪';
        const msg      = totalPct>=90
            ? `ما شاء الله تبارك الله! كتابتكِ لـ ${surah.shortName} كاملة ورائعة — ستنالين الدرجة الكاملة بإذن الله!`
            : totalPct>=70
            ? `أحسنتِ كثيراً! راجعي الآيات البسيطة مرة أخرى وستصلين للكمال!`
            : `لا بأس يا ميرنا، التكرار هو مفتاح الحفظ — استمعي واكتبي مجدداً!`;

        try { if (stars>0) Utils.triggerConfetti(); } catch(e){}
        try { if (app && app.addReward) app.addReward(stars, totalPct); } catch(e){}

        render(`
        <div class="qd-results">
            <div class="qd-results-header">
                <div class="qd-results-emoji">${emoji}</div>
                <div class="qd-results-title">نتيجة إملاء ${surah.shortName}</div>
                <div class="qd-results-score">${totalPct}%</div>
                <div class="qd-results-stars">${stars>0?'⭐'.repeat(stars):'—'}</div>
                <div class="qd-results-msg">${msg}</div>
            </div>
            ${days>0
                ? `<div class="qd-sunday-reminder">📅 اختبار الأحد بعد <strong>${days}</strong> ${days===1?'يوم':'أيام'} — واصلي!</div>`
                : `<div class="qd-sunday-reminder urgent">⚡ الاختبار اليوم! بالتوفيق يا ميرنا!</div>`}
            <div class="qd-results-breakdown">
                <div class="qd-rb-title">📋 تفصيل آية بآية:</div>
                ${grades.map((g,i)=>{
                    const a=ayat[i];
                    const cls=g.pct>=90?'perfect':g.pct>=60?'good':'weak';
                    return `<div class="qd-rb-row ${cls}">
                        <div class="qd-rb-num">${i+1}</div>
                        <div class="qd-rb-body">
                            <div class="qd-rb-pct">${g.pct}%</div>
                            <div class="qd-rb-correct quran-text">${a.full}</div>
                            <div class="qd-rb-written">${g.written||'<em>لم تُكتب</em>'}</div>
                        </div>
                    </div>`;
                }).join('')}
            </div>
            <div class="qd-ref-card">
                <div class="qd-ref-title">📖 الآيات الصحيحة — للمراجعة</div>
                <div class="qd-basmala-ref">${surah.intro}</div>
                ${ayat.map((a,i)=>`
                <div class="qd-ref-row" onclick="QuranDictation._speak(${i})">
                    <span class="qd-ref-num">${a.num}</span>
                    <span class="qd-ref-text quran-text">${a.full}</span>
                    <span class="qd-ref-play">🔊</span>
                </div>`).join('')}
            </div>
            <div class="qd-results-actions">
                <button class="qd-ra-btn retry" onclick="QuranDictation._startWrite()">🔄 حاولي مجدداً</button>
                <button class="qd-ra-btn practice" onclick="QuranDictation._startLearn()">📖 راجعي الآيات</button>
                <button class="qd-ra-btn home" onclick="QuranDictation._lobby()">🏠 الرئيسية</button>
            </div>
        </div>`);
    }

    // ── PUBLIC API ───────────────────────────────────────────────
    function _lobby() { showLobby(); }

    return {
        init,
        cleanup,
        switchSurah,
        _lobby,
        _startLearn, _learnAya, _speakAya, _speakWord, _speak, _prevAya, _nextAya, _playFromLobby,
        _startComplete, _selectWord, _clearBlanks, _checkComplete,
        _startWrite, _speakWriteAya, _submitWrite,
        _startPaper, _playPaperAya, _onPhotoUpload, _adjustSelf, _parentStar, _submitPhoto,
    };

})();
