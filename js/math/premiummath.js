const PremiumMath = {
    worldData: null,
    equations: [],
    currentEqIndex: 0,
    currentPhase: 1, // 1: Visual Slider, 2: Quiz, 3: Numpad
    container: null,
    numpadInput: "",

    init: (worldId) => {
        if (worldId === 'master') {
            PremiumMath.worldData = {
                id: 'master',
                title: "تحدي الأبطال (مراجعة 6, 7, 8)",
                bgGradient: "linear-gradient(135deg, #fff, #ff7675)"
            };
            
            const allEqs = [
                ...MathWorldsData[6].equations,
                ...MathWorldsData[7].equations,
                ...MathWorldsData[8].equations
            ];
            allEqs.sort(() => Math.random() - 0.5);
            PremiumMath.equations = allEqs.slice(0, 18);
            
            PremiumMath.currentEqIndex = 0;
            PremiumMath.currentPhase = 2; // skip visual phase
            PremiumMath.container = document.getElementById('premium-math-session');
            
            const gameArea = document.getElementById('math-game-container');
            gameArea.style.background = PremiumMath.worldData.bgGradient;
            
            PremiumMath.renderHeader();
            PremiumMath.startPhase2();
        } else {
            PremiumMath.worldData = MathWorldsData[worldId];
            PremiumMath.equations = [...PremiumMath.worldData.equations];
            PremiumMath.currentEqIndex = 0;
            PremiumMath.currentPhase = 1;
            PremiumMath.container = document.getElementById('premium-math-session');
            
            const gameArea = document.getElementById('math-game-container');
            gameArea.style.background = PremiumMath.worldData.bgGradient;

            PremiumMath.renderHeader();
            PremiumMath.startPhase1();
        }
    },

    renderHeader: () => {
        const titleEl = document.getElementById('math-stage-title');
        titleEl.textContent = PremiumMath.worldData.title;
    },

    updateProgressBar: () => {
        // Total steps = 3 phases. Phase 1 is 1 step. Phase 2 is equations.length. Phase 3 is equations.length.
        // Simplified progress: 0 to 100%
        let progress = 0;
        if (PremiumMath.currentPhase === 1) progress = 10;
        else if (PremiumMath.currentPhase === 2) {
            progress = 10 + (PremiumMath.currentEqIndex / PremiumMath.equations.length) * 40;
        } else if (PremiumMath.currentPhase === 3) {
            progress = 50 + (PremiumMath.currentEqIndex / PremiumMath.equations.length) * 50;
        }
        
        const fill = document.getElementById('pm-progress-fill');
        if (fill) fill.style.width = `${progress}%`;
    },

    // -----------------------------------------------------
    // PHASE 1: Visual Slider
    // -----------------------------------------------------
    startPhase1: () => {
        PremiumMath.currentPhase = 1;
        const multiplier = PremiumMath.worldData.id;
        
        PremiumMath.container.innerHTML = `
            <div class="pm-header">
                <h3>دعينا نستكشف جدول ${multiplier} بذكاء 💡</h3>
                <div class="pm-progress-bar"><div id="pm-progress-fill" class="pm-progress-fill"></div></div>
                <button class="danger-btn" style="padding: 5px 10px;" onclick="app.goToMathMap()">خروج</button>
            </div>
            <div class="pm-phase" id="phase-container">
                <div class="slider-equation" id="slider-equation">${multiplier} × 1 = ${multiplier}</div>
                <div class="visual-grid" id="visual-grid" style="grid-template-columns: repeat(${multiplier}, 1fr);">
                    <!-- Blocks injected here -->
                </div>
                <div class="slider-container">
                    <input type="range" min="1" max="10" value="1" class="pm-slider" id="math-slider">
                    <p style="color: var(--text-light); font-weight: bold;">اسحبي لتري كيف يتضاعف الرقم!</p>
                </div>
                <button class="primary-btn" id="finish-phase1-btn" style="margin-top: 30px; display: none;">أنا مستعدة للتحدي!</button>
            </div>
        `;
        
        PremiumMath.updateProgressBar();
        PremiumMath.renderVisualBlocks(1);

        const slider = document.getElementById('math-slider');
        slider.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            document.getElementById('slider-equation').textContent = `${multiplier} × ${val} = ${multiplier * val}`;
            PremiumMath.renderVisualBlocks(val);
            
            if (val >= 10) {
                document.getElementById('finish-phase1-btn').style.display = 'block';
            }
        });

        document.getElementById('finish-phase1-btn').onclick = () => {
            Utils.playSound('correct-sound');
            PremiumMath.startPhase2();
        };
    },

    renderVisualBlocks: (count) => {
        const grid = document.getElementById('visual-grid');
        grid.innerHTML = '';
        const total = PremiumMath.worldData.id * count;
        
        for (let i = 0; i < total; i++) {
            const block = document.createElement('div');
            block.className = 'visual-block';
            block.style.background = PremiumMath.worldData.themeColor;
            block.textContent = PremiumMath.worldData.icon;
            grid.appendChild(block);
        }
    },

    // -----------------------------------------------------
    // PHASE 2: Smart Quiz (Multiple Choice)
    // -----------------------------------------------------
    startPhase2: () => {
        PremiumMath.currentPhase = 2;
        PremiumMath.currentEqIndex = 0;
        PremiumMath.equations.sort(() => Math.random() - 0.5); // Shuffle for quiz
        PremiumMath.renderQuizQuestion();
    },

    renderQuizQuestion: () => {
        if (PremiumMath.currentEqIndex >= PremiumMath.equations.length) {
            Utils.triggerConfetti();
            Utils.playLevelUp();
            PremiumMath.startPhase3();
            return;
        }

        const eq = PremiumMath.equations[PremiumMath.currentEqIndex];
        const correctAnswer = eq.a;

        PremiumMath.container.innerHTML = `
            <div class="pm-header">
                <h3>تحدي الاختيار الذكي 🧠</h3>
                <div class="pm-progress-bar"><div id="pm-progress-fill" class="pm-progress-fill"></div></div>
                <button class="danger-btn" style="padding: 5px 10px;" onclick="app.goToMathMap()">خروج</button>
            </div>
            <div class="pm-phase" id="phase-container">
                <div class="quiz-equation">${eq.q} = ?</div>
                <div class="choices-grid" id="choices-grid">
                    <!-- Choices injected here -->
                </div>
            </div>
        `;
        PremiumMath.updateProgressBar();

        // Generate choices
        let answers = [correctAnswer];
        while (answers.length < 4) {
            const offset = Math.floor(Math.random() * 20) - 10;
            const dist = correctAnswer + offset;
            if (dist > 0 && !answers.includes(dist)) answers.push(dist);
        }
        answers = (typeof Utils !== 'undefined' && Utils.shuffle) ? Utils.shuffle(answers) : answers.sort(() => Math.random() - 0.5);

        const grid = document.getElementById('choices-grid');
        answers.forEach(ans => {
            const btn = document.createElement('button');
            btn.className = 'choice-btn';
            btn.textContent = ans;
            btn.onclick = () => PremiumMath.handleQuizAnswer(btn, ans, eq);
            grid.appendChild(btn);
        });
    },

    handleQuizAnswer: (btn, ans, eq) => {
        // Disable all buttons to prevent double clicking
        const allBtns = document.querySelectorAll('.choice-btn');
        allBtns.forEach(b => b.disabled = true);

        if (ans === eq.a) {
            btn.classList.add('correct');
            Utils.playSound('correct-sound');
            clearTimeout(PremiumMath._pendingTimer);
            PremiumMath._pendingTimer = setTimeout(() => {
                PremiumMath._pendingTimer = null;
                PremiumMath.currentEqIndex++;
                PremiumMath.renderQuizQuestion();
            }, 800);
        } else {
            btn.classList.add('wrong');
            Utils.playSound('wrong-sound');
            
            // Smart Feedback: Show the visual grid to remind her
            const parts = eq.q.split('×');
            const num1 = parts[0].trim();
            const num2 = parts[1].trim();
            
            Utils.showFeedback(false, `تذكري يا بطلة: ${eq.q} يعني ${num1} مكررة ${num2} مرات وتساوي ${eq.a}. لنحاول مرة أخرى!`, () => {
                // Re-render same question
                PremiumMath.renderQuizQuestion();
            });
        }
    },

    // -----------------------------------------------------
    // PHASE 3: Numpad Mastery
    // -----------------------------------------------------
    startPhase3: () => {
        PremiumMath.currentPhase = 3;
        PremiumMath.currentEqIndex = 0;
        PremiumMath._submitting = false;
        PremiumMath.equations = (typeof Utils !== 'undefined' && Utils.shuffle) ? Utils.shuffle(PremiumMath.equations) : PremiumMath.equations.sort(() => Math.random() - 0.5);
        PremiumMath.numpadInput = "";
        PremiumMath.renderNumpadQuestion();
    },

    renderNumpadQuestion: () => {
        PremiumMath._submitting = false;
        if (PremiumMath.currentEqIndex >= PremiumMath.equations.length) {
            PremiumMath.finishSession();
            return;
        }

        const eq = PremiumMath.equations[PremiumMath.currentEqIndex];
        PremiumMath.numpadInput = "";

        PremiumMath.container.innerHTML = `
            <div class="pm-header">
                <h3>تحدي الذاكرة النهائي 🏆</h3>
                <div class="pm-progress-bar"><div id="pm-progress-fill" class="pm-progress-fill"></div></div>
                <button class="danger-btn" style="padding: 5px 10px;" onclick="app.goToMathMap()">خروج</button>
            </div>
            <div class="pm-phase" id="phase-container">
                <div class="quiz-equation">${eq.q} = ?</div>
                <div class="numpad-display" id="numpad-display"></div>
                <div class="numpad-grid">
                    <button class="numpad-btn" onclick="PremiumMath.numpadType('1')">1</button>
                    <button class="numpad-btn" onclick="PremiumMath.numpadType('2')">2</button>
                    <button class="numpad-btn" onclick="PremiumMath.numpadType('3')">3</button>
                    <button class="numpad-btn" onclick="PremiumMath.numpadType('4')">4</button>
                    <button class="numpad-btn" onclick="PremiumMath.numpadType('5')">5</button>
                    <button class="numpad-btn" onclick="PremiumMath.numpadType('6')">6</button>
                    <button class="numpad-btn" onclick="PremiumMath.numpadType('7')">7</button>
                    <button class="numpad-btn" onclick="PremiumMath.numpadType('8')">8</button>
                    <button class="numpad-btn" onclick="PremiumMath.numpadType('9')">9</button>
                    <button class="numpad-btn action" onclick="PremiumMath.numpadType('CLEAR')">مسح</button>
                    <button class="numpad-btn" onclick="PremiumMath.numpadType('0')">0</button>
                    <button class="numpad-btn action" onclick="PremiumMath.numpadType('DEL')">⌫</button>
                    <button class="numpad-btn submit" onclick="PremiumMath.numpadSubmit()">تأكيد الإجابة</button>
                </div>
            </div>
        `;
        PremiumMath.updateProgressBar();
    },

    numpadType: (val) => {
        if (PremiumMath._submitting) return;
        if (val === 'CLEAR') {
            PremiumMath.numpadInput = "";
        } else if (val === 'DEL') {
            PremiumMath.numpadInput = PremiumMath.numpadInput.slice(0, -1);
        } else {
            if (PremiumMath.numpadInput.length < 3) {
                PremiumMath.numpadInput += val;
            }
        }
        const display = document.getElementById('numpad-display');
        if (display) display.textContent = PremiumMath.numpadInput;
    },

    numpadSubmit: () => {
        if (PremiumMath._submitting || PremiumMath.numpadInput === "") return;
        PremiumMath._submitting = true;
        
        const eq = PremiumMath.equations[PremiumMath.currentEqIndex];
        const ans = parseInt(PremiumMath.numpadInput, 10);
        const display = document.getElementById('numpad-display');

        if (ans === eq.a) {
            if (display) {
                display.style.background = '#55efc4';
                display.style.color = 'white';
                display.style.borderColor = '#00b894';
            }
            Utils.playSound('correct-sound');
            
            clearTimeout(PremiumMath._pendingTimer);
            PremiumMath._pendingTimer = setTimeout(() => {
                PremiumMath._pendingTimer = null;
                PremiumMath.currentEqIndex++;
                PremiumMath.renderNumpadQuestion();
            }, 800);
        } else {
            if (display) {
                display.style.background = '#ff7675';
                display.style.color = 'white';
                display.style.borderColor = '#d63031';
            }
            Utils.playSound('wrong-sound');
            
            clearTimeout(PremiumMath._pendingTimer);
            PremiumMath._pendingTimer = setTimeout(() => {
                PremiumMath._pendingTimer = null;
                Utils.showFeedback(false, `إجابة قريبة! ${eq.q} تساوي ${eq.a}. لا بأس، حاولي مجدداً!`, () => {
                    PremiumMath.numpadInput = "";
                    PremiumMath.renderNumpadQuestion();
                });
            }, 400);
        }
    },

    // -----------------------------------------------------
    // FINISH
    // -----------------------------------------------------
    finishSession: () => {
        PremiumMath.container.innerHTML = `
            <div class="pm-phase" style="margin-top: 50px; text-align: center;">
                <div style="font-size: 6rem;">🏆</div>
                <h2 style="font-size: 3rem; color: #2d3436; margin: 20px 0;">أنتِ عبقرية يا ميرنا!</h2>
                <p style="font-size: 1.5rem; color: #636e72;">لقد أتقنتِ ${PremiumMath.worldData.title} بالكامل!</p>
                <button class="primary-btn" style="margin-top: 40px; font-size: 1.5rem;" onclick="app.goToMathMap()">رائعة! عودة للخريطة</button>
            </div>
        `;
        
        Utils.triggerConfetti();
        Utils.playSound('correct-sound');
        
        app.mathState.stars += 3;
        if (PremiumMath.worldData.id !== 'master') {
            app.unlockNextMathWorld(PremiumMath.worldData.id);
        } else {
            app.mathState.stars += 5; // extra stars for master
            Utils.storage.set('mathStars', app.mathState.stars);
            app.updateUI();
        }
    },

    cleanup: () => {
        clearTimeout(PremiumMath._pendingTimer);
        PremiumMath._pendingTimer = null;
        PremiumMath._submitting = false;
        PremiumMath.currentPhase = 1;
        const gameArea = document.getElementById('math-game-container');
        if (gameArea) gameArea.style.background = '';
    }
};
