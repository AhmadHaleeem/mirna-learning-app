// ============================================================
// شكلومتر — Shape Learning Game (4 Modes)
// Mode 1: تعرفي على الأشكال  (Flashcard)
// Mode 2: صوِّري الشكل        (Quiz)
// Mode 3: العدِّي الأضلاع     (Count sides)
// Mode 4: لوّني الشكل         (Coloring)
// ============================================================

const ShapeBuilder = {

    // ---- All 8 shapes ----
    SHAPES: [
        {
            id: 'circle',    ar: 'دَائِرَة',    sides: 0,
            example: 'القمر والشمس والعجلة',
            color: '#fd79a8', gradA: '#fd79a8', gradB: '#e84393',
            sidesLabel: 'لا أضلاع (مستديرة)',
        },
        {
            id: 'triangle',  ar: 'مُثَلَّث',    sides: 3,
            example: 'قبعة المهرج والجبل',
            color: '#fdcb6e', gradA: '#fdcb6e', gradB: '#e17055',
            sidesLabel: '٣ أضلاع',
        },
        {
            id: 'square',    ar: 'مُرَبَّع',    sides: 4,
            example: 'النافذة والزار',
            color: '#a29bfe', gradA: '#a29bfe', gradB: '#6c5ce7',
            sidesLabel: '٤ أضلاع متساوية',
        },
        {
            id: 'rectangle', ar: 'مُسْتَطِيل',  sides: 4,
            example: 'الباب والكتاب',
            color: '#00cec9', gradA: '#55efc4', gradB: '#00b894',
            sidesLabel: '٤ أضلاع',
        },
        {
            id: 'star',      ar: 'نَجْمَة',     sides: 5,
            example: 'نجوم السماء',
            color: '#ffeaa7', gradA: '#ffeaa7', gradB: '#fdcb6e',
            sidesLabel: '٥ رؤوس',
        },
        {
            id: 'diamond',   ar: 'مُعَيَّن',    sides: 4,
            example: 'الألماس والطائرة الورقية',
            color: '#74b9ff', gradA: '#74b9ff', gradB: '#0984e3',
            sidesLabel: '٤ أضلاع مائلة',
        },
        {
            id: 'hexagon',   ar: 'سُدَاسِي',    sides: 6,
            example: 'خلية النحل',
            color: '#81ecec', gradA: '#81ecec', gradB: '#00cec9',
            sidesLabel: '٦ أضلاع',
        },
        {
            id: 'heart',     ar: 'قَلْب',       sides: 0,
            example: 'رمز الحب والمحبة',
            color: '#ff7675', gradA: '#ff7675', gradB: '#d63031',
            sidesLabel: 'شكل مُقَوَّس',
        },
    ],

    // Color swatches for Mode 4
    COLORS: [
        { hex: '#e84393', ar: 'وردي' },
        { hex: '#fdcb6e', ar: 'أصفر' },
        { hex: '#6c5ce7', ar: 'بنفسجي' },
        { hex: '#00b894', ar: 'أخضر' },
        { hex: '#0984e3', ar: 'أزرق' },
        { hex: '#e17055', ar: 'برتقالي' },
        { hex: '#d63031', ar: 'أحمر' },
        { hex: '#2d3436', ar: 'أسود' },
    ],

    // State
    currentMode:       null,
    flashIndex:        0,
    quizRound:         0,
    quizTotal:         12,
    quizScore:         0,
    quizLives:         3,
    quizWrong:         0,
    sidesScore:        0,
    sidesRound:        0,
    sidesTotal:        10,
    selectedColor:     null,
    _container:        null,
    _timers:           [],
    _active:           false,

    _schedule: (fn, ms) => {
        const id = setTimeout(() => {
            ShapeBuilder._timers = ShapeBuilder._timers.filter(t => t !== id);
            if (!ShapeBuilder._active) return;
            fn();
        }, ms);
        ShapeBuilder._timers.push(id);
        return id;
    },

    _clearTimers: () => {
        ShapeBuilder._timers.forEach(id => clearTimeout(id));
        ShapeBuilder._timers = [];
    },

    cleanup: () => {
        ShapeBuilder._active = false;
        ShapeBuilder._clearTimers();
        if (typeof Utils !== 'undefined' && typeof Utils.stopSpeech === 'function') {
            Utils.stopSpeech();
        } else if ('speechSynthesis' in window) {
            try { window.speechSynthesis.cancel(); } catch (e) {}
        }
        document.querySelectorAll('.shkl-result-overlay, .shkl-streak-toast').forEach(el => el.remove());
    },

    // ============================================================
    //  ENTRY — called by app.startShapeBuilder()
    // ============================================================
    init: () => {
        ShapeBuilder.cleanup();
        ShapeBuilder._active = true;
        // Find the container inside the section
        const section = document.getElementById('view-shape-builder');
        if (!section) return;

        // Replace static HTML with our dynamic container
        const existing = section.querySelector('.builder-container');
        if (existing) existing.style.display = 'none';

        let c = section.querySelector('#shkl-dynamic');
        if (!c) {
            c = document.createElement('div');
            c.id = 'shkl-dynamic';
            c.style.cssText = 'width:100%;flex:1;overflow-y:auto;';
            section.appendChild(c);
        }
        ShapeBuilder._container = c;
        ShapeBuilder.renderModeSelector();
    },

    // ============================================================
    //  MODE SELECTOR
    // ============================================================
    renderModeSelector: () => {
        ShapeBuilder._clearTimers();
        ShapeBuilder.currentMode = null;
        const c = ShapeBuilder._container;
        c.innerHTML = `
            <div class="shkl-shell" style="
                background: linear-gradient(160deg, #667eea 0%, #764ba2 100%);
                min-height: calc(100vh - 80px);
            ">
                <div class="shkl-header">
                    <h2>🔷 شَكلومتر</h2>
                    <p>اختاري طريقة التَّعَلُّم:</p>
                </div>

                <div class="shkl-mode-grid">
                    <div class="shkl-mode-card" style="border-color:#fd79a8;" onclick="ShapeBuilder.startMode('meet')">
                        <div class="shkl-mode-icon">🌈</div>
                        <div class="shkl-mode-title" style="color:#fd79a8;">تعرَّفي على الأشكال</div>
                        <div class="shkl-mode-desc">شاهدي كل شكل وتعلَّمي اسمه</div>
                    </div>
                    <div class="shkl-mode-card" style="border-color:#fdcb6e;" onclick="ShapeBuilder.startMode('quiz')">
                        <div class="shkl-mode-icon">🎯</div>
                        <div class="shkl-mode-title" style="color:#e17055;">صَوِّري الشكل</div>
                        <div class="shkl-mode-desc">اختاري الشكل الصحيح من ٤ خيارات</div>
                    </div>
                    <div class="shkl-mode-card" style="border-color:#a29bfe;" onclick="ShapeBuilder.startMode('sides')">
                        <div class="shkl-mode-icon">🔢</div>
                        <div class="shkl-mode-title" style="color:#6c5ce7;">عُدِّي الأضلاع</div>
                        <div class="shkl-mode-desc">كم ضلعاً لهذا الشكل؟</div>
                    </div>
                    <div class="shkl-mode-card" style="border-color:#00b894;" onclick="ShapeBuilder.startMode('color')">
                        <div class="shkl-mode-icon">🎨</div>
                        <div class="shkl-mode-title" style="color:#00b894;">لوِّني الشكل</div>
                        <div class="shkl-mode-desc">اختاري لوناً واملئي الشكل</div>
                    </div>
                </div>
            </div>
        `;
    },

    startMode: (mode) => {
        ShapeBuilder.currentMode = mode;
        if (mode === 'meet')  { ShapeBuilder.flashIndex = 0; ShapeBuilder.renderMeet(); }
        if (mode === 'quiz')  { ShapeBuilder.initQuiz(); }
        if (mode === 'sides') { ShapeBuilder.initSides(); }
        if (mode === 'color') { ShapeBuilder.initColor(); }
    },

    // ============================================================
    //  MODE 1 — FLASHCARD: تعرفي على الأشكال
    // ============================================================
    renderMeet: () => {
        const s = ShapeBuilder.SHAPES[ShapeBuilder.flashIndex];
        const total = ShapeBuilder.SHAPES.length;
        const c = ShapeBuilder._container;

        c.innerHTML = `
            <div class="shkl-shell" style="
                background: linear-gradient(160deg, ${s.gradA}, ${s.gradB});
                min-height: calc(100vh - 80px);
            ">
                <button class="shkl-back-btn" onclick="ShapeBuilder.renderModeSelector()">🔙 العودة</button>

                <div class="shkl-header">
                    <h2>🌈 تعرَّفي على الأشكال</h2>
                    <p>${ShapeBuilder.flashIndex + 1} من ${total}</p>
                </div>

                <div class="shkl-flashcard">
                    <svg class="shkl-shape-svg" width="180" height="180" viewBox="0 0 180 180" id="shkl-svg-main">
                        ${ShapeBuilder.svgShape(s.id, '#fff', 180, true)}
                    </svg>

                    <div class="shkl-shape-name">${s.ar}</div>

                    <div class="shkl-shape-info">
                        <div class="shkl-info-pill">⬡ ${s.sidesLabel}</div>
                    </div>

                    <div class="shkl-example-text">📌 مثال: ${s.example}</div>

                    <button class="shkl-speak-btn" onclick="ShapeBuilder.speak('${s.ar}')">🔊</button>
                </div>

                <div class="shkl-nav-row">
                    <button class="shkl-nav-btn" onclick="ShapeBuilder.meetNav(-1)"
                        ${ShapeBuilder.flashIndex === 0 ? 'disabled' : ''}>◀</button>
                    <div class="shkl-dots">
                        ${ShapeBuilder.SHAPES.map((_, i) =>
                            `<div class="shkl-dot ${i === ShapeBuilder.flashIndex ? 'active' : ''}"
                                onclick="ShapeBuilder.flashIndex=${i}; ShapeBuilder.renderMeet();"></div>`
                        ).join('')}
                    </div>
                    <button class="shkl-nav-btn" onclick="ShapeBuilder.meetNav(1)"
                        ${ShapeBuilder.flashIndex >= total - 1 ? 'disabled' : ''}>▶</button>
                </div>
            </div>
        `;

        // Auto-speak on card load
        ShapeBuilder._schedule(() => ShapeBuilder.speak(s.ar), 400);
    },

    meetNav: (dir) => {
        const total = ShapeBuilder.SHAPES.length;
        ShapeBuilder.flashIndex = Math.max(0, Math.min(total - 1, ShapeBuilder.flashIndex + dir));
        ShapeBuilder.renderMeet();
    },

    // ============================================================
    //  MODE 2 — QUIZ: صوِّري الشكل
    // ============================================================
    initQuiz: () => {
        ShapeBuilder._clearTimers();
        ShapeBuilder.quizRound = 0;
        ShapeBuilder.quizScore = 0;
        ShapeBuilder.quizLives = 3;
        ShapeBuilder.quizWrong = 0;
        ShapeBuilder.nextQuizRound();
    },

    nextQuizRound: () => {
        if (ShapeBuilder.quizRound >= ShapeBuilder.quizTotal) {
            ShapeBuilder.showQuizResult();
            return;
        }
        ShapeBuilder.quizRound++;

        // Alternate: odd rounds = show name → pick shape, even = show shape → pick name
        const showNamePickShape = ShapeBuilder.quizRound % 2 === 1;

        // Pick correct shape
        const allShapes = [...ShapeBuilder.SHAPES].sort(() => Math.random() - 0.5);
        const correct = allShapes[0];

        // 3 distractors
        const distractors = allShapes.slice(1, 4);
        const options = [correct, ...distractors].sort(() => Math.random() - 0.5);

        const c = ShapeBuilder._container;
        if (!c) return;
        c.innerHTML = `
            <div class="shkl-shell" style="
                background: linear-gradient(160deg, #e17055, #fdcb6e);
                min-height: calc(100vh - 80px);
            ">
                <button class="shkl-back-btn" onclick="ShapeBuilder.renderModeSelector()">🔙 العودة</button>

                <div class="shkl-quiz-wrap">
                    <div class="shkl-quiz-hud">
                        <span class="shkl-quiz-lives">${'❤️'.repeat(ShapeBuilder.quizLives)}${'🖤'.repeat(3 - ShapeBuilder.quizLives)}</span>
                        <span class="shkl-quiz-progress">${ShapeBuilder.quizRound} / ${ShapeBuilder.quizTotal}</span>
                        <span class="shkl-quiz-score">⭐ ${ShapeBuilder.quizScore}</span>
                    </div>

                    <div class="shkl-quiz-prompt">
                        <div class="prompt-label">${showNamePickShape ? 'اختاري الشكل:' : 'ما اسم هذا الشكل؟'}</div>
                        ${showNamePickShape
                            ? `<div class="prompt-name">${correct.ar}</div>`
                            : `<div class="prompt-shape">
                                <svg width="130" height="130" viewBox="0 0 130 130">
                                    ${ShapeBuilder.svgShape(correct.id, correct.color, 130)}
                                </svg>
                               </div>`
                        }
                    </div>

                    <div class="shkl-quiz-options" id="shkl-quiz-opts">
                        ${options.map(opt => `
                            <div class="shkl-quiz-opt" data-id="${opt.id}"
                                onclick="ShapeBuilder.answerQuiz('${opt.id}', '${correct.id}', this)">
                                ${showNamePickShape
                                    ? `<svg width="80" height="80" viewBox="0 0 80 80">${ShapeBuilder.svgShape(opt.id, opt.color, 80)}</svg>
                                       <div class="shkl-opt-label">${opt.ar}</div>`
                                    : `<div class="shkl-opt-label" style="font-size:1.4rem;">${opt.ar}</div>`
                                }
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    },

    answerQuiz: (chosen, correct, btnEl) => {
        if (btnEl && btnEl.classList.contains('disabled')) return;
        // Disable all
        document.querySelectorAll('.shkl-quiz-opt').forEach(o => o.classList.add('disabled'));

        if (chosen === correct) {
            btnEl.classList.add('correct');
            ShapeBuilder.quizScore += 15;
            Utils.playSound('correct-sound');
            ShapeBuilder.showStreakToast('✅ ممتاز!');
            ShapeBuilder._schedule(ShapeBuilder.nextQuizRound, 1200);
        } else {
            btnEl.classList.add('wrong');
            ShapeBuilder.quizLives--;
            ShapeBuilder.quizWrong++;
            Utils.playSound('wrong-sound');
            // Reveal correct
            document.querySelectorAll('.shkl-quiz-opt').forEach(o => {
                if (o.dataset.id === correct) o.classList.add('correct');
            });
            if (ShapeBuilder.quizLives <= 0) {
                ShapeBuilder._schedule(ShapeBuilder.showQuizResult, 1500);
            } else {
                ShapeBuilder._schedule(ShapeBuilder.nextQuizRound, 1600);
            }
        }
    },

    showQuizResult: () => {
        const score = ShapeBuilder.quizScore;
        const stars = ShapeBuilder.quizWrong === 0 ? 3 : ShapeBuilder.quizWrong <= 3 ? 2 : 1;
        if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
            app.addReward(stars, Math.max(15, Math.round(score / 5)));
        }
        Utils.triggerConfetti();
        const wrap = document.createElement('div');
        wrap.className = 'shkl-result-overlay';
        wrap.innerHTML = `
            <div class="shkl-result-emoji">🏆</div>
            <div class="shkl-result-title">رائعة يا ميرنا!</div>
            <div class="shkl-result-stars">${'⭐'.repeat(stars)}</div>
            <div class="shkl-result-score">⭐ ${score} نقطة • ${ShapeBuilder.quizRound} سؤال</div>
            <div class="shkl-result-btns">
                <button class="shkl-result-btn" onclick="this.closest('.shkl-result-overlay').remove(); ShapeBuilder.initQuiz();">🔄 مرة أخرى</button>
                <button class="shkl-result-btn outline" onclick="this.closest('.shkl-result-overlay').remove(); ShapeBuilder.renderModeSelector();">📋 الأنشطة</button>
            </div>
        `;
        document.body.appendChild(wrap);
    },

    // ============================================================
    //  MODE 3 — SIDES COUNT: العدِّي الأضلاع
    // ============================================================
    initSides: () => {
        ShapeBuilder._clearTimers();
        ShapeBuilder.sidesScore = 0;
        ShapeBuilder.sidesRound = 0;
        ShapeBuilder.nextSidesRound();
    },

    nextSidesRound: () => {
        if (ShapeBuilder.sidesRound >= ShapeBuilder.sidesTotal) {
            ShapeBuilder.showSidesResult();
            return;
        }
        ShapeBuilder.sidesRound++;

        const s = ShapeBuilder.SHAPES[Math.floor(Math.random() * ShapeBuilder.SHAPES.length)];

        // Build answer options: correct + 3 others (unique side counts)
        const allCounts = [...new Set(ShapeBuilder.SHAPES.map(sh => sh.sides))];
        const wrongCounts = allCounts.filter(n => n !== s.sides).sort(() => Math.random() - 0.5).slice(0, 3);
        const options = [s.sides, ...wrongCounts].sort((a, b) => a - b);

        const toAr = n => ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'][n] ?? n;
        const questionText = s.id === 'star' ? 'كم عدد رؤوس هذه النجمة؟' : 'كم عدد أضلاع هذا الشكل؟';

        const c = ShapeBuilder._container;
        if (!c) return;
        c.innerHTML = `
            <div class="shkl-shell" style="
                background: linear-gradient(160deg, #4834d4, #a29bfe);
                min-height: calc(100vh - 80px);
            ">
                <button class="shkl-back-btn" onclick="ShapeBuilder.renderModeSelector()">🔙 العودة</button>

                <div class="shkl-header">
                    <h2>🔢 عُدِّي الأضلاع</h2>
                    <p>${ShapeBuilder.sidesRound} من ${ShapeBuilder.sidesTotal}</p>
                </div>

                <div class="shkl-sides-score-display">⭐ ${ShapeBuilder.sidesScore}</div>

                <div class="shkl-sides-wrap">
                    <div class="shkl-sides-card">
                        <svg width="160" height="160" viewBox="0 0 160 160">
                            ${ShapeBuilder.svgShape(s.id, s.color, 160)}
                        </svg>
                        <div class="shkl-shape-name" style="font-size:2rem;">${s.ar}</div>
                        <div class="shkl-sides-q">${questionText}</div>
                    </div>

                    <div class="shkl-sides-btns" id="shkl-sides-btns">
                        ${options.map(n => `
                            <button class="shkl-sides-btn" data-n="${n}"
                                onclick="ShapeBuilder.answerSides(${n}, ${s.sides}, this)">
                                ${n === 0 ? '⭕' : toAr(n)}
                            </button>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    },

    answerSides: (chosen, correct, btnEl) => {
        if (btnEl && btnEl.disabled) return;
        document.querySelectorAll('.shkl-sides-btn').forEach(b => b.disabled = true);

        if (chosen === correct) {
            btnEl.classList.add('correct');
            ShapeBuilder.sidesScore += 10;
            Utils.playSound('correct-sound');
            ShapeBuilder.showStreakToast('✅ صح!');
            ShapeBuilder._schedule(ShapeBuilder.nextSidesRound, 1100);
        } else {
            btnEl.classList.add('wrong');
            Utils.playSound('wrong-sound');
            document.querySelectorAll('.shkl-sides-btn').forEach(b => {
                if (parseInt(b.dataset.n) === correct) b.classList.add('correct');
            });
            ShapeBuilder._schedule(ShapeBuilder.nextSidesRound, 1600);
        }
    },

    showSidesResult: () => {
        const stars = ShapeBuilder.sidesScore >= 90 ? 3 : ShapeBuilder.sidesScore >= 60 ? 2 : 1;
        if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
            app.addReward(stars, Math.max(15, Math.round(ShapeBuilder.sidesScore / 4)));
        }
        Utils.triggerConfetti();
        const wrap = document.createElement('div');
        wrap.className = 'shkl-result-overlay';
        wrap.innerHTML = `
            <div class="shkl-result-emoji">🧮</div>
            <div class="shkl-result-title">أحسنتِ!</div>
            <div class="shkl-result-stars">${'⭐'.repeat(stars)}</div>
            <div class="shkl-result-score">⭐ ${ShapeBuilder.sidesScore} نقطة</div>
            <div class="shkl-result-btns">
                <button class="shkl-result-btn" onclick="this.closest('.shkl-result-overlay').remove(); ShapeBuilder.initSides();">🔄 مرة أخرى</button>
                <button class="shkl-result-btn outline" onclick="this.closest('.shkl-result-overlay').remove(); ShapeBuilder.renderModeSelector();">📋 الأنشطة</button>
            </div>
        `;
        document.body.appendChild(wrap);
    },

    // ============================================================
    //  MODE 4 — COLORING: لوِّني الشكل
    // ============================================================
    initColor: () => {
        ShapeBuilder._clearTimers();
        ShapeBuilder.selectedColor = ShapeBuilder.COLORS[0].hex;
        ShapeBuilder.colorShapeIndex = Math.floor(Math.random() * ShapeBuilder.SHAPES.length);
        ShapeBuilder.renderColor();
    },

    colorShapeIndex: 0,

    renderColor: () => {
        const s = ShapeBuilder.SHAPES[ShapeBuilder.colorShapeIndex];
        const fillColor = ShapeBuilder.selectedColor || '#dfe6e9';
        const c = ShapeBuilder._container;
        if (!c) return;
        c.innerHTML = `
            <div class="shkl-shell" style="
                background: linear-gradient(160deg, #00b894, #00cec9);
                min-height: calc(100vh - 80px);
            ">
                <button class="shkl-back-btn" onclick="ShapeBuilder.renderModeSelector()">🔙 العودة</button>

                <div class="shkl-header">
                    <h2>🎨 لوِّني الشكل</h2>
                    <p>اختاري لوناً واملئي الشكل!</p>
                </div>

                <div class="shkl-color-wrap">
                    <div class="shkl-color-canvas">
                        <svg id="shkl-color-svg" width="180" height="180" viewBox="0 0 180 180"
                            style="cursor:pointer;" onclick="ShapeBuilder.fillShape()">
                            ${ShapeBuilder.svgShape(s.id, fillColor, 180)}
                        </svg>
                        <div class="shkl-shape-name" style="font-size:2.2rem;">${s.ar}</div>
                        <div class="shkl-color-name-tag" id="shkl-color-name"></div>
                        <button onclick="ShapeBuilder.speak('${s.ar}')" class="shkl-speak-btn">🔊</button>
                    </div>

                    <div class="shkl-color-palette" id="shkl-palette">
                        ${ShapeBuilder.COLORS.map((col, i) => `
                            <div class="shkl-color-swatch ${ShapeBuilder.selectedColor === col.hex ? 'selected' : ''}"
                                style="background:${col.hex};"
                                data-hex="${col.hex}" data-ar="${col.ar}"
                                onclick="ShapeBuilder.selectColor('${col.hex}', '${col.ar}')">
                            </div>
                        `).join('')}
                    </div>

                    <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;">
                        <button class="shkl-result-btn" style="background:#fff;color:#00b894;box-shadow:0 4px 0 rgba(0,0,0,0.15);border:none;padding:12px 24px;border-radius:50px;font-size:1rem;font-weight:800;cursor:pointer;font-family:'Cairo',sans-serif;"
                            onclick="ShapeBuilder.nextColorShape()">
                            شكل جديد 🔀
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Init color name tag
        const col = ShapeBuilder.COLORS.find(c => c.hex === ShapeBuilder.selectedColor);
        const nameTag = document.getElementById('shkl-color-name');
        if (nameTag && col) nameTag.textContent = `اللون: ${col.ar}`;

        // Auto-speak
        ShapeBuilder._schedule(() => ShapeBuilder.speak(s.ar), 400);
    },

    selectColor: (hex, ar) => {
        ShapeBuilder.selectedColor = hex;
        // Update swatches
        document.querySelectorAll('.shkl-color-swatch').forEach(sw => {
            sw.classList.toggle('selected', sw.dataset.hex === hex);
        });
        // Update name tag
        const nameTag = document.getElementById('shkl-color-name');
        if (nameTag) nameTag.textContent = `اللون: ${ar}`;
        // Update shape fill
        ShapeBuilder.fillShape();
    },

    fillShape: () => {
        const svg = document.getElementById('shkl-color-svg');
        if (!svg) return;
        const s = ShapeBuilder.SHAPES[ShapeBuilder.colorShapeIndex];
        svg.innerHTML = ShapeBuilder.svgShape(s.id, ShapeBuilder.selectedColor || '#dfe6e9', 180);
        // Bounce animation
        svg.style.animation = 'none';
        void svg.offsetHeight;
        svg.style.animation = 'shklShapeIn 0.4s ease';

        const col = ShapeBuilder.COLORS.find(c => c.hex === ShapeBuilder.selectedColor);
        if (col) ShapeBuilder.speak(`${s.ar} ${col.ar}`);
    },

    nextColorShape: () => {
        const total = ShapeBuilder.SHAPES.length;
        ShapeBuilder.colorShapeIndex = (ShapeBuilder.colorShapeIndex + 1) % total;
        ShapeBuilder.renderColor();
    },

    // ============================================================
    //  SVG SHAPE GENERATOR
    // ============================================================
    svgShape: (id, color, size, outlined = false) => {
        const stroke = outlined ? 'white' : 'none';
        const sw = outlined ? Math.max(4, size * 0.025) : 0;
        const h = size, w = size;
        const cx = w / 2, cy = h / 2;
        const pad = sw + 4;

        switch (id) {
            case 'circle':
                return `<circle cx="${cx}" cy="${cy}" r="${cx - pad}" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>`;

            case 'triangle': {
                const pts = [
                    `${cx},${pad}`,
                    `${w - pad},${h - pad}`,
                    `${pad},${h - pad}`
                ].join(' ');
                return `<polygon points="${pts}" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>`;
            }

            case 'square':
                return `<rect x="${pad}" y="${pad}" width="${w - pad*2}" height="${h - pad*2}" rx="8" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>`;

            case 'rectangle':
                return `<rect x="${pad}" y="${h*0.22}" width="${w - pad*2}" height="${h*0.56}" rx="8" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>`;

            case 'star': {
                const outerR = cx - pad;
                const innerR = outerR * 0.42;
                const pts = [];
                for (let i = 0; i < 10; i++) {
                    const angle = (i * 36 - 90) * Math.PI / 180;
                    const r = i % 2 === 0 ? outerR : innerR;
                    pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
                }
                return `<polygon points="${pts.join(' ')}" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>`;
            }

            case 'diamond': {
                const pts = `${cx},${pad} ${w-pad},${cy} ${cx},${h-pad} ${pad},${cy}`;
                return `<polygon points="${pts}" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>`;
            }

            case 'hexagon': {
                const r = cx - pad;
                const pts = [];
                for (let i = 0; i < 6; i++) {
                    const angle = (i * 60 - 30) * Math.PI / 180;
                    pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
                }
                return `<polygon points="${pts.join(' ')}" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>`;
            }

            case 'heart': {
                const s2 = size - pad * 2;
                const ox = pad, oy = pad + s2 * 0.2;
                // Heart via bezier path (scaled)
                const sc = s2 / 100;
                const px = (x) => (ox + x * sc).toFixed(1);
                const py = (y) => (oy + y * sc).toFixed(1);
                return `<path d="
                    M ${px(50)},${py(85)}
                    C ${px(20)},${py(60)} ${px(0)},${py(42)} ${px(0)},${py(28)}
                    C ${px(0)},${py(12)} ${px(12)},${py(0)} ${px(25)},${py(0)}
                    C ${px(35)},${py(0)} ${px(44)},${py(6)}  ${px(50)},${py(15)}
                    C ${px(56)},${py(6)} ${px(65)},${py(0)} ${px(75)},${py(0)}
                    C ${px(88)},${py(0)} ${px(100)},${py(12)} ${px(100)},${py(28)}
                    C ${px(100)},${py(42)} ${px(80)},${py(60)} ${px(50)},${py(85)} Z
                " fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>`;
            }

            default:
                return `<circle cx="${cx}" cy="${cy}" r="${cx - pad}" fill="${color}"/>`;
        }
    },

    // ============================================================
    //  TTS
    // ============================================================
    speak: (text) => {
        if (typeof Utils !== 'undefined' && typeof Utils.speakArabic === 'function') {
            Utils.speakArabic(text, { rate: 0.82, pitch: 1.1 });
            return;
        }
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(text);
        utt.lang = 'ar-SA'; utt.rate = 0.8; utt.pitch = 1.1;
        window.speechSynthesis.speak(utt);
    },

    // ============================================================
    //  UTILITY: streak toast
    // ============================================================
    showStreakToast: (msg) => {
        const t = document.createElement('div');
        t.className = 'shkl-streak-toast';
        t.textContent = msg;
        document.body.appendChild(t);
        ShapeBuilder._schedule(() => t.remove(), 1900);
    },
};
