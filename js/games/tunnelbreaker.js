/* ==========================================================================
   Mirna Global Academy — Tunnel Breaker Arcade (مغامرة نفق المكعبات المضيء)
   Vibrant Tunnel-Carving Breakout inspired by viral satisfying pixel-brick
   labyrinths — enhanced with 8 handcrafted tunnel worlds, 4 live color themes,
   4-bounce Laser Aim Guide, Prism Splitters, Bomb Stars, 6 Power-Ups,
   Web Audio pentatonic combo chimes, and full Phone / Tablet / Laptop support.
   ========================================================================== */

const TunnelBreaker = (function () {
    'use strict';

    const STORAGE_KEY = 'mirna_tunnel_breaker_v1';

    // Logical canvas dimensions: exact integer grid (28 * 16 = 448, brick zone = 24 * 16 = 384)
    const COLS = 28;
    const ROWS = 24;
    const CELL = 16;
    const BOARD_W = COLS * CELL; // 448
    const BOARD_H = 640;
    const GRID_H = ROWS * CELL;  // 384

    const PADDLE_Y = 588;
    const PADDLE_H = 14;
    const PADDLE_BASE_W = 86;
    const PADDLE_WIDE_W = 128;
    const BALL_R = 5.5;
    const MAX_BALLS = 14;
    const MAX_HEARTS = 5;
    const START_HEARTS = 3;

    // Cell Type Constants
    const EMPTY = 0;
    const BRICK = 1;  // 1 HP jewel brick
    const ARMOR = 2;  // 2 HP crystal armor brick
    const GOLD = 3;   // 1 HP guaranteed power-up + bonus points
    const BOMB = 4;   // 1 HP 3x3 chain-reaction star blast (never breaks steel)
    const PRISM = 5;  // 1 HP instant ball-duplicator prism inside the brick field
    const STEEL = 9;  // Indestructible metallic corridor wall

    const SPEED_MODES = [
        { id: 'calm',     label: 'هادئ',    icon: '🐢', speed: 325, desc: 'سرعة مريحة للتركيز والتصويب' },
        { id: 'balanced', label: 'متوازن',  icon: '🚀', speed: 410, desc: 'إيقاع حماسى وممتع' },
        { id: 'hero',     label: 'بطلة',    icon: '⚡', speed: 495, desc: 'تحدي السرعة القصوى' }
    ];

    const POWERUPS = {
        multi:  { id: 'multi',  icon: '⚡', label: 'كرات متعددة ×٣', color: '#38bdf8', glow: '#0284c7' },
        wide:   { id: 'wide',   icon: '🛡️', label: 'مضرب عريض',      color: '#f59e0b', glow: '#b45309' },
        fire:   { id: 'fire',   icon: '🔥', label: 'كرة نارية خارقة', color: '#fb7185', glow: '#e11d48' },
        magnet: { id: 'magnet', icon: '🧲', label: 'مغناطيس التصويب', color: '#a78bfa', glow: '#7c3aed' },
        slow:   { id: 'slow',   icon: '❄️', label: 'هدوء وتركيز',     color: '#2dd4bf', glow: '#0d9488' },
        life:   { id: 'life',   icon: '❤️', label: 'قلب إضافي',       color: '#f43f5e', glow: '#be123c' }
    };
    const POWERUP_KEYS = Object.keys(POWERUPS);

    const THEMES = [
        {
            id: 'sapphire',
            name: 'أكاديمية الياقوت',
            icon: '💎',
            bgTop: '#0b1530',
            bgBottom: '#13244a',
            arenaLine: 'rgba(148, 197, 255, 0.14)',
            paddleFill: '#ff5d6c',
            paddleTop: '#ff96a0',
            paddleGlow: 'rgba(255, 93, 108, 0.55)',
            ballFill: '#ffffff',
            ballGlow: 'rgba(125, 211, 252, 0.85)',
            steelFill: '#8b9cb3',
            steelHi: '#c4d3e6',
            steelLo: '#53647a',
            rowPalette: [
                '#38bdf8', '#22d3ee', '#2dd4bf', '#34d399',
                '#60a5fa', '#818cf8', '#a78bfa', '#c084fc',
                '#f472b6', '#fb7185', '#fb923c', '#facc15'
            ],
            armorFill: '#e0f2fe',
            armorCore: '#0284c7',
            goldFill: '#fbbf24',
            goldHi: '#fef08a',
            bombFill: '#f43f5e',
            bombCore: '#fde047',
            prismFill: '#22d3ee',
            prismCore: '#ffffff',
            starfield: false
        },
        {
            id: 'rainbow',
            name: 'قوس المطر السحري',
            icon: '🌈',
            bgTop: '#1b143b',
            bgBottom: '#2b1e5c',
            arenaLine: 'rgba(255, 255, 255, 0.14)',
            paddleFill: '#ff5c8a',
            paddleTop: '#ffb3c6',
            paddleGlow: 'rgba(255, 92, 138, 0.55)',
            ballFill: '#ffffff',
            ballGlow: 'rgba(253, 224, 71, 0.85)',
            steelFill: '#9aa5bd',
            steelHi: '#d4dced',
            steelLo: '#5c667d',
            rowPalette: [
                '#ff595e', '#ff7b54', '#ff924c', '#ffca3a',
                '#c5ca30', '#8ac926', '#38b000', '#00bbf9',
                '#1982c4', '#6a4c93', '#b5179e', '#f15bb5'
            ],
            armorFill: '#fdf2f8',
            armorCore: '#db2777',
            goldFill: '#facc15',
            goldHi: '#fef9c3',
            bombFill: '#f97316',
            bombCore: '#fffbeb',
            prismFill: '#00f5d4',
            prismCore: '#ffffff',
            starfield: false
        },
        {
            id: 'galaxy',
            name: 'ليالي المجرة',
            icon: '🌌',
            bgTop: '#09091a',
            bgBottom: '#161136',
            arenaLine: 'rgba(192, 132, 252, 0.16)',
            paddleFill: '#f43f5e',
            paddleTop: '#fda4af',
            paddleGlow: 'rgba(244, 63, 94, 0.6)',
            ballFill: '#f8fafc',
            ballGlow: 'rgba(192, 132, 252, 0.9)',
            steelFill: '#7f8ca8',
            steelHi: '#b9c6e0',
            steelLo: '#434d66',
            rowPalette: [
                '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1',
                '#8b5cf6', '#a855f7', '#d946ef', '#ec4899',
                '#f43f5e', '#fb923c', '#eab308', '#22d3ee'
            ],
            armorFill: '#e9d5ff',
            armorCore: '#7e22ce',
            goldFill: '#fbbf24',
            goldHi: '#fef08a',
            bombFill: '#ec4899',
            bombCore: '#fef08a',
            prismFill: '#38bdf8',
            prismCore: '#ffffff',
            starfield: true
        },
        {
            id: 'classic',
            name: 'النمط الكلاسيكي',
            icon: '🕹️',
            bgTop: '#121519',
            bgBottom: '#181c22',
            arenaLine: 'rgba(255, 255, 255, 0.08)',
            paddleFill: '#f25f5c',
            paddleTop: '#ff8a87',
            paddleGlow: 'rgba(242, 95, 92, 0.5)',
            ballFill: '#ffffff',
            ballGlow: 'rgba(255, 255, 255, 0.75)',
            steelFill: '#959fa8',
            steelHi: '#c8d0d8',
            steelLo: '#5c656e',
            rowPalette: [
                '#4d6978', '#527080', '#486371', '#567586',
                '#4b6675', '#516f7e', '#46606e', '#547384',
                '#4d6978', '#527080', '#486371', '#567586'
            ],
            armorFill: '#7896a8',
            armorCore: '#e2f1f8',
            goldFill: '#eab308',
            goldHi: '#fef08a',
            bombFill: '#f25f5c',
            bombCore: '#fde047',
            prismFill: '#38bdf8',
            prismCore: '#ffffff',
            starfield: false
        }
    ];

    /* ── Helper Grid Primitives for Handcrafted Tunnel Levels ── */
    function createEmptyGrid() {
        return Array.from({ length: ROWS }, () => new Array(COLS).fill(EMPTY));
    }

    function fillRect(g, r0, c0, r1, c1, val) {
        const ra = Math.max(0, r0), rb = Math.min(ROWS - 1, r1);
        const ca = Math.max(0, c0), cb = Math.min(COLS - 1, c1);
        for (let r = ra; r <= rb; r++) {
            for (let c = ca; c <= cb; c++) g[r][c] = val;
        }
    }

    function setCell(g, r, c, val) {
        if (r >= 0 && r < ROWS && c >= 0 && c < COLS) g[r][c] = val;
    }

    function addOuterFrame(g, sealBottom = true) {
        fillRect(g, 0, 0, 0, COLS - 1, STEEL);
        fillRect(g, 0, 0, ROWS - 1, 0, STEEL);
        fillRect(g, 0, COLS - 1, ROWS - 1, COLS - 1, STEEL);
        if (sealBottom) fillRect(g, ROWS - 1, 0, ROWS - 1, COLS - 1, STEEL);
    }

    /* ── 8 Handcrafted Creative Tunnel & Labyrinth Levels ── */
    const LEVELS = [
        {
            id: 1,
            slug: 'classic-tunnel',
            name: 'النفق الكلاسيكي السري',
            icon: '🕳️',
            badge: 'مستوحى من اللوحة الكلاسيكية',
            hint: 'صوّبي الكرة نحو مدخل النفق المتعرّج لتندفع للأعلى وتفجّر بحر المكعبات!',
            defaultPaddleX: 256,
            defaultAimDeg: -24,
            build() {
                const g = createEmptyGrid();
                fillRect(g, 1, 1, ROWS - 2, COLS - 2, BRICK);
                addOuterFrame(g, true);

                // Iconic Screenshot Zigzag Steel Tunnel: UP (cols 10..12) -> RIGHT (rows 15..18) -> UP (cols 14..16)
                // Steel walls enclosing the winding corridor
                fillRect(g, 14, 9, 23, 9, STEEL);    // Left wall of lower shaft
                fillRect(g, 14, 9, 14, 13, STEEL);   // Ceiling above horizontal bend
                fillRect(g, 19, 13, 23, 13, STEEL);  // Right wall of lower shaft
                fillRect(g, 19, 13, 19, 17, STEEL);  // Floor beneath horizontal bend
                fillRect(g, 10, 13, 14, 13, STEEL);  // Left wall of upper shaft
                fillRect(g, 10, 17, 19, 17, STEEL);  // Right wall of upper shaft

                // Carve open interior corridor (3 cells wide shafts + 4-cell tall bend for silky smooth threading!)
                fillRect(g, 15, 10, 23, 12, EMPTY);  // Lower shaft + entrance mouth
                fillRect(g, 15, 10, 18, 16, EMPTY);  // Horizontal bend right
                fillRect(g, 10, 14, 18, 16, EMPTY);  // Upper shaft opening into dense ocean!

                // Exciting crystal & special targets waiting inside the upper ocean
                setCell(g, 9, 14, PRISM);            // Instant split right where the tunnel opens!
                setCell(g, 9, 15, PRISM);
                setCell(g, 5, 10, PRISM);
                setCell(g, 5, 20, PRISM);
                setCell(g, 7, 12, BOMB);
                setCell(g, 7, 18, BOMB);
                setCell(g, 12, 5, BOMB);
                setCell(g, 12, 22, BOMB);

                // Golden Treasure Bricks (guaranteed power-ups)
                setCell(g, 9, 16, GOLD);
                setCell(g, 8, 15, GOLD);
                setCell(g, 3, 14, GOLD);
                setCell(g, 14, 4, GOLD);
                setCell(g, 14, 23, GOLD);

                // Subtle 2-HP Crystal Crown in top rows
                for (let c = 6; c <= 21; c += 3) {
                    setCell(g, 2, c, ARMOR);
                    setCell(g, 3, c + 1, ARMOR);
                }
                return g;
            }
        },
        {
            id: 2,
            slug: 'twin-chimneys',
            name: 'المدخنتان التوأم',
            icon: '🏛️',
            badge: 'ممرّان سحريان',
            hint: 'أطلقي الكرة عبر إحدى المدخنتين المضيئتين لتصل إلى السقف وتتساقط الجواهر!',
            defaultPaddleX: 112,
            defaultAimDeg: -4,
            build() {
                const g = createEmptyGrid();
                fillRect(g, 1, 1, ROWS - 2, COLS - 2, BRICK);
                addOuterFrame(g, true);

                // Left Chimney (cols 5..7) & Right Chimney (cols 20..22)
                fillRect(g, 10, 4, 23, 4, STEEL);
                fillRect(g, 10, 8, 23, 8, STEEL);
                fillRect(g, 10, 5, 23, 7, EMPTY);

                fillRect(g, 10, 19, 23, 19, STEEL);
                fillRect(g, 10, 23, 23, 23, STEEL);
                fillRect(g, 10, 20, 23, 22, EMPTY);

                // Center vaulted pocket with open top skybridge
                fillRect(g, 12, 12, 12, 15, STEEL);
                setCell(g, 8, 6, PRISM);
                setCell(g, 8, 21, PRISM);
                setCell(g, 5, 14, PRISM);

                setCell(g, 15, 13, BOMB);
                setCell(g, 15, 14, BOMB);
                setCell(g, 4, 10, BOMB);
                setCell(g, 4, 17, BOMB);

                setCell(g, 9, 5, GOLD);
                setCell(g, 9, 22, GOLD);
                setCell(g, 18, 12, GOLD);
                setCell(g, 18, 15, GOLD);

                for (let c = 10; c <= 17; c++) setCell(g, 2, c, ARMOR);
                return g;
            }
        },
        {
            id: 3,
            slug: 'royal-vault',
            name: 'خزنة الجواهر الملكية',
            icon: '👑',
            badge: 'كنز الماس',
            hint: 'اخترقي بوابة الخزنة الوسطى وفجّري مناشير الكرات داخل غرفة الكنز!',
            defaultPaddleX: 224,
            defaultAimDeg: -4,
            build() {
                const g = createEmptyGrid();
                fillRect(g, 1, 1, ROWS - 2, COLS - 2, BRICK);
                addOuterFrame(g, true);

                // Central funnel mouth (cols 12..15)
                fillRect(g, 15, 11, 23, 11, STEEL);
                fillRect(g, 15, 16, 23, 16, STEEL);
                fillRect(g, 15, 12, 23, 15, EMPTY);

                // Side steel wings protecting upper treasure alcoves (open above & below inside)
                fillRect(g, 10, 4, 10, 9, STEEL);
                fillRect(g, 10, 18, 10, 23, STEEL);
                fillRect(g, 5, 7, 5, 11, STEEL);
                fillRect(g, 5, 16, 5, 20, STEEL);

                // Vault treasure core
                fillRect(g, 12, 12, 14, 15, EMPTY);
                setCell(g, 11, 13, PRISM);
                setCell(g, 11, 14, PRISM);
                setCell(g, 3, 13, PRISM);
                setCell(g, 3, 14, GOLD);

                setCell(g, 7, 13, BOMB);
                setCell(g, 7, 14, BOMB);
                setCell(g, 14, 5, BOMB);
                setCell(g, 14, 22, BOMB);

                setCell(g, 8, 6, GOLD);
                setCell(g, 8, 21, GOLD);
                setCell(g, 18, 6, GOLD);
                setCell(g, 18, 21, GOLD);

                // Diamond armor ring
                for (let c = 11; c <= 16; c++) {
                    setCell(g, 6, c, ARMOR);
                    setCell(g, 9, c, ARMOR);
                }
                return g;
            }
        },
        {
            id: 4,
            slug: 'castle-gates',
            name: 'بوابات القلعة المعلقة',
            icon: '🏰',
            badge: 'سلاسل الانفجار',
            hint: 'أشعلي مكعبات النجمة المتفجرة لتصنع سلسلة انفجارات مذهلة عبر القلعة!',
            defaultPaddleX: 224,
            defaultAimDeg: 8,
            build() {
                const g = createEmptyGrid();
                fillRect(g, 1, 1, ROWS - 2, COLS - 2, BRICK);
                addOuterFrame(g, false);

                // Castle bottom battlement: 3 grand open arches with steel pillars
                fillRect(g, 23, 1, 23, 2, STEEL);
                fillRect(g, 23, 8, 23, 10, STEEL);
                fillRect(g, 23, 17, 23, 19, STEEL);
                fillRect(g, 23, 25, 23, 26, STEEL);

                // Carve 3 vertical arched gates
                fillRect(g, 18, 3, 23, 7, EMPTY);
                fillRect(g, 17, 11, 23, 16, EMPTY);
                fillRect(g, 18, 20, 23, 24, EMPTY);

                // Steel castle pillars dividing upper halls (open at top rows 1..5)
                fillRect(g, 6, 9, 17, 9, STEEL);
                fillRect(g, 6, 18, 17, 18, STEEL);

                // Chain-reaction Bomb highway across row 11 & row 6!
                for (let c of [5, 13, 14, 22]) setCell(g, 12, c, BOMB);
                for (let c of [4, 12, 15, 23]) setCell(g, 4, c, BOMB);

                setCell(g, 15, 13, PRISM);
                setCell(g, 15, 14, PRISM);
                setCell(g, 2, 13, PRISM);

                for (let c of [5, 11, 16, 22]) setCell(g, 16, c, GOLD);
                for (let c = 1; c < COLS - 1; c += 2) setCell(g, 8, c, ARMOR);
                return g;
            }
        },
        {
            id: 5,
            slug: 'star-core',
            name: 'قلب النجمة المضيئة',
            icon: '🌟',
            badge: 'تصميم نجمي فني',
            hint: 'حاصري النجمة العملاقة بالكرة لتنفجر جواهرها من كل الجهات!',
            defaultPaddleX: 224,
            defaultAimDeg: -6,
            build() {
                const g = createEmptyGrid();
                addOuterFrame(g, false);

                // Bottom wing bumpers funneling toward center & side lanes
                fillRect(g, 22, 5, 22, 10, STEEL);
                fillRect(g, 22, 17, 22, 22, STEEL);
                fillRect(g, 14, 3, 18, 3, STEEL);
                fillRect(g, 14, 24, 18, 24, STEEL);

                // Sculpt a vibrant giant pixel Star + halo out of jewel bricks
                const cx = 13.5, cy = 11.2;
                for (let r = 1; r <= 20; r++) {
                    for (let c = 1; c <= 26; c++) {
                        if (g[r][c] === STEEL) continue;
                        const dx = c - cx;
                        const dy = r - cy;
                        const dist = Math.hypot(dx, dy);
                        const ang = Math.atan2(dy, dx);
                        const starRad = 7.8 + 3.2 * Math.cos(5 * (ang + Math.PI / 2));
                        if (dist <= starRad) {
                            g[r][c] = dist <= 3.2 ? ARMOR : BRICK;
                        } else if (r <= 4 || (c <= 2 && r <= 12) || (c >= 25 && r <= 12)) {
                            g[r][c] = BRICK;
                        }
                    }
                }

                // Glowing Star Heart core!
                setCell(g, 11, 13, PRISM);
                setCell(g, 11, 14, PRISM);
                setCell(g, 9, 13, BOMB);
                setCell(g, 9, 14, BOMB);
                setCell(g, 13, 13, BOMB);
                setCell(g, 13, 14, BOMB);

                setCell(g, 5, 13, GOLD);
                setCell(g, 11, 7, GOLD);
                setCell(g, 11, 20, GOLD);
                setCell(g, 17, 10, GOLD);
                setCell(g, 17, 17, GOLD);
                return g;
            }
        },
        {
            id: 6,
            slug: 'crystal-pyramid',
            name: 'الهرم البلوري',
            icon: '🔺',
            badge: 'مصعدان للقمة',
            hint: 'اصعدي عبر الممرات الجانبية إلى قمة الهرم لتنطلق شلالات الكرات نحو الأسفل!',
            defaultPaddleX: 88,
            defaultAimDeg: -10,
            build() {
                const g = createEmptyGrid();
                addOuterFrame(g, true);

                // Open twin side elevator shafts (cols 1..3 and cols 24..26) leading up to shimmering sky-arch bricks!
                fillRect(g, 8, 4, 23, 4, STEEL);
                fillRect(g, 8, 23, 23, 23, STEEL);
                fillRect(g, 23, 1, 23, 3, EMPTY);
                fillRect(g, 23, 24, 23, 26, EMPTY);

                // Shimmering Sky Crown bricks right atop both shafts so elevator shots burst directly into the summit!
                fillRect(g, 1, 1, 4, 26, BRICK);

                // Massive dense Crystal Pyramid inside cols 5..22
                for (let r = 5; r <= 22; r++) {
                    const inset = Math.max(0, Math.floor((14 - r) * 0.55));
                    const cStart = Math.max(5, 5 + inset);
                    const cEnd = Math.min(22, 22 - inset);
                    fillRect(g, r, cStart, r, cEnd, BRICK);
                }

                // Summit Prisms & Avalanche Bombs
                setCell(g, 3, 2, PRISM);
                setCell(g, 3, 25, PRISM);
                setCell(g, 3, 13, PRISM);
                setCell(g, 3, 14, PRISM);
                setCell(g, 6, 13, BOMB);
                setCell(g, 6, 14, BOMB);
                setCell(g, 11, 9, BOMB);
                setCell(g, 11, 18, BOMB);
                setCell(g, 16, 13, BOMB);
                setCell(g, 16, 14, BOMB);

                setCell(g, 4, 3, GOLD);
                setCell(g, 4, 24, GOLD);
                setCell(g, 13, 6, GOLD);
                setCell(g, 13, 21, GOLD);
                setCell(g, 20, 13, GOLD);

                for (let c = 8; c <= 19; c += 2) setCell(g, 14, c, ARMOR);
                return g;
            }
        },
        {
            id: 7,
            slug: 'galaxy-spiral',
            name: 'شلّال المجرة الحلزوني',
            icon: '🌀',
            badge: 'متاهة الرفوف',
            hint: 'أدخلي الكرة من الفتحة اليمنى لتتسلق الرفوف الفولاذية واحداً تلو الآخر!',
            defaultPaddleX: 304,
            defaultAimDeg: 22,
            build() {
                const g = createEmptyGrid();
                fillRect(g, 1, 1, ROWS - 2, COLS - 2, BRICK);
                addOuterFrame(g, true);

                // Spiral alternating steel shelves with wide 4-cell passages
                fillRect(g, 23, 21, 23, 25, EMPTY); // Wide right entrance mouth
                fillRect(g, 19, 21, 22, 25, EMPTY); // Entry vestibule

                fillRect(g, 18, 6, 18, 26, STEEL);  // Shelf 1 (gap on left: cols 1..5)
                fillRect(g, 12, 1, 12, 21, STEEL);  // Shelf 2 (gap on right: cols 22..26)
                fillRect(g, 6, 6, 6, 26, STEEL);    // Shelf 3 (gap on left: cols 1..5)

                // Prisms & Bombs placed along every terrace!
                setCell(g, 19, 15, PRISM);
                setCell(g, 15, 3, PRISM);
                setCell(g, 9, 24, PRISM);
                setCell(g, 3, 14, PRISM);

                setCell(g, 20, 9, BOMB);
                setCell(g, 15, 13, BOMB);
                setCell(g, 9, 12, BOMB);
                setCell(g, 3, 20, BOMB);

                setCell(g, 20, 4, GOLD);
                setCell(g, 14, 19, GOLD);
                setCell(g, 8, 6, GOLD);
                setCell(g, 3, 9, GOLD);

                for (let c = 8; c <= 20; c += 3) {
                    setCell(g, 10, c, ARMOR);
                    setCell(g, 4, c, ARMOR);
                }
                return g;
            }
        },
        {
            id: 8,
            slug: 'grand-cascade',
            name: 'قلعة البطلة الكبرى',
            icon: '🏆',
            badge: 'التحدي الأسطوري',
            hint: 'اللوحة الكبرى! أطلقي شلال الكرات عبر النفق المزدوج لتحطيم القلعة بالكامل!',
            defaultPaddleX: 224,
            defaultAimDeg: -4,
            build() {
                const g = createEmptyGrid();
                fillRect(g, 1, 1, ROWS - 2, COLS - 2, BRICK);
                addOuterFrame(g, true);

                // Central hourglass tunnel + twin hidden upper pockets
                fillRect(g, 16, 11, 23, 11, STEEL);
                fillRect(g, 16, 16, 23, 16, STEEL);
                fillRect(g, 16, 12, 23, 15, EMPTY);

                // Upper V-deflector shelves that split balls left & right
                fillRect(g, 11, 5, 11, 10, STEEL);
                fillRect(g, 11, 17, 11, 22, STEEL);
                fillRect(g, 6, 12, 6, 15, STEEL);

                // Side secret openings (cols 2..3 and 24..25)
                fillRect(g, 23, 2, 23, 3, EMPTY);
                fillRect(g, 23, 24, 23, 25, EMPTY);

                // 4 Split Prisms & 6 Bomb Stars for epic fireworks!
                setCell(g, 14, 13, PRISM);
                setCell(g, 14, 14, PRISM);
                setCell(g, 4, 7, PRISM);
                setCell(g, 4, 20, PRISM);

                setCell(g, 9, 13, BOMB);
                setCell(g, 9, 14, BOMB);
                setCell(g, 15, 6, BOMB);
                setCell(g, 15, 21, BOMB);
                setCell(g, 3, 13, BOMB);
                setCell(g, 3, 14, BOMB);

                setCell(g, 8, 4, GOLD);
                setCell(g, 8, 23, GOLD);
                setCell(g, 18, 7, GOLD);
                setCell(g, 18, 20, GOLD);
                setCell(g, 2, 10, GOLD);
                setCell(g, 2, 17, GOLD);

                for (let c = 4; c <= 23; c += 2) {
                    if (g[2][c] === BRICK) setCell(g, 2, c, ARMOR);
                    if (g[13][c] === BRICK) setCell(g, 13, c, ARMOR);
                }
                return g;
            }
        }
    ];

    /* ── Pure Testable Functions ── */
    function isBreakable(cell) {
        return cell === BRICK || cell === ARMOR || cell === GOLD || cell === BOMB || cell === PRISM;
    }

    function buildLevelGrid(levelIndex) {
        const idx = Math.max(0, Math.min(LEVELS.length - 1, Number(levelIndex) || 0));
        const grid = LEVELS[idx].build();
        let totalBreakable = 0;
        let steelCount = 0;
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                if (isBreakable(grid[r][c])) totalBreakable++;
                else if (grid[r][c] === STEEL) steelCount++;
            }
        }
        return { grid, totalBreakable, steelCount, level: LEVELS[idx] };
    }

    /**
     * Enforces minimum vertical speed component so a ball can NEVER get stuck
     * bouncing horizontally forever between two walls.
     */
    function enforceMinVerticalVelocity(vx, vy, speed) {
        const minVy = speed * 0.22;
        if (Math.abs(vy) < minVy) {
            const signY = vy === 0 ? -1 : Math.sign(vy);
            const signX = vx === 0 ? 1 : Math.sign(vx);
            vy = signY * minVy;
            vx = signX * Math.sqrt(Math.max(1, speed * speed - vy * vy));
        }
        // Normalize exact speed
        const mag = Math.hypot(vx, vy) || 1;
        return { vx: (vx / mag) * speed, vy: (vy / mag) * speed };
    }

    /**
     * Computes crisp paddle bounce velocity based on hit offset [-1 .. +1]
     * Angle ranges smoothly from -64° (far left) to +64° (far right).
     */
    function computePaddleBounce(ballX, paddleX, paddleW, speed) {
        const halfW = Math.max(1, paddleW / 2);
        const rel = Math.max(-1, Math.min(1, (ballX - paddleX) / halfW));
        const maxRad = (64 * Math.PI) / 180;
        const angle = rel * maxRad;
        return {
            vx: Math.sin(angle) * speed,
            vy: -Math.cos(angle) * speed
        };
    }

    /**
     * Single-ball sub-stepped physics collision against outer bounds & grid cells.
     * Pure enough to run in both real gameplay and headless unit tests!
     */
    function stepBallPhysics(ball, grid, dt, speed, fireActive) {
        const hits = [];
        const totalDist = Math.hypot(ball.vx, ball.vy) * dt;
        const maxStep = BALL_R * 0.45;
        const steps = Math.max(1, Math.ceil(totalDist / maxStep));
        const stepDt = dt / steps;

        for (let s = 0; s < steps; s++) {
            ball.x += ball.vx * stepDt;
            ball.y += ball.vy * stepDt;

            // Outer arena wall collisions
            if (ball.x - BALL_R < 0) {
                ball.x = BALL_R;
                ball.vx = Math.abs(ball.vx);
                hits.push({ kind: 'wall' });
            } else if (ball.x + BALL_R > BOARD_W) {
                ball.x = BOARD_W - BALL_R;
                ball.vx = -Math.abs(ball.vx);
                hits.push({ kind: 'wall' });
            }
            if (ball.y - BALL_R < 0) {
                ball.y = BALL_R;
                ball.vy = Math.abs(ball.vy);
                hits.push({ kind: 'wall' });
            }

            // Grid cell Circle-vs-AABB collision (only when overlapping brick zone)
            if (ball.y - BALL_R <= GRID_H) {
                const cMin = Math.max(0, Math.floor((ball.x - BALL_R) / CELL));
                const cMax = Math.min(COLS - 1, Math.floor((ball.x + BALL_R) / CELL));
                const rMin = Math.max(0, Math.floor((ball.y - BALL_R) / CELL));
                const rMax = Math.min(ROWS - 1, Math.floor((ball.y + BALL_R) / CELL));

                let bestHit = null;
                let bestDistSq = Infinity;

                for (let r = rMin; r <= rMax; r++) {
                    for (let c = cMin; c <= cMax; c++) {
                        const cellVal = grid[r][c];
                        if (cellVal === EMPTY) continue;

                        const rx0 = c * CELL;
                        const ry0 = r * CELL;
                        const rx1 = rx0 + CELL;
                        const ry1 = ry0 + CELL;

                        const cx = Math.max(rx0, Math.min(ball.x, rx1));
                        const cy = Math.max(ry0, Math.min(ball.y, ry1));
                        const dx = ball.x - cx;
                        const dy = ball.y - cy;
                        const d2 = dx * dx + dy * dy;

                        if (d2 < BALL_R * BALL_R && d2 < bestDistSq) {
                            bestDistSq = d2;
                            bestHit = { r, c, cellVal, cx, cy, dx, dy, rx0, ry0, rx1, ry1 };
                        }
                    }
                }

                if (bestHit) {
                    const { r, c, cellVal, dx, dy, rx0, ry0, rx1, ry1 } = bestHit;
                    const shouldBounce = (cellVal === STEEL) || !fireActive;

                    if (shouldBounce) {
                        const dist = Math.sqrt(bestDistSq);
                        if (dist > 0.0001) {
                            const nx = dx / dist;
                            const ny = dy / dist;
                            const pen = BALL_R - dist + 0.15;
                            ball.x += nx * pen;
                            ball.y += ny * pen;

                            if (Math.abs(nx) > Math.abs(ny)) {
                                ball.vx = nx > 0 ? Math.abs(ball.vx) : -Math.abs(ball.vx);
                            } else {
                                ball.vy = ny > 0 ? Math.abs(ball.vy) : -Math.abs(ball.vy);
                            }
                        } else {
                            // Deep center fallback: push toward nearest cell edge
                            const penL = Math.abs(ball.x - rx0);
                            const penR = Math.abs(rx1 - ball.x);
                            const penT = Math.abs(ball.y - ry0);
                            const penB = Math.abs(ry1 - ball.y);
                            const m = Math.min(penL, penR, penT, penB);
                            if (m === penL) { ball.x = rx0 - BALL_R; ball.vx = -Math.abs(ball.vx); }
                            else if (m === penR) { ball.x = rx1 + BALL_R; ball.vx = Math.abs(ball.vx); }
                            else if (m === penT) { ball.y = ry0 - BALL_R; ball.vy = -Math.abs(ball.vy); }
                            else { ball.y = ry1 + BALL_R; ball.vy = Math.abs(ball.vy); }
                        }

                        const safe = enforceMinVerticalVelocity(ball.vx, ball.vy, speed);
                        ball.vx = safe.vx;
                        ball.vy = safe.vy;
                    }

                    hits.push({ kind: cellVal === STEEL ? 'steel' : 'brick', r, c, cellVal });
                }
            }
        }

        return hits;
    }

    /**
     * Traces a 4-bounce Laser Aim preview path from (startX, startY) along aimDeg
     * against arena walls, steel corridors, and breakable bricks.
     */
    function traceAimLaser(startX, startY, aimDeg, grid, maxBounces = 4) {
        const rad = (aimDeg * Math.PI) / 180;
        const speed = 360;
        const sim = {
            x: startX,
            y: startY,
            vx: Math.sin(rad) * speed,
            vy: -Math.cos(rad) * speed
        };
        const points = [{ x: sim.x, y: sim.y }];
        let bounces = 0;
        let hitBreakable = false;
        let reachedUpperOcean = false;
        const stepDt = 1 / 240;

        for (let i = 0; i < 420; i++) {
            const hits = stepBallPhysics(sim, grid, stepDt, speed, false);
            if (sim.y < 192) reachedUpperOcean = true;
            if (hits.length > 0) {
                points.push({ x: sim.x, y: sim.y });
                const brickHit = hits.find(h => h.kind === 'brick');
                if (brickHit) {
                    hitBreakable = true;
                    break;
                }
                bounces++;
                if (bounces > maxBounces) break;
            }
            if (sim.y > PADDLE_Y + 6) {
                points.push({ x: sim.x, y: sim.y });
                break;
            }
        }
        if (points.length === 1 || Math.hypot(points[points.length - 1].x - sim.x, points[points.length - 1].y - sim.y) > 4) {
            points.push({ x: sim.x, y: sim.y });
        }
        return { points, hitBreakable, reachedUpperOcean, bounces };
    }

    function cleanProgress(raw) {
        const base = {
            unlockedLevel: 3, // Levels 1..3 open immediately for instant exploration!
            highScore: 0,
            bestStarsByLevel: {},
            themeId: 'sapphire',
            speedMode: 'calm',
            totalBricksBroken: 0
        };
        if (!raw || typeof raw !== 'object') return base;
        const unlocked = Math.max(3, Math.min(LEVELS.length, parseInt(raw.unlockedLevel, 10) || 3));
        const highScore = Math.max(0, parseInt(raw.highScore, 10) || 0);
        const totalBricksBroken = Math.max(0, parseInt(raw.totalBricksBroken, 10) || 0);
        const themeId = THEMES.some(t => t.id === raw.themeId) ? raw.themeId : 'sapphire';
        const speedMode = SPEED_MODES.some(s => s.id === raw.speedMode) ? raw.speedMode : 'calm';
        const bestStarsByLevel = {};
        if (raw.bestStarsByLevel && typeof raw.bestStarsByLevel === 'object') {
            for (const lvl of LEVELS) {
                const v = parseInt(raw.bestStarsByLevel[lvl.id], 10);
                if (v >= 1 && v <= 3) bestStarsByLevel[lvl.id] = v;
            }
        }
        return { unlockedLevel: unlocked, highScore, bestStarsByLevel, themeId, speedMode, totalBricksBroken };
    }

    function toArabicDigits(val) {
        if (typeof AcademyCatalog !== 'undefined' && typeof AcademyCatalog.toArabicDigits === 'function') {
            return AcademyCatalog.toArabicDigits(val);
        }
        return String(val).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
    }

    /* ── Web Audio Musical Combo Engine (100% Offline, respects app.isMuted) ── */
    let audioCtx = null;
    const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0];
    let lastBrickSoundAt = 0;

    function isMuted() {
        return typeof app !== 'undefined' && Boolean(app.isMuted);
    }

    function getAudioCtx() {
        if (typeof window === 'undefined') return null;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        if (!audioCtx) {
            try { audioCtx = new AC(); } catch (e) { return null; }
        }
        if (audioCtx.state === 'suspended') {
            try { audioCtx.resume(); } catch (e) {}
        }
        return audioCtx;
    }

    function playTone(freq, dur, type = 'sine', vol = 0.08, delay = 0) {
        if (isMuted()) return;
        const ctx = getAudioCtx();
        if (!ctx) return;
        try {
            const now = ctx.currentTime + delay;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(vol, now + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + dur + 0.02);
        } catch (e) {}
    }

    function playBrickChime(combo) {
        const now = performance.now ? performance.now() : Date.now();
        if (now - lastBrickSoundAt < 34) return; // Prevent audio saturation during 10-ball cascades
        lastBrickSoundAt = now;
        const note = PENTATONIC[Math.min(PENTATONIC.length - 1, Math.max(0, combo % PENTATONIC.length))];
        playTone(note, 0.13, 'triangle', 0.075);
    }

    function playSteelClink() {
        playTone(310, 0.055, 'sine', 0.04);
    }

    function playPaddlePop() {
        playTone(392, 0.09, 'sine', 0.08);
        playTone(523.25, 0.07, 'triangle', 0.05, 0.02);
    }

    function playBombSound() {
        playTone(135, 0.24, 'sawtooth', 0.09);
        playTone(260, 0.16, 'triangle', 0.07, 0.04);
        playTone(523.25, 0.14, 'sine', 0.06, 0.08);
    }

    function playPrismSplit() {
        playTone(659.25, 0.12, 'triangle', 0.07, 0);
        playTone(880.0, 0.12, 'triangle', 0.07, 0.05);
        playTone(1318.5, 0.18, 'sine', 0.07, 0.10);
    }

    function playPowerupCatch() {
        playTone(523.25, 0.1, 'sine', 0.07, 0);
        playTone(659.25, 0.1, 'sine', 0.07, 0.06);
        playTone(783.99, 0.16, 'triangle', 0.08, 0.12);
    }

    function playWinFanfare() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.22, 'triangle', 0.09, i * 0.09));
    }

    function playLifeLost() {
        playTone(300, 0.14, 'sine', 0.07, 0);
        playTone(215, 0.22, 'sine', 0.07, 0.1);
    }

    /* ── Module Runtime State ── */
    let containerEl = null;
    let canvasEl = null;
    let ctx2d = null;
    let rafId = null;
    let lastTs = 0;
    let mounted = false;

    const starfield = Array.from({ length: 48 }, (_, i) => ({
        x: ((i * 73) % BOARD_W),
        y: ((i * 131) % BOARD_H),
        r: (i % 3) * 0.6 + 0.7,
        phase: i * 0.8
    }));

    const state = {
        progress: cleanProgress(null),
        levelIndex: 0,
        grid: [],
        totalBreakable: 0,
        remainingBreakable: 0,
        score: 0,
        combo: 0,
        bestCombo: 0,
        hearts: START_HEARTS,
        paddleX: BOARD_W / 2,
        paddleW: PADDLE_BASE_W,
        aimDeg: -22,
        balls: [],
        capsules: [],
        particles: [],
        popups: [],
        effects: {
            wide: 0,
            fire: 0,
            slow: 0,
            magnet: 0
        },
        turbo: false,
        paused: false,
        status: 'ready', // 'ready' | 'playing' | 'won' | 'lost'
        shakeTimer: 0,
        toastMsg: '',
        toastTimer: 0,
        keys: { left: false, right: false, aimLeft: false, aimRight: false },
        pointerActive: false,
        draggingAim: false,
        starsEarnedThisRun: 0,
        lastHudSync: 0,
        modalView: null // null | 'levels'
    };

    function loadProgress() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            state.progress = cleanProgress(raw ? JSON.parse(raw) : null);
        } catch (e) {
            state.progress = cleanProgress(null);
        }
    }

    function saveProgress() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
        } catch (e) {}
    }

    function getTheme() {
        return THEMES.find(t => t.id === state.progress.themeId) || THEMES[0];
    }

    function getBaseSpeed() {
        const mode = SPEED_MODES.find(s => s.id === state.progress.speedMode) || SPEED_MODES[0];
        return state.effects.slow > 0 ? Math.round(mode.speed * 0.76) : mode.speed;
    }

    function prefersReducedMotion() {
        return typeof window !== 'undefined' &&
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function showBannerToast(msg) {
        state.toastMsg = msg;
        state.toastTimer = 2.4;
        const el = containerEl && containerEl.querySelector('#tb-banner-toast');
        if (el) {
            el.textContent = msg;
            el.classList.add('is-visible');
        }
    }

    function spawnDockedBall() {
        state.balls = [{
            x: state.paddleX,
            y: PADDLE_Y - PADDLE_H / 2 - BALL_R - 1,
            vx: 0,
            vy: 0,
            docked: true,
            trail: [],
            dryBounces: 0
        }];
    }

    function loadLevel(idx, keepScore = false) {
        const clamped = Math.max(0, Math.min(LEVELS.length - 1, Number(idx) || 0));
        const built = buildLevelGrid(clamped);
        state.levelIndex = clamped;
        state.grid = built.grid;
        state.totalBreakable = built.totalBreakable;
        state.remainingBreakable = built.totalBreakable;
        if (!keepScore) {
            state.score = 0;
            state.hearts = START_HEARTS;
            state.bestCombo = 0;
        } else {
            state.hearts = Math.max(START_HEARTS, state.hearts);
        }
        state.combo = 0;
        state.paddleW = PADDLE_BASE_W;
        state.paddleX = built.level.defaultPaddleX || BOARD_W / 2;
        state.aimDeg = typeof built.level.defaultAimDeg === 'number' ? built.level.defaultAimDeg : -18;
        state.capsules = [];
        state.particles = [];
        state.popups = [];
        state.effects = { wide: 0, fire: 0, slow: 0, magnet: 0 };
        state.paused = false;
        state.status = 'ready';
        state.starsEarnedThisRun = 0;
        state.modalView = null;
        spawnDockedBall();
        syncOverlayAndHud(true);
        showBannerToast(`${built.level.icon} ${built.level.name}`);
    }

    function launchDockedBalls() {
        if (state.status === 'won' || state.status === 'lost') return;
        if (state.paused) state.paused = false;
        const speed = getBaseSpeed();
        const rad = (state.aimDeg * Math.PI) / 180;
        let launched = false;
        for (const b of state.balls) {
            if (b.docked) {
                b.docked = false;
                b.vx = Math.sin(rad) * speed;
                b.vy = -Math.cos(rad) * speed;
                b.dryBounces = 0;
                launched = true;
            }
        }
        if (launched) {
            state.status = 'playing';
            playPaddlePop();
            syncOverlayAndHud(true);
        }
    }

    function spawnParticles(x, y, color, count = 8) {
        if (prefersReducedMotion()) return;
        if (state.particles.length > 180) return;
        for (let i = 0; i < count; i++) {
            const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
            const spd = 55 + Math.random() * 145;
            state.particles.push({
                x, y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 20,
                size: 2.5 + Math.random() * 3.5,
                color,
                life: 0.42 + Math.random() * 0.25,
                maxLife: 0.65
            });
        }
    }

    function spawnPopup(x, y, text, color = '#fef08a') {
        if (state.popups.length > 24) state.popups.shift();
        state.popups.push({
            x: Math.max(32, Math.min(BOARD_W - 32, x)),
            y: Math.max(24, y),
            text,
            color,
            life: 0.85,
            maxLife: 0.85
        });
    }

    function spawnCapsule(x, y, forceKey = null) {
        if (state.capsules.length >= 6) return;
        const key = forceKey || POWERUP_KEYS[Math.floor(Math.random() * POWERUP_KEYS.length)];
        state.capsules.push({
            x: Math.max(20, Math.min(BOARD_W - 20, x)),
            y,
            vy: 122,
            key
        });
    }

    function splitBallAt(srcBall, countToAdd = 1, originX = null, originY = null, preferUpward = false) {
        const speed = getBaseSpeed();
        for (let i = 0; i < countToAdd; i++) {
            if (state.balls.length >= MAX_BALLS) break;
            const baseAng = preferUpward ? ((Math.random() - 0.5) * 0.7) : Math.atan2(srcBall.vx, -srcBall.vy);
            const offset = preferUpward ? 0 : ((i === 0 ? 0.36 : -0.36) + (Math.random() - 0.5) * 0.14);
            const a = baseAng + offset;
            const rawVx = Math.sin(a) * speed;
            const rawVy = preferUpward ? -Math.abs(Math.cos(a) * speed) : -Math.cos(a) * speed;
            const safe = enforceMinVerticalVelocity(rawVx, rawVy, speed);
            state.balls.push({
                x: originX !== null ? originX : srcBall.x,
                y: originY !== null ? originY : srcBall.y,
                vx: safe.vx,
                vy: safe.vy,
                docked: false,
                trail: [],
                dryBounces: 0
            });
        }
    }

    function getBrickColor(r, cellVal, theme) {
        if (cellVal === STEEL) return theme.steelFill;
        if (cellVal === GOLD) return theme.goldFill;
        if (cellVal === BOMB) return theme.bombFill;
        if (cellVal === PRISM) return theme.prismFill;
        if (cellVal === ARMOR) return theme.armorFill;
        return theme.rowPalette[r % theme.rowPalette.length];
    }

    function shatterBrickCell(r, c, sourceBall, isChain = false) {
        if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return;
        const val = state.grid[r][c];
        if (!isBreakable(val)) return;

        const theme = getTheme();
        const cx = c * CELL + CELL / 2;
        const cy = r * CELL + CELL / 2;

        // 2-HP Crystal Armor cracks into 1-HP jewel brick unless pierced by Fireball or Bomb!
        if (val === ARMOR && !isChain && state.effects.fire <= 0) {
            state.grid[r][c] = BRICK;
            state.score += 15;
            spawnParticles(cx, cy, theme.armorCore, 6);
            playBrickChime(state.combo);
            return;
        }

        // Remove brick completely
        state.grid[r][c] = EMPTY;
        state.remainingBreakable = Math.max(0, state.remainingBreakable - 1);
        state.progress.totalBricksBroken++;
        state.combo++;
        if (state.combo > state.bestCombo) state.bestCombo = state.combo;

        const comboMult = Math.min(5, 1 + Math.floor(state.combo / 10));
        const pts = (val === GOLD ? 50 : val === BOMB ? 35 : val === PRISM ? 40 : 10) * comboMult;
        state.score += pts;
        if (state.score > state.progress.highScore) state.progress.highScore = state.score;

        spawnParticles(cx, cy, getBrickColor(r, val, theme), val === BOMB ? 14 : 7);

        if (val === GOLD) {
            spawnCapsule(cx, cy);
            spawnPopup(cx, cy, '🎁 +' + toArabicDigits(pts), '#fde047');
            playPowerupCatch();
        } else if (val === PRISM) {
            if (sourceBall) splitBallAt(sourceBall, 1, cx, cy, true);
            spawnPopup(cx, cy, '✨ انقسام الكرة!', '#38bdf8');
            playPrismSplit();
            if (!prefersReducedMotion()) state.shakeTimer = 0.14;
        } else if (val === BOMB) {
            spawnPopup(cx, cy, '💥 انفجار!', '#fb7185');
            playBombSound();
            if (!prefersReducedMotion()) state.shakeTimer = 0.22;
            // 3x3 Chain Blast (never breaks STEEL)
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    if (dr === 0 && dc === 0) continue;
                    const nr = r + dr, nc = c + dc;
                    if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && isBreakable(state.grid[nr][nc])) {
                        shatterBrickCell(nr, nc, sourceBall, true);
                    }
                }
            }
        } else {
            if (state.combo > 0 && state.combo % 15 === 0) {
                spawnPopup(cx, cy, `🔥 ×${toArabicDigits(state.combo)}`, '#38bdf8');
            }
            if (Math.random() < 0.045) {
                spawnCapsule(cx, cy);
            }
            playBrickChime(state.combo);
        }
    }

    function applyPowerup(key) {
        const meta = POWERUPS[key];
        if (!meta) return;
        playPowerupCatch();
        showBannerToast(`${meta.icon} ${meta.label}!`);
        spawnPopup(state.paddleX, PADDLE_Y - 22, `${meta.icon} ${meta.label}`, meta.color);

        if (key === 'multi') {
            const active = state.balls.filter(b => !b.docked);
            const seeds = active.length > 0 ? active.slice(0, 3) : state.balls.slice(0, 1);
            for (const b of seeds) {
                if (b.docked) {
                    launchDockedBalls();
                }
                splitBallAt(b, 2);
            }
        } else if (key === 'wide') {
            state.effects.wide = 14;
            state.paddleW = PADDLE_WIDE_W;
        } else if (key === 'fire') {
            state.effects.fire = 9;
        } else if (key === 'magnet') {
            state.effects.magnet = 15;
        } else if (key === 'slow') {
            state.effects.slow = 11;
            rescaleAllBallSpeeds();
        } else if (key === 'life') {
            state.hearts = Math.min(MAX_HEARTS, state.hearts + 1);
        }
        syncOverlayAndHud(true);
    }

    function rescaleAllBallSpeeds() {
        const target = getBaseSpeed();
        for (const b of state.balls) {
            if (b.docked) continue;
            const safe = enforceMinVerticalVelocity(b.vx, b.vy, target);
            b.vx = safe.vx;
            b.vy = safe.vy;
        }
    }

    function handleLevelWin() {
        state.status = 'won';
        const lvl = LEVELS[state.levelIndex];
        const stars = state.hearts >= 3 ? 3 : state.hearts === 2 ? 2 : 1;
        state.starsEarnedThisRun = stars;
        const prevBest = state.progress.bestStarsByLevel[lvl.id] || 0;
        if (stars > prevBest) state.progress.bestStarsByLevel[lvl.id] = stars;
        if (state.levelIndex + 2 > state.progress.unlockedLevel) {
            state.progress.unlockedLevel = Math.min(LEVELS.length, state.levelIndex + 2);
        }
        saveProgress();
        playWinFanfare();

        if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
            try { app.addReward(stars, stars * 15); } catch (e) {}
        }
        if (typeof Utils !== 'undefined' && typeof Utils.triggerConfetti === 'function') {
            try { Utils.triggerConfetti(); } catch (e) {}
        }
        syncOverlayAndHud(true);
    }

    function handleLifeLoss() {
        state.hearts = Math.max(0, state.hearts - 1);
        state.combo = 0;
        playLifeLost();
        if (state.hearts <= 0) {
            state.status = 'lost';
            saveProgress();
            syncOverlayAndHud(true);
            return;
        }
        state.status = 'ready';
        state.aimDeg = LEVELS[state.levelIndex].defaultAimDeg || -18;
        spawnDockedBall();
        showBannerToast('💪 حاولي مرة أخرى! الكرة جاهزة للتصويب');
        syncOverlayAndHud(true);
    }

    /* ── Main Fixed-Cap Physics & Effect Tick ── */
    function tick(rawDt) {
        if (!mounted || state.paused || state.modalView) return;
        const baseDt = Math.min(0.033, Math.max(0.001, rawDt));
        const dt = (state.turbo && state.status === 'playing') ? baseDt * 1.9 : baseDt;

        // Keyboard paddle & aim steering
        const paddleSpeed = 430;
        if (state.keys.left) state.paddleX -= paddleSpeed * baseDt;
        if (state.keys.right) state.paddleX += paddleSpeed * baseDt;
        if (state.keys.aimLeft) state.aimDeg = Math.max(-62, state.aimDeg - 70 * baseDt);
        if (state.keys.aimRight) state.aimDeg = Math.min(62, state.aimDeg + 70 * baseDt);

        const halfW = state.paddleW / 2;
        state.paddleX = Math.max(halfW + 4, Math.min(BOARD_W - halfW - 4, state.paddleX));

        // Update active effect timers
        if (state.effects.wide > 0) {
            state.effects.wide = Math.max(0, state.effects.wide - baseDt);
            if (state.effects.wide === 0) state.paddleW = PADDLE_BASE_W;
        }
        if (state.effects.fire > 0) state.effects.fire = Math.max(0, state.effects.fire - baseDt);
        if (state.effects.magnet > 0) state.effects.magnet = Math.max(0, state.effects.magnet - baseDt);
        if (state.effects.slow > 0) {
            const wasSlow = state.effects.slow > 0;
            state.effects.slow = Math.max(0, state.effects.slow - baseDt);
            if (wasSlow && state.effects.slow === 0) rescaleAllBallSpeeds();
        }

        if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - baseDt);
        if (state.toastTimer > 0) {
            state.toastTimer = Math.max(0, state.toastTimer - baseDt);
            if (state.toastTimer === 0 && containerEl) {
                const toastEl = containerEl.querySelector('#tb-banner-toast');
                if (toastEl) toastEl.classList.remove('is-visible');
            }
        }

        // Update particles & floating popups
        for (let i = state.particles.length - 1; i >= 0; i--) {
            const p = state.particles[i];
            p.x += p.vx * baseDt;
            p.y += p.vy * baseDt;
            p.vy += 290 * baseDt;
            p.life -= baseDt;
            if (p.life <= 0) state.particles.splice(i, 1);
        }
        for (let i = state.popups.length - 1; i >= 0; i--) {
            const pop = state.popups[i];
            pop.y -= 38 * baseDt;
            pop.life -= baseDt;
            if (pop.life <= 0) state.popups.splice(i, 1);
        }

        // Update falling power-up capsules
        for (let i = state.capsules.length - 1; i >= 0; i--) {
            const cap = state.capsules[i];
            cap.y += cap.vy * baseDt;
            const hitPaddle =
                cap.y + 12 >= PADDLE_Y - PADDLE_H / 2 &&
                cap.y - 12 <= PADDLE_Y + PADDLE_H / 2 &&
                Math.abs(cap.x - state.paddleX) <= state.paddleW / 2 + 14;
            if (hitPaddle) {
                applyPowerup(cap.key);
                state.capsules.splice(i, 1);
            } else if (cap.y > BOARD_H + 24) {
                state.capsules.splice(i, 1);
            }
        }

        // Update balls
        const speed = getBaseSpeed();
        const fireOn = state.effects.fire > 0;
        const survivingBalls = [];

        for (const ball of state.balls) {
            if (ball.docked) {
                ball.x = state.paddleX;
                ball.y = PADDLE_Y - PADDLE_H / 2 - BALL_R - 1;
                survivingBalls.push(ball);
                continue;
            }

            // Comet trail history
            ball.trail.push({ x: ball.x, y: ball.y });
            if (ball.trail.length > 8) ball.trail.shift();

            const hits = stepBallPhysics(ball, state.grid, dt, speed, fireOn);
            let brokeBrick = false;
            for (const h of hits) {
                if (h.kind === 'brick') {
                    shatterBrickCell(h.r, h.c, ball, false);
                    brokeBrick = true;
                } else if (h.kind === 'steel') {
                    playSteelClink();
                    ball.dryBounces++;
                } else if (h.kind === 'wall') {
                    ball.dryBounces++;
                }
            }
            if (brokeBrick) {
                ball.dryBounces = 0;
            } else if (ball.dryBounces > 22) {
                // Anti-trap smart sparkle nudge so a ball NEVER loops endlessly in an empty steel corner
                const ang = Math.atan2(ball.vx, -ball.vy) + (Math.random() < 0.5 ? 0.2 : -0.2);
                const nudged = enforceMinVerticalVelocity(Math.sin(ang) * speed, -Math.cos(ang) * speed, speed);
                ball.vx = nudged.vx;
                ball.vy = nudged.vy;
                ball.dryBounces = 0;
            }

            // Paddle collision
            const paddleTop = PADDLE_Y - PADDLE_H / 2;
            const paddleBot = PADDLE_Y + PADDLE_H / 2;
            if (
                ball.vy > 0 &&
                ball.y + BALL_R >= paddleTop &&
                ball.y - BALL_R <= paddleBot + 6 &&
                ball.x >= state.paddleX - state.paddleW / 2 - BALL_R &&
                ball.x <= state.paddleX + state.paddleW / 2 + BALL_R
            ) {
                ball.y = paddleTop - BALL_R - 0.5;
                ball.dryBounces = 0;
                state.combo = 0; // Reset combo per paddle catch

                if (state.effects.magnet > 0) {
                    ball.docked = true;
                    ball.vx = 0;
                    ball.vy = 0;
                    state.status = 'ready';
                    playPaddlePop();
                } else {
                    const vel = computePaddleBounce(ball.x, state.paddleX, state.paddleW, speed);
                    ball.vx = vel.vx;
                    ball.vy = vel.vy;
                    playPaddlePop();
                    spawnParticles(ball.x, paddleTop, getTheme().paddleTop, 5);
                }
            }

            if (ball.y - BALL_R <= BOARD_H + 8) {
                survivingBalls.push(ball);
            }
        }

        state.balls = survivingBalls;

        // Check Win / Life Loss
        if (state.status === 'playing') {
            if (state.remainingBreakable <= 0) {
                handleLevelWin();
            } else if (state.balls.length === 0) {
                handleLifeLoss();
            }
        }

        // Throttled HUD counter sync (10x/sec is plenty for smooth DOM numbers)
        const now = performance.now ? performance.now() : Date.now();
        if (now - state.lastHudSync > 100) {
            state.lastHudSync = now;
            syncHudNumbers();
        }
    }

    /* ── Crisp High-DPI Canvas Renderer ── */
    function renderCanvas(nowMs) {
        if (!ctx2d || !canvasEl) return;
        const ctx = ctx2d;
        const theme = getTheme();

        ctx.save();

        // Gentle screen-shake on Bomb / Prism bursts
        if (state.shakeTimer > 0 && !prefersReducedMotion()) {
            const mag = state.shakeTimer * 14;
            ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
        }

        // 1. Arena Backdrop Gradient
        const grad = ctx.createLinearGradient(0, 0, 0, BOARD_H);
        grad.addColorStop(0, theme.bgTop);
        grad.addColorStop(1, theme.bgBottom);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, BOARD_W, BOARD_H);

        // Optional twinkling starfield in Galaxy theme
        if (theme.starfield) {
            for (const st of starfield) {
                const alpha = 0.35 + 0.5 * Math.sin(nowMs * 0.003 + st.phase);
                ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
                ctx.beginPath();
                ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Subtle horizon divider under the brick zone
        ctx.strokeStyle = theme.arenaLine;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, GRID_H + 0.5);
        ctx.lineTo(BOARD_W, GRID_H + 0.5);
        ctx.stroke();

        // 2. Micro-Brick Grid (28 x 24)
        const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.007);
        const lowRemainingGlow = state.remainingBreakable > 0 && state.remainingBreakable <= 10;

        for (let r = 0; r < ROWS; r++) {
            const row = state.grid[r];
            for (let c = 0; c < COLS; c++) {
                const val = row[c];
                if (val === EMPTY) continue;

                const x = c * CELL;
                const y = r * CELL;

                if (val === STEEL) {
                    // Authentic brushed metallic steel corridor block (screenshot signature!)
                    ctx.fillStyle = theme.steelFill;
                    ctx.fillRect(x + 1, y + 1, CELL - 2, CELL - 2);
                    ctx.fillStyle = theme.steelHi;
                    ctx.fillRect(x + 1, y + 1, CELL - 2, 2);
                    ctx.fillRect(x + 1, y + 1, 2, CELL - 2);
                    ctx.fillStyle = theme.steelLo;
                    ctx.fillRect(x + 1, y + CELL - 3, CELL - 2, 2);
                    ctx.fillRect(x + CELL - 3, y + 1, 2, CELL - 2);
                    continue;
                }

                // Jewel / Special Brick
                const baseColor = getBrickColor(r, val, theme);
                ctx.fillStyle = baseColor;
                ctx.fillRect(x + 1, y + 1, CELL - 2, CELL - 2);

                // Top-left crystal gloss bevel
                ctx.fillStyle = 'rgba(255,255,255,0.28)';
                ctx.fillRect(x + 1, y + 1, CELL - 2, 2.2);
                ctx.fillStyle = 'rgba(0,0,0,0.22)';
                ctx.fillRect(x + 1, y + CELL - 3, CELL - 2, 2);

                if (val === ARMOR) {
                    ctx.fillStyle = theme.armorCore;
                    ctx.fillRect(x + 4, y + 4, CELL - 8, CELL - 8);
                } else if (val === GOLD) {
                    ctx.fillStyle = theme.goldHi;
                    ctx.globalAlpha = 0.55 + 0.45 * pulse;
                    ctx.fillRect(x + 4, y + 4, CELL - 8, CELL - 8);
                    ctx.globalAlpha = 1;
                } else if (val === BOMB) {
                    ctx.fillStyle = theme.bombCore;
                    ctx.beginPath();
                    ctx.arc(x + CELL / 2, y + CELL / 2, 3.3 + pulse * 1.1, 0, Math.PI * 2);
                    ctx.fill();
                } else if (val === PRISM) {
                    ctx.fillStyle = theme.prismCore;
                    ctx.beginPath();
                    ctx.moveTo(x + CELL / 2, y + 2.5);
                    ctx.lineTo(x + CELL - 2.5, y + CELL / 2);
                    ctx.lineTo(x + CELL / 2, y + CELL - 2.5);
                    ctx.lineTo(x + 2.5, y + CELL / 2);
                    ctx.closePath();
                    ctx.fill();
                }

                // Highlight last remaining <= 10 bricks so Mirna can easily spot & finish!
                if (lowRemainingGlow) {
                    ctx.strokeStyle = `rgba(254, 240, 138, ${(0.45 + 0.55 * pulse).toFixed(2)})`;
                    ctx.lineWidth = 1.5;
                    ctx.strokeRect(x + 1, y + 1, CELL - 2, CELL - 2);
                }
            }
        }

        // 3. 6-Bounce Interactive Laser Aim Guide (when a ball is docked ready to launch!)
        const dockedBall = state.balls.find(b => b.docked);
        if (dockedBall && (state.status === 'ready' || state.status === 'playing')) {
            const trace = traceAimLaser(dockedBall.x, dockedBall.y, state.aimDeg, state.grid, 6);
            const isSweetSpot = trace.hitBreakable || trace.reachedUpperOcean;
            ctx.save();
            ctx.strokeStyle = isSweetSpot ? 'rgba(52, 211, 153, 0.92)' : 'rgba(255, 255, 255, 0.62)';
            ctx.lineWidth = isSweetSpot ? 2.6 : 2;
            ctx.setLineDash([6, 6]);
            ctx.lineDashOffset = -(nowMs * 0.045);
            ctx.beginPath();
            trace.points.forEach((pt, idx) => {
                if (idx === 0) ctx.moveTo(pt.x, pt.y);
                else ctx.lineTo(pt.x, pt.y);
            });
            ctx.stroke();

            // Target dot at end of laser sight
            const endPt = trace.points[trace.points.length - 1];
            ctx.setLineDash([]);
            ctx.fillStyle = isSweetSpot ? '#34d399' : '#f8fafc';
            ctx.beginPath();
            ctx.arc(endPt.x, endPt.y, isSweetSpot ? 4.8 : 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // 4. Falling Power-Up Capsules
        for (const cap of state.capsules) {
            const meta = POWERUPS[cap.key];
            ctx.save();
            ctx.shadowColor = meta.glow;
            ctx.shadowBlur = 10;
            ctx.fillStyle = meta.color;
            drawRoundedRect(ctx, cap.x - 16, cap.y - 11, 32, 22, 11);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.6;
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.font = '13px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#ffffff';
            ctx.fillText(meta.icon, cap.x, cap.y + 1);
            ctx.restore();
        }

        // 5. Coral / Glowing Paddle
        const px = state.paddleX - state.paddleW / 2;
        const py = PADDLE_Y - PADDLE_H / 2;
        ctx.save();
        ctx.shadowColor = state.effects.magnet > 0 ? 'rgba(167, 139, 250, 0.85)'
            : state.effects.wide > 0 ? 'rgba(251, 191, 36, 0.75)'
            : theme.paddleGlow;
        ctx.shadowBlur = 14;
        ctx.fillStyle = state.effects.magnet > 0 ? '#a855f7'
            : state.effects.wide > 0 ? '#f59e0b'
            : theme.paddleFill;
        drawRoundedRect(ctx, px, py, state.paddleW, PADDLE_H, 7);
        ctx.fill();
        ctx.shadowBlur = 0;
        // Gloss top highlight on paddle
        ctx.fillStyle = theme.paddleTop;
        drawRoundedRect(ctx, px + 4, py + 2, state.paddleW - 8, 4, 3);
        ctx.fill();
        ctx.restore();

        // 6. Balls + Comet Trails
        const fireOn = state.effects.fire > 0;
        for (const b of state.balls) {
            // Trail
            if (!b.docked && b.trail.length > 1) {
                for (let i = 0; i < b.trail.length; i++) {
                    const t = b.trail[i];
                    const ratio = (i + 1) / b.trail.length;
                    ctx.fillStyle = fireOn
                        ? `rgba(251, 146, 60, ${(ratio * 0.45).toFixed(2)})`
                        : `rgba(255, 255, 255, ${(ratio * 0.28).toFixed(2)})`;
                    ctx.beginPath();
                    ctx.arc(t.x, t.y, BALL_R * ratio * 0.85, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            ctx.save();
            ctx.shadowColor = fireOn ? 'rgba(249, 115, 22, 0.95)' : theme.ballGlow;
            ctx.shadowBlur = fireOn ? 16 : 10;
            ctx.fillStyle = fireOn ? '#fde047' : theme.ballFill;
            ctx.beginPath();
            ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // 7. Shatter Particles
        for (const p of state.particles) {
            ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        }
        ctx.globalAlpha = 1;

        // 8. Floating Combo & Bonus Popups
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '900 13px Cairo, sans-serif';
        for (const pop of state.popups) {
            ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
            ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
            ctx.fillStyle = pop.color;
            ctx.fillText(pop.text, pop.x, pop.y);
        }
        ctx.globalAlpha = 1;

        ctx.restore();
    }

    function drawRoundedRect(ctx, x, y, w, h, r) {
        const rad = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + rad, y);
        ctx.lineTo(x + w - rad, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
        ctx.lineTo(x + w, y + h - rad);
        ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
        ctx.lineTo(x + rad, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
        ctx.lineTo(x, y + rad);
        ctx.quadraticCurveTo(x, y, x + rad, y);
        ctx.closePath();
    }

    function loop(ts) {
        if (!mounted) return;
        if (!lastTs) lastTs = ts;
        const dt = (ts - lastTs) / 1000;
        lastTs = ts;

        tick(dt);
        renderCanvas(ts);

        rafId = window.requestAnimationFrame(loop);
    }

    /* ── Pointer / Touch / Keyboard Controls ── */
    function canvasCoordsFromEvent(ev) {
        const rect = canvasEl.getBoundingClientRect();
        const scaleX = BOARD_W / Math.max(1, rect.width);
        const scaleY = BOARD_H / Math.max(1, rect.height);
        return {
            x: (ev.clientX - rect.left) * scaleX,
            y: (ev.clientY - rect.top) * scaleY
        };
    }

    function handlePointerDown(ev) {
        if (!canvasEl || state.paused || state.modalView) return;
        if (state.status === 'won' || state.status === 'lost') return;
        const pt = canvasCoordsFromEvent(ev);
        state.pointerActive = true;
        try { canvasEl.setPointerCapture(ev.pointerId); } catch (e) {}

        const docked = state.balls.some(b => b.docked);
        if (docked && pt.y < PADDLE_Y - 36) {
            // Aiming directly toward finger/mouse point above paddle!
            state.draggingAim = true;
            aimTowardPoint(pt.x, pt.y);
        } else {
            state.draggingAim = false;
            movePaddleTo(pt.x);
        }
    }

    function handlePointerMove(ev) {
        if (!canvasEl || state.paused || state.modalView) return;
        if (ev.pointerType === 'touch' && !state.pointerActive) return;
        const pt = canvasCoordsFromEvent(ev);
        const docked = state.balls.some(b => b.docked);

        if (state.pointerActive && state.draggingAim && docked) {
            aimTowardPoint(pt.x, pt.y);
        } else if (state.pointerActive || ev.pointerType === 'mouse') {
            if (docked && ev.pointerType === 'mouse' && pt.y < PADDLE_Y - 40 && !state.pointerActive) {
                aimTowardPoint(pt.x, pt.y);
            } else {
                movePaddleTo(pt.x);
            }
        }
    }

    function handlePointerUp(ev) {
        if (!state.pointerActive) return;
        const wasAiming = state.draggingAim;
        state.pointerActive = false;
        state.draggingAim = false;
        try { canvasEl.releasePointerCapture(ev.pointerId); } catch (e) {}

        // Releasing after aiming above the paddle launches cleanly along the laser sight!
        if (wasAiming && state.balls.some(b => b.docked)) {
            launchDockedBalls();
        }
    }

    function movePaddleTo(x) {
        const halfW = state.paddleW / 2;
        state.paddleX = Math.max(halfW + 4, Math.min(BOARD_W - halfW - 4, x));
    }

    function aimTowardPoint(x, y) {
        const dx = x - state.paddleX;
        const dy = Math.max(24, (PADDLE_Y - PADDLE_H / 2 - BALL_R) - y);
        const deg = (Math.atan2(dx, dy) * 180) / Math.PI;
        state.aimDeg = Math.max(-62, Math.min(62, deg));
    }

    function handleKeyDown(ev) {
        if (!mounted) return;
        if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
            state.keys.left = true;
            ev.preventDefault();
        } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
            state.keys.right = true;
            ev.preventDefault();
        } else if (ev.key === 'q' || ev.key === 'Q') {
            state.keys.aimLeft = true;
        } else if (ev.key === 'e' || ev.key === 'E') {
            state.keys.aimRight = true;
        } else if (ev.key === ' ' || ev.key === 'ArrowUp' || ev.key === 'Enter') {
            if (state.balls.some(b => b.docked)) {
                ev.preventDefault();
                launchDockedBalls();
            }
        } else if (ev.key === 'p' || ev.key === 'P') {
            togglePause();
        } else if (ev.key === 't' || ev.key === 'T') {
            toggleTurbo();
        }
    }

    function handleKeyUp(ev) {
        if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') state.keys.left = false;
        if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') state.keys.right = false;
        if (ev.key === 'q' || ev.key === 'Q') state.keys.aimLeft = false;
        if (ev.key === 'e' || ev.key === 'E') state.keys.aimRight = false;
    }

    /* ── UI Rendering & DOM Sync ── */
    function escapeHtml(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function getClearedPercentage() {
        if (state.totalBreakable <= 0) return 100;
        return Math.min(100, Math.round(((state.totalBreakable - state.remainingBreakable) / state.totalBreakable) * 100));
    }

    function togglePause() {
        if (state.status !== 'playing' && state.status !== 'ready') return;
        state.paused = !state.paused;
        syncOverlayAndHud(true);
    }

    function toggleTurbo() {
        state.turbo = !state.turbo;
        syncOverlayAndHud(true);
    }

    function setTheme(themeId) {
        if (!THEMES.some(t => t.id === themeId)) return;
        state.progress.themeId = themeId;
        saveProgress();
        syncControlsActiveState();
        showBannerToast(`🎨 سمة ${getTheme().name}`);
    }

    function setSpeedMode(modeId) {
        if (!SPEED_MODES.some(s => s.id === modeId)) return;
        state.progress.speedMode = modeId;
        saveProgress();
        rescaleAllBallSpeeds();
        syncControlsActiveState();
        const mode = SPEED_MODES.find(s => s.id === modeId);
        showBannerToast(`${mode.icon} سرعة اللعب: ${mode.label}`);
    }

    function openLevelsModal(open) {
        state.modalView = open ? 'levels' : null;
        renderLevelsModal();
    }

    function syncHudNumbers() {
        if (!containerEl) return;
        const pct = getClearedPercentage();
        const setTxt = (sel, txt) => {
            const el = containerEl.querySelector(sel);
            if (el && el.textContent !== txt) el.textContent = txt;
        };
        setTxt('#tb-score-val', toArabicDigits(state.score));
        setTxt('#tb-high-val', toArabicDigits(state.progress.highScore));
        setTxt('#tb-rem-val', toArabicDigits(state.remainingBreakable));
        setTxt('#tb-pct-val', toArabicDigits(pct) + '٪');
        setTxt('#tb-balls-val', toArabicDigits(state.balls.length));

        const heartsStr = '❤️'.repeat(state.hearts) + '🤍'.repeat(Math.max(0, START_HEARTS - state.hearts));
        setTxt('#tb-hearts-val', heartsStr);

        const bar = containerEl.querySelector('#tb-progress-fill');
        if (bar) bar.style.width = pct + '%';

        // Active power-up badges strip
        const fxWrap = containerEl.querySelector('#tb-active-fx');
        if (fxWrap) {
            const chips = [];
            if (state.effects.fire > 0) chips.push(`<span class="tb-fx-chip is-fire">🔥 ${toArabicDigits(Math.ceil(state.effects.fire))}ث</span>`);
            if (state.effects.wide > 0) chips.push(`<span class="tb-fx-chip is-wide">🛡️ ${toArabicDigits(Math.ceil(state.effects.wide))}ث</span>`);
            if (state.effects.magnet > 0) chips.push(`<span class="tb-fx-chip is-magnet">🧲 ${toArabicDigits(Math.ceil(state.effects.magnet))}ث</span>`);
            if (state.effects.slow > 0) chips.push(`<span class="tb-fx-chip is-slow">❄️ ${toArabicDigits(Math.ceil(state.effects.slow))}ث</span>`);
            const html = chips.join('');
            if (fxWrap.innerHTML !== html) fxWrap.innerHTML = html;
        }
    }

    function syncControlsActiveState() {
        if (!containerEl) return;
        containerEl.querySelectorAll('[data-tb-theme]').forEach(btn => {
            btn.classList.toggle('is-active', btn.dataset.tbTheme === state.progress.themeId);
        });
        containerEl.querySelectorAll('[data-tb-speed]').forEach(btn => {
            btn.classList.toggle('is-active', btn.dataset.tbSpeed === state.progress.speedMode);
        });
        const turboBtn = containerEl.querySelector('[data-tb-action="turbo"]');
        if (turboBtn) {
            turboBtn.classList.toggle('is-active', state.turbo);
            turboBtn.setAttribute('aria-pressed', String(state.turbo));
        }
        const pauseBtn = containerEl.querySelector('[data-tb-action="pause"]');
        if (pauseBtn) {
            pauseBtn.textContent = state.paused ? '▶️ استئناف' : '⏸️ إيقاف';
        }
        const launchBtn = containerEl.querySelector('[data-tb-action="launch"]');
        if (launchBtn) {
            const canLaunch = state.balls.some(b => b.docked);
            launchBtn.classList.toggle('is-ready', canLaunch);
        }
    }

    function syncOverlayAndHud(full = false) {
        if (!containerEl) return;
        const lvl = LEVELS[state.levelIndex];
        const titleEl = containerEl.querySelector('#tb-level-title');
        if (titleEl) titleEl.textContent = `${lvl.icon} المستوى ${toArabicDigits(lvl.id)}: ${lvl.name}`;
        const hintEl = containerEl.querySelector('#tb-level-hint');
        if (hintEl) hintEl.textContent = lvl.hint;

        syncHudNumbers();
        syncControlsActiveState();

        const overlay = containerEl.querySelector('#tb-stage-overlay');
        if (!overlay) return;

        if (state.status === 'won') {
            const hasNext = state.levelIndex + 1 < LEVELS.length;
            overlay.classList.remove('hidden');
            overlay.innerHTML = `
                <div class="tb-result-card is-win">
                    <div class="tb-result-stars">${'⭐'.repeat(state.starsEarnedThisRun)}${'☆'.repeat(3 - state.starsEarnedThisRun)}</div>
                    <h3>أبدعتِ يا بطلة! 🎉</h3>
                    <p>أكملتِ <strong>${escapeHtml(lvl.name)}</strong> بنجاح باهر وحصدتِ ${toArabicDigits(state.starsEarnedThisRun)} نجوم!</p>
                    <div class="tb-result-stats">
                        <div><span>النقاط</span><strong>${toArabicDigits(state.score)}</strong></div>
                        <div><span>أعلى سلسلة</span><strong>×${toArabicDigits(state.bestCombo)}</strong></div>
                    </div>
                    <div class="tb-result-actions">
                        ${hasNext ? `<button type="button" class="tb-btn tb-btn-primary" data-tb-action="next-level">المستوى التالي 🚀</button>` : ''}
                        <button type="button" class="tb-btn tb-btn-secondary" data-tb-action="restart-level">إعادة اللوحة 🔁</button>
                        <button type="button" class="tb-btn tb-btn-ghost" data-tb-action="open-levels">خريطة الأنفاق 🗺️</button>
                    </div>
                </div>
            `;
        } else if (state.status === 'lost') {
            overlay.classList.remove('hidden');
            overlay.innerHTML = `
                <div class="tb-result-card is-lose">
                    <div class="tb-result-stars">💫</div>
                    <h3>محاولة رائعة يا ميرنا!</h3>
                    <p>حطّمتِ <strong>${toArabicDigits(getClearedPercentage())}٪</strong> من اللوحة! هيا نجرب مجدداً وسننجح!</p>
                    <div class="tb-result-stats">
                        <div><span>النقاط</span><strong>${toArabicDigits(state.score)}</strong></div>
                        <div><span>أفضل رقم</span><strong>${toArabicDigits(state.progress.highScore)}</strong></div>
                    </div>
                    <div class="tb-result-actions">
                        <button type="button" class="tb-btn tb-btn-primary" data-tb-action="restart-level">العب مجدداً 🔥</button>
                        <button type="button" class="tb-btn tb-btn-ghost" data-tb-action="open-levels">تغيير المستوى 🗺️</button>
                    </div>
                </div>
            `;
        } else if (state.paused) {
            overlay.classList.remove('hidden');
            overlay.innerHTML = `
                <div class="tb-result-card">
                    <div class="tb-result-stars">⏸️</div>
                    <h3>استراحة قصيرة</h3>
                    <p>الكرة بانتظاركِ لتكملي تحطيم المكعبات!</p>
                    <div class="tb-result-actions">
                        <button type="button" class="tb-btn tb-btn-primary" data-tb-action="pause">متابعة اللعب ▶️</button>
                        <button type="button" class="tb-btn tb-btn-secondary" data-tb-action="restart-level">إعادة اللوحة 🔁</button>
                    </div>
                </div>
            `;
        } else {
            overlay.classList.add('hidden');
            if (full) overlay.innerHTML = '';
        }
    }

    function renderLevelsModal() {
        const host = containerEl && containerEl.querySelector('#tb-levels-modal');
        if (!host) return;
        if (state.modalView !== 'levels') {
            host.classList.add('hidden');
            host.innerHTML = '';
            return;
        }
        host.classList.remove('hidden');
        const cards = LEVELS.map((lvl, idx) => {
            const stars = state.progress.bestStarsByLevel[lvl.id] || 0;
            const unlocked = lvl.id <= state.progress.unlockedLevel;
            const current = idx === state.levelIndex;
            return `
                <button type="button" class="tb-lvl-card ${current ? 'is-current' : ''} ${unlocked ? '' : 'is-locked'}"
                    data-tb-select-level="${idx}" ${unlocked ? '' : 'disabled'}>
                    <div class="tb-lvl-head">
                        <span class="tb-lvl-ico">${lvl.icon}</span>
                        <span class="tb-lvl-num">المستوى ${toArabicDigits(lvl.id)}</span>
                    </div>
                    <div class="tb-lvl-name">${escapeHtml(lvl.name)}</div>
                    <div class="tb-lvl-badge">${escapeHtml(lvl.badge)}</div>
                    <div class="tb-lvl-stars">${unlocked ? ('⭐'.repeat(stars) + '☆'.repeat(3 - stars)) : '🔒 يُفتح بعد الفوز'}</div>
                </button>
            `;
        }).join('');

        host.innerHTML = `
            <div class="tb-modal-panel" role="dialog" aria-modal="true" aria-label="اختيار لوحة النفق">
                <div class="tb-modal-top">
                    <h3>🗺️ عوالم نفق المكعبات (٨ لوحات فنية)</h3>
                    <button type="button" class="tb-icon-pill" data-tb-action="close-levels" aria-label="إغلاق">✕</button>
                </div>
                <div class="tb-lvl-grid">${cards}</div>
            </div>
        `;
    }

    function renderShell() {
        if (!containerEl) return;
        const themeButtons = THEMES.map(t => `
            <button type="button" class="tb-chip-btn" data-tb-theme="${t.id}">
                <span>${t.icon}</span><span>${escapeHtml(t.name)}</span>
            </button>
        `).join('');

        const speedButtons = SPEED_MODES.map(s => `
            <button type="button" class="tb-chip-btn" data-tb-speed="${s.id}" title="${escapeHtml(s.desc)}">
                <span>${s.icon}</span><span>${escapeHtml(s.label)}</span>
            </button>
        `).join('');

        const legendHtml = [
            { icon: '✨', name: 'منشور الانقسام', desc: 'يقسم الكرة لاثنتين داخل النفق!' },
            { icon: '💥', name: 'نجمة التفجير', desc: 'تفجّر ٩ مكعبات حولها بسلسلة!' },
            { icon: '🎁', name: 'مكعب الكنز', desc: 'يُسقط قوة خارقة مضمونة!' },
            { icon: '⬜', name: 'جدار فولاذي', desc: 'يرتدّ عنه الكرة لتسلك النفق!' }
        ].map(item => `
            <div class="tb-legend-item">
                <span class="tb-legend-ico">${item.icon}</span>
                <div><strong>${item.name}</strong><small>${item.desc}</small></div>
            </div>
        `).join('');

        containerEl.innerHTML = `
            <div class="tb-app">
                <!-- Sleek Top Studio Bar -->
                <header class="tb-topbar">
                    <div class="tb-topbar-start">
                        <button type="button" class="tb-exit-btn" data-tb-action="exit">
                            <span>🏠</span><span>الأكاديمية</span>
                        </button>
                        <div class="tb-brand-block">
                            <h1 class="tb-title" id="tb-level-title">🕳️ نفق المكعبات المضيء</h1>
                            <p class="tb-subtitle" id="tb-level-hint"></p>
                        </div>
                    </div>

                    <div class="tb-topbar-actions">
                        <button type="button" class="tb-pill-btn" data-tb-action="open-levels">🗺️ اللوحات (٨)</button>
                        <button type="button" class="tb-pill-btn" data-tb-action="turbo" aria-pressed="false">⚡ تسريع ×٢</button>
                        <button type="button" class="tb-pill-btn" data-tb-action="pause">⏸️ إيقاف</button>
                        <button type="button" class="tb-pill-btn" data-tb-action="restart-level" title="إعادة اللوحة">🔁</button>
                    </div>
                </header>

                <!-- Main Responsive Stage + Side Control Deck -->
                <div class="tb-workspace">
                    <!-- Canvas Playfield Column -->
                    <div class="tb-stage-col">
                        <div class="tb-hud-strip">
                            <div class="tb-stat"><span class="tb-stat-lbl">النقاط</span><strong id="tb-score-val">٠</strong></div>
                            <div class="tb-stat"><span class="tb-stat-lbl">المتبقي</span><strong id="tb-rem-val">٠</strong></div>
                            <div class="tb-stat"><span class="tb-stat-lbl">الكرات</span><strong id="tb-balls-val">١</strong></div>
                            <div class="tb-stat is-hearts"><span class="tb-stat-lbl">القلوب</span><strong id="tb-hearts-val">❤️❤️❤️</strong></div>
                            <div class="tb-stat is-best"><span class="tb-stat-lbl">الأعلى</span><strong id="tb-high-val">٠</strong></div>
                        </div>

                        <div class="tb-progress-wrap" aria-label="نسبة إنجاز اللوحة">
                            <div class="tb-progress-track"><div class="tb-progress-fill" id="tb-progress-fill"></div></div>
                            <span class="tb-progress-pct" id="tb-pct-val">٠٪</span>
                        </div>

                        <div class="tb-canvas-frame">
                            <canvas id="tb-canvas" class="tb-canvas" width="${BOARD_W}" height="${BOARD_H}" aria-label="ساحة لعبة نفق المكعبات"></canvas>
                            <div id="tb-active-fx" class="tb-active-fx" aria-live="polite"></div>
                            <div id="tb-banner-toast" class="tb-banner-toast" aria-live="polite"></div>
                            <div id="tb-stage-overlay" class="tb-stage-overlay hidden"></div>
                        </div>

                        <!-- Responsive Touch / Arcade Action Pad -->
                        <div class="tb-touch-deck">
                            <button type="button" class="tb-pad-btn" data-tb-hold="left" aria-label="تحريك المضرب يساراً">◀</button>
                            <button type="button" class="tb-aim-nudge" data-tb-action="aim-left" aria-label="إمالة التصويب يساراً" title="توجيه الليزر يساراً">↺</button>
                            <button type="button" class="tb-launch-btn is-ready" data-tb-action="launch">🚀 أطلقي الكرة</button>
                            <button type="button" class="tb-aim-nudge" data-tb-action="aim-right" aria-label="إمالة التصويب يميناً" title="توجيه الليزر يميناً">↻</button>
                            <button type="button" class="tb-pad-btn" data-tb-hold="right" aria-label="تحريك المضرب يميناً">▶</button>
                        </div>
                    </div>

                    <!-- Side Atelier Control & Legend Deck -->
                    <aside class="tb-side-deck" aria-label="إعدادات اللعبة ودليل القوى">
                        <section class="tb-card">
                            <h2 class="tb-card-title">🎨 اختاري ألوان اللوحة</h2>
                            <div class="tb-chip-grid">${themeButtons}</div>
                        </section>

                        <section class="tb-card">
                            <h2 class="tb-card-title">⏱️ سرعة الكرة</h2>
                            <div class="tb-chip-grid is-three">${speedButtons}</div>
                        </section>

                        <section class="tb-card">
                            <h2 class="tb-card-title">✨ أسرار المكعبات</h2>
                            <div class="tb-legend-list">${legendHtml}</div>
                        </section>

                        <section class="tb-card is-tip">
                            <h2 class="tb-card-title">💡 سرّ البطلات</h2>
                            <p>حرّكي المضرب أو اسحبي بإصبعكِ فوق الشاشة حتى يتحوّل شعاع التصويب إلى <strong>الأخضر المضيء</strong> داخل النفق، ثم أطلقي الكرة لتنفجر الشلالات!</p>
                        </section>
                    </aside>
                </div>

                <!-- Levels Selector Modal -->
                <div id="tb-levels-modal" class="tb-levels-modal hidden"></div>
            </div>
        `;

        canvasEl = containerEl.querySelector('#tb-canvas');
        setupHiDpiCanvas();
        bindEvents();
    }

    function setupHiDpiCanvas() {
        if (!canvasEl) return;
        const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
        canvasEl.width = Math.round(BOARD_W * dpr);
        canvasEl.height = Math.round(BOARD_H * dpr);
        ctx2d = canvasEl.getContext('2d');
        if (ctx2d) {
            ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
    }

    function handleClick(ev) {
        const themeBtn = ev.target.closest('[data-tb-theme]');
        if (themeBtn) { setTheme(themeBtn.dataset.tbTheme); return; }

        const speedBtn = ev.target.closest('[data-tb-speed]');
        if (speedBtn) { setSpeedMode(speedBtn.dataset.tbSpeed); return; }

        const lvlBtn = ev.target.closest('[data-tb-select-level]');
        if (lvlBtn && !lvlBtn.disabled) {
            loadLevel(parseInt(lvlBtn.dataset.tbSelectLevel, 10), false);
            openLevelsModal(false);
            return;
        }

        const actEl = ev.target.closest('[data-tb-action]');
        if (!actEl) return;
        const act = actEl.dataset.tbAction;

        if (act === 'exit') {
            if (typeof app !== 'undefined' && typeof app.exitTunnelBreaker === 'function') app.exitTunnelBreaker();
            else if (typeof app !== 'undefined' && typeof app.goHome === 'function') app.goHome();
        } else if (act === 'launch') {
            launchDockedBalls();
        } else if (act === 'pause') {
            togglePause();
        } else if (act === 'turbo') {
            toggleTurbo();
        } else if (act === 'restart-level') {
            loadLevel(state.levelIndex, false);
        } else if (act === 'next-level') {
            loadLevel(Math.min(LEVELS.length - 1, state.levelIndex + 1), true);
        } else if (act === 'open-levels') {
            openLevelsModal(true);
        } else if (act === 'close-levels') {
            openLevelsModal(false);
        } else if (act === 'aim-left') {
            state.aimDeg = Math.max(-62, state.aimDeg - 6);
        } else if (act === 'aim-right') {
            state.aimDeg = Math.min(62, state.aimDeg + 6);
        }
    }

    function bindEvents() {
        containerEl.addEventListener('click', handleClick);

        if (canvasEl) {
            canvasEl.addEventListener('pointerdown', handlePointerDown);
            canvasEl.addEventListener('pointermove', handlePointerMove);
            canvasEl.addEventListener('pointerup', handlePointerUp);
            canvasEl.addEventListener('pointercancel', handlePointerUp);
        }

        // Hold-to-steer mobile arcade pad buttons
        containerEl.querySelectorAll('[data-tb-hold]').forEach(btn => {
            const dir = btn.dataset.tbHold;
            const start = (e) => { e.preventDefault(); state.keys[dir] = true; };
            const stop = () => { state.keys[dir] = false; };
            btn.addEventListener('pointerdown', start);
            btn.addEventListener('pointerup', stop);
            btn.addEventListener('pointerleave', stop);
            btn.addEventListener('pointercancel', stop);
        });

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
    }

    /* ── Public Lifecycle API ── */
    function init(container, initialLevelIndex = 0) {
        cleanup();
        containerEl = container || (typeof document !== 'undefined' ? document.getElementById('tunnel-breaker-container') : null);
        if (!containerEl) return;
        mounted = true;
        loadProgress();
        renderShell();
        loadLevel(initialLevelIndex, false);
        lastTs = 0;
        if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
            rafId = window.requestAnimationFrame(loop);
        }
    }

    function cleanup() {
        mounted = false;
        if (rafId !== null && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
            window.cancelAnimationFrame(rafId);
        }
        rafId = null;
        state.keys = { left: false, right: false, aimLeft: false, aimRight: false };
        state.pointerActive = false;
        state.draggingAim = false;
        if (typeof window !== 'undefined') {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        }
        if (containerEl) {
            containerEl.removeEventListener('click', handleClick);
        }
        canvasEl = null;
        ctx2d = null;
    }

    function getState() {
        return {
            levelIndex: state.levelIndex,
            levelId: LEVELS[state.levelIndex].id,
            status: state.status,
            score: state.score,
            hearts: state.hearts,
            totalBreakable: state.totalBreakable,
            remainingBreakable: state.remainingBreakable,
            ballsCount: state.balls.length,
            themeId: state.progress.themeId,
            speedMode: state.progress.speedMode,
            turbo: state.turbo,
            paused: state.paused,
            paddleX: state.paddleX,
            aimDeg: state.aimDeg,
            highScore: state.progress.highScore,
            unlockedLevel: state.progress.unlockedLevel
        };
    }

    const api = {
        COLS, ROWS, CELL, BOARD_W, BOARD_H, GRID_H, PADDLE_Y, BALL_R,
        EMPTY, BRICK, ARMOR, GOLD, BOMB, PRISM, STEEL,
        LEVELS, THEMES, SPEED_MODES, POWERUPS,
        isBreakable,
        buildLevelGrid,
        enforceMinVerticalVelocity,
        computePaddleBounce,
        stepBallPhysics,
        traceAimLaser,
        cleanProgress,
        init,
        cleanup,
        loadLevel,
        launchDockedBalls,
        setTheme,
        setSpeedMode,
        toggleTurbo,
        togglePause,
        applyPowerup,
        getState
    };

    if (typeof window !== 'undefined') window.TunnelBreaker = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    return api;
})();
