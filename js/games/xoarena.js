/**
 * ============================================================================
 * ساحة إكس-أو العباقرة لميرنا ⚔️✨ (Mirna's Smart XO Arena)
 * ============================================================================
 * Features:
 *  - Modes: Vs Smart Bot (Easy / Medium / Master Minimax) & 2 Players Pass & Play
 *  - Board Types:
 *      * Classic 3x3
 *      * Infinite No-Draw Mode (Max 3 pieces per player; 4th piece dissolves the oldest!)
 *      * Grand 4x4 (Connect 4 in a row)
 *  - Custom Token Themes: Neon (❌/⭕), Stars & Hearts (🌟/💖), Pets (🐱/🐶), Cosmos (☀️/🌙)
 *  - Real-time Winning Strike, Confetti Particle Celebrations, Scoreboard, Web Audio SFX
 *  - Mobile & Tablet Responsive (Samsung Galaxy Tab A9+ & Phones)
 * ============================================================================
 */

const XoArena = (() => {
    // ── 1. CONFIGURATIONS & THEMES ─────────────────────────────────────────
    const THEMES = [
        { id: 'neon', name: 'نيون كلاسيك', p1: '❌', p2: '⭕', p1Label: 'إكس الأزرق', p2Label: 'أو الوردي' },
        { id: 'stars', name: 'نجوم وقلوب', p1: '🌟', p2: '💖', p1Label: 'النجمة الذهبية', p2Label: 'القلب الماسي' },
        { id: 'pets', name: 'قطط وجراء', p1: '🐱', p2: '🐶', p1Label: 'القطة الذكية', p2Label: 'الجرو البطل' },
        { id: 'cosmos', name: 'شمس وقمر', p1: '☀️', p2: '🌙', p1Label: 'الشمس المشرقة', p2Label: 'الهلال الفضي' }
    ];

    const GRID_CONFIGS = {
        classic3: { size: 3, winLen: 3, name: 'كلاسيكي (3×3)', isInfinite: false },
        infinite3: { size: 3, winLen: 3, name: 'إكس-أو اللانهائية 🔄', isInfinite: true, maxPieces: 3 },
        grand4: { size: 4, winLen: 4, name: 'الشبكة الكبرى (4×4)', isInfinite: false }
    };

    const DIFFICULTIES = [
        { id: 'easy', name: 'ودود 🌱', desc: 'لعب مرح وخفيف' },
        { id: 'medium', name: 'ذكي 🧠', desc: 'تفكير متوازن وحجب' },
        { id: 'master', name: 'عبقري 👑', desc: 'تحدي استراتيجي كامل' }
    ];

    // ── 2. STATE ──────────────────────────────────────────────────────────
    let state = {
        mode: 'bot', // 'bot' | 'pvp'
        difficulty: 'medium', // 'easy' | 'medium' | 'master'
        gridType: 'classic3', // 'classic3' | 'infinite3' | 'grand4'
        themeId: 'neon',
        board: [], // Array of cell tokens: null | 'P1' | 'P2'
        p1Moves: [], // For infinite mode: FIFO queue of cell indices
        p2Moves: [],
        currentTurn: 'P1', // 'P1' | 'P2'
        isGameOver: false,
        winner: null, // null | 'P1' | 'P2' | 'draw'
        winningLine: [], // array of winning cell indices
        scores: { p1: 0, p2: 0, draws: 0 },
        streak: 0,
        isBotThinking: false
    };

    let containerElement = null;
    let audioContext = null;
    let botTimer = null;

    function clearBotTimer() {
        if (botTimer) {
            clearTimeout(botTimer);
            botTimer = null;
        }
    }

    // ── 3. AUDIO ENGINE ───────────────────────────────────────────────────
    function initAudio() {
        if (!audioContext) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) audioContext = new AudioCtx();
        }
        if (audioContext && audioContext.state === 'suspended') {
            audioContext.resume();
        }
    }

    function playSound(type) {
        initAudio();
        if (!audioContext) return;
        const now = audioContext.currentTime;

        if (type === 'tap') {
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(420, now);
            osc.frequency.exponentialRampToValueAtTime(780, now + 0.06);
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            osc.connect(gain);
            gain.connect(audioContext.destination);
            osc.start(now);
            osc.stop(now + 0.08);
        } else if (type === 'dissolve') {
            // Whoosh when oldest piece fades in infinite mode
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(600, now);
            osc.frequency.exponentialRampToValueAtTime(220, now + 0.15);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
            osc.connect(gain);
            gain.connect(audioContext.destination);
            osc.start(now);
            osc.stop(now + 0.18);
        } else if (type === 'win') {
            // Joyful victory fanfare
            [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
                const osc = audioContext.createOscillator();
                const gain = audioContext.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now + idx * 0.09);
                gain.gain.setValueAtTime(0.3, now + idx * 0.09);
                gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.35);
                osc.connect(gain);
                gain.connect(audioContext.destination);
                osc.start(now + idx * 0.09);
                osc.stop(now + idx * 0.09 + 0.35);
            });
        } else if (type === 'draw') {
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(380, now);
            osc.frequency.setValueAtTime(340, now + 0.12);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
            osc.connect(gain);
            gain.connect(audioContext.destination);
            osc.start(now);
            osc.stop(now + 0.28);
        }
    }

    // ── 4. INITIALIZATION & VIEW RENDERING ─────────────────────────────────
    function init(targetContainer) {
        containerElement = targetContainer || document.getElementById('xo-arena-container');
        if (!containerElement) return;

        resetGame(true);
        render();
    }

    function getCurrentTheme() {
        return THEMES.find(t => t.id === state.themeId) || THEMES[0];
    }

    function getGridConfig() {
        return GRID_CONFIGS[state.gridType] || GRID_CONFIGS.classic3;
    }

    function resetGame(fullReset = false) {
        clearBotTimer();
        const config = getGridConfig();
        const totalCells = config.size * config.size;

        state.board = Array(totalCells).fill(null);
        state.p1Moves = [];
        state.p2Moves = [];
        state.currentTurn = 'P1';
        state.isGameOver = false;
        state.winner = null;
        state.winningLine = [];
        state.isBotThinking = false;

        if (fullReset) {
            state.scores = { p1: 0, p2: 0, draws: 0 };
            state.streak = 0;
        }
    }

    // ── 5. RENDER UI ───────────────────────────────────────────────────────
    function render() {
        if (!containerElement) return;
        const theme = getCurrentTheme();
        const gridConf = getGridConfig();
        const isInfinite = gridConf.isInfinite;

        const p2Name = (state.mode === 'bot') ? 'الروبوت الذكي 🤖' : 'اللاعب الثاني 👥';
        const p2Desc = (state.mode === 'bot') ? DIFFICULTIES.find(d => d.id === state.difficulty).name : theme.p2Label;

        // Oldest moves for warning halo in infinite mode
        const oldestP1 = isInfinite && state.p1Moves.length === 3 ? state.p1Moves[0] : null;
        const oldestP2 = isInfinite && state.p2Moves.length === 3 ? state.p2Moves[0] : null;

        containerElement.innerHTML = `
            <div class="xo-shell">
                <!-- Top Nav Bar -->
                <div class="xo-nav-bar">
                    <button class="xo-home-btn" onclick="app.exitXoArena()">
                        <span>← العودة للرئيسية</span>
                    </button>
                    <div class="xo-brand">
                        <span class="xo-brand-icon">⚔️✨</span>
                        <h1 class="xo-brand-title">ساحة إكس-أو العباقرة لميرنا</h1>
                    </div>
                    <div class="xo-streak-chip">
                        <span>🔥 سلسلة الفوز: ${state.streak}</span>
                    </div>
                </div>

                <!-- Game Setup & Controls Dock -->
                <div class="xo-setup-dock">
                    <!-- Mode & Difficulty -->
                    <div class="xo-setup-row">
                        <div class="xo-setup-label-group">
                            <span>🎮 نمط اللعب:</span>
                            <div class="xo-pills-wrap">
                                <button class="xo-pill-btn ${state.mode === 'bot' ? 'active' : ''}" onclick="XoArena.setMode('bot')">
                                    <span>🤖 ضد الروبوت</span>
                                </button>
                                <button class="xo-pill-btn ${state.mode === 'pvp' ? 'active' : ''}" onclick="XoArena.setMode('pvp')">
                                    <span>👥 لاعبان</span>
                                </button>
                            </div>
                        </div>

                        ${state.mode === 'bot' ? `
                            <div class="xo-setup-label-group">
                                <span>🧠 مستوى الذكاء:</span>
                                <div class="xo-pills-wrap">
                                    ${DIFFICULTIES.map(d => `
                                        <button class="xo-pill-btn ${state.difficulty === d.id ? 'active' : ''}"
                                                onclick="XoArena.setDifficulty('${d.id}')" title="${d.desc}">
                                            <span>${d.name}</span>
                                        </button>
                                    `).join('')}
                                </div>
                            </div>
                        ` : ''}
                    </div>

                    <!-- Grid Type & Themes -->
                    <div class="xo-setup-row">
                        <div class="xo-setup-label-group">
                            <span>🔲 نوع الشبكة:</span>
                            <div class="xo-pills-wrap">
                                <button class="xo-pill-btn ${state.gridType === 'classic3' ? 'active' : ''}" onclick="XoArena.setGridType('classic3')">
                                    <span>3 × 3 كلاسيكي</span>
                                </button>
                                <button class="xo-pill-btn ${state.gridType === 'infinite3' ? 'active' : ''}" onclick="XoArena.setGridType('infinite3')" title="كل لاعب لديه 3 قطع فقط؛ تختفي الأقدم تلقائياً دون تعادل!">
                                    <span>🔄 إكس-أو اللانهائية</span>
                                </button>
                                <button class="xo-pill-btn ${state.gridType === 'grand4' ? 'active' : ''}" onclick="XoArena.setGridType('grand4')" title="شبكة كبرى 4x4 لتوصيل 4 متتالية">
                                    <span>💎 4 × 4 الكبرى</span>
                                </button>
                            </div>
                        </div>

                        <div class="xo-setup-label-group">
                            <span>🎨 شكل القطع:</span>
                            <div class="xo-pills-wrap">
                                ${THEMES.map(t => `
                                    <button class="xo-pill-btn ${state.themeId === t.id ? 'active' : ''}"
                                            onclick="XoArena.setTheme('${t.id}')">
                                        <span>${t.p1} ${t.p2}</span>
                                    </button>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Player Status HUD -->
                <div class="xo-hud-wrap">
                    <!-- Player 1 (Mirna) -->
                    <div class="xo-player-card xo-card-p1 ${state.currentTurn === 'P1' && !state.isGameOver ? 'active-turn' : ''}">
                        <div class="xo-player-avatar">${theme.p1}</div>
                        <div class="xo-player-info">
                            <h4 class="xo-player-name">ميرنا البطلة 🌟</h4>
                            <span class="xo-player-token-badge">${theme.p1Label}</span>
                            ${isInfinite ? `
                                <div class="xo-queue-dots" title="القطع النشطة (الحد الأقصى 3)">
                                    ${[0, 1, 2].map(i => {
                                        const filled = i < state.p1Moves.length;
                                        const fading = i === 0 && state.p1Moves.length === 3;
                                        return `<div class="xo-qdot ${filled ? 'filled' : ''} ${fading ? 'fading' : ''}"></div>`;
                                    }).join('')}
                                </div>
                            ` : ''}
                        </div>
                        <div class="xo-player-score">${state.scores.p1}</div>
                    </div>

                    <!-- VS Badge -->
                    <div class="xo-vs-box">
                        <div class="xo-vs-badge">VS</div>
                        <span class="xo-draws-text">تعادل: ${state.scores.draws}</span>
                    </div>

                    <!-- Player 2 / Bot -->
                    <div class="xo-player-card xo-card-p2 ${state.currentTurn === 'P2' && !state.isGameOver ? 'active-turn' : ''}">
                        <div class="xo-player-avatar">${theme.p2}</div>
                        <div class="xo-player-info">
                            <h4 class="xo-player-name">${p2Name}</h4>
                            <span class="xo-player-token-badge">${p2Desc}</span>
                            ${isInfinite ? `
                                <div class="xo-queue-dots" title="القطع النشطة (الحد الأقصى 3)">
                                    ${[0, 1, 2].map(i => {
                                        const filled = i < state.p2Moves.length;
                                        const fading = i === 0 && state.p2Moves.length === 3;
                                        return `<div class="xo-qdot ${filled ? 'filled' : ''} ${fading ? 'fading' : ''}"></div>`;
                                    }).join('')}
                                </div>
                            ` : ''}
                        </div>
                        <div class="xo-player-score">${state.scores.p2}</div>
                    </div>
                </div>

                <!-- Main Game Board Area -->
                <div class="xo-board-wrap">
                    <div class="xo-board-frame">
                        <div class="xo-grid ${gridConf.size === 4 ? 'xo-grid-4x4' : 'xo-grid-3x3'}" id="xo-grid">
                            ${state.board.map((cell, idx) => {
                                const isP1 = cell === 'P1';
                                const isP2 = cell === 'P2';
                                const token = isP1 ? theme.p1 : (isP2 ? theme.p2 : '');
                                const isWinCell = state.winningLine.includes(idx);
                                const isOldest = (idx === oldestP1 && state.currentTurn === 'P1') ||
                                                 (idx === oldestP2 && state.currentTurn === 'P2');

                                return `
                                    <button class="xo-cell ${cell ? 'occupied' : ''} ${isP1 ? 'token-p1' : ''} ${isP2 ? 'token-p2' : ''} ${isWinCell ? 'is-winner' : ''} ${isOldest ? 'is-oldest' : ''}"
                                            onclick="XoArena.handleCellClick(${idx})"
                                            ${(cell || state.isGameOver || state.isBotThinking) ? 'disabled' : ''}
                                            aria-label="مربع ${idx + 1}">
                                        <span>${token}</span>
                                    </button>
                                `;
                            }).join('')}
                        </div>
                    </div>
                </div>

                <!-- Bottom Action Controls -->
                <div class="xo-actions-bar">
                    <button class="xo-btn-action xo-btn-replay" onclick="XoArena.newRound()">
                        <span>🔄 جولة جديدة</span>
                    </button>
                    <button class="xo-btn-action" onclick="XoArena.resetScoreboard()">
                        <span>🧹 تصفير النتيجة</span>
                    </button>
                </div>

                <!-- Victory / Celebration Modal Overlay -->
                <div id="xo-victory-overlay" class="xo-victory-overlay ${state.isGameOver ? '' : 'hidden'}">
                    <div class="xo-victory-card">
                        <div class="xo-victory-badge">${getVictoryBadge()}</div>
                        <h2 class="xo-victory-title">${getVictoryTitle()}</h2>
                        <p class="xo-victory-subtitle">${getVictorySubtitle()}</p>

                        <div class="xo-victory-stats">
                            <span class="xo-vstat-pill">ميرنا: ${state.scores.p1}</span>
                            <span class="xo-vstat-pill">${state.mode === 'bot' ? 'الروبوت' : 'الخصم'}: ${state.scores.p2}</span>
                            <span class="xo-vstat-pill">تعادل: ${state.scores.draws}</span>
                        </div>

                        <button class="xo-btn-action xo-btn-replay" onclick="XoArena.newRound()" style="font-size: 1.05rem; padding: 12px 28px;">
                            <span>جولة جديدة 🚀</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    function getVictoryBadge() {
        if (state.winner === 'P1') return '🏆🎉';
        if (state.winner === 'P2') return (state.mode === 'bot' ? '🤖✨' : '👏🎉');
        return '🤝✨';
    }

    function getVictoryTitle() {
        if (state.winner === 'P1') return 'فوز باهر ومستحق يا ميرنا! 🌟';
        if (state.winner === 'P2') return (state.mode === 'bot' ? 'أحسن الروبوت اللعب!' : 'فوز رائع للاعب الثاني!');
        return 'تعادل رائع ومباراة متكافئة!';
    }

    function getVictorySubtitle() {
        if (state.winner === 'P1') {
            return `ذكاء خارق وتركيز استراتيجي مميز! تم تحقيق الفوز بنجاح باهر!`;
        }
        if (state.winner === 'P2') {
            return `كانت جولة ذكية وممتعة جداً! في الجولة القادمة ستحققين الفوز بالتأكيد! 💪`;
        }
        return `كلاكما فكر ببراعة وذكاء! هل نجرب جولة حاسمة الآن؟`;
    }

    // ── 6. GAMEPLAY ENGINE ─────────────────────────────────────────────────
    function handleCellClick(index) {
        if (state.isGameOver || state.isBotThinking || state.board[index] !== null) return;

        makeMove(index, state.currentTurn);

        // If playing vs Bot and game is not over, trigger bot move
        if (!state.isGameOver && state.mode === 'bot' && state.currentTurn === 'P2') {
            state.isBotThinking = true;
            render();

            const delay = state.difficulty === 'master' ? 420 : 320;
            clearBotTimer();
            botTimer = setTimeout(() => {
                botTimer = null;
                if (!containerElement || state.isGameOver) {
                    state.isBotThinking = false;
                    return;
                }
                makeBotMove();
                state.isBotThinking = false;
                render();
            }, delay);
        } else {
            render();
        }
    }

    function makeMove(index, player) {
        const gridConf = getGridConfig();

        // Infinite Mode: Max 3 pieces rule (FIFO dissolve)
        if (gridConf.isInfinite) {
            const queue = (player === 'P1') ? state.p1Moves : state.p2Moves;

            if (queue.length >= gridConf.maxPieces) {
                const oldestIndex = queue.shift();
                state.board[oldestIndex] = null;
                playSound('dissolve');
            }

            queue.push(index);
        }

        state.board[index] = player;
        playSound('tap');

        // Check for Win
        const winResult = checkWinner(state.board, gridConf.size, gridConf.winLen);
        if (winResult) {
            state.isGameOver = true;
            state.winner = winResult.winner;
            state.winningLine = winResult.line;

            if (winResult.winner === 'P1') {
                state.scores.p1++;
                state.streak++;
                playSound('win');
                triggerConfetti();
                if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
                    app.addReward(2, 20);
                }
            } else {
                state.scores.p2++;
                state.streak = 0;
                playSound(state.mode === 'bot' ? 'draw' : 'win');
            }
            return;
        }

        // Check for Draw (Infinite mode never draws!)
        if (!gridConf.isInfinite && state.board.every(cell => cell !== null)) {
            state.isGameOver = true;
            state.winner = 'draw';
            state.scores.draws++;
            playSound('draw');
            return;
        }

        // Switch Turn
        state.currentTurn = (player === 'P1') ? 'P2' : 'P1';
    }

    // ── 7. WIN CHECKER ─────────────────────────────────────────────────────
    function checkWinner(board, size, winLen) {
        const lines = generateWinningLines(size, winLen);

        for (const line of lines) {
            const first = board[line[0]];
            if (first !== null && line.every(idx => board[idx] === first)) {
                return { winner: first, line };
            }
        }

        return null;
    }

    function generateWinningLines(size, winLen) {
        const lines = [];

        // Rows
        for (let r = 0; r < size; r++) {
            for (let c = 0; c <= size - winLen; c++) {
                const line = [];
                for (let k = 0; k < winLen; k++) line.push(r * size + (c + k));
                lines.push(line);
            }
        }

        // Columns
        for (let c = 0; c < size; c++) {
            for (let r = 0; r <= size - winLen; r++) {
                const line = [];
                for (let k = 0; k < winLen; k++) line.push((r + k) * size + c);
                lines.push(line);
            }
        }

        // Diagonals (Main)
        for (let r = 0; r <= size - winLen; r++) {
            for (let c = 0; c <= size - winLen; c++) {
                const line = [];
                for (let k = 0; k < winLen; k++) line.push((r + k) * size + (c + k));
                lines.push(line);
            }
        }

        // Anti-Diagonals
        for (let r = 0; r <= size - winLen; r++) {
            for (let c = winLen - 1; c < size; c++) {
                const line = [];
                for (let k = 0; k < winLen; k++) line.push((r + k) * size + (c - k));
                lines.push(line);
            }
        }

        return lines;
    }

    // ── 8. SMART AI BOT LOGIC ──────────────────────────────────────────────
    function makeBotMove() {
        const gridConf = getGridConfig();
        const available = state.board.map((val, idx) => (val === null ? idx : null)).filter(v => v !== null);
        if (available.length === 0) return;

        let chosenMove = null;

        if (state.difficulty === 'easy') {
            // 85% Random, 15% Win
            const win = getWinningMove('P2');
            chosenMove = (win !== null) ? win : available[Math.floor(Math.random() * available.length)];
        } else if (state.difficulty === 'medium') {
            // Take win if available, otherwise block opponent, otherwise center or random
            const win = getWinningMove('P2');
            const block = (win !== null) ? null : getWinningMove('P1');
            chosenMove = (win !== null) ? win : block;
            if (chosenMove === null) {
                const center = Math.floor(state.board.length / 2);
                if (available.includes(center) && Math.random() < 0.6) {
                    chosenMove = center;
                } else {
                    chosenMove = available[Math.floor(Math.random() * available.length)];
                }
            }
        } else {
            // Master AI
            if (gridConf.size === 3 && !gridConf.isInfinite) {
                chosenMove = getMinimaxBestMove();
            } else {
                // Heuristic evaluation for 4x4 and Infinite mode
                chosenMove = getStrategicMove('P2', 'P1', gridConf);
            }
        }

        if (chosenMove !== null) {
            makeMove(chosenMove, 'P2');
        }
    }

    function getWinningMove(player) {
        const gridConf = getGridConfig();
        const available = state.board.map((val, idx) => (val === null ? idx : null)).filter(v => v !== null);
        const queue = (player === 'P1') ? state.p1Moves : state.p2Moves;
        const willDissolve = Boolean(gridConf.isInfinite && queue.length >= gridConf.maxPieces);
        const oldestIndex = willDissolve ? queue[0] : -1;
        const savedOldest = willDissolve ? state.board[oldestIndex] : null;

        if (willDissolve) {
            state.board[oldestIndex] = null;
        }

        let found = null;
        for (const idx of available) {
            // Simulate move
            state.board[idx] = player;
            const res = checkWinner(state.board, gridConf.size, gridConf.winLen);
            state.board[idx] = null;
            if (res && res.winner === player) {
                found = idx;
                break;
            }
        }

        if (willDissolve) {
            state.board[oldestIndex] = savedOldest;
        }

        return found;
    }

    function getStrategicMove(botPlayer, humanPlayer, gridConf) {
        // 1. Win immediately if possible
        const win = getWinningMove(botPlayer);
        if (win !== null) return win;

        // 2. Block human win
        const block = getWinningMove(humanPlayer);
        if (block !== null) return block;

        // 3. Score positions
        const available = state.board.map((val, idx) => (val === null ? idx : null)).filter(v => v !== null);
        const center = Math.floor(state.board.length / 2);
        if (available.includes(center)) return center;

        // Corners
        const corners = [0, gridConf.size - 1, gridConf.size * (gridConf.size - 1), gridConf.size * gridConf.size - 1].filter(c => available.includes(c));
        if (corners.length > 0 && Math.random() < 0.7) {
            return corners[Math.floor(Math.random() * corners.length)];
        }

        return available[Math.floor(Math.random() * available.length)];
    }

    // Minimax for Classic 3x3 Master AI
    function getMinimaxBestMove() {
        let bestScore = -Infinity;
        let bestMove = null;
        const available = state.board.map((val, idx) => (val === null ? idx : null)).filter(v => v !== null);

        for (const move of available) {
            state.board[move] = 'P2';
            const score = minimax(state.board, 0, false);
            state.board[move] = null;

            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
        }

        return bestMove;
    }

    function minimax(board, depth, isMaximizing) {
        const res = checkWinner(board, 3, 3);
        if (res) {
            return res.winner === 'P2' ? (10 - depth) : (depth - 10);
        }
        if (board.every(cell => cell !== null)) {
            return 0;
        }

        const available = board.map((val, idx) => (val === null ? idx : null)).filter(v => v !== null);

        if (isMaximizing) {
            let maxScore = -Infinity;
            for (const move of available) {
                board[move] = 'P2';
                const score = minimax(board, depth + 1, false);
                board[move] = null;
                maxScore = Math.max(score, maxScore);
            }
            return maxScore;
        } else {
            let minScore = Infinity;
            for (const move of available) {
                board[move] = 'P1';
                const score = minimax(board, depth + 1, true);
                board[move] = null;
                minScore = Math.min(score, minScore);
            }
            return minScore;
        }
    }

    // ── 9. CONFETTI CELEBRATION ───────────────────────────────────────────
    function triggerConfetti() {
        const shell = containerElement ? containerElement.querySelector('.xo-shell') : document.body;
        if (!shell) return;

        const colors = ['#f59e0b', '#ec4899', '#38bdf8', '#10b981', '#a855f7', '#fbbf24'];

        for (let i = 0; i < 40; i++) {
            const p = document.createElement('div');
            p.className = 'xo-confetti-particle';
            p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];

            const angle = Math.random() * Math.PI * 2;
            const dist = 60 + Math.random() * 180;
            const dx = Math.cos(angle) * dist;
            const dy = Math.sin(angle) * dist - 30;
            const rot = (Math.random() * 720 - 360) + 'deg';

            p.style.setProperty('--dx', `${dx}px`);
            p.style.setProperty('--dy', `${dy}px`);
            p.style.setProperty('--rot', rot);

            p.style.left = '50%';
            p.style.top = '45%';

            shell.appendChild(p);
            setTimeout(() => p.remove(), 1250);
        }
    }

    // ── 10. PUBLIC CONTROLLER ACTIONS ─────────────────────────────────────
    function setMode(mode) {
        state.mode = mode;
        resetGame(true);
        render();
    }

    function setDifficulty(diff) {
        state.difficulty = diff;
        resetGame(false);
        render();
    }

    function setGridType(type) {
        state.gridType = type;
        resetGame(false);
        render();
    }

    function setTheme(themeId) {
        state.themeId = themeId;
        render();
    }

    function newRound() {
        resetGame(false);
        render();
    }

    function resetScoreboard() {
        resetGame(true);
        render();
    }

    function cleanup() {
        clearBotTimer();
        state.isBotThinking = false;
        containerElement = null;
        if (audioContext) {
            try { audioContext.close(); } catch (e) {}
            audioContext = null;
        }
    }

    return {
        init,
        handleCellClick,
        setMode,
        setDifficulty,
        setGridType,
        setTheme,
        newRound,
        resetScoreboard,
        cleanup,
        _getWinningMove: getWinningMove,
        _getState: () => state
    };
})();

// Export globally for app integration
if (typeof window !== 'undefined') {
    window.XoArena = XoArena;
}
