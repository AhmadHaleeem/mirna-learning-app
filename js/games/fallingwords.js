// ============================================================
// الكلمات المتساقطة — Falling Words (Next Level Edition)
// Modes: Classic | Sentence | Sort | Time Attack
// Boss Waves · Combo Multiplier · Lives · Difficulty
// ============================================================

const FallingWords = (() => {

    // ──────────────────────────────────────────────────────────
    // STATE
    // ──────────────────────────────────────────────────────────
    let state = {
        mode: 'classic',        // 'classic' | 'sentence' | 'sort' | 'timeattack'
        difficulty: 'medium',   // 'easy' | 'medium' | 'hard'
        challenges: [],
        container: null,
        currentIndex: 0,
        score: 0,
        lives: 3,
        combo: 0,
        maxCombo: 0,
        wave: 1,
        gameActive: false,
        roundActive: false,
        // Sort mode
        sortCollected: [],
        sortTarget: null,
        // Time attack
        timeLeft: 60,
        timerInterval: null,
        // Personal best
        personalBest: 0,
        femaleVoice: null,
    };

    const COLORS = ['color-0','color-1','color-2','color-3','color-4'];

    const DIFFICULTY = {
        easy:   { speed: 0.6, lives: 5, distractors: 3, label: 'سهل 🌱',   color: '#00b894' },
        medium: { speed: 1.0, lives: 3, distractors: 4, label: 'متوسط ⭐', color: '#fdcb6e' },
        hard:   { speed: 1.4, lives: 2, distractors: 5, label: 'صعب 🔥',   color: '#e17055' },
    };

    const BOSS_WAVES = [3, 6, 9]; // wave numbers that are boss waves

    // ──────────────────────────────────────────────────────────
    // VOICE
    // ──────────────────────────────────────────────────────────
    function setupVoice() {
        if (!('speechSynthesis' in window)) return;
        const voices = window.speechSynthesis.getVoices();
        const arabicVoices = voices.filter(v => v.lang.startsWith('ar'));
        if (arabicVoices.length > 0) {
            state.femaleVoice = arabicVoices.find(v =>
                v.name.includes('Laila') || v.name.includes('Amira') || v.name.includes('Zeina') ||
                v.name.toLowerCase().includes('female')
            ) || arabicVoices[0];
        }
    }

    function speakWord(word) {
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(word);
        utt.lang = 'ar-SA'; utt.rate = 0.8; utt.pitch = 1.1;
        if (state.femaleVoice) utt.voice = state.femaleVoice;
        window.speechSynthesis.speak(utt);
    }

    // ──────────────────────────────────────────────────────────
    // STAR BACKGROUND
    // ──────────────────────────────────────────────────────────
    function spawnStars(container) {
        for (let i = 0; i < 50; i++) {
            const s = document.createElement('div');
            s.className = 'fw-star';
            const size = Math.random() * 2.5 + 0.5;
            s.style.cssText = `width:${size}px;height:${size}px;top:${Math.random()*100}%;left:${Math.random()*100}%;animation-delay:${Math.random()*4}s;animation-duration:${1.5+Math.random()*2.5}s;`;
            container.appendChild(s);
        }
    }

    // ──────────────────────────────────────────────────────────
    // MODE SELECTION SCREEN
    // ──────────────────────────────────────────────────────────
    function showModeSelect() {
        const c = state.container;
        c.innerHTML = '';

        const shell = document.createElement('div');
        shell.className = 'fw-shell';
        shell.id = 'fw-mode-select';
        spawnStars(shell);

        shell.innerHTML = `
            <div class="fw-mode-header">
                <div class="fw-mode-title">🌧️ الكلمات المتساقطة</div>
                <div class="fw-mode-subtitle">اختاري وضع اللعب</div>
            </div>

            <div class="fw-mode-cards">
                <button class="fw-mode-card classic" onclick="FallingWords._selectMode('classic')">
                    <div class="fw-mode-icon">🎯</div>
                    <div class="fw-mode-name">الوضع الكلاسيكي</div>
                    <div class="fw-mode-desc">اصطادي الكلمة الصحيحة قبل أن تسقط!</div>
                    <div class="fw-mode-badge">30 مستوى</div>
                </button>
                <button class="fw-mode-card sentence" onclick="FallingWords._selectMode('sentence')">
                    <div class="fw-mode-icon">📝</div>
                    <div class="fw-mode-name">اصطادي الجملة</div>
                    <div class="fw-mode-desc">أكملي الجملة بالتقاط الكلمة المناسبة</div>
                    <div class="fw-mode-badge">15 جملة</div>
                </button>
                <button class="fw-mode-card sort" onclick="FallingWords._selectMode('sort')">
                    <div class="fw-mode-icon">🔤</div>
                    <div class="fw-mode-name">رتبي الجملة</div>
                    <div class="fw-mode-desc">التقطي الكلمات بترتيبها الصحيح لتكوين جملة!</div>
                    <div class="fw-mode-badge">10 جمل</div>
                </button>
                <button class="fw-mode-card timeattack" onclick="FallingWords._selectMode('timeattack')">
                    <div class="fw-mode-icon">⏱️</div>
                    <div class="fw-mode-name">ضد الزمن</div>
                    <div class="fw-mode-desc">60 ثانية! اصطادي أكبر عدد ممكن من الكلمات!</div>
                    <div class="fw-mode-badge">تحدي الوقت</div>
                </button>
            </div>

            <div class="fw-diff-section">
                <div class="fw-diff-label">مستوى الصعوبة:</div>
                <div class="fw-diff-btns">
                    <button class="fw-diff-btn" id="fw-diff-easy"   onclick="FallingWords._setDiff('easy')">سهل 🌱</button>
                    <button class="fw-diff-btn active" id="fw-diff-medium" onclick="FallingWords._setDiff('medium')">متوسط ⭐</button>
                    <button class="fw-diff-btn" id="fw-diff-hard"   onclick="FallingWords._setDiff('hard')">صعب 🔥</button>
                </div>
            </div>

            ${state.personalBest > 0 ? `<div class="fw-pb-banner">🏆 أفضل نتيجة سابقة: <strong>${state.personalBest}</strong> نقطة</div>` : ''}
        `;
        c.appendChild(shell);
    }

    // ──────────────────────────────────────────────────────────
    // GAME SHELL (HUD)
    // ──────────────────────────────────────────────────────────
    function renderShell() {
        const c = state.container;
        c.innerHTML = '';

        const shell = document.createElement('div');
        shell.className = 'fw-shell';
        shell.id = 'fw-shell';
        spawnStars(shell);

        const diff = DIFFICULTY[state.difficulty];
        const modeLabels = {
            classic: '🎯 كلاسيكي', sentence: '📝 الجملة',
            sort: '🔤 ترتيب', timeattack: '⏱️ ضد الزمن'
        };

        shell.innerHTML += `
            <div class="fw-hud" id="fw-hud">
                <div class="fw-lives" id="fw-lives">${renderLives()}</div>
                <div class="fw-score-display" id="fw-score">⭐ ${state.score}</div>
                ${state.mode === 'timeattack'
                    ? `<span class="fw-time-badge" id="fw-time-badge">⏱️ ${state.timeLeft}s</span>`
                    : `<span class="fw-wave-badge" id="fw-wave">موجة ${state.wave}</span>`}
                <span class="fw-diff-badge" style="background:${diff.color};">${diff.label}</span>
                <span class="fw-mode-label-badge">${modeLabels[state.mode]}</span>
                <span class="fw-combo-badge" id="fw-combo" style="display:none;"></span>
            </div>
        `;

        shell.innerHTML += `<div id="fw-target-slot"></div>`;
        shell.innerHTML += `<div class="fw-falling-area" id="fw-falling-area"></div>`;

        // Sort mode: sentence builder tray
        if (state.mode === 'sort') {
            shell.innerHTML += `
                <div class="fw-sort-tray" id="fw-sort-tray">
                    <div class="fw-sort-tray-label">الجملة التي جمعتيها:</div>
                    <div class="fw-sort-words" id="fw-sort-words"></div>
                    <button class="fw-sort-check" onclick="FallingWords._checkSort()">✔ تحقق</button>
                    <button class="fw-sort-reset" onclick="FallingWords._resetSort()">🔄 إعادة</button>
                </div>
            `;
        }

        c.appendChild(shell);
    }

    function renderLives() {
        return '❤️'.repeat(Math.max(0, state.lives)) + '🖤'.repeat(Math.max(0, DIFFICULTY[state.difficulty].lives - state.lives));
    }

    function updateHUD() {
        const livesEl = document.getElementById('fw-lives');
        const scoreEl = document.getElementById('fw-score');
        const comboEl = document.getElementById('fw-combo');
        const waveEl  = document.getElementById('fw-wave');
        const timeEl  = document.getElementById('fw-time-badge');

        if (livesEl) livesEl.innerHTML = renderLives();
        if (scoreEl) scoreEl.textContent = `⭐ ${state.score}`;
        if (waveEl)  waveEl.textContent = BOSS_WAVES.includes(state.wave) ? `👾 BOSS موجة ${state.wave}!` : `موجة ${state.wave}`;
        if (timeEl)  timeEl.textContent = `⏱️ ${state.timeLeft}s`;

        if (waveEl && BOSS_WAVES.includes(state.wave)) {
            waveEl.classList.add('boss-wave');
        } else if (waveEl) {
            waveEl.classList.remove('boss-wave');
        }

        if (state.combo >= 2) {
            if (comboEl) {
                comboEl.style.display = 'block';
                comboEl.textContent = `🔥 ×${state.combo} سلسلة!`;
                comboEl.style.animation = 'none';
                comboEl.offsetHeight;
                comboEl.style.animation = '';
            }
        } else {
            if (comboEl) comboEl.style.display = 'none';
        }
    }

    // ──────────────────────────────────────────────────────────
    // ─── CLASSIC MODE ─────────────────────────────────────────
    // ──────────────────────────────────────────────────────────
    function startRound() {
        if (!state.gameActive) return;
        if (state.currentIndex >= state.challenges.length) { endGame(); return; }
        if (state.lives <= 0) { endGame(); return; }

        const challenge = state.challenges[state.currentIndex];
        const newWave = Math.floor(state.currentIndex / 3) + 1;

        if (newWave > state.wave) {
            state.wave = newWave;
            if (BOSS_WAVES.includes(state.wave)) {
                showBossBanner(state.wave);
                setTimeout(() => {
                    if (!state.gameActive) return;
                    renderTargetCard(challenge);
                    setTimeout(() => { if (state.gameActive) startFalling(challenge); }, 2000);
                }, 2500);
            } else {
                showWaveBanner(state.wave);
                setTimeout(() => {
                    if (!state.gameActive) return;
                    renderTargetCard(challenge);
                    setTimeout(() => { if (state.gameActive) startFalling(challenge); }, 1600);
                }, 1800);
            }
            return;
        }

        renderTargetCard(challenge);
        speakWord(challenge.word);
        setTimeout(() => { if (state.gameActive) startFalling(challenge); }, 1200);
    }

    function renderTargetCard(challenge) {
        const slot = document.getElementById('fw-target-slot');
        if (!slot) return;
        slot.innerHTML = `
            <div class="fw-target-card">
                <span class="fw-target-label">🎯 اصطادي:</span>
                <span class="fw-target-word" id="fw-target-word">${challenge.word}</span>
                <button class="fw-speak-btn" onclick="FallingWords._speak()">🔊</button>
            </div>
        `;
    }

    function startFalling(challenge) {
        if (!state.gameActive) return;
        state.roundActive = true;

        const area = document.getElementById('fw-falling-area');
        if (!area) return;
        area.innerHTML = '';

        const diff = DIFFICULTY[state.difficulty];
        const distCount = Math.min(diff.distractors, challenge.distractors.length);
        const allWords = [challenge.word, ...challenge.distractors.slice(0, distCount)];
        const shuffled = [...allWords].sort(() => Math.random() - 0.5);
        const areaWidth = area.clientWidth || 340;
        const colWidth = areaWidth / shuffled.length;

        const isBoss = BOSS_WAVES.includes(state.wave);
        const speedMult = diff.speed * (isBoss ? 1.5 : 1);
        const baseDuration = Math.max(2500, (8000 / speedMult) - state.currentIndex * 30);

        shuffled.forEach((word, i) => {
            const pill = document.createElement('div');
            pill.className = `fw-word ${COLORS[i % COLORS.length]}${isBoss ? ' boss-word' : ''}`;
            pill.textContent = word;
            pill.dataset.word = word;

            const maxOffset = Math.max(0, colWidth - 140);
            pill.style.left = (i * colWidth + Math.random() * maxOffset) + 'px';
            pill.style.animationDelay = (Math.random() * 1200) + 'ms';
            pill.style.animationDuration = (baseDuration + Math.random() * 600) + 'ms';

            pill.addEventListener('click', () => handleClassicClick(word, pill, challenge));
            pill.addEventListener('animationend', () => {
                if (!state.roundActive) return;
                if (pill.dataset.word === challenge.word) handleMiss(challenge);
                else pill.remove();
            });
            area.appendChild(pill);
        });
    }

    function handleClassicClick(clicked, pill, challenge) {
        if (!state.roundActive) return;
        state.roundActive = false;

        document.querySelectorAll('.fw-word').forEach(w => {
            w.style.animationPlayState = 'paused';
            w.style.pointerEvents = 'none';
        });

        if (clicked === challenge.word) {
            pill.classList.add('correct-flash');
            state.combo++;
            state.maxCombo = Math.max(state.maxCombo, state.combo);
            const mult = Math.min(state.combo, 4);
            const gained = 10 * mult;
            state.score += gained;
            showFloatScore(pill, mult > 1 ? `+${gained} ×${mult}` : `+${gained}`);
            burstParticles(pill);
            Utils.playSound('correct-sound');
            if (state.combo >= 3) Utils.triggerConfetti();
            updateHUD();
            setTimeout(() => { state.currentIndex++; startRound(); }, 900);
        } else {
            pill.classList.add('wrong-flash');
            state.combo = 0;
            state.lives--;
            document.querySelectorAll('.fw-word').forEach(w => { if (w.dataset.word === challenge.word) w.classList.add('correct-flash'); });
            Utils.playSound('wrong-sound');
            updateHUD();
            if (state.lives <= 0) setTimeout(() => endGame(), 1200);
            else setTimeout(() => { state.currentIndex++; startRound(); }, 1400);
        }
    }

    function handleMiss(challenge) {
        state.roundActive = false;
        state.lives--;
        state.combo = 0;
        Utils.playSound('wrong-sound');
        updateHUD();
        Utils.showToast(`⚠️ الكلمة سقطت! الإجابة: ${challenge.word}`);
        if (state.lives <= 0) setTimeout(() => endGame(), 800);
        else setTimeout(() => { state.currentIndex++; startRound(); }, 1000);
    }

    // ──────────────────────────────────────────────────────────
    // ─── SENTENCE MODE ─────────────────────────────────────────
    // ──────────────────────────────────────────────────────────
    function startSentenceRound() {
        if (!state.gameActive) return;
        if (state.currentIndex >= state.challenges.length) { endGame(); return; }
        if (state.lives <= 0) { endGame(); return; }

        const challenge = state.challenges[state.currentIndex];
        const slot = document.getElementById('fw-target-slot');
        if (slot) {
            slot.innerHTML = `
                <div class="fw-sentence-card">
                    <div class="fw-sentence-label">📝 أكملي الجملة:</div>
                    <div class="fw-sentence-text">${challenge.sentence}</div>
                </div>
            `;
        }

        state.roundActive = true;
        const area = document.getElementById('fw-falling-area');
        if (!area) return;
        area.innerHTML = '';

        const diff = DIFFICULTY[state.difficulty];
        const allOpts = [challenge.answer, ...challenge.distractors.slice(0, diff.distractors)];
        const shuffled = allOpts.sort(() => Math.random() - 0.5);
        const areaWidth = area.clientWidth || 340;
        const colWidth = areaWidth / shuffled.length;
        const speedMult = diff.speed;
        const baseDuration = Math.max(3000, 9000 / speedMult - state.currentIndex * 40);

        shuffled.forEach((word, i) => {
            const pill = document.createElement('div');
            pill.className = `fw-word ${COLORS[i % COLORS.length]}`;
            pill.textContent = word;
            pill.dataset.word = word;

            const maxOffset = Math.max(0, colWidth - 140);
            pill.style.left = (i * colWidth + Math.random() * maxOffset) + 'px';
            pill.style.animationDelay = (Math.random() * 1000) + 'ms';
            pill.style.animationDuration = (baseDuration + Math.random() * 600) + 'ms';

            pill.addEventListener('click', () => handleSentenceClick(word, pill, challenge));
            pill.addEventListener('animationend', () => {
                if (!state.roundActive) return;
                if (pill.dataset.word === challenge.answer) handleMiss({ word: challenge.answer });
                else pill.remove();
            });
            area.appendChild(pill);
        });
    }

    function handleSentenceClick(clicked, pill, challenge) {
        if (!state.roundActive) return;
        state.roundActive = false;

        document.querySelectorAll('.fw-word').forEach(w => {
            w.style.animationPlayState = 'paused';
            w.style.pointerEvents = 'none';
        });

        // Show completed sentence
        const sentenceEl = document.querySelector('.fw-sentence-text');
        if (sentenceEl) {
            const completed = challenge.sentence.replace('____', `<span class="fw-filled-word">${clicked}</span>`);
            sentenceEl.innerHTML = completed;
        }

        if (clicked === challenge.answer) {
            pill.classList.add('correct-flash');
            state.combo++;
            state.maxCombo = Math.max(state.maxCombo, state.combo);
            const mult = Math.min(state.combo, 4);
            const gained = 15 * mult;
            state.score += gained;
            showFloatScore(pill, mult > 1 ? `+${gained} ×${mult}` : `+${gained}`);
            burstParticles(pill);
            Utils.playSound('correct-sound');
            if (state.combo >= 3) Utils.triggerConfetti();
            updateHUD();
            setTimeout(() => { state.currentIndex++; startSentenceRound(); }, 1200);
        } else {
            pill.classList.add('wrong-flash');
            state.combo = 0;
            state.lives--;
            document.querySelectorAll('.fw-word').forEach(w => { if (w.dataset.word === challenge.answer) w.classList.add('correct-flash'); });
            Utils.playSound('wrong-sound');
            updateHUD();
            if (state.lives <= 0) setTimeout(() => endGame(), 1200);
            else setTimeout(() => { state.currentIndex++; startSentenceRound(); }, 1600);
        }
    }

    // ──────────────────────────────────────────────────────────
    // ─── SORT MODE ────────────────────────────────────────────
    // ──────────────────────────────────────────────────────────
    function startSortRound() {
        if (!state.gameActive) return;
        if (state.currentIndex >= state.challenges.length) { endGame(); return; }
        if (state.lives <= 0) { endGame(); return; }

        const challenge = state.challenges[state.currentIndex];
        state.sortTarget = challenge;
        state.sortCollected = [];

        // Show how many words remain
        const slot = document.getElementById('fw-target-slot');
        if (slot) {
            slot.innerHTML = `
                <div class="fw-sort-card">
                    <div class="fw-sort-card-label">🔤 رتبي الكلمات لتكوين جملة صحيحة</div>
                    <div class="fw-sort-count" id="fw-sort-count">${challenge.words.length} كلمات</div>
                </div>
            `;
        }

        // Update tray
        updateSortTray();

        // Fall all words shuffled
        state.roundActive = true;
        const area = document.getElementById('fw-falling-area');
        if (!area) return;
        area.innerHTML = '';

        const shuffled = [...challenge.words].sort(() => Math.random() - 0.5);
        const diff = DIFFICULTY[state.difficulty];
        const areaWidth = area.clientWidth || 340;
        const colWidth = areaWidth / Math.min(shuffled.length, 4);
        const baseDuration = Math.max(4000, 11000 / diff.speed);

        // Keep respawning until all collected
        function spawnWord(word, col) {
            const pill = document.createElement('div');
            pill.className = `fw-word sort-word ${COLORS[col % COLORS.length]}`;
            pill.textContent = word;
            pill.dataset.word = word;
            pill.id = `fw-sort-${word}-${Date.now()}`;

            const maxOffset = Math.max(0, colWidth - 140);
            pill.style.left = (col * colWidth + Math.random() * maxOffset) + 'px';
            pill.style.animationDelay = (Math.random() * 800) + 'ms';
            pill.style.animationDuration = (baseDuration + Math.random() * 1000) + 'ms';

            pill.addEventListener('click', () => {
                if (!state.roundActive) return;
                if (!state.sortCollected.includes(word)) {
                    state.sortCollected.push(word);
                    pill.classList.add('sort-collected');
                    pill.style.pointerEvents = 'none';
                    updateSortTray();
                    Utils.playSound('correct-sound');
                }
            });

            pill.addEventListener('animationend', () => {
                if (!state.roundActive) return;
                if (!state.sortCollected.includes(word)) {
                    // Respawn if missed
                    pill.remove();
                    spawnWord(word, Math.floor(Math.random() * Math.min(shuffled.length, 4)));
                } else {
                    pill.remove();
                }
            });

            area.appendChild(pill);
        }

        shuffled.forEach((word, i) => spawnWord(word, i % 4));
    }

    function updateSortTray() {
        const el = document.getElementById('fw-sort-words');
        if (!el) return;
        if (state.sortCollected.length === 0) {
            el.innerHTML = '<span style="color:rgba(255,255,255,0.3);font-size:0.9rem;">اضغطي على الكلمات لتجمعيها...</span>';
        } else {
            el.innerHTML = state.sortCollected.map(w =>
                `<span class="fw-sort-chip">${w}</span>`
            ).join('');
        }
    }

    function _checkSort() {
        if (!state.sortTarget) return;
        const correct = state.sortTarget.correct;
        const collected = state.sortCollected;

        if (collected.length < correct.length) {
            Utils.showToast(`⚠️ اجمعي ${correct.length - collected.length} كلمة أخرى!`);
            return;
        }

        const isCorrect = JSON.stringify(collected) === JSON.stringify(correct);

        if (isCorrect) {
            state.roundActive = false;
            state.combo++;
            state.maxCombo = Math.max(state.maxCombo, state.combo);
            const gained = 20 * Math.min(state.combo, 4);
            state.score += gained;
            Utils.playSound('correct-sound');
            Utils.triggerConfetti();
            updateHUD();

            const tray = document.getElementById('fw-sort-words');
            if (tray) tray.innerHTML = `<span style="color:#55efc4;font-size:1.1rem;font-weight:900;">✅ ممتاز! الجملة صحيحة!</span>`;

            setTimeout(() => { state.currentIndex++; startSortRound(); }, 1400);
        } else {
            state.combo = 0;
            Utils.playSound('wrong-sound');

            const tray = document.getElementById('fw-sort-words');
            if (tray) {
                tray.innerHTML = `<span style="color:#fd79a8;font-size:0.9rem;">❌ الترتيب خطأ! الصحيح:<br><strong>${correct.join(' ')}</strong></span>`;
            }
            state.lives--;
            updateHUD();
            if (state.lives <= 0) setTimeout(() => endGame(), 1500);
            else setTimeout(() => { state.sortCollected = []; updateSortTray(); }, 2000);
        }
    }

    function _resetSort() {
        state.sortCollected = [];
        updateSortTray();
        // Re-enable all sort-collected pills
        document.querySelectorAll('.sort-word').forEach(p => {
            p.classList.remove('sort-collected');
            p.style.pointerEvents = '';
        });
    }

    // ──────────────────────────────────────────────────────────
    // ─── TIME ATTACK MODE ────────────────────────────────────
    // ──────────────────────────────────────────────────────────
    function startTimeAttack() {
        state.gameActive = true;
        state.timeLeft = 60;
        state.score = 0;
        state.combo = 0;
        state.maxCombo = 0;
        state.currentIndex = 0;
        state.lives = 99; // unlimited

        renderShell();
        updateHUD();

        state.timerInterval = setInterval(() => {
            state.timeLeft--;
            updateHUD();
            if (state.timeLeft <= 0) {
                clearInterval(state.timerInterval);
                state.gameActive = false;
                endGame();
            }
        }, 1000);

        spawnTimeAttackWord();
    }

    function spawnTimeAttackWord() {
        if (!state.gameActive) return;
        if (state.timeLeft <= 0) return;

        const pool = LevelsData.fallingWords;
        const challenge = pool[Math.floor(Math.random() * pool.length)];

        const slot = document.getElementById('fw-target-slot');
        if (slot) {
            slot.innerHTML = `
                <div class="fw-target-card timeattack-card">
                    <span class="fw-target-label">⚡ اصطادي:</span>
                    <span class="fw-target-word">${challenge.word}</span>
                </div>
            `;
        }

        const area = document.getElementById('fw-falling-area');
        if (!area) return;
        area.innerHTML = '';

        const diff = DIFFICULTY[state.difficulty];
        const allWords = [challenge.word, ...challenge.distractors.slice(0, diff.distractors)];
        const shuffled = allWords.sort(() => Math.random() - 0.5);
        const areaWidth = area.clientWidth || 340;
        const colWidth = areaWidth / shuffled.length;
        const speedMult = diff.speed * 1.3;
        const baseDuration = Math.max(1500, 5000 / speedMult);

        shuffled.forEach((word, i) => {
            const pill = document.createElement('div');
            pill.className = `fw-word ${COLORS[i % COLORS.length]} ta-pill`;
            pill.textContent = word;
            pill.dataset.word = word;
            const maxOffset = Math.max(0, colWidth - 140);
            pill.style.left = (i * colWidth + Math.random() * maxOffset) + 'px';
            pill.style.animationDuration = (baseDuration + Math.random() * 400) + 'ms';

            pill.addEventListener('click', () => {
                if (!state.gameActive) return;
                document.querySelectorAll('.fw-word').forEach(w => {
                    w.style.pointerEvents = 'none';
                    w.style.animationPlayState = 'paused';
                });
                if (word === challenge.word) {
                    pill.classList.add('correct-flash');
                    state.combo++;
                    state.maxCombo = Math.max(state.maxCombo, state.combo);
                    const gained = 5 * Math.min(state.combo, 4);
                    state.score += gained;
                    showFloatScore(pill, `+${gained}`);
                    burstParticles(pill);
                    Utils.playSound('correct-sound');
                    updateHUD();
                    setTimeout(() => spawnTimeAttackWord(), 400);
                } else {
                    pill.classList.add('wrong-flash');
                    state.combo = 0;
                    Utils.playSound('wrong-sound');
                    updateHUD();
                    setTimeout(() => spawnTimeAttackWord(), 600);
                }
            });

            pill.addEventListener('animationend', () => {
                if (!state.gameActive) return;
                if (word === challenge.word) {
                    state.combo = 0;
                    setTimeout(() => spawnTimeAttackWord(), 300);
                } else {
                    pill.remove();
                }
            });

            area.appendChild(pill);
        });
    }

    // ──────────────────────────────────────────────────────────
    // WAVE BANNERS
    // ──────────────────────────────────────────────────────────
    function showWaveBanner(wave) {
        const shell = document.getElementById('fw-shell');
        if (!shell) return;
        const banner = document.createElement('div');
        banner.className = 'fw-wave-banner';
        banner.innerHTML = `موجة ${wave} 🚀<br><span style="font-size:1.3rem">الكلمات أسرع!</span>`;
        shell.appendChild(banner);
        setTimeout(() => banner.remove(), 1800);
        updateHUD();
    }

    function showBossBanner(wave) {
        const shell = document.getElementById('fw-shell');
        if (!shell) return;
        const banner = document.createElement('div');
        banner.className = 'fw-wave-banner boss-banner';
        banner.innerHTML = `👾 موجة BOSS ${wave}!<br><span style="font-size:1.1rem">كوني على أهبة الاستعداد! ⚡</span>`;
        shell.appendChild(banner);
        setTimeout(() => banner.remove(), 2500);
        updateHUD();
    }

    // ──────────────────────────────────────────────────────────
    // EFFECTS
    // ──────────────────────────────────────────────────────────
    function burstParticles(elem) {
        const area = document.getElementById('fw-falling-area');
        if (!area) return;
        const rect = elem.getBoundingClientRect();
        const areaRect = area.getBoundingClientRect();
        const cx = rect.left - areaRect.left + rect.width / 2;
        const cy = rect.top - areaRect.top + rect.height / 2;
        const colors = ['#a29bfe','#fd79a8','#55efc4','#fdcb6e','#74b9ff'];
        for (let i = 0; i < 20; i++) {
            const p = document.createElement('div');
            p.className = 'fw-particle';
            const size = Math.random() * 10 + 5;
            const angle = (Math.PI * 2 * i) / 20;
            const dist = Math.random() * 70 + 30;
            p.style.cssText = `width:${size}px;height:${size}px;background:${colors[i%colors.length]};left:${cx}px;top:${cy}px;--px:${Math.cos(angle)*dist}px;--py:${Math.sin(angle)*dist}px;`;
            area.appendChild(p);
            setTimeout(() => p.remove(), 800);
        }
    }

    function showFloatScore(elem, text) {
        const area = document.getElementById('fw-falling-area');
        if (!area) return;
        const rect = elem.getBoundingClientRect();
        const areaRect = area.getBoundingClientRect();
        const el = document.createElement('div');
        el.style.cssText = `position:absolute;left:${rect.left-areaRect.left+rect.width/2}px;top:${rect.top-areaRect.top}px;color:#fdcb6e;font-size:1.6rem;font-weight:900;font-family:'Cairo',sans-serif;pointer-events:none;z-index:200;text-shadow:0 0 10px rgba(253,203,110,0.8);animation:fwFloatScore 1s ease-out forwards;transform:translateX(-50%);`;
        el.textContent = text;
        area.appendChild(el);
        if (!document.getElementById('fw-float-kf')) {
            const style = document.createElement('style');
            style.id = 'fw-float-kf';
            style.textContent = `@keyframes fwFloatScore{from{transform:translateX(-50%) translateY(0);opacity:1;}to{transform:translateX(-50%) translateY(-70px);opacity:0;}}`;
            document.head.appendChild(style);
        }
        setTimeout(() => el.remove(), 1000);
    }

    // ──────────────────────────────────────────────────────────
    // END GAME
    // ──────────────────────────────────────────────────────────
    function endGame() {
        if (!state.gameActive) return;
        state.gameActive = false;
        state.roundActive = false;
        clearInterval(state.timerInterval);
        state.timerInterval = null;

        if (state.score > state.personalBest) {
            state.personalBest = state.score;
            try { localStorage.setItem('fw_pb_'+state.mode, state.score); } catch(e) {}
        }

        const isWin = state.lives > 0;
        const total = state.mode === 'timeattack' ? state.score : state.challenges.length;
        const starsEarned = state.mode === 'timeattack'
            ? (state.score >= 100 ? 3 : state.score >= 50 ? 2 : 1)
            : Math.min(3, isWin ? (state.score >= total * 25 ? 3 : state.score >= total * 12 ? 2 : 1) : 0);

        if (typeof app !== 'undefined' && app.addReward) app.addReward(starsEarned, state.score * 2);
        if (isWin || state.mode === 'timeattack') Utils.triggerConfetti();

        const shell = document.getElementById('fw-shell');
        if (!shell) return;

        const modeTitles = { classic:'الكلاسيكي', sentence:'الجملة', sort:'ترتيب الجملة', timeattack:'ضد الزمن' };
        const endDiv = document.createElement('div');
        endDiv.className = 'fw-end-screen';
        endDiv.innerHTML = `
            <div class="fw-end-emoji">${isWin || state.mode === 'timeattack' ? '🏆' : '💫'}</div>
            <div class="fw-end-title">${isWin || state.mode === 'timeattack' ? 'بطلة الكلمات!' : 'أحسنتِ المحاولة!'}</div>
            <div class="fw-end-mode-label">وضع: ${modeTitles[state.mode]}</div>
            ${state.mode !== 'timeattack'
                ? `<div class="fw-end-sub">كلمات صحيحة: ${state.currentIndex} من ${state.challenges.length}</div>`
                : ''}
            <div class="fw-end-score">⭐ ${state.score} نقطة</div>
            <div class="fw-end-sub">أطول سلسلة: 🔥 ×${state.maxCombo}</div>
            ${state.score >= state.personalBest ? '<div class="fw-end-pb">🎉 رقم قياسي جديد!</div>' : ''}
            <div class="fw-end-stars">${'⭐'.repeat(starsEarned) || '—'}</div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:16px;">
                <button class="fw-end-btn" onclick="FallingWords._backToModes()">🎮 اختاري وضعاً آخر</button>
                <button class="fw-end-btn secondary" onclick="app.goHome()">🏠 العودة</button>
            </div>
        `;
        shell.appendChild(endDiv);
    }

    let _voicesBound = false;

    // ──────────────────────────────────────────────────────────
    // PUBLIC / INLINE HANDLERS
    // ──────────────────────────────────────────────────────────
    function init(containerEl, challengeDataArray) {
        cleanup();
        state.container = containerEl;
        // Load personal bests
        try {
            const pb = parseInt(localStorage.getItem('fw_pb_' + (state.mode || 'classic'))) || 0;
            state.personalBest = pb;
        } catch(e) {}

        setupVoice();
        if (!_voicesBound && 'speechSynthesis' in window && typeof window.speechSynthesis.addEventListener === 'function') {
            _voicesBound = true;
            window.speechSynthesis.addEventListener('voiceschanged', setupVoice);
        }

        // Store challenges for reuse in classic mode
        state._classicChallenges = challengeDataArray;
        showModeSelect();
    }

    function _selectMode(mode) {
        state.mode = mode;
        state.currentIndex = 0;
        state.score = 0;
        state.combo = 0;
        state.maxCombo = 0;
        state.wave = 1;
        state.sortCollected = [];
        state.sortTarget = null;
        clearInterval(state.timerInterval);
        state.timerInterval = null;

        const diff = DIFFICULTY[state.difficulty];
        state.lives = diff.lives;

        try {
            const pb = parseInt(localStorage.getItem('fw_pb_' + mode)) || 0;
            state.personalBest = pb;
        } catch(e) {}

        if (mode === 'classic') {
            state.challenges = state._classicChallenges || LevelsData.fallingWords;
            state.gameActive = true;
            renderShell();
            startRound();
        } else if (mode === 'sentence') {
            state.challenges = [...LevelsData.fallingWordsSentence].sort(() => Math.random() - 0.5);
            state.gameActive = true;
            renderShell();
            startSentenceRound();
        } else if (mode === 'sort') {
            state.challenges = [...LevelsData.fallingWordsSort].sort(() => Math.random() - 0.5);
            state.gameActive = true;
            renderShell();
            startSortRound();
        } else if (mode === 'timeattack') {
            state.challenges = LevelsData.fallingWords;
            startTimeAttack();
        }
    }

    function _setDiff(diff) {
        state.difficulty = diff;
        document.querySelectorAll('.fw-diff-btn').forEach(b => b.classList.remove('active'));
        const btn = document.getElementById('fw-diff-' + diff);
        if (btn) btn.classList.add('active');
    }

    function _backToModes() {
        state.gameActive = false;
        state.roundActive = false;
        clearInterval(state.timerInterval);
        state.timerInterval = null;
        showModeSelect();
    }

    function cleanup() {
        state.gameActive = false;
        state.roundActive = false;
        clearInterval(state.timerInterval);
        state.timerInterval = null;
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    }

    function _speak() {
        if (state.currentIndex < state.challenges.length) {
            speakWord(state.challenges[state.currentIndex].word || '');
        }
    }

    return { init, cleanup, _speak, _selectMode, _setDiff, _checkSort, _resetSort, _backToModes };
})();
