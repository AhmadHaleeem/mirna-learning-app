// ============================================================
// تعلم الساعة — Clock Game (3-Mode + Tiered SET Edition)
// SET mode:  3 tiers — exact hours → half hours → quarters
//            No TTS (child reads the text herself)
// READ mode: clock shows time, pick correct text (with TTS on correct)
// RACE mode: 60-second speed challenge
// ============================================================

const ClockGame = {
    mode: null,           // 'set' | 'read' | 'race'
    setTier: 1,           // 1=exact, 2=half, 3=quarter
    setQueue: [],         // ordered question list for current tier
    setCompleted: 0,      // questions answered correctly in tier
    setTotal: 0,          // total questions in tier
    score: 0,
    streak: 0,
    questionsAnswered: 0,
    raceTimeLeft: 60,
    raceInterval: null,
    _genTimeout: null,
    _active: false,
    _timers: new Set(),
    _dragHandlers: null,
    _checkingSet: false,
    hourAngle: 0,
    minuteAngle: 0,
    targetHour: 12,
    targetMinute: 0,
    isDragging: null,

    _schedule: (fn, ms) => {
        const id = setTimeout(() => {
            ClockGame._timers.delete(id);
            if (!ClockGame._active) return;
            fn();
        }, ms);
        ClockGame._timers.add(id);
        return id;
    },

    _clearTimers: () => {
        clearInterval(ClockGame.raceInterval);
        ClockGame.raceInterval = null;
        clearTimeout(ClockGame._genTimeout);
        ClockGame._genTimeout = null;
        ClockGame._timers.forEach(id => clearTimeout(id));
        ClockGame._timers.clear();
    },

    _clearDragListeners: () => {
        if (!ClockGame._dragHandlers) return;
        const { onMove, onEnd } = ClockGame._dragHandlers;
        document.removeEventListener('touchmove', onMove);
        document.removeEventListener('touchend', onEnd);
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onEnd);
        ClockGame._dragHandlers = null;
        ClockGame.isDragging = null;
    },

    cleanup: () => {
        ClockGame._active = false;
        ClockGame._checkingSet = false;
        ClockGame._clearTimers();
        ClockGame._clearDragListeners();
        document.querySelectorAll('.clock-fullscreen-overlay').forEach(el => el.remove());
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            try { window.speechSynthesis.cancel(); } catch (e) {}
        }
    },

    // Quarter-hour definitions
    MINUTES: [
        { val: 0,  angle: 0,   ar: 'تَمَامًا'      },
        { val: 15, angle: 90,  ar: 'وَالرُّبْع'     },
        { val: 30, angle: 180, ar: 'وَالنِّصْف'     },
        { val: 45, angle: 270, ar: 'إِلَّا رُبْعًا' },
    ],

    HOUR_NAMES: {
        1:'الأُولَى', 2:'الثَّانِيَة', 3:'الثَّالِثَة', 4:'الرَّابِعَة',
        5:'الخَامِسَة', 6:'السَّادِسَة', 7:'السَّابِعَة', 8:'الثَّامِنَة',
        9:'التَّاسِعَة', 10:'العَاشِرَة', 11:'الحَادِيَة عَشَرَ', 12:'الثَّانِيَة عَشَرَ'
    },

    // The 3 SET learning tiers
    TIERS: [
        {
            id: 1, icon: '🕐',
            name: 'الساعات التَّامة',
            desc: 'الأُولَى، الثَّانِيَة... حتى الثَّانِيَة عَشَرَ',
            minutes: [0],
            tip: 'ضعي العقرب الصَّغير على الرَّقم والعقرب الكبير على ١٢',
            color: '#6c5ce7'
        },
        {
            id: 2, icon: '🕧',
            name: 'الساعات والنِّصف',
            desc: 'السَّابِعَة والنِّصف، السَّادِسَة والنِّصف...',
            minutes: [30],
            tip: 'العقرب الكبير على ٦ والصَّغير على ساعتك',
            color: '#e17055'
        },
        {
            id: 3, icon: '🕜',
            name: 'الساعات والرُّبع',
            desc: 'الثَّامِنَة والرُّبع، الساعة إلَّا رُبعاً...',
            minutes: [15, 45],
            tip: 'العقرب الكبير على ٣ للرُّبع أو ٩ لـ «إلَّا ربعاً»',
            color: '#00b894'
        },
    ],

    // ============================================================
    init: () => {
        ClockGame._clearTimers();
        ClockGame._clearDragListeners();
        document.querySelectorAll('.clock-fullscreen-overlay').forEach(el => el.remove());
        ClockGame._active = true;
        ClockGame._checkingSet = false;
        ClockGame.score = 0;
        ClockGame.streak = 0;
        ClockGame.questionsAnswered = 0;
        ClockGame.mode = null;
        ClockGame.renderModeSelector();
    },

    // ============================================================
    //  TOP-LEVEL MODE SELECTOR
    // ============================================================
    renderModeSelector: () => {
        ClockGame._clearTimers();
        ClockGame._clearDragListeners();
        ClockGame._checkingSet = false;
        const c = document.getElementById('view-clock-game');
        c.innerHTML = `
            <div style="max-width:700px;margin:0 auto;padding:10px 0 20px;">
                <div class="clock-mode-selector">
                    <div class="clock-mode-title">⏰ تَعَلَّمِي السَّاعَة</div>
                    <div class="clock-mode-subtitle">اختاري طريقة التَّعَلُّم:</div>
                    <div class="clock-mode-cards">
                        <button class="clock-mode-card" id="mode-set">
                            <div class="clock-mode-card-icon">🕰️</div>
                            <div class="clock-mode-card-text">
                                <h3>اضبطي السَّاعة</h3>
                                <p>تَعَلَّمي خطوة بخطوة — اقرئي وحرِّكي العقربين</p>
                            </div>
                        </button>
                        <button class="clock-mode-card" id="mode-read">
                            <div class="clock-mode-card-icon">👁️</div>
                            <div class="clock-mode-card-text">
                                <h3>اقرئي السَّاعة</h3>
                                <p>انظري للسَّاعة واختاري الوقت الصَّحيح</p>
                            </div>
                        </button>
                        <button class="clock-mode-card" id="mode-race">
                            <div class="clock-mode-card-icon">⚡</div>
                            <div class="clock-mode-card-text">
                                <h3>سباق الوقت</h3>
                                <p>أجيبي على أكبر قدر ممكن في ٦٠ ثانية!</p>
                            </div>
                        </button>
                    </div>
                    <div style="text-align:center;margin-top:10px;">
                        <button class="clock-check-btn" onclick="app.exitClockGame()" style="font-size:1.2rem;padding:10px 28px;">🔙 العودة</button>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('mode-set').addEventListener('click', () => ClockGame.renderSetTierSelector());
        document.getElementById('mode-read').addEventListener('click', () => ClockGame.startMode('read'));
        document.getElementById('mode-race').addEventListener('click', () => ClockGame.startMode('race'));
    },

    // ============================================================
    //  SET MODE — TIER SELECTOR (3 learning steps)
    // ============================================================
    renderSetTierSelector: () => {
        const c = document.getElementById('view-clock-game');
        c.innerHTML = `
            <div style="max-width:680px;margin:0 auto;padding:10px 0 20px;">
                <div class="clock-mode-selector">
                    <div class="clock-mode-title">🕰️ اضبطي السَّاعة</div>
                    <div class="clock-mode-subtitle">اختاري المستوى الذي تُرِيدِين تدريبه:</div>
                    <div class="clock-mode-cards" id="tier-cards"></div>
                    <div style="text-align:center;margin-top:10px;">
                        <button class="clock-check-btn" onclick="ClockGame.renderModeSelector()" style="font-size:1.2rem;padding:10px 28px;">🔙 العودة</button>
                    </div>
                </div>
            </div>
        `;
        const cardsEl = document.getElementById('tier-cards');
        ClockGame.TIERS.forEach(tier => {
            const btn = document.createElement('button');
            btn.className = 'clock-mode-card clock-tier-card';
            btn.style.borderLeft = `5px solid ${tier.color}`;
            btn.innerHTML = `
                <div class="clock-mode-card-icon" style="background:${tier.color}22;font-size:2.2rem;">${tier.icon}</div>
                <div class="clock-mode-card-text">
                    <h3 style="color:white;">${tier.name}</h3>
                    <p style="opacity:0.75;">${tier.desc}</p>
                </div>
            `;
            btn.addEventListener('click', () => ClockGame.startSetTier(tier.id));
            cardsEl.appendChild(btn);
        });
    },

    // ============================================================
    //  START SET TIER
    // ============================================================
    startSetTier: (tierId) => {
        clearInterval(ClockGame.raceInterval);
        clearTimeout(ClockGame._genTimeout);
        ClockGame.mode = 'set';
        ClockGame.setTier = tierId;
        ClockGame.score = 0;
        ClockGame.streak = 0;
        ClockGame.questionsAnswered = 0;

        // Build question queue: all hours × tier minutes, shuffled
        const tierConfig = ClockGame.TIERS[tierId - 1];
        const queue = [];
        for (let h = 1; h <= 12; h++) {
            tierConfig.minutes.forEach(m => queue.push({ hour: h, minute: m }));
        }
        // Shuffle
        for (let i = queue.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [queue[i], queue[j]] = [queue[j], queue[i]];
        }
        ClockGame.setQueue = queue;
        ClockGame.setTotal = queue.length;
        ClockGame.setCompleted = 0;

        ClockGame.renderSetGameUI();
        ClockGame.generateChallenge();
    },

    // ============================================================
    //  SET MODE GAME UI (no audio button, big readable question)
    // ============================================================
    renderSetGameUI: () => {
        const c = document.getElementById('view-clock-game');
        const tier = ClockGame.TIERS[ClockGame.setTier - 1];

        c.innerHTML = `
            <div style="max-width:700px;margin:0 auto;padding:8px 0 20px;">

                <!-- Tier banner -->
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 16px;background:rgba(255,255,255,0.12);border-radius:16px;margin-bottom:12px;flex-wrap:wrap;">
                    <span style="color:white;font-size:1.1rem;font-weight:800;font-family:'Cairo',sans-serif;">${tier.icon} ${tier.name}</span>
                    <span style="background:${tier.color};color:white;padding:4px 14px;border-radius:20px;font-size:0.9rem;font-weight:800;font-family:'Cairo',sans-serif;" id="set-progress-badge">٠ / ${ClockGame.setTotal}</span>
                    <div style="display:flex;gap:8px;">
                        <button onclick="ClockGame.renderSetTierSelector()" style="background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.3);color:white;padding:6px 14px;border-radius:12px;cursor:pointer;font-family:'Cairo',sans-serif;font-size:0.9rem;">🔙 تغيير</button>
                        <button onclick="ClockGame.renderModeSelector()" style="background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);color:white;padding:6px 14px;border-radius:12px;cursor:pointer;font-family:'Cairo',sans-serif;font-size:0.9rem;">🏠 القائمة</button>
                    </div>
                </div>

                <!-- Progress dots -->
                <div id="set-dots-row" style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-bottom:14px;"></div>

                <!-- Tip card -->
                <div style="background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);border-radius:14px;padding:10px 16px;margin-bottom:12px;text-align:center;">
                    <span style="color:rgba(255,255,255,0.75);font-size:0.95rem;font-family:'Cairo',sans-serif;">💡 ${tier.tip}</span>
                </div>

                <div class="clock-game-area" style="margin-top:4px;">
                    <!-- Question text — big & readable -->
                    <div class="clock-question-card" id="clock-q-card" style="padding:28px 24px;">
                        <h2 id="clock-question-text" class="clock-question-text" style="font-size:2.6rem;text-align:center;width:100%;"></h2>
                    </div>

                    <!-- Premium Clock -->
                    <div class="clock-container" id="clock-container">
                        <div class="clock-center"></div>
                        <div id="hour-hand" class="clock-hand hour-hand"></div>
                        <div id="minute-hand" class="clock-hand minute-hand"></div>
                    </div>

                    <!-- Check button -->
                    <div id="clock-action-area">
                        <button class="clock-check-btn" id="clock-check" onclick="ClockGame.checkAnswer()">تَحَقَّقِي! ✓</button>
                    </div>
                </div>
            </div>
        `;

        // Render progress dots
        ClockGame.renderSetDots();
        ClockGame.drawClockFace();
        ClockGame.setupDragEvents();
    },

    renderSetDots: () => {
        const row = document.getElementById('set-dots-row');
        if (!row) return;
        row.innerHTML = '';
        for (let i = 0; i < ClockGame.setTotal; i++) {
            const dot = document.createElement('div');
            dot.style.cssText = `
                width:14px; height:14px; border-radius:50%;
                background: ${i < ClockGame.setCompleted ? '#55efc4' : 'rgba(255,255,255,0.2)'};
                border: 2px solid ${i < ClockGame.setCompleted ? '#00b894' : 'rgba(255,255,255,0.3)'};
                transition: all 0.3s;
                box-shadow: ${i < ClockGame.setCompleted ? '0 0 6px rgba(85,239,196,0.6)' : 'none'};
            `;
            row.appendChild(dot);
        }
    },

    // ============================================================
    //  READ / RACE GAME UI (with audio button)
    // ============================================================
    startMode: (mode) => {
        clearInterval(ClockGame.raceInterval);
        clearTimeout(ClockGame._genTimeout);
        ClockGame.mode = mode;
        ClockGame.score = 0;
        ClockGame.streak = 0;
        ClockGame.questionsAnswered = 0;
        ClockGame.raceTimeLeft = 60;
        ClockGame.renderGameUI();
        ClockGame.generateChallenge();
        if (mode === 'race') ClockGame.startRaceTimer();
    },

    renderGameUI: () => {
        const c = document.getElementById('view-clock-game');
        const isRace = ClockGame.mode === 'race';

        c.innerHTML = `
            <div style="max-width:700px;margin:0 auto;padding:8px 0 20px;">
                <!-- Score bar -->
                <div class="clock-score-bar" id="clock-score-bar">
                    <button onclick="ClockGame.renderModeSelector()" style="background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.3);color:white;padding:5px 12px;border-radius:10px;cursor:pointer;font-family:'Cairo',sans-serif;font-size:0.85rem;flex-shrink:0;">🔙 رجوع</button>
                    <span>⭐ <span id="clock-score-val">0</span></span>
                    <span class="clock-streak-badge" id="clock-streak" style="display:none;">🔥 ×0</span>
                    ${isRace ? `
                    <div style="display:flex;align-items:center;gap:10px;">
                        <span class="clock-race-time-text" id="race-time">60</span>
                        <div class="clock-race-timer"><div class="clock-race-timer-fill" id="race-bar" style="width:100%;"></div></div>
                    </div>
                    ` : `<span style="opacity:0.7;font-size:0.9rem;" id="clock-q-count">سؤال ١</span>`}
                    <button class="audio-btn" id="clock-audio-btn" style="width:40px;height:40px;font-size:1rem;" onclick="ClockGame.playAudio()">🔊</button>
                </div>

                <div class="clock-game-area" style="margin-top:16px;">
                    <div class="clock-question-card" id="clock-q-card">
                        <h2 id="clock-question-text" class="clock-question-text" style="font-size:2.2rem;"></h2>
                    </div>
                    <div class="clock-container" id="clock-container">
                        <div class="clock-center"></div>
                        <div id="hour-hand" class="clock-hand hour-hand"></div>
                        <div id="minute-hand" class="clock-hand minute-hand"></div>
                    </div>
                    <div id="clock-action-area"></div>
                </div>
            </div>
        `;

        ClockGame.drawClockFace();
    },

    // ============================================================
    //  CLOCK FACE — Numbers + Tick Marks via SVG
    // ============================================================
    drawClockFace: () => {
        const container = document.getElementById('clock-container');
        const isMobile = window.innerWidth <= 600;
        const R = isMobile ? 125 : 150;
        const numR = isMobile ? 96 : 115;

        // SVG tick marks
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'clock-tick-svg');
        svg.setAttribute('viewBox', `0 0 ${R*2} ${R*2}`);

        for (let m = 0; m < 60; m++) {
            const angle = (m * 6 - 90) * Math.PI / 180;
            const isHour = m % 5 === 0;
            const innerR = isHour ? R - 22 : R - 14;
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', R + innerR * Math.cos(angle));
            line.setAttribute('y1', R + innerR * Math.sin(angle));
            line.setAttribute('x2', R + (R - 6) * Math.cos(angle));
            line.setAttribute('y2', R + (R - 6) * Math.sin(angle));
            line.setAttribute('stroke', isHour ? 'rgba(72,52,212,0.5)' : 'rgba(162,155,254,0.3)');
            line.setAttribute('stroke-width', isHour ? '3' : '1.5');
            line.setAttribute('stroke-linecap', 'round');
            svg.appendChild(line);
        }

        // Quarter highlight dots
        [0, 90, 180, 270].forEach(deg => {
            const a = (deg - 90) * Math.PI / 180;
            const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            dot.setAttribute('cx', R + (R - 10) * Math.cos(a));
            dot.setAttribute('cy', R + (R - 10) * Math.sin(a));
            dot.setAttribute('r', '4');
            dot.setAttribute('fill', 'rgba(108,92,231,0.6)');
            svg.appendChild(dot);
        });

        container.appendChild(svg);

        // Numbers 1–12
        for (let i = 1; i <= 12; i++) {
            const angle = (i * 30 - 90) * Math.PI / 180;
            const num = document.createElement('div');
            num.className = 'clock-number';
            num.id = 'clock-num-' + i;
            num.textContent = i;
            num.style.left = (R + numR * Math.cos(angle)) + 'px';
            num.style.top  = (R + numR * Math.sin(angle)) + 'px';
            container.appendChild(num);
        }
    },

    // ============================================================
    //  GENERATE CHALLENGE
    // ============================================================
    generateChallenge: () => {
        clearTimeout(ClockGame._genTimeout);
        document.querySelectorAll('.clock-number.glow').forEach(el => el.classList.remove('glow'));
        document.getElementById('clock-container')?.classList.remove('wiggle');

        if (ClockGame.mode === 'set') {
            // --- SET MODE: consume from queue ---
            if (ClockGame.setQueue.length === 0) {
                ClockGame.showTierComplete();
                return;
            }
            const next = ClockGame.setQueue.shift();
            ClockGame.targetHour   = next.hour;
            ClockGame.targetMinute = next.minute;

            const minObj   = ClockGame.MINUTES.find(m => m.val === next.minute);
            const timeText = `السَّاعَة ${ClockGame.HOUR_NAMES[next.hour]} ${minObj.ar}`;

            ClockGame.questionsAnswered++;
            const qEl = document.getElementById('clock-question-text');
            if (qEl) {
                qEl.textContent = timeText;
                // Entrance animation
                qEl.style.animation = 'none';
                qEl.offsetHeight;
                qEl.style.animation = 'slideDown 0.4s ease';
            }

            // Reset hands to neutral
            ClockGame.hourAngle   = 180;
            ClockGame.minuteAngle = 90;
            ClockGame.updateHands(true);

            const badge = document.getElementById('set-progress-badge');
            if (badge) badge.textContent = `${ClockGame.setCompleted} / ${ClockGame.setTotal}`;

            // NO TTS — the child reads the text herself
            return;
        }

        // --- READ / RACE MODE: random questions ---
        const hour   = Math.floor(Math.random() * 12) + 1;
        const minObj = ClockGame.MINUTES[Math.floor(Math.random() * ClockGame.MINUTES.length)];

        ClockGame.targetHour   = hour;
        ClockGame.targetMinute = minObj.val;

        const timeText = `السَّاعَة ${ClockGame.HOUR_NAMES[hour]} ${minObj.ar}`;

        ClockGame.questionsAnswered++;
        const qCountEl = document.getElementById('clock-q-count');
        if (qCountEl) qCountEl.textContent = `سؤال ${ClockGame.questionsAnswered}`;

        // Set hands to exact positions and show text options
        ClockGame.hourAngle   = ClockGame.getHourAngle(hour);
        ClockGame.minuteAngle = minObj.angle;
        ClockGame.updateHands(true);

        const qEl = document.getElementById('clock-question-text');
        if (qEl) qEl.textContent = 'ما هذا الوقت؟ 🤔';

        ClockGame.renderReadOptions(timeText);
    },

    getHourAngle: (hour) => (hour % 12) * 30,   // exact hour number, no fractional offset

    // ============================================================
    //  READ MODE OPTIONS
    // ============================================================
    renderReadOptions: (correctText) => {
        const options = [correctText];
        const used = new Set([`${ClockGame.targetHour}-${ClockGame.targetMinute}`]);
        while (options.length < 4) {
            const h = Math.floor(Math.random() * 12) + 1;
            const m = ClockGame.MINUTES[Math.floor(Math.random() * ClockGame.MINUTES.length)];
            const key = `${h}-${m.val}`;
            if (used.has(key)) continue;
            used.add(key);
            options.push(`السَّاعَة ${ClockGame.HOUR_NAMES[h]} ${m.ar}`);
        }
        const shuffled = options.sort(() => Math.random() - 0.5);

        const area = document.getElementById('clock-action-area');
        if (!area) return;
        area.innerHTML = `<div class="clock-read-options" id="clock-read-grid"></div>`;
        const grid = document.getElementById('clock-read-grid');

        shuffled.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'clock-read-option';
            btn.textContent = opt;
            btn.addEventListener('click', () => {
                document.querySelectorAll('.clock-read-option').forEach(b => b.style.pointerEvents = 'none');
                const isCorrect = opt === correctText;
                btn.classList.add(isCorrect ? 'correct' : 'wrong');
                if (!isCorrect) {
                    document.querySelectorAll('.clock-read-option').forEach(b => {
                        if (b.textContent === correctText) b.classList.add('correct');
                    });
                }
                ClockGame.handleResult(isCorrect, correctText);
            });
            grid.appendChild(btn);
        });
    },

    // ============================================================
    //  SET MODE CHECK
    // ============================================================
    checkAnswer: () => {
        if (ClockGame._checkingSet) return;
        ClockGame._checkingSet = true;
        const checkBtn = document.getElementById('clock-check');
        if (checkBtn) checkBtn.disabled = true;

        document.querySelectorAll('.clock-number.glow').forEach(el => el.classList.remove('glow'));
        document.getElementById('clock-container')?.classList.remove('wiggle');

        const minObj = ClockGame.MINUTES.find(m => m.val === ClockGame.targetMinute);
        const expectedMinAngle  = minObj.angle;
        const expectedHourAngle = (ClockGame.targetHour % 12) * 30;

        // Minute: snap to quarter (tolerance ±20°)
        const minDiff  = [0, 360, -360].map(off => Math.abs(ClockGame.minuteAngle - expectedMinAngle  + off));
        const minCorrect  = Math.min(...minDiff) < 20;

        // Hour: at the correct number (tolerance ±25°)
        const hourDiff = [0, 360, -360].map(off => Math.abs(ClockGame.hourAngle  - expectedHourAngle + off));
        const hourCorrect = Math.min(...hourDiff) < 25;

        const correct = minCorrect && hourCorrect;

        // On wrong: animate hands to correct position so the child sees the answer
        if (!correct) {
            ClockGame._schedule(() => {
                ClockGame.hourAngle   = expectedHourAngle;
                ClockGame.minuteAngle = expectedMinAngle;
                ClockGame.updateHands(true);
                // Highlight correct numbers
                const hEl = document.getElementById('clock-num-' + ClockGame.targetHour);
                if (hEl) hEl.classList.add('glow');
                const mNum = ClockGame.targetMinute === 0 ? 12 : ClockGame.targetMinute / 5;
                const mEl = document.getElementById('clock-num-' + mNum);
                if (mEl) mEl.classList.add('glow');
            }, 300);
        }

        ClockGame.handleResult(correct, '');
    },

    // ============================================================
    //  HANDLE RESULT (shared by set/read/race)
    // ============================================================
    handleResult: (correct, timeText) => {
        if (!ClockGame._active) return;
        if (correct) {
            ClockGame.streak++;
            const bonus = Math.min(ClockGame.streak, 3);
            ClockGame.score += 10 * bonus;
            Utils.playSound('correct-sound');

            if (ClockGame.mode === 'set') {
                ClockGame.setCompleted++;
                // Animate hands spin
                const hh = document.getElementById('hour-hand');
                const mh = document.getElementById('minute-hand');
                if (hh) { hh.classList.add('hands-spin'); ClockGame._schedule(() => hh.classList.remove('hands-spin'), 800); }
                if (mh) { mh.classList.add('hands-spin'); ClockGame._schedule(() => mh.classList.remove('hands-spin'), 800); }

                // Update progress dots
                ClockGame.renderSetDots();
                const badge = document.getElementById('set-progress-badge');
                if (badge) badge.textContent = `${ClockGame.setCompleted} / ${ClockGame.setTotal}`;

                if (ClockGame.setCompleted >= ClockGame.setTotal) {
                    ClockGame._schedule(ClockGame.showTierComplete, 900);
                    return;
                }

                Utils.showToast(ClockGame.streak >= 2 ? `🔥 سلسلة ${ClockGame.streak}!` : '✅ ممتاز!', 'success');
                if (ClockGame.setCompleted % 4 === 0) Utils.triggerConfetti();

            } else {
                // Read/Race
                const hh = document.getElementById('hour-hand');
                const mh = document.getElementById('minute-hand');
                if (hh) { hh.classList.add('hands-spin'); ClockGame._schedule(() => hh.classList.remove('hands-spin'), 800); }
                if (mh) { mh.classList.add('hands-spin'); ClockGame._schedule(() => mh.classList.remove('hands-spin'), 800); }

                Utils.showToast(ClockGame.streak >= 2 ? `🔥 سلسلة ${ClockGame.streak}! +${10 * bonus}` : `✅ ممتاز! +${10 * bonus}`, 'success');
                ClockGame.speakTime(timeText); // Speak correct time in read/race modes
                if (ClockGame.score >= 30 && ClockGame.score % 30 < 10) Utils.triggerConfetti();
            }

        } else {
            ClockGame.streak = 0;
            Utils.playSound('wrong-sound');

            if (ClockGame.mode !== 'set') {
                const container = document.getElementById('clock-container');
                if (container) { void container.offsetWidth; container.classList.add('wiggle'); }
                Utils.showToast('فكِّري مرة أخرى! 💡');
            } else {
                Utils.showToast('حاولي ثانيةً! انظري للأرقام المُضيئة 💡');
            }
        }

        // Update score display (read/race only)
        const scoreEl  = document.getElementById('clock-score-val');
        const streakEl = document.getElementById('clock-streak');
        if (scoreEl) scoreEl.textContent = ClockGame.score;
        if (streakEl) {
            streakEl.style.display = ClockGame.streak >= 2 ? 'block' : 'none';
            streakEl.textContent = `🔥 ×${ClockGame.streak}`;
        }

        // Advance to next question
        const delay = correct ? 1600 : 2600;
        clearTimeout(ClockGame._genTimeout);
        if (ClockGame.mode === 'set') {
            if (!correct) {
                // Put the failed question back at a random later position (retry)
                ClockGame._genTimeout = ClockGame._schedule(() => {
                    const retryPos = Math.floor(Math.random() * Math.max(1, ClockGame.setQueue.length)) + 1;
                    ClockGame.setQueue.splice(retryPos, 0, { hour: ClockGame.targetHour, minute: ClockGame.targetMinute });
                    ClockGame._checkingSet = false;
                    ClockGame.generateChallenge();
                }, delay);
            } else {
                ClockGame._genTimeout = ClockGame._schedule(() => {
                    ClockGame._checkingSet = false;
                    ClockGame.generateChallenge();
                }, delay);
            }
        } else if (ClockGame.mode !== 'race') {
            ClockGame._genTimeout = ClockGame._schedule(ClockGame.generateChallenge, delay);
        } else {
            ClockGame._genTimeout = ClockGame._schedule(ClockGame.generateChallenge, correct ? 1200 : 2000);
        }
    },

    // ============================================================
    //  TIER COMPLETE SCREEN
    // ============================================================
    showTierComplete: () => {
        if (!ClockGame._active) return;
        ClockGame._checkingSet = false;
        if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
            app.addReward(3, 30);
        }
        Utils.triggerConfetti();
        Utils.playSound('correct-sound');
        const tier = ClockGame.TIERS[ClockGame.setTier - 1];
        const nextTier = ClockGame.TIERS[ClockGame.setTier]; // undefined if last

        document.querySelectorAll('.clock-fullscreen-overlay').forEach(el => el.remove());
        const wrap = document.createElement('div');
        wrap.className = 'clock-fullscreen-overlay';
        wrap.style.cssText = `
            position:fixed;inset:0;
            background:linear-gradient(135deg, ${tier.color}cc, #1a1a2e);
            display:flex;flex-direction:column;align-items:center;justify-content:center;
            gap:18px;z-index:9999;text-align:center;color:white;padding:24px;
            font-family:'Cairo',sans-serif;
        `;
        wrap.innerHTML = `
            <div style="font-size:5rem;animation:iconBounce 0.6s ease;">${tier.icon}</div>
            <h2 style="font-size:2.5rem;font-weight:900;">أحسنتِ! 🌟</h2>
            <p style="font-size:1.3rem;opacity:0.85;">أنهيتِ مستوى <strong>${tier.name}</strong></p>
            <div style="font-size:1.1rem;opacity:0.7;">${ClockGame.setTotal} سؤال بنجاح ✓</div>
            <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:10px;">
                ${nextTier ? `
                <button class="clock-check-btn" onclick="this.closest('.clock-fullscreen-overlay').remove(); ClockGame.startSetTier(${nextTier.id});">
                    ${nextTier.icon} التالي: ${nextTier.name}
                </button>` : `
                <button class="clock-check-btn" onclick="this.closest('.clock-fullscreen-overlay').remove(); Utils.triggerConfetti();">
                    🏆 أنهيتِ الكل!
                </button>`}
                <button class="clock-check-btn" style="background:rgba(255,255,255,0.15);box-shadow:none;" onclick="this.closest('.clock-fullscreen-overlay').remove(); ClockGame.startSetTier(${ClockGame.setTier});">
                    🔄 مرة أخرى
                </button>
                <button class="clock-check-btn" style="background:rgba(255,255,255,0.1);box-shadow:none;" onclick="this.closest('.clock-fullscreen-overlay').remove(); ClockGame.renderSetTierSelector();">
                    📋 اختيار مستوى
                </button>
            </div>
        `;
        document.body.appendChild(wrap);
    },

    // ============================================================
    //  RACE TIMER
    // ============================================================
    startRaceTimer: () => {
        clearInterval(ClockGame.raceInterval);
        ClockGame.raceInterval = setInterval(() => {
            if (!ClockGame._active || ClockGame.mode !== 'race') {
                clearInterval(ClockGame.raceInterval);
                ClockGame.raceInterval = null;
                return;
            }
            ClockGame.raceTimeLeft--;
            const el  = document.getElementById('race-time');
            const bar = document.getElementById('race-bar');
            if (el)  el.textContent = ClockGame.raceTimeLeft;
            if (bar) bar.style.width = (ClockGame.raceTimeLeft / 60 * 100) + '%';
            if (ClockGame.raceTimeLeft <= 0) {
                clearInterval(ClockGame.raceInterval);
                ClockGame.raceInterval = null;
                ClockGame.endRace();
            }
        }, 1000);
    },

    endRace: () => {
        if (!ClockGame._active) return;
        const stars = Math.min(3, Math.floor(ClockGame.score / 40));
        if (typeof app !== 'undefined' && app.addReward) app.addReward(stars, ClockGame.score * 3);
        Utils.triggerConfetti();
        document.querySelectorAll('.clock-fullscreen-overlay').forEach(el => el.remove());
        const wrap = document.createElement('div');
        wrap.className = 'clock-fullscreen-overlay';
        wrap.style.cssText = `position:fixed;inset:0;background:linear-gradient(135deg,#667eea,#764ba2);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;z-index:9999;text-align:center;color:white;padding:20px;font-family:'Cairo',sans-serif;`;
        wrap.innerHTML = `
            <div style="font-size:5rem;">⏱️</div>
            <h2 style="font-size:2.5rem;font-weight:900;">انتهى الوقت!</h2>
            <p style="font-size:1.5rem;opacity:0.85;">${ClockGame.questionsAnswered} سؤال | ⭐ ${ClockGame.score} نقطة</p>
            <div style="font-size:2.5rem;">${'⭐'.repeat(stars) || '—'}</div>
            <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:10px;">
                <button class="clock-check-btn" onclick="this.closest('.clock-fullscreen-overlay').remove(); ClockGame.startMode('race');">مرة أخرى 🔄</button>
                <button class="clock-check-btn" style="background:rgba(255,255,255,0.2);box-shadow:none;" onclick="this.closest('.clock-fullscreen-overlay').remove(); ClockGame.init();">العودة 🏠</button>
            </div>
        `;
        document.body.appendChild(wrap);
    },

    // ============================================================
    //  DRAG EVENTS
    // ============================================================
    setupDragEvents: () => {
        ClockGame._clearDragListeners();
        const hourHand   = document.getElementById('hour-hand');
        const minuteHand = document.getElementById('minute-hand');
        const container  = document.getElementById('clock-container');
        if (!hourHand || !minuteHand || !container) return;

        const getAngle = (e) => {
            const rect = container.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top  + rect.height / 2;
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            let angle = Math.atan2(clientY - cy, clientX - cx) * (180 / Math.PI) + 90;
            if (angle < 0) angle += 360;
            if (angle >= 360) angle -= 360;
            return angle;
        };

        const onMove = (e) => {
            if (!ClockGame.isDragging) return;
            e.preventDefault();
            const angle = getAngle(e);
            if (ClockGame.isDragging === 'hour')   ClockGame.hourAngle   = angle;
            else                                    ClockGame.minuteAngle = angle;
            ClockGame.updateHands(false);
        };

        const onEnd = () => {
            if (!ClockGame.isDragging) return;
            if (ClockGame.isDragging === 'minute') {
                // Snap to nearest quarter
                const snaps = [0, 90, 180, 270, 360];
                let closest = 0, best = Infinity;
                snaps.forEach(s => {
                    let d = Math.abs(ClockGame.minuteAngle - s);
                    if (d > 180) d = 360 - d;
                    if (d < best) { best = d; closest = s; }
                });
                ClockGame.minuteAngle = closest === 360 ? 0 : closest;
            } else {
                // Snap to nearest hour (every 30°)
                ClockGame.hourAngle = Math.round(ClockGame.hourAngle / 30) * 30;
                if (ClockGame.hourAngle >= 360) ClockGame.hourAngle = 0;
            }
            ClockGame.updateHands(true);
            ClockGame.isDragging = null;
        };

        ClockGame._dragHandlers = { onMove, onEnd };
        hourHand.addEventListener('touchstart',   (e) => { e.preventDefault(); ClockGame.isDragging = 'hour'; },   { passive: false });
        minuteHand.addEventListener('touchstart', (e) => { e.preventDefault(); ClockGame.isDragging = 'minute'; }, { passive: false });
        document.addEventListener('touchmove', onMove, { passive: false });
        document.addEventListener('touchend', onEnd);

        hourHand.addEventListener('mousedown',   () => { ClockGame.isDragging = 'hour'; });
        minuteHand.addEventListener('mousedown', () => { ClockGame.isDragging = 'minute'; });
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onEnd);
    },

    updateHands: (withTransition = false) => {
        const h = document.getElementById('hour-hand');
        const m = document.getElementById('minute-hand');
        if (!h || !m) return;
        const t = withTransition ? 'transform 0.4s cubic-bezier(0.175,0.885,0.32,1.275)' : 'none';
        h.style.transition = t;
        m.style.transition = t;
        h.style.transform = `rotate(${ClockGame.hourAngle}deg)`;
        m.style.transform = `rotate(${ClockGame.minuteAngle}deg)`;
    },

    // ============================================================
    //  TTS (read/race only)
    // ============================================================
    playAudio: () => {
        if (ClockGame.mode === 'set') return; // no TTS in set mode
        const text = document.getElementById('clock-question-text')?.textContent;
        if (!text) return;
        ClockGame.speakTime(text);
    },

    speakTime: (text) => {
        if (typeof Utils !== 'undefined' && Utils.speakArabic) {
            Utils.speakArabic(text, { rate: 0.75, pitch: 1.1 });
            return;
        }
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(text);
        utt.lang = 'ar-SA';
        utt.rate = 0.75;
        utt.pitch = 1.1;
        window.speechSynthesis.speak(utt);
    },
};
