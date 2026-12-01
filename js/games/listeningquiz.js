// ============================================================
// مسابقة الاستماع — Listening Quiz
// Three modes: Listen & Write | Listen & Answer | Listen & Sequence
// ============================================================

const ListeningQuiz = (() => {

    let state = {
        mode: 'listenWrite',  // 'listenWrite' | 'listenAnswer' | 'listenSequence'
        currentIndex: 0,
        score: 0,
        totalQuestions: 0,
        correctAnswers: 0,
        sequenceOrder: [],    // for mode 3
        sequencePlaced: {},   // zoneId -> eventId
    };

    const container = () => document.getElementById('listening-quiz-container');

    // ============================================================
    // INIT
    // ============================================================
    function init() {
        state = {
            mode: 'listenWrite',
            currentIndex: 0,
            score: 0,
            totalQuestions: 0,
            correctAnswers: 0,
            sequenceOrder: [],
            sequencePlaced: {},
        };
        renderShell();
        loadMode('listenWrite');
    }

    // ============================================================
    // SHELL
    // ============================================================
    function renderShell() {
        const c = container();
        if (!c) return;
        c.innerHTML = `
            <div class="lq-shell" id="lq-shell">
                <!-- Mode Tabs -->
                <div class="lq-mode-tabs">
                    <button class="lq-tab active" id="lq-tab-write"    onclick="ListeningQuiz.switchMode('listenWrite')">✍️ استمع واكتب</button>
                    <button class="lq-tab"        id="lq-tab-answer"   onclick="ListeningQuiz.switchMode('listenAnswer')">📖 اقرأ وأجب</button>
                    <button class="lq-tab"        id="lq-tab-sequence" onclick="ListeningQuiz.switchMode('listenSequence')">🔢 اقرأ ورتب</button>
                </div>

                <!-- HUD -->
                <div class="lq-hud">
                    <div class="lq-hud-score" id="lq-score">⭐ 0</div>
                    <div class="lq-hud-counter" id="lq-counter">السؤال 1</div>
                    <div class="lq-hud-level-badge" id="lq-level-badge">سهل</div>
                </div>

                <!-- Content Area -->
                <div id="lq-content-area"></div>
            </div>
        `;
    }

    // ============================================================
    // MODE SWITCHING
    // ============================================================
    function switchMode(mode) {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        state.mode = mode;
        state.currentIndex = 0;
        state.score = 0;
        state.correctAnswers = 0;
        state.totalQuestions = 0;
        answeredQuestions.clear();

        // Update tabs
        document.querySelectorAll('.lq-tab').forEach(t => t.classList.remove('active'));
        const tabMap = { listenWrite: 'lq-tab-write', listenAnswer: 'lq-tab-answer', listenSequence: 'lq-tab-sequence' };
        const tabEl = document.getElementById(tabMap[mode]);
        if (tabEl) tabEl.classList.add('active');

        loadMode(mode);
    }

    function loadMode(mode) {
        state.mode = mode;
        if (mode === 'listenWrite')    renderListenWrite();
        if (mode === 'listenAnswer')   renderListenAnswer();
        if (mode === 'listenSequence') renderListenSequence();
    }

    // ============================================================
    // MODE 1: LISTEN & WRITE
    // ============================================================
    function renderListenWrite() {
        const data = LevelsData.listeningQuiz.listenWrite;
        const idx  = state.currentIndex % data.length;
        const item = data[idx];
        const content = document.getElementById('lq-content-area');
        if (!content) return;

        updateHUD(idx + 1, data.length, item.level);

        content.innerHTML = `
            <div class="lq-listen-write-card">
                <div class="lq-audio-hint">اضغطي على الزر للاستماع، ثم اكتبي ما سمعتِه ✍️</div>
                <button class="lq-audio-btn" id="lq-play-btn" onclick="ListeningQuiz.playAudio('${item.audio.replace(/'/g, "\\'")}')">
                    🔊
                </button>
                <div class="lq-audio-hint" id="lq-audio-status">اضغطي لتسمعي الجملة</div>
                <div class="lq-write-area">
                    <input type="text" class="lq-write-input" id="lq-write-input"
                        placeholder="اكتبي ما سمعتِه هنا..." dir="rtl" autocomplete="off"
                        onkeypress="if(event.key==='Enter') ListeningQuiz.checkWrite()">
                    <button class="lq-check-btn" onclick="ListeningQuiz.checkWrite()">✔ تحقق</button>
                </div>
                <div class="lq-feedback-line" id="lq-write-feedback"></div>
            </div>
            <div id="lq-write-actions" class="lq-action-row" style="display:none;"></div>
        `;

        // Focus input after short delay
        setTimeout(() => {
            const inp = document.getElementById('lq-write-input');
            if (inp) inp.focus();
        }, 300);
    }

    function playAudio(text) {
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();

        const btn = document.getElementById('lq-play-btn');
        const status = document.getElementById('lq-audio-status');
        if (btn) btn.classList.add('playing');
        if (status) status.textContent = '🎵 جاري التشغيل...';

        const utt  = new SpeechSynthesisUtterance(text);
        utt.lang   = 'ar-SA';
        utt.rate   = 0.7;
        utt.pitch  = 1.1;
        utt.onend  = () => {
            if (btn) btn.classList.remove('playing');
            if (status) status.textContent = '👂 استمعتِ! هيا اكتبي';
        };
        window.speechSynthesis.speak(utt);
    }

    function checkWrite() {
        const data  = LevelsData.listeningQuiz.listenWrite;
        const idx   = state.currentIndex % data.length;
        const item  = data[idx];
        const input = document.getElementById('lq-write-input');
        const fb    = document.getElementById('lq-write-feedback');
        if (!input || !input.value.trim()) return;

        const typed    = normalize(input.value.trim());
        const answer   = normalize(item.answer);
        const correct  = similarity(typed, answer) >= 0.70;

        if (input) input.disabled = true;

        if (correct) {
            state.score += 5;
            state.correctAnswers++;
            if (fb) {
                fb.textContent = '🌟 إجابة رائعة! أحسنتِ!';
                fb.className = 'lq-feedback-line correct';
            }
            Utils.playSound('correct-sound');
        } else {
            if (fb) {
                fb.textContent = `💡 الإجابة الصحيحة: "${item.audio}"`;
                fb.className = 'lq-feedback-line wrong';
            }
            Utils.playSound('wrong-sound');
        }

        state.totalQuestions++;
        updateScore();

        const actions = document.getElementById('lq-write-actions');
        if (actions) {
            actions.style.display = 'flex';
            const isLast = (state.currentIndex + 1) >= data.length;
            if (isLast) {
                actions.innerHTML = `<button class="lq-btn-primary" onclick="ListeningQuiz.showFinalResult()">🏆 النتيجة النهائية</button>`;
            } else {
                actions.innerHTML = `<button class="lq-btn-primary" onclick="ListeningQuiz.nextQuestion()">التالي ←</button>`;
            }
        }
    }

    // ============================================================
    // MODE 2: READ & ANSWER (was LISTEN & ANSWER)
    // ============================================================
    function renderListenAnswer() {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        const data = LevelsData.listeningQuiz.listenAnswer;
        const idx  = state.currentIndex % data.length;
        const item = data[idx];
        const content = document.getElementById('lq-content-area');
        if (!content) return;

        updateHUD(idx + 1, data.length, '📖 قراءة وفهم');

        content.innerHTML = `
            <div class="lq-passage-card">
                <div class="lq-mode-banner">📖 اقرئي النص بتأنٍّ ثم أجيبي عن الأسئلة:</div>
                <p class="lq-passage-text" id="lq-passage-text">${item.passage}</p>
            </div>
            <div class="lq-questions-area" id="lq-questions-area">
                ${item.questions.map((q, qi) => `
                    <div class="lq-question-block" id="lq-qblock-${qi}">
                        <div class="lq-q-text">السؤال ${qi + 1}: ${q.q}</div>
                        <div class="lq-options">
                            ${q.options.map((opt, oi) => `
                                <button class="lq-option-btn" id="lq-opt-${qi}-${oi}"
                                    onclick="ListeningQuiz.answerMCQ(${qi}, ${oi})">
                                    ${opt}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                `).join('')}
            </div>
            <div id="lq-answer-actions" class="lq-action-row" style="display:none;"></div>
        `;
    }

    let answeredQuestions = new Set();

    function answerMCQ(qIndex, optIndex) {
        if (answeredQuestions.has(qIndex)) return;
        answeredQuestions.add(qIndex);

        const data = LevelsData.listeningQuiz.listenAnswer;
        const idx  = state.currentIndex % data.length;
        const q    = data[idx].questions[qIndex];
        const correct = (optIndex === q.correct);

        const block = document.getElementById(`lq-qblock-${qIndex}`);
        const allBtns = block ? block.querySelectorAll('.lq-option-btn') : [];

        allBtns.forEach((btn, i) => {
            btn.disabled = true;
            if (i === q.correct) btn.classList.add('correct-ans');
            else if (i === optIndex && !correct) btn.classList.add('wrong-ans');
        });

        if (block) {
            block.classList.add(correct ? 'answered-correct' : 'answered-wrong');
        }

        if (correct) { state.score += 3; state.correctAnswers++; }
        state.totalQuestions++;
        updateScore();

        Utils.playSound(correct ? 'correct-sound' : 'wrong-sound');

        // Show next button when all questions answered
        const totalQs = data[idx].questions.length;
        if (answeredQuestions.size >= totalQs) {
            answeredQuestions.clear();
            const actions = document.getElementById('lq-answer-actions');
            if (actions) {
                actions.style.display = 'flex';
                const isLast = (state.currentIndex + 1) >= data.length;
                if (isLast) {
                    actions.innerHTML = `<button class="lq-btn-primary" onclick="ListeningQuiz.showFinalResult()">🏆 النتيجة النهائية</button>`;
                } else {
                    actions.innerHTML = `<button class="lq-btn-primary" onclick="ListeningQuiz.nextQuestion()">التالي ←</button>`;
                }
            }
        }
    }

    // ============================================================
    // MODE 3: READ & SEQUENCE (was LISTEN & SEQUENCE)
    // ============================================================
    function renderListenSequence() {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        const data = LevelsData.listeningQuiz.listenSequence;
        const idx  = state.currentIndex % data.length;
        const item = data[idx];
        const content = document.getElementById('lq-content-area');
        if (!content) return;

        updateHUD(idx + 1, data.length, '🔢 قراءة وترتيب');

        // Shuffle events for display
        const shuffled = [...item.events].sort(() => Math.random() - 0.5);
        state.sequencePlaced = {};
        state.sequenceOrder = new Array(item.events.length).fill(null);

        content.innerHTML = `
            <div class="lq-story-card">
                <div class="lq-mode-banner">📖 اقرئي القصة بتأنٍّ ثم رتبي أحداثها:</div>
                <p class="lq-story-text">${item.story}</p>
            </div>

            <div class="lq-sequence-label">📋 رتبي الأحداث من البداية إلى النهاية بالنقر عليها:</div>

            <div class="lq-seq-events" id="lq-seq-events">
                ${shuffled.map(ev => `
                    <div class="lq-event-chip" id="lq-chip-${ev.id}" data-id="${ev.id}"
                        onclick="ListeningQuiz.placeEvent('${ev.id}')">
                        ${ev.text}
                    </div>
                `).join('')}
            </div>

            <div style="margin:20px 0 10px; font-weight:700; color:#636e72;">ترتيبكِ للأحداث:</div>
            <div class="lq-seq-zones" id="lq-seq-zones">
                ${item.events.map((_, i) => `
                    <div class="lq-seq-zone" id="lq-zone-${i}">
                        <div class="lq-zone-num">${i + 1}</div>
                        <div class="lq-zone-content" id="lq-zone-content-${i}">
                            <span style="color:#b2bec3;">انقري على حدث لوضعه هنا</span>
                        </div>
                        <button class="lq-option-btn" style="font-size:0.8rem;padding:4px 10px;" 
                            onclick="ListeningQuiz.clearZone(${i})">✕</button>
                    </div>
                `).join('')}
            </div>

            <div id="lq-seq-result"></div>

            <div class="lq-action-row">
                <button class="lq-btn-primary" onclick="ListeningQuiz.checkSequence()">✔ تحقق من الترتيب</button>
                <button class="lq-btn-secondary" onclick="ListeningQuiz.resetSequence()">🔄 إعادة</button>
            </div>

            <div id="lq-seq-actions" class="lq-action-row" style="display:none;margin-top:10px;"></div>
        `;
    }

    function placeEvent(eventId) {
        const chip = document.getElementById(`lq-chip-${eventId}`);
        if (!chip || chip.classList.contains('placed')) return;

        // Find next empty zone
        const data = LevelsData.listeningQuiz.listenSequence;
        const idx  = state.currentIndex % data.length;
        const totalZones = data[idx].events.length;

        for (let i = 0; i < totalZones; i++) {
            if (!state.sequenceOrder[i]) {
                state.sequenceOrder[i] = eventId;
                state.sequencePlaced[eventId] = i;

                const zoneContent = document.getElementById(`lq-zone-content-${i}`);
                if (zoneContent) {
                    const item = LevelsData.listeningQuiz.listenSequence[idx].events.find(e => e.id === eventId);
                    zoneContent.textContent = item ? item.text : eventId;
                }

                chip.classList.add('placed');
                break;
            }
        }
    }

    function clearZone(zoneIndex) {
        const eventId = state.sequenceOrder[zoneIndex];
        if (!eventId) return;

        state.sequenceOrder[zoneIndex] = null;
        delete state.sequencePlaced[eventId];

        const chip = document.getElementById(`lq-chip-${eventId}`);
        if (chip) chip.classList.remove('placed');

        const zoneContent = document.getElementById(`lq-zone-content-${zoneIndex}`);
        if (zoneContent) zoneContent.innerHTML = '<span style="color:#b2bec3;">انقري على حدث لوضعه هنا</span>';
    }

    function resetSequence() {
        const data = LevelsData.listeningQuiz.listenSequence;
        const idx  = state.currentIndex % data.length;
        const item = data[idx];

        state.sequenceOrder = new Array(item.events.length).fill(null);
        state.sequencePlaced = {};

        item.events.forEach(ev => {
            const chip = document.getElementById(`lq-chip-${ev.id}`);
            if (chip) chip.classList.remove('placed');
        });

        item.events.forEach((_, i) => {
            const zc = document.getElementById(`lq-zone-content-${i}`);
            if (zc) zc.innerHTML = '<span style="color:#b2bec3;">انقري على حدث لوضعه هنا</span>';
        });

        const resultEl = document.getElementById('lq-seq-result');
        if (resultEl) resultEl.innerHTML = '';
        const actions = document.getElementById('lq-seq-actions');
        if (actions) actions.style.display = 'none';
    }

    function checkSequence() {
        const data = LevelsData.listeningQuiz.listenSequence;
        const idx  = state.currentIndex % data.length;
        const item = data[idx];

        // Check if all zones filled
        if (state.sequenceOrder.some(v => !v)) {
            const resultEl = document.getElementById('lq-seq-result');
            if (resultEl) {
                resultEl.className = 'lq-seq-result wrong';
                resultEl.textContent = '⚠️ يرجى ترتيب جميع الأحداث أولاً!';
            }
            return;
        }

        const isCorrect = JSON.stringify(state.sequenceOrder) === JSON.stringify(item.correct);
        const resultEl  = document.getElementById('lq-seq-result');

        if (isCorrect) {
            state.score += 8;
            state.correctAnswers++;
            if (resultEl) {
                resultEl.className = 'lq-seq-result correct';
                resultEl.textContent = '🌟 رائع! رتبتِ الأحداث بشكل صحيح تماماً!';
            }
            Utils.triggerConfetti();
            Utils.playSound('correct-sound');
        } else {
            if (resultEl) {
                resultEl.className = 'lq-seq-result wrong';
                const correctOrder = item.correct.map(id => item.events.find(e => e.id === id)?.text || '').join(' ← ');
                resultEl.innerHTML = `❌ الترتيب الصحيح: <br><div class="lq-correct-answer-reveal">${correctOrder}</div>`;
            }
            Utils.playSound('wrong-sound');
        }

        state.totalQuestions++;
        updateScore();

        const actions = document.getElementById('lq-seq-actions');
        if (actions) {
            actions.style.display = 'flex';
            const isLast = (state.currentIndex + 1) >= data.length;
            if (isLast) {
                actions.innerHTML = `<button class="lq-btn-primary" onclick="ListeningQuiz.showFinalResult()">🏆 النتيجة النهائية</button>`;
            } else {
                actions.innerHTML = `<button class="lq-btn-primary" onclick="ListeningQuiz.nextQuestion()">التالي ←</button>`;
            }
        }
    }

    // ============================================================
    // NAVIGATION
    // ============================================================
    function nextQuestion() {
        state.currentIndex++;
        loadMode(state.mode);
    }

    function showFinalResult() {
        const content = document.getElementById('lq-content-area');
        if (!content) return;

        const pct   = state.totalQuestions ? Math.round((state.correctAnswers / state.totalQuestions) * 100) : 0;
        const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
        const emoji = pct >= 90 ? '🏆' : pct >= 70 ? '⭐' : '💪';
        const msg   = pct >= 90 ? 'ممتازة يا ميرنا! إنجاز رائع ومتميز!'
                    : pct >= 70 ? 'رائعة! تقدمتِ كثيراً وأجبتِ بذكاء!'
                    :             'استمري في التدرب! ستتحسنين أكثر وأكثر!';

        Utils.triggerConfetti();
        app.addReward(stars * 3, stars * 20);

        content.innerHTML = `
            <div class="lq-result-banner success" style="font-size:1rem;">
                <div style="font-size:3rem;margin-bottom:10px;">${emoji}</div>
                <h3 style="font-size:1.4rem;margin-bottom:8px;">${msg}</h3>
                <div class="lq-stars">${'⭐'.repeat(stars)}</div>
                <div style="margin:10px 0;font-size:1rem;color:#27ae60;">
                    أجبتِ على ${state.correctAnswers} من ${state.totalQuestions} صحيحة (${pct}٪)
                </div>
                <div style="margin-top:8px;font-weight:800;color:#6c5ce7;">
                    +${stars * 3} نجمة! +${stars * 20} XP
                </div>
            </div>
            <div class="lq-action-row" style="margin-top:20px;">
                <button class="lq-btn-primary" onclick="ListeningQuiz.restart()">🔄 مرة أخرى</button>
                <button class="lq-btn-secondary" style="background:linear-gradient(135deg,#6c5ce7,#a29bfe);color:white;border:none;"
                    onclick="app.goHome()">🏠 الرئيسية</button>
            </div>
        `;
    }

    function restart() {
        state.currentIndex  = 0;
        state.score         = 0;
        state.totalQuestions = 0;
        state.correctAnswers = 0;
        answeredQuestions.clear();
        loadMode(state.mode);
    }

    // ============================================================
    // UTILS
    // ============================================================
    function updateHUD(current, total, levelLabel) {
        const scoreEl  = document.getElementById('lq-score');
        const countEl  = document.getElementById('lq-counter');
        const levelEl  = document.getElementById('lq-level-badge');
        if (scoreEl)  scoreEl.textContent  = `⭐ ${state.score}`;
        if (countEl)  countEl.textContent  = `السؤال ${current} من ${total}`;
        if (levelEl)  levelEl.textContent  = levelLabel || '';
    }

    function updateScore() {
        const scoreEl = document.getElementById('lq-score');
        if (scoreEl) scoreEl.textContent = `⭐ ${state.score}`;
    }

    function normalize(str) {
        return str
            .replace(/[أإآ]/g, 'ا')
            .replace(/ة/g,     'ه')
            .replace(/[\u064B-\u065F]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function similarity(a, b) {
        if (a === b) return 1;
        const aWords = a.split(' ').filter(Boolean);
        const bWords = b.split(' ').filter(Boolean);
        if (!bWords.length) return 0;
        const matched = aWords.filter(aw => bWords.some(bw => bw === aw || (aw.length > 2 && bw.includes(aw)) || (bw.length > 2 && aw.includes(bw))));
        return matched.length / bWords.length;
    }

    function cleanup() {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        answeredQuestions.clear();
    }

    // Public API
    return {
        init,
        switchMode,
        playAudio,
        checkWrite,
        answerMCQ,
        placeEvent,
        clearZone,
        resetSequence,
        checkSequence,
        nextQuestion,
        showFinalResult,
        restart,
        cleanup,
    };

})();
