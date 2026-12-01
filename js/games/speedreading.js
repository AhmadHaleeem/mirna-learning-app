// ============================================================
// القارئة السريعة — Speed Reading Mini-Game
// Words flash one-by-one at configurable speed
// Followed by comprehension questions
// ============================================================

const SpeedReading = (() => {

    // Speed configurations (ms per word)
    const SPEEDS = {
        slow:   700,
        normal: 450,
        fast:   250,
    };

    // Reading passages
    const PASSAGES = [
        {
            id: 1,
            words: ['في', 'يومٍ', 'مشمسٍ', 'ذهبت', 'ميرنا', 'إلى', 'الحديقة', 'لتلعب', 'وتستمتع', 'بالهواء', 'النقي', 'الجميل'],
            comprehension: [
                { q: 'كيف كان اليوم؟',          options: ['مشمساً',  'ممطراً',  'بارداً'],    correct: 0 },
                { q: 'أين ذهبت ميرنا؟',          options: ['الحديقة', 'المدرسة', 'البيت'],     correct: 0 },
            ]
        },
        {
            id: 2,
            words: ['قرأت', 'ميرنا', 'قصة', 'جميلة', 'عن', 'طائر', 'صغير', 'كان', 'يحب', 'التغريد', 'فوق', 'الأشجار', 'الخضراء'],
            comprehension: [
                { q: 'عمَّ قرأت ميرنا؟',            options: ['عن طائر صغير', 'عن سمكة', 'عن قطة'],  correct: 0 },
                { q: 'أين كان الطائر يغرد؟',         options: ['فوق الأشجار',  'في الماء', 'في البيت'], correct: 0 },
            ]
        },
        {
            id: 3,
            words: ['الأصدقاء', 'الحقيقيون', 'يساعدون', 'بعضهم', 'في', 'السراء', 'والضراء', 'ويتشاركون', 'الأفراح', 'والأحزان', 'معاً', 'دائماً'],
            comprehension: [
                { q: 'ماذا يفعل الأصدقاء الحقيقيون؟', options: ['يساعدون بعضهم',   'يتجاهلون بعضهم',  'يتشاجرون'],      correct: 0 },
                { q: 'كيف يتشاركون؟',                  options: ['الأفراح والأحزان', 'الطعام فقط',      'الألعاب فقط'],   correct: 0 },
            ]
        },
        {
            id: 4,
            words: ['العلم', 'نور', 'يضيء', 'طريق', 'الإنسان', 'ويفتح', 'أمامه', 'أبواباً', 'واسعة', 'نحو', 'مستقبل', 'أفضل', 'وأجمل'],
            comprehension: [
                { q: 'مَثَل العلم هو:',              options: ['النور',          'الماء',       'الطريق'],         correct: 0 },
                { q: 'ماذا يفتح العلم أمامنا؟',       options: ['أبواباً واسعة',  'نوافذ',       'بيوتاً'],        correct: 0 },
            ]
        },
        {
            id: 5,
            words: ['ميرنا', 'بنت', 'مجتهدة', 'وذكية', 'تحب', 'القراءة', 'والتعلم', 'كل', 'يوم', 'وستصبح', 'في', 'المستقبل', 'عالِمة', 'عظيمة'],
            comprehension: [
                { q: 'ماذا تحب ميرنا؟',           options: ['القراءة والتعلم', 'اللعب فقط',   'النوم'],          correct: 0 },
                { q: 'ماذا ستصبح ميرنا مستقبلاً؟', options: ['عالِمة عظيمة',   'معلمة',       'طبيبة'],          correct: 0 },
            ]
        },
    ];

    let state = {
        passageIndex: 0,
        wordIndex:    0,
        speed:        'normal',
        timer:        null,
        startTime:    0,
        endTime:      0,
        wpm:          0,
        correctComp:  0,
        totalComp:    0,
        phase:        'intro',  // 'intro' | 'reading' | 'comprehension' | 'result'
    };

    const container = () => document.getElementById('speed-reading-container');

    // ============================================================
    // INIT
    // ============================================================
    function init() {
        state = { passageIndex: 0, wordIndex: 0, speed: 'normal', timer: null, startTime: 0, endTime: 0, wpm: 0, correctComp: 0, totalComp: 0, phase: 'intro' };
        renderIntro();
    }

    // ============================================================
    // INTRO SCREEN
    // ============================================================
    function renderIntro() {
        state.phase = 'intro';
        const c = container();
        if (!c) return;

        const passage = PASSAGES[state.passageIndex];

        c.innerHTML = `
            <div class="sr-shell">
                <div class="sr-intro">
                    <div class="sr-intro-icon">⚡</div>
                    <h2>القارئة السريعة</h2>
                    <p>
                        ستظهر كلمات بسرعة على الشاشة<br>
                        اقرئيها بعيونكِ بدون أن تحرك شفتيكِ!<br>
                        ثم أجيبي على الأسئلة 😊
                    </p>
                    <div style="font-size:0.9rem;color:rgba(255,255,255,0.6);margin-bottom:16px;">
                        📝 ${passage.words.length} كلمة
                    </div>

                    <div style="font-size:1rem;font-weight:700;color:rgba(255,255,255,0.8);margin-bottom:12px;">اختاري السرعة:</div>
                    <div class="sr-speed-selector">
                        <button class="sr-speed-btn" id="sr-slow"   onclick="SpeedReading.setSpeed('slow')">🐢 بطيء</button>
                        <button class="sr-speed-btn selected" id="sr-normal" onclick="SpeedReading.setSpeed('normal')">🚶 عادي</button>
                        <button class="sr-speed-btn" id="sr-fast"   onclick="SpeedReading.setSpeed('fast')">🚀 سريع</button>
                    </div>

                    <button class="sr-start-btn" onclick="SpeedReading.startReading()">ابدئي القراءة ⚡</button>
                </div>
            </div>
        `;
    }

    function setSpeed(speed) {
        state.speed = speed;
        document.querySelectorAll('.sr-speed-btn').forEach(b => b.classList.remove('selected'));
        const btnId = { slow: 'sr-slow', normal: 'sr-normal', fast: 'sr-fast' }[speed];
        const btn   = document.getElementById(btnId);
        if (btn) btn.classList.add('selected');
    }

    // ============================================================
    // READING PHASE
    // ============================================================
    function startReading() {
        state.phase     = 'reading';
        state.wordIndex = 0;
        const c = container();
        if (!c) return;

        const passage    = PASSAGES[state.passageIndex];
        const totalWords = passage.words.length;
        const msPer      = SPEEDS[state.speed];

        c.innerHTML = `
            <div class="sr-shell">
                <div style="background:linear-gradient(135deg,#1a1a2e,#16213e);border-radius:28px;padding:24px 20px;">
                    <div class="sr-hud">
                        <div class="sr-wpm-display" id="sr-wpm">⚡ القراءة...</div>
                        <div id="sr-word-num" style="color:rgba(255,255,255,0.6);">1 / ${totalWords}</div>
                    </div>

                    <div class="sr-flash-card">
                        <div class="sr-flash-word" id="sr-flash-word">...</div>
                    </div>

                    <div class="sr-counter-bar" id="sr-counter-bar">
                        ${passage.words.map((_, i) => `<div class="sr-counter-dot" id="sr-dot-${i}"></div>`).join('')}
                    </div>
                </div>
            </div>
        `;

        state.startTime = Date.now();
        flashNextWord();
    }

    function flashNextWord() {
        const passage = PASSAGES[state.passageIndex];

        if (state.wordIndex >= passage.words.length) {
            // Reading done
            state.endTime = Date.now();
            const elapsed = (state.endTime - state.startTime) / 1000 / 60; // minutes
            state.wpm = Math.round(passage.words.length / elapsed);
            setTimeout(renderComprehension, 500);
            return;
        }

        const word    = passage.words[state.wordIndex];
        const wordEl  = document.getElementById('sr-flash-word');
        const numEl   = document.getElementById('sr-word-num');
        const wpmEl   = document.getElementById('sr-wpm');

        if (wordEl) {
            wordEl.textContent = word;
            wordEl.classList.remove('blink');
            void wordEl.offsetWidth; // force reflow
            wordEl.classList.add('blink');
        }

        if (numEl) numEl.textContent = `${state.wordIndex + 1} / ${passage.words.length}`;

        // Update dots
        const prevDot = document.getElementById(`sr-dot-${state.wordIndex - 1}`);
        const currDot = document.getElementById(`sr-dot-${state.wordIndex}`);
        if (prevDot) { prevDot.classList.remove('current'); prevDot.classList.add('done'); }
        if (currDot) currDot.classList.add('current');

        const elapsed = state.wordIndex > 0 ? ((Date.now() - state.startTime) / 1000 / 60) : 0.001;
        const liveWpm = elapsed > 0 ? Math.round(state.wordIndex / elapsed) : 0;
        if (wpmEl && state.wordIndex > 2) wpmEl.textContent = `⚡ ${liveWpm} كلمة/دقيقة`;

        state.wordIndex++;
        state.timer = setTimeout(flashNextWord, SPEEDS[state.speed]);
    }

    // ============================================================
    // COMPREHENSION PHASE
    // ============================================================
    function renderComprehension() {
        state.phase     = 'comprehension';
        state.correctComp = 0;
        state.totalComp   = 0;
        const c       = container();
        const passage = PASSAGES[state.passageIndex];
        if (!c) return;

        c.innerHTML = `
            <div class="sr-shell">
                <div class="sr-comprehension">
                    <div class="sr-comp-header">
                        <h3>⚡ ${state.wpm} كلمة في الدقيقة!</h3>
                        <p>الآن أجيبي على الأسئلة:</p>
                    </div>
                    <div class="sr-comp-questions">
                        ${passage.comprehension.map((q, qi) => `
                            <div class="sr-comp-q-block" id="sr-comp-q-${qi}">
                                <div class="sr-comp-q-text">السؤال ${qi + 1}: ${q.q}</div>
                                <div class="sr-comp-opts">
                                    ${q.options.map((opt, oi) => `
                                        <button class="sr-comp-opt" id="sr-comp-opt-${qi}-${oi}"
                                            onclick="SpeedReading.answerComp(${qi},${oi})">
                                            ${opt}
                                        </button>
                                    `).join('')}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    <div id="sr-comp-actions" style="display:none;" class="sr-result-actions" style="margin-top:20px;"></div>
                </div>
            </div>
        `;
    }

    let answeredComp = new Set();

    function answerComp(qIndex, optIndex) {
        if (answeredComp.has(qIndex)) return;
        answeredComp.add(qIndex);

        const passage = PASSAGES[state.passageIndex];
        const q       = passage.comprehension[qIndex];
        const correct = (optIndex === q.correct);

        const block   = document.getElementById(`sr-comp-q-${qIndex}`);
        const allBtns = block ? block.querySelectorAll('.sr-comp-opt') : [];

        allBtns.forEach((btn, i) => {
            btn.disabled = true;
            if (i === q.correct) btn.classList.add('correct-ans');
            else if (i === optIndex && !correct) btn.classList.add('wrong-ans');
        });

        if (block) block.classList.add(correct ? 'answered-correct' : 'answered-wrong');
        if (correct) state.correctComp++;
        state.totalComp++;

        Utils.playSound(correct ? 'correct-sound' : 'wrong-sound');

        if (answeredComp.size >= passage.comprehension.length) {
            answeredComp.clear();
            const actions = document.getElementById('sr-comp-actions');
            if (actions) {
                actions.style.display = 'flex';
                actions.innerHTML = `<button class="sr-btn-primary" style="background:linear-gradient(135deg,#6c5ce7,#a29bfe);color:white;border:none;padding:14px 36px;border-radius:50px;font-family:'Cairo',sans-serif;font-size:1rem;font-weight:800;cursor:pointer;" onclick="SpeedReading.showResult()">🏆 النتيجة</button>`;
            }
        }
    }

    // ============================================================
    // RESULT SCREEN
    // ============================================================
    function showResult() {
        state.phase = 'result';
        const c = container();
        if (!c) return;

        const pct   = state.totalComp ? Math.round((state.correctComp / state.totalComp) * 100) : 0;
        const stars = pct === 100 ? 3 : pct >= 50 ? 2 : 1;
        const speed = state.wpm;
        const speedLabel = speed >= 80 ? '🚀 سريعة جداً!' : speed >= 50 ? '✈️ سريعة!' : '🚶 جيدة!';
        const msg   = pct === 100 ? 'ممتازة! أجبتِ على كل الأسئلة صحيحة!'
                    : pct >= 50  ? 'جيدة! ستتحسنين أكثر مع التدريب!'
                    :              'تدربي أكثر! القراءة السريعة مهارة رائعة!';

        Utils.triggerConfetti();
        app.addReward(stars * 2, stars * 15);

        c.innerHTML = `
            <div class="sr-shell">
                <div class="sr-result-screen">
                    <div class="sr-result-icon">⚡</div>
                    <div class="sr-result-title">${msg}</div>

                    <div class="sr-stats-grid">
                        <div class="sr-stat-box">
                            <div class="sr-stat-value">${speed}</div>
                            <div class="sr-stat-label">كلمة/دقيقة<br>${speedLabel}</div>
                        </div>
                        <div class="sr-stat-box">
                            <div class="sr-stat-value">${state.correctComp}/${state.totalComp}</div>
                            <div class="sr-stat-label">إجابات صحيحة</div>
                        </div>
                        <div class="sr-stat-box">
                            <div class="sr-stat-value">+${stars * 2}</div>
                            <div class="sr-stat-label">نجمة مكتسبة</div>
                        </div>
                    </div>

                    <div class="sr-stars-display">${'⭐'.repeat(stars)}</div>

                    <div class="sr-result-actions">
                        <button class="sr-btn-primary" onclick="SpeedReading.nextPassage()">التالي ←</button>
                        <button class="sr-btn-secondary" onclick="SpeedReading.restart()">🔄 مرة أخرى</button>
                        <button class="sr-btn-secondary" onclick="app.goHome()">🏠 الرئيسية</button>
                    </div>
                </div>
            </div>
        `;
    }

    function nextPassage() {
        state.passageIndex = (state.passageIndex + 1) % PASSAGES.length;
        state.wordIndex    = 0;
        renderIntro();
    }

    function restart() {
        state.wordIndex   = 0;
        state.correctComp = 0;
        state.totalComp   = 0;
        renderIntro();
    }


    function cleanup() {
        if (state.timer) clearTimeout(state.timer);
        answeredComp.clear();
    }

    // Public API
    return { init, setSpeed, startReading, answerComp, showResult, nextPassage, restart, cleanup };

})();
