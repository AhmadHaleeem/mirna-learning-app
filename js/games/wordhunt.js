// ============================================================
// صيد الكلمات — Word Hunt (Next Level Edition)
// Real word-search grid · Drag-to-select · 5 Themed Rounds
// Hints · 5×5 Grid · Trophy Progress Screen
// ============================================================

const WordHunt = (() => {
    const MIN_GRID_SIZE = 6;
    const WORDS_PER_ROUND = 5;

    // Arabic filler letters
    const FILLER_LETTERS = [
        'ا','ب','ت','ث','ج','ح','خ','د','ذ','ر','ز',
        'س','ش','ص','ض','ط','ظ','ع','غ','ف','ق','ك',
        'ل','م','ن','ه','و','ي','ة','ى'
    ];

    let state = {
        container: null,
        gridSize: MIN_GRID_SIZE,
        // Round management
        themeIndex: 0,         // which themed round we're on (0-4)
        previewWords: [],      // words previewed in lobby for current round
        roundTargets: [],      // { word, placed: [{r,c}] }
        found: [],             // indices of found words
        totalFoundCount: 0,    // words found across the session
        hintsLeft: 3,
        score: 0,
        totalScore: 0,
        timeLeft: 90,
        timerInterval: null,
        roundCompleteTimer: null,
        isRunning: false,
        // Grid
        grid: [],              // 2D { letter, belongsTo: [{wordIdx,posIdx}] }
        // Drag state
        isDragging: false,
        dragPath: [],          // [{r,c}]
        activeMoveHandler: null,
        activeUpHandler: null,
        // Circumference
        circumference: 0,
    };

    function shuffle(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    function detachDocDragListeners() {
        if (state.activeMoveHandler) {
            document.removeEventListener('mousemove', state.activeMoveHandler);
            document.removeEventListener('touchmove', state.activeMoveHandler);
            state.activeMoveHandler = null;
        }
        if (state.activeUpHandler) {
            document.removeEventListener('mouseup', state.activeUpHandler);
            document.removeEventListener('touchend', state.activeUpHandler);
            state.activeUpHandler = null;
        }
    }

    // ──────────────────────────────────────────────────────────
    // GRID BUILDER — Real word-search placement
    // ──────────────────────────────────────────────────────────
    function buildGrid(words) {
        const maxWordLen = words.reduce((mx, w) => Math.max(mx, Array.from(w).length), MIN_GRID_SIZE);
        const gridSize = Math.max(MIN_GRID_SIZE, maxWordLen);
        state.gridSize = gridSize;

        // Initialize empty grid
        const grid = Array.from({ length: gridSize }, () =>
            Array.from({ length: gridSize }, () => ({
                letter: '', belongsTo: []
            }))
        );

        const placed = [];

        // Directions: right-to-left (Arabic), left-to-right, top-to-bottom, bottom-to-top
        const DIRS = [
            { dr: 0,  dc: -1, name: 'rtl'  },   // right→left (Arabic reading)
            { dr: 0,  dc:  1, name: 'ltr'  },
            { dr:  1, dc:  0, name: 'down' },
            { dr: -1, dc:  0, name: 'up'   },
        ];

        words.forEach((word, wordIdx) => {
            const letters = Array.from(word);
            let success = false;
            const attempts = [...shuffle(DIRS)];

            for (let a = 0; a < 200 && !success; a++) {
                const dir = attempts[a % attempts.length];
                const r = Math.floor(Math.random() * gridSize);
                const c = Math.floor(Math.random() * gridSize);

                // Check if it fits
                let fits = true;
                const path = [];
                for (let i = 0; i < letters.length; i++) {
                    const nr = r + dir.dr * i;
                    const nc = c + dir.dc * i;
                    if (nr < 0 || nr >= gridSize || nc < 0 || nc >= gridSize) { fits = false; break; }
                    // Allow overlap only if same letter
                    if (grid[nr][nc].letter !== '' && grid[nr][nc].letter !== letters[i]) { fits = false; break; }
                    path.push({ r: nr, c: nc });
                }

                if (fits) {
                    path.forEach(({ r: pr, c: pc }, i) => {
                        grid[pr][pc].letter = letters[i];
                        grid[pr][pc].belongsTo.push({ wordIdx, posIdx: i });
                    });
                    placed.push({ word, path });
                    success = true;
                }
            }

            if (!success) {
                // Fallback: pick an empty or least-used row without truncating any letters
                let bestRow = wordIdx % gridSize;
                for (let rr = 0; rr < gridSize; rr++) {
                    if (grid[rr].every(cell => cell.letter === '')) { bestRow = rr; break; }
                }
                const path = [];
                for (let i = 0; i < letters.length; i++) {
                    const c = i;
                    grid[bestRow][c].letter = letters[i];
                    grid[bestRow][c].belongsTo.push({ wordIdx, posIdx: i });
                    path.push({ r: bestRow, c });
                }
                placed.push({ word, path });
            }
        });

        // Fill remaining empty cells
        for (let r = 0; r < gridSize; r++) {
            for (let c = 0; c < gridSize; c++) {
                if (!grid[r][c].letter) {
                    grid[r][c].letter = FILLER_LETTERS[Math.floor(Math.random() * FILLER_LETTERS.length)];
                }
            }
        }

        return { grid, placed, gridSize };
    }

    // ──────────────────────────────────────────────────────────
    // THEME LOBBY — shows between rounds
    // ──────────────────────────────────────────────────────────
    function showThemeLobby() {
        const c = state.container;
        c.innerHTML = '';

        const themes = LevelsData.wordHuntThemes;
        const current = themes[state.themeIndex];
        state.previewWords = shuffle(current.words).slice(0, WORDS_PER_ROUND);

        const wrap = document.createElement('div');
        wrap.className = 'wh-lobby';
        wrap.style.background = current.bg;

        wrap.innerHTML = `
            <div class="wh-lobby-title">${current.icon} ${current.name}</div>
            <div class="wh-lobby-sub">جولة ${state.themeIndex + 1} من ${themes.length}</div>

            <div class="wh-progress-track">
                ${themes.map((t, i) => `
                    <div class="wh-progress-dot ${i < state.themeIndex ? 'done' : i === state.themeIndex ? 'current' : ''}">
                        ${i < state.themeIndex ? '✅' : t.icon}
                    </div>
                `).join('<div class="wh-progress-line"></div>')}
            </div>

            <div class="wh-total-score">⭐ النقاط المتراكمة: ${state.totalScore}</div>

            <div class="wh-lobby-words">
                <div class="wh-lobby-words-label">ابحثي عن هذه الكلمات:</div>
                <div class="wh-lobby-chips">
                    ${state.previewWords.map(w =>
                        `<span class="wh-lobby-chip">${w}</span>`
                    ).join('')}
                </div>
            </div>

            <button class="wh-start-btn" onclick="WordHunt._startRound()">
                🔍 ابدئي البحث!
            </button>
        `;

        c.appendChild(wrap);
    }

    // ──────────────────────────────────────────────────────────
    // ROUND START
    // ──────────────────────────────────────────────────────────
    function _startRound() {
        const themes = LevelsData.wordHuntThemes;
        const theme = themes[state.themeIndex];

        const roundWords = state.previewWords.length
            ? [...state.previewWords]
            : shuffle(theme.words).slice(0, WORDS_PER_ROUND);
        state.previewWords = [];

        // Build grid
        const { grid, placed } = buildGrid(roundWords);
        state.grid = grid;
        state.roundTargets = placed;
        state.found = [];
        state.dragPath = [];
        state.isDragging = false;
        state.isRunning = false;
        state.score = 0;
        state.timeLeft = Math.max(60, 90 - state.themeIndex * 10); // gets shorter each round
        clearInterval(state.timerInterval);
        clearTimeout(state.roundCompleteTimer);
        state.roundCompleteTimer = null;
        state.hintsLeft = 3;

        renderRound(theme);
        startTimer();
    }

    // ──────────────────────────────────────────────────────────
    // ROUND RENDER
    // ──────────────────────────────────────────────────────────
    function renderRound(theme) {
        const c = state.container;
        c.innerHTML = '';

        const wrap = document.createElement('div');
        wrap.className = 'wh-container';

        const RADIUS = 28;
        state.circumference = 2 * Math.PI * RADIUS;

        // Header
        wrap.innerHTML = `
            <div class="wh-header" style="border-bottom: 2px solid ${theme.color}22;">
                <div class="wh-timer-ring" id="wh-timer-ring">
                    <svg width="70" height="70" viewBox="0 0 70 70">
                        <circle cx="35" cy="35" r="${RADIUS}" stroke-width="5"/>
                        <circle class="wh-timer-progress" cx="35" cy="35" r="${RADIUS}"
                            stroke="${theme.color}"
                            stroke-width="5"
                            stroke-dasharray="${state.circumference}"
                            stroke-dashoffset="0"
                            id="wh-timer-progress"/>
                    </svg>
                    <div class="wh-timer-text" id="wh-timer-text">${state.timeLeft}</div>
                </div>
                <div class="wh-info">
                    <div class="wh-theme-badge" style="background:${theme.color}22;color:${theme.color};">${theme.icon} ${theme.name}</div>
                    <div class="wh-score" id="wh-score">⭐ ${state.score}</div>
                </div>
                <div class="wh-hints-btn-wrap">
                    <button class="wh-hint-btn" id="wh-hint-btn" onclick="WordHunt._useHint()">
                        💡 تلميح<span class="wh-hint-count" id="wh-hint-count">${state.hintsLeft}</span>
                    </button>
                    <div class="wh-round-info">جولة ${state.themeIndex+1}/${LevelsData.wordHuntThemes.length}</div>
                </div>
            </div>
        `;

        // Target word chips
        const targets = document.createElement('div');
        targets.className = 'wh-targets';
        targets.id = 'wh-targets';
        state.roundTargets.forEach((tw, i) => {
            const chip = document.createElement('div');
            chip.className = 'wh-target-chip';
            chip.id = `wh-chip-${i}`;
            chip.textContent = tw.word;
            targets.appendChild(chip);
        });
        wrap.appendChild(targets);

        // Drag display
        const dragDisplay = document.createElement('div');
        dragDisplay.className = 'wh-drag-display';
        dragDisplay.id = 'wh-drag-display';
        dragDisplay.textContent = 'اسحبي عبر الحروف للبحث...';
        wrap.appendChild(dragDisplay);

        // Grid wrapper (for SVG overlay + grid)
        const gridWrap = document.createElement('div');
        gridWrap.className = 'wh-grid-wrap';
        gridWrap.id = 'wh-grid-wrap';

        // SVG highlight overlay
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.classList.add('wh-overlay-svg');
        svg.id = 'wh-overlay-svg';
        svg.setAttribute('width', '100%');
        svg.setAttribute('height', '100%');
        gridWrap.appendChild(svg);

        // Grid
        const gridEl = document.createElement('div');
        gridEl.className = 'wh-grid';
        gridEl.style.gridTemplateColumns = `repeat(${state.gridSize}, 1fr)`;
        gridEl.id = 'wh-grid';

        for (let r = 0; r < state.gridSize; r++) {
            for (let c = 0; c < state.gridSize; c++) {
                const cell = document.createElement('div');
                cell.className = 'wh-cell';
                cell.id = `wh-cell-${r}-${c}`;
                cell.textContent = state.grid[r][c].letter;
                cell.dataset.r = r;
                cell.dataset.c = c;
                gridEl.appendChild(cell);
            }
        }
        gridWrap.appendChild(gridEl);
        wrap.appendChild(gridWrap);

        c.appendChild(wrap);

        // Attach drag/touch events AFTER DOM is ready
        setupDragEvents(gridEl);
        state.isRunning = true;
    }

    // ──────────────────────────────────────────────────────────
    // DRAG-TO-SELECT  (uses elementFromPoint — works with gap/padding)
    // ──────────────────────────────────────────────────────────
    function setupDragEvents(gridEl) {

        // Use elementFromPoint to get cell data — handles gap/padding correctly
        function getCellFromPoint(x, y) {
            // Temporarily hide the SVG overlay so it doesn't block elementFromPoint
            const svg = document.getElementById('wh-overlay-svg');
            if (svg) svg.style.pointerEvents = 'none';

            const el = document.elementFromPoint(x, y);
            if (!el) return null;

            // Walk up to find a .wh-cell
            let target = el;
            while (target && !target.classList.contains('wh-cell')) {
                target = target.parentElement;
            }
            if (!target || !target.dataset.r) return null;
            return { r: parseInt(target.dataset.r), c: parseInt(target.dataset.c) };
        }

        function startDrag(x, y) {
            if (!state.isRunning) return;
            detachDocDragListeners();
            state.isDragging = true;
            state.dragPath = [];
            const cell = getCellFromPoint(x, y);
            if (cell) addToDragPath(cell);

            state.activeMoveHandler = (e) => {
                if (!state.isDragging) return;
                if (e.cancelable) e.preventDefault();
                const cx = e.touches ? e.touches[0].clientX : e.clientX;
                const cy = e.touches ? e.touches[0].clientY : e.clientY;
                moveDrag(cx, cy);
            };
            state.activeUpHandler = () => endDrag();

            document.addEventListener('mousemove',  state.activeMoveHandler);
            document.addEventListener('mouseup',    state.activeUpHandler);
            document.addEventListener('touchmove',  state.activeMoveHandler, { passive: false });
            document.addEventListener('touchend',   state.activeUpHandler);
        }

        function moveDrag(x, y) {
            if (!state.isDragging || !state.isRunning) return;
            const cell = getCellFromPoint(x, y);
            if (!cell) return;

            const idx = state.dragPath.findIndex(p => p.r === cell.r && p.c === cell.c);
            if (idx === -1) {
                addToDragPath(cell);
            } else if (idx === state.dragPath.length - 2) {
                // Backtrack — remove last cell
                const removed = state.dragPath.pop();
                const el = document.getElementById(`wh-cell-${removed.r}-${removed.c}`);
                if (el) el.classList.remove('wh-dragging');
                updateDragDisplay();
            }
        }

        function endDrag() {
            if (!state.isDragging) return;
            state.isDragging = false;
            checkDragPath();
            clearDragState();

            detachDocDragListeners();
        }

        // Attach start events to grid only
        gridEl.addEventListener('mousedown', e => {
            e.preventDefault();
            startDrag(e.clientX, e.clientY);
        });

        gridEl.addEventListener('touchstart', e => {
            e.preventDefault();
            const t = e.touches[0];
            startDrag(t.clientX, t.clientY);
        }, { passive: false });
    }


    function addToDragPath({ r, c }) {
        state.dragPath.push({ r, c });
        const el = document.getElementById(`wh-cell-${r}-${c}`);
        if (el) el.classList.add('wh-dragging');
        updateDragDisplay();
    }

    function updateDragDisplay() {
        const el = document.getElementById('wh-drag-display');
        if (!el) return;
        if (state.dragPath.length === 0) {
            el.textContent = 'اسحبي عبر الحروف للبحث...';
            el.style.color = '';
        } else {
            el.textContent = state.dragPath.map(p => state.grid[p.r][p.c].letter).join('');
            el.style.color = '#6c5ce7';
        }
    }

    function clearDragState() {
        state.dragPath.forEach(({ r, c }) => {
            const el = document.getElementById(`wh-cell-${r}-${c}`);
            if (el) el.classList.remove('wh-dragging');
        });
        state.dragPath = [];
        updateDragDisplay();
    }

    function checkDragPath() {
        if (state.dragPath.length < 2) return;
        const word = state.dragPath.map(p => state.grid[p.r][p.c].letter).join('');

        const matchIdx = state.roundTargets.findIndex((tw, i) =>
            !state.found.includes(i) && tw.word === word
        );

        if (matchIdx !== -1) {
            // Correct!
            state.found.push(matchIdx);
            state.totalFoundCount++;
            state.score += 10 + word.length * 2;
            highlightFoundWord(state.dragPath, matchIdx);

            const chip = document.getElementById(`wh-chip-${matchIdx}`);
            if (chip) chip.classList.add('wh-found');

            const scoreEl = document.getElementById('wh-score');
            if (scoreEl) scoreEl.textContent = `⭐ ${state.score}`;

            Utils.playSound('correct-sound');
            Utils.showToast(`🎉 ممتاز! وجدتِ كلمة "${word}"`);

            // Flash cells permanently green
            state.dragPath.forEach(({ r, c }) => {
                const el = document.getElementById(`wh-cell-${r}-${c}`);
                if (el) {
                    el.classList.add('wh-found-cell');
                    el.style.setProperty('--found-color', LevelsData.wordHuntThemes[state.themeIndex].color);
                }
            });

            if (state.found.length === state.roundTargets.length) {
                clearInterval(state.timerInterval);
                state.timerInterval = null;
                state.isRunning = false;
                state.roundCompleteTimer = setTimeout(() => {
                    state.roundCompleteTimer = null;
                    roundComplete();
                }, 700);
            }
        } else {
            // Wrong — flash red briefly
            state.dragPath.forEach(({ r, c }) => {
                const el = document.getElementById(`wh-cell-${r}-${c}`);
                if (el) {
                    el.classList.add('wh-wrong-flash');
                    setTimeout(() => el.classList.remove('wh-wrong-flash'), 400);
                }
            });
            Utils.playSound('wrong-sound');
        }
    }

    function highlightFoundWord(path, wordIdx) {
        // Draw colored highlight line on SVG overlay
        const svg = document.getElementById('wh-overlay-svg');
        if (!svg || path.length < 2) return;

        const grid = document.getElementById('wh-grid');
        if (!grid) return;

        const gridRect = grid.getBoundingClientRect();
        const svgRect = svg.getBoundingClientRect();
        const cellSize = gridRect.width / state.gridSize;

        const points = path.map(({ r, c }) => {
            const cellEl = document.getElementById(`wh-cell-${r}-${c}`);
            if (cellEl) {
                const rect = cellEl.getBoundingClientRect();
                const cx = (rect.left - svgRect.left) + rect.width / 2;
                const cy = (rect.top - svgRect.top) + rect.height / 2;
                return `${cx},${cy}`;
            }
            const cx = (gridRect.left - svgRect.left) + c * cellSize + cellSize / 2;
            const cy = (gridRect.top - svgRect.top) + r * cellSize + cellSize / 2;
            return `${cx},${cy}`;
        }).join(' ');

        const theme = LevelsData.wordHuntThemes[state.themeIndex];
        const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
        polyline.setAttribute('points', points);
        polyline.setAttribute('stroke', theme.color);
        polyline.setAttribute('stroke-width', Math.round(cellSize * 0.72));
        polyline.setAttribute('stroke-linecap', 'round');
        polyline.setAttribute('stroke-linejoin', 'round');
        polyline.setAttribute('fill', 'none');
        polyline.setAttribute('opacity', '0.35');
        polyline.style.animation = 'whLineReveal 0.4s ease';
        svg.appendChild(polyline);
    }

    // ──────────────────────────────────────────────────────────
    // HINTS
    // ──────────────────────────────────────────────────────────
    function _useHint() {
        if (state.hintsLeft <= 0) { Utils.showToast('❌ لا يوجد تلميحات متبقية!'); return; }

        // Find first unfound word
        const unfound = state.roundTargets.findIndex((_, i) => !state.found.includes(i));
        if (unfound === -1) return;

        state.hintsLeft--;
        const hintEl = document.getElementById('wh-hint-count');
        if (hintEl) hintEl.textContent = state.hintsLeft;
        if (state.hintsLeft === 0) {
            const btn = document.getElementById('wh-hint-btn');
            if (btn) btn.disabled = true;
        }

        // Flash the first letter of the target word
        const tw = state.roundTargets[unfound];
        tw.path.forEach(({ r, c }) => {
            const el = document.getElementById(`wh-cell-${r}-${c}`);
            if (el) {
                el.classList.add('wh-hint-flash');
                setTimeout(() => el.classList.remove('wh-hint-flash'), 1200);
            }
        });

        Utils.showToast(`💡 تلميح: ابحثي عن كلمة "${tw.word}"`);
    }

    // ──────────────────────────────────────────────────────────
    // TIMER
    // ──────────────────────────────────────────────────────────
    function startTimer() {
        state.timerInterval = setInterval(() => {
            state.timeLeft--;
            updateTimerDisplay();
            if (state.timeLeft <= 0) {
                clearInterval(state.timerInterval);
                state.isRunning = false;
                timeUp();
            }
        }, 1000);
    }

    function updateTimerDisplay() {
        const textEl = document.getElementById('wh-timer-text');
        const progressEl = document.getElementById('wh-timer-progress');
        const ringEl = document.getElementById('wh-timer-ring');
        const maxTime = Math.max(60, 90 - state.themeIndex * 10);

        if (textEl) textEl.textContent = state.timeLeft;
        if (progressEl) {
            const fraction = state.timeLeft / maxTime;
            progressEl.style.strokeDashoffset = state.circumference * (1 - fraction);
        }
        if (ringEl) {
            if (state.timeLeft <= 15) ringEl.classList.add('urgent');
        }
    }

    // ──────────────────────────────────────────────────────────
    // ROUND COMPLETE / TIME UP
    // ──────────────────────────────────────────────────────────
    function roundComplete() {
        clearInterval(state.timerInterval);
        state.isRunning = false;

        const bonus = state.timeLeft > 40 ? state.timeLeft * 2 : state.timeLeft;
        state.score += bonus;
        state.totalScore += state.score;

        const isLastRound = state.themeIndex >= LevelsData.wordHuntThemes.length - 1;

        const c = state.container;
        c.innerHTML = '';

        const theme = LevelsData.wordHuntThemes[state.themeIndex];
        const div = document.createElement('div');
        div.className = 'wh-round-complete';
        div.style.background = theme.bg;
        div.innerHTML = `
            <div class="wh-rc-emoji">🏆</div>
            <div class="wh-rc-title">أنجزتِ جولة "${theme.name}"!</div>
            <div class="wh-rc-bonus">⏱️ مكافأة الوقت: +${bonus} نقطة</div>
            <div class="wh-rc-score">⭐ ${state.score} نقطة في هذه الجولة</div>
            <div class="wh-rc-total">المجموع: ⭐ ${state.totalScore}</div>
            ${isLastRound
                ? `<button class="wh-rc-btn final" onclick="WordHunt._finalResult()">🎊 النتيجة النهائية</button>`
                : `<button class="wh-rc-btn next" onclick="WordHunt._nextRound()" style="background:${theme.color};">
                    الجولة التالية: ${LevelsData.wordHuntThemes[state.themeIndex+1].icon} ${LevelsData.wordHuntThemes[state.themeIndex+1].name} →
                   </button>`
            }
        `;

        Utils.triggerConfetti();
        app.addReward(2, state.score);
        c.appendChild(div);
    }

    function timeUp() {
        state.totalScore += state.score;
        const theme = LevelsData.wordHuntThemes[state.themeIndex];
        const c = state.container;
        c.innerHTML = '';

        const div = document.createElement('div');
        div.className = 'wh-round-complete';
        div.style.background = theme.bg;
        div.innerHTML = `
            <div class="wh-rc-emoji">⏰</div>
            <div class="wh-rc-title">انتهى الوقت!</div>
            <div class="wh-rc-score">وجدتِ ${state.found.length} من ${state.roundTargets.length} كلمات</div>
            <div class="wh-rc-total">⭐ ${state.score} نقطة</div>
            <div style="display:flex;gap:10px;justify-content:center;margin-top:16px;">
                <button class="wh-rc-btn next" onclick="WordHunt._startRound()" style="background:${theme.color};">🔄 أعيدي المحاولة</button>
                <button class="wh-rc-btn" onclick="app.goHome()">🏠 العودة</button>
            </div>
        `;
        if (state.score > 0) app.addReward(1, state.score);
        c.appendChild(div);
    }

    function _nextRound() {
        state.themeIndex++;
        showThemeLobby();
    }

    function _finalResult() {
        const c = state.container;
        c.innerHTML = '';
        Utils.triggerConfetti();

        const starsEarned = state.totalScore >= 300 ? 3 : state.totalScore >= 150 ? 2 : 1;
        app.addReward(starsEarned, state.totalScore);

        const div = document.createElement('div');
        div.className = 'wh-final-result';
        div.innerHTML = `
            <div class="wh-fr-emoji">🌟</div>
            <div class="wh-fr-title">أنجزتِ جميع الجولات!</div>
            <div class="wh-fr-sub">تهانيّ يا ميرنا! أنتِ صائدة الكلمات الحقيقية!</div>
            <div class="wh-fr-score">⭐ ${state.totalScore} نقطة إجمالية</div>
            <div class="wh-fr-stars">${'🌟'.repeat(starsEarned)}</div>
            <div class="wh-fr-themes">
                ${LevelsData.wordHuntThemes.map(t => `<span class="wh-fr-theme-badge">${t.icon} ${t.name}</span>`).join('')}
            </div>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:20px;">
                <button class="wh-rc-btn next" onclick="WordHunt._restart()">🔄 العب مرة أخرى</button>
                <button class="wh-rc-btn" onclick="app.goHome()">🏠 العودة للرئيسية</button>
            </div>
        `;
        c.appendChild(div);
    }

    function _restart() {
        state.themeIndex = 0;
        state.totalScore = 0;
        state.score = 0;
        showThemeLobby();
    }

    // ──────────────────────────────────────────────────────────
    // PUBLIC API
    // ──────────────────────────────────────────────────────────
    function init(container) {
        cleanup();
        state.container = container;
        state.themeIndex = 0;
        state.totalScore = 0;
        state.score = 0;
        state.found = [];
        state.totalFoundCount = 0;
        state.previewWords = [];
        state.isDragging = false;
        state.dragPath = [];
        state.hintsLeft = 3;
        showThemeLobby();
    }

    function cleanup() {
        clearInterval(state.timerInterval);
        state.timerInterval = null;
        clearTimeout(state.roundCompleteTimer);
        state.roundCompleteTimer = null;
        state.isRunning = false;
        state.isDragging = false;
        detachDocDragListeners();
    }

    function hasFoundAnyWord() {
        return state.totalFoundCount > 0;
    }

    return { init, cleanup, _startRound, _useHint, _nextRound, _finalResult, _restart, hasFoundAnyWord, _buildGrid: buildGrid };
})();
