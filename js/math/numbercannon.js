// ============================================================
// رامية الأرقام — Number Cannon
// Arcade-style mental math game: pick the correct answer fast!
// ============================================================

const NumberCannon = (() => {
    const QUESTION_TIME = 12; // seconds per question
    const TOTAL_ROUNDS = 10;
    const OPERATIONS = [
        { label: '×', fn: (a, b) => a * b, aRange: [2, 9], bRange: [2, 10] },
        { label: '+', fn: (a, b) => a + b, aRange: [10, 50], bRange: [5, 40] },
        { label: '-', fn: (a, b) => a - b, aRange: [20, 80], bRange: [5, 30] },
    ];

    let state = {
        score: 0,
        lives: 3,
        round: 0,
        currentQ: null,
        timeLeft: QUESTION_TIME,
        timerInterval: null,
        timeBarInterval: null,
        isRunning: false,
        container: null,
        difficulty: 'easy', // easy | medium | hard
    };

    function getContainer() { return state.container; }

    function genQuestion(difficulty) {
        let ops = difficulty === 'easy'
            ? [OPERATIONS[0]]
            : difficulty === 'medium'
            ? [OPERATIONS[0], OPERATIONS[1]]
            : OPERATIONS;

        const op = ops[Math.floor(Math.random() * ops.length)];
        let a = randInt(op.aRange[0], op.aRange[1]);
        let b = randInt(op.bRange[0], op.bRange[1]);

        // For subtraction ensure positive result
        if (op.label === '-' && a < b) [a, b] = [b, a];

        const answer = op.fn(a, b);
        const question = `${a} ${op.label} ${b} = ?`;

        // Generate distractors
        const choices = new Set([answer]);
        while (choices.size < 4) {
            const offset = randInt(-15, 15);
            const d = answer + offset;
            if (d > 0 && d !== answer) choices.add(d);
        }
        return {
            text: question,
            answer,
            choices: [...choices].sort(() => Math.random() - 0.5),
        };
    }

    function randInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    // ---- STAR FIELD ----
    function renderStars(container) {
        for (let i = 0; i < 30; i++) {
            const s = document.createElement('div');
            s.className = 'cannon-star';
            s.style.cssText = `
                width: ${randInt(1, 3)}px;
                height: ${randInt(1, 3)}px;
                top: ${Math.random() * 100}%;
                left: ${Math.random() * 100}%;
                animation-delay: ${Math.random() * 3}s;
                animation-duration: ${1 + Math.random() * 2}s;
            `;
            container.appendChild(s);
        }
    }

    // ---- START SCREEN ----
    function showStart() {
        const gameArea = document.getElementById('cannon-game-area');
        gameArea.innerHTML = '';

        const sky = document.createElement('div');
        sky.className = 'cannon-sky';
        // Override fixed height so start screen content is fully visible
        sky.style.height = 'auto';
        sky.style.minHeight = '480px';
        renderStars(sky);

        const screen = document.createElement('div');
        screen.className = 'cannon-start-screen';
        screen.innerHTML = `
            <div class="cannon-big-emoji">🎯</div>
            <h2>رامية الأرقام!</h2>
            <p>اختاري الإجابة الصحيحة قبل انتهاء الوقت</p>
            <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center; margin:10px 0;">
                <button class="cannon-start-btn" id="diff-easy" style="background: linear-gradient(135deg,#55efc4,#00b894); color:#006b54; box-shadow:0 6px 0 #007a55;">سهل ⭐</button>
                <button class="cannon-start-btn" id="diff-medium">متوسط ⭐⭐</button>
                <button class="cannon-start-btn" id="diff-hard" style="background:linear-gradient(135deg,#ff7675,#d63031); color:white; box-shadow:0 6px 0 #9b1c1c;">صعب ⭐⭐⭐</button>
            </div>
        `;
        sky.appendChild(screen);
        gameArea.appendChild(sky);

        document.getElementById('diff-easy').addEventListener('click', () => startGame('easy'));
        document.getElementById('diff-medium').addEventListener('click', () => startGame('medium'));
        document.getElementById('diff-hard').addEventListener('click', () => startGame('hard'));
    }

    // ---- GAME LOOP ----
    function startGame(difficulty) {
        state.score = 0;
        state.lives = 3;
        state.round = 0;
        state.difficulty = difficulty;
        state.isRunning = true;
        nextRound();
    }

    let pendingTimer = null;

    function nextRound() {
        if (!state.isRunning) return;
        if (state.round >= TOTAL_ROUNDS) { endGame(true); return; }
        if (state.lives <= 0) { endGame(false); return; }

        state.round++;
        state.currentQ = genQuestion(state.difficulty);
        state.timeLeft = QUESTION_TIME;
        renderQuestion();
        startTimer();
    }

    function renderQuestion() {
        const gameArea = document.getElementById('cannon-game-area');
        if (!gameArea) return;
        gameArea.innerHTML = '';

        // Sky
        const sky = document.createElement('div');
        sky.className = 'cannon-sky';
        renderStars(sky);

        sky.innerHTML += `
            <div class="cannon-lives" id="cannon-lives">${'❤️'.repeat(state.lives)}${'🖤'.repeat(Math.max(0, 3 - state.lives))}</div>
            <div class="cannon-score-display" id="cannon-score">⭐ ${state.score}</div>
            <div class="cannon-question-bubble" id="cannon-q">${state.currentQ.text}</div>
            <div class="cannon-time-bar" id="cannon-time-bar" style="width:100%;"></div>
        `;

        // Info bar
        const info = document.createElement('div');
        info.className = 'cannon-info-bar';
        info.innerHTML = `
            <span>السؤال ${state.round} من ${TOTAL_ROUNDS}</span>
            <span class="cannon-round-badge">${state.difficulty === 'easy' ? 'سهل ⭐' : state.difficulty === 'medium' ? 'متوسط ⭐⭐' : 'صعب ⭐⭐⭐'}</span>
        `;

        // Answers
        const answers = document.createElement('div');
        answers.className = 'cannon-answers';
        state.currentQ.choices.forEach(choice => {
            const btn = document.createElement('button');
            btn.className = 'cannon-answer-btn';
            btn.textContent = choice;
            btn.addEventListener('click', () => handleAnswer(btn, choice));
            answers.appendChild(btn);
        });

        gameArea.appendChild(sky);
        gameArea.appendChild(info);
        gameArea.appendChild(answers);
    }

    function startTimer() {
        clearInterval(state.timerInterval);
        if (!state.isRunning) return;
        const bar = () => document.getElementById('cannon-time-bar');
        state.timeLeft = QUESTION_TIME;

        state.timerInterval = setInterval(() => {
            if (!state.isRunning) {
                clearInterval(state.timerInterval);
                state.timerInterval = null;
                return;
            }
            state.timeLeft--;
            const pct = (state.timeLeft / QUESTION_TIME) * 100;
            if (bar()) bar().style.width = pct + '%';

            if (state.timeLeft <= 0) {
                clearInterval(state.timerInterval);
                state.timerInterval = null;
                timeUp();
            }
        }, 1000);
    }

    function timeUp() {
        if (!state.isRunning) return;
        state.lives--;
        Utils.playSound('wrong-sound');
        Utils.showToast(`⏰ انتهى الوقت! الإجابة: ${state.currentQ.answer}`, 'error');
        clearTimeout(pendingTimer);
        pendingTimer = setTimeout(() => { pendingTimer = null; nextRound(); }, 1000);
    }

    function handleAnswer(btn, choice) {
        if (!state.isRunning) return;
        clearInterval(state.timerInterval);
        state.timerInterval = null;

        const allBtns = document.querySelectorAll('.cannon-answer-btn');
        allBtns.forEach(b => b.style.pointerEvents = 'none');

        if (choice === state.currentQ.answer) {
            btn.classList.add('correct-hit');
            state.score += state.difficulty === 'easy' ? 10 : state.difficulty === 'medium' ? 15 : 20;
            state.score += Math.floor(state.timeLeft * 0.5); // time bonus
            Utils.playSound('correct-sound');
            Utils.showToast('صحيح! 🎯', 'success');

            const scoreEl = document.getElementById('cannon-score');
            if (scoreEl) scoreEl.textContent = `⭐ ${state.score}`;
        } else {
            btn.classList.add('wrong-hit');
            state.lives--;
            Utils.playSound('wrong-sound');
            Utils.showToast(`الإجابة: ${state.currentQ.answer} 💡`);

            const livesEl = document.getElementById('cannon-lives');
            if (livesEl) livesEl.innerHTML = `${'❤️'.repeat(Math.max(0, state.lives))}${'🖤'.repeat(Math.max(0, 3 - state.lives))}`;
        }

        clearTimeout(pendingTimer);
        if (state.lives <= 0) {
            pendingTimer = setTimeout(() => { pendingTimer = null; if (state.isRunning) endGame(false); }, 800);
        } else {
            pendingTimer = setTimeout(() => { pendingTimer = null; nextRound(); }, 900);
        }
    }

    // ---- END SCREEN ----
    function endGame(won) {
        state.isRunning = false;
        clearInterval(state.timerInterval);
        state.timerInterval = null;
        clearTimeout(pendingTimer);
        pendingTimer = null;

        const starsEarned = Math.min(3, Math.floor(state.score / 60));
        if (typeof app !== 'undefined' && app.addReward) app.addReward(starsEarned, state.score);

        const gameArea = document.getElementById('cannon-game-area');
        if (!gameArea) return;
        gameArea.innerHTML = '';

        const sky = document.createElement('div');
        sky.className = 'cannon-sky';
        // Override fixed height for end screen
        sky.style.height = 'auto';
        sky.style.minHeight = '480px';
        renderStars(sky);

        const screen = document.createElement('div');
        screen.className = 'cannon-end-screen';
        screen.innerHTML = `
            <div class="cannon-big-emoji">${won ? '🏆' : '💪'}</div>
            <h2>${won ? 'بطلة الأرقام!' : 'لا بأس، حاولي مجدداً!'}</h2>
            <p>النقاط: ⭐ ${state.score}</p>
            <p>${'⭐'.repeat(starsEarned) || '—'}</p>
            <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center; margin-top:16px;">
                <button class="cannon-play-again-btn" id="cannon-retry">العب مجدداً 🔄</button>
                <button class="cannon-play-again-btn" id="cannon-home" style="background:linear-gradient(135deg,#a29bfe,#6c5ce7); color:white; box-shadow:0 6px 0 #4834d4;">العودة 🏠</button>
            </div>
        `;
        sky.appendChild(screen);
        gameArea.appendChild(sky);

        if (won) Utils.triggerConfetti();

        document.getElementById('cannon-retry').addEventListener('click', showStart);
        document.getElementById('cannon-home').addEventListener('click', () => app.exitNumberCannon());
    }

    function init(container) {
        cleanup();
        state.container = container;
        showStart();
    }

    function cleanup() {
        clearInterval(state.timerInterval);
        state.timerInterval = null;
        clearTimeout(pendingTimer);
        pendingTimer = null;
        state.isRunning = false;
    }

    return { init, cleanup };
})();
