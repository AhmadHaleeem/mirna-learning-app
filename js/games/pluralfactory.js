// ============================================================
// عصا ميرنا السحرية: مغامرة المفرد والجمع
// Mirna's Magic Wand: Singular & Plural for 3rd Grade Primary
// ============================================================

const PluralFactory = (() => {

    // ── VOCABULARY BANK (Grade 3 Syrian Primary Curriculum) ──
    // Each item: [singular, plural, emoji, visualPluralEmoji, categoryHint]
    const VOCAB = [
        { s: 'قَلَمٌ', p: 'أَقْلَامٌ', e: '✏️', pe: '✏️✏️✏️', h: 'أدوات المدرسة' },
        { s: 'كِتَابٌ', p: 'كُتُبٌ', e: '📘', pe: '📚', h: 'أدوات المدرسة' },
        { s: 'شَجَرَةٌ', p: 'أَشْجَارٌ', e: '🌳', pe: '🌳🌲🌳', h: 'الطبيعة' },
        { s: 'عُصْفُورٌ', p: 'عَصَافِيرُ', e: '🐦', pe: '🐦🐦🐦', h: 'الطيور' },
        { s: 'مَدْرَسَةٌ', p: 'مَدَارِسُ', e: '🏫', pe: '🏫🏫', h: 'أماكن' },
        { s: 'زَهْرَةٌ', p: 'أَزْهَارٌ', e: '🌸', pe: '🌸🌺🌸', h: 'الطبيعة' },
        { s: 'طَبِيبٌ', p: 'أَطِبَّاءُ', e: '👨‍⚕️', pe: '👨‍⚕️👩‍⚕️👨‍⚕️', h: 'المهن الطبية' },
        { s: 'طَبِيبَةٌ', p: 'طَبِيبَاتٌ', e: '👩‍⚕️', pe: '👩‍⚕️👩‍⚕️👩‍⚕️', h: 'المهن الطبية' },
        { s: 'بِنْتٌ', p: 'بَنَاتٌ', e: '👧', pe: '👧👧👧', h: 'الناس' },
        { s: 'وَلَدٌ', p: 'أَوْلَادٌ', e: '👦', pe: '👦👧🧒', h: 'الناس' },
        { s: 'سَيَّارَةٌ', p: 'سَيَّارَاتٌ', e: '🚗', pe: '🚗🚙🚗', h: 'وسائل النقل' },
        { s: 'حَقِيبَةٌ', p: 'حَقَائِبُ', e: '🎒', pe: '🎒🎒', h: 'أدوات المدرسة' },
        { s: 'نَجْمَةٌ', p: 'نُجُومٌ', e: '⭐', pe: '✨⭐⭐', h: 'السماء' },
        { s: 'سَمَكَةٌ', p: 'أَسْمَاكٌ', e: '🐟', pe: '🐟🐠🐡', h: 'البحر' },
        { s: 'بَابٌ', p: 'أَبْوَابٌ', e: '🚪', pe: '🚪🚪', h: 'البيت' },
        { s: 'بَيْتٌ', p: 'بُيُوتٌ', e: '🏠', pe: '🏘️', h: 'البيت' },
        { s: 'حَدِيقَةٌ', p: 'حَدَائِقُ', e: '🏡', pe: '🏞️', h: 'الطبيعة' },
        { s: 'مُعَلِّمٌ', p: 'مُعَلِّمُونَ', e: '👨‍🏫', pe: '👨‍🏫👨‍🏫', h: 'المدرسة' },
        { s: 'مُعَلِّمَةٌ', p: 'مُعَلِّمَاتٌ', e: '👩‍🏫', pe: '👩‍🏫👩‍🏫', h: 'المدرسة' },
        { s: 'لُعْبَةٌ', p: 'أَلْعَابٌ', e: '🧸', pe: '🧸🎲🎮', h: 'ألعاب' },
        { s: 'فَرَاشَةٌ', p: 'فَرَاشَاتٌ', e: '🦋', pe: '🦋🦋🦋', h: 'الطبيعة' },
        { s: 'سَاعَةٌ', p: 'سَاعَاتٌ', e: '⏰', pe: '⏰⏰', h: 'الأشياء' }
    ];

    // ── STORY SENTENCES (Grade 3 context) ──
    const STORY_SENTENCES = [
        {
            scene: '🐦🐦🐦',
            textBefore: 'حَلَّقَتِ الـ ',
            textAfter: ' فِي السَّمَاءِ الزَّرْقَاءِ ☁️',
            correct: 'الْعَصَافِيرُ',
            wrong: 'الْعُصْفُورُ',
            why: 'الجمع لأننا نرى أسراباً كثيرة تحلق معاً في السماء!'
        },
        {
            scene: '👨‍⚕️',
            textBefore: 'فَحَصَ الـ ',
            textAfter: ' مِيرْنَا بِعِنَايَةٍ فِي الْعِيَادَةِ 🩺',
            correct: 'الطَّبِيبُ',
            wrong: 'الأَطِبَّاءُ',
            why: 'مفرد لأن طبيباً واحداً هو الذي يقوم بالفحص.'
        },
        {
            scene: '📖',
            textBefore: 'قَرَأَتْ مِيرْنَا ',
            textAfter: ' وَاحِدَةً مُفِيدَةً قَبْلَ النَّوْمِ 🌙',
            correct: 'قِصَّةً',
            wrong: 'قِصَصاً',
            why: 'مفرد لأن كلمة (واحدة) تدل على قصة واحدة فقط.'
        },
        {
            scene: '🌸🌺🌸',
            textBefore: 'تَتَفَتَّحُ الـ ',
            textAfter: ' فِي فَصْلِ الرَّبِيعِ الْجَمِيلِ 🌿',
            correct: 'الأَزْهَارُ',
            wrong: 'الزَّهْرَةُ',
            why: 'الجمع لأن الحديقة تمتلئ بأزهار كثيرة متنوعة!'
        },
        {
            scene: '📚',
            textBefore: 'رَتَّبَتْ مِيرْنَا ',
            textAfter: ' الْمَدْرَسِيَّةَ فِي الْحَقِيبَةِ 🎒',
            correct: 'الْكُتُبَ',
            wrong: 'الْكِتَابَ',
            why: 'الجمع لأن الحقيبة تحوي كتب القراءة والعلوم والرياضيات.'
        },
        {
            scene: '🌳🌲🌳',
            textBefore: 'زَرَعَ الْفَلَّاحُ ',
            textAfter: ' كَثِيرَةً فِي الْحَقْلِ الأخْضَرِ 🚜',
            correct: 'أَشْجَاراً',
            wrong: 'شَجَرَةً',
            why: 'الجمع لأن كلمة (كثيرة) تدل على مجموعة من الأشجار.'
        },
        {
            scene: '✏️',
            textBefore: 'كَتَبَتِ التِّلْمِيذَةُ بِـ ',
            textAfter: ' وَاحِدٍ خَطّاً جَمِيلاً ✍️',
            correct: 'قَلَمٍ',
            wrong: 'أَقْلَامٍ',
            why: 'مفرد لأننا نكتب بقلم واحد في يدنا.'
        },
        {
            scene: '🦋🦋🦋',
            textBefore: 'تَطِيرُ الـ ',
            textAfter: ' الْمُلَوَّنَةُ فَوْقَ الرِّيَاحِينِ 🌷',
            correct: 'الْفَرَاشَاتُ',
            wrong: 'الْفَرَاشَةُ',
            why: 'الجمع لأن فراشات الحديقة كثيرة ومتعددة الألوان.'
        }
    ];

    // ── STATIONS DEFINITIONS ──
    const STATIONS = [
        {
            id: 'eagle',
            num: 1,
            title: 'عين الصقر: واحد أم كثير؟',
            tag: 'التمييز البصري ☝️ ✨',
            icon: '🦅',
            color: '#3b82f6',
            desc: 'صنّفي الكلمات الذكية: هل تدل على شيء واحد (مفرد) أم كثير (جمع)؟'
        },
        {
            id: 'wand',
            num: 2,
            title: 'عصا التكبير السحرية',
            tag: 'صائدة الجمع 🪄💫',
            icon: '🪄',
            color: '#d946ef',
            desc: 'المسي الشيء المفرد بالعصا السحرية ليتكاثر، واختاري جمعه الصحيح!'
        },
        {
            id: 'match',
            num: 3,
            title: 'بطاقات الأصدقاء التوأم',
            tag: 'المطابقة والتوصيل 🃏🔗',
            icon: '🃏',
            color: '#10b981',
            desc: 'صِلي كل كلمة مفردة بجمعها التوأم كما في كتاب مدرستكِ!'
        },
        {
            id: 'sentences',
            num: 4,
            title: 'حكايات ميرنا السعيدة',
            tag: 'المفرد والجمع في الجمل 📖🌟',
            icon: '📖',
            color: '#f59e0b',
            desc: 'أكملي الجملة بالكلمة المناسبة (مفرد أو جمع) بحسب المشهد والمعنى.'
        },
        {
            id: 'quiz',
            num: 5,
            title: 'تحدي التاج الذهبي',
            tag: 'بطولة لغتي الجميلة 👑🏆',
            icon: '👑',
            color: '#e11d48',
            desc: 'اختبار التميز الشامل لنيل وسام وشهادة الدكتورة ميرنا للغة العربية!'
        }
    ];

    // ── STATE MANAGEMENT ──
    let root = null;
    let timers = [];
    let currentSession = null;
    const STORAGE_KEY = 'mirnaMagicPlural_v2';

    const getProgress = () => {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { stars: {}, totalPoints: 0 };
        } catch (e) {
            return { stars: {}, totalPoints: 0 };
        }
    };

    const saveProgress = (data) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            // ignore
        }
    };

    const later = (fn, ms) => {
        const id = setTimeout(fn, ms);
        timers.push(id);
        return id;
    };

    const clearTimers = () => {
        timers.forEach(clearTimeout);
        timers = [];
    };

    const shuffle = (arr) => {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    };

    const esc = (str) => String(str).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

    // ── AUDIO ENGINE ──
    let audioCtx = null;
    const playToneSeries = (freqs, duration = 0.12, type = 'sine', volume = 0.15) => {
        try {
            audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
            freqs.forEach((freq, idx) => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = type;
                osc.frequency.value = freq;
                const t0 = audioCtx.currentTime + idx * duration;
                gain.gain.setValueAtTime(volume, t0);
                gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration * 1.5);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start(t0);
                osc.stop(t0 + duration * 1.6);
            });
        } catch (e) {
            // Audio context not allowed or failed
        }
    };

    const sfx = {
        magic: () => playToneSeries([523, 659, 784, 1046, 1318], 0.08, 'sine', 0.14),
        correct: () => playToneSeries([660, 880, 1175], 0.1, 'triangle', 0.16),
        wrong: () => playToneSeries([280, 210], 0.14, 'sawtooth', 0.1),
        pop: () => playToneSeries([700, 950], 0.06, 'sine', 0.12),
        win: () => playToneSeries([523, 659, 784, 1047, 1319, 1568], 0.12, 'triangle', 0.18)
    };

    const speak = (text) => {
        try {
            if (!('speechSynthesis' in window)) return;
            window.speechSynthesis.cancel();
            const cleanText = text.replace(/[^\u0600-\u06FF\s]/g, '').trim();
            if (!cleanText) return;
            const utter = new SpeechSynthesisUtterance(cleanText);
            utter.lang = 'ar-SA';
            utter.rate = 0.85; // kid-friendly tempo
            const voices = window.speechSynthesis.getVoices();
            const arVoice = voices.find(v => v.lang && v.lang.startsWith('ar'));
            if (arVoice) utter.voice = arVoice;
            window.speechSynthesis.speak(utter);
        } catch (e) {
            // voice synth failed
        }
    };

    // ── VISUAL EFFECTS ──
    const triggerConfetti = (emojis = ['⭐', '✨', '🎉', '🪄', '💖', '🌸']) => {
        const box = root && root.querySelector('.mw-fx');
        if (!box) return;
        for (let i = 0; i < 22; i++) {
            const span = document.createElement('span');
            span.className = 'mw-sparkle-particle';
            span.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            span.style.left = (8 + Math.random() * 84) + '%';
            span.style.top = '60%';
            span.style.setProperty('--dx', ((Math.random() - 0.5) * 260) + 'px');
            span.style.setProperty('--rot', ((Math.random() - 0.5) * 720) + 'deg');
            span.style.animationDelay = (Math.random() * 0.25) + 's';
            box.appendChild(span);
            later(() => span.remove(), 2200);
        }
    };

    // ── TEMPLATES & HELPERS ──
    const renderShell = (content) => {
        root.innerHTML = `<div class="mw-app"><div class="mw-fx"></div>${content}</div>`;
    };

    const renderTopBar = (title, backAction = 'PluralFactory.home()', rightContent = '') => {
        return `
            <div class="mw-topbar">
                <button class="mw-back-btn" onclick="${backAction}">🔙 ${backAction === 'PluralFactory.home()' ? 'المحطات' : 'العودة'}</button>
                <div class="mw-topbar-title">${title}</div>
                <div class="mw-topbar-right">${rightContent}</div>
            </div>`;
    };

    const renderStars = (count, max = 3) => {
        return Array.from({ length: max }, (_, i) => `<span class="${i < count ? 'on' : ''}">★</span>`).join('');
    };

    // ── SCREEN 0: HOME / STATIONS MENU ──
    const home = () => {
        clearTimers();
        currentSession = null;
        const progress = getProgress();
        const totalStars = Object.values(progress.stars || {}).reduce((sum, s) => sum + (s || 0), 0);

        const cardsHtml = STATIONS.map(st => {
            const stars = progress.stars[st.id] || 0;
            return `
                <button class="mw-station-card" style="--st-color: ${st.color}" onclick="PluralFactory.openStation('${st.id}')">
                    <div class="mw-st-num">${st.num}</div>
                    <div class="mw-st-ico">${st.icon}</div>
                    <div class="mw-st-info">
                        <h3>${st.title} <span class="mw-st-tag">${st.tag}</span></h3>
                        <p>${st.desc}</p>
                    </div>
                    <div class="mw-st-stars">${renderStars(stars)}</div>
                </button>`;
        }).join('');

        renderShell(`
            ${renderTopBar('🪄 مغامرة المفرد والجمع', 'app.exitPluralFactory()', `<span class="mw-score-badge">⭐ ${totalStars} نجوم</span>`)}
            <div class="mw-hero">
                <div class="mw-hero-wand-anim">🪄✨</div>
                <h2>عصا ميرنا السحرية: المفرد والجمع</h2>
                <p class="mw-hero-desc">
                    أهلاً بكِ يا دكتورة ميرنا في عالم لغتنا الجميلة! مع عصاكِ السحرية، سنتعلم كيف يتحول 
                    <b>الشيء الواحد (المفرد) ☝️</b> إلى <b>أشياء كثيرة (الجمع) ✨</b> بالألعاب والمرح!
                </p>
                <div class="mw-rule-pill-container">
                    <div class="mw-rule-pill singular"><span>☝️</span><b>الْمُفْرَد:</b> يَدُلُّ عَلَى شَيْءٍ وَاحِدٍ فَقَطْ</div>
                    <div class="mw-rule-pill plural"><span>👨‍👩‍👧‍👦</span><b>الْجَمْع:</b> يَدُلُّ عَلَى أَكْثَرَ مِنْ اثْنَيْنِ (كَثِير)</div>
                </div>
            </div>
            <div class="mw-stations-grid">
                ${cardsHtml}
            </div>
        `);
    };

    // ── STATION 1: EAGLE EYE (واحد أم كثير؟) ──
    const startEagleEye = () => {
        clearTimers();
        // Prepare 8 diverse questions (4 singular, 4 plural)
        const sampleSingular = shuffle(VOCAB).slice(0, 4).map(v => ({ text: v.s, emoji: v.e, isPlural: false, label: 'واحد (مفرد)', vocab: v }));
        const samplePlural = shuffle(VOCAB).slice(0, 4).map(v => ({ text: v.p, emoji: v.pe, isPlural: true, label: 'كثير (جمع)', vocab: v }));
        const questions = shuffle([...sampleSingular, ...samplePlural]);

        currentSession = {
            stationId: 'eagle',
            questions,
            index: 0,
            score: 0,
            locked: false
        };
        renderEagleQuestion();
    };

    const renderEagleQuestion = () => {
        const s = currentSession;
        const q = s.questions[s.index];
        s.locked = false;
        const progressPct = ((s.index) / s.questions.length) * 100;

        renderShell(`
            ${renderTopBar('🦅 المحطة ١: عين الصقر', 'PluralFactory.home()', `<span class="mw-score-badge">⭐ ${s.score} / ${s.questions.length}</span>`)}
            <div class="mw-progress-wrap">
                <div class="mw-progress-fill" style="width: ${progressPct}%"></div>
                <div class="mw-progress-text">السؤال ${s.index + 1} من ${s.questions.length}</div>
            </div>
            <div class="mw-eagle-card">
                <div style="font-weight: 800; color: #475569; font-size: 1.15rem; margin-bottom: 12px;">
                    انظري للكلمة جيداً واكتشفي: هل تدل على <b>واحد فقط</b> أم <b>كثير</b>؟
                </div>
                <div class="mw-word-display">
                    <div class="mw-word-emoji-big">${q.emoji}</div>
                    <div class="mw-word-text">${q.text}</div>
                </div>
                <div class="mw-buckets-row">
                    <button class="mw-bucket-btn one" onclick="PluralFactory.answerEagle(false, this)">
                        <span class="mw-bucket-ico">☝️</span>
                        <span class="mw-bucket-label">شَيْءٌ وَاحِدٌ</span>
                        <span class="mw-bucket-sub">(مُفْرَد)</span>
                    </button>
                    <button class="mw-bucket-btn many" onclick="PluralFactory.answerEagle(true, this)">
                        <span class="mw-bucket-ico">👨‍👩‍👧‍👦✨</span>
                        <span class="mw-bucket-label">كَثِير / جَمَاعَة</span>
                        <span class="mw-bucket-sub">(جَمْع)</span>
                    </button>
                </div>
                <div id="mw-feedback"></div>
                <div id="mw-next-btn"></div>
            </div>
        `);
        speak(q.text);
    };

    const answerEagle = (chosenIsPlural, btnElem) => {
        const s = currentSession;
        if (!s || s.locked) return;
        s.locked = true;
        const q = s.questions[s.index];
        const isRight = (chosenIsPlural === q.isPlural);
        const fbBox = root.querySelector('#mw-feedback');
        const nextBox = root.querySelector('#mw-next-btn');

        if (isRight) {
            s.score++;
            btnElem.classList.add('right');
            sfx.correct();
            triggerConfetti();
            fbBox.innerHTML = `
                <div class="mw-feedback-banner good">
                    🎉 أحسنتِ يا ميرنا! كلمة «${q.text}» تدل على <b>${q.label}</b>!
                </div>`;
            speak(`أحسنتِ يا ميرنا، ${q.text} تدل على ${q.label}`);
        } else {
            btnElem.classList.add('wrong');
            sfx.wrong();
            fbBox.innerHTML = `
                <div class="mw-feedback-banner bad">
                    💡 تذكري يا ميرنا: «${q.text}» تدل على <b>${q.label}</b>!
                </div>`;
            speak(`${q.text} تدل على ${q.label}`);
        }

        const isLast = (s.index === s.questions.length - 1);
        nextBox.innerHTML = `
            <div class="mw-next-btn-wrap">
                <button class="mw-next-btn" onclick="PluralFactory.nextEagle()">${isLast ? 'عرض النتيجة 🏁' : 'الكلمة التالية ←'}</button>
            </div>`;
    };

    const nextEagle = () => {
        const s = currentSession;
        s.index++;
        if (s.index >= s.questions.length) {
            finishStation('eagle', s.score, s.questions.length);
        } else {
            renderEagleQuestion();
        }
    };

    // ── STATION 2: MAGIC WAND (عصا التكبير السحرية) ──
    const startMagicWand = () => {
        clearTimers();
        const pool = shuffle(VOCAB).slice(0, 8);
        currentSession = {
            stationId: 'wand',
            questions: pool,
            index: 0,
            score: 0,
            revealed: false,
            locked: false
        };
        renderWandQuestion();
    };

    const renderWandQuestion = () => {
        const s = currentSession;
        const item = s.questions[s.index];
        s.revealed = false;
        s.locked = false;
        const progressPct = ((s.index) / s.questions.length) * 100;

        // Create 3 choice bubbles: correct plural + 2 wrong plurals from other items
        const wrongChoices = shuffle(VOCAB.filter(v => v.s !== item.s)).slice(0, 2).map(v => ({ text: v.p, emoji: v.pe, isCorrect: false }));
        const choices = shuffle([
            { text: item.p, emoji: item.pe, isCorrect: true },
            ...wrongChoices
        ]);
        s.currentChoices = choices;

        renderShell(`
            ${renderTopBar('🪄 المحطة ٢: عصا التكبير السحرية', 'PluralFactory.home()', `<span class="mw-score-badge">⭐ ${s.score} / ${s.questions.length}</span>`)}
            <div class="mw-progress-wrap">
                <div class="mw-progress-fill" style="width: ${progressPct}%"></div>
                <div class="mw-progress-text">الكلمة ${s.index + 1} من ${s.questions.length}</div>
            </div>
            <div class="mw-wand-stage">
                <div style="font-weight: 800; color: #475569; font-size: 1.15rem; margin-bottom: 14px;">
                    المسي الصندوق السحري بالعصا ليكشف لكِ جمع الكلمة! ✨
                </div>
                <div class="mw-crystal-box" id="mw-crystal-box">
                    <div style="font-size: 3.8rem; line-height: 1.1;">${item.e}</div>
                    <div style="font-family: 'Amiri', 'Cairo', serif; font-size: 2.6rem; font-weight: 800; color: #6b21a8;">${item.s}</div>
                    <div style="font-size: 0.85rem; font-weight: 700; color: #9333ea;">(مُفْرَد: شَيْءٌ وَاحِدٌ)</div>
                </div>
                <div>
                    <button class="mw-wand-action-btn" id="mw-wand-trigger" onclick="PluralFactory.revealWandBubbles()">
                        <span>🪄</span> المسي بالعصا السحرية!
                    </button>
                </div>
                <div id="mw-bubbles-area" style="min-height: 110px;"></div>
                <div id="mw-feedback"></div>
                <div id="mw-next-btn"></div>
            </div>
        `);
        speak(item.s);
    };

    const revealWandBubbles = () => {
        const s = currentSession;
        if (!s || s.revealed) return;
        s.revealed = true;
        sfx.magic();
        triggerConfetti(['✨', '💫', '🪄']);

        const trigBtn = root.querySelector('#mw-wand-trigger');
        if (trigBtn) {
            trigBtn.disabled = true;
            trigBtn.style.opacity = '0.6';
        }

        const area = root.querySelector('#mw-bubbles-area');
        area.innerHTML = `
            <div style="font-weight: 800; color: #6b21a8; font-size: 1.15rem; margin-bottom: 12px; animation: mwCardPop 0.3s both;">
                تطايرت الفقاعات! أيّ فقاعة تحوي <b>جمع</b> كلمة «${s.questions[s.index].s}»؟
            </div>
            <div class="mw-bubbles-grid">
                ${s.currentChoices.map(c => `
                    <button class="mw-bubble-opt" data-correct="${c.isCorrect}" onclick="PluralFactory.pickWandBubble(this)">
                        <span>${c.emoji}</span>
                        <span>${c.text}</span>
                    </button>
                `).join('')}
            </div>`;
    };

    const pickWandBubble = (btnElem) => {
        const s = currentSession;
        if (!s || s.locked) return;
        s.locked = true;
        const item = s.questions[s.index];
        const isRight = (btnElem.dataset.correct === 'true');
        const fbBox = root.querySelector('#mw-feedback');
        const nextBox = root.querySelector('#mw-next-btn');

        if (isRight) {
            s.score++;
            btnElem.classList.add('right');
            sfx.win();
            triggerConfetti();

            // Transform crystal box to show multiplied items
            const crystalBox = root.querySelector('#mw-crystal-box');
            if (crystalBox) {
                crystalBox.innerHTML = `
                    <div class="mw-multiplied-emojis">${item.pe}</div>
                    <div style="font-family: 'Amiri', 'Cairo', serif; font-size: 2.8rem; font-weight: 900; color: #15803d;">${item.p}</div>
                    <div style="font-size: 0.95rem; font-weight: 800; color: #166534;">🎉 ${item.s} وَاحِدٌ ... صَارَ ${item.p} كَثِيرَةً!</div>
                `;
                crystalBox.style.borderColor = '#22c55e';
                crystalBox.style.background = 'linear-gradient(135deg, #f0fdf4, #dcfce7)';
            }

            fbBox.innerHTML = `
                <div class="mw-feedback-banner good">
                    ✨ رائع يا ميرنا! جمع «${item.s}» هو <b>«${item.p}»</b>!
                </div>`;
            speak(`${item.s} واحد، صار ${item.p} كثيرة! أحسنتِ يا ميرنا!`);
        } else {
            btnElem.classList.add('wrong');
            sfx.wrong();
            fbBox.innerHTML = `
                <div class="mw-feedback-banner bad">
                    💡 انتبهي يا ميرنا: جمع «${item.s}» هو <b>«${item.p}»</b>.
                </div>`;
            speak(`جمع ${item.s} هو ${item.p}`);
        }

        const isLast = (s.index === s.questions.length - 1);
        nextBox.innerHTML = `
            <div class="mw-next-btn-wrap">
                <button class="mw-next-btn" onclick="PluralFactory.nextWand()">${isLast ? 'عرض النتيجة 🏁' : 'الكلمة التالية ←'}</button>
            </div>`;
    };

    const nextWand = () => {
        const s = currentSession;
        s.index++;
        if (s.index >= s.questions.length) {
            finishStation('wand', s.score, s.questions.length);
        } else {
            renderWandQuestion();
        }
    };

    // ── STATION 3: MATCHING PAIRS (بطاقات الأصدقاء) ──
    const startMatching = () => {
        clearTimers();
        // Prepare 2 rounds of 4 pairs each = 8 matches total
        const pool = shuffle(VOCAB);
        const round1 = pool.slice(0, 4);
        const round2 = pool.slice(4, 8);

        currentSession = {
            stationId: 'match',
            rounds: [round1, round2],
            roundIndex: 0,
            score: 0,
            selectedSingular: null,
            matchedCountInRound: 0
        };
        renderMatchingRound();
    };

    const renderMatchingRound = () => {
        const s = currentSession;
        const currentPairs = s.rounds[s.roundIndex];
        s.selectedSingular = null;
        s.matchedCountInRound = 0;

        const leftPlurals = shuffle(currentPairs);

        renderShell(`
            ${renderTopBar('🃏 المحطة ٣: بطاقات الأصدقاء', 'PluralFactory.home()', `<span class="mw-score-badge">الجولة ${s.roundIndex + 1} / 2</span>`)}
            <div class="mw-match-stage">
                <div style="font-weight: 800; color: #475569; font-size: 1.15rem; margin-bottom: 14px; text-align: center;">
                    اضغطي على الكلمة في عمود <b>المفرد (اليمين)</b>، ثم اضغطي على جمعها في <b>اليسار</b>! 🔗
                </div>
                <div class="mw-match-grid">
                    <div>
                        <div class="mw-match-col-header singular">☝️ الْمُفْرَد (وَاحِد)</div>
                        <div class="mw-cards-col">
                            ${currentPairs.map(p => `
                                <button class="mw-match-card" data-type="s" data-word="${p.s}" onclick="PluralFactory.selectMatchCard('s', '${p.s}', this)">
                                    <span>${p.e}</span> <span>${p.s}</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                    <div>
                        <div class="mw-match-col-header plural">✨ الْجَمْع (كَثِير)</div>
                        <div class="mw-cards-col">
                            ${leftPlurals.map(p => `
                                <button class="mw-match-card" data-type="p" data-word="${p.p}" data-for="${p.s}" onclick="PluralFactory.selectMatchCard('p', '${p.p}', this)">
                                    <span>${p.pe}</span> <span>${p.p}</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                </div>
                <div id="mw-feedback"></div>
                <div id="mw-next-btn"></div>
            </div>
        `);
    };

    const selectMatchCard = (type, word, btnElem) => {
        const s = currentSession;
        if (!s || btnElem.classList.contains('matched')) return;

        if (type === 's') {
            // Select singular
            root.querySelectorAll('.mw-match-card[data-type="s"]').forEach(b => b.classList.remove('selected'));
            btnElem.classList.add('selected');
            s.selectedSingular = word;
            sfx.pop();
            speak(word);
        } else if (type === 'p') {
            // Try matching with selected singular
            if (!s.selectedSingular) {
                const fbBox = root.querySelector('#mw-feedback');
                fbBox.innerHTML = `<div class="mw-feedback-banner bad">👆 اختاري كلمة من عمود المفرد (اليمين) أولاً!</div>`;
                return;
            }

            const expectedSingular = btnElem.dataset.for;
            const singularBtn = root.querySelector(`.mw-match-card[data-type="s"][data-word="${s.selectedSingular}"]`);

            if (expectedSingular === s.selectedSingular) {
                // Correct match!
                s.score++;
                s.matchedCountInRound++;
                sfx.correct();
                triggerConfetti(['✨', '💖', '⭐']);

                btnElem.classList.add('matched');
                btnElem.disabled = true;
                if (singularBtn) {
                    singularBtn.classList.remove('selected');
                    singularBtn.classList.add('matched');
                    singularBtn.disabled = true;
                }

                const fbBox = root.querySelector('#mw-feedback');
                fbBox.innerHTML = `
                    <div class="mw-feedback-banner good">
                        🎉 ممتاز! «${s.selectedSingular}» توأمها «${word}»!
                    </div>`;
                speak(`${s.selectedSingular} جمعها ${word}`);
                s.selectedSingular = null;

                // Check if round complete
                if (s.matchedCountInRound >= 4) {
                    const isLastRound = (s.roundIndex === s.rounds.length - 1);
                    const nextBox = root.querySelector('#mw-next-btn');
                    nextBox.innerHTML = `
                        <div class="mw-next-btn-wrap">
                            <button class="mw-next-btn" onclick="PluralFactory.nextMatchRound()">
                                ${isLastRound ? 'عرض النتيجة 🏁' : 'الجولة التالية ←'}
                            </button>
                        </div>`;
                }
            } else {
                // Wrong match
                sfx.wrong();
                btnElem.classList.add('wrong');
                later(() => btnElem.classList.remove('wrong'), 800);
                const fbBox = root.querySelector('#mw-feedback');
                fbBox.innerHTML = `
                    <div class="mw-feedback-banner bad">
                        🤔 «${word}» ليس جمع «${s.selectedSingular}». ابحثي عن الجمع الصحيح!
                    </div>`;
            }
        }
    };

    const nextMatchRound = () => {
        const s = currentSession;
        s.roundIndex++;
        if (s.roundIndex >= s.rounds.length) {
            finishStation('match', s.score, 8);
        } else {
            renderMatchingRound();
        }
    };

    // ── STATION 4: STORY SENTENCES (حكايات ميرنا) ──
    const startSentences = () => {
        clearTimers();
        const questions = shuffle(STORY_SENTENCES).slice(0, 8);
        currentSession = {
            stationId: 'sentences',
            questions,
            index: 0,
            score: 0,
            locked: false
        };
        renderSentenceQuestion();
    };

    const renderSentenceQuestion = () => {
        const s = currentSession;
        const q = s.questions[s.index];
        s.locked = false;
        const progressPct = ((s.index) / s.questions.length) * 100;

        const choices = shuffle([
            { text: q.correct, isCorrect: true },
            { text: q.wrong, isCorrect: false }
        ]);

        renderShell(`
            ${renderTopBar('📖 المحطة ٤: حكايات ميرنا', 'PluralFactory.home()', `<span class="mw-score-badge">⭐ ${s.score} / ${s.questions.length}</span>`)}
            <div class="mw-progress-wrap">
                <div class="mw-progress-fill" style="width: ${progressPct}%"></div>
                <div class="mw-progress-text">الجملة ${s.index + 1} من ${s.questions.length}</div>
            </div>
            <div class="mw-sentence-card">
                <div class="mw-sentence-scene">${q.scene}</div>
                <div class="mw-sentence-box">
                    ${q.textBefore}<span class="mw-sentence-blank" id="mw-blank">..........</span>${q.textAfter}
                </div>
                <div style="font-weight: 800; color: #475569; font-size: 1.15rem; margin-bottom: 14px;">
                    ما الكلمة المناسبة لملء الفراغ؟
                </div>
                <div class="mw-choices-row">
                    ${choices.map(c => `
                        <button class="mw-choice-btn" data-correct="${c.isCorrect}" onclick="PluralFactory.answerSentence(this, '${c.text}')">
                            ${c.text}
                        </button>
                    `).join('')}
                </div>
                <div id="mw-feedback"></div>
                <div id="mw-next-btn"></div>
            </div>
        `);
    };

    const answerSentence = (btnElem, chosenText) => {
        const s = currentSession;
        if (!s || s.locked) return;
        s.locked = true;
        const q = s.questions[s.index];
        const isRight = (btnElem.dataset.correct === 'true');
        const fbBox = root.querySelector('#mw-feedback');
        const nextBox = root.querySelector('#mw-next-btn');
        const blank = root.querySelector('#mw-blank');

        if (isRight) {
            s.score++;
            btnElem.classList.add('right');
            sfx.correct();
            triggerConfetti();

            if (blank) {
                blank.textContent = chosenText;
                blank.style.color = '#15803d';
                blank.style.borderBottomColor = '#15803d';
            }

            fbBox.innerHTML = `
                <div class="mw-feedback-banner good">
                    🎉 ممتازة يا ميرنا! ${q.why}
                </div>`;
            speak(`${q.textBefore} ${q.correct} ${q.textAfter}`);
        } else {
            btnElem.classList.add('wrong');
            sfx.wrong();
            fbBox.innerHTML = `
                <div class="mw-feedback-banner bad">
                    💡 الصواب هو: <b>${q.correct}</b>. ${q.why}
                </div>`;
            speak(q.why);
        }

        const isLast = (s.index === s.questions.length - 1);
        nextBox.innerHTML = `
            <div class="mw-next-btn-wrap">
                <button class="mw-next-btn" onclick="PluralFactory.nextSentence()">${isLast ? 'عرض النتيجة 🏁' : 'الجملة التالية ←'}</button>
            </div>`;
    };

    const nextSentence = () => {
        const s = currentSession;
        s.index++;
        if (s.index >= s.questions.length) {
            finishStation('sentences', s.score, s.questions.length);
        } else {
            renderSentenceQuestion();
        }
    };

    // ── STATION 5: GRAND QUIZ (تحدي التاج الذهبي) ──
    const startGrandQuiz = () => {
        clearTimers();
        // Generate 10 mixed questions from all stations:
        // 3 Eagle Eye, 3 Wand Plural finding, 4 Sentence completions
        const eagleQs = shuffle(VOCAB).slice(0, 3).map(v => {
            const isP = Math.random() > 0.5;
            return {
                type: 'eagle',
                title: 'هل هذه الكلمة مفرد (واحد) أم جمع (كثير)؟',
                text: isP ? v.p : v.s,
                emoji: isP ? v.pe : v.e,
                correctVal: isP,
                label: isP ? 'جمع (كثير)' : 'مفرد (واحد)'
            };
        });

        const wandQs = shuffle(VOCAB).slice(3, 6).map(v => {
            const wrongs = shuffle(VOCAB.filter(x => x.s !== v.s)).slice(0, 2).map(x => x.p);
            const choices = shuffle([v.p, ...wrongs]);
            return {
                type: 'plural',
                title: `ما هو جمع كلمة «${v.s}»؟`,
                word: v.s,
                emoji: v.e,
                correct: v.p,
                choices
            };
        });

        const sentenceQs = shuffle(STORY_SENTENCES).slice(0, 4).map(st => ({
            type: 'sentence',
            title: 'أكملي الجملة بالكلمة المناسبة:',
            scene: st.scene,
            textBefore: st.textBefore,
            textAfter: st.textAfter,
            correct: st.correct,
            wrong: st.wrong,
            why: st.why
        }));

        const quizList = shuffle([...eagleQs, ...wandQs, ...sentenceQs]);

        currentSession = {
            stationId: 'quiz',
            questions: quizList,
            index: 0,
            score: 0,
            locked: false
        };
        renderQuizQuestion();
    };

    const renderQuizQuestion = () => {
        const s = currentSession;
        const q = s.questions[s.index];
        s.locked = false;
        const progressPct = ((s.index) / s.questions.length) * 100;

        let contentHtml = '';

        if (q.type === 'eagle') {
            contentHtml = `
                <div class="mw-word-display">
                    <div class="mw-word-emoji-big">${q.emoji}</div>
                    <div class="mw-word-text">${q.text}</div>
                </div>
                <div class="mw-buckets-row">
                    <button class="mw-bucket-btn one" onclick="PluralFactory.answerQuizOption(false, this)">
                        <span class="mw-bucket-ico">☝️</span>
                        <span class="mw-bucket-label">شَيْءٌ وَاحِدٌ</span>
                        <span class="mw-bucket-sub">(مُفْرَد)</span>
                    </button>
                    <button class="mw-bucket-btn many" onclick="PluralFactory.answerQuizOption(true, this)">
                        <span class="mw-bucket-ico">👨‍👩‍👧‍👦✨</span>
                        <span class="mw-bucket-label">كَثِير / جَمَاعَة</span>
                        <span class="mw-bucket-sub">(جَمْع)</span>
                    </button>
                </div>
            `;
        } else if (q.type === 'plural') {
            contentHtml = `
                <div class="mw-crystal-box" style="margin-bottom: 20px;">
                    <div style="font-size: 3.5rem;">${q.emoji}</div>
                    <div style="font-family: 'Amiri', 'Cairo', serif; font-size: 2.6rem; font-weight: 800; color: #6b21a8;">${q.word}</div>
                </div>
                <div class="mw-bubbles-grid">
                    ${q.choices.map(c => `
                        <button class="mw-bubble-opt" onclick="PluralFactory.answerQuizOption('${esc(c)}', this)">
                            <span>${c}</span>
                        </button>
                    `).join('')}
                </div>
            `;
        } else if (q.type === 'sentence') {
            const choices = shuffle([q.correct, q.wrong]);
            contentHtml = `
                <div class="mw-sentence-scene">${q.scene}</div>
                <div class="mw-sentence-box">
                    ${q.textBefore}<span class="mw-sentence-blank" id="mw-quiz-blank">..........</span>${q.textAfter}
                </div>
                <div class="mw-choices-row">
                    ${choices.map(c => `
                        <button class="mw-choice-btn" onclick="PluralFactory.answerQuizOption('${esc(c)}', this)">
                            ${c}
                        </button>
                    `).join('')}
                </div>
            `;
        }

        renderShell(`
            ${renderTopBar('👑 المحطة ٥: تحدي التاج الذهبي', 'PluralFactory.home()', `<span class="mw-score-badge">⭐ ${s.score} / ${s.questions.length}</span>`)}
            <div class="mw-progress-wrap">
                <div class="mw-progress-fill" style="width: ${progressPct}%"></div>
                <div class="mw-progress-text">السؤال ${s.index + 1} من ${s.questions.length}</div>
            </div>
            <div class="mw-sentence-card">
                <div style="font-weight: 800; color: #475569; font-size: 1.25rem; margin-bottom: 16px;">
                    ${q.title}
                </div>
                ${contentHtml}
                <div id="mw-feedback"></div>
                <div id="mw-next-btn"></div>
            </div>
        `);
    };

    const answerQuizOption = (val, btnElem) => {
        const s = currentSession;
        if (!s || s.locked) return;
        s.locked = true;
        const q = s.questions[s.index];
        let isRight = false;
        let rightAnswerText = '';

        if (q.type === 'eagle') {
            isRight = (val === q.correctVal);
            rightAnswerText = q.label;
        } else if (q.type === 'plural') {
            isRight = (val === q.correct);
            rightAnswerText = q.correct;
        } else if (q.type === 'sentence') {
            isRight = (val === q.correct);
            rightAnswerText = q.correct;
            const blank = root.querySelector('#mw-quiz-blank');
            if (blank && isRight) {
                blank.textContent = q.correct;
                blank.style.color = '#15803d';
            }
        }

        const fbBox = root.querySelector('#mw-feedback');
        const nextBox = root.querySelector('#mw-next-btn');

        if (isRight) {
            s.score++;
            btnElem.classList.add('right');
            sfx.correct();
            triggerConfetti();
            fbBox.innerHTML = `
                <div class="mw-feedback-banner good">
                    🎉 إجابة صحيحة وذكية يا ميرنا! 
                </div>`;
            speak('أحسنتِ يا ميرنا، إجابة ممتازة!');
        } else {
            btnElem.classList.add('wrong');
            sfx.wrong();
            fbBox.innerHTML = `
                <div class="mw-feedback-banner bad">
                    💡 الإجابة الصحيحة هي: <b>${rightAnswerText}</b>.
                </div>`;
            speak(`الإجابة الصحيحة هي ${rightAnswerText}`);
        }

        const isLast = (s.index === s.questions.length - 1);
        nextBox.innerHTML = `
            <div class="mw-next-btn-wrap">
                <button class="mw-next-btn" onclick="PluralFactory.nextQuiz()">${isLast ? 'تتويج بطلة لغتي 🏆' : 'السؤال التالي ←'}</button>
            </div>`;
    };

    const nextQuiz = () => {
        const s = currentSession;
        s.index++;
        if (s.index >= s.questions.length) {
            finishStation('quiz', s.score, s.questions.length);
        } else {
            renderQuizQuestion();
        }
    };

    // ── RESULT & CERTIFICATE ──
    const finishStation = (stationId, score, maxScore) => {
        const pct = score / maxScore;
        const starsEarned = pct >= 0.85 ? 3 : (pct >= 0.65 ? 2 : (pct >= 0.45 ? 1 : 0));

        // Save progress
        const p = getProgress();
        p.stars[stationId] = Math.max(p.stars[stationId] || 0, starsEarned);
        p.totalPoints = (p.totalPoints || 0) + score;
        saveProgress(p);

        sfx.win();
        triggerConfetti(['🎉', '⭐', '🏆', '👑', '💖', '🌸']);

        const isQuiz = (stationId === 'quiz');

        let certHtml = '';
        if (isQuiz && starsEarned >= 2) {
            certHtml = `
                <div class="mw-royal-certificate">
                    <div class="mw-cert-crown">👑</div>
                    <div class="mw-cert-heading">وِسَامُ التَّمَيُّزِ اللُّغَوِيِّ</div>
                    <div class="mw-cert-subheading">يُهْدَى بِكُلِّ فَخْرٍ وَاعْتِزَازٍ إِلَى الطَّبِيبَةِ الصَّغِيرَةِ</div>
                    <div class="mw-cert-name">مِيرْنَا</div>
                    <div class="mw-cert-body">
                        لإِتْقَانِهَا دَرْسَ <b>(الْمُفْرَدِ وَالْجَمْعِ)</b> لِلصَّفِّ الثَّالِثِ الابْتِدَائِيِّ بامتيازٍ وَذَكَاءٍ رَفِيعٍ! 🌸✨
                    </div>
                    <div style="font-size: 2.5rem; letter-spacing: 4px;">⭐⭐⭐</div>
                </div>`;
            speak('مبارك يا دكتورة ميرنا، لقد نلتِ وسام التميز اللغوي في المفرد والجمع!');
        }

        renderShell(`
            ${renderTopBar('🏁 نتيجة التحدي')}
            <div class="mw-result-card">
                <div class="mw-result-trophy">${starsEarned === 3 ? '🏆' : (starsEarned >= 1 ? '🥈' : '🌱')}</div>
                <div class="mw-result-title">
                    ${starsEarned === 3 ? 'إنجاز باهر وممتاز يا ميرنا!' : (starsEarned >= 1 ? 'عمل رائع وجميل جداً!' : 'بداية طيبة، حاولي مجدداً!')}
                </div>
                <div class="mw-result-stars-strip">${renderStars(starsEarned)}</div>
                <div class="mw-result-text">
                    حصلتِ على <b>${score}</b> من أصل <b>${maxScore}</b> في هذه المحطة!
                </div>
                ${certHtml}
                <div class="mw-actions-row">
                    <button class="mw-btn-primary" onclick="PluralFactory.openStation('${stationId}')">🔁 إعادة هذه المحطة</button>
                    <button class="mw-btn-ghost" onclick="PluralFactory.home()">🏡 العودة للمحطات الرئيسية</button>
                </div>
            </div>
        `);
    };

    // ── PUBLIC DISPATCHER ──
    const openStation = (id) => {
        if (id === 'eagle') startEagleEye();
        else if (id === 'wand') startMagicWand();
        else if (id === 'match') startMatching();
        else if (id === 'sentences') startSentences();
        else if (id === 'quiz') startGrandQuiz();
        else home();
    };

    const init = (container) => {
        root = container || document.getElementById('plural-factory-container');
        if (!root) return;
        try {
            if (window.speechSynthesis) window.speechSynthesis.getVoices();
        } catch (e) {
            // ignore
        }
        home();
    };

    const cleanup = () => {
        clearTimers();
        try {
            if (window.speechSynthesis) window.speechSynthesis.cancel();
        } catch (e) {
            // ignore
        }
        if (root) root.innerHTML = '';
        currentSession = null;
    };

    return {
        init,
        cleanup,
        home,
        openStation,
        answerEagle,
        nextEagle,
        revealWandBubbles,
        pickWandBubble,
        nextWand,
        selectMatchCard,
        nextMatchRound,
        answerSentence,
        nextSentence,
        answerQuizOption,
        nextQuiz
    };

})();

window.PluralFactory = PluralFactory;
