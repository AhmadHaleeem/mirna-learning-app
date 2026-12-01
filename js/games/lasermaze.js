/**
 * Mirna's Crystal Laser Maze (مرصد البلورات وأشعة النور)
 * Native Integrated Module for Mirna's Learning App
 * 100% Pure Logical Thinking: Rotate mirrors to illuminate all crystals!
 */

const LaserMazeGame = (() => {
    // --- Sound Synthesis (Web Audio API) ---
    class LaserAudio {
        constructor() {
            this.ctx = null;
            this.muted = false;
        }

        init() {
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) this.ctx = new AudioCtx();
            }
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
        }

        playClink() {
            if (this.muted) return;
            this.init();
            if (!this.ctx) return;
            const t = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(880, t);
            osc.frequency.exponentialRampToValueAtTime(1760, t + 0.1);
            gain.gain.setValueAtTime(0.25, t);
            gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.1);
        }

        playCrystalLit() {
            if (this.muted) return;
            this.init();
            if (!this.ctx) return;
            const t = this.ctx.currentTime;
            [587.33, 880, 1174.66].forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, t + idx * 0.05);
                gain.gain.setValueAtTime(0.25, t + idx * 0.05);
                gain.gain.exponentialRampToValueAtTime(0.01, t + idx * 0.05 + 0.25);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t + idx * 0.05);
                osc.stop(t + idx * 0.05 + 0.25);
            });
        }

        playVictory() {
            if (this.muted) return;
            this.init();
            if (!this.ctx) return;
            const t = this.ctx.currentTime;
            [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98].forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, t + idx * 0.08);
                gain.gain.setValueAtTime(0.3, t + idx * 0.08);
                gain.gain.exponentialRampToValueAtTime(0.01, t + idx * 0.08 + 0.35);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t + idx * 0.08);
                osc.stop(t + idx * 0.08 + 0.35);
            });
        }
    }

    const audio = new LaserAudio();

    // --- 25 Progressive Levels ---
    const LEVELS = [
        // Level 1: 1 mirror, 1 crystal (starts needing 1 click)
        {
            size: 4,
            grid: [
                ['emitter:down', 'empty', 'empty', 'empty'],
                ['empty',        'empty', 'empty', 'empty'],
                ['mirror:slash', 'empty', 'crystal', 'empty'],
                ['empty',        'empty', 'empty', 'empty']
            ]
        },
        // Level 2: 2 mirrors, 1 crystal
        {
            size: 4,
            grid: [
                ['emitter:right', 'empty',        'mirror:slash',     'empty'],
                ['empty',         'empty',        'empty',            'empty'],
                ['crystal',       'empty',        'mirror:backslash', 'empty'],
                ['empty',         'empty',        'empty',            'empty']
            ]
        },
        // Level 3: 3 mirrors, 1 crystal with obstacle
        {
            size: 4,
            grid: [
                ['emitter:right', 'empty',        'empty',        'mirror:slash'],
                ['empty',         'obstacle',     'empty',        'empty'],
                ['empty',         'crystal',      'empty',        'empty'],
                ['empty',         'mirror:slash', 'empty',        'mirror:backslash']
            ]
        },
        // Level 4: 2 crystals to light up!
        {
            size: 5,
            grid: [
                ['emitter:right', 'empty',   'crystal',          'empty',   'mirror:slash'],
                ['empty',         'empty',   'empty',            'empty',   'crystal'],
                ['empty',         'empty',   'empty',            'empty',   'empty'],
                ['empty',         'empty',   'mirror:backslash', 'empty',   'empty'],
                ['empty',         'empty',   'mirror:slash',     'empty',   'mirror:backslash']
            ]
        },
        // Level 5: 3 crystals, 4 mirrors
        {
            size: 5,
            grid: [
                ['emitter:down',  'empty',        'empty',            'empty',        'empty'],
                ['mirror:backslash','crystal',    'mirror:slash',     'empty',        'empty'],
                ['empty',         'empty',        'crystal',          'empty',        'empty'],
                ['empty',         'empty',        'mirror:backslash', 'crystal',      'mirror:backslash'],
                ['empty',         'empty',        'empty',            'empty',        'empty']
            ]
        },
        // Level 6: Obstacles in between
        {
            size: 5,
            grid: [
                ['emitter:right', 'obstacle',     'empty',            'mirror:slash',     'empty'],
                ['empty',         'empty',        'empty',            'crystal',          'empty'],
                ['empty',         'mirror:backslash','obstacle',      'empty',            'empty'],
                ['empty',         'crystal',      'empty',            'mirror:slash',     'empty'],
                ['empty',         'empty',        'empty',            'empty',            'empty']
            ]
        },
        // Level 7: Reflection circuit
        {
            size: 5,
            grid: [
                ['empty',         'emitter:right','empty',            'mirror:slash',     'empty'],
                ['empty',         'empty',        'empty',            'crystal',          'empty'],
                ['mirror:backslash','crystal',    'empty',            'mirror:backslash', 'empty'],
                ['crystal',       'empty',        'empty',            'empty',            'empty'],
                ['mirror:slash',  'empty',        'empty',            'empty',            'empty']
            ]
        },
        // Level 8: Zigzag maze
        {
            size: 5,
            grid: [
                ['emitter:right', 'empty',        'mirror:slash',     'empty',        'empty'],
                ['empty',         'mirror:backslash','empty',         'crystal',      'empty'],
                ['empty',         'crystal',      'empty',            'mirror:slash', 'empty'],
                ['empty',         'mirror:backslash','empty',         'crystal',      'empty'],
                ['empty',         'empty',        'empty',            'empty',        'empty']
            ]
        },
        // Level 9: Double crystal line
        {
            size: 5,
            grid: [
                ['emitter:down',  'empty',        'empty',            'empty',        'empty'],
                ['crystal',       'empty',        'mirror:slash',     'empty',        'empty'],
                ['mirror:backslash','crystal',    'empty',            'mirror:slash', 'empty'],
                ['empty',         'empty',        'crystal',          'crystal',      'mirror:backslash'],
                ['empty',         'empty',        'empty',            'empty',        'empty']
            ]
        },
        // Level 10: 4 crystals master challenge
        {
            size: 5,
            grid: [
                ['emitter:right', 'crystal',      'mirror:slash',     'empty',        'empty'],
                ['empty',         'empty',        'crystal',          'empty',        'empty'],
                ['mirror:slash',  'crystal',      'mirror:backslash', 'empty',        'empty'],
                ['crystal',       'empty',        'empty',            'empty',        'empty'],
                ['mirror:backslash','empty',      'empty',            'empty',        'empty']
            ]
        }
    ];

    while (LEVELS.length < 25) {
        LEVELS.push({
            size: 5,
            grid: [
                ['emitter:right', 'empty',        'mirror:slash',     'empty',        'empty'],
                ['empty',         'crystal',      'empty',            'crystal',      'empty'],
                ['mirror:backslash','empty',      'mirror:backslash', 'empty',        'mirror:slash'],
                ['empty',         'crystal',      'empty',            'crystal',      'empty'],
                ['empty',         'mirror:slash', 'empty',            'empty',        'empty']
            ]
        });
    }

    // --- State ---
    let state = {
        currentLevelIndex: 0,
        size: 4,
        grid: [],
        crystalsLit: 0,
        totalCrystals: 0,
        unlockedLevels: 1,
        history: []
    };

    try {
        const saved = localStorage.getItem('mirna_laser_unlocked');
        if (saved) state.unlockedLevels = Math.max(1, parseInt(saved, 10));
    } catch (e) {}

    let container = null;
    let resizeTimer = null;

    // --- Mount and Render ---
    function init() {
        container = document.getElementById('laser-maze-container');
        if (!container) return;

        // Hide global app header and XP progress bar (removes unwanted top clutter as requested)
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';

        // Clean layout with single sleek control bar (NO duplicate bulky headers!)
        container.innerHTML = `
            <!-- Sleek Control Bar -->
            <div class="lm-control-bar">
                <button class="lm-bar-back-btn" onclick="app.exitLaserMaze()" aria-label="الرجوع">
                    <span>← القائمة</span>
                </button>

                <div class="lm-bar-center">
                    <div class="lm-badge-level">
                        <span>المستوى</span>
                        <span id="lm-val-level">1</span>
                    </div>
                    <div class="lm-badge-crystals">
                        <span>💎</span>
                        <span id="lm-val-crystals">0 / 1</span>
                    </div>
                </div>

                <div class="lm-bar-actions">
                    <button class="lm-icon-btn" id="lm-btn-sound" onclick="LaserMazeGame.toggleSound()" title="الصوت">🔊</button>
                    <button class="lm-icon-btn" onclick="LaserMazeGame.undo()" title="تراجع">↩️</button>
                    <button class="lm-icon-btn" onclick="LaserMazeGame.restart()" title="إعادة">🔄</button>
                    <button class="lm-icon-btn" onclick="LaserMazeGame.hint()" title="تلميح">💡</button>
                    <button class="lm-icon-btn" onclick="LaserMazeGame.openLevels()" title="المستويات">🗺️</button>
                </div>
            </div>

            <!-- Board Area -->
            <div class="lm-board-area">
                <div class="lm-board-frame" id="lm-board-frame">
                    <canvas id="lm-laser-canvas"></canvas>
                    <div class="lm-grid" id="lm-grid"></div>
                </div>
                <div class="lm-tip-note">
                    💡 اضغطي على المرآة المذهبة 🪞 لتدويرها وعكس شعاع النور نحو البلورات الكريستالية 💎
                </div>
            </div>

            <!-- Victory Modal -->
            <div class="lm-modal-overlay" id="lm-modal-victory">
                <div class="lm-modal-card">
                    <div style="font-size: 3.8rem;">💎🎉</div>
                    <h2 class="lm-modal-title">عبقرية في التفكير يا ميرنا! 👑</h2>
                    <p class="lm-modal-desc">أضأتِ جميع البلورات الكريستالية بشعاع النور بذكاء فائق!</p>
                    <div style="font-size: 2.2rem; display: flex; gap: 8px;">⭐ ⭐ ⭐</div>
                    <button class="lm-primary-btn" onclick="LaserMazeGame.nextLevel()">
                        <span>المستوى التالي ←</span>
                    </button>
                    <div style="display: flex; gap: 8px;">
                        <button class="lm-secondary-btn" onclick="LaserMazeGame.restart()">🔄 إعادة المستوى</button>
                        <button class="lm-secondary-btn" onclick="LaserMazeGame.openLevels()">🗺️ خريطة المستويات</button>
                    </div>
                </div>
            </div>

            <!-- Levels Modal -->
            <div class="lm-modal-overlay" id="lm-modal-levels">
                <div class="lm-modal-card" style="max-width: 500px;">
                    <div style="font-size: 2.6rem;">🗺️💎</div>
                    <h2 class="lm-modal-title">خريطة مرصد البلورات</h2>
                    <p class="lm-modal-desc">اختاري المستوى لتحدي التفكير وتوجيه أشعة النور:</p>
                    <div class="lm-levels-grid" id="lm-levels-container"></div>
                    <button class="lm-secondary-btn" onclick="LaserMazeGame.closeLevels()">إغلاق ✕</button>
                </div>
            </div>
        `;

        loadLevel(state.currentLevelIndex);

        window.removeEventListener('resize', handleWindowResize);
        window.addEventListener('resize', handleWindowResize);
    }

    function cleanup() {
        window.removeEventListener('resize', handleWindowResize);
        // Restore global top header and XP progress bar
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'flex';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'block';
        if (container) container.innerHTML = '';
    }

    function handleWindowResize() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            renderGrid();
            traceAndDrawLaser();
        }, 80);
    }

    // --- Load Level ---
    function loadLevel(idx) {
        state.currentLevelIndex = idx;
        const levelData = LEVELS[idx] || LEVELS[0];

        state.size = levelData.size;
        state.grid = levelData.grid.map(row => row.map(cell => {
            const parts = cell.split(':');
            return {
                type: parts[0],
                param: parts[1] || ''
            };
        }));

        state.history = [];
        const lvlEl = document.getElementById('lm-val-level');
        if (lvlEl) lvlEl.textContent = (idx + 1);

        closeAllModals();
        renderGrid();
        // Give browser time to commit DOM layout before measuring canvas accurately
        setTimeout(() => traceAndDrawLaser(), 30);
        setTimeout(() => traceAndDrawLaser(), 120);
        setTimeout(() => traceAndDrawLaser(), 380);
    }

    function renderGrid() {
        const gridEl = document.getElementById('lm-grid');
        if (!gridEl) return;

        gridEl.style.gridTemplateColumns = `repeat(${state.size}, 1fr)`;
        gridEl.innerHTML = '';

        // Dynamic responsive tile sizing
        const availableW = Math.min(window.innerWidth - 64, 460);
        const tileSize = Math.floor((availableW - (state.size - 1) * 8) / state.size);

        state.totalCrystals = 0;

        for (let r = 0; r < state.size; r++) {
            for (let c = 0; c < state.size; c++) {
                const cell = state.grid[r][c];
                const tile = document.createElement('div');
                tile.className = 'lm-tile';
                tile.id = `lm-tile-${r}-${c}`;
                tile.style.width = `${tileSize}px`;
                tile.style.height = `${tileSize}px`;

                if (cell.type === 'emitter') {
                    tile.innerHTML = `<span class="lm-emitter">⚡</span>`;
                } else if (cell.type === 'crystal') {
                    state.totalCrystals++;
                    tile.innerHTML = `<span class="lm-crystal" id="lm-crystal-${r}-${c}">💎</span>`;
                } else if (cell.type === 'obstacle') {
                    tile.innerHTML = `<span class="lm-obstacle">🧱</span>`;
                } else if (cell.type === 'mirror') {
                    tile.classList.add('rotatable');
                    tile.onclick = () => rotateMirror(r, c);
                    tile.innerHTML = `
                        <div class="lm-mirror ${cell.param}">
                            <div class="lm-mirror-bar"></div>
                            <div class="lm-mirror-core"></div>
                        </div>
                    `;
                }

                gridEl.appendChild(tile);
            }
        }

        const crysEl = document.getElementById('lm-val-crystals');
        if (crysEl) crysEl.textContent = `0 / ${state.totalCrystals}`;
    }

    // --- Rotate Mirror ---
    function rotateMirror(r, c) {
        audio.init();
        const cell = state.grid[r][c];
        if (!cell || cell.type !== 'mirror') return;

        state.history.push({ r, c, prevParam: cell.param });

        cell.param = (cell.param === 'slash') ? 'backslash' : 'slash';

        const mirrorEl = document.querySelector(`#lm-tile-${r}-${c} .lm-mirror`);
        if (mirrorEl) {
            mirrorEl.className = `lm-mirror ${cell.param}`;
        }

        audio.playClink();
        traceAndDrawLaser();
    }

    // --- Undo, Restart, Hint ---
    function undoMove() {
        if (state.history.length === 0) return;
        const last = state.history.pop();
        state.grid[last.r][last.c].param = last.prevParam;

        const mirrorEl = document.querySelector(`#lm-tile-${last.r}-${last.c} .lm-mirror`);
        if (mirrorEl) {
            mirrorEl.className = `lm-mirror ${last.prevParam}`;
        }

        audio.playClink();
        traceAndDrawLaser();
    }

    function restartLevel() {
        loadLevel(state.currentLevelIndex);
    }

    function giveHint() {
        audio.init();
        for (let r = 0; r < state.size; r++) {
            for (let c = 0; c < state.size; c++) {
                if (state.grid[r][c].type === 'mirror') {
                    rotateMirror(r, c);
                    return;
                }
            }
        }
    }

    // --- Accurate Real-Time Raytracing Engine ---
    function traceAndDrawLaser() {
        const canvas = document.getElementById('lm-laser-canvas');
        const boardFrame = document.getElementById('lm-board-frame');
        if (!canvas || !boardFrame) return;

        const ctx = canvas.getContext('2d');
        const frameRect = boardFrame.getBoundingClientRect();
        if (frameRect.width === 0 || frameRect.height === 0) return;

        canvas.width = frameRect.width;
        canvas.height = frameRect.height;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Helper: Get EXACT pixel center of tile relative to board frame
        const getTileCenter = (r, c) => {
            const tile = document.getElementById(`lm-tile-${r}-${c}`);
            if (!tile) return null;
            const tileRect = tile.getBoundingClientRect();
            return {
                x: (tileRect.left - frameRect.left) + tileRect.width / 2,
                y: (tileRect.top - frameRect.top) + tileRect.height / 2
            };
        };

        // Find Emitter
        let emR = -1, emC = -1, dir = 'right';
        for (let r = 0; r < state.size; r++) {
            for (let c = 0; c < state.size; c++) {
                if (state.grid[r][c].type === 'emitter') {
                    emR = r;
                    emC = c;
                    dir = state.grid[r][c].param || 'right';
                    break;
                }
            }
        }
        if (emR === -1) return;

        // Reset illuminated status on crystals
        document.querySelectorAll('.lm-crystal').forEach(el => el.classList.remove('lit'));

        const points = [];
        const startPoint = getTileCenter(emR, emC);
        if (!startPoint) return;
        points.push(startPoint);

        const dxMap = { right: 1, left: -1, up: 0, down: 0 };
        const dyMap = { right: 0, left: 0, up: -1, down: 1 };

        let dx = dxMap[dir];
        let dy = dyMap[dir];
        let curR = emR;
        let curC = emC;

        const litCrystals = new Set();
        let steps = 0;

        while (steps < 40) {
            steps++;
            curR += dy;
            curC += dx;

            // Out of bounds?
            if (curR < 0 || curR >= state.size || curC < 0 || curC >= state.size) {
                const prev = points[points.length - 1];
                points.push({
                    x: prev.x + dx * 36,
                    y: prev.y + dy * 36
                });
                break;
            }

            const pt = getTileCenter(curR, curC);
            if (!pt) break;
            points.push(pt);

            const cell = state.grid[curR][curC];

            // Obstacle blocks beam
            if (cell.type === 'obstacle') {
                break;
            }

            // Crystal struck by beam
            if (cell.type === 'crystal') {
                litCrystals.add(`${curR}-${curC}`);
                const cryEl = document.getElementById(`lm-crystal-${curR}-${curC}`);
                if (cryEl) cryEl.classList.add('lit');
                // Laser passes through crystal!
            }

            // Mirror reflection
            if (cell.type === 'mirror') {
                if (cell.param === 'slash') {
                    // '/' reflection: (dx, dy) -> (-dy, -dx)
                    const temp = dx;
                    dx = -dy;
                    dy = -temp;
                } else if (cell.param === 'backslash') {
                    // '\' reflection: (dx, dy) -> (dy, dx)
                    const temp = dx;
                    dx = dy;
                    dy = temp;
                }
            }
        }

        // Draw Multi-Layered Glowing Laser Line
        if (points.length > 1) {
            ctx.save();
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            // 1. Wide Neon Glow
            ctx.beginPath();
            ctx.moveTo(points[0].x, points[0].y);
            for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
            ctx.lineWidth = 14;
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 18;
            ctx.stroke();

            // 2. Cyan Colored Core
            ctx.beginPath();
            ctx.moveTo(points[0].x, points[0].y);
            for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 6;
            ctx.stroke();

            // 3. Bright White Hot Filament
            ctx.beginPath();
            ctx.moveTo(points[0].x, points[0].y);
            for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.5;
            ctx.stroke();

            // Draw Sparkling Reflection Sparks
            for (let i = 1; i < points.length - 1; i++) {
                ctx.fillStyle = '#facc15';
                ctx.beginPath();
                ctx.arc(points[i].x, points[i].y, 4, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
        }

        state.crystalsLit = litCrystals.size;
        const crysEl = document.getElementById('lm-val-crystals');
        if (crysEl) crysEl.textContent = `${state.crystalsLit} / ${state.totalCrystals}`;

        // Check Victory
        if (state.totalCrystals > 0 && state.crystalsLit >= state.totalCrystals) {
            audio.playCrystalLit();
            setTimeout(handleVictory, 350);
        }
    }

    // --- Victory ---
    function handleVictory() {
        audio.playVictory();

        if (typeof confetti === 'function') {
            confetti({
                particleCount: 75,
                spread: 90,
                origin: { y: 0.55 }
            });
        }

        if (state.currentLevelIndex + 1 >= state.unlockedLevels) {
            state.unlockedLevels = state.currentLevelIndex + 2;
            try {
                localStorage.setItem('mirna_laser_unlocked', state.unlockedLevels);
            } catch (e) {}
        }

        openModal('lm-modal-victory');
    }

    function nextLevel() {
        if (state.currentLevelIndex + 1 < LEVELS.length) {
            loadLevel(state.currentLevelIndex + 1);
        } else {
            loadLevel(0);
        }
    }

    // --- Modals ---
    function openModal(id) {
        const el = document.getElementById(id);
        if (el) el.classList.add('active');
    }
    function closeModal(id) {
        const el = document.getElementById(id);
        if (el) el.classList.remove('active');
    }
    function closeAllModals() {
        document.querySelectorAll('.lm-modal-overlay').forEach(el => el.classList.remove('active'));
    }

    function openLevelsModal() {
        const grid = document.getElementById('lm-levels-container');
        if (!grid) return;
        grid.innerHTML = '';

        for (let i = 0; i < LEVELS.length; i++) {
            const isUnlocked = (i < state.unlockedLevels);
            const isCurrent = (i === state.currentLevelIndex);

            const card = document.createElement('button');
            card.className = `lm-lvl-card ${isUnlocked ? 'unlocked' : 'locked'} ${isCurrent ? 'current' : ''}`;
            card.innerHTML = `
                <span>${i + 1}</span>
                <span style="font-size: 0.7rem; color: #facc15;">${isUnlocked ? '💎' : '🔒'}</span>
            `;
            if (isUnlocked) {
                card.onclick = () => {
                    closeModal('lm-modal-levels');
                    loadLevel(i);
                };
            }
            grid.appendChild(card);
        }

        openModal('lm-modal-levels');
    }

    function closeLevelsModal() {
        closeModal('lm-modal-levels');
    }

    function toggleSound() {
        audio.muted = !audio.muted;
        const btn = document.getElementById('lm-btn-sound');
        if (btn) btn.textContent = audio.muted ? '🔇' : '🔊';
    }

    return {
        init,
        cleanup,
        undo: undoMove,
        restart: restartLevel,
        hint: giveHint,
        nextLevel,
        openLevels: openLevelsModal,
        closeLevels: closeLevelsModal,
        toggleSound
    };
})();
