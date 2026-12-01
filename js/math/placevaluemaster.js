// ============================================================
// مملكة الخانات والقيمة المكانية — Place Value Master
// Progressive Learning Module for Mirna:
// 3 خانات (آحاد، عشرات، مئات)
// ثم 4 خانات (دخول آحاد الألوف)
// ثم 5 خانات (عشرات الألوف)
// ثم 6 خانات (مئات الألوف الكاملة)
// ============================================================

const PlaceValueMaster = (() => {

    // Definition of the 6 place values in order (0: Ones -> 5: Hundred Thousands)
    const PLACES = [
        {
            index: 0,
            key: 'ones',
            id: 'o',
            name: 'الآحاد',
            cleanName: 'آحاد',
            family: 'عائلة الوحدات 🏠',
            familyKey: 'units',
            zeros: 0,
            multiplier: 1,
            colorClass: 'pv-col-o',
            ruleClass: 'rule-o',
            desc: 'أول خانة على اليمين. قيمتها تساوي الرقم نفسه تماماً دون أي أصفار.',
            exampleDesc: 'إذا كان الرقم 7 في الآحاد، فقيمته المنزلية هي 7.',
            trick: 'الآحاد حرة طليقة بلا أي أصفار! الرقم يظل كما هو.',
            speech: 'خانة الآحاد، لا أصفار لها، قيمتها نفس الرقم.'
        },
        {
            index: 1,
            key: 'tens',
            id: 't',
            name: 'العشرات',
            cleanName: 'عشرات',
            family: 'عائلة الوحدات 🏠',
            familyKey: 'units',
            zeros: 1,
            multiplier: 10,
            colorClass: 'pv-col-t',
            ruleClass: 'rule-t',
            desc: 'الخانة الثانية من اليمين. نضع أمام الرقم صفراً واحداً (0) على يمينه.',
            exampleDesc: 'إذا كان الرقم 7 في العشرات، فقيمته المنزلية هي 70.',
            trick: 'العشرات تعني صفراً واحداً على يمين الرقم (0)!',
            speech: 'خانة العشرات، نضع أمام الرقم صفراً واحداً على اليمين.'
        },
        {
            index: 2,
            key: 'hundreds',
            id: 'h',
            name: 'المئات',
            cleanName: 'مئات',
            family: 'عائلة الوحدات 🏠',
            familyKey: 'units',
            zeros: 2,
            multiplier: 100,
            colorClass: 'pv-col-h',
            ruleClass: 'rule-h',
            desc: 'الخانة الثالثة من اليمين (آخر منازل عائلة الوحدات). نضع أمامه صفرين (00).',
            exampleDesc: 'إذا كان الرقم 7 في المئات، فقيمته المنزلية هي 700.',
            trick: 'المئات تعني صفرين على يمين الرقم (00)!',
            speech: 'خانة المئات، نضع أمام الرقم صفرين على اليمين.'
        },
        {
            index: 3,
            key: 'thousands',
            id: 'th',
            name: 'آحاد الألوف',
            cleanName: 'آحاد الألوف',
            family: 'عائلة الألوف 🏰',
            familyKey: 'thousands',
            zeros: 3,
            multiplier: 1000,
            colorClass: 'pv-col-th',
            ruleClass: 'rule-th',
            desc: 'الخانة الرابعة من اليمين (أول منازل عائلة الألوف الملكية). نضع أمامه 3 أصفار.',
            exampleDesc: 'إذا كان الرقم 7 في آحاد الألوف، فقيمته المنزلية هي 7,000.',
            trick: 'عائلة الألوف تبدأ هنا بثلاثة أصفار (000)!',
            speech: 'خانة آحاد الألوف، أول منازل عائلة الألوف ولها ثلاثة أصفار.'
        },
        {
            index: 4,
            key: 'tenthousands',
            id: 'tt',
            name: 'عشرات الألوف',
            cleanName: 'عشرات الألوف',
            family: 'عائلة الألوف 🏰',
            familyKey: 'thousands',
            zeros: 4,
            multiplier: 10000,
            colorClass: 'pv-col-tt',
            ruleClass: 'rule-tt',
            desc: 'الخانة الخامسة من اليمين (ثاني منازل الألوف). عشرات (0) + ألوف (000) = 4 أصفار.',
            exampleDesc: 'إذا كان الرقم 7 في عشرات الألوف، فقيمته المنزلية هي 70,000.',
            trick: 'عشرات (صفر) + ألوف (3 أصفار) = 4 أصفار على اليمين (0000)!',
            speech: 'خانة عشرات الألوف، عشرات مع ألوف تعطي أربعة أصفار.'
        },
        {
            index: 5,
            key: 'hundredthousands',
            id: 'ht',
            name: 'مئات الألوف',
            cleanName: 'مئات الألوف',
            family: 'عائلة الألوف 🏰',
            familyKey: 'thousands',
            zeros: 5,
            multiplier: 100000,
            colorClass: 'pv-col-ht',
            ruleClass: 'rule-ht',
            desc: 'الخانة السادسة من اليمين (حارس عائلة الألوف الأكبر). مئات (00) + ألوف (000) = 5 أصفار.',
            exampleDesc: 'إذا كان الرقم 7 في مئات الألوف، فقيمته المنزلية هي 700,000.',
            trick: 'مئات (صفرين) + ألوف (3 أصفار) = 5 أصفار على اليمين (00000)!',
            speech: 'خانة مئات الألوف، مئات مع ألوف تعطي خمسة أصفار كاملة.'
        }
    ];

    // Progressive learning stages definition (3, 4, 5, 6 digits)
    const STAGES = {
        3: {
            id: 3,
            name: 'المرحلة 1: (3 خانات)',
            shortName: '٣ خانات',
            subtitle: 'عائلة الوحدات (آحاد، عشرات، مئات)',
            icon: '🥉',
            places: [2, 1, 0], // LTR: Hundreds, Tens, Ones
            presets: [
                { label: 'مثال 1: 542 (آحاد وعشرات ومئات)', digits: [5, 4, 2] },
                { label: 'مثال 2: 703 (مع صفر في العشرات)', digits: [7, 0, 3] },
                { label: 'مثال 3: 890 (مع صفر في الآحاد)', digits: [8, 9, 0] },
                { label: 'مثال 4: 954 (أرقام متتالية)', digits: [9, 5, 4] },
                { label: 'مثال 5: 333 (نفس الرقم لاكتشاف اختلاف القيمة!)', digits: [3, 3, 3] }
            ]
        },
        4: {
            id: 4,
            name: 'المرحلة 2: (4 خانات)',
            shortName: '٤ خانات',
            subtitle: 'دخول عائلة الألوف (آحاد الألوف + الوحدات)',
            icon: '🥈',
            places: [3, 2, 1, 0], // LTR: Thousands, Hundreds, Tens, Ones
            presets: [
                { label: 'مثال 1: 4,816 (آحاد الألوف مع الوحدات)', digits: [4, 8, 1, 6] },
                { label: 'مثال 2: 7,040 (مع أصفار في المنازل)', digits: [7, 0, 4, 0] },
                { label: 'مثال 3: 5,678 (متسلسلة شيقة)', digits: [5, 6, 7, 8] },
                { label: 'مثال 4: 9,004 (تحدي الأصفار الداخلية)', digits: [9, 0, 0, 4] },
                { label: 'مثال 5: 4,444 (أربعة أربعات!)', digits: [4, 4, 4, 4] }
            ]
        },
        5: {
            id: 5,
            name: 'المرحلة 3: (5 خانات)',
            shortName: '٥ خانات',
            subtitle: 'عشرات الألوف وآحاد الألوف والوحدات',
            icon: '🥇',
            places: [4, 3, 2, 1, 0], // LTR: Ten-Thousands down to Ones
            presets: [
                { label: 'مثال 1: 24,816 (عشرات الألوف)', digits: [2, 4, 8, 1, 6] },
                { label: 'مثال 2: 70,940 (مع صفر في آحاد الألوف)', digits: [7, 0, 9, 4, 0] },
                { label: 'مثال 3: 45,678 (أرقام متتابعة)', digits: [4, 5, 6, 7, 8] },
                { label: 'مثال 4: 90,204 (أصفار متفرقة)', digits: [9, 0, 2, 0, 4] },
                { label: 'مثال 5: 55,555 (خمس خمسات!)', digits: [5, 5, 5, 5, 5] }
            ]
        },
        6: {
            id: 6,
            name: 'المرحلة 4: (6 خانات)',
            shortName: '٦ خانات',
            subtitle: 'مئات الألوف الكاملة (العائلتان الملكيتان)',
            icon: '👑',
            places: [5, 4, 3, 2, 1, 0], // LTR: Hundred-Thousands down to Ones
            presets: [
                { label: 'مثال 1: 524,816 (كل الخانات الست)', digits: [5, 2, 4, 8, 1, 6] },
                { label: 'مثال 2: 703,940 (أصفار المنازل)', digits: [7, 0, 3, 9, 4, 0] },
                { label: 'مثال 3: 345,678 (متسلسلة ملكية)', digits: [3, 4, 5, 6, 7, 8] },
                { label: 'مثال 4: 950,204 (أصفار داخلية)', digits: [9, 5, 0, 2, 0, 4] },
                { label: 'مثال 5: 666,666 (ست ستات!)', digits: [6, 6, 6, 6, 6, 6] }
            ]
        }
    };

    // Application state
    let state = {
        digitCount: 3, // Default starts at 3 digits as requested!
        currentMode: 'lab', // 'lab' | 'quiz_names' | 'quiz_values' | 'quiz_find' | 'rules'
        labDigits: [5, 4, 2], // Initial 3-digit array
        selectedPlaceIndex: 2, // Highest place index for 3 digits (Hundreds = 2)
        score: 0,
        stars: 0,
        quiz: {
            roundIndex: 0,
            totalRounds: 8,
            currentQuestion: null,
            answered: false,
            score: 0
        }
    };

    function getContainer() {
        return document.getElementById('place-value-container');
    }

    // Helper: format number with commas (e.g. 524,816)
    function formatNumberWithCommas(num) {
        return Number(num).toLocaleString('en-US');
    }

    // Dynamic mapping between array position (0..digitCount-1) and Place Index (0..5)
    // Pos 0 in array is the HIGHEST active place (digitCount - 1)
    // Pos (digitCount - 1) is always Ones (index 0)
    function posToPlaceIndex(pos) {
        return (state.digitCount - 1) - pos;
    }

    function placeIndexToPos(placeIdx) {
        return (state.digitCount - 1) - placeIdx;
    }

    // Speech helper for Arabic narration
    function speakArabic(text) {
        if (typeof Utils !== 'undefined' && typeof Utils.speakArabic === 'function') {
            Utils.speakArabic(text, { rate: 0.92, pitch: 1.05 });
            return;
        }
        if (!('speechSynthesis' in window)) return;
        try {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'ar-SA';
            utterance.rate = 0.92;
            utterance.pitch = 1.05;
            window.speechSynthesis.speak(utterance);
        } catch (e) {
            console.warn('Speech synthesis error:', e);
        }
    }

    // Initialize module
    function init() {
        // Hide global top bar and progress bar for full immersion
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';

        let savedStars = 0, savedScore = 0, savedCount = 3;
        try {
            savedStars = parseInt(localStorage.getItem('mirna_pv_stars') || '0', 10);
            savedScore = parseInt(localStorage.getItem('mirna_pv_score') || '0', 10);
            savedCount = parseInt(localStorage.getItem('mirna_pv_digit_count') || '3', 10);
        } catch (e) {}
        state.stars = Number.isFinite(savedStars) && savedStars >= 0 ? savedStars : 0;
        state.score = Number.isFinite(savedScore) && savedScore >= 0 ? savedScore : 0;
        state.digitCount = (savedCount >= 3 && savedCount <= 6) ? savedCount : 3;

        const stage = STAGES[state.digitCount];
        state.labDigits = [...stage.presets[0].digits];
        state.selectedPlaceIndex = state.digitCount - 1; // start by selecting highest place
        state.currentMode = 'lab';

        render();
    }

    function cleanup() {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'flex';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'block';
    }

    // Change stage (3, 4, 5, or 6 cells)
    function setDigitCount(newCount) {
        if (!STAGES[newCount]) return;
        state.digitCount = newCount;
        try { localStorage.setItem('mirna_pv_digit_count', String(newCount)); } catch (e) {}

        const stage = STAGES[newCount];
        state.labDigits = [...stage.presets[0].digits];
        state.selectedPlaceIndex = newCount - 1;

        if (state.currentMode === 'quiz_names' || state.currentMode === 'quiz_values' || state.currentMode === 'quiz_find') {
            startQuizRound();
        } else {
            render();
        }

        speakArabic(`مرحباً بكِ في مرحلة ${newCount} خانات`);
    }

    // Advance to next stage upon mastering current one
    function advanceStage() {
        if (state.digitCount < 6) {
            setDigitCount(state.digitCount + 1);
        } else {
            startQuizRound();
        }
    }

    // Main render router
    function render() {
        const container = getContainer();
        if (!container) return;

        const count = state.digitCount;

        container.innerHTML = `
            <div class="pv-container">
                <!-- Top Navigation & Stats Bar -->
                <div class="pv-top-bar">
                    <button class="pv-back-btn" onclick="app.exitPlaceValueGame()">
                        <span>🔙</span> <span class="pv-back-text">العودة لعوالم الرياضيات</span>
                    </button>
                    <div class="pv-stats-pill">
                        <div class="pv-stat-item" title="النجوم الذهبية">
                            <span>⭐</span>
                            <span class="pv-stat-num" id="pv-total-stars">${state.stars}</span>
                        </div>
                        <div class="pv-stat-item" title="الإجابات الصحيحة">
                            <span>🎯</span>
                            <span class="pv-stat-num" id="pv-total-score">${state.score}</span>
                        </div>
                    </div>
                </div>

                <!-- Hero Title Card -->
                <div class="pv-hero-card">
                    <h2 class="pv-hero-title">
                        <span>🏰</span> مملكة الخانات والقيمة المكانية
                        <span class="pv-hero-badge">تعلّم متدرج وذكي لميرنا ⭐</span>
                    </h2>
                    <p class="pv-hero-desc">
                        ابدئي بتعلّم <strong>الـ 3 خانات الأولى</strong> (آحاد، عشرات، مئات) ثم تدرجي إلى <strong>٤ ثم ٥ ثم ٦ خانات</strong> لتصبحي ملكة الأرقام!
                    </p>
                </div>

                <!-- Progressive Stage Selector Bar (3, 4, 5, 6 الخانات) -->
                <div class="pv-stage-selector-bar">
                    <div class="pv-stage-label">
                        <span>🎯 مرحلة التعلّم:</span>
                    </div>
                    <div class="pv-stage-buttons">
                        <button class="pv-stage-btn ${count === 3 ? 'active' : ''}" onclick="PlaceValueMaster.setDigitCount(3)">
                            <span class="pv-stage-icon">🥉</span>
                            <div class="pv-stage-text">
                                <span class="pv-stage-title">٣ خانات (البداية)</span>
                                <span class="pv-stage-sub">عائلة الوحدات (آحاد، عشرات، مئات)</span>
                            </div>
                        </button>
                        <button class="pv-stage-btn ${count === 4 ? 'active' : ''}" onclick="PlaceValueMaster.setDigitCount(4)">
                            <span class="pv-stage-icon">🥈</span>
                            <div class="pv-stage-text">
                                <span class="pv-stage-title">٤ خانات</span>
                                <span class="pv-stage-sub">دخول الألوف (آحاد الألوف)</span>
                            </div>
                        </button>
                        <button class="pv-stage-btn ${count === 5 ? 'active' : ''}" onclick="PlaceValueMaster.setDigitCount(5)">
                            <span class="pv-stage-icon">🥇</span>
                            <div class="pv-stage-text">
                                <span class="pv-stage-title">٥ خانات</span>
                                <span class="pv-stage-sub">عشرات الألوف</span>
                            </div>
                        </button>
                        <button class="pv-stage-btn ${count === 6 ? 'active' : ''}" onclick="PlaceValueMaster.setDigitCount(6)">
                            <span class="pv-stage-icon">👑</span>
                            <div class="pv-stage-text">
                                <span class="pv-stage-title">٦ خانات (الملكية)</span>
                                <span class="pv-stage-sub">مئات الألوف الكاملة</span>
                            </div>
                        </button>
                    </div>
                </div>

                <!-- Mode Switcher Tabs -->
                <div class="pv-modes-bar" role="tablist">
                    <button class="pv-mode-tab ${state.currentMode === 'lab' ? 'active' : ''}" onclick="PlaceValueMaster.switchMode('lab')">
                        <span class="pv-mode-tab-icon">🧮</span>
                        <span class="pv-mode-tab-title">المختبر التفاعلي</span>
                    </button>
                    <button class="pv-mode-tab ${state.currentMode === 'quiz_names' ? 'active' : ''}" onclick="PlaceValueMaster.switchMode('quiz_names')">
                        <span class="pv-mode-tab-icon">🏷️</span>
                        <span class="pv-mode-tab-title">أين تسكن الخانة؟</span>
                    </button>
                    <button class="pv-mode-tab ${state.currentMode === 'quiz_values' ? 'active' : ''}" onclick="PlaceValueMaster.switchMode('quiz_values')">
                        <span class="pv-mode-tab-icon">💎</span>
                        <span class="pv-mode-tab-title">ما القيمة المنزلية؟</span>
                    </button>
                    <button class="pv-mode-tab ${state.currentMode === 'quiz_find' ? 'active' : ''}" onclick="PlaceValueMaster.switchMode('quiz_find')">
                        <span class="pv-mode-tab-icon">🎯</span>
                        <span class="pv-mode-tab-title">صائدة الخانات</span>
                    </button>
                    <button class="pv-mode-tab ${state.currentMode === 'rules' ? 'active' : ''}" onclick="PlaceValueMaster.switchMode('rules')">
                        <span class="pv-mode-tab-icon">📜</span>
                        <span class="pv-mode-tab-title">القواعد الذهبية</span>
                    </button>
                </div>

                <!-- Main Content Workspace -->
                <div class="pv-main-card" id="pv-workspace">
                    ${renderActiveMode()}
                </div>
            </div>
        `;
    }

    function switchMode(newMode) {
        state.currentMode = newMode;
        if (newMode === 'quiz_names' || newMode === 'quiz_values' || newMode === 'quiz_find') {
            startQuizRound();
        } else {
            render();
        }
    }

    function renderActiveMode() {
        switch (state.currentMode) {
            case 'lab':
                return renderLabMode();
            case 'quiz_names':
            case 'quiz_values':
            case 'quiz_find':
                return renderQuizMode();
            case 'rules':
                return renderRulesMode();
            default:
                return renderLabMode();
        }
    }

    // ============================================================
    // 1. PROGRESSIVE INTERACTIVE LAB & MAGIC ABACUS
    // ============================================================
    function renderLabMode() {
        const count = state.digitCount;
        const stage = STAGES[count];

        // Calculate total full number
        const fullNumber = state.labDigits.reduce((acc, d, i) => acc + d * Math.pow(10, (count - 1) - i), 0);

        // Active selected place
        const selectedPlace = PLACES[state.selectedPlaceIndex];
        const selectedPos = placeIndexToPos(state.selectedPlaceIndex);
        const selectedDigit = state.labDigits[selectedPos] !== undefined ? state.labDigits[selectedPos] : 0;
        const selectedValue = selectedDigit * selectedPlace.multiplier;

        // Expanded equation chunks
        const expandedChunks = state.labDigits.map((digit, pos) => {
            const placeIdx = posToPlaceIndex(pos);
            const place = PLACES[placeIdx];
            const val = digit * place.multiplier;
            return {
                valFormatted: formatNumberWithCommas(val),
                rawVal: val,
                colorClass: place.colorClass,
                placeIdx: placeIdx,
                digit: digit
            };
        });

        // Columns definition: LTR according to current stage places
        const columnsHtml = stage.places.map(placeIdx => {
            const place = PLACES[placeIdx];
            const pos = placeIndexToPos(placeIdx);
            const digit = state.labDigits[pos];
            const isSelected = state.selectedPlaceIndex === placeIdx;
            const placeValue = digit * place.multiplier;

            let discsHtml = '';
            for (let i = 0; i < digit; i++) {
                discsHtml += `<span class="pv-disc" title="${place.name}"></span>`;
            }

            return `
                <div class="pv-column-slot ${place.colorClass} ${isSelected ? 'selected' : ''}"
                     onclick="PlaceValueMaster.selectPlace(${placeIdx})"
                     title="انقري لاستكشاف خانة ${place.name}">
                    <div class="pv-col-label">${place.name}</div>
                    <button class="pv-stepper-btn" onclick="event.stopPropagation(); PlaceValueMaster.stepDigit(${pos}, 1)" title="زيادة 1">+</button>
                    <div class="pv-digit-display">${digit}</div>
                    <div class="pv-discs-container">
                        ${discsHtml}
                    </div>
                    <button class="pv-stepper-btn" onclick="event.stopPropagation(); PlaceValueMaster.stepDigit(${pos}, -1)" title="إنقاص 1">-</button>
                    <div class="pv-col-subvalue">${formatNumberWithCommas(placeValue)}</div>
                </div>
            `;
        }).join('');

        // Dynamic Families Banner
        let familiesBannerHtml = '';
        if (count === 3) {
            familiesBannerHtml = `
                <div class="pv-families-banner banner-cols-3" style="grid-template-columns: 1fr;">
                    <div class="pv-family-header-card family-units">
                        <div class="pv-family-name">🏠 عائلة الوحدات (مئات · عشرات · آحاد)</div>
                        <div class="pv-family-sub">المرحلة الأولى لميرنا: التركيز التام على أساس الأرقام المتين (حتى 999) دون تشتيت!</div>
                    </div>
                </div>
            `;
        } else if (count === 4) {
            familiesBannerHtml = `
                <div class="pv-families-banner banner-cols-4">
                    <div class="pv-family-header-card family-thousands">
                        <div class="pv-family-name">🏰 عائلة الألوف</div>
                        <div class="pv-family-sub">آحاد الألوف فقط (أول منازل الألوف مع فاصلة الآلاف)</div>
                    </div>
                    <div class="pv-family-header-card family-units">
                        <div class="pv-family-name">🏠 عائلة الوحدات</div>
                        <div class="pv-family-sub">مئات · عشرات · آحاد</div>
                    </div>
                </div>
            `;
        } else if (count === 5) {
            familiesBannerHtml = `
                <div class="pv-families-banner banner-cols-5">
                    <div class="pv-family-header-card family-thousands">
                        <div class="pv-family-name">🏰 عائلة الألوف</div>
                        <div class="pv-family-sub">عشرات الألوف (4 أصفار) · آحاد الألوف (3 أصفار)</div>
                    </div>
                    <div class="pv-family-header-card family-units">
                        <div class="pv-family-name">🏠 عائلة الوحدات</div>
                        <div class="pv-family-sub">مئات · عشرات · آحاد</div>
                    </div>
                </div>
            `;
        } else {
            familiesBannerHtml = `
                <div class="pv-families-banner banner-cols-6">
                    <div class="pv-family-header-card family-thousands">
                        <div class="pv-family-name">🏰 عائلة الألوف الكاملة</div>
                        <div class="pv-family-sub">مئات الألوف (5 أصفار) · عشرات الألوف · آحاد الألوف</div>
                    </div>
                    <div class="pv-family-header-card family-units">
                        <div class="pv-family-name">🏠 عائلة الوحدات</div>
                        <div class="pv-family-sub">مئات · عشرات · آحاد</div>
                    </div>
                </div>
            `;
        }

        return `
            <div class="pv-lab-header">
                <div class="pv-lab-title-group">
                    <h3><span>✨</span> مختبر المنازل السحرية — ${stage.name}</h3>
                    <p>غيري الأرقام بواسطة أزرار (+) و (-) وشاهدي العداد والصيغة التحليلية تتفاعل فوراً!</p>
                </div>
                <div class="pv-lab-actions">
                    <button class="pv-btn-random" onclick="PlaceValueMaster.randomizeLabNumber()">
                        <span>🎲</span> رقم عشوائي
                    </button>
                    <button class="pv-btn-voice" onclick="PlaceValueMaster.speakCurrentInspect()">
                        <span>🔊</span> اسمعي الشرح
                    </button>
                    <select class="pv-preset-select" onchange="PlaceValueMaster.applyPreset(this.value)" style="padding:8px 12px; border-radius:12px; border:1.5px solid #cbd5e1; font-family:inherit; font-weight:700; color:#334155; cursor:pointer;">
                        <option value="">💡 اختاري مثالاً نموذجياً...</option>
                        ${stage.presets.map((p, idx) => `<option value="${idx}">${p.label}</option>`).join('')}
                    </select>
                </div>
            </div>

            <!-- Families Split Banner -->
            ${familiesBannerHtml}

            <!-- Dynamic Abacus Board -->
            <div class="pv-abacus-board-wrapper">
                <div class="pv-abacus-board cols-${count}">
                    ${columnsHtml}
                </div>
            </div>

            <!-- Deep Inspection Spotlight Card -->
            <div class="pv-spotlight-card">
                <div class="pv-spotlight-info">
                    <div class="pv-spotlight-badge ${selectedPlace.colorClass}">
                        ${selectedDigit}
                    </div>
                    <div class="pv-spotlight-text">
                        <h4>الرقم ${selectedDigit} يسكن في خانة: «${selectedPlace.name}» (${selectedPlace.family})</h4>
                        <p>
                            قيمته المكانية هي: <strong style="color:#fde047; font-size:1.15rem;">${formatNumberWithCommas(selectedValue)}</strong>
                            (${selectedDigit} × ${formatNumberWithCommas(selectedPlace.multiplier)})
                        </p>
                    </div>
                </div>
                <div class="pv-spotlight-trick">
                    <strong>💡 السر الذكي لميرنا:</strong>
                    <span>${selectedPlace.trick}</span>
                </div>
            </div>

            <!-- Live Expanded Form -->
            <div class="pv-expanded-box">
                <div class="pv-expanded-label">الصيغة التحليلية للعدد (${stage.shortName}) 📐:</div>
                <div class="pv-expanded-equation">
                    ${expandedChunks.map((chunk, i) => `
                        <span class="pv-exp-chunk" style="color:var(--${chunk.colorClass.replace('pv-col-', 'pv-')}); border-color:var(--${chunk.colorClass.replace('pv-col-', 'pv-')})">
                            ${chunk.valFormatted}
                        </span>
                        ${i < expandedChunks.length - 1 ? '<span class="pv-exp-plus">+</span>' : ''}
                    `).join('')}
                    <span class="pv-exp-plus">=</span>
                    <span class="pv-exp-total">${formatNumberWithCommas(fullNumber)}</span>
                </div>
            </div>
        `;
    }

    function selectPlace(placeIdx) {
        state.selectedPlaceIndex = placeIdx;
        const workspace = document.getElementById('pv-workspace');
        if (workspace && state.currentMode === 'lab') {
            workspace.innerHTML = renderLabMode();
        }
    }

    function stepDigit(pos, delta) {
        let current = state.labDigits[pos];
        let next = current + delta;
        if (next > 9) next = 0;
        if (next < 0) next = 9;
        state.labDigits[pos] = next;
        state.selectedPlaceIndex = posToPlaceIndex(pos);

        const workspace = document.getElementById('pv-workspace');
        if (workspace && state.currentMode === 'lab') {
            workspace.innerHTML = renderLabMode();
        }
    }

    function randomizeLabNumber() {
        const count = state.digitCount;
        const digits = [Math.floor(Math.random() * 9) + 1]; // non-zero leading digit
        for (let i = 1; i < count; i++) {
            digits.push(Math.floor(Math.random() * 10));
        }
        state.labDigits = digits;
        state.selectedPlaceIndex = Math.floor(Math.random() * count);

        const workspace = document.getElementById('pv-workspace');
        if (workspace && state.currentMode === 'lab') {
            workspace.innerHTML = renderLabMode();
        }
    }

    function applyPreset(indexStr) {
        if (indexStr === '') return;
        const idx = parseInt(indexStr, 10);
        const stage = STAGES[state.digitCount];
        const preset = stage.presets[idx];
        if (preset) {
            state.labDigits = [...preset.digits];
            state.selectedPlaceIndex = state.digitCount - 1;
            const workspace = document.getElementById('pv-workspace');
            if (workspace && state.currentMode === 'lab') {
                workspace.innerHTML = renderLabMode();
            }
        }
    }

    function speakCurrentInspect() {
        const place = PLACES[state.selectedPlaceIndex];
        const pos = placeIndexToPos(state.selectedPlaceIndex);
        const digit = state.labDigits[pos] !== undefined ? state.labDigits[pos] : 0;
        const value = digit * place.multiplier;
        const text = `الرقم ${digit} في خانة ${place.name}، قيمته المنزلية هي ${value}. ${place.speech}`;
        speakArabic(text);
    }

    // ============================================================
    // 2. PROGRESSIVE QUIZ GENERATOR & RUNNER
    // ============================================================
    function startQuizRound() {
        state.quiz.roundIndex = 0;
        state.quiz.score = 0;
        nextQuestion();
    }

    function generateRandomStageDigits(count) {
        const digits = [Math.floor(Math.random() * 9) + 1];
        for (let i = 1; i < count; i++) {
            digits.push(Math.floor(Math.random() * 10));
        }
        return digits;
    }

    function buildValueChoices(targetDigit, targetPlace, activePlaces, count) {
        const correctVal = targetDigit * targetPlace.multiplier;
        const shuffleFn = (typeof Utils !== 'undefined' && Utils.shuffle) ? Utils.shuffle : (a => [...a].sort(() => Math.random() - 0.5));
        if (targetDigit === 0) {
            // 0 in any place has value 0; distractors must be distinct non-zero place values
            const distractorPool = shuffleFn(activePlaces.map(p => p.multiplier).filter(m => m > 0));
            const distractors = [];
            for (const m of distractorPool) {
                if (!distractors.includes(m)) distractors.push(m);
                if (distractors.length >= 3) break;
            }
            for (const fallback of [10, 100, 1000]) {
                if (distractors.length >= 3) break;
                if (!distractors.includes(fallback)) distractors.push(fallback);
            }
            const raw = [
                { text: '0', subText: 'الصفر قيمته دائماً 0', isCorrect: true },
                ...distractors.slice(0, 3).map(v => ({
                    text: formatNumberWithCommas(v),
                    subText: v === 1 ? 'واحد' : `${String(v).length - 1} أصفار`,
                    isCorrect: false
                }))
            ];
            return shuffleFn(raw);
        }

        const activeMultipliers = activePlaces.map(p => p.multiplier).filter(m => m !== targetPlace.multiplier);
        const wrongMultipliers = shuffleFn(activeMultipliers).slice(0, Math.min(3, activeMultipliers.length));
        while (wrongMultipliers.length < Math.min(3, count - 1)) {
            const dummy = targetPlace.multiplier * 10;
            if (!wrongMultipliers.includes(dummy) && dummy !== targetPlace.multiplier) {
                wrongMultipliers.push(dummy);
            } else break;
        }
        const allVals = shuffleFn([targetPlace.multiplier, ...wrongMultipliers]);
        return allVals.map(m => {
            const val = targetDigit * m;
            return {
                text: formatNumberWithCommas(val),
                subText: m === 1 ? 'بلا أصفار' : `${String(m).length - 1} أصفار`,
                isCorrect: m === targetPlace.multiplier
            };
        });
    }

    function nextQuestion() {
        if (state.quiz.roundIndex >= state.quiz.totalRounds) {
            renderRoundCompletion();
            return;
        }

        state.quiz.answered = false;
        const count = state.digitCount;
        const digits = generateRandomStageDigits(count);

        // Target place index is selected from the active stage places only!
        const targetPlaceIdx = Math.floor(Math.random() * count);
        const targetPos = placeIndexToPos(targetPlaceIdx);
        const targetDigit = digits[targetPos];
        const targetPlace = PLACES[targetPlaceIdx];
        const fullNumber = digits.reduce((acc, d, i) => acc + d * Math.pow(10, (count - 1) - i), 0);

        let questionObj = {
            digitCount: count,
            digits: digits,
            targetPlaceIdx: targetPlaceIdx,
            targetPos: targetPos,
            targetDigit: targetDigit,
            targetPlace: targetPlace,
            fullNumber: fullNumber,
            prompt: '',
            choices: [],
            correctAnswer: null,
            explanation: ''
        };

        const activePlaces = PLACES.slice(0, count);

        if (state.currentMode === 'quiz_names') {
            questionObj.prompt = `ما اسم خانة الرقم الملوّن (${targetDigit}) في العدد أدناه؟`;
            questionObj.correctAnswer = targetPlace.cleanName;
            questionObj.explanation = `أحسنتِ يا بطلة! الرقم (${targetDigit}) يقع في خانة «${targetPlace.name}» (${targetPlace.family})، وقيمته المنزلية هي ${formatNumberWithCommas(targetDigit * targetPlace.multiplier)}.`;

            // Pick choices strictly from the active stage places!
            const otherPlaces = activePlaces.filter(p => p.index !== targetPlaceIdx);
            const wrongPlaces = otherPlaces.sort(() => Math.random() - 0.5).slice(0, Math.min(3, otherPlaces.length));
            const rawChoices = [targetPlace, ...wrongPlaces].sort(() => Math.random() - 0.5);

            questionObj.choices = rawChoices.map(p => ({
                text: p.name,
                subText: p.family,
                isCorrect: p.index === targetPlaceIdx
            }));

        } else if (state.currentMode === 'quiz_values') {
            const correctVal = targetDigit * targetPlace.multiplier;
            questionObj.prompt = `ما هي القيمة المنزلية للرقم الملوّن (${targetDigit})؟`;
            questionObj.correctAnswer = formatNumberWithCommas(correctVal);
            questionObj.explanation = `رائعة جداً! لأن الرقم (${targetDigit}) في خانة «${targetPlace.name}»، فإن قيمته هي ${formatNumberWithCommas(correctVal)} (${targetPlace.trick}).`;

            questionObj.choices = buildValueChoices(targetDigit, targetPlace, activePlaces, count);

        } else if (state.currentMode === 'quiz_find') {
            questionObj.prompt = `انقري مباشرة على الرقم الموجود في خانة «${targetPlace.name}»! 🎯`;
            questionObj.correctAnswer = targetPos;
            questionObj.explanation = `ممتازة! الرقم (${targetDigit}) هو الساكن في خانة «${targetPlace.name}».`;
        }

        state.quiz.currentQuestion = questionObj;
        render();
    }

    function renderQuizMode() {
        const q = state.quiz.currentQuestion;
        if (!q) return '';

        const progressPercent = Math.round((state.quiz.roundIndex / state.quiz.totalRounds) * 100);
        const stage = STAGES[state.digitCount];

        // Render big number row
        const digitsHtml = q.digits.map((d, pos) => {
            const isTarget = pos === q.targetPos;
            const isClickable = state.currentMode === 'quiz_find';
            const highlightClass = isTarget && state.currentMode !== 'quiz_find' ? 'target-highlight' : '';
            const clickableClass = isClickable ? 'clickable' : '';

            // Comma appears between pos and pos+1 if posToPlaceIndex(pos) === 3 (separates thousands from hundreds)
            const separator = posToPlaceIndex(pos) === 3 ? '<span class="pv-comma-separator">,</span>' : '';

            return `
                <div class="pv-big-digit ${highlightClass} ${clickableClass}"
                     id="pv-digit-btn-${pos}"
                     ${isClickable ? `onclick="PlaceValueMaster.handleDigitTap(${pos})"` : ''}
                     title="${isClickable ? 'انقري لاختيار هذا الرقم' : ''}">
                    ${d}
                </div>
                ${separator}
            `;
        }).join('');

        let interactiveAreaHtml = '';

        if (state.currentMode === 'quiz_find') {
            interactiveAreaHtml = `
                <p style="color:#64748b; font-weight:700; margin-bottom:16px;">
                    👆 انقري على الرقم المطلوب مباشرة في الصندوق أعلاه!
                </p>
            `;
        } else {
            interactiveAreaHtml = `
                <div class="pv-choices-grid">
                    ${q.choices.map((c, i) => `
                        <button class="pv-choice-btn" id="pv-choice-${i}" onclick="PlaceValueMaster.handleChoice(${i})">
                            <span>${c.text}</span>
                            ${c.subText ? `<span class="pv-choice-sub">${c.subText}</span>` : ''}
                        </button>
                    `).join('')}
                </div>
            `;
        }

        return `
            <div class="pv-quiz-card">
                <div style="background:#eef2ff; color:#4338ca; border-radius:12px; padding:4px 12px; display:inline-block; font-size:0.82rem; font-weight:800; margin-bottom:12px;">
                    ${stage.icon} ${stage.name} (${stage.subtitle})
                </div>

                <div class="pv-quiz-progress">
                    <span>السؤال ${state.quiz.roundIndex + 1} من ${state.quiz.totalRounds}</span>
                    <span>النقاط في هذه الجولة: <strong>${state.quiz.score}</strong> ⭐</span>
                </div>
                <div class="pv-quiz-progress-bar">
                    <div class="pv-quiz-progress-fill" style="width: ${progressPercent}%;"></div>
                </div>

                <div class="pv-question-bubble">
                    ${q.prompt}
                </div>

                <!-- Big Number Visual -->
                <div class="pv-big-number-row">
                    ${digitsHtml}
                </div>

                <!-- Interactive Choices or Tap Instructions -->
                ${interactiveAreaHtml}

                <!-- Feedback Area -->
                <div id="pv-quiz-feedback" class="pv-feedback-box"></div>

                <!-- Next Button -->
                <div style="margin-top: 18px;">
                    <button id="pv-next-btn" class="pv-next-btn" style="display:none;" onclick="PlaceValueMaster.onNextClick()">
                        السؤال التالي ⬅️
                    </button>
                </div>
            </div>
        `;
    }

    function handleChoice(choiceIdx) {
        if (state.quiz.answered) return;
        state.quiz.answered = true;

        const q = state.quiz.currentQuestion;
        const choice = q.choices[choiceIdx];
        const btn = document.getElementById(`pv-choice-${choiceIdx}`);
        const feedback = document.getElementById('pv-quiz-feedback');
        const nextBtn = document.getElementById('pv-next-btn');

        q.choices.forEach((_, i) => {
            const b = document.getElementById(`pv-choice-${i}`);
            if (b) b.disabled = true;
        });

        if (choice.isCorrect) {
            btn.classList.add('correct');
            feedback.className = 'pv-feedback-box correct show';
            feedback.innerHTML = `<span>🎉</span> <strong>${q.explanation}</strong>`;
            Utils.playSound('correct-sound');
            Utils.triggerConfetti();
            state.quiz.score += 10;
            state.score += 1;
            state.stars += 2;
            saveStats();
        } else {
            btn.classList.add('wrong');
            q.choices.forEach((c, i) => {
                if (c.isCorrect) {
                    const cb = document.getElementById(`pv-choice-${i}`);
                    if (cb) cb.classList.add('correct');
                }
            });
            feedback.className = 'pv-feedback-box wrong show';
            const correctMsg = state.currentMode === 'quiz_values'
                ? `إجابة قريبة! القيمة المنزلية الصحيحة هي «${q.correctAnswer}» (${q.targetPlace.name})`
                : `إجابة قريبة! الخانة الصحيحة هي «${q.targetPlace.name}» (${q.targetPlace.trick})`;
            feedback.innerHTML = `<span>💡</span> <strong>${correctMsg}</strong>`;
            Utils.playSound('wrong-sound');
        }

        if (nextBtn) nextBtn.style.display = 'inline-flex';
    }

    function handleDigitTap(tappedPos) {
        if (state.quiz.answered) return;
        state.quiz.answered = true;

        const q = state.quiz.currentQuestion;
        const tappedBtn = document.getElementById(`pv-digit-btn-${tappedPos}`);
        const targetBtn = document.getElementById(`pv-digit-btn-${q.targetPos}`);
        const feedback = document.getElementById('pv-quiz-feedback');
        const nextBtn = document.getElementById('pv-next-btn');

        const tappedPlaceIdx = posToPlaceIndex(tappedPos);
        const tappedPlace = PLACES[tappedPlaceIdx];

        if (tappedPos === q.targetPos) {
            tappedBtn.style.background = '#86efac';
            tappedBtn.style.borderColor = '#22c55e';
            tappedBtn.style.color = '#14532d';
            tappedBtn.style.transform = 'scale(1.2)';
            feedback.className = 'pv-feedback-box correct show';
            feedback.innerHTML = `<span>🎯</span> <strong>إصابة رائعة! الرقم ${q.targetDigit} هو في خانة «${q.targetPlace.name}» تماماً!</strong>`;
            Utils.playSound('correct-sound');
            Utils.triggerConfetti();
            state.quiz.score += 10;
            state.score += 1;
            state.stars += 2;
            saveStats();
        } else {
            tappedBtn.style.background = '#fecdd3';
            tappedBtn.style.borderColor = '#f43f5e';
            targetBtn.classList.add('target-highlight');
            feedback.className = 'pv-feedback-box wrong show';
            feedback.innerHTML = `<span>💡</span> <strong>لقد نقرتِ على خانة «${tappedPlace.name}»! خانة «${q.targetPlace.name}» هي الرقم (${q.targetDigit}) الملوّن بالأصفر.</strong>`;
            Utils.playSound('wrong-sound');
        }

        if (nextBtn) nextBtn.style.display = 'inline-flex';
    }

    function onNextClick() {
        state.quiz.roundIndex++;
        nextQuestion();
    }

    function renderRoundCompletion() {
        const workspace = document.getElementById('pv-workspace');
        if (!workspace) return;

        const score = state.quiz.score;
        const maxScore = state.quiz.totalRounds * 10;
        const isMaster = score >= maxScore * 0.75;
        const count = state.digitCount;
        const nextStageAvailable = count < 6;

        Utils.triggerConfetti();

        workspace.innerHTML = `
            <div style="text-align:center; padding:30px 16px;">
                <div style="font-size:4rem; margin-bottom:12px;">${isMaster ? '👑' : '⭐'}</div>
                <h3 style="font-size:1.8rem; font-weight:900; color:#312e81; margin:0 0 10px;">
                    ${isMaster ? `مبارك يا أميرة الرياضيات ميرنا! أتقنتِ مرحلة (${count} خانات)` : 'أحسنتِ المحاولة يا ميرنا!'}
                </h3>
                <p style="font-size:1.1rem; color:#475569; max-width:520px; margin:0 auto 24px;">
                    حققتِ <strong>${score} من ${maxScore} نقطة</strong> في مرحلة ${STAGES[count].name}!
                    ${nextStageAvailable ? `هل تودين الارتقاء إلى المرحلة التالية (${count + 1} خانات)؟ 🚀` : 'أنتِ الآن ملكة الأرقام الستة كلها!'}
                </p>

                <div style="display:flex; justify-content:center; gap:14px; flex-wrap:wrap;">
                    ${nextStageAvailable ? `
                        <button class="pv-next-btn" onclick="PlaceValueMaster.advanceStage()" style="background:linear-gradient(135deg,#4f46e5,#4338ca);">
                            🚀 الانتقال للمرحلة التالية (${count + 1} خانات)
                        </button>
                    ` : `
                        <div style="width:100%; font-weight:800; color:#b45309; margin-bottom:8px;">
                            👑 لقد أتقنتِ جميع المراحل من ٣ إلى ٦ خانات ببراعة تامة!
                        </div>
                    `}
                    <button class="pv-next-btn" onclick="PlaceValueMaster.startQuizRound()">
                        🔄 جولة جديدة في نفس المرحلة
                    </button>
                    <button class="pv-back-btn" onclick="PlaceValueMaster.switchMode('lab')" style="border-radius:16px; padding:14px 28px; font-size:1.05rem;">
                        🧮 العودة للمختبر
                    </button>
                </div>
            </div>
        `;
    }

    // ============================================================
    // 3. PROGRESSIVE GOLDEN RULES & REFERENCE GUIDE
    // ============================================================
    function renderRulesMode() {
        const count = state.digitCount;
        const sortedPlaces = [...PLACES].reverse();

        return `
            <div style="margin-bottom: 24px;">
                <div style="background:#eef2ff; color:#4338ca; border-radius:12px; padding:4px 12px; display:inline-block; font-size:0.85rem; font-weight:800; margin-bottom:8px;">
                    🎯 مرحلتكِ النشطة الحالية: ${STAGES[count].name}
                </div>
                <h3 style="margin:0 0 6px; font-size:1.35rem; font-weight:900; color:#1e1b4b; display:flex; align-items:center; gap:8px;">
                    <span>📜</span> القواعد الذهبية وجدول الخانات الست المتدرجة
                </h3>
                <p style="margin:0; color:#64748b; font-size:0.95rem;">
                    مرجع شامل يساعدك على التمييز السريع بين اسم الخانة وقيمتها المنزلية مع أسرار الأصفار لكل مرحلة!
                </p>
            </div>

            <!-- Rules Grid -->
            <div class="pv-rules-grid">
                ${sortedPlaces.map(p => {
                    const isUnlocked = p.index < count;
                    const stageBadge = isUnlocked
                        ? `<span style="background:#ecfdf5; color:#047857; font-size:0.75rem; font-weight:800; padding:2px 8px; border-radius:10px; border:1px solid #10b981;">✅ مفعّلة في مرحلتكِ الحالية</span>`
                        : `<span style="background:#f1f5f9; color:#64748b; font-size:0.75rem; font-weight:800; padding:2px 8px; border-radius:10px; border:1px solid #cbd5e1;">🔒 تفتح في مرحلة ${p.index + 1} خانات</span>`;

                    return `
                        <div class="pv-rule-card ${p.ruleClass}" style="${!isUnlocked ? 'opacity:0.85;' : ''}">
                            <div class="pv-rule-header">
                                <div class="pv-rule-place-title">
                                    <span>${p.index >= 3 ? '🏰' : '🏠'}</span>
                                    <span>${p.name}</span>
                                </div>
                                <div style="display:flex; align-items:center; gap:6px;">
                                    ${stageBadge}
                                    <span class="pv-rule-family-tag">${p.family}</span>
                                </div>
                            </div>
                            <div class="pv-rule-body">
                                <p><strong>الموقع:</strong> الخانة رقم (${p.index + 1}) من جهة اليمين.</p>
                                <p><strong>الشرح:</strong> ${p.desc}</p>
                                <p><strong>مثال:</strong> ${p.exampleDesc}</p>
                                <div class="pv-rule-zeros">
                                    <span>💡 الأصفار:</span>
                                    <span>${p.zeros === 0 ? 'بلا أصفار (الرقم نفسه)' : `${p.zeros} أصفار على اليمين (${'0'.repeat(p.zeros)})`}</span>
                                </div>
                            </div>
                            <div style="margin-top:12px; text-align:left;">
                                <button class="pv-btn-voice" onclick="PlaceValueMaster.speakRule('${p.name}', '${p.desc}', '${p.zeros}')" style="font-size:0.8rem; padding:4px 10px;">
                                    <span>🔊</span> استمعي
                                </button>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>

            <!-- Golden Tricks Box -->
            <div class="pv-golden-tips-box">
                <div class="pv-golden-tips-title">
                    <span>🌟</span> أسرار ميرنا الذهبية للتفوق:
                </div>
                <ul class="pv-golden-tips-list">
                    <li>
                        <strong>تدرّج التعلم الذكي:</strong>
                        ابدئي أولاً بإتقان (الآحاد، العشرات، المئات) حتى تتأكدي من فهمها 100%، ثم افتحي (آحاد الألوف)، ثم (عشرات الألوف)، ثم (مئات الألوف)!
                    </li>
                    <li>
                        <strong>الفرق بين (اسم الخانة) و(القيمة المنزلية):</strong>
                        اسم الخانة هو <em>الكلمة</em> (مثل: عشرات الألوف)، أما القيمة المنزلية فهي <em>الرقم مع أصفاره</em> (مثل: 70,000).
                    </li>
                    <li>
                        <strong>سر فاصلة الآلاف (,):</strong>
                        تظهر الفاصلة بعد أول 3 خانات من اليمين (عائلة الوحدات)، لتعلن بداية عائلة الألوف!
                    </li>
                </ul>
            </div>
        `;
    }

    function speakRule(name, desc, zeros) {
        const text = `خانة ${name}. ${desc} عدد الأصفار هو ${zeros}.`;
        speakArabic(text);
    }

    function saveStats() {
        try {
            localStorage.setItem('mirna_pv_stars', String(state.stars));
            localStorage.setItem('mirna_pv_score', String(state.score));
        } catch (e) {}

        const starsEl = document.getElementById('pv-total-stars');
        const scoreEl = document.getElementById('pv-total-score');
        if (starsEl) starsEl.textContent = state.stars;
        if (scoreEl) scoreEl.textContent = state.score;

        if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
            app.addReward(1, 10);
        }
    }

    // Public API
    return {
        init,
        cleanup,
        setDigitCount,
        advanceStage,
        switchMode,
        selectPlace,
        stepDigit,
        randomizeLabNumber,
        applyPreset,
        speakCurrentInspect,
        startQuizRound,
        handleChoice,
        handleDigitTap,
        onNextClick,
        speakRule,
        _buildValueChoices: buildValueChoices
    };

})();

window.PlaceValueMaster = PlaceValueMaster;
