// ==========================================================================
// استوديو بازل العجائب 🧩✨ (Mirna's Wonders Puzzle Studio)
// Interactive Jigsaw Puzzle Engine with Real Photographs
// Features: 20 to 120 Pieces Selector • 3 Helps Max • Canvas Bezier Tabs
// Touch & Tablet (Samsung Galaxy Tab A9+) Responsive • Audio TTS & SFX
// ==========================================================================

const PuzzleStudio = (() => {
    'use strict';

    const STORAGE_KEY = 'mirna_puzzle_studio_v1';
    const DEFAULT_OPENAI_KEY = '';

    // ── 1. GALLERY OF REAL PHOTOGRAPHS ────────────────────────────────────
    const PUZZLE_GALLERY = [
        {
            id: 'aleppo_citadel',
            title: 'قلعة حلب الشامخة',
            category: 'معالم وتراث الشام 🇸🇾',
            badge: 'تاريخ عريق 🏰',
            imageSrc: 'images/puzzle/aleppo_citadel.jpg',
            description: 'قلعة حلب الأثرية العظيمة، إحدى أقدم وأكبر القلاع في العالم شامخة فوق تلها التاريخي.',
            audioFact: 'أحسنتِ يا ميرنا! لقد ركبتِ قلعة حلب الشامخة، وهي من أقدم وأروع القلاع التاريخية في العالم وتعتبر درة التراث السوري.'
        },
        {
            id: 'umayyad_sunset',
            title: 'الجامع الأموي بدمشق',
            category: 'معالم وتراث الشام 🇸🇾',
            badge: 'فن وزخارف 🕌',
            imageSrc: 'images/puzzle/umayyad_sunset.jpg',
            description: 'الجامع الأموي الكبير في قلب دمشق القديمة بزخارفه الفسيفسائية الذهبية وأعمدته الرائعة.',
            audioFact: 'ممتازة يا بطلة! هذا هو الجامع الأموي الكبير بدمشق، يشتهر بفسيفسائه الذهبية الخلابة ومآذنه الجميلة التي تروي تاريخ الشام.'
        },
        {
            id: 'arabian_horse',
            title: 'المهر العربي الأصيل',
            category: 'روائع الطبيعة والحيوانات 🐎',
            badge: 'أصالة وسرعة ⭐',
            imageSrc: 'images/puzzle/arabian_horse.jpg',
            description: 'مهر عربي ذهبي رشيق ينطلق بحرية ونشاط في المروج الخضراء تحت أشعة شمس الصباح.',
            audioFact: 'رائعة يا ميرنا! الحصان العربي الأصيل معروف بجماله الخارق وسرعته ووفائه، وهو رمز الأصالة والشجاعة.'
        },
        {
            id: 'dolphin_ocean',
            title: 'دلفين المحيط الفيروزي',
            category: 'روائع الطبيعة والحيوانات 🐬',
            badge: 'عالم البحار 🌊',
            imageSrc: 'images/puzzle/dolphin_ocean.jpg',
            description: 'دلفين بحري ذكي يقفز برشاقة فوق مياه المحيط الصافية محاطاً برذاذ الأمواج المنعشة.',
            audioFact: 'عمل مذهل يا ميرنا! الدلفين من أذكى وألطف الكائنات البحرية، وهو كائن اجتماعي يحب اللعب والتواصل بنغمات خاصة.'
        },
        {
            id: 'space_earth',
            title: 'كوكب الأرض من الفضاء',
            category: 'أسرار الفضاء والكون 🌌',
            badge: 'الكون الفسيح 🌍',
            imageSrc: 'images/puzzle/space_earth.jpg',
            description: 'كوكبنا الأزرق الجميل يتلألأ كجوهرة مشعة في ظلمة الفضاء الخارجي مع الغلاف الجوي الساحر.',
            audioFact: 'إنجاز عبقري يا ميرنا! كوكب الأرض هو بيتنا المشترك في هذا الكون الواسع، وتظهر فيه المحيطات والقارات كلوحة فنية فريدة.'
        }
    ];

    // ── 2. PRESET GRID CONFIGURATIONS (20 to 120 Pieces) ───────────────────
    const DIFFICULTY_PRESETS = [
        { pieces: 20, cols: 5, rows: 4, label: '20 قطعة', name: 'بداية ممتعة 🌱' },
        { pieces: 35, cols: 7, rows: 5, label: '35 قطعة', name: 'استكشاف 🌿' },
        { pieces: 54, cols: 9, rows: 6, label: '54 قطعة', name: 'تحدي وتركيز ⭐' },
        { pieces: 70, cols: 10, rows: 7, label: '70 قطعة', name: 'ذكاء متقدم 💎' },
        { pieces: 96, cols: 12, rows: 8, label: '96 قطعة', name: 'مهارة عالية 🔥' },
        { pieces: 120, cols: 12, rows: 10, label: '120 قطعة', name: 'أسطورة البازل 👑' }
    ];

    // ── 3. STATE ──────────────────────────────────────────────────────────
    let state = {
        activeView: 'gallery', // 'gallery' | 'studio'
        selectedPuzzle: PUZZLE_GALLERY[0],
        selectedPreset: DIFFICULTY_PRESETS[0], // default 20 pieces
        customPieceCount: 20,

        // In-game state
        pieces: [],
        boardWidth: 640,
        boardHeight: 480,
        pieceWidth: 0,
        pieceHeight: 0,
        selectedPiece: null,
        hoverSnapSlot: null,
        trayFilter: 'all', // 'all', 'edge', 'inner'
        maxHelps: 5,
        helpsRemaining: 5,
        ghostEnabled: false,
        edgeFilterActive: false,
        timerSeconds: 0,
        timerInterval: null,
        isCompleted: false,
        placedCount: 0,

        // High score progress
        records: {} // puzzleId -> { completed: bool, bestTime: sec, stars: num }
    };

    let containerElement = null;
    let boardCanvas = null;
    let boardCtx = null;
    let loadedImage = null;
    let audioContext = null;

    // ── 4. AUDIO & SOUND EFFECTS ──────────────────────────────────────────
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

        if (type === 'snap') {
            // Crisp magnetic snap click
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
            gain.gain.setValueAtTime(0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
            osc.connect(gain);
            gain.connect(audioContext.destination);
            osc.start(now);
            osc.stop(now + 0.12);
        } else if (type === 'click') {
            // Soft tactile selection pop
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(620, now);
            osc.frequency.exponentialRampToValueAtTime(860, now + 0.04);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
            osc.connect(gain);
            gain.connect(audioContext.destination);
            osc.start(now);
            osc.stop(now + 0.06);
        } else if (type === 'magic') {
            // Star chime arpeggio
            [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
                const osc = audioContext.createOscillator();
                const gain = audioContext.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now + i * 0.06);
                gain.gain.setValueAtTime(0.25, now + i * 0.06);
                gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.25);
                osc.connect(gain);
                gain.connect(audioContext.destination);
                osc.start(now + i * 0.06);
                osc.stop(now + i * 0.06 + 0.25);
            });
        } else if (type === 'victory') {
            // Triumphant Fanfare
            [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
                const osc = audioContext.createOscillator();
                const gain = audioContext.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now + i * 0.1);
                gain.gain.setValueAtTime(0.35, now + i * 0.1);
                gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.4);
                osc.connect(gain);
                gain.connect(audioContext.destination);
                osc.start(now + i * 0.1);
                osc.stop(now + i * 0.1 + 0.4);
            });
        }
    }

    let activePraiseAudio = null;
    let activePraiseBlobUrl = null;
    let praiseGeneration = 0;

    function stopPraiseAudio() {
        praiseGeneration++;
        if (activePraiseAudio) {
            try { activePraiseAudio.pause(); } catch (e) {}
            activePraiseAudio = null;
        }
        if (activePraiseBlobUrl) {
            try { URL.revokeObjectURL(activePraiseBlobUrl); } catch (e) {}
            activePraiseBlobUrl = null;
        }
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            try { window.speechSynthesis.cancel(); } catch (e) {}
        }
    }

    async function speakPraise(text) {
        stopPraiseAudio();
        if (typeof AudioCoordinator !== 'undefined' && AudioCoordinator.isMuted()) return;
        const myGen = praiseGeneration;
        let apiKey = DEFAULT_OPENAI_KEY;
        let voice = 'marin';
        try {
            apiKey = (localStorage.getItem('mirna_openai_api_key') || DEFAULT_OPENAI_KEY || '').trim();
            voice = localStorage.getItem('mirna_openai_voice') || 'marin';
        } catch (e) {}

        if (apiKey) {
            try {
                const res = await fetch('https://api.openai.com/v1/audio/speech', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${apiKey}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        model: 'gpt-4o-mini-tts',
                        voice: voice,
                        input: text,
                        speed: 0.95
                    })
                });
                if (myGen !== praiseGeneration) return;
                if (res.ok) {
                    const blob = await res.blob();
                    if (myGen !== praiseGeneration) return;
                    const url = URL.createObjectURL(blob);
                    activePraiseBlobUrl = url;
                    const audio = new Audio(url);
                    activePraiseAudio = audio;
                    const revoke = () => {
                        if (activePraiseBlobUrl === url) {
                            try { URL.revokeObjectURL(url); } catch (e) {}
                            activePraiseBlobUrl = null;
                        }
                        if (activePraiseAudio === audio) activePraiseAudio = null;
                    };
                    audio.onended = revoke;
                    audio.onerror = revoke;
                    const p = audio.play();
                    if (p && typeof p.catch === 'function') p.catch(revoke);
                    return;
                }
            } catch (e) {
                console.warn('OpenAI TTS failed, falling back to Web Speech', e);
            }
        }

        if (myGen !== praiseGeneration) return;
        if (typeof Utils !== 'undefined' && Utils.speakArabic) {
            Utils.speakArabic(text, { rate: 0.9 });
        } else if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utt = new SpeechSynthesisUtterance(text);
            utt.lang = 'ar-SA';
            utt.rate = 0.9;
            window.speechSynthesis.speak(utt);
        }
    }

    // ── 5. PERSISTENCE ────────────────────────────────────────────────────
    function loadRecords() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) state.records = JSON.parse(raw);
        } catch (e) {
            state.records = {};
        }
    }

    function saveRecords() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state.records));
        } catch (e) {}
    }

    // ── 6. JIGSAW PIECE GEOMETRY & BEZIER CONNECTOR PATHS ─────────────────
    // Generates edge connector paths with classic jigsaw tabs and blanks
    function createPiecePath(piece, x, y, w, h) {
        const path = new Path2D();
        path.moveTo(x, y);

        // TOP EDGE (from (x, y) to (x+w, y))
        drawConnector(path, x, y, x + w, y, piece.top);

        // RIGHT EDGE (from (x+w, y) to (x+w, y+h))
        drawConnector(path, x + w, y, x + w, y + h, piece.right);

        // BOTTOM EDGE (from (x+w, y+h) to (x, y+h))
        drawConnector(path, x + w, y + h, x, y + h, piece.bottom);

        // LEFT EDGE (from (x, y+h) to (x, y))
        drawConnector(path, x, y + h, x, y, piece.left);

        path.closePath();
        return path;
    }

    // Draws a single edge: straight if 0 (border), or classic jigsaw tab/blank
    function drawConnector(path, x0, y0, x1, y1, tab) {
        if (tab === 0) {
            path.lineTo(x1, y1);
            return;
        }

        const dx = x1 - x0;
        const dy = y1 - y0;
        const len = Math.hypot(dx, dy);

        // Normalized direction vector (u) and normal vector (v)
        const ux = dx / len;
        const uy = dy / len;
        // Normal vector pointing outward (+1) or inward (-1)
        const sign = tab; // +1 or -1
        const nx = -uy * sign;
        const ny = ux * sign;

        // Bezier tab parameters relative to segment length
        const p1x = x0 + ux * len * 0.38;
        const p1y = y0 + uy * len * 0.38;

        const p2x = x0 + ux * len * 0.36 + nx * len * 0.05;
        const p2y = y0 + uy * len * 0.36 + ny * len * 0.05;

        const p3x = x0 + ux * len * 0.32 + nx * len * 0.18;
        const p3y = y0 + uy * len * 0.32 + ny * len * 0.18;

        const p4x = x0 + ux * len * 0.40 + nx * len * 0.22;
        const p4y = y0 + uy * len * 0.40 + ny * len * 0.22;

        const p5x = x0 + ux * len * 0.50 + nx * len * 0.24;
        const p5y = y0 + uy * len * 0.50 + ny * len * 0.24;

        const p6x = x0 + ux * len * 0.60 + nx * len * 0.22;
        const p6y = y0 + uy * len * 0.60 + ny * len * 0.22;

        const p7x = x0 + ux * len * 0.68 + nx * len * 0.18;
        const p7y = y0 + uy * len * 0.68 + ny * len * 0.18;

        const p8x = x0 + ux * len * 0.64 + nx * len * 0.05;
        const p8y = y0 + uy * len * 0.64 + ny * len * 0.05;

        const p9x = x0 + ux * len * 0.62;
        const p9y = y0 + uy * len * 0.62;

        path.lineTo(p1x, p1y);
        path.bezierCurveTo(p2x, p2y, p3x, p3y, p4x, p4y);
        path.bezierCurveTo(p5x, p5y, p6x, p6y, p7x, p7y);
        path.bezierCurveTo(p8x, p8y, p9x, p9y, x1, y1);
    }

    // ── 7. PIECE SLICING & INITIALIZATION ──────────────────────────────────
    function buildPuzzlePieces(cols, rows) {
        const pieces = [];

        // Pre-generate horizontal edges: [row][col]
        // (rows + 1) horizontal lines, each with cols segments
        const hConnectors = Array.from({ length: rows + 1 }, (_, r) =>
            Array.from({ length: cols }, () => {
                if (r === 0 || r === rows) return 0; // outer straight borders
                return Math.random() < 0.5 ? 1 : -1;
            })
        );

        // Pre-generate vertical edges: [row][col]
        // rows vertical lines, each with (cols + 1) segments
        const vConnectors = Array.from({ length: rows }, () =>
            Array.from({ length: cols + 1 }, (_, c) => {
                if (c === 0 || c === cols) return 0; // outer straight borders
                return Math.random() < 0.5 ? 1 : -1;
            })
        );

        let id = 0;
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                // Determine connectors for this piece
                const top = -hConnectors[r][c]; // matches neighbor's bottom
                const bottom = hConnectors[r + 1][c];
                const left = -vConnectors[r][c]; // matches neighbor's right
                const right = vConnectors[r][c + 1];

                const isEdge = (r === 0 || r === rows - 1 || c === 0 || c === cols - 1);

                pieces.push({
                    id: id++,
                    col: c,
                    row: r,
                    top,
                    right,
                    bottom,
                    left,
                    isEdge,
                    isPlaced: false,
                    // Screen positions
                    x: 0,
                    y: 0,
                    targetX: 0,
                    targetY: 0,
                    // Offscreen pre-rendered canvas for ultra performance
                    offscreenCanvas: null,
                    offscreenPath: null
                });
            }
        }

        return pieces;
    }

    // Pre-render piece texture with image slice and drop-shadow
    function prerenderPiece(piece, img, pW, pH, bW, bH) {
        const margin = Math.max(20, Math.round(pW * 0.35));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(pW + margin * 2);
        canvas.height = Math.round(pH + margin * 2);
        const ctx = canvas.getContext('2d');

        const path = createPiecePath(piece, margin, margin, pW, pH);

        ctx.save();
        ctx.clip(path);

        // Mathematically exact slice: translate origin so (margin, margin) aligns with piece's board position
        ctx.translate(margin - piece.col * pW, margin - piece.row * pH);
        ctx.drawImage(img, 0, 0, bW, bH);
        ctx.restore();

        // 3D tactile piece bevel stroke
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke(path);

        ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.stroke(path);
        ctx.restore();

        piece.offscreenCanvas = canvas;
        piece.margin = margin;
    }

    // ── 8. RENDER VIEWS: GALLERY LOBBY & GAME STUDIO ──────────────────────
    function render() {
        if (!containerElement) return;

        if (state.activeView === 'gallery') {
            renderGalleryView();
        } else {
            renderStudioView();
        }
    }

    function renderGalleryView() {
        stopTimer();
        containerElement.innerHTML = `
            <div class="ps-shell">
                <!-- Top Nav Bar -->
                <div class="ps-nav-bar">
                    <button class="ps-home-btn" onclick="app.exitPuzzleStudio()">
                        <span>← العودة للصفحة الرئيسية</span>
                    </button>
                    <div class="ps-brand">
                        <span class="ps-brand-icon">🧩✨</span>
                        <h1 class="ps-brand-title">استوديو بازل العجائب لميرنا</h1>
                    </div>
                    <div class="ps-stats-badge">
                        <span>🏆 لوحات مكتملة: ${Object.keys(state.records).length} / ${PUZZLE_GALLERY.length}</span>
                    </div>
                </div>

                <!-- Hero Banner -->
                <div class="ps-hero-banner">
                    <div class="ps-hero-content">
                        <h2>اكتشفي روائع العالم وركّبي أجمل اللوحات الحقيقية! 🌟</h2>
                        <p>حددي درجة الصعوبة المفضلة لديكِ من <strong>20 قطعة</strong> حتى <strong>120 قطعة</strong>، واستعيني بالمساعدات الذكية لتتويج اللوحة بنجوم ذهبية ومعلومات رائعة!</p>
                    </div>
                </div>

                <!-- Difficulty Selector Dock -->
                <div class="ps-difficulty-dock">
                    <div class="ps-diff-header">
                        <span class="ps-diff-label">🎯 اختاري عدد قطع التحدي:</span>
                        <span class="ps-diff-current-badge" id="ps-diff-badge">${state.selectedPreset.pieces} قطعة (${state.selectedPreset.name})</span>
                    </div>
                    <div class="ps-diff-pills">
                        ${DIFFICULTY_PRESETS.map(p => `
                            <button class="ps-diff-pill ${p.pieces === state.selectedPreset.pieces ? 'active' : ''}"
                                    onclick="PuzzleStudio.selectDifficulty(${p.pieces})">
                                <span class="ps-pill-num">${p.pieces}</span>
                                <span class="ps-pill-name">${p.name}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>

                <!-- Gallery Grid -->
                <div class="ps-gallery-section">
                    <h3 class="ps-section-title">🖼️ معارض الصور الحقيقية فائقة الجودة</h3>
                    <div class="ps-cards-grid">
                        ${PUZZLE_GALLERY.map(item => {
                            const rec = state.records[item.id];
                            const isDone = rec && rec.completed;
                            return `
                                <div class="ps-card" onclick="PuzzleStudio.startPuzzle('${item.id}')">
                                    <div class="ps-card-img-wrap">
                                        <img src="${item.imageSrc}" alt="${item.title}" class="ps-card-img" />
                                        <span class="ps-card-badge">${item.badge}</span>
                                        ${isDone ? '<span class="ps-card-done-stamp">⭐ مكتمل</span>' : ''}
                                    </div>
                                    <div class="ps-card-body">
                                        <span class="ps-card-cat">${item.category}</span>
                                        <h4 class="ps-card-title">${item.title}</h4>
                                        <p class="ps-card-desc">${item.description}</p>
                                        <div class="ps-card-footer">
                                            <span class="ps-card-pcs">🧩 ${state.selectedPreset.pieces} قطعة</span>
                                            <button class="ps-card-play-btn">
                                                <span>ابدئي الآن 🚀</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    function renderStudioView() {
        const puzzle = state.selectedPuzzle;
        const preset = state.selectedPreset;

        containerElement.innerHTML = `
            <div class="ps-shell ps-studio-shell">
                <!-- Studio Top Bar -->
                <div class="ps-studio-nav">
                    <button class="ps-home-btn" onclick="PuzzleStudio.returnToGallery()">
                        <span>← معرض البازل</span>
                    </button>
                    <div class="ps-puzzle-title-bar">
                        <span class="ps-title-icon">🧩</span>
                        <h3>${puzzle.title}</h3>
                        <span class="ps-count-badge">${preset.pieces} قطعة</span>
                    </div>
                    <div class="ps-timer-box">
                        <span class="ps-timer-icon">⏱️</span>
                        <span id="ps-timer-text">00:00</span>
                    </div>
                </div>

                <!-- Helps & Actions Dock (25% of Total Pieces) -->
                <div class="ps-helps-dock">
                    <div class="ps-helps-counter">
                        <div class="ps-helps-title-row">
                            <span class="ps-helps-icon">🪄</span>
                            <span class="ps-helps-label">المساعدات الذكية:</span>
                            <span class="ps-helps-badge-pill" id="ps-helps-digits">${state.helpsRemaining} من ${state.maxHelps}</span>
                        </div>
                        <div class="ps-helps-meter-track" title="رصيد المساعدات المتبقية (25% من إجمالي قطع التحدي)">
                            <div class="ps-helps-meter-fill" id="ps-helps-meter-fill" style="width: ${(state.helpsRemaining / state.maxHelps) * 100}%;"></div>
                        </div>
                    </div>

                    <div class="ps-helps-buttons">
                        <!-- Help 1: Ghost Guide -->
                        <button class="ps-help-btn ${state.ghostEnabled ? 'active' : ''} ${state.helpsRemaining <= 0 && !state.ghostEnabled ? 'disabled' : ''}"
                                id="btn-help-ghost"
                                title="إظهار خيال وتفاصيل اللوحة بوضوح كدليل مساعد"
                                onclick="PuzzleStudio.useGhostHelp()">
                            <span class="ps-help-btn-icon">👻</span>
                            <span class="ps-help-btn-text">خيال الصورة</span>
                        </button>

                        <!-- Help 2: Border Finder -->
                        <button class="ps-help-btn ${state.edgeFilterActive ? 'active' : ''} ${state.helpsRemaining <= 0 && !state.edgeFilterActive ? 'disabled' : ''}"
                                id="btn-help-edge"
                                title="إبراز جميع قطع الإطار الخارجي في الدرج بلون ذهبي"
                                onclick="PuzzleStudio.useEdgeHelp()">
                            <span class="ps-help-btn-icon">🔲</span>
                            <span class="ps-help-btn-text">قطع الإطار</span>
                        </button>

                        <!-- Help 3: Magic Snap -->
                        <button class="ps-help-btn ${state.helpsRemaining <= 0 ? 'disabled' : ''}"
                                id="btn-help-magic"
                                title="تركيب قطعة فوراً في مكانها الصحيح بمغناطيس سحري!"
                                onclick="PuzzleStudio.useMagicSnapHelp()">
                            <span class="ps-help-btn-icon">🧲</span>
                            <span class="ps-help-btn-text">تثبيت سحري</span>
                        </button>
                    </div>

                    <!-- Progress status -->
                    <div class="ps-progress-wrap">
                        <div class="ps-progress-text">
                            <span>القطع المركبة:</span>
                            <strong id="ps-placed-counter">0 / ${preset.pieces}</strong>
                        </div>
                        <div class="ps-progress-bar-bg">
                            <div class="ps-progress-bar-fill" id="ps-progress-fill" style="width: 0%;"></div>
                        </div>
                    </div>
                </div>

                <!-- Main Interactive Playground: Board & Piece Tray -->
                <div class="ps-playground-wrap" id="ps-playground-wrap">
                    <!-- Board Frame with Luxury Wood & Brass Corners -->
                    <div class="ps-board-container" id="ps-board-container">
                        <div class="ps-board-corner ps-corner-tl"></div>
                        <div class="ps-board-corner ps-corner-tr"></div>
                        <div class="ps-board-corner ps-corner-bl"></div>
                        <div class="ps-board-corner ps-corner-br"></div>
                        <canvas id="ps-board-canvas" class="ps-board-canvas"></canvas>
                    </div>

                    <!-- Pieces Tray (Spacious, Multi-column with Quick Filters & Touch Comfort) -->
                    <div class="ps-tray-container" id="ps-tray-container">
                        <div class="ps-tray-header">
                            <div class="ps-tray-header-left">
                                <span class="ps-tray-title">درج القطع 🎨</span>
                                <span class="ps-tray-badge" id="ps-tray-count-badge">0 متبقية</span>
                            </div>
                            <button class="ps-tray-shuffle-btn" onclick="PuzzleStudio.shuffleTrayPieces()" title="إعادة خلط وترتيب القطع">
                                <span>🔀 خلط</span>
                            </button>
                        </div>

                        <!-- Filter Tabs for convenient navigation -->
                        <div class="ps-tray-tabs">
                            <button class="ps-tray-tab active" id="ps-tab-all" onclick="PuzzleStudio.setTrayFilter('all')">
                                <span>🌟 الكل</span>
                                <span class="ps-tab-count" id="ps-count-all">0</span>
                            </button>
                            <button class="ps-tray-tab" id="ps-tab-edge" onclick="PuzzleStudio.setTrayFilter('edge')">
                                <span>🔲 الإطار</span>
                                <span class="ps-tab-count" id="ps-count-edge">0</span>
                            </button>
                            <button class="ps-tray-tab" id="ps-tab-inner" onclick="PuzzleStudio.setTrayFilter('inner')">
                                <span>🎨 الداخل</span>
                                <span class="ps-tab-count" id="ps-count-inner">0</span>
                            </button>
                        </div>

                        <!-- Touch-friendly scrollable piece container -->
                        <div class="ps-tray-scroll-wrap" id="ps-tray-scroll-wrap">
                            <div class="ps-tray-grid" id="ps-tray-grid"></div>
                        </div>
                    </div>
                </div>

                <!-- Victory Celebration Modal (Hidden initially) -->
                <div id="ps-victory-overlay" class="ps-victory-overlay hidden">
                    <div class="ps-victory-card">
                        <div class="ps-victory-stars">⭐⭐⭐</div>
                        <h2 class="ps-victory-title">أحسنتِ يا ميرنا العبقرية! 🎉</h2>
                        <p class="ps-victory-subtitle">لقد أتممتِ لوحة «${puzzle.title}» المكونة من ${preset.pieces} قطعة بنجاح باهر!</p>
                        
                        <div class="ps-victory-img-box">
                            <img src="${puzzle.imageSrc}" alt="${puzzle.title}" class="ps-victory-full-img" />
                        </div>

                        <div class="ps-cultural-fact-box">
                            <div class="ps-fact-icon">💡 معلومة ذكية:</div>
                            <div class="ps-fact-text">${puzzle.audioFact}</div>
                        </div>

                        <div class="ps-victory-stats-row">
                            <div class="ps-vstat">⏱️ الوقت: <strong id="ps-victory-time">00:00</strong></div>
                            <div class="ps-vstat">🧩 القطع: <strong>${preset.pieces}</strong></div>
                            <div class="ps-vstat">🪄 المساعدات: <strong id="ps-victory-helps">0 مستخدمة (من ${state.maxHelps})</strong></div>
                        </div>

                        <div class="ps-victory-actions">
                            <button class="ps-btn-next" onclick="PuzzleStudio.playNextPuzzle()">
                                <span>اللوحة التالية 🚀</span>
                            </button>
                            <button class="ps-btn-replay" onclick="PuzzleStudio.startPuzzle('${puzzle.id}')">
                                <span>إعادة اللوحة 🔄</span>
                            </button>
                            <button class="ps-btn-gallery" onclick="PuzzleStudio.returnToGallery()">
                                <span>معرض اللوحات 🖼️</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Initialize Board & Puzzle Engine
        initCanvasEngine();
    }

    // ── 9. CANVAS ENGINE & BOARD HANDLING ──────────────────────────────────
    function initCanvasEngine() {
        boardCanvas = document.getElementById('ps-board-canvas');
        if (!boardCanvas) return;

        boardCtx = boardCanvas.getContext('2d');

        // Load Real Photograph
        const img = new Image();
        img.onload = () => {
            loadedImage = img;
            setupBoardDimensions();
            setupPieces();
            setupCanvasEvents();
            startTimer();
            drawBoard();
        };
        img.onerror = (err) => {
            console.error('Failed to load puzzle image', err);
        };
        img.src = state.selectedPuzzle.imageSrc;
    }

    let resizeTimer = null;
    function handleResize() {
        if (state.activeView !== 'studio' || !loadedImage || !boardCanvas) return;
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            setupBoardDimensions();
            state.pieces.forEach(p => {
                p.targetX = p.col * state.pieceWidth;
                p.targetY = p.row * state.pieceHeight;
                prerenderPiece(p, loadedImage, state.pieceWidth, state.pieceHeight, state.boardWidth, state.boardHeight);
            });
            drawBoard();
            renderTray();
        }, 60);
    }

    function setupBoardDimensions() {
        const container = document.getElementById('ps-board-container');
        if (!container) return;

        const isLandscape = window.innerWidth >= 992;
        const pad = isLandscape ? 24 : 12;

        // Container clientWidth or fallback to viewport width minus shell padding
        let containerW = container.clientWidth;
        if (!containerW || containerW < 100) {
            const shell = document.querySelector('.ps-shell');
            containerW = shell ? (shell.clientWidth - 16) : (window.innerWidth - 24);
        }
        const availW = Math.max(220, containerW - pad);

        // Maintain photo aspect ratio
        const aspect = (loadedImage && loadedImage.naturalHeight > 0)
            ? (loadedImage.naturalWidth / loadedImage.naturalHeight)
            : (16 / 9);

        let w, h;
        if (isLandscape) {
            const availH = Math.max(240, (container.clientHeight || 520) - pad);
            w = availW;
            h = w / aspect;
            if (h > availH && availH > 120) {
                h = availH;
                w = h * aspect;
            }
            if (w > availW) {
                w = availW;
                h = w / aspect;
            }
        } else {
            // Mobile and Tablet Portrait: width fits screen, height proportional to aspect ratio
            const maxH = Math.min(availW * 1.25, Math.round(window.innerHeight * 0.44));
            w = availW;
            h = w / aspect;
            if (h > maxH && maxH > 140) {
                h = maxH;
                w = h * aspect;
            }
            if (w > availW) {
                w = availW;
                h = w / aspect;
            }
        }

        state.boardWidth = Math.round(w);
        state.boardHeight = Math.round(h);

        // Account for Retina / HiDPI Displays (Samsung Tab A9+, iPhone, etc.)
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        boardCanvas.width = state.boardWidth * dpr;
        boardCanvas.height = state.boardHeight * dpr;
        boardCanvas.style.width = `${state.boardWidth}px`;
        boardCanvas.style.height = `${state.boardHeight}px`;

        state.pieceWidth = state.boardWidth / state.selectedPreset.cols;
        state.pieceHeight = state.boardHeight / state.selectedPreset.rows;
    }

    function setupPieces() {
        const cols = state.selectedPreset.cols;
        const rows = state.selectedPreset.rows;

        state.pieces = buildPuzzlePieces(cols, rows);
        state.placedCount = 0;
        state.isCompleted = false;
        state.selectedPiece = null;
        state.hoverSnapSlot = null;

        // Compute target board coordinates for each piece and prerender
        state.pieces.forEach(p => {
            p.targetX = p.col * state.pieceWidth;
            p.targetY = p.row * state.pieceHeight;
            prerenderPiece(p, loadedImage, state.pieceWidth, state.pieceHeight, state.boardWidth, state.boardHeight);
        });

        // Shuffle unplaced pieces initially so they don't appear in solved order
        for (let i = state.pieces.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [state.pieces[i], state.pieces[j]] = [state.pieces[j], state.pieces[i]];
        }

        renderTray();
    }

    // ── 10. DRAWING BOARD ──────────────────────────────────────────────────
    function drawBoard() {
        if (!boardCtx) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        boardCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        boardCtx.clearRect(0, 0, state.boardWidth, state.boardHeight);

        // 1. Warm luxury puzzle board mat (sunlit warm parchment/honey wood)
        const bgGrad = boardCtx.createLinearGradient(0, 0, state.boardWidth, state.boardHeight);
        bgGrad.addColorStop(0, '#fef9c3'); // warm soft honey cream
        bgGrad.addColorStop(0.5, '#fef08a');
        bgGrad.addColorStop(1, '#fde68a');
        boardCtx.fillStyle = bgGrad;
        boardCtx.fillRect(0, 0, state.boardWidth, state.boardHeight);

        // 2. Artistic photo preview watermark (clear, charming, 35% opacity in normal mode!)
        if (loadedImage && loadedImage.complete && (loadedImage.naturalWidth > 0 || loadedImage.width > 0)) {
            boardCtx.save();
            // Normal mode: 35% opacity (clear and charming); Ghost mode: 68% opacity (crystal clear guide)
            boardCtx.globalAlpha = state.ghostEnabled ? 0.68 : 0.35;
            boardCtx.drawImage(loadedImage, 0, 0, state.boardWidth, state.boardHeight);
            boardCtx.restore();
        }

        // 3. Subtle soft vignette border around the board mat for artistic depth
        boardCtx.save();
        const borderGrad = boardCtx.createRadialGradient(
            state.boardWidth / 2, state.boardHeight / 2, Math.min(state.boardWidth, state.boardHeight) * 0.35,
            state.boardWidth / 2, state.boardHeight / 2, Math.max(state.boardWidth, state.boardHeight) * 0.72
        );
        borderGrad.addColorStop(0, 'rgba(120, 53, 15, 0)');
        borderGrad.addColorStop(1, 'rgba(120, 53, 15, 0.22)');
        boardCtx.fillStyle = borderGrad;
        boardCtx.fillRect(0, 0, state.boardWidth, state.boardHeight);
        boardCtx.restore();

        // 4. Authentic jigsaw interlocking tab/blank outlines for unplaced pieces
        drawBoardGrid();

        // 5. Highlight target slot if a piece is selected or hovered near its destination
        const highlightPiece = state.hoverSnapSlot || state.selectedPiece;
        if (highlightPiece && !highlightPiece.isPlaced) {
            const isHover = (highlightPiece === state.hoverSnapSlot);
            const snapPath = createPiecePath(highlightPiece, highlightPiece.targetX, highlightPiece.targetY, state.pieceWidth, state.pieceHeight);
            boardCtx.save();
            boardCtx.strokeStyle = isHover ? '#10b981' : '#f59e0b'; // Emerald green when ready, Warm gold when selected
            boardCtx.lineWidth = 3.5;
            boardCtx.shadowColor = isHover ? '#34d399' : '#fbbf24';
            boardCtx.shadowBlur = 16;
            boardCtx.setLineDash([7, 5]);
            boardCtx.stroke(snapPath);

            // Translucent glowing fill inside slot
            boardCtx.fillStyle = isHover ? 'rgba(16, 185, 129, 0.22)' : 'rgba(245, 158, 11, 0.2)';
            boardCtx.fill(snapPath);
            boardCtx.restore();
        }

        // 6. Draw all placed pieces (crisp, 100% full vibrant color)
        state.pieces.forEach(p => {
            if (p.isPlaced) {
                drawPlacedPiece(p);
            }
        });
    }

    function drawBoardGrid() {
        boardCtx.save();
        state.pieces.forEach(p => {
            if (!p.isPlaced) {
                const path = createPiecePath(p, p.targetX, p.targetY, state.pieceWidth, state.pieceHeight);

                // Elegant warm cedar jigsaw groove
                boardCtx.strokeStyle = 'rgba(146, 64, 14, 0.65)';
                boardCtx.lineWidth = 1.4;
                boardCtx.setLineDash([5, 4]);
                boardCtx.stroke(path);

                // Subtle light highlight for 3D engraved look
                boardCtx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
                boardCtx.lineWidth = 0.8;
                boardCtx.setLineDash([]);
                boardCtx.stroke(path);
            }
        });
        boardCtx.restore();
    }

    function drawPlacedPiece(p) {
        if (!p.offscreenCanvas) return;
        boardCtx.save();
        boardCtx.drawImage(
            p.offscreenCanvas,
            p.targetX - p.margin,
            p.targetY - p.margin
        );
        boardCtx.restore();
    }

    // ── 11. PIECE TRAY ENGINE & INTERACTION ────────────────────────────────
    function renderTray() {
        const grid = document.getElementById('ps-tray-grid');
        if (!grid) return;

        const unplaced = state.pieces.filter(p => !p.isPlaced);

        // Update counts
        const countAllEl = document.getElementById('ps-count-all');
        const countEdgeEl = document.getElementById('ps-count-edge');
        const countInnerEl = document.getElementById('ps-count-inner');
        const badgeEl = document.getElementById('ps-tray-count-badge');

        const edgeCount = unplaced.filter(p => p.isEdge).length;
        const innerCount = unplaced.filter(p => !p.isEdge).length;

        if (countAllEl) countAllEl.textContent = unplaced.length;
        if (countEdgeEl) countEdgeEl.textContent = edgeCount;
        if (countInnerEl) countInnerEl.textContent = innerCount;
        if (badgeEl) badgeEl.textContent = `${unplaced.length} متبقية`;

        // Filter pieces list
        let displayPieces = unplaced;
        if (state.trayFilter === 'edge' || state.edgeFilterActive) {
            displayPieces = unplaced.filter(p => p.isEdge);
        } else if (state.trayFilter === 'inner') {
            displayPieces = unplaced.filter(p => !p.isEdge);
        }

        grid.innerHTML = '';
        if (displayPieces.length === 0) {
            grid.innerHTML = `<div class="ps-tray-empty">✨ رائع! تم تركيب جميع قطع هذا القسم! ✨</div>`;
            return;
        }

        displayPieces.forEach(p => {
            const card = document.createElement('div');
            card.className = `ps-tray-piece-card ${p.isEdge ? 'is-edge' : ''} ${state.selectedPiece === p ? 'selected' : ''}`;
            card.setAttribute('data-piece-id', p.id);
            card.setAttribute('role', 'button');
            card.setAttribute('tabindex', '0');
            card.setAttribute('title', p.isEdge ? 'قطعة إطار خارجي' : 'قطعة داخلية');

            // Canvas preview inside card
            const c = document.createElement('canvas');
            c.width = p.offscreenCanvas.width;
            c.height = p.offscreenCanvas.height;
            c.className = 'ps-card-canvas';
            const ctx = c.getContext('2d');
            ctx.drawImage(p.offscreenCanvas, 0, 0);
            card.appendChild(c);

            if (p.isEdge) {
                const tag = document.createElement('span');
                tag.className = 'ps-card-edge-tag';
                tag.textContent = 'إطار';
                card.appendChild(tag);
            }

            attachCardInteraction(card, p);
            grid.appendChild(card);
        });
    }

    function setTrayFilter(filter) {
        state.trayFilter = filter;
        document.querySelectorAll('.ps-tray-tab').forEach(tab => {
            tab.classList.toggle('active', tab.id === `ps-tab-${filter}`);
        });
        if (filter === 'all' && state.edgeFilterActive) {
            state.edgeFilterActive = false;
            updateHelpsUi();
        }
        renderTray();
    }

    function updateCardSelectionUi() {
        const grid = document.getElementById('ps-tray-grid');
        if (!grid) return;
        grid.querySelectorAll('.ps-tray-piece-card').forEach(card => {
            const pid = parseInt(card.getAttribute('data-piece-id'), 10);
            const isSel = state.selectedPiece && state.selectedPiece.id === pid;
            card.classList.toggle('selected', !!isSel);
        });
    }

    function attachCardInteraction(card, piece) {
        let startX = 0;
        let startY = 0;
        let isDragging = false;
        let dragClone = null;
        let pointerId = null;

        function onPointerDown(e) {
            if (state.isCompleted || piece.isPlaced) return;
            startX = e.clientX;
            startY = e.clientY;
            isDragging = false;
            pointerId = e.pointerId;

            window.addEventListener('pointermove', onPointerMove, { passive: false });
            window.addEventListener('pointerup', onPointerUp);
            window.addEventListener('pointercancel', onPointerCancel);
        }

        function onPointerMove(e) {
            if (e.pointerId !== pointerId) return;

            const dist = Math.hypot(e.clientX - startX, e.clientY - startY);

            if (!isDragging && dist > 6) {
                isDragging = true;
                if (state.selectedPiece) {
                    state.selectedPiece = null;
                    updateCardSelectionUi();
                }

                // Create global floating clone attached to document.body
                dragClone = document.createElement('div');
                dragClone.id = 'ps-drag-clone';
                dragClone.className = 'ps-drag-clone';

                const boardRect = boardCanvas ? boardCanvas.getBoundingClientRect() : { width: state.boardWidth };
                const scaleX = boardRect.width / state.boardWidth;
                const cloneW = piece.offscreenCanvas.width * scaleX;
                const cloneH = piece.offscreenCanvas.height * scaleX;

                const c = document.createElement('canvas');
                c.width = piece.offscreenCanvas.width;
                c.height = piece.offscreenCanvas.height;
                c.style.width = `${cloneW}px`;
                c.style.height = `${cloneH}px`;
                c.getContext('2d').drawImage(piece.offscreenCanvas, 0, 0);

                dragClone.appendChild(c);
                dragClone.style.left = `${e.clientX}px`;
                dragClone.style.top = `${e.clientY}px`;
                document.body.appendChild(dragClone);

                card.classList.add('is-dragging');
            }

            if (isDragging && dragClone) {
                if (e.cancelable) e.preventDefault();

                dragClone.style.left = `${e.clientX}px`;
                dragClone.style.top = `${e.clientY}px`;

                // Check board hover
                const boardRect = boardCanvas.getBoundingClientRect();
                const inBoard = (e.clientX >= boardRect.left && e.clientX <= boardRect.right &&
                                e.clientY >= boardRect.top && e.clientY <= boardRect.bottom);

                if (inBoard) {
                    const relX = (e.clientX - boardRect.left) * (state.boardWidth / boardRect.width);
                    const relY = (e.clientY - boardRect.top) * (state.boardHeight / boardRect.height);
                    const pieceCenterX = piece.targetX + state.pieceWidth / 2;
                    const pieceCenterY = piece.targetY + state.pieceHeight / 2;

                    const d = Math.hypot(relX - pieceCenterX, relY - pieceCenterY);
                    const snapDistance = Math.max(52, state.pieceWidth * 0.7);

                    if (d < snapDistance) {
                        state.hoverSnapSlot = piece;
                        dragClone.classList.add('can-snap');
                    } else {
                        state.hoverSnapSlot = null;
                        dragClone.classList.remove('can-snap');
                    }
                } else {
                    state.hoverSnapSlot = null;
                    dragClone.classList.remove('can-snap');
                }

                drawBoard();
            }
        }

        function onPointerUp(e) {
            if (e.pointerId !== pointerId) return;
            cleanupListeners();

            if (isDragging) {
                isDragging = false;
                card.classList.remove('is-dragging');

                const boardRect = boardCanvas.getBoundingClientRect();
                const inBoard = (e.clientX >= boardRect.left && e.clientX <= boardRect.right &&
                                e.clientY >= boardRect.top && e.clientY <= boardRect.bottom);

                let didSnap = false;
                if (inBoard) {
                    const relX = (e.clientX - boardRect.left) * (state.boardWidth / boardRect.width);
                    const relY = (e.clientY - boardRect.top) * (state.boardHeight / boardRect.height);
                    const pieceCenterX = piece.targetX + state.pieceWidth / 2;
                    const pieceCenterY = piece.targetY + state.pieceHeight / 2;

                    const d = Math.hypot(relX - pieceCenterX, relY - pieceCenterY);
                    const snapDistance = Math.max(52, state.pieceWidth * 0.7);

                    if (d <= snapDistance) {
                        didSnap = true;
                        snapPieceToBoard(piece);
                    }
                }

                if (!didSnap && dragClone) {
                    dragClone.classList.add('snap-back');
                    setTimeout(() => {
                        if (dragClone && dragClone.parentNode) {
                            dragClone.parentNode.removeChild(dragClone);
                        }
                        dragClone = null;
                    }, 200);
                } else if (dragClone) {
                    if (dragClone.parentNode) dragClone.parentNode.removeChild(dragClone);
                    dragClone = null;
                }

                state.hoverSnapSlot = null;
                drawBoard();
            } else {
                // Tap to select!
                handlePieceCardTap(piece);
            }
        }

        function onPointerCancel(e) {
            if (e.pointerId !== pointerId) return;
            cleanupListeners();
            if (dragClone && dragClone.parentNode) {
                dragClone.parentNode.removeChild(dragClone);
            }
            dragClone = null;
            isDragging = false;
            card.classList.remove('is-dragging');
            state.hoverSnapSlot = null;
            drawBoard();
        }

        function cleanupListeners() {
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', onPointerUp);
            window.removeEventListener('pointercancel', onPointerCancel);
        }

        card.addEventListener('pointerdown', onPointerDown);
    }

    function handlePieceCardTap(piece) {
        if (piece.isPlaced) return;

        if (state.selectedPiece === piece) {
            state.selectedPiece = null;
        } else {
            state.selectedPiece = piece;
            playSound('click');
        }

        updateCardSelectionUi();
        drawBoard();
    }

    function setupCanvasEvents() {
        if (!boardCanvas) return;

        // Board click: if a piece is selected, tap near slot to place!
        boardCanvas.addEventListener('pointerdown', (e) => {
            if (state.isCompleted || !state.selectedPiece) return;

            const piece = state.selectedPiece;
            const boardRect = boardCanvas.getBoundingClientRect();
            const relX = (e.clientX - boardRect.left) * (state.boardWidth / boardRect.width);
            const relY = (e.clientY - boardRect.top) * (state.boardHeight / boardRect.height);

            const pieceCenterX = piece.targetX + state.pieceWidth / 2;
            const pieceCenterY = piece.targetY + state.pieceHeight / 2;

            const dist = Math.hypot(relX - pieceCenterX, relY - pieceCenterY);
            const tapThreshold = Math.max(65, state.pieceWidth * 1.1);

            if (dist <= tapThreshold) {
                snapPieceToBoard(piece);
            } else {
                // Deselect if tapped elsewhere
                state.selectedPiece = null;
                updateCardSelectionUi();
                drawBoard();
            }
        });
    }

    function snapPieceToBoard(piece) {
        if (piece.isPlaced) return;

        piece.isPlaced = true;
        piece.onBoard = true;
        piece.x = piece.targetX;
        piece.y = piece.targetY;
        state.placedCount++;

        if (state.selectedPiece === piece) {
            state.selectedPiece = null;
        }
        state.hoverSnapSlot = null;

        playSound('snap');
        updateProgressHud();

        // Calculate visual snap center relative to board container for sparkles
        const boardRect = boardCanvas.getBoundingClientRect();
        const containerRect = document.getElementById('ps-board-container').getBoundingClientRect();
        const scale = boardRect.width / state.boardWidth;
        const sparkX = (boardRect.left - containerRect.left) + (piece.targetX + state.pieceWidth / 2) * scale;
        const sparkY = (boardRect.top - containerRect.top) + (piece.targetY + state.pieceHeight / 2) * scale;
        triggerSnapParticles(sparkX, sparkY);

        drawBoard();
        renderTray();

        if (state.placedCount === state.pieces.length) {
            handleVictory();
        }
    }

    function triggerSnapParticles(x, y) {
        const boardContainer = document.getElementById('ps-board-container');
        if (!boardContainer) return;

        for (let i = 0; i < 8; i++) {
            const particle = document.createElement('div');
            particle.className = 'ps-sparkle-particle';
            const angle = (i / 8) * Math.PI * 2;
            const dist = 30 + Math.random() * 20;
            particle.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
            particle.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
            particle.style.left = `${x}px`;
            particle.style.top = `${y}px`;
            boardContainer.appendChild(particle);

            setTimeout(() => particle.remove(), 700);
        }
    }

    function updateProgressHud() {
        const counter = document.getElementById('ps-placed-counter');
        const fill = document.getElementById('ps-progress-fill');
        const total = state.pieces.length;
        if (counter) counter.textContent = `${state.placedCount} / ${total}`;
        if (fill) {
            const pct = Math.round((state.placedCount / total) * 100);
            fill.style.width = `${pct}%`;
        }
    }

    // ── 12. HELPS SYSTEM (25% OF TOTAL PIECES) ────────────────────────────
    function useGhostHelp() {
        if (state.isCompleted) return;

        if (state.ghostEnabled) {
            state.ghostEnabled = false;
        } else {
            if (state.helpsRemaining <= 0) return;
            state.helpsRemaining--;
            state.ghostEnabled = true;
            playSound('magic');
        }

        updateHelpsUi();
        drawBoard();
    }

    function useEdgeHelp() {
        if (state.isCompleted) return;

        if (state.edgeFilterActive) {
            state.edgeFilterActive = false;
            state.trayFilter = 'all';
        } else {
            if (state.helpsRemaining <= 0) return;
            state.helpsRemaining--;
            state.edgeFilterActive = true;
            state.trayFilter = 'edge';
            playSound('magic');
        }

        // Sync tab UI
        document.querySelectorAll('.ps-tray-tab').forEach(tab => {
            tab.classList.toggle('active', tab.id === `ps-tab-${state.trayFilter}`);
        });

        updateHelpsUi();
        renderTray();
    }

    function useMagicSnapHelp() {
        if (state.isCompleted || state.helpsRemaining <= 0) return;

        const unplaced = state.pieces.filter(p => !p.isPlaced);
        if (unplaced.length === 0) return;

        state.helpsRemaining--;
        updateHelpsUi();

        // Prefer border pieces first if any, then internal
        const candidate = unplaced.find(p => p.isEdge) || unplaced[0];

        playSound('magic');
        snapPieceToBoard(candidate);
    }

    function updateHelpsUi() {
        const digits = document.getElementById('ps-helps-digits');
        if (digits) digits.textContent = `${state.helpsRemaining} من ${state.maxHelps}`;

        const meterFill = document.getElementById('ps-helps-meter-fill');
        if (meterFill && state.maxHelps > 0) {
            const pct = Math.max(0, Math.min(100, Math.round((state.helpsRemaining / state.maxHelps) * 100)));
            meterFill.style.width = `${pct}%`;
            if (pct <= 25) {
                meterFill.style.background = 'linear-gradient(90deg, #ef4444, #f97316)';
            } else {
                meterFill.style.background = 'linear-gradient(90deg, #10b981, #f59e0b, #6366f1)';
            }
        }

        const btnGhost = document.getElementById('btn-help-ghost');
        if (btnGhost) {
            btnGhost.classList.toggle('active', state.ghostEnabled);
            btnGhost.classList.toggle('disabled', state.helpsRemaining <= 0 && !state.ghostEnabled);
        }

        const btnEdge = document.getElementById('btn-help-edge');
        if (btnEdge) {
            btnEdge.classList.toggle('active', state.edgeFilterActive);
            btnEdge.classList.toggle('disabled', state.helpsRemaining <= 0 && !state.edgeFilterActive);
        }

        const btnMagic = document.getElementById('btn-help-magic');
        if (btnMagic) {
            btnMagic.classList.toggle('disabled', state.helpsRemaining <= 0);
        }
    }

    function shuffleTrayPieces() {
        const placed = state.pieces.filter(p => p.isPlaced);
        const unplaced = state.pieces.filter(p => !p.isPlaced);
        for (let i = unplaced.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [unplaced[i], unplaced[j]] = [unplaced[j], unplaced[i]];
        }
        state.pieces = [...placed, ...unplaced];
        playSound('click');
        renderTray();
    }

    // ── 13. TIMER & VICTORY CELEBRATION ───────────────────────────────────
    function startTimer() {
        stopTimer();
        state.timerSeconds = 0;
        state.timerInterval = setInterval(() => {
            state.timerSeconds++;
            const m = String(Math.floor(state.timerSeconds / 60)).padStart(2, '0');
            const s = String(state.timerSeconds % 60).padStart(2, '0');
            const el = document.getElementById('ps-timer-text');
            if (el) el.textContent = `${m}:${s}`;
        }, 1000);
    }

    function stopTimer() {
        if (state.timerInterval) {
            clearInterval(state.timerInterval);
            state.timerInterval = null;
        }
    }

    function handleVictory() {
        state.isCompleted = true;
        stopTimer();
        playSound('victory');

        // Save record
        const pid = state.selectedPuzzle.id;
        state.records[pid] = {
            completed: true,
            bestTime: state.timerSeconds,
            stars: 3
        };
        saveRecords();

        // Sync global app stars via official reward API
        if (window.app && typeof app.addReward === 'function') {
            app.addReward(5, 30);
        }

        // Show victory modal
        const overlay = document.getElementById('ps-victory-overlay');
        const timeEl = document.getElementById('ps-victory-time');
        const helpsEl = document.getElementById('ps-victory-helps');
        if (overlay) {
            const m = String(Math.floor(state.timerSeconds / 60)).padStart(2, '0');
            const s = String(state.timerSeconds % 60).padStart(2, '0');
            if (timeEl) timeEl.textContent = `${m}:${s}`;
            if (helpsEl) helpsEl.textContent = `${state.maxHelps - state.helpsRemaining} مستخدمة (من ${state.maxHelps})`;
            overlay.classList.remove('hidden');
        }

        // Read cultural fact and congratulations
        speakPraise(state.selectedPuzzle.audioFact);
    }

    function playNextPuzzle() {
        const currIdx = PUZZLE_GALLERY.findIndex(p => p.id === state.selectedPuzzle.id);
        const nextPuzzle = PUZZLE_GALLERY[(currIdx + 1) % PUZZLE_GALLERY.length];
        startPuzzle(nextPuzzle.id);
    }

    // ── 14. PUBLIC API ────────────────────────────────────────────────────
    function init(targetContainer) {
        containerElement = targetContainer || document.getElementById('puzzle-studio-container');
        loadRecords();
        if (typeof window !== 'undefined') {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('orientationchange', handleResize);
            window.addEventListener('resize', handleResize);
            window.addEventListener('orientationchange', handleResize);
        }
        state.activeView = 'gallery';
        render();
    }

    function startPuzzle(puzzleId) {
        const p = PUZZLE_GALLERY.find(item => item.id === puzzleId) || PUZZLE_GALLERY[0];
        state.selectedPuzzle = p;
        state.activeView = 'studio';
        const totalPieces = state.selectedPreset.pieces;
        state.maxHelps = Math.max(3, Math.round(totalPieces * 0.25));
        state.helpsRemaining = state.maxHelps;
        state.ghostEnabled = false;
        state.edgeFilterActive = false;
        render();
    }

    function selectDifficulty(pieces) {
        const preset = DIFFICULTY_PRESETS.find(p => p.pieces === pieces) || DIFFICULTY_PRESETS[0];
        state.selectedPreset = preset;
        const helpsCount = Math.max(3, Math.round(preset.pieces * 0.25));
        const badge = document.getElementById('ps-diff-badge');
        if (badge) badge.textContent = `${preset.pieces} قطعة (${preset.name}) • ${helpsCount} مساعدات ذكية 🪄`;

        // Update pills
        document.querySelectorAll('.ps-diff-pill').forEach(pill => {
            const num = parseInt(pill.querySelector('.ps-pill-num').textContent, 10);
            pill.classList.toggle('active', num === pieces);
        });

        // Update card pieces count
        document.querySelectorAll('.ps-card-pcs').forEach(el => {
            el.textContent = `🧩 ${preset.pieces} قطعة (${helpsCount} مساعدة)`;
        });
    }

    function returnToGallery() {
        stopTimer();
        stopPraiseAudio();
        state.activeView = 'gallery';
        render();
    }

    function cleanup() {
        stopTimer();
        stopPraiseAudio();
        clearTimeout(resizeTimer);
        resizeTimer = null;
        if (typeof window !== 'undefined') {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('orientationchange', handleResize);
        }
        const dragClone = document.getElementById('ps-drag-clone');
        if (dragClone) dragClone.remove();
        if (audioContext) {
            try { audioContext.close(); } catch (e) {}
            audioContext = null;
        }
    }

    return {
        init,
        startPuzzle,
        selectDifficulty,
        returnToGallery,
        useGhostHelp,
        useEdgeHelp,
        useMagicSnapHelp,
        shuffleTrayPieces,
        setTrayFilter,
        playNextPuzzle,
        cleanup
    };
})();

// Export globally for app integration
if (typeof window !== 'undefined') {
    window.PuzzleStudio = PuzzleStudio;
}
