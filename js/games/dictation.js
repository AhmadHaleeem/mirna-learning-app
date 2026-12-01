// ============================================================
// رحلة الإملاء العربية — progressive Arabic dictation for Mirna
// 5 focused levels · Screen and paper modes · Accurate Arabic feedback
// ============================================================

const SmartDictation = (() => {

    // ── LEVEL DATA ──────────────────────────────────────────────
    const PASS_SCORE = 70;
    const STORAGE_KEY = 'arabicDictationProgress';
    const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
    const LEVELS = [
        {
            id: 1,
            title: 'بداية النجوم',
            subtitle: 'كلمات واضحة وجمل قصيرة',
            focus: 'المسافات وترتيب الكلمات',
            mission: 'استمعي للكلمات بهدوء، ثم اكتبي جملة كاملة.',
            icon: '⭐',
            color: '#00b894',
            bg: 'linear-gradient(135deg,#d4f8e8,#b8f0d8)',
            hasRecordedAudio: true,
            texts: {
                short: ['استيقظت ميرنا مبكرا، ورتبت سريرها قبل الذهاب إلى المدرسة.'],
                medium: [
                    'استيقظت ميرنا مبكرا، ورتبت سريرها بهدوء.',
                    'تناولت فطورها، ثم حملت حقيبتها الجديدة.',
                    'خرجت سعيدة لتبدأ يوما جميلا جدا في المدرسة.',
                ],
                long: [
                    'استيقظت ميرنا مبكرا عندما أشرقت الشمس في غرفتها.',
                    'رتبت سريرها، وغسلت وجهها، ثم تناولت فطورها الصحي.',
                    'وضعت كتبها ودفاترها بعناية داخل الحقيبة الجديدة.',
                    'قبلت أمها، وخرجت مع أبيها متجهة إلى المدرسة.',
                    'كانت سعيدة؛ لأنها ستتعلم أشياء مفيدة مع صديقاتها.',
                    'وصلت في موعدها، وبدأت يومها بابتسامة ونشاط.',
                ],
            },
            spokenTexts: {
                short: ['اِسْتَيْقَظَتْ مِيرْنَا مُبَكِّرًا، وَرَتَّبَتْ سَرِيرَهَا قَبْلَ الذَّهَابِ إِلَى الْمَدْرَسَةِ.'],
                medium: [
                    'اِسْتَيْقَظَتْ مِيرْنَا مُبَكِّرًا، وَرَتَّبَتْ سَرِيرَهَا بِهُدُوءٍ.',
                    'تَنَاوَلَتْ فَطُورَهَا، ثُمَّ حَمَلَتْ حَقِيبَتَهَا الْجَدِيدَةَ.',
                    'خَرَجَتْ سَعِيدَةً لِتَبْدَأَ يَوْمًا جَمِيلًا جِدًّا فِي الْمَدْرَسَةِ.',
                ],
                long: [
                    'اِسْتَيْقَظَتْ مِيرْنَا مُبَكِّرًا عِنْدَمَا أَشْرَقَتِ الشَّمْسُ فِي غُرْفَتِهَا.',
                    'رَتَّبَتْ سَرِيرَهَا، وَغَسَلَتْ وَجْهَهَا، ثُمَّ تَنَاوَلَتْ فَطُورَهَا الصِّحِّيَّ.',
                    'وَضَعَتْ كُتُبَهَا وَدَفَاتِرَهَا بِعِنَايَةٍ دَاخِلَ الْحَقِيبَةِ الْجَدِيدَةِ.',
                    'قَبَّلَتْ أُمَّهَا، وَخَرَجَتْ مَعَ أَبِيهَا مُتَّجِهَةً إِلَى الْمَدْرَسَةِ.',
                    'كَانَتْ سَعِيدَةً؛ لِأَنَّهَا سَتَتَعَلَّمُ أَشْيَاءَ مُفِيدَةً مَعَ صَدِيقَاتِهَا.',
                    'وَصَلَتْ فِي مَوْعِدِهَا، وَبَدَأَتْ يَوْمَهَا بِابْتِسَامَةٍ وَنَشَاطٍ.',
                ],
            },
        },
        {
            id: 2,
            title: 'حديقة التاء',
            subtitle: 'التاء المربوطة والتاء المفتوحة',
            focus: 'التمييز بين ة و ت',
            mission: 'ركزي على نهاية كل كلمة: هل تسمعين تاء مربوطة أم مفتوحة؟',
            icon: '⭐⭐',
            color: '#0984e3',
            bg: 'linear-gradient(135deg,#dfe6ff,#b8ccff)',
            texts: {
                short: ['زرعت فاطمة وردة جميلة، ثم سقتها بالماء كل صباح.'],
                medium: [
                    'ذهبت ميرنا إلى حديقة المدرسة في فترة الراحة.',
                    'شاهدت فراشة ملونة فوق وردة جميلة.',
                    'كتبت ملاحظة قصيرة، ثم عادت إلى المعلمة.',
                ],
                long: [
                    'خرجت الطالبة فاطمة إلى حديقة المدرسة بعد الحصة.',
                    'حملت سلة صغيرة، وبدأت تجمع الأوراق المتساقطة.',
                    'ساعدتها صديقتها ميرنا، فصارت الحديقة نظيفة وجميلة.',
                    'شكرت المعلمة الطالبتين على هذه المبادرة الرائعة.',
                    'عادت الفتاتان إلى قاعة الدراسة بسعادة وفخر.',
                    'واتفقتا معا على العناية بالحديقة الجميلة في كل أسبوع.',
                ],
            }
        },
        {
            id: 3,
            title: 'جزيرة الهمزات',
            subtitle: 'همزات في أول الكلمة ووسطها',
            focus: 'أ، إ، آ، ؤ، ئ',
            mission: 'انتبهي إلى شكل الهمزة ومكانها داخل الكلمة.',
            icon: '⭐⭐⭐',
            color: '#6c5ce7',
            bg: 'linear-gradient(135deg,#e8e0ff,#d0c0ff)',
            texts: {
                short: ['قرأ أحمد أسئلة القصة، ثم أجاب عنها بإتقان.'],
                medium: [
                    'أخذت إكرام كتابا عن عجائب الفضاء.',
                    'قرأت عن كوكب مضيء، وعن أقمار بعيدة.',
                    'سألت أباها: أين يبدأ هذا الكون الواسع؟',
                ],
                long: [
                    'أعلنت المعلمة أن الفصل سيقيم معرضا للقراءة.',
                    'اختارت إكرام قصة عن البيئة، وقرأ أحمد كتابا عن الفضاء.',
                    'سأل كل تلميذ أسئلة مهمة، ثم بدأ إعداد لوحته.',
                    'في يوم المعرض، أقبل الأهل وشاهدوا الأعمال بإعجاب.',
                    'شعرت ميرنا بالفخر؛ لأن أصدقاءها أدوا مهمتهم بإتقان.',
                    'وأدرك الجميع أن القراءة تفتح أبواب المعرفة.',
                ],
            }
        },
        {
            id: 4,
            title: 'مدينة الترقيم',
            subtitle: 'الفاصلة والنقطة وعلامة السؤال',
            focus: '، . ؟',
            mission: 'استمعي إلى الوقفات، وضعي علامة الترقيم المناسبة.',
            icon: '⭐⭐⭐⭐',
            color: '#e17055',
            bg: 'linear-gradient(135deg,#ffe8d6,#ffcba0)',
            texts: {
                short: ['قالت أمي: يا ميرنا، حافظي على الماء؛ فهو نعمة عظيمة.'],
                medium: [
                    'سألت المعلمة: من تحب القراءة؟',
                    'رفعت ميرنا يدها، وقالت: أنا أقرأ كل مساء.',
                    'ابتسمت المعلمة، ثم قالت: القراءة غذاء العقل.',
                ],
                long: [
                    'دخلت المعلمة الفصل، وقالت: صباح الخير يا صغيراتي.',
                    'سألت: هل تعرفن لماذا نحافظ على الماء؟',
                    'أجابت ميرنا: الماء سر الحياة، ولا يستطيع الإنسان العيش من دونه.',
                    'ابتسمت المعلمة، وقالت: إجابة رائعة!',
                    'ثم كتبت على اللوحة: لا تسرفوا في الماء؛ فهو نعمة ثمينة.',
                    'ووعدت الطالبات أن يستخدمن الماء بحكمة دائما.',
                ],
            }
        },
        {
            id: 5,
            title: 'قصر الكاتبة',
            subtitle: 'تحدي الجمل الطويلة',
            focus: 'كل المهارات السابقة',
            mission: 'استخدمي ما تعلمتِه واكتبي كاتبة محترفة.',
            icon: '🏆',
            color: '#e84393',
            bg: 'linear-gradient(135deg,#ffe4f0,#ffb8d8)',
            texts: {
                short: ['قالت ميرنا: بالمثابرة والقراءة، أستطيع أن أصبح كاتبة مبدعة!'],
                medium: [
                    'كانت ميرنا تحب القراءة والكتابة كثيرا.',
                    'في كل مساء، تفتح كتابها وتكتشف عالما جديدا.',
                    'قالت: سأتدرب يوميا، وسأتعلم من أخطائي حتى أحقق حلمي!',
                ],
                long: [
                    'كانت ميرنا تحلم بأن تصبح كاتبة تملأ قلوب الأطفال بالفرح.',
                    'لذلك خصصت دفترا صغيرا تسجل فيه أفكارها كل مساء.',
                    'كانت تقرأ القصص، وتلاحظ الكلمات الجميلة، ثم تكتب حكاية جديدة.',
                    'وعندما تخطئ، تراجع كتابتها بهدوء وتصححها بقلم ملون.',
                    'قالت لها أمها: الموهبة بذرة، والمثابرة ماء يساعدها على النمو.',
                    'ابتسمت ميرنا، وقالت: سأواصل التعلم حتى يصبح حلمي حقيقة!',
                ],
            }
        },
    ];

    // ── STATE ────────────────────────────────────────────────────
    let st = {
        container: null,
        currentLevel: null,
        currentSentenceIdx: 0,
        mode: 'lobby',
        inputMode: null,       // 'type' | 'photo'
        answers: [],           // written answers per sentence
        photoUrl: null,
        score: 0,
        bestScores: {},
        utterance: null,
        photoChecks: [],
        parentStars: 0,
        textProfile: 'short',
        listenCounts: {},
        hintsUsed: 0,
        lastMistakes: [],
    };

    function getTextProfile() {
        const profile = typeof LearningEngine !== 'undefined' ? LearningEngine.getProfile() : { key: 'short', label: 'نص قصير', icon: '🌱' };
        return profile;
    }

    function getSentences(level = st.currentLevel) {
        if (!level) return [];
        return level.texts?.[st.textProfile] || level.texts?.short || [];
    }

    function getSpokenSentences(level = st.currentLevel) {
        if (!level) return [];
        return level.spokenTexts?.[st.textProfile] || getSentences(level);
    }

    function getRecordedSources(level = st.currentLevel) {
        if (!level?.hasRecordedAudio) return [];
        return getSpokenSentences(level).map((_, index) => `audio/dictation/level${level.id}-${st.textProfile}-${index + 1}.mp3`);
    }

    function voiceLabel(level = st.currentLevel) {
        return level?.hasRecordedAudio ? '🎙️ تسجيل عربي طبيعي عالي الجودة' : '☁️ صوت عربي طبيعي';
    }

    function getWordCount(level) {
        return getSentences(level).reduce((total, sentence) => total + normalizeArabic(sentence).split(' ').filter(Boolean).length, 0);
    }

    function scoreKey(levelId, profileKey = st.textProfile) {
        return `${levelId}:${profileKey}`;
    }

    function getBestScore(levelId, profileKey = st.textProfile) {
        return st.bestScores[scoreKey(levelId, profileKey)] || st.bestScores[levelId] || null;
    }

    // Tashkeel is optional, but spelling distinctions (أ/ا، ة/ه، ى/ي) remain meaningful.
    function normalizeArabic(text, keepPunctuation = false) {
        const normalized = String(text || '').normalize('NFKC')
            .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
            .replace(/[ـ\u200B-\u200D\u2060\uFEFF]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
        return keepPunctuation
            ? normalized.replace(/ +([،؛؟.!:])/g, '$1').replace(/([،؛؟.!:]) +/g, '$1')
            : normalized.replace(/[،؛,.؟?!:]/g, '').replace(/\s+/g, ' ').trim();
    }

    function editDistance(a, b) {
        const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
        for (let i = 1; i <= a.length; i++) {
            let diagonal = prev[0];
            prev[0] = i;
            for (let j = 1; j <= b.length; j++) {
                const old = prev[j];
                prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
                diagonal = old;
            }
        }
        return prev[b.length];
    }

    function alignWords(writtenWords, correctWords) {
        const rows = correctWords.length + 1;
        const cols = writtenWords.length + 1;
        const dp = Array.from({ length: rows }, () => new Array(cols).fill(0));
        for (let i = 0; i < rows; i++) dp[i][0] = i;
        for (let j = 0; j < cols; j++) dp[0][j] = j;
        for (let i = 1; i < rows; i++) {
            for (let j = 1; j < cols; j++) {
                const maxLength = Math.max(correctWords[i - 1].length, writtenWords[j - 1].length, 1);
                const substitution = editDistance(correctWords[i - 1], writtenWords[j - 1]) / maxLength;
                dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + substitution);
            }
        }
        const results = [];
        let i = correctWords.length;
        let j = writtenWords.length;
        while (i > 0 || j > 0) {
            if (i > 0 && j > 0) {
                const maxLength = Math.max(correctWords[i - 1].length, writtenWords[j - 1].length, 1);
                const substitution = editDistance(correctWords[i - 1], writtenWords[j - 1]) / maxLength;
                if (Math.abs(dp[i][j] - (dp[i - 1][j - 1] + substitution)) < 0.0001) {
                    results.unshift({ correct: correctWords[i - 1], written: writtenWords[j - 1], ok: substitution === 0, close: substitution > 0 && substitution <= 0.34 });
                    i--; j--; continue;
                }
            }
            if (j > 0 && (i === 0 || Math.abs(dp[i][j] - (dp[i][j - 1] + 1)) < 0.0001)) {
                results.unshift({ correct: '—', written: writtenWords[j - 1], ok: false, extra: true });
                j--;
            } else {
                results.unshift({ correct: correctWords[i - 1], written: '—', ok: false, missing: true });
                i--;
            }
        }
        return results;
    }

    function punctuationScore(written, correct) {
        const marks = text => normalizeArabic(text, true).match(/[،؛؟.!:]/g) || [];
        const expected = marks(correct).join('');
        const actual = marks(written).join('');
        if (!expected) return 100;
        return Math.round((1 - Math.min(editDistance(actual, expected), expected.length) / expected.length) * 100);
    }

    function gradeAnswer(written, correct, requirePunctuation) {
        const normWritten = normalizeArabic(written);
        const normCorrect = normalizeArabic(correct);
        if (!normWritten) return { score: 0, spellingScore: 0, punctuationScore: 0, wordResults: [], detail: 'لم تكتبي شيئا' };
        const writtenWords = normWritten.split(' ').filter(Boolean);
        const correctWords = normCorrect.split(' ').filter(Boolean);
        const compactWritten = writtenWords.join(' ');
        const compactCorrect = correctWords.join(' ');
        const maxLength = Math.max(compactWritten.length, compactCorrect.length, 1);
        const spellingScore = Math.max(0, Math.round((1 - editDistance(compactWritten, compactCorrect) / maxLength) * 100));
        const marksScore = punctuationScore(written, correct);
        const score = requirePunctuation ? Math.round(spellingScore * 0.85 + marksScore * 0.15) : spellingScore;
        return { score, spellingScore, punctuationScore: marksScore, wordResults: alignWords(writtenWords, correctWords), detail: '' };
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]);
    }

    function calculateStars(score) {
        if (score >= 90) return 3;
        if (score >= 70) return 2;
        if (score >= 50) return 1;
        return 0;
    }

    function resultEmoji(stars) {
        if (stars === 3) return '🏆';
        if (stars === 2) return '🌟';
        if (stars === 1) return '👍';
        return '💪';
    }

    function scoreClass(score) {
        if (score >= 90) return 'perfect';
        if (score >= 60) return 'good';
        return 'needs-work';
    }

    function reportPassingResult(score) {
        if (score >= PASS_SCORE && typeof app !== 'undefined' && app.completeDailyChallengeFor) {
            app.completeDailyChallengeFor('dictation');
        }
    }

    function loadProgress() {
        try {
            const saved = Utils.storage.get(STORAGE_KEY, null);
            if (saved && typeof saved === 'object') return saved;
            const legacy = JSON.parse(localStorage.getItem('dictation_scores') || '{}');
            return legacy && typeof legacy === 'object' ? legacy : {};
        } catch (error) {
            console.warn('تعذر تحميل تقدم الإملاء', error);
            return {};
        }
    }

    function saveProgress() {
        try { Utils.storage.set(STORAGE_KEY, st.bestScores); }
        catch (error) { console.warn('تعذر حفظ تقدم الإملاء', error); }
    }

    function isLevelUnlocked(levelId) {
        if (levelId === 1) return true;
        const previousId = levelId - 1;
        return ['short', 'medium', 'long'].some(profile => {
            const previous = getBestScore(previousId, profile);
            return previous && Number(previous.score) >= PASS_SCORE;
        });
    }

    function cancelSpeech() {
        st.utterance = null;
        if (typeof ArabicVoice !== 'undefined') ArabicVoice.cancel();
        else if ('speechSynthesis' in window && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel();
        document.querySelectorAll('.sd-listen-btn.speaking,.sd-ds-play.playing').forEach(el => el.classList.remove('speaking', 'playing'));
    }

    function releasePhoto() {
        if (st.photoUrl) URL.revokeObjectURL(st.photoUrl);
        st.photoUrl = null;
    }

    // ── INIT ─────────────────────────────────────────────────────
    function init(container) {
        st.container = container;
        st.bestScores = loadProgress();
        st.textProfile = getTextProfile().key;
        showLobby();
    }

    function cleanup() {
        cancelSpeech();
        releasePhoto();
        const extraPanels = document.getElementById('dictation-extra-panels');
        if (extraPanels) extraPanels.style.display = 'none';
    }

    // ── LOBBY ─────────────────────────────────────────────────────
    function showLobby() {
        st.mode = 'lobby';
        st.textProfile = getTextProfile().key;
        cancelSpeech();
        releasePhoto();
        const extraPanels = document.getElementById('dictation-extra-panels');
        if (extraPanels) {
            extraPanels.style.display = 'block';
            if (typeof LearningEngine !== 'undefined') {
                LearningEngine.renderProfileSelector();
                LearningEngine.renderCoach();
            }
        }
        const c = st.container;
        c.innerHTML = '';

        const div = document.createElement('div');
        div.className = 'sd-lobby';
        div.innerHTML = `
            <div class="sd-lobby-header">
                <div class="sd-lobby-icon" aria-hidden="true">🏰</div>
                <div class="sd-lobby-title">رحلة الإملاء العربية</div>
                <div class="sd-lobby-sub">رحلة من خمس محطات لتصبحي كاتبة مبدعة يا ميرنا</div>
                <div class="sd-journey-goal">🎯 اجتازي كل محطة بنتيجة ${PASS_SCORE}% لفتح المحطة التالية</div>
            </div>
            <div class="sd-levels-grid">
                ${LEVELS.map(lv => {
                    const best = getBestScore(lv.id);
                    const stars = best ? best.stars : 0;
                    const unlocked = isLevelUnlocked(lv.id);
                    let statusMarkup = '';
                    if (!unlocked) statusMarkup = '<div class="sd-lock" aria-hidden="true">🔒</div>';
                    else if (stars > 0) statusMarkup = `<div class="sd-lv-stars" aria-label="${stars} نجوم">${'⭐'.repeat(stars)}</div>`;
                    return `
                    <button class="sd-level-card ${unlocked ? '' : 'locked'}" ${unlocked ? `onclick="SmartDictation._pickLevel(${lv.id})"` : 'disabled'}
                        aria-label="${unlocked ? `${lv.title}: ${lv.subtitle}` : `${lv.title} مغلق` }"
                        style="border-color:${lv.color}22;background:${lv.bg};">
                        <div class="sd-lv-top">
                            <div class="sd-lv-icon">${lv.icon}</div>
                            ${statusMarkup}
                        </div>
                        <div class="sd-lv-title" style="color:${lv.color};">${lv.title}</div>
                        <div class="sd-lv-sub">${lv.subtitle}</div>
                        <div class="sd-lv-count">${getSentences(lv).length} مقاطع · ${getWordCount(lv)} كلمة</div>
                        <div class="sd-lv-focus">🎓 ${lv.focus}</div>
                        ${best ? `<div class="sd-lv-best" style="color:${lv.color};">أفضل نتيجة: <bdi>${best.score}%</bdi></div>` : ''}
                        ${!unlocked ? `<div class="sd-lv-locked-text">أكملي المحطة السابقة أولا</div>` : ''}
                    </button>`;
                }).join('')}
            </div>
        `;
        c.appendChild(div);
    }

    // ── LEVEL → MODE SELECT ───────────────────────────────────────
    function _pickLevel(levelId) {
        if (!isLevelUnlocked(levelId)) {
            Utils.showToast('🔒 احصلي على 70% في المحطة السابقة أولا', 'achievement');
            return;
        }
        st.currentLevel = LEVELS.find(l => l.id === levelId);
        if (!st.currentLevel) return;
        showModeSelect();
    }

    function showModeSelect() {
        cancelSpeech();
        const extraPanels = document.getElementById('dictation-extra-panels');
        if (extraPanels) extraPanels.style.display = 'none';
        const lv = st.currentLevel;
        const sentences = getSentences(lv);
        const c = st.container;
        c.innerHTML = '';

        const div = document.createElement('div');
        div.className = 'sd-mode-select';
        div.style.background = lv.bg;
        div.innerHTML = `
            <button class="sd-back-link" onclick="SmartDictation._showLobby()" aria-label="العودة إلى رحلة الإملاء">→ العودة</button>
            <div class="sd-ms-level-badge" style="color:${lv.color};">${lv.icon} ${lv.title}</div>
            <div class="sd-text-profile-chip">${getTextProfile().icon} ${getTextProfile().label} · ${getWordCount(lv)} كلمة</div>
            <div class="sd-voice-quality-badge">${voiceLabel(lv)}</div>
            <div class="sd-ms-title">مهمتك في هذه المحطة</div>
            <div class="sd-mission-card">
                <strong>🎯 ${lv.focus}</strong>
                <span>${lv.mission}</span>
            </div>
            <div class="sd-ms-title">اختاري طريقة التدريب</div>

            <div class="sd-mode-cards">
                <button class="sd-mode-card type-mode" onclick="SmartDictation._startType()">
                    <div class="sd-mc-icon">⌨️</div>
                    <div class="sd-mc-name">اكتبي على الشاشة</div>
                    <div class="sd-mc-desc">استمعي للنص كاملاً، ثم اكتبيه مقطعاً مقطعاً مع تصحيح دقيق</div>
                    <div class="sd-mc-badge">تصحيح فوري</div>
                </button>
                <button class="sd-mode-card paper-mode" onclick="SmartDictation._startPhoto()">
                    <div class="sd-mc-icon">📷</div>
                    <div class="sd-mc-name">اكتبي على ورقة</div>
                    <div class="sd-mc-desc">استمعي للنص، اكتبيه بخطك، ثم راجعي كل مقطع مع أحد والديك</div>
                    <div class="sd-mc-badge">كالإملاء الحقيقي</div>
                </button>
            </div>

            <div class="sd-ms-preview sd-surprise-preview">
                <div class="sd-ms-preview-label">🎁 النص مفاجأة — لا تظهر الإجابة قبل المحاولة</div>
                <div class="sd-ms-preview-copy">ستسمعين النص كاملاً أولا، ثم ${sentences.length} ${sentences.length === 1 ? 'مقطع' : 'مقاطع'} قصيرة. هذا يساعدك على فهم المعنى قبل الكتابة.</div>
            </div>

            <div class="sd-learning-method" aria-label="خطوات التدريب">
                <span><b>1</b> استمعي للنص</span><i>←</i><span><b>2</b> اكتبي المقاطع</span><i>←</i><span><b>3</b> صححي أخطاءك</span>
            </div>
        `;
        c.appendChild(div);
    }

    // ── TYPE MODE ─────────────────────────────────────────────────
    function _startType() {
        st.inputMode = 'type';
        st.currentSentenceIdx = 0;
        st.answers = [];
        st.listenCounts = {};
        st.hintsUsed = 0;
        showWholeTextIntro();
    }

    function showWholeTextIntro() {
        cancelSpeech();
        const lv = st.currentLevel;
        const sentences = getSentences(lv);
        const c = st.container;
        c.innerHTML = '';
        const div = document.createElement('div');
        div.className = 'sd-type-screen sd-whole-intro';
        div.innerHTML = `
            <div class="sd-type-header">
                <button class="sd-back-link" onclick="SmartDictation._showModeSelect()" aria-label="العودة">→ العودة</button>
                <div class="sd-type-progress">
                    <div class="sd-progress-label">المرحلة الأولى: افهمي النص</div>
                    <div class="sd-progress-bar"><div class="sd-progress-fill" style="width:10%;background:${lv.color};"></div></div>
                </div>
                <div class="sd-type-level">${getTextProfile().icon}</div>
            </div>
            <div class="sd-whole-card">
                <div class="sd-whole-icon" aria-hidden="true">🎧</div>
                <h3>استمعي إلى النص كاملاً</h3>
                <p>أغلقي عينيك، وافهمي الفكرة العامة. لا تكتبي الآن؛ ستسمعين كل مقطع وحده في الخطوة التالية.</p>
                <div class="sd-whole-meta"><span>${getWordCount(lv)} كلمة</span><span>${sentences.length} ${sentences.length === 1 ? 'مقطع' : 'مقاطع'}</span></div>
                <button class="sd-whole-listen-btn" id="sd-whole-listen" style="background:${lv.color};" onclick="SmartDictation._speakWhole()">
                    <span aria-hidden="true">🔊</span> استمعي للنص كاملاً
                </button>
                <div id="sd-whole-status" class="sd-listen-hint" aria-live="polite">${voiceLabel(lv)} · يمكنك الاستماع مرة أخرى</div>
            </div>
            <div class="sd-whole-rule"><span>1</span> استماع وفهم <i>←</i> <span>2</span> كتابة من الذاكرة <i>←</i> <span>3</span> مراجعة وتصحيح</div>
            <button class="sd-btn sd-btn-next" style="background:${lv.color};" onclick="SmartDictation._beginType()">فهمت النص، ابدئي الكتابة ←</button>
        `;
        c.appendChild(div);
    }

    function _beginType() {
        st.currentSentenceIdx = 0;
        showTypeSentence();
    }

    function showTypeSentence() {
        cancelSpeech();
        const lv = st.currentLevel;
        const sentences = getSentences(lv);
        const idx = st.currentSentenceIdx;
        const c = st.container;
        c.innerHTML = '';

        const div = document.createElement('div');
        div.className = 'sd-type-screen';
        div.innerHTML = `
            <div class="sd-type-header">
                <button class="sd-back-link" onclick="SmartDictation._showModeSelect()" aria-label="إنهاء التدريب">✕</button>
                <div class="sd-type-progress">
                    <div class="sd-progress-label">المقطع ${idx + 1} من ${sentences.length}</div>
                    <div class="sd-progress-bar">
                        <div class="sd-progress-fill" style="width:${15 + ((idx)/sentences.length)*75}%;background:${lv.color};"></div>
                    </div>
                </div>
                <div class="sd-type-level" style="color:${lv.color};">${lv.icon}</div>
            </div>

            <div class="sd-listen-section">
                <div class="sd-listen-label">استمعي جيداً ثم اكتبي:</div>
                <button class="sd-listen-btn" id="sd-listen-btn" onclick="SmartDictation._speak()" style="border-color:${lv.color};" aria-label="تشغيل الجملة">
                    <span class="sd-listen-icon">🔊</span>
                    <span>استمعي للجملة</span>
                </button>
                <div class="sd-audio-tools">
                    <button class="sd-audio-tool" onclick="SmartDictation._speakSlow()">🐢 نطق بطيء</button>
                    <button class="sd-audio-tool" onclick="SmartDictation._showHint()">💡 تلميح</button>
                </div>
                <div id="sd-hint" class="sd-listen-hint" aria-live="polite">مرات الاستماع لهذا المقطع: <strong id="sd-listen-count">${st.listenCounts[idx] || 0}</strong></div>
            </div>

            <div class="sd-notebook">
                <div class="sd-notebook-line-label">اكتبي هنا:</div>
                <div class="sd-notebook-lines">
                    <textarea
                        id="sd-answer-input"
                        class="sd-answer-textarea"
                        placeholder="اكتبي الجملة هنا..."
                        dir="rtl"
                        autocomplete="off"
                        autocorrect="off"
                        spellcheck="false"
                        rows="${st.textProfile === 'long' ? 5 : st.textProfile === 'medium' ? 4 : 3}"
                        aria-label="اكتبي الجملة التي سمعتها"
                    ></textarea>
                </div>
            </div>

            <div class="sd-type-actions">
                ${idx > 0 ? `<button class="sd-btn sd-btn-back" onclick="SmartDictation._prevSentence()">← السابقة</button>` : ''}
                <button class="sd-btn sd-btn-next" style="background:${lv.color};" onclick="SmartDictation._nextSentence()">
                    ${idx === sentences.length - 1 ? '✅ إنهاء وتصحيح' : 'المقطع التالي →'}
                </button>
            </div>

            <div class="sd-type-tip">
                💡 لا تنظري إلى الجملة أثناء الكتابة — اعتمدي على الاستماع فقط!
            </div>
        `;
        c.appendChild(div);

        // Restore previous answer if backtracking
        if (st.answers[idx] !== undefined) {
            document.getElementById('sd-answer-input').value = st.answers[idx];
        }

    }

    function speakCurrent(rate) {
        const lv = st.currentLevel;
        const sentence = getSpokenSentences(lv)[st.currentSentenceIdx];
        const recordedSource = getRecordedSources(lv)[st.currentSentenceIdx];
        cancelSpeech();
        const btn = document.getElementById('sd-listen-btn');
        if (btn) btn.classList.add('speaking');
        st.listenCounts[st.currentSentenceIdx] = (st.listenCounts[st.currentSentenceIdx] || 0) + 1;
        const count = document.getElementById('sd-listen-count');
        if (count) count.textContent = st.listenCounts[st.currentSentenceIdx];
        st.utterance = ArabicVoice.speak(sentence, {
            sources: recordedSource ? [recordedSource] : [],
            playbackRate: rate < 0.75 ? 0.78 : 1,
            fallbackRate: rate,
            onstart: event => {
                const hint = document.getElementById('sd-hint');
                const label = event.provider === 'recorded' ? '🎙️ تسجيل عربي طبيعي' : '☁️ صوت عربي سحابي';
                if (hint) hint.innerHTML = `${label} · الاستماع: <strong>${st.listenCounts[st.currentSentenceIdx]}</strong>`;
            },
            onend: () => { if (btn) btn.classList.remove('speaking'); },
            onfallback: () => {
                const hint = document.getElementById('sd-hint');
                if (hint) hint.textContent = '📱 تعذر الاتصال؛ يجري استخدام صوت الجهاز.';
            },
            onproviderchange: () => {
                const hint = document.getElementById('sd-hint');
                if (hint) hint.textContent = '☁️ تعذر التسجيل المحلي؛ يجري استخدام الصوت السحابي.';
            },
            onerror: event => {
            if (btn) btn.classList.remove('speaking');
            if (event.error !== 'canceled' && event.error !== 'interrupted') Utils.showToast('تعذر تشغيل الصوت. حاولي مرة أخرى.', 'achievement');
            },
        });
    }

    function _speak() { speakCurrent(0.82); }
    function _speakSlow() { speakCurrent(0.62); }

    function _speakWhole() {
        cancelSpeech();
        const button = document.getElementById('sd-whole-listen');
        const status = document.getElementById('sd-whole-status');
        if (button) button.classList.add('speaking');
        if (status) status.textContent = '🎧 استمعي للفكرة والوقفات...';
        const text = getSpokenSentences().join(' ');
        const sources = getRecordedSources();
        st.utterance = ArabicVoice.speak(text, {
            sources,
            playbackRate: 1,
            fallbackRate: st.textProfile === 'long' ? 0.76 : 0.8,
            onstart: event => {
                if (status) status.textContent = event.provider === 'recorded'
                    ? '🎙️ يجري تشغيل التسجيل العربي عالي الجودة...'
                    : '☁️ يجري تشغيل الصوت العربي السحابي...';
            },
            onend: () => {
                if (button) button.classList.remove('speaking');
                if (status) status.textContent = '✅ ممتاز! الآن اكتبي كل مقطع من ذاكرتك.';
            },
            onfallback: () => { if (status) status.textContent = '📱 تعذر الاتصال؛ يجري استخدام صوت الجهاز.'; },
            onproviderchange: () => { if (status) status.textContent = '☁️ تعذر التسجيل المحلي؛ يجري استخدام الصوت السحابي.'; },
            onerror: event => {
                if (button) button.classList.remove('speaking');
                if (status && event.error !== 'canceled') status.textContent = 'تعذر تشغيل النص. حاولي مرة أخرى.';
            },
        });
    }

    function _showHint() {
        const sentence = getSentences()[st.currentSentenceIdx];
        const words = normalizeArabic(sentence).split(' ').filter(Boolean);
        const pattern = words.map(word => `${escapeHTML(word.charAt(0))}${'ـ'.repeat(Math.min(word.length - 1, 5))}`).join('  ');
        const hint = document.getElementById('sd-hint');
        st.hintsUsed++;
        if (hint) hint.innerHTML = `المقطع من <strong>${words.length}</strong> كلمات: <bdi>${pattern}</bdi>`;
    }

    function _nextSentence() {
        const input = document.getElementById('sd-answer-input');
        st.answers[st.currentSentenceIdx] = input ? input.value.trim() : '';
        const sentences = getSentences();
        if (!st.answers[st.currentSentenceIdx]) {
            Utils.showToast('✏️ اكتبي ما سمعتِ، حتى لو لم تكوني متأكدة.', 'achievement');
            if (input) input.focus();
            return;
        }

        if (st.currentSentenceIdx < sentences.length - 1) {
            st.currentSentenceIdx++;
            showTypeSentence();
        } else {
            showTypeResults();
        }
    }

    function _prevSentence() {
        const input = document.getElementById('sd-answer-input');
        st.answers[st.currentSentenceIdx] = input ? input.value.trim() : '';
        if (st.currentSentenceIdx > 0) {
            st.currentSentenceIdx--;
            showTypeSentence();
        }
    }

    // ── TYPE RESULTS ──────────────────────────────────────────────
    function showTypeResults() {
        cancelSpeech();
        const lv = st.currentLevel;
        const sentences = getSentences(lv);
        const c = st.container;
        c.innerHTML = '';

        // Grade all sentences
        const grades = sentences.map((s, i) => gradeAnswer(st.answers[i] || '', s, lv.id >= 4));
        const totalScore = Math.round(grades.reduce((sum, g) => sum + g.score, 0) / grades.length);
        const stars = calculateStars(totalScore);
        reportPassingResult(totalScore);

        // Save best score
        const currentScoreKey = scoreKey(lv.id);
        const prevBest = getBestScore(lv.id) || { score: 0, stars: 0, attempts: 0 };
        const isNewBest = totalScore > Number(prevBest.score || 0);
        st.bestScores[currentScoreKey] = {
            score: Math.max(totalScore, Number(prevBest.score || 0)),
            stars: Math.max(stars, Number(prevBest.stars || 0)),
            attempts: Number(prevBest.attempts || 0) + 1,
            profile: st.textProfile,
            lastPracticed: Date.now(),
        };
        saveProgress();
        const mistakeWords = [...new Set(grades.flatMap(g => g.wordResults.filter(w => !w.ok && !w.extra && w.correct !== '—').map(w => w.correct)))];
        st.lastMistakes = mistakeWords;
        const punctuationNeedsWork = lv.id >= 4 && grades.some(g => g.punctuationScore < 100);

        if (isNewBest && typeof app !== 'undefined' && app.addReward) {
            const starGain = Math.max(0, stars - Number(prevBest.stars || 0));
            const xpGain = Math.max(1, Math.ceil((totalScore - Number(prevBest.score || 0)) / 5));
            app.addReward(starGain, xpGain);
            Utils.showToast(`🌟 رقم قياسي جديد! +${xpGain} خبرة`, 'success');
        } else {
            Utils.showToast('💪 التدريب يقوي ذاكرتك، حاولي تحسين رقمك القياسي!', 'success');
        }

        const div = document.createElement('div');
        div.className = 'sd-results';
        div.innerHTML = `
            <div class="sd-results-header">
                <div class="sd-results-emoji">${resultEmoji(stars)}</div>
                <div class="sd-results-title">نتيجة الإملاء</div>
                <div class="sd-results-score" style="color:${lv.color};"><bdi>${totalScore}%</bdi></div>
                <div class="sd-results-stars">${stars > 0 ? '⭐'.repeat(stars) : '—'}</div>
                <div class="sd-results-msg">${getResultMessage(totalScore)}</div>
                ${isNewBest ? '<div class="sd-new-best">🏅 أفضل نتيجة جديدة!</div>' : ''}
                <div class="sd-result-profile">${getTextProfile().icon} ${getTextProfile().label} · ${getWordCount(lv)} كلمة</div>
            </div>

            <div class="sd-practice-evidence">
                <div><strong>${Object.values(st.listenCounts).reduce((sum, count) => sum + count, 0)}</strong><span>مرات استماع</span></div>
                <div><strong>${st.hintsUsed}</strong><span>تلميحات</span></div>
                <div><strong>${mistakeWords.length}</strong><span>كلمات للمراجعة</span></div>
            </div>

            <div class="sd-coach-card" role="status" aria-live="polite">
                <div class="sd-coach-avatar">🦉</div>
                <div>
                    <strong>رسالة المدربة لُغتي</strong>
                    <p>${mistakeWords.length ? `تدرّبي على: <bdi>${mistakeWords.slice(0, 6).map(escapeHTML).join('، ')}</bdi>` : 'كتابة رائعة! حافظي على هذا التركيز.'}${punctuationNeedsWork ? ' وتذكري أن الوقفة في الصوت تحتاج علامة ترقيم.' : ''}</p>
                </div>
            </div>

            <div class="sd-corrections">
                <div class="sd-corrections-title">📋 التصحيح التفصيلي</div>
                ${sentences.map((s, i) => {
                    const g = grades[i];
                    return `
                    <div class="sd-correction-card ${scoreClass(g.score)}">
                        <div class="sd-cc-num">${i+1}</div>
                        <div class="sd-cc-body">
                            <div class="sd-cc-score-badge">${g.score}%</div>
                            <div class="sd-cc-row">
                                <span class="sd-cc-label correct-label">✅ الصحيح:</span>
                                <span class="sd-cc-text correct-text">${escapeHTML(s)}</span>
                            </div>
                            <div class="sd-cc-row">
                                <span class="sd-cc-label written-label">✏️ كتبتِ:</span>
                                <span class="sd-cc-text written-text">${renderDiff(st.answers[i] || '—')}</span>
                            </div>
                            ${renderWordErrors(g.wordResults)}
                        </div>
                    </div>`;
                }).join('')}
            </div>

            <div class="sd-results-actions">
                ${mistakeWords.length ? '<button class="sd-btn sd-btn-review" onclick="SmartDictation._startMistakeReview()">📒 دفتر أخطائي</button>' : ''}
                <button class="sd-btn sd-btn-retry" style="background:${lv.color};" onclick="SmartDictation._startType()">🔄 أعيدي المحاولة</button>
                <button class="sd-btn sd-btn-home" onclick="SmartDictation._showLobby()">🗺️ خريطة الرحلة</button>
                ${lv.id < LEVELS.length && totalScore >= PASS_SCORE ? `<button class="sd-btn sd-btn-next-lv" onclick="SmartDictation._pickLevel(${lv.id+1})">المحطة التالية ◀</button>` : ''}
            </div>
        `;
        c.appendChild(div);
        if (typeof LearningEngine !== 'undefined') LearningEngine.renderCoach();

        if (stars >= 2 && isNewBest) Utils.triggerConfetti();
    }

    function getResultMessage(score) {
        if (score >= 95) return '🌟 إملاء مثالي يا ميرنا! أنتِ بطلة!';
        if (score >= 85) return '✨ ممتاز جداً! هكذا تكون الطالبة المتفوقة!';
        if (score >= 70) return '👍 جيد! تحسّني قليلاً وستصلين للنجوم!';
        if (score >= 50) return '💪 لا بأس، كل محاولة تجعلكِ أقوى!';
        return '📚 تدرّبي أكثر وستتحسنين كثيراً!';
    }

    function renderDiff(writtenText) {
        if (!writtenText || writtenText === '—') return '<em style="color:#aaa">لم تُكتب</em>';
        return `<span>${escapeHTML(writtenText)}</span>`;
    }

    function renderWordErrors(wordResults) {
        const errors = wordResults.filter(w => !w.ok);
        if (errors.length === 0) return '<div class="sd-cc-perfect">✨ جميع الكلمات صحيحة!</div>';
        return `
            <div class="sd-cc-errors">
                ${errors.map(e => {
                    let writtenLabel = escapeHTML(e.written);
                    if (e.extra) writtenLabel += ' (زائدة)';
                    else if (e.missing) writtenLabel = 'كلمة ناقصة';
                    return `
                    <span class="sd-error-chip">
                         <span class="sd-ec-wrong">✗ ${writtenLabel}</span>
                        →
                         <span class="sd-ec-right">✓ ${e.extra ? 'احذفيها' : escapeHTML(e.correct)}</span>
                    </span>
                `; }).join('')}
            </div>`;
    }

    function _startMistakeReview() {
        cancelSpeech();
        const words = st.lastMistakes.slice(0, 10);
        if (!words.length) {
            Utils.showToast('✨ لا توجد كلمات تحتاج إلى مراجعة!', 'success');
            return;
        }
        const c = st.container;
        c.innerHTML = '';
        const div = document.createElement('div');
        div.className = 'sd-results sd-mistake-review';
        div.innerHTML = `
            <div class="sd-review-header">
                <div class="sd-review-icon">📒</div>
                <div><h3>دفتر أخطائي</h3><p>انظري إلى الكلمة، غطّيها، اكتبيها من الذاكرة، ثم تحققي.</p></div>
            </div>
            <div class="sd-review-steps"><span>👀 انظري</span><i>←</i><span>🙈 غطّي</span><i>←</i><span>✍️ اكتبي</span><i>←</i><span>✅ تحققي</span></div>
            <div class="sd-review-list">
                ${words.map((word, index) => `
                    <div class="sd-review-word-card" id="sd-review-card-${index}">
                        <div class="sd-review-word" id="sd-review-word-${index}">${escapeHTML(word)}</div>
                        <button class="sd-review-cover" id="sd-review-cover-${index}" onclick="SmartDictation._coverReviewWord(${index})">فهمت الكلمة — غطّيها</button>
                        <div class="sd-review-write hidden" id="sd-review-write-${index}">
                            <input id="sd-review-input-${index}" dir="rtl" autocomplete="off" spellcheck="false" aria-label="اكتبي الكلمة من الذاكرة">
                            <button onclick="SmartDictation._checkReviewWord(${index})">تحققي</button>
                        </div>
                        <div class="sd-review-feedback" id="sd-review-feedback-${index}" aria-live="polite"></div>
                    </div>`).join('')}
            </div>
            <div class="sd-results-actions">
                <button class="sd-btn sd-btn-retry" style="background:${st.currentLevel.color};" onclick="SmartDictation._startType()">🔄 أعيدي النص</button>
                <button class="sd-btn sd-btn-home" onclick="SmartDictation._showLobby()">🗺️ خريطة الرحلة</button>
            </div>
        `;
        c.appendChild(div);
    }

    function _coverReviewWord(index) {
        const word = document.getElementById(`sd-review-word-${index}`);
        const cover = document.getElementById(`sd-review-cover-${index}`);
        const write = document.getElementById(`sd-review-write-${index}`);
        if (word) word.classList.add('covered');
        if (cover) cover.classList.add('hidden');
        if (write) write.classList.remove('hidden');
        document.getElementById(`sd-review-input-${index}`)?.focus();
    }

    function _checkReviewWord(index) {
        const expected = st.lastMistakes[index];
        const input = document.getElementById(`sd-review-input-${index}`);
        const feedback = document.getElementById(`sd-review-feedback-${index}`);
        if (!expected || !input || !input.value.trim()) return;
        const correct = normalizeArabic(input.value) === normalizeArabic(expected);
        if (feedback) {
            feedback.className = `sd-review-feedback ${correct ? 'correct' : 'wrong'}`;
            feedback.textContent = correct ? '✓ ممتاز! كتبتِها من الذاكرة.' : `حاولي مرة أخرى. الكلمة الصحيحة: ${expected}`;
        }
        if (correct) {
            input.disabled = true;
            input.closest('.sd-review-word-card')?.classList.add('mastered');
            Utils.playSound('correct-sound');
        } else {
            document.getElementById(`sd-review-word-${index}`)?.classList.remove('covered');
            Utils.playSound('wrong-sound');
        }
    }

    // ── PHOTO MODE ────────────────────────────────────────────────
    function _startPhoto() {
        cancelSpeech();
        releasePhoto();
        st.inputMode = 'photo';
        st.photoChecks = [];
        st.parentStars = 0;
        st.listenCounts = {};
        st.hintsUsed = 0;
        showPhotoInstructions();
    }

    function showPhotoInstructions() {
        const lv = st.currentLevel;
        const sentences = getSentences(lv);
        const c = st.container;
        c.innerHTML = '';

        const div = document.createElement('div');
        div.className = 'sd-photo-screen';
        div.innerHTML = `
            <div class="sd-photo-header">
                <button class="sd-back-link" onclick="SmartDictation._showModeSelect()">→ العودة</button>
                <div class="sd-photo-level" style="color:${lv.color};">${lv.icon} ${lv.title}</div>
            </div>

            <div class="sd-photo-steps">
                <div class="sd-step">
                    <div class="sd-step-num" style="background:${lv.color};">1</div>
                    <div class="sd-step-text">خذي ورقة بيضاء وقلم</div>
                </div>
                <div class="sd-step">
                    <div class="sd-step-num" style="background:${lv.color};">2</div>
                    <div class="sd-step-text">اسمعي كل جملة واكتبيها على الورقة</div>
                </div>
                <div class="sd-step">
                    <div class="sd-step-num" style="background:${lv.color};">3</div>
                    <div class="sd-step-text">بعد الانتهاء، صوّري ما كتبتِ</div>
                </div>
                <div class="sd-step">
                    <div class="sd-step-num" style="background:${lv.color};">4</div>
                    <div class="sd-step-text">ارفعي الصورة وقارني كتابتك بالإجابات الصحيحة</div>
                </div>
            </div>

            <div class="sd-dictation-sentences">
                <div class="sd-ds-label">🔊 ابدئي بالنص كاملاً، ثم استمعي للمقاطع:</div>
                <button class="sd-whole-listen-btn sd-photo-whole" id="sd-whole-listen" style="background:${lv.color};" onclick="SmartDictation._speakWhole()">🎧 استمعي للنص كاملاً</button>
                <div id="sd-whole-status" class="sd-listen-hint" aria-live="polite">${voiceLabel(lv)} · ${getTextProfile().label} · ${getWordCount(lv)} كلمة</div>
                ${sentences.map((s, i) => `
                    <div class="sd-ds-row">
                        <div class="sd-ds-num">${i+1}</div>
                        <button class="sd-ds-play" onclick="SmartDictation._speakPhoto(${i})" data-idx="${i}" aria-label="تشغيل الجملة ${i+1}"
                            style="border-color:${lv.color};color:${lv.color};">
                            🔊 استمعي للجملة ${i+1}
                        </button>
                    </div>
                `).join('')}
            </div>

            <div class="sd-photo-upload-section">
                <div class="sd-upload-label">📷 ارفعي صورة كتابتكِ:</div>
                <label class="sd-upload-btn" style="background:${lv.color};" for="sd-photo-input">
                    <span>📷 اختاري صورة</span>
                </label>
                <input type="file" id="sd-photo-input" class="sd-file-input" accept="image/*" capture="environment"
                    onchange="SmartDictation._onPhotoUpload(event)" aria-label="اختيار صورة الكتابة">
                <div class="sd-upload-hint">يمكنك التقاط صورة أو اختيارها من الألبوم · الحد الأقصى 8 MB</div>
            </div>

            <div id="sd-photo-preview" class="sd-photo-preview hidden"></div>
        `;
        c.appendChild(div);
    }

    function _speakPhoto(idx) {
        const lv = st.currentLevel;
        const sentence = getSpokenSentences(lv)[idx];
        const recordedSource = getRecordedSources(lv)[idx];
        cancelSpeech();
        // Highlight active button
        document.querySelectorAll('.sd-ds-play').forEach(b => b.classList.remove('playing'));
        const btn = document.querySelector(`.sd-ds-play[data-idx="${idx}"]`);
        if (btn) btn.classList.add('playing');

        st.listenCounts[idx] = (st.listenCounts[idx] || 0) + 1;
        st.utterance = ArabicVoice.speak(sentence, {
            sources: recordedSource ? [recordedSource] : [],
            playbackRate: 1,
            fallbackRate: 0.8,
            onend: () => { if (btn) btn.classList.remove('playing'); },
            onerror: () => { if (btn) btn.classList.remove('playing'); },
        });
    }

    function _onPhotoUpload(event) {
        const file = event.target.files[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            Utils.showToast('اختاري ملف صورة فقط.', 'achievement');
            event.target.value = '';
            return;
        }
        if (file.size > MAX_PHOTO_BYTES) {
            Utils.showToast('الصورة كبيرة جدا. اختاري صورة أصغر من 8 MB.', 'achievement');
            event.target.value = '';
            return;
        }
        releasePhoto();
        const photoUrl = URL.createObjectURL(file);
        const probe = new Image();
        probe.onload = () => { st.photoUrl = photoUrl; showPhotoWithAnswers(); };
        probe.onerror = () => {
            URL.revokeObjectURL(photoUrl);
            Utils.showToast('لم نتمكن من فتح الصورة. جربي صورة أخرى.', 'achievement');
            event.target.value = '';
        };
        probe.src = photoUrl;
    }

    function showPhotoWithAnswers() {
        const lv = st.currentLevel;
        const sentences = getSentences(lv);
        const c = st.container;
        c.innerHTML = '';

        const div = document.createElement('div');
        div.className = 'sd-photo-compare';
        div.innerHTML = `
            <div class="sd-photo-compare-header">
                <div class="sd-pch-title">📋 قارني كتابتكِ بالإجابات الصحيحة</div>
                <div class="sd-pch-sub">انظري إلى كتابتك في الصورة وقارنيها بالجمل الصحيحة</div>
            </div>

            <div class="sd-compare-layout">
                <div class="sd-uploaded-photo-wrap">
                    <div class="sd-photo-label">📷 كتابتكِ:</div>
                    <img src="${st.photoUrl}" class="sd-uploaded-photo" alt="صورة كتابة ميرنا للمراجعة" />
                </div>

                <div class="sd-correct-answers-wrap">
                    <div class="sd-correct-label">✅ الجمل الصحيحة:</div>
                    ${sentences.map((s, i) => `
                        <div class="sd-correct-row">
                            <span class="sd-cr-num">${i+1}.</span>
                            <span class="sd-cr-text">${s}</span>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="sd-self-check-section">
                <div class="sd-scs-title">🎯 راجعي كل جملة بأمانة</div>
                <div class="sd-scs-hint">اختاري نتيجة كل جملة بعد المقارنة الدقيقة.</div>
                <div class="sd-check-list">
                    ${sentences.map((sentence, i) => `
                        <div class="sd-check-row" id="sd-check-${i}">
                            <span>الجملة ${i + 1}</span>
                            <div>
                                <button onclick="SmartDictation._markPhotoSentence(${i}, true)" aria-label="الجملة ${i + 1} صحيحة">✓ صحيحة</button>
                                <button onclick="SmartDictation._markPhotoSentence(${i}, false)" aria-label="الجملة ${i + 1} تحتاج تدريبا">↻ أتدرب عليها</button>
                            </div>
                        </div>`).join('')}
                </div>
                <div id="sd-photo-check-status" class="sd-check-status" aria-live="polite">راجعتِ 0 من ${sentences.length}</div>
            </div>

            <div class="sd-parent-section">
                <div class="sd-ps-title">👨‍👩‍👧 تحقق مع الوالدين</div>
                <div class="sd-ps-desc">بعد التصحيح الذاتي، اطلبي من أحد والديكِ مراجعة إجاباتكِ وإعطاءكِ التقييم النهائي</div>
                <div class="sd-parent-stars-row">
                    <span class="sd-ps-label">التقييم النهائي:</span>
                    ${[1,2,3].map(s => `<button class="sd-star-btn" id="sd-star-${s}" onclick="SmartDictation._giveParentStars(${s})" aria-label="تقييم ${s} نجوم">⭐</button>`).join('')}
                </div>
            </div>

            <div class="sd-photo-actions">
                <button class="sd-btn sd-btn-back" onclick="SmartDictation._startPhoto()">🔄 صورة جديدة</button>
                <button class="sd-btn sd-btn-submit" id="sd-submit-self"
                    style="background:${lv.color};" onclick="SmartDictation._submitSelfGrade()">
                    ✅ حفظ النتيجة
                </button>
            </div>
        `;
        c.appendChild(div);
        st.photoChecks = new Array(sentences.length).fill(null);
        st.parentStars = 0;
    }

    function _markPhotoSentence(index, isCorrect) {
        const sentences = getSentences();
        if (!Number.isInteger(index) || index < 0 || index >= sentences.length) return;
        st.photoChecks[index] = Boolean(isCorrect);
        const row = document.getElementById(`sd-check-${index}`);
        if (row) {
            row.classList.toggle('is-correct', Boolean(isCorrect));
            row.classList.toggle('needs-practice', !isCorrect);
            row.querySelectorAll('button').forEach((button, buttonIndex) => button.classList.toggle('selected', (buttonIndex === 0) === Boolean(isCorrect)));
        }
        const reviewed = st.photoChecks.filter(value => value !== null).length;
        const status = document.getElementById('sd-photo-check-status');
        if (status) status.textContent = `راجعتِ ${reviewed} من ${sentences.length}`;
    }

    function _giveParentStars(n) {
        st.parentStars = n;
        for (let i = 1; i <= 3; i++) {
            const btn = document.getElementById(`sd-star-${i}`);
            if (btn) btn.classList.toggle('active', i <= n);
        }
    }

    function _submitSelfGrade() {
        const lv = st.currentLevel;
        const sentences = getSentences(lv);
        if (st.photoChecks.includes(null)) {
            Utils.showToast('راجعي كل جملة قبل حفظ النتيجة.', 'achievement');
            return;
        }
        const selfCorrect = st.photoChecks.filter(Boolean).length;
        const selfScore = Math.round((selfCorrect / sentences.length) * 100);
        const finalScore = st.parentStars > 0 ? Math.round((st.parentStars / 3) * 100) : selfScore;
        const stars = st.parentStars > 0 ? st.parentStars : calculateStars(finalScore);
        reportPassingResult(finalScore);

        // Save best
        const currentScoreKey = scoreKey(lv.id);
        const prevBest = getBestScore(lv.id) || { score: 0, stars: 0, attempts: 0 };
        const isNewBest = finalScore > Number(prevBest.score || 0);
        st.bestScores[currentScoreKey] = {
            score: Math.max(finalScore, Number(prevBest.score || 0)),
            stars: Math.max(stars, Number(prevBest.stars || 0)),
            attempts: Number(prevBest.attempts || 0) + 1,
            profile: st.textProfile,
            lastPracticed: Date.now(),
        };
        saveProgress();
        if (typeof LearningEngine !== 'undefined') LearningEngine.renderCoach();
        if (isNewBest && typeof app !== 'undefined' && app.addReward) {
            const starGain = Math.max(0, stars - Number(prevBest.stars || 0));
            const xpGain = Math.max(1, Math.ceil((finalScore - Number(prevBest.score || 0)) / 5));
            app.addReward(starGain, xpGain);
        }

        if (stars >= 2 && isNewBest) Utils.triggerConfetti();

        showPhotoFinalResult(finalScore, stars);
    }

    function showPhotoFinalResult(score, stars) {
        const lv = st.currentLevel;
        const c = st.container;
        c.innerHTML = '';

        const div = document.createElement('div');
        div.className = 'sd-results';
        div.innerHTML = `
            <div class="sd-results-header">
                <div class="sd-results-emoji">${resultEmoji(stars)}</div>
                <div class="sd-results-title">نتيجة إملاء الورقة</div>
                <div class="sd-results-score" style="color:${lv.color};"><bdi>${score}%</bdi></div>
                <div class="sd-results-stars">${stars ? '⭐'.repeat(stars) : '—'}</div>
                <div class="sd-results-msg">${getResultMessage(score)}</div>
                <div class="sd-result-profile">${getTextProfile().icon} ${getTextProfile().label} · ${getWordCount(lv)} كلمة</div>
            </div>
            <div class="sd-photo-result-tips">
                <div class="sd-prt-title">💡 نصائح للتحسين:</div>
                <div class="sd-prt-tip">• استمعي إلى النص كاملا لفهم معناه أولا</div>
                <div class="sd-prt-tip">• اكتبي كل مقطع من ذاكرتك قبل إعادة الصوت</div>
                <div class="sd-prt-tip">• راجعي الهمزات والتاء المربوطة كلمة كلمة</div>
                <div class="sd-prt-tip">• اقرئي ما كتبتِ بصمت لتراجعي علامات الترقيم</div>
            </div>
            <div class="sd-results-actions">
                <button class="sd-btn sd-btn-retry" style="background:${lv.color};" onclick="SmartDictation._startPhoto()">🔄 حاولي مجدداً</button>
                <button class="sd-btn sd-btn-type" onclick="SmartDictation._startType()">⌨️ جربي الكتابة الرقمية</button>
                <button class="sd-btn sd-btn-home" onclick="SmartDictation._showLobby()">🗺️ خريطة الرحلة</button>
                ${lv.id < LEVELS.length && score >= PASS_SCORE ? `<button class="sd-btn sd-btn-next-lv" onclick="SmartDictation._pickLevel(${lv.id + 1})">المحطة التالية ◀</button>` : ''}
            </div>
        `;
        c.appendChild(div);
    }

    // ── PUBLIC SHORTCUTS ──────────────────────────────────────────
    function _showLobby()      { showLobby(); }
    function _showModeSelect() { if (st.currentLevel) showModeSelect(); else showLobby(); }
    function _startNextLevel() {
        for (const lv of LEVELS) {
            if (isLevelUnlocked(lv.id)) {
                const best = getBestScore(lv.id);
                if (!best || best.score < PASS_SCORE) {
                    _pickLevel(lv.id);
                    return;
                }
            }
        }
        _pickLevel(1);
    }

    return {
        init,
        cleanup,
        _pickLevel,
        _showLobby,
        _showModeSelect,
        _startNextLevel,
        _startType,
        _beginType,
        _startPhoto,
        _speak,
        _speakSlow,
        _speakWhole,
        _showHint,
        _speakPhoto,
        _nextSentence,
        _prevSentence,
        _onPhotoUpload,
        _markPhotoSentence,
        _giveParentStars,
        _submitSelfGrade,
        _startMistakeReview,
        _coverReviewWord,
        _checkReviewWord,
    };

})();
