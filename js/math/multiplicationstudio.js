/* ==========================================================================
   Mirna's Magical Multiplication Kingdom (مَمْلَكَةُ جَداوِلِ الضَّرْبِ السِّحْرِيَّة ١ ← ١٠)
   Inspired by Elite Global Academies (Montessori, Waldorf, Singapore Math,
   Japanese Musical Call-and-Response):
     1. 10 Living Storybook Worlds (Tables 1..10) with Concrete Visual Slider,
        Calm Speech-Synchronized "Listen & Repeat" Lesson, Full 10-Row Living
        Table Board, Floating Bubble Pop Game & Active-Recall Numpad
     2. Waldorf Ones-Digit Pattern & Star Mandala Weaver (Calm Step-by-Step
        Guided Weaving with Visual Tens/Ones Split & Animated Golden Thread)
     3. Interactive 10-Finger Folding Trick Studio for Table 9
     4. Multiplication Memory Match Flip-Cards (Unique-Product Guaranteed!)
   100% Pure Arabic UI — Zero Scary Algebra, Zero Bidi Bugs, Zero Foreign Words.
   ========================================================================== */

const MultiplicationStudio = (function () {
    'use strict';

    const STORAGE_KEY = 'mirna_multiplication_worlds_v2';
    const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

    function toArabicDigits(value) {
        return String(value).replace(/\d/g, d => AR_DIGITS[Number(d)]);
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    /* ── IRONCLAD LTR EQUATION RENDERER (NEVER SCRAMBLES IN RTL!) ────────── */
    function renderEquationHTML(a, b, resultText) {
        const res = resultText === undefined || resultText === null ? '?' : String(resultText);
        const isBlank = res === '?';
        return `<div class="mw-eq-pill" dir="ltr">` +
            `<span class="mw-eq-a">${Number(a)}</span>` +
            `<span class="mw-eq-op">×</span>` +
            `<span class="mw-eq-b">${Number(b)}</span>` +
            `<span class="mw-eq-eq">=</span>` +
            `<span class="${isBlank ? 'mw-eq-blank' : 'mw-eq-res'}">${escapeHtml(res)}</span>` +
            `</div>`;
    }

    /* ── ALL 10 LIVING STORYBOOK WORLDS (TABLES 1..10) ───────────────────── */
    const WORLDS = [
        {
            n: 1, icon: '🪞', itemIcon: '✨', groupUnit: 'مِرْآة',
            name: 'جَزيرَةُ المِرْآةِ السِّحْرِيَّة',
            short: 'كُلُّ رَقْمٍ يَرى نَفْسَهُ كَما هُوَ',
            secret: 'الضَّرْبُ فِي ١ مِثْلُ المِرْآةِ تَماماً: أَيُّ عَدَدٍ يَبْقى كَما هُوَ!',
            mandalaNote: 'جَدْوَلُ ١ يَمْشي خُطْوَةً خُطْوَةً حَوْلَ الدّائِرَةِ الكامِلَةِ (١، ٢، ٣... ٠)!',
            patternRule: 'نَواتِجُ جَدْوَلِ ١ تَزيدُ واحِداً كُلَّ مَرَّةٍ، فَيَمْشي الخَيْطُ بِالتَّرْتيبِ حَوْلَ الدّائِرَةِ كُلِّها!',
            accent: '#0f766e', border: '#99d5cc', bg: 'linear-gradient(155deg, #fffdf9, #e6f7f4)'
        },
        {
            n: 2, icon: '🍒', itemIcon: '🍒', groupUnit: 'غُصْن كَرَز',
            name: 'بُسْتانُ الكَرَزِ التَّوْأَم',
            short: 'كَرَزَتانِ فِي كُلِّ غُصْنٍ',
            secret: 'الضَّرْبُ فِي ٢ يَعْني جَمْعَ العَدَدِ مَعَ تَوْأَمِهِ! مِثْل: ٦ + ٦ = ١٢.',
            mandalaNote: 'جَدْوَلُ ٢ يَزورُ الأَرْقامَ الزَّوْجِيَّةَ فَقَط (٢، ٤، ٦، ٨، ٠) وَيَرْسُمُ شَكْلاً خُماسِيّاً ذَهَبِيّاً!',
            patternRule: 'نَواتِجُ جَدْوَلِ ٢ تَنْتَهي دائِماً بِرَقْمٍ زَوْجِيٍّ (2، 4، 6، 8، 0) وَتَتَكَرَّرُ مَرَّتَيْنِ — مستحيل أَنْ يَنْتَهِيَ بِرَقْمٍ فَرْدِيّ!',
            accent: '#be123c', border: '#f4b4c2', bg: 'linear-gradient(155deg, #fffdf9, #ffeef2)'
        },
        {
            n: 3, icon: '🍀', itemIcon: '🍀', groupUnit: 'زَهْرَة نَفَل',
            name: 'غابَةُ أَوْراقِ النَّفَل',
            short: '٣ وَرَقاتٍ فِي كُلِّ زَهْرَةٍ',
            secret: 'اِقْفِزي ثَلاثَ خُطُواتٍ هادِئَةٍ كُلَّ مَرَّةٍ: ٣، ٦، ٩، ١٢، ١٥، ١٨...',
            mandalaNote: 'مُذْهِل! جَدْوَلُ ٣ يَزورُ كُلَّ الأَرْقامِ العَشَرَةِ فَيَنْسِجُ نَجْمَةً عُشارِيَّةً رائِعَةً!',
            patternRule: 'جَدْوَلُ ٣ يَقْفِزُ ٣ خُطُواتٍ عَلى الدّائِرَةِ كُلَّ مَرَّةٍ، فَيَزورُ جَميعَ الأَرْقامِ وَيَرْسُمُ نَجْمَةً مِن ١٠ رُؤوس!',
            accent: '#15803d', border: '#a7dfb8', bg: 'linear-gradient(155deg, #fffdf9, #e9f9ee)'
        },
        {
            n: 4, icon: '🦋', itemIcon: '🦋', groupUnit: 'حَديقَة فَراشات',
            name: 'وادي الفَراشاتِ السِّحْرِيّ',
            short: '٤ أَجْنِحَةٍ لِكُلِّ فَراشَةٍ',
            secret: 'سِرُّ جَدْوَلِ ٤ السَّهْلُ: ضاعِفي العَدَدَ مَرَّةً، ثُمَّ ضاعِفيهِ مَرَّةً ثانِيَةً!',
            mandalaNote: 'رائِع! جَدْوَلُ ٤ يَرْسُمُ نَجْمَةً خُماسِيَّةً ذَهَبِيَّةً (⭐) مِنَ الأَرْقامِ الزَّوْجِيَّةِ فَقَط!',
            patternRule: 'انْظُري لِلسِّحْرِ! آحادُ جَدْوَلِ ٤ هِيَ دائِماً (4 → 8 → 2 → 6 → 0) ثُمَّ تَتَكَرَّرُ نَفْسُها تَماماً فَتَرْسُمُ نَجْمَةً خُماسِيَّةً ⭐ — مستحيل أَنْ يَنْتَهِيَ بِرَقْمٍ فَرْدِيّ!',
            accent: '#0284c7', border: '#a4d7f5', bg: 'linear-gradient(155deg, #fffdf9, #e8f5fe)'
        },
        {
            n: 5, icon: '⭐', itemIcon: '⭐', groupUnit: 'سَحابَة نُجوم',
            name: 'سَماءُ النُّجومِ الخُماسِيَّة',
            short: '٥ رُؤوسٍ فِي كُلِّ نَجْمَةٍ',
            secret: 'مِثْلُ قَفَزاتِ السّاعَةِ: ٥، ١٠، ١٥، ٢٠... يَنْتَهي دائِماً بِـ ٥ أَوْ ٠!',
            mandalaNote: 'جَدْوَلُ ٥ يَرْسُمُ خَطّاً مُسْتَقيماً يَقْفِزُ ذَهاباً وَإِياباً بَيْنَ ٥ وَ ٠ فَقَط!',
            patternRule: 'أَسْهَلُ نَمَطٍ فِي العالَمِ! كُلُّ نَواتِجِ جَدْوَلِ ٥ تَنْتَهي بِـ (5) أَوْ (0) فَقَط، لِذلِكَ يَتَحَرَّكُ الخَيْطُ بَيْنَ 5 وَ 0 فَقَط!',
            accent: '#c97d14', border: '#edd08c', bg: 'linear-gradient(155deg, #fffdf9, #fef7df)'
        },
        {
            n: 6, icon: '🐝', itemIcon: '🐝', groupUnit: 'خَلِيَّة عَسَل',
            name: 'مَمْلَكَةُ النَّحْلِ السُّداسِيَّة',
            short: '٦ نَحْلاتٍ فِي كُلِّ خَلِيَّةٍ',
            secret: 'جَدْوَلُ ٦ يَزيدُ بِـ ٦ كُلَّ خَلِيَّةٍ: ٦، ١٢، ١٨، ٢٤، ٣٠، ٣٦...',
            mandalaNote: 'اِكْتِشافٌ عَبْقَرِيّ! جَدْوَلُ ٦ يَرْسُمُ نَفْسَ النَّجْمَةِ الخُماسِيَّةِ لِجَدْوَلِ ٤ بِالاتِّجاهِ المُعاكِس!',
            patternRule: 'آحادُ جَدْوَلِ ٦ زَوْجِيَّةٌ دائِماً (6 → 2 → 8 → 4 → 0) وَتَتَكَرَّرُ مَرَّتَيْنِ فَتَرْسُمُ نَجْمَةً خُماسِيَّةً ذَهَبِيَّةً ⭐!',
            accent: '#b45309', border: '#f0cb8b', bg: 'linear-gradient(155deg, #fffdf9, #fef3dc)'
        },
        {
            n: 7, icon: '🌈', itemIcon: '🌟', groupUnit: 'قَوْس قُزَح',
            name: 'عالَمُ أَلْوانِ الطَّيْفِ السَّبْعَة',
            short: '٧ أَلْوانٍ فِي كُلِّ قَوْسِ قُزَح',
            secret: 'قَوْسُ قُزَح يَحْمِلُ ٧ أَلْوانٍ: ٧، ١٤، ٢١، ٢٨، ٣٥، ٤٢، ٤٩، ٥٦، ٦٣، ٧٠!',
            mandalaNote: 'سِحْرٌ حَقيقِيّ! جَدْوَلُ ٧ يَنْسِجُ نَفْسَ النَّجْمَةِ العُشارِيَّةِ لِجَدْوَلِ ٣ تَماماً بِالعَكْس!',
            patternRule: 'جَدْوَلُ ٧ يَزورُ كُلَّ الأَرْقامِ العَشَرَةِ بِعَكْسِ اتِّجاهِ جَدْوَلِ ٣ (7، 4، 1، 8، 5، 2، 9، 6، 3، 0) فَيَنْسِجُ نَجْمَةً عُشارِيَّةً كامِلَةً!',
            accent: '#9333ea', border: '#d8b4fe', bg: 'linear-gradient(155deg, #fffdf9, #f5ecfe)'
        },
        {
            n: 8, icon: '🐙', itemIcon: '🐚', groupUnit: 'أُخْطُبوط مائِي',
            name: 'أَعْماقُ الأُخْطُبوطِ المائِيّ',
            short: '٨ أَذْرُعٍ لِكُلِّ أُخْطُبوطٍ',
            secret: 'جَدْوَلُ ٨ هُوَ ضِعْفُ جَدْوَلِ ٤ تَماماً: ٨، ١٦، ٢٤، ٣٢، ٤٠، ٤٨، ٥٦، ٦٤!',
            mandalaNote: 'مُدْهِش! جَدْوَلُ ٨ يَرْسُمُ نَفْسَ الشَّكْلِ الخُماسِيِّ لِجَدْوَلِ ٢ بِالعَكْس!',
            patternRule: 'لاحِظي السِّرَّ السَّهْلَ: آحادُ جَدْوَلِ ٨ تَنْقُصُ ٢ كُلَّ مَرَّةٍ (8 → 6 → 4 → 2 → 0) وَتَتَكَرَّرُ مَرَّتَيْنِ — لا يَنْتَهي بِرَقْمٍ فَرْدِيٍّ أَبَداً!',
            accent: '#0e7490', border: '#9adbe6', bg: 'linear-gradient(155deg, #fffdf9, #e5f7fa)'
        },
        {
            n: 9, icon: '🖐️', itemIcon: '🌸', groupUnit: 'سِحْرُ الأَصابِع',
            name: 'سِحْرُ الأَصابِعِ العَشَرَة',
            short: 'خُدْعَةُ اليَدَيْنِ لِجَدْوَلِ ٩',
            secret: 'اِثْني الإِصْبَعَ رَقْمَ العَدَدِ: الأَصابِعُ عَلى اليَسارِ هِيَ العَشَراتُ، وَعَلى اليَمينِ هِيَ الآحادُ!',
            mandalaNote: 'جَدْوَلُ ٩ يَدورُ حَوْلَ الدّائِرَةِ بِالعَكْسِ خُطْوَةً خُطْوَةً: ٩، ٨، ٧، ٦، ٥، ٤، ٣، ٢، ١، ٠!',
            patternRule: 'أَجْمَلُ نَمَطٍ: في جَدْوَلِ ٩ يَنْقُصُ رَقْمُ الآحادِ واحِداً كُلَّ مَرَّةٍ (9، 8، 7، 6...) بَيْنَما تَزيدُ العَشَراتُ واحِداً!',
            accent: '#d95d39', border: '#f4b5a2', bg: 'linear-gradient(155deg, #fffdf9, #feefe9)'
        },
        {
            n: 10, icon: '👑', itemIcon: '💎', groupUnit: 'صُنْدوق جَواهِر',
            name: 'قَلْعَةُ العَشَراتِ الذَّهَبِيَّة',
            short: '١٠ جَواهِرَ فِي كُلِّ صُنْدوقٍ',
            secret: 'أَسْهَلُ سِرٍّ فِي العالَمِ: أَضيفي صِفْراً ذَهَبِيّاً عَلى يَمينِ العَدَدِ فَقَط!',
            mandalaNote: 'جَدْوَلُ ١٠ يَبْقى دائِماً عِنْدَ النُّقْطَةِ الذَّهَبِيَّةِ ٠ لأَنَّ آحادَهُ دائِماً صِفْر!',
            patternRule: 'كُلُّ نَواتِجِ جَدْوَلِ ١٠ تَنْتَهي بِالصِّفْرِ دائِماً (10، 20، 30...) لِذلِكَ يَثْبُتُ الخَيْطُ عِنْدَ النُّقْطَةِ (0)!',
            accent: '#1d4e89', border: '#adc9ee', bg: 'linear-gradient(155deg, #fffdf9, #eaf2fd)'
        }
    ];

    const WORLD_MAP = Object.fromEntries(WORLDS.map(w => [w.n, w]));

    /* ── PURE MATHEMATICAL & PACING HELPERS (EXPORTED FOR UNIT TESTS) ────── */
    function splitProductDigits(product) {
        const p = Math.max(0, Math.round(Number(product) || 0));
        const ones = p % 10;
        const tensPrefix = p >= 10 ? Math.floor(p / 10) : null;
        return { product: p, tensPrefix, ones };
    }

    function getPacingTimings(speedMode) {
        if (speedMode === 'normal') {
            return {
                mode: 'normal',
                ttsRate: 0.92,
                songListenMinMs: 1650,
                songRepeatMs: 1500,
                mandalaStepMinMs: 1650,
                mandalaObserveMs: 1150
            };
        }
        // Default: 'slow' — calm, child-friendly pedagogical pacing!
        return {
            mode: 'slow',
            ttsRate: 0.85,
            songListenMinMs: 2250,
            songRepeatMs: 2600,
            mandalaStepMinMs: 2350,
            mandalaObserveMs: 1750
        };
    }

    function computeStarMandalaPoints(tableNum, stepCount) {
        const n = Math.max(1, Math.min(10, Math.round(Number(tableNum) || 1)));
        const steps = Math.max(0, Math.min(10, Math.round(stepCount === undefined ? 10 : Number(stepCount))));
        const cx = 190, cy = 190, r = 142;

        const nodes = [];
        for (let d = 0; d <= 9; d++) {
            const angle = (-Math.PI / 2) + (d * 2 * Math.PI / 10);
            nodes.push({
                digit: d,
                x: Number((cx + r * Math.cos(angle)).toFixed(1)),
                y: Number((cy + r * Math.sin(angle)).toFixed(1))
            });
        }

        const sequence = [];
        for (let k = 1; k <= 10; k++) {
            const product = n * k;
            sequence.push({ step: k, product, digit: product % 10 });
        }

        // Segments start from 0 -> (n*1 % 10) -> (n*2 % 10) ... up to stepCount
        const segments = [];
        let prevDigit = 0;
        for (let i = 0; i < steps; i++) {
            const cur = sequence[i];
            segments.push({
                from: prevDigit,
                to: cur.digit,
                x1: nodes[prevDigit].x,
                y1: nodes[prevDigit].y,
                x2: nodes[cur.digit].x,
                y2: nodes[cur.digit].y,
                step: cur.step,
                product: cur.product
            });
            prevDigit = cur.digit;
        }
        return { tableNum: n, cx, cy, r, nodes, sequence, segments };
    }

    function computeNineFingers(factor) {
        const f = Math.max(1, Math.min(10, Math.round(Number(factor) || 1)));
        const tens = f - 1;
        const ones = 10 - f;
        return {
            factor: f,
            bentFinger: f,
            tens,
            ones,
            product: tens * 10 + ones
        };
    }

    function generateBubbleChoices(correct, tableNum, rng) {
        const rand = typeof rng === 'function' ? rng : Math.random;
        const n = Math.max(1, Math.min(10, Number(tableNum) || 2));
        const set = new Set([correct]);
        const candidates = [
            correct + n,
            correct - n,
            correct + 2 * n,
            correct - 2 * n,
            correct + 1,
            correct - 1,
            correct + 2,
            correct + 10,
            correct - 10
        ].filter(v => v >= 1 && v <= 100 && v !== correct);

        for (const c of candidates) {
            if (set.size >= 4) break;
            set.add(c);
        }
        let d = 3;
        while (set.size < 4) {
            if (correct + d <= 100) set.add(correct + d);
            else if (correct - d >= 1) set.add(correct - d);
            d++;
        }
        const arr = Array.from(set);
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(rand() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    function buildMemoryDeck(filterKey, rng) {
        const rand = typeof rng === 'function' ? rng : Math.random;
        let tables;
        if (filterKey === 'easy') tables = [1, 2, 5, 10];
        else if (filterKey === 'mid') tables = [3, 4, 9];
        else if (filterKey === 'hard') tables = [6, 7, 8];
        else {
            const num = Number(filterKey);
            tables = (num >= 1 && num <= 10) ? [num] : [2, 3, 4, 5];
        }

        const pool = [];
        for (const a of tables) {
            for (let b = 2; b <= 9; b++) {
                pool.push({ a, b, product: a * b });
            }
        }
        for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(rand() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
        }

        // Pick 6 pairs with STRICTLY UNIQUE products so every equation matches ONE answer card!
        const picked = [];
        const usedProducts = new Set();
        for (const item of pool) {
            if (picked.length >= 6) break;
            if (!usedProducts.has(item.product)) {
                usedProducts.add(item.product);
                picked.push(item);
            }
        }

        const deck = [];
        picked.forEach((p, idx) => {
            const pairId = `p${idx}`;
            deck.push({ uid: `${pairId}_eq`, pairId, kind: 'eq', a: p.a, b: p.b, label: `${p.a} × ${p.b}`, product: p.product });
            deck.push({ uid: `${pairId}_ans`, pairId, kind: 'ans', a: p.a, b: p.b, label: String(p.product), product: p.product });
        });

        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(rand() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
        return deck;
    }

    function cleanProgress(raw) {
        const base = {
            crownedWorlds: {},
            mandalaDone: {},
            fingerWins: 0,
            memoryWins: 0,
            starsEarned: 0
        };
        if (!raw || typeof raw !== 'object') return base;
        if (raw.crownedWorlds && typeof raw.crownedWorlds === 'object') {
            for (let n = 1; n <= 10; n++) {
                if (raw.crownedWorlds[n]) base.crownedWorlds[n] = true;
            }
        }
        if (raw.mandalaDone && typeof raw.mandalaDone === 'object') {
            for (let n = 1; n <= 10; n++) {
                if (raw.mandalaDone[n]) base.mandalaDone[n] = true;
            }
        }
        base.fingerWins = Math.max(0, Math.floor(Number(raw.fingerWins) || 0));
        base.memoryWins = Math.max(0, Math.floor(Number(raw.memoryWins) || 0));
        base.starsEarned = Math.max(0, Math.floor(Number(raw.starsEarned) || 0));
        return base;
    }

    /* ── SVG RENDERERS: WALDORF STAR MANDALA & 10-FINGER HANDS ───────────── */
    function renderMandalaSVG(tableNum, steps, targetDigit) {
        const data = computeStarMandalaPoints(tableNum, steps);
        const lastSeg = data.segments.length > 0 ? data.segments[data.segments.length - 1] : null;

        const lines = data.segments.map((s, idx) => {
            const isLatest = idx === data.segments.length - 1;
            const animAttr = isLatest ? 'class="mw-mandala-line-latest" pathLength="100"' : '';
            return `<line ${animAttr} x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" ` +
                `stroke="${isLatest ? '#fde047' : '#f59e0b'}" stroke-width="${isLatest ? 4.2 : 2.5}" ` +
                `stroke-linecap="round" opacity="${isLatest ? 1 : 0.78}"/>`;
        }).join('');

        const nodesSvg = data.nodes.map(nd => {
            const isTarget = targetDigit !== null && nd.digit === targetDigit;
            const isLastTo = lastSeg && lastSeg.to === nd.digit;
            const isLastFrom = lastSeg && lastSeg.from === nd.digit && !isLastTo;
            const fill = isLastTo ? '#16a34a' : isTarget ? '#ea580c' : isLastFrom ? '#0284c7' : '#1e3a5f';
            const stroke = isLastTo ? '#bbf7d0' : isTarget ? '#fde047' : '#eab308';
            return `<g class="mw-mandala-node" data-mw-action="mandala-tap" data-mw-digit="${nd.digit}">
                ${isTarget ? `<circle cx="${nd.x}" cy="${nd.y}" r="26" fill="none" stroke="#fde047" stroke-width="2.2" stroke-dasharray="4 3" opacity="0.9"/>` : ''}
                ${isLastTo ? `<circle cx="${nd.x}" cy="${nd.y}" r="26" fill="none" stroke="#4ade80" stroke-width="2.2" opacity="0.85"/>` : ''}
                <circle cx="${nd.x}" cy="${nd.y}" r="20" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>
                <text x="${nd.x}" y="${(nd.y + 6).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="16" font-weight="900" font-family="Cairo,sans-serif">${nd.digit}</text>
            </g>`;
        }).join('');

        const centerBadge = lastSeg
            ? `<rect x="${data.cx - 46}" y="${data.cy - 28}" width="92" height="56" rx="16" fill="rgba(15,23,42,0.88)" stroke="#f59e0b" stroke-width="1.6"/>
               <text x="${data.cx}" y="${data.cy - 4}" text-anchor="middle" fill="#fde68a" font-size="17" font-weight="900" font-family="Cairo,sans-serif" direction="ltr">${tableNum} × ${lastSeg.step} = ${lastSeg.product}</text>
               <text x="${data.cx}" y="${data.cy + 17}" text-anchor="middle" fill="#86efac" font-size="12.5" font-weight="900" font-family="Cairo,sans-serif">آحادُهُ (${lastSeg.to})</text>`
            : `<circle cx="${data.cx}" cy="${data.cy}" r="36" fill="rgba(255,255,255,0.06)" stroke="rgba(253,224,71,0.35)" stroke-width="1.5"/>
               <text x="${data.cx}" y="${data.cy + 8}" text-anchor="middle" fill="#fde68a" font-size="22" font-weight="900" font-family="Cairo,sans-serif" direction="ltr">×${tableNum}</text>`;

        return `<svg class="mw-mandala-svg" viewBox="0 0 380 380" role="img" aria-label="نجمة جدول ${tableNum} السحرية">
            <circle cx="${data.cx}" cy="${data.cy}" r="${data.r}" fill="none" stroke="rgba(253,224,71,0.28)" stroke-width="2" stroke-dasharray="5 5"/>
            ${lines}
            ${centerBadge}
            ${nodesSvg}
        </svg>`;
    }

    function renderTenFingersSVG(bentFinger, interactive) {
        const info = bentFinger ? computeNineFingers(bentFinger) : null;
        const specs = [
            // Left hand
            { id: 1, x: 52,  topY: 72,  h: 82, w: 30 },
            { id: 2, x: 92,  topY: 46,  h: 108, w: 32 },
            { id: 3, x: 134, topY: 36,  h: 118, w: 32 },
            { id: 4, x: 176, topY: 50,  h: 104, w: 32 },
            { id: 5, x: 218, topY: 96,  h: 68,  w: 32 },
            // Right hand
            { id: 6, x: 310, topY: 96,  h: 68,  w: 32 },
            { id: 7, x: 352, topY: 50,  h: 104, w: 32 },
            { id: 8, x: 394, topY: 36,  h: 118, w: 32 },
            { id: 9, x: 436, topY: 46,  h: 108, w: 32 },
            { id: 10, x: 478, topY: 72, h: 82,  w: 30 }
        ];

        const fingersHtml = specs.map(f => {
            const isBent = info && f.id === info.bentFinger;
            const isTens = info && f.id < info.bentFinger;
            const isOnes = info && f.id > info.bentFinger;

            let fill = '#fde0c2', stroke = '#c98a5b', numFill = '#7c2d12';
            if (isBent) {
                fill = '#fbbf24'; stroke = '#b45309'; numFill = '#78350f';
            } else if (isTens) {
                fill = '#5eead4'; stroke = '#0f766e'; numFill = '#0f514a';
            } else if (isOnes) {
                fill = '#fdba74'; stroke = '#c2410c'; numFill = '#7c2d12';
            }

            const y = isBent ? 132 : f.topY;
            const h = isBent ? 38 : f.h;
            const actionAttr = interactive ? `class="mw-finger-hit" data-mw-action="finger-tap" data-mw-val="${f.id}"` : '';

            return `<g ${actionAttr}>
                <rect x="${f.x}" y="${y}" width="${f.w}" height="${h}" rx="15" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>
                ${isBent
                    ? `<text x="${f.x + f.w / 2}" y="${y + 24}" text-anchor="middle" fill="${numFill}" font-size="14" font-weight="900" font-family="Cairo,sans-serif">👇</text>`
                    : `<circle cx="${f.x + f.w / 2}" cy="${y + 16}" r="11" fill="rgba(255,255,255,0.75)"/>
                       <text x="${f.x + f.w / 2}" y="${y + 21}" text-anchor="middle" fill="${numFill}" font-size="13" font-weight="900" font-family="Cairo,sans-serif">${f.id}</text>`
                }
                <text x="${f.x + f.w / 2}" y="226" text-anchor="middle" fill="#475569" font-size="12" font-weight="900" font-family="Cairo,sans-serif">${f.id}</text>
            </g>`;
        }).join('');

        return `<svg class="mw-hands-svg" viewBox="0 0 560 242" role="img" aria-label="أصابع اليدين العشرة لجدول 9">
            <!-- Left Palm -->
            <rect x="46" y="142" width="206" height="64" rx="28" fill="#fef3e2" stroke="#d4a373" stroke-width="2.5"/>
            <text x="149" y="191" text-anchor="middle" fill="#64748b" font-size="14" font-weight="900" font-family="Cairo,sans-serif">اليَدُ اليُسْرى</text>
            <!-- Right Palm -->
            <rect x="308" y="142" width="206" height="64" rx="28" fill="#fef3e2" stroke="#d4a373" stroke-width="2.5"/>
            <text x="411" y="191" text-anchor="middle" fill="#64748b" font-size="14" font-weight="900" font-family="Cairo,sans-serif">اليَدُ اليُمْنى</text>
            ${fingersHtml}
        </svg>`;
    }

    function renderVisualGroupsHTML(tableNum, count) {
        const w = WORLD_MAP[tableNum] || WORLDS[0];
        const pods = [];
        for (let g = 1; g <= count; g++) {
            const isNewest = count > 1 && g === count;
            const icons = Array.from({ length: tableNum }, () => w.itemIcon).join('');
            pods.push(`
                <div class="mw-group-pod ${isNewest ? 'is-latest' : ''}" style="--w-accent:${w.accent};--w-border:${w.border};">
                    ${isNewest ? `<span class="mw-pod-new-tag">+${tableNum} جَديدَة</span>` : ''}
                    <div class="mw-pod-icons">${icons}</div>
                    <span class="mw-pod-sum">${g * tableNum}</span>
                </div>`);
        }
        return `<div class="mw-groups-stage">${pods.join('')}</div>`;
    }

    /* ── RUNTIME STATE, CALM SPEECH-SYNCED TIMERS & STORAGE ──────────────── */
    let containerEl = null;
    let progress = cleanProgress(null);
    let audioCtx = null;
    let voiceOn = true;
    let playbackToken = 0;
    let stepTimeout = null;
    let memoryFlipTimer = null;

    const state = {
        mode: 'hub', // 'hub' | 'world' | 'mandala' | 'fingers' | 'memory'
        paceSpeed: 'slow', // 'slow' (default calm & clear) | 'normal'

        // World Journey (Tables 1..10)
        worldNum: 4,
        phase: 'discover', // 'discover' | 'bubbles' | 'numpad' | 'crown'
        sliderVal: 1,
        isSinging: false,
        songStage: 'idle', // 'idle' | 'listen' | 'repeat' | 'done'
        visitedRows: { 1: true },

        // Bubble Pop Arena
        bubbleQueue: [],
        bubbleIdx: 0,
        bubbleChoices: [],
        bubblePopped: false,
        bubbleWrongVal: null,
        bubbleShowPicture: false,
        bubbleFeedback: null,

        // Active Recall Numpad
        numpadQueue: [],
        numpadIdx: 0,
        numpadInput: '',
        numpadStatus: null, // null | 'ok' | 'warn'
        numpadFeedback: null,
        numpadShowPicture: false,

        // Waldorf Star Mandala
        mandalaNum: 4,
        mandalaSteps: 0,
        mandalaAuto: false,
        mandalaHint: true,
        mandalaFeedback: null,

        // Table 9 Interactive 10-Finger Studio
        fingerMode: 'explore', // 'explore' | 'play'
        fingerBent: 4,
        fingerTarget: 7,
        fingerSolved: false,
        fingerScore: 0,
        fingerFeedback: null,

        // Multiplication Memory Match
        memoryFilter: '4',
        memoryDeck: [],
        memoryFlipped: [],
        memoryMatched: {},
        memoryMoves: 0,
        memoryLock: false
    };

    function loadProgress() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            progress = cleanProgress(raw ? JSON.parse(raw) : null);
        } catch (e) {
            progress = cleanProgress(null);
        }
    }

    function saveProgress() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
        } catch (e) {}
    }

    function awardAppStars(stars, xp) {
        progress.starsEarned += stars;
        saveProgress();
        if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
            try { app.addReward(stars, xp); } catch (e) {}
        }
    }

    const SCALE_NOTES = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00];

    function playNote(freq, dur = 0.24, wave = 'sine') {
        try {
            if (typeof window === 'undefined') return;
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            if (!audioCtx || audioCtx.state === 'closed') audioCtx = new Ctx();
            if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
            const now = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = wave;
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.exponentialRampToValueAtTime(0.09, now + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now + dur + 0.03);
        } catch (e) {}
    }

    function playTone(kind) {
        if (kind === 'ok') {
            playNote(523.25, 0.14);
            setTimeout(() => playNote(659.25, 0.15), 75);
            setTimeout(() => playNote(783.99, 0.24), 150);
        } else if (kind === 'pop') {
            playNote(660, 0.12);
            setTimeout(() => playNote(880, 0.16), 60);
        } else if (kind === 'flip') {
            playNote(440, 0.1, 'triangle');
        } else {
            playNote(250, 0.14, 'triangle');
            setTimeout(() => playNote(210, 0.18, 'triangle'), 95);
        }
    }

    function speakArabic(text, force) {
        if (!force && !voiceOn) return;
        try {
            if (typeof window === 'undefined' || !window.speechSynthesis) return;
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(String(text));
            u.lang = 'ar-SA';
            u.rate = getPacingTimings(state.paceSpeed).ttsRate;
            window.speechSynthesis.speak(u);
        } catch (e) {}
    }

    function waitCalmMs(ms, token) {
        return new Promise(resolve => {
            if (token !== playbackToken) { resolve(false); return; }
            stepTimeout = setTimeout(() => {
                resolve(token === playbackToken);
            }, ms);
        });
    }

    // Never cuts off speech mid-sentence! Resolves ONLY after speech finishes AND minMs has elapsed.
    function speakAndWait(text, minMs, rate, token) {
        return new Promise(resolve => {
            if (token !== playbackToken) { resolve(false); return; }
            const startedAt = Date.now();
            let finished = false;
            let safetyTimer = null;

            const done = () => {
                if (finished) return;
                finished = true;
                if (safetyTimer) clearTimeout(safetyTimer);
                if (token !== playbackToken) { resolve(false); return; }
                const elapsed = Date.now() - startedAt;
                const remaining = Math.max(0, minMs - elapsed);
                if (remaining > 0) {
                    stepTimeout = setTimeout(() => resolve(token === playbackToken), remaining);
                } else {
                    resolve(true);
                }
            };

            if (!voiceOn || typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
                stepTimeout = setTimeout(() => resolve(token === playbackToken), minMs);
                return;
            }

            try {
                window.speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(String(text));
                u.lang = 'ar-SA';
                u.rate = rate || 0.85;
                u.onend = done;
                u.onerror = done;
                safetyTimer = setTimeout(done, Math.max(minMs + 900, 5800));
                window.speechSynthesis.speak(u);
            } catch (e) {
                done();
            }
        });
    }

    function stopTimers() {
        playbackToken += 1;
        if (stepTimeout) { clearTimeout(stepTimeout); stepTimeout = null; }
        if (memoryFlipTimer) { clearTimeout(memoryFlipTimer); memoryFlipTimer = null; }
        try {
            if (typeof window !== 'undefined' && window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
        } catch (e) {}
        state.isSinging = false;
        if (state.songStage === 'listen' || state.songStage === 'repeat') {
            state.songStage = 'idle';
        }
        state.mandalaAuto = false;
        state.memoryLock = false;
    }

    function cleanup() {
        stopTimers();
        if (audioCtx && audioCtx.state !== 'closed') {
            audioCtx.close().catch(() => {});
            audioCtx = null;
        }
    }

    /* ── CALM SPEECH-SYNCED GUIDED TABLE LESSON RUNNER ───────────────────── */
    async function runCalmTableLesson(startStep) {
        stopTimers();
        const token = playbackToken;
        state.isSinging = true;
        state.sliderVal = Math.max(1, Math.min(10, Number(startStep) || 1));

        while (token === playbackToken && state.isSinging && state.mode === 'world' && state.phase === 'discover') {
            const k = state.sliderVal;
            const n = state.worldNum;
            const product = n * k;
            const timings = getPacingTimings(state.paceSpeed);

            state.visitedRows[k] = true;
            state.songStage = 'listen';
            playNote(SCALE_NOTES[(k - 1) % SCALE_NOTES.length], 0.3);
            render();

            const spoken = `${n} ضرب ${k} يساوي ${product}`;
            const okListen = await speakAndWait(spoken, timings.songListenMinMs, timings.ttsRate, token);
            if (!okListen || !state.isSinging) return;

            // Phase B: Give Mirna a calm, unhurried pause to repeat the equation out loud!
            state.songStage = 'repeat';
            render();
            const okRepeat = await waitCalmMs(timings.songRepeatMs, token);
            if (!okRepeat || !state.isSinging) return;

            if (k >= 10) {
                state.isSinging = false;
                state.songStage = 'done';
                playTone('ok');
                render();
                return;
            }
            state.sliderVal = k + 1;
        }
    }

    /* ── CALM SPEECH-SYNCED MANDALA STEP-BY-STEP WEAVER ──────────────────── */
    function buildMandalaSpokenStep(tableNum, item) {
        if (item.product < 10) {
            return `${tableNum} ضرب ${item.step} يساوي ${item.product}، نصل الخيط الذهبي إلى الرقم ${item.digit}`;
        }
        return `${tableNum} ضرب ${item.step} يساوي ${item.product}، رقم آحاده ${item.digit}، نصل الخيط إلى ${item.digit}`;
    }

    async function runCalmMandalaWeave() {
        stopTimers();
        const token = playbackToken;
        if (state.mandalaSteps >= 10) state.mandalaSteps = 0;
        state.mandalaAuto = true;
        state.mandalaFeedback = null;
        render();

        while (token === playbackToken && state.mandalaAuto && state.mode === 'mandala') {
            if (state.mandalaSteps >= 10) {
                state.mandalaAuto = false;
                progress.mandalaDone[state.mandalaNum] = true;
                saveProgress();
                playTone('ok');
                render();
                return;
            }

            const data = computeStarMandalaPoints(state.mandalaNum, state.mandalaSteps);
            const item = data.sequence[state.mandalaSteps];
            const timings = getPacingTimings(state.paceSpeed);

            state.mandalaSteps += 1;
            playNote(SCALE_NOTES[(state.mandalaSteps - 1) % SCALE_NOTES.length], 0.32);
            if (state.mandalaSteps >= 10) {
                progress.mandalaDone[state.mandalaNum] = true;
                saveProgress();
            }
            render();

            const speechText = buildMandalaSpokenStep(state.mandalaNum, item);
            const okSpeak = await speakAndWait(speechText, timings.mandalaStepMinMs, timings.ttsRate, token);
            if (!okSpeak || !state.mandalaAuto) return;

            const okObserve = await waitCalmMs(timings.mandalaObserveMs, token);
            if (!okObserve || !state.mandalaAuto) return;
        }
    }

    /* ── SESSION INITIALIZERS ────────────────────────────────────────────── */
    function openWorld(n, startPhase) {
        stopTimers();
        const w = WORLD_MAP[Number(n)] || WORLDS[3];
        state.worldNum = w.n;
        state.mode = 'world';
        state.sliderVal = 1;
        state.songStage = 'idle';
        state.visitedRows = { 1: true };
        if (startPhase === 'bubbles') startBubblePhase();
        else if (startPhase === 'numpad') startNumpadPhase();
        else state.phase = 'discover';
        render();
    }

    function startBubblePhase() {
        stopTimers();
        state.phase = 'bubbles';
        const factors = [2, 3, 4, 5, 6, 7, 8, 9];
        for (let i = factors.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [factors[i], factors[j]] = [factors[j], factors[i]];
        }
        state.bubbleQueue = factors;
        state.bubbleIdx = 0;
        setupBubbleQuestion();
    }

    function setupBubbleQuestion() {
        const b = state.bubbleQueue[state.bubbleIdx];
        const ans = state.worldNum * b;
        state.bubbleChoices = generateBubbleChoices(ans, state.worldNum);
        state.bubblePopped = false;
        state.bubbleWrongVal = null;
        state.bubbleShowPicture = false;
        state.bubbleFeedback = null;
    }

    function startNumpadPhase() {
        stopTimers();
        state.phase = 'numpad';
        const factors = [2, 3, 4, 5, 6, 7, 8, 9];
        for (let i = factors.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [factors[i], factors[j]] = [factors[j], factors[i]];
        }
        state.numpadQueue = factors.slice(0, 6);
        state.numpadIdx = 0;
        state.numpadInput = '';
        state.numpadStatus = null;
        state.numpadFeedback = null;
        state.numpadShowPicture = false;
    }

    function startMemoryGame(filterKey) {
        stopTimers();
        state.mode = 'memory';
        state.memoryFilter = String(filterKey || state.memoryFilter || '4');
        state.memoryDeck = buildMemoryDeck(state.memoryFilter);
        state.memoryFlipped = [];
        state.memoryMatched = {};
        state.memoryMoves = 0;
        state.memoryLock = false;
    }

    function startFingerChallenge() {
        state.fingerMode = 'play';
        state.fingerBent = null;
        const pool = [2, 3, 4, 5, 6, 7, 8, 9].filter(x => x !== state.fingerTarget);
        state.fingerTarget = pool[Math.floor(Math.random() * pool.length)];
        state.fingerSolved = false;
        state.fingerFeedback = null;
    }

    /* ── HTML RENDERERS ──────────────────────────────────────────────────── */
    function renderHud() {
        const crowns = Object.keys(progress.crownedWorlds).length;
        const isHub = state.mode === 'hub';
        return `
            <header class="mw-hud">
                <div class="mw-hud-group">
                    ${isHub
                        ? `<button type="button" class="mw-hud-btn" data-mw-action="exit-app">🏠 المَكْتَبَةُ الرَّئِيسِيَّة</button>`
                        : `<button type="button" class="mw-hud-btn" data-mw-action="go-mode" data-mw-val="hub">↩️ عَوْدَةٌ لِلْعَوالِم</button>`
                    }
                    <button type="button" class="mw-hud-btn ${voiceOn ? 'is-voice-on' : ''}" data-mw-action="toggle-voice">
                        ${voiceOn ? '🔊 الصَّوْتُ يَعْمَل' : '🔇 الصَّوْتُ صامِت'}
                    </button>
                </div>
                <div class="mw-hud-group">
                    <span class="mw-pill">👑 التّيجان: ${toArabicDigits(crowns)} / ١٠</span>
                    <span class="mw-pill">🌀 نُجوم: ${toArabicDigits(Object.keys(progress.mandalaDone).length)} / ١٠</span>
                </div>
            </header>`;
    }

    function renderHub() {
        const worldTiles = WORLDS.map(w => {
            const crowned = Boolean(progress.crownedWorlds[w.n]);
            return `
                <button type="button" class="mw-world-tile ${crowned ? 'crowned' : ''}"
                    style="--w-bg:${w.bg};--w-border:${w.border};--w-accent:${w.accent};"
                    data-mw-action="open-world" data-mw-val="${w.n}">
                    ${crowned ? `<span class="mw-world-crown" title="مُتَوَّجَة">👑</span>` : ''}
                    <span class="mw-world-num">× ${w.n}</span>
                    <span class="mw-world-emoji">${w.icon}</span>
                    <span class="mw-world-name">${escapeHtml(w.name)}</span>
                    <span class="mw-world-mini">${escapeHtml(w.short)}</span>
                </button>`;
        }).join('');

        return `
            <section class="mw-hero">
                <div class="mw-hero-top">
                    <div>
                        <h1 class="mw-hero-title">✨ مَمْلَكَةُ جَداوِلِ الضَّرْبِ السِّحْرِيَّة (١ ← ١٠)</h1>
                        <p class="mw-hero-sub">
                            أَهْلاً يا ميرنا! هُنا تَتَعَلَّمينَ كُلَّ جَداوِلِ الضَّرْبِ خُطْوَةً خُطْوَةً بِهُدوءٍ تامٍّ، مَعَ التَّكْرارِ الصَّوْتِيِّ، وَنَجْمَةِ أَسْرارِ الآحادِ، وَسِحْرِ الأَصابِعِ، وَفُقّاعاتِ اللَّعِبِ، وَبِطاقاتِ الذّاكِرَةِ!
                        </p>
                    </div>
                    <button type="button" class="mw-ear-btn" data-mw-action="speak" data-mw-text="أهلاً بكِ يا ميرنا في مملكة جداول الضرب السحرية! اختاري أي عالم لتتعلميه خطوة بخطوة بهدوء، أو اكتشفي نمط الآحاد، أو سحر الأصابع لجدول تسعة!" aria-label="استمعي للترحيب">🔊</button>
                </div>
            </section>

            <section class="mw-studios-grid">
                <button type="button" class="mw-studio-card" style="--sc-accent:#c97d14;--sc-soft:#fef7e0;" data-mw-action="go-mode" data-mw-val="mandala">
                    <div class="mw-studio-head">
                        <div class="mw-studio-ico">🌀</div>
                        <span class="mw-studio-tag">سِرُّ خانَةِ الآحاد</span>
                    </div>
                    <h3>نَجْمَةُ أَسْرارِ الآحادِ فِي الضَّرْب</h3>
                    <p>اِكْتَشِفي خُطْوَةً خُطْوَةً كَيْفَ تَتَكَرَّرُ أَرْقامُ الآحادِ فِي كُلِّ جَدْوَلٍ وَتَرْسُمُ نَجْمَةً تَحْميكِ مِنَ الخَطَأ!</p>
                </button>

                <button type="button" class="mw-studio-card" style="--sc-accent:#e05a36;--sc-soft:#fef0ec;" data-mw-action="go-mode" data-mw-val="fingers">
                    <div class="mw-studio-head">
                        <div class="mw-studio-ico">🖐️</div>
                        <span class="mw-studio-tag">سِحْرُ جَدْوَل ٩</span>
                    </div>
                    <h3>سِحْرُ الأَصابِعِ لِجَدْوَلِ ٩</h3>
                    <p>اِضْغَطي عَلى أَيِّ إِصْبَعٍ لِتَثْنيهِ، فَتَقْرَئِينَ ناتِجَ جَدْوَلِ ٩ فَوْراً مِن يَدَيْكِ فِي ثَوانٍ!</p>
                </button>

                <button type="button" class="mw-studio-card" style="--sc-accent:#0f766e;--sc-soft:#e6f6f3;" data-mw-action="go-mode" data-mw-val="memory">
                    <div class="mw-studio-head">
                        <div class="mw-studio-ico">🃏</div>
                        <span class="mw-studio-tag">تَطابُقُ الذّاكِرَة</span>
                    </div>
                    <h3>لُعْبَةُ بِطاقاتِ الذّاكِرَةِ للضَّرْب</h3>
                    <p>اِقْلِبي البِطاقاتِ المُلَوَّنَةَ وَطابِقي كُلَّ مَسْأَلَةِ ضَرْبٍ مَعَ ناتِجِها الصَّحيحِ بِمَرَحٍ!</p>
                </button>
            </section>

            <div class="mw-section-heading">
                <h2>🌍 عَوالِمُ جَداوِلِ الضَّرْبِ العَشَرَة (اِخْتاري أَيَّ جَدْوَلٍ تَشائينَ!)</h2>
            </div>
            <section class="mw-worlds-grid">${worldTiles}</section>`;
    }

    /* ── WORLD JOURNEY: DISCOVER + BUBBLES + NUMPAD + CROWN ──────────────── */
    function renderWorld() {
        const w = WORLD_MAP[state.worldNum] || WORLDS[0];
        const phaseTabs = `
            <div class="mw-phase-tabs">
                <button type="button" class="mw-phase-tab ${state.phase === 'discover' ? 'active' : ''}" data-mw-action="world-phase" data-mw-val="discover">١. ✨ اِفْهَمي وَرَدِّدي بُهُدوء</button>
                <button type="button" class="mw-phase-tab ${state.phase === 'bubbles' ? 'active' : ''}" data-mw-action="world-phase" data-mw-val="bubbles">٢. 🎈 فُقّاعاتُ الجَدْوَل</button>
                <button type="button" class="mw-phase-tab ${state.phase === 'numpad' ? 'active' : ''}" data-mw-action="world-phase" data-mw-val="numpad">٣. 🎹 لَوْحَةُ الأَرْقام</button>
            </div>`;

        let inner = '';
        if (state.phase === 'discover') inner = renderWorldDiscover(w);
        else if (state.phase === 'bubbles') inner = renderWorldBubbles(w);
        else if (state.phase === 'numpad') inner = renderWorldNumpad(w);
        else inner = renderWorldCrown(w);

        return `
            <section class="mw-stage">
                <div class="mw-stage-head">
                    <div>
                        <h2 class="mw-stage-title">${w.icon} ${escapeHtml(w.name)} — جَدْوَلُ ${toArabicDigits(w.n)}</h2>
                        <p class="mw-stage-sub">${escapeHtml(w.secret)}</p>
                    </div>
                    <button type="button" class="mw-ear-btn" data-mw-action="speak" data-mw-text="${escapeHtml(w.name + '. ' + w.secret)}" aria-label="استمعي لشرح العالم">🔊</button>
                </div>
                ${phaseTabs}
                ${inner}
            </section>`;
    }

    function renderWorldDiscover(w) {
        const k = state.sliderVal;
        const total = w.n * k;
        const prevTotal = w.n * (k - 1);
        const timings = getPacingTimings(state.paceSpeed);

        const stepPills = Array.from({ length: 10 }, (_, i) => i + 1).map(num =>
            `<button type="button" class="mw-step-pill ${k === num ? 'active' : ''}" data-mw-action="slider-set" data-mw-val="${num}">${num}</button>`
        ).join('');

        const bridgeHtml = k === 1
            ? `<div class="mw-step-bridge">🌱 البِدايَة: مَجموعَةٌ واحِدَةٌ فيها <strong>${toArabicDigits(w.n)}</strong> (${w.itemIcon}) = <span class="mw-inline-eq">${total}</span></div>`
            : `<div class="mw-step-bridge">➕ زِدْنا مَجموعَةً جَديدَةً: <span class="mw-inline-eq">${prevTotal} + ${w.n} = ${total}</span></div>`;

        const visualBlock = w.n === 9
            ? `<div class="mw-hands-box" style="margin:10px 0;">
                ${renderTenFingersSVG(k, false)}
                <div class="mw-hands-readout">
                    <span class="mw-hand-chip tens">👈 العَشَراتُ يَساراً: ${toArabicDigits(k - 1)} (${toArabicDigits((k - 1) * 10)})</span>
                    <span class="mw-hand-chip ones">👉 الآحادُ يَميناً: ${toArabicDigits(10 - k)}</span>
                </div>
               </div>`
            : renderVisualGroupsHTML(w.n, k);

        let cueHtml = '';
        if (state.isSinging && state.songStage === 'listen') {
            cueHtml = `<div class="mw-coach-cue listen">👂 اِسْمَعي وَشاهِدي المَجموعَةَ الجَديدَة: <span class="mw-inline-eq">${w.n} × ${k} = ${total}</span></div>`;
        } else if (state.isSinging && state.songStage === 'repeat') {
            cueHtml = `<div class="mw-coach-cue repeat" style="--rep-ms:${timings.songRepeatMs}ms;">
                <div>🎤 دَوْرُكِ يا ميرنا! رَدِّدي بِصَوْتِكِ الآن: <span class="mw-inline-eq">${w.n} × ${k} = ${total}</span></div>
                <div class="mw-repeat-progress"><div class="mw-repeat-fill"></div></div>
            </div>`;
        } else if (state.songStage === 'done') {
            cueHtml = `<div class="mw-coach-cue repeat">🎉 أَحْسَنْتِ يا بَطَلَة! أَكْمَلْتِ قِراءَةَ جَدْوَلِ ${toArabicDigits(w.n)} كامِلاً بُهُدوء! جَرِّبي الآنَ فُقّاعاتِ اللَّعِب!</div>`;
        }

        const fullTableRows = Array.from({ length: 10 }, (_, i) => i + 1).map(num => {
            const isAct = num === k;
            const isVis = Boolean(state.visitedRows[num]) && !isAct;
            return `<button type="button" class="mw-table-row-btn ${isAct ? 'active' : isVis ? 'visited' : ''}" data-mw-action="slider-set" data-mw-val="${num}">
                <span>${w.n} × ${num} = <strong>${w.n * num}</strong></span>
                <span>${isAct ? '🔊' : isVis ? '✓' : '•'}</span>
            </button>`;
        }).join('');

        return `
            <div class="mw-discover-box" style="--w-bg:${w.bg};--w-border:${w.border};--w-accent:${w.accent};">
                ${renderEquationHTML(w.n, k, total)}
                ${bridgeHtml}
                ${visualBlock}

                <div class="mw-guided-player">
                    <p class="mw-guided-title">🎵 دَرْسُ الحِفْظِ الصَّوْتِيِّ الهَادِئ — نَسْمَعُ كُلَّ سَطْرٍ كامِلاً ثُمَّ نُرَدِّدُهُ بِصَوْتِنا!</p>
                    ${cueHtml}
                    <div class="mw-btn-row" style="margin-top:6px;">
                        <button type="button" class="mw-btn mw-btn-soft" data-mw-action="song-prev" ${k <= 1 ? 'disabled' : ''}>⏮️ السّابِق</button>
                        <button type="button" class="mw-btn ${state.isSinging ? 'mw-btn-coral' : 'mw-btn-gold'}" data-mw-action="toggle-song">
                            ${state.isSinging ? '⏸️ إيقاف مُؤَقَّت' : '▶️ اِسْمَعي وَرَدِّدي بُهُدوء (١ ← ١٠)'}
                        </button>
                        <button type="button" class="mw-btn mw-btn-soft" data-mw-action="song-next" ${k >= 10 ? 'disabled' : ''}>⏭️ الخُطْوَةُ التّالِيَة</button>
                    </div>
                    <div class="mw-speed-row">
                        <span style="font-size:0.84rem;font-weight:800;color:#475569;">سُرْعَةُ الشَّرْح:</span>
                        <button type="button" class="mw-speed-chip ${state.paceSpeed === 'slow' ? 'active' : ''}" data-mw-action="set-speed" data-mw-val="slow">🐢 بطيء وواضح لِلْفَهْم</button>
                        <button type="button" class="mw-speed-chip ${state.paceSpeed === 'normal' ? 'active' : ''}" data-mw-action="set-speed" data-mw-val="normal">🚶 مُتَوَسِّط</button>
                    </div>
                </div>

                <div class="mw-slider-wrap">
                    <div style="font-size:0.86rem;font-weight:800;color:#475569;margin-bottom:6px;">أَوْ حَرِّكي الشَّريطَ بِيَدِكِ لِتَجْرِبَةِ أَيِّ رَقْمٍ (١ ← ١٠):</div>
                    <input type="range" min="1" max="10" value="${k}" class="mw-range" data-mw-slider="1" aria-label="شريط استكشاف جدول ${w.n}">
                    <div class="mw-step-pills">${stepPills}</div>
                </div>

                <div class="mw-full-table-card">
                    <div style="font-size:0.94rem;font-weight:900;color:#1e293b;">📋 لَوْحَةُ جَدْوَلِ ${toArabicDigits(w.n)} الكامِلَة (اِضْغَطي عَلى أَيِّ سَطْرٍ لِسَماعِهِ وَرُؤْيَتِهِ):</div>
                    <div class="mw-table-rows-grid">${fullTableRows}</div>
                </div>

                <div class="mw-btn-row" style="margin-top:16px;">
                    <button type="button" class="mw-btn mw-btn-teal" data-mw-action="world-phase" data-mw-val="bubbles">
                        🎈 هَيّا نَلْعَبُ فُقّاعاتِ جَدْوَلِ ${toArabicDigits(w.n)}!
                    </button>
                    <button type="button" class="mw-btn mw-btn-blue" data-mw-action="open-world-mandala">
                        🌀 اِكْتَشِفي نَمَطَ الآحادِ وَنَجْمَةَ جَدْوَلِ ${toArabicDigits(w.n)}
                    </button>
                </div>
                <div class="mw-secret-note">💡 ${escapeHtml(w.secret)}</div>
            </div>`;
    }

    function renderWorldBubbles(w) {
        const b = state.bubbleQueue[state.bubbleIdx];
        const ans = w.n * b;
        const dots = state.bubbleQueue.map((_, i) =>
            `<span class="mw-dot ${i < state.bubbleIdx ? 'done' : i === state.bubbleIdx ? 'now' : ''}"></span>`
        ).join('');
        const palette = [
            { bg: '#dbeafe', edge: '#93c5fd', border: '#3b82f6' },
            { bg: '#dcfce7', edge: '#86efac', border: '#22c55e' },
            { bg: '#fef3c7', edge: '#fcd34d', border: '#f59e0b' },
            { bg: '#fce7f3', edge: '#f9a8d4', border: '#ec4899' }
        ];
        const bubblesHtml = state.bubbleChoices.map((val, idx) => {
            const c = palette[idx % palette.length];
            const isPop = state.bubblePopped && val === ans;
            const isWrong = state.bubbleWrongVal === val;
            return `<button type="button" class="mw-bubble-btn ${isPop ? 'is-popped' : ''} ${isWrong ? 'is-wrong' : ''}"
                style="--bb-bg:${c.bg};--bb-edge:${c.edge};--bb-border:${c.border};"
                data-mw-action="bubble-pop" data-mw-val="${val}" data-mw-ok="${val === ans ? '1' : '0'}"
                ${state.bubblePopped ? 'disabled' : ''}>
                ${val}
            </button>`;
        }).join('');

        return `
            <div class="mw-bubble-sky">
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
                    <div class="mw-dots">${dots}</div>
                    <span style="font-weight:900;color:#1d4e89;">🎈 فُقّاعَة ${toArabicDigits(state.bubbleIdx + 1)} مِنْ ${toArabicDigits(state.bubbleQueue.length)}</span>
                </div>

                ${renderEquationHTML(w.n, b, state.bubblePopped ? ans : '?')}
                <p style="margin:0 0 12px;font-weight:800;color:#475569;">اِفْقَعي الفُقّاعَةَ الَّتي تَحْمِلُ الإِجابَةَ الصَّحيحَةَ! 🫧</p>

                <div class="mw-bubbles-grid">${bubblesHtml}</div>

                ${!state.bubbleShowPicture && !state.bubblePopped
                    ? `<div class="mw-btn-row"><button type="button" class="mw-btn mw-btn-soft" data-mw-action="bubble-peek">👀 وَرّيني الصُّورَةَ لِلمُساعَدَة</button></div>`
                    : ''
                }

                ${state.bubbleShowPicture
                    ? `<div style="margin-top:12px;">
                        ${w.n === 9 ? renderTenFingersSVG(b, false) : renderVisualGroupsHTML(w.n, b)}
                       </div>`
                    : ''
                }

                ${state.bubbleFeedback
                    ? `<div class="mw-banner ${state.bubbleFeedback.ok ? 'ok' : 'warn'}">
                        <span>${escapeHtml(state.bubbleFeedback.text)}</span>
                        ${state.bubblePopped ? `<button type="button" class="mw-btn mw-btn-teal" data-mw-action="bubble-next">التّالِيَة ⬅️</button>` : ''}
                       </div>`
                    : ''
                }
            </div>`;
    }

    function renderWorldNumpad(w) {
        const b = state.numpadQueue[state.numpadIdx];
        const dots = state.numpadQueue.map((_, i) =>
            `<span class="mw-dot ${i < state.numpadIdx ? 'done' : i === state.numpadIdx ? 'now' : ''}"></span>`
        ).join('');

        return `
            <div class="mw-numpad-stage">
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
                    <div class="mw-dots">${dots}</div>
                    <span style="font-weight:900;color:#0f766e;">🎹 السُّؤالُ ${toArabicDigits(state.numpadIdx + 1)} مِنْ ${toArabicDigits(state.numpadQueue.length)}</span>
                </div>

                ${renderEquationHTML(w.n, b, state.numpadStatus === 'ok' ? w.n * b : '?')}

                <div class="mw-numpad-display ${state.numpadStatus || ''}" data-mw-numpad-display="1">
                    ${state.numpadInput ? escapeHtml(state.numpadInput) : '<span style="color:#94a3b8;font-size:1.1rem;">اُكْتُبي النّاتِجَ هُنا</span>'}
                </div>

                <div class="mw-numpad-grid">
                    ${['1','2','3','4','5','6','7','8','9'].map(d =>
                        `<button type="button" class="mw-key-btn" data-mw-action="numpad-key" data-mw-val="${d}">${d}</button>`
                    ).join('')}
                    <button type="button" class="mw-key-btn action" data-mw-action="numpad-key" data-mw-val="CLEAR">مَسْح</button>
                    <button type="button" class="mw-key-btn" data-mw-action="numpad-key" data-mw-val="0">0</button>
                    <button type="button" class="mw-key-btn action" data-mw-action="numpad-key" data-mw-val="DEL">⌫</button>
                </div>

                <div class="mw-btn-row">
                    <button type="button" class="mw-btn mw-btn-teal" style="min-width:190px;" data-mw-action="numpad-submit">✅ تَأْكيدُ الإِجابَة</button>
                    <button type="button" class="mw-btn mw-btn-soft" data-mw-action="numpad-peek">👀 الصُّورَة</button>
                </div>

                ${state.numpadShowPicture
                    ? `<div style="margin-top:12px;">
                        ${w.n === 9 ? renderTenFingersSVG(b, false) : renderVisualGroupsHTML(w.n, b)}
                       </div>`
                    : ''
                }

                ${state.numpadFeedback
                    ? `<div class="mw-banner ${state.numpadFeedback.ok ? 'ok' : 'warn'}">
                        <span>${escapeHtml(state.numpadFeedback.text)}</span>
                        ${state.numpadStatus === 'ok' ? `<button type="button" class="mw-btn mw-btn-teal" data-mw-action="numpad-next">التّالي ⬅️</button>` : ''}
                       </div>`
                    : ''
                }
            </div>`;
    }

    function renderWorldCrown(w) {
        const nextN = w.n < 10 ? w.n + 1 : 1;
        return `
            <div style="text-align:center;padding:18px 10px;">
                <div style="font-size:4rem;margin-bottom:6px;">👑${w.icon}🎉</div>
                <h2 style="font-family:'Amiri','Cairo',serif;font-size:1.95rem;margin:4px 0;color:#7c4807;">مَبْروكٌ يا أَميرَةَ الجَداوِل!</h2>
                <p style="font-size:1.05rem;font-weight:800;color:#1e293b;margin:8px 0 18px;">
                    لَقَدْ تَوَّجْتِ <strong>${escapeHtml(w.name)} (جَدْوَلُ ${toArabicDigits(w.n)})</strong> بِالتّاجِ الذَّهَبِيِّ عَلى الخَريطَةِ!
                </p>
                <div class="mw-btn-row">
                    <button type="button" class="mw-btn mw-btn-gold" data-mw-action="open-world-mandala">🌀 اِكْتَشِفي نَجْمَةَ جَدْوَلِ ${toArabicDigits(w.n)}</button>
                    <button type="button" class="mw-btn mw-btn-teal" data-mw-action="open-world" data-mw-val="${nextN}">🚀 العالَمُ التّالي (×${toArabicDigits(nextN)})</button>
                    <button type="button" class="mw-btn mw-btn-soft" data-mw-action="go-mode" data-mw-val="hub">🗺️ خَريطَةُ العَوالِم</button>
                </div>
            </div>`;
    }

    /* ── STUDIO 2: WALDORF ONES-DIGIT PATTERN & STAR MANDALA WEAVER ─────── */
    function renderDigitSplitBoxesHTML(product) {
        const sp = splitProductDigits(product);
        const tensBox = sp.tensPrefix !== null
            ? `<div class="mw-digit-box tens"><span class="mw-digit-num">${sp.tensPrefix}</span><span class="mw-digit-lbl">العَشَرات</span></div>`
            : '';
        const onesBox = `<div class="mw-digit-box ones"><span class="mw-digit-num">${sp.ones}</span><span class="mw-digit-lbl">الآحاد ⭐</span></div>`;
        return `<div class="mw-digit-split">${tensBox}${onesBox}</div>`;
    }

    function renderMandala() {
        const w = WORLD_MAP[state.mandalaNum] || WORLDS[3];
        const data = computeStarMandalaPoints(w.n, state.mandalaSteps);
        const done = state.mandalaSteps >= 10;
        const lastDrawn = state.mandalaSteps > 0 ? data.sequence[state.mandalaSteps - 1] : null;
        const lastSeg = data.segments.length > 0 ? data.segments[data.segments.length - 1] : null;
        const nextItem = !done ? data.sequence[state.mandalaSteps] : null;
        const targetDigit = (!state.mandalaAuto && nextItem) ? nextItem.digit : null;

        const selectorBtns = WORLDS.map(item =>
            `<button type="button" class="mw-step-pill ${item.n === w.n ? 'active' : ''}" data-mw-action="mandala-table" data-mw-val="${item.n}">×${item.n}</button>`
        ).join('');

        // Spotlight Box: clearly shows the step that was JUST drawn (or Step 1 ready to start)
        let spotlightHtml = '';
        if (lastDrawn && lastSeg) {
            spotlightHtml = `
                <div class="mw-ones-spotlight">
                    <div style="font-size:0.86rem;font-weight:900;color:#0f766e;margin-bottom:6px;">
                        ✅ الخُطْوَةُ المَرْسومَةُ الآن (${toArabicDigits(state.mandalaSteps)} مِنْ ١٠):
                    </div>
                    ${renderEquationHTML(w.n, lastDrawn.step, lastDrawn.product)}
                    <div>${renderDigitSplitBoxesHTML(lastDrawn.product)}</div>
                    <p style="margin:6px 0 0;font-size:0.96rem;font-weight:800;color:#1e293b;line-height:1.55;">
                        النّاتِجُ <span class="mw-inline-eq">${lastDrawn.product}</span> يَنْتَهي بِرَقْمِ الآحادِ <span class="mw-inline-eq">${lastDrawn.digit}</span>
                        ← لِذلِكَ اِمْتَدَّ الخَيْطُ الذَّهَبِيُّ مِنَ الرَّقْمِ <span class="mw-inline-eq">${lastSeg.from}</span> إِلى الرَّقْمِ <span class="mw-inline-eq" style="background:#dcfce7;color:#14532d;">${lastSeg.to}</span>!
                    </p>
                    ${(!done && !state.mandalaAuto && nextItem)
                        ? `<div style="margin-top:10px;padding-top:8px;border-top:1px dashed #e5d7bd;font-size:0.9rem;font-weight:800;color:#9a3412;">
                            👉 الخُطْوَةُ التّالِيَة <span class="mw-inline-eq">${w.n} × ${nextItem.step} = ${nextItem.product}</span>: اِضْغَطي عَلى الرَّقْمِ المُضيءِ <span class="mw-inline-eq">${nextItem.digit}</span> عَلى الدّائِرَةِ أَوْ اِضْغَطي <strong>«⏭️ خُطْوَة واحِدَة»</strong>!
                           </div>`
                        : ''
                    }
                </div>`;
        } else if (nextItem) {
            spotlightHtml = `
                <div class="mw-ones-spotlight">
                    <div style="font-size:0.88rem;font-weight:900;color:#7c4807;margin-bottom:6px;">
                        🌱 لِنَبْدَأْ مِنَ الخُطْوَةِ الأُولى (١ مِنْ ١٠):
                    </div>
                    ${renderEquationHTML(w.n, nextItem.step, nextItem.product)}
                    <div>${renderDigitSplitBoxesHTML(nextItem.product)}</div>
                    <p style="margin:6px 0 0;font-size:0.95rem;font-weight:800;color:#1e293b;line-height:1.55;">
                        رَقْمُ الآحادِ هُوَ <span class="mw-inline-eq">${nextItem.digit}</span>! اِضْغَطي عَلى الدّائِرَةِ البُرْتُقالِيَّةِ <span class="mw-inline-eq">${nextItem.digit}</span> أَوْ زِرِّ <strong>«⏭️ خُطْوَة واحِدَة»</strong> أَوْ <strong>«▶️ اُرْسُمي بُهُدوء مَعَ الشَّرْح»</strong>!
                    </p>
                </div>`;
        }

        // 10-Cell Pattern Table highlighting the repeating ones digit in gold!
        const patternCells = data.sequence.map((s, idx) => {
            const sp = splitProductDigits(s.product);
            const isCur = idx === state.mandalaSteps - 1;
            const isLit = idx < state.mandalaSteps;
            const prodMarkup = sp.tensPrefix !== null
                ? `<span>${sp.tensPrefix}</span><span class="mw-ones-pill">${sp.ones}</span>`
                : `<span class="mw-ones-pill">${sp.ones}</span>`;
            return `<div class="mw-pattern-cell ${isCur ? 'current' : isLit ? 'lit' : ''}">
                <div style="font-size:0.74rem;opacity:0.85;">${w.n}×${s.step}</div>
                <div style="margin-top:2px;">${prodMarkup}</div>
            </div>`;
        }).join('');

        return `
            <section class="mw-stage">
                <div class="mw-stage-head">
                    <div>
                        <h2 class="mw-stage-title">🌀 نَجْمَةُ أَسْرارِ الآحادِ — جَدْوَلُ ${toArabicDigits(w.n)}</h2>
                        <p class="mw-stage-sub">اِكْتَشِفي بِهُدوءٍ وَخُطْوَةً خُطْوَةً النَّمَطَ السِّحْرِيَّ لِخانَةِ الآحادِ فِي نَواتِجِ جَدْوَلِ ${toArabicDigits(w.n)}!</p>
                    </div>
                    <button type="button" class="mw-ear-btn" data-mw-action="speak" data-mw-text="${escapeHtml(w.patternRule)}" aria-label="استمعي لسر النجمة">🔊</button>
                </div>

                <div class="mw-story-explainer">
                    <div>💡 <strong>ما فائِدَةُ هذِهِ الدّائِرَةِ؟</strong> نَأْخُذُ فَقَط <strong>رَقْمَ الآحادِ المُلَوَّنَ بِالأَصْفَرِ</strong> مِنْ ناتِجِ الضَّرْبِ وَنَمُدُّ إِلَيْهِ خَيْطاً ذَهَبِيّاً عَلى الدّائِرَةِ (٠ ← ٩).</div>
                    <div style="margin-top:4px;">🎯 <strong>سِرُّ جَدْوَلِ ${toArabicDigits(w.n)}:</strong> ${escapeHtml(w.patternRule)}</div>
                </div>

                <div class="mw-step-pills" style="margin-top:0;margin-bottom:14px;">${selectorBtns}</div>

                <div class="mw-split">
                    <div class="mw-mandala-frame">
                        ${renderMandalaSVG(w.n, state.mandalaSteps, state.mandalaHint ? targetDigit : null)}
                    </div>

                    <div>
                        ${spotlightHtml}

                        ${done
                            ? `<div class="mw-banner ok" style="margin-top:0;margin-bottom:12px;">
                                <span>🌟 اِكْتَمَلَتْ نَجْمَةُ جَدْوَلِ ${toArabicDigits(w.n)}! ${escapeHtml(w.mandalaNote)}</span>
                               </div>`
                            : ''
                        }

                        <div class="mw-btn-row" style="margin-top:8px;">
                            <button type="button" class="mw-btn mw-btn-soft" data-mw-action="mandala-prev" ${state.mandalaSteps <= 0 ? 'disabled' : ''}>⏮️ السّابِق</button>
                            <button type="button" class="mw-btn ${state.mandalaAuto ? 'mw-btn-coral' : 'mw-btn-gold'}" data-mw-action="mandala-auto">
                                ${state.mandalaAuto ? '⏸️ إيقاف مُؤَقَّت' : '▶️ اُرْسُمي بُهُدوء مَعَ الشَّرْح'}
                            </button>
                            <button type="button" class="mw-btn mw-btn-teal" data-mw-action="mandala-step" ${done ? 'disabled' : ''}>⏭️ خُطْوَةٌ واحِدَة</button>
                            <button type="button" class="mw-btn mw-btn-soft" data-mw-action="mandala-reset">🔄 إِعادَة</button>
                        </div>

                        <div class="mw-speed-row">
                            <span style="font-size:0.84rem;font-weight:800;color:#475569;">سُرْعَةُ الرَّسْمِ التِّلْقائِيّ:</span>
                            <button type="button" class="mw-speed-chip ${state.paceSpeed === 'slow' ? 'active' : ''}" data-mw-action="set-speed" data-mw-val="slow">🐢 هادِئ جِدّاً مَعَ الشَّرْح</button>
                            <button type="button" class="mw-speed-chip ${state.paceSpeed === 'normal' ? 'active' : ''}" data-mw-action="set-speed" data-mw-val="normal">🚶 مُتَوَسِّط</button>
                        </div>

                        <div style="margin-top:14px;">
                            <div style="font-weight:900;font-size:0.9rem;color:#475569;">📋 لاحِظي تَكْرارَ رَقْمِ الآحادِ المُلَوَّنِ بِالذَّهَبِيِّ (١ ← ١٠):</div>
                            <div class="mw-pattern-grid">${patternCells}</div>
                        </div>

                        ${state.mandalaFeedback
                            ? `<div class="mw-banner ${state.mandalaFeedback.ok ? 'ok' : 'warn'}"><span>${escapeHtml(state.mandalaFeedback.text)}</span></div>`
                            : ''
                        }
                    </div>
                </div>
            </section>`;
    }

    /* ── STUDIO 3: INTERACTIVE 10-FINGER MAGIC FOR TABLE 9 ───────────────── */
    function renderFingers() {
        const isPlay = state.fingerMode === 'play';
        const activeInfo = state.fingerBent ? computeNineFingers(state.fingerBent) : null;

        return `
            <section class="mw-stage">
                <div class="mw-stage-head">
                    <div>
                        <h2 class="mw-stage-title">🖐️ سِحْرُ الأَصابِعِ العَشَرَةِ لِجَدْوَلِ ٩</h2>
                        <p class="mw-stage-sub">أَجْمَلُ خُدْعَةٍ عالَمِيَّةٍ! اِضْغَطي عَلى أَيِّ إِصْبَعٍ لِيَنْثَني فَتَقْرَئِينَ ناتِجَ جَدْوَلِ ٩ مُباشَرَةً مِنْ يَدَيْكِ!</p>
                    </div>
                    <button type="button" class="mw-ear-btn" data-mw-action="speak" data-mw-text="اضغطي على أي إصبع من واحد إلى عشرة ليثنى، الأصابع على اليسار هي العشرات، والأصابع على اليمين هي الآحاد!" aria-label="استمعي للطريقة">🔊</button>
                </div>

                <div class="mw-phase-tabs">
                    <button type="button" class="mw-phase-tab ${!isPlay ? 'active' : ''}" data-mw-action="finger-mode" data-mw-val="explore">✨ جَرِّبي بِيَدِكِ (١ ← ١٠)</button>
                    <button type="button" class="mw-phase-tab ${isPlay ? 'active' : ''}" data-mw-action="finger-mode" data-mw-val="play">🎯 تَحَدِّي ثَنْيِ الإِصْبَعِ (نِقاط: ${toArabicDigits(state.fingerScore)})</button>
                </div>

                <div class="mw-hands-box">
                    ${isPlay
                        ? `${renderEquationHTML(9, state.fingerTarget, state.fingerSolved ? 9 * state.fingerTarget : '?')}
                           <p style="font-size:1.05rem;font-weight:900;color:#7c2d12;margin:0 0 10px;">
                               👇 اِضْغَطي عَلى الإِصْبَعِ رَقْم <strong dir="ltr">${state.fingerTarget}</strong> عَلى اليَدِ لِتَكْتَشِفي ناتِجَ <span dir="ltr">9 × ${state.fingerTarget}</span>!
                           </p>`
                        : `${renderEquationHTML(9, activeInfo.factor, activeInfo.product)}
                           <p style="font-size:0.98rem;font-weight:800;color:#475569;margin:0 0 10px;">
                               اِضْغَطي عَلى أَيِّ إِصْبَعٍ مِنْ ١ إِلى ١٠ وَانْظُري لِلسِّحْرِ! ✨
                           </p>`
                    }

                    ${renderTenFingersSVG(state.fingerBent, true)}

                    ${activeInfo
                        ? `<div class="mw-hands-readout">
                            <span class="mw-hand-chip tens">👈 العَشَراتُ يَساراً: ${toArabicDigits(activeInfo.tens)} (${toArabicDigits(activeInfo.tens * 10)})</span>
                            <span class="mw-hand-chip ones">👉 الآحادُ يَميناً: ${toArabicDigits(activeInfo.ones)}</span>
                           </div>`
                        : ''
                    }

                    ${state.fingerFeedback
                        ? `<div class="mw-banner ${state.fingerFeedback.ok ? 'ok' : 'warn'}">
                            <span>${escapeHtml(state.fingerFeedback.text)}</span>
                            ${state.fingerSolved ? `<button type="button" class="mw-btn mw-btn-teal" data-mw-action="finger-next">السُّؤالُ التّالي ⬅️</button>` : ''}
                           </div>`
                        : ''
                    }
                </div>
            </section>`;
    }

    /* ── STUDIO 4: MULTIPLICATION MEMORY MATCH FLIP-CARDS ────────────────── */
    function renderMemory() {
        const matchedPairs = Object.keys(state.memoryMatched).length;
        const allWon = matchedPairs >= 6;
        const quickFilters = [
            { k: 'easy', label: '🌟 السَّهْلَة (١، ٢، ٥، ١٠)' },
            { k: 'mid',  label: '🦋 المُتَوَسِّطَة (٣، ٤، ٩)' },
            { k: 'hard', label: '🏆 الأَبْطال (٦، ٧، ٨)' }
        ];
        const tablePills = WORLDS.map(w =>
            `<button type="button" class="mw-step-pill ${state.memoryFilter === String(w.n) ? 'active' : ''}" data-mw-action="memory-filter" data-mw-val="${w.n}">×${w.n}</button>`
        ).join('');

        const cardsHtml = state.memoryDeck.map((card, idx) => {
            const isMatched = Boolean(state.memoryMatched[card.pairId]);
            const isFlipped = isMatched || state.memoryFlipped.includes(idx);
            const cls = isMatched ? 'matched' : isFlipped ? 'flipped' : '';
            return `
                <button type="button" class="mw-mem-card ${cls}"
                    data-mw-action="memory-flip" data-mw-idx="${idx}"
                    ${isMatched || isFlipped ? 'disabled' : ''}>
                    ${isFlipped
                        ? `<span>${escapeHtml(card.label)}</span><span class="mw-mem-sub">${card.kind === 'eq' ? 'مَسْأَلَة' : 'النّاتِج'}</span>`
                        : `<span>🌟</span>`
                    }
                </button>`;
        }).join('');

        return `
            <section class="mw-stage">
                <div class="mw-stage-head">
                    <div>
                        <h2 class="mw-stage-title">🃏 لُعْبَةُ بِطاقاتِ الذّاكِرَةِ لِجَداوِلِ الضَّرْب</h2>
                        <p class="mw-stage-sub">اِقْلِبي بِطاقَتَيْنِ كُلَّ مَرَّةٍ لِتُطابِقي كُلَّ مَسْأَلَةِ ضَرْبٍ مَعَ ناتِجِها الصَّحيح! • المُطابَقات: ${toArabicDigits(matchedPairs)} / ٦ • المُحاوَلات: ${toArabicDigits(state.memoryMoves)}</p>
                    </div>
                </div>

                <div class="mw-btn-row" style="margin-top:0;margin-bottom:10px;">
                    ${quickFilters.map(f => `<button type="button" class="mw-btn mw-btn-soft ${state.memoryFilter === f.k ? 'active' : ''}" data-mw-action="memory-filter" data-mw-val="${f.k}">${f.label}</button>`).join('')}
                </div>
                <div class="mw-step-pills" style="margin-top:0;margin-bottom:14px;">${tablePills}</div>

                <div class="mw-memory-grid">${cardsHtml}</div>

                ${allWon
                    ? `<div class="mw-banner ok">
                        <span>🎉 بَرافو يا عَبْقَرِيَّة! طابَقْتِ جَميعَ البِطاقاتِ فِي ${toArabicDigits(state.memoryMoves)} مُحاوَلاتٍ!</span>
                        <button type="button" class="mw-btn mw-btn-teal" data-mw-action="memory-filter" data-mw-val="${escapeHtml(state.memoryFilter)}">🔁 جَوْلَةٌ جَديدَة</button>
                       </div>`
                    : ''
                }
            </section>`;
    }

    function render() {
        if (!containerEl) return;
        let body = '';
        if (state.mode === 'hub') body = renderHub();
        else if (state.mode === 'world') body = renderWorld();
        else if (state.mode === 'mandala') body = renderMandala();
        else if (state.mode === 'fingers') body = renderFingers();
        else if (state.mode === 'memory') body = renderMemory();

        containerEl.innerHTML = `<div class="mw-shell">${renderHud()}${body}</div>`;
    }

    /* ── EVENT HANDLERS ──────────────────────────────────────────────────── */
    function setDiscoverStep(nextVal, speakIt) {
        stopTimers();
        state.songStage = 'idle';
        state.sliderVal = Math.max(1, Math.min(10, Number(nextVal) || 1));
        state.visitedRows[state.sliderVal] = true;
        playNote(SCALE_NOTES[(state.sliderVal - 1) % SCALE_NOTES.length], 0.22);
        if (speakIt) {
            speakArabic(`${state.worldNum} ضرب ${state.sliderVal} يساوي ${state.worldNum * state.sliderVal}`);
        }
        render();
    }

    function advanceSingleMandalaStep() {
        stopTimers();
        if (state.mandalaSteps >= 10) return;
        const data = computeStarMandalaPoints(state.mandalaNum, state.mandalaSteps);
        const item = data.sequence[state.mandalaSteps];
        state.mandalaSteps += 1;
        state.mandalaFeedback = null;
        playNote(SCALE_NOTES[(state.mandalaSteps - 1) % SCALE_NOTES.length], 0.28);
        speakArabic(buildMandalaSpokenStep(state.mandalaNum, item));
        if (state.mandalaSteps >= 10) {
            progress.mandalaDone[state.mandalaNum] = true;
            saveProgress();
            awardAppStars(6, 15);
            playTone('ok');
        }
        render();
    }

    function onContainerInput(ev) {
        const slider = ev.target.closest('[data-mw-slider]');
        if (!slider) return;
        setDiscoverStep(slider.value, false);
    }

    function onContainerClick(ev) {
        const btn = ev.target.closest('[data-mw-action]');
        if (!btn) return;
        const action = btn.dataset.mwAction;
        const val = btn.dataset.mwVal;

        if (action === 'exit-app') {
            cleanup();
            if (typeof app !== 'undefined' && typeof app.exitMultiplicationStudio === 'function') {
                app.exitMultiplicationStudio();
            } else if (typeof app !== 'undefined' && typeof app.goHome === 'function') {
                app.goHome();
            }
            return;
        }
        if (action === 'toggle-voice') {
            voiceOn = !voiceOn;
            if (!voiceOn && typeof window !== 'undefined' && window.speechSynthesis) {
                try { window.speechSynthesis.cancel(); } catch (e) {}
            }
            render();
            return;
        }
        if (action === 'speak') {
            speakArabic(btn.dataset.mwText || '', true);
            return;
        }
        if (action === 'set-speed') {
            state.paceSpeed = val === 'normal' ? 'normal' : 'slow';
            render();
            return;
        }
        if (action === 'go-mode') {
            stopTimers();
            if (val === 'memory') {
                startMemoryGame(state.memoryFilter);
            } else if (val === 'mandala') {
                state.mode = 'mandala';
                state.mandalaSteps = 0;
                state.mandalaHint = true;
                state.mandalaFeedback = null;
            } else if (val === 'fingers') {
                state.mode = 'fingers';
                state.fingerMode = 'explore';
                state.fingerBent = 4;
                state.fingerFeedback = null;
            } else {
                state.mode = 'hub';
            }
            render();
            return;
        }

        // Open any of the 10 Worlds
        if (action === 'open-world') {
            openWorld(Number(val) || 1, 'discover');
            return;
        }
        if (action === 'world-phase') {
            if (val === 'bubbles') startBubblePhase();
            else if (val === 'numpad') startNumpadPhase();
            else { stopTimers(); state.phase = 'discover'; }
            render();
            return;
        }
        if (action === 'open-world-mandala') {
            stopTimers();
            state.mode = 'mandala';
            state.mandalaNum = state.worldNum;
            state.mandalaSteps = 0;
            state.mandalaHint = true;
            state.mandalaFeedback = null;
            render();
            return;
        }

        // Phase 1: Calm Guided Table Lesson & Step Controls
        if (action === 'slider-set') {
            setDiscoverStep(val, true);
            return;
        }
        if (action === 'song-prev') {
            if (state.sliderVal > 1) setDiscoverStep(state.sliderVal - 1, true);
            return;
        }
        if (action === 'song-next') {
            if (state.sliderVal < 10) setDiscoverStep(state.sliderVal + 1, true);
            return;
        }
        if (action === 'toggle-song') {
            if (state.isSinging) {
                stopTimers();
                render();
                return;
            }
            const startFrom = (state.songStage === 'done' || state.sliderVal >= 10) ? 1 : state.sliderVal;
            runCalmTableLesson(startFrom);
            return;
        }

        // Phase 2: Floating Bubble Pop
        if (action === 'bubble-peek') {
            state.bubbleShowPicture = true;
            render();
            return;
        }
        if (action === 'bubble-pop') {
            if (state.bubblePopped) return;
            const b = state.bubbleQueue[state.bubbleIdx];
            const ans = state.worldNum * b;
            const picked = Number(val);
            if (picked === ans) {
                playTone('pop');
                state.bubblePopped = true;
                state.bubbleWrongVal = null;
                state.bubbleFeedback = {
                    ok: true,
                    text: `🫧 بَرافو يا بَطَلَة! ${toArabicDigits(state.worldNum)} × ${toArabicDigits(b)} = ${toArabicDigits(ans)}!`
                };
            } else {
                playTone('err');
                state.bubbleWrongVal = picked;
                state.bubbleShowPicture = true;
                state.bubbleFeedback = {
                    ok: false,
                    text: `💡 قَريبَةٌ! عُدِّي المَجموعاتِ فِي الصُّورَةِ أَسْفَلَها ثُمَّ اِفْقَعي الفُقّاعَةَ الصَّحيحَةَ!`
                };
            }
            render();
            return;
        }
        if (action === 'bubble-next') {
            state.bubbleIdx += 1;
            if (state.bubbleIdx >= state.bubbleQueue.length) {
                awardAppStars(5, 15);
                startNumpadPhase();
            } else {
                setupBubbleQuestion();
            }
            render();
            return;
        }

        // Phase 3: Active Recall Numpad
        if (action === 'numpad-key') {
            if (state.numpadStatus === 'ok') return;
            state.numpadStatus = null;
            if (val === 'CLEAR') state.numpadInput = '';
            else if (val === 'DEL') state.numpadInput = state.numpadInput.slice(0, -1);
            else if (state.numpadInput.length < 3) state.numpadInput += val;
            playNote(520, 0.06);
            render();
            return;
        }
        if (action === 'numpad-peek') {
            state.numpadShowPicture = true;
            render();
            return;
        }
        if (action === 'numpad-submit') {
            if (state.numpadStatus === 'ok' || !state.numpadInput) return;
            const b = state.numpadQueue[state.numpadIdx];
            const ans = state.worldNum * b;
            const typed = parseInt(state.numpadInput, 10);
            if (typed === ans) {
                playTone('ok');
                state.numpadStatus = 'ok';
                state.numpadFeedback = {
                    ok: true,
                    text: `🌟 إِجابَةٌ ذَهَبِيَّة! ${toArabicDigits(state.worldNum)} × ${toArabicDigits(b)} = ${toArabicDigits(ans)}!`
                };
            } else {
                playTone('err');
                state.numpadStatus = 'warn';
                state.numpadShowPicture = true;
                state.numpadInput = '';
                state.numpadFeedback = {
                    ok: false,
                    text: `💡 شاهِدي الصُّورَةَ اللَّطيفَةَ أَسْفَلَها، ثُمَّ اُكْتُبي النّاتِجَ مَرَّةً أُخْرى!`
                };
            }
            render();
            return;
        }
        if (action === 'numpad-next') {
            state.numpadIdx += 1;
            state.numpadInput = '';
            state.numpadStatus = null;
            state.numpadFeedback = null;
            state.numpadShowPicture = false;
            if (state.numpadIdx >= state.numpadQueue.length) {
                progress.crownedWorlds[state.worldNum] = true;
                saveProgress();
                awardAppStars(10, 25);
                state.phase = 'crown';
                speakArabic(`مبروك يا أميرة الجداول! أنهيتِ جدول ${state.worldNum} وحصلتِ على التاج الذهبي!`);
            }
            render();
            return;
        }

        // Studio 2: Waldorf Ones-Digit Pattern & Star Mandala
        if (action === 'mandala-table') {
            stopTimers();
            state.mandalaNum = Number(val) || 4;
            state.mandalaSteps = 0;
            state.mandalaHint = true;
            state.mandalaFeedback = null;
            render();
            return;
        }
        if (action === 'mandala-reset') {
            stopTimers();
            state.mandalaSteps = 0;
            state.mandalaFeedback = null;
            render();
            return;
        }
        if (action === 'mandala-prev') {
            stopTimers();
            if (state.mandalaSteps > 0) {
                state.mandalaSteps -= 1;
                state.mandalaFeedback = null;
                playNote(SCALE_NOTES[Math.max(0, state.mandalaSteps - 1) % SCALE_NOTES.length], 0.18);
                render();
            }
            return;
        }
        if (action === 'mandala-step') {
            advanceSingleMandalaStep();
            return;
        }
        if (action === 'mandala-tap') {
            if (state.mandalaSteps >= 10) return;
            stopTimers();
            const data = computeStarMandalaPoints(state.mandalaNum, state.mandalaSteps);
            const expected = data.sequence[state.mandalaSteps];
            const tapped = Number(btn.dataset.mwDigit);
            if (tapped === expected.digit) {
                advanceSingleMandalaStep();
            } else {
                playTone('err');
                state.mandalaFeedback = {
                    ok: false,
                    text: `💡 ناتِجُ ${toArabicDigits(state.mandalaNum)} × ${toArabicDigits(expected.step)} هُوَ ${toArabicDigits(expected.product)}، وَرَقْمُ آحادِهِ هُوَ (${toArabicDigits(expected.digit)}) — اِضْغَطي عَلى الدّائِرَةِ البُرْتُقالِيَّةِ (${toArabicDigits(expected.digit)})!`
                };
                render();
            }
            return;
        }
        if (action === 'mandala-auto') {
            if (state.mandalaAuto) {
                stopTimers();
                render();
                return;
            }
            runCalmMandalaWeave();
            return;
        }

        // Studio 3: Table 9 Interactive 10-Fingers
        if (action === 'finger-mode') {
            if (val === 'play') startFingerChallenge();
            else {
                state.fingerMode = 'explore';
                state.fingerBent = 4;
                state.fingerFeedback = null;
            }
            render();
            return;
        }
        if (action === 'finger-tap') {
            const f = Number(val) || 1;
            if (state.fingerMode === 'explore') {
                state.fingerBent = f;
                const info = computeNineFingers(f);
                playNote(SCALE_NOTES[(f - 1) % SCALE_NOTES.length], 0.2);
                speakArabic(`تسعة ضرب ${f} يساوي ${info.product}`);
                render();
                return;
            }
            if (state.fingerSolved) return;
            if (f === state.fingerTarget) {
                state.fingerBent = f;
                state.fingerSolved = true;
                state.fingerScore += 1;
                progress.fingerWins += 1;
                saveProgress();
                awardAppStars(3, 8);
                playTone('ok');
                const info = computeNineFingers(f);
                state.fingerFeedback = {
                    ok: true,
                    text: `🖐️ سِحْرٌ رائِع! ثَنَيْتِ الإِصْبَعَ ${toArabicDigits(f)}: ${toArabicDigits(info.tens)} يَساراً وَ ${toArabicDigits(info.ones)} يَميناً = ${toArabicDigits(info.product)}!`
                };
            } else {
                playTone('err');
                state.fingerFeedback = {
                    ok: false,
                    text: `💡 نُريدُ حِسابَ ٩ × ${toArabicDigits(state.fingerTarget)} ← اِضْغَطي عَلى الإِصْبَعِ رَقْم ${toArabicDigits(state.fingerTarget)}!`
                };
            }
            render();
            return;
        }
        if (action === 'finger-next') {
            startFingerChallenge();
            render();
            return;
        }

        // Studio 4: Memory Match Flip-Cards
        if (action === 'memory-filter') {
            startMemoryGame(val);
            render();
            return;
        }
        if (action === 'memory-flip') {
            if (state.memoryLock) return;
            const idx = Number(btn.dataset.mwIdx);
            if (isNaN(idx) || !state.memoryDeck[idx]) return;
            if (state.memoryFlipped.includes(idx) || state.memoryMatched[state.memoryDeck[idx].pairId]) return;

            playTone('flip');
            state.memoryFlipped.push(idx);
            if (state.memoryFlipped.length === 2) {
                state.memoryMoves += 1;
                const [i1, i2] = state.memoryFlipped;
                const c1 = state.memoryDeck[i1];
                const c2 = state.memoryDeck[i2];
                if (c1.pairId === c2.pairId) {
                    playTone('ok');
                    state.memoryMatched[c1.pairId] = true;
                    state.memoryFlipped = [];
                    if (Object.keys(state.memoryMatched).length >= 6) {
                        progress.memoryWins += 1;
                        saveProgress();
                        awardAppStars(8, 20);
                        speakArabic('رائعة يا ميرنا! طابقتِ كل بطاقات الضرب بنجاح!');
                    }
                } else {
                    state.memoryLock = true;
                    render();
                    memoryFlipTimer = setTimeout(() => {
                        state.memoryFlipped = [];
                        state.memoryLock = false;
                        render();
                    }, 850);
                    return;
                }
            }
            render();
        }
    }

    /* ── PUBLIC API ──────────────────────────────────────────────────────── */
    function init(container, initialMode, tableNum) {
        cleanup();
        loadProgress();
        containerEl = container || document.getElementById('multiplication-studio-container') || document.getElementById('view-math-map');
        if (!containerEl) return;

        if (!containerEl.dataset.mwBound) {
            containerEl.addEventListener('click', onContainerClick);
            containerEl.addEventListener('input', onContainerInput);
            containerEl.dataset.mwBound = '1';
        }

        if (tableNum && WORLD_MAP[Number(tableNum)]) {
            openWorld(Number(tableNum), 'discover');
            return;
        }
        if (initialMode === 'mandala') {
            state.mode = 'mandala';
            state.mandalaSteps = 0;
            state.mandalaHint = true;
            state.mandalaFeedback = null;
        } else if (initialMode === 'fingers') {
            state.mode = 'fingers';
            state.fingerMode = 'explore';
            state.fingerBent = 4;
            state.fingerFeedback = null;
        } else if (initialMode === 'memory') {
            startMemoryGame('4');
        } else {
            state.mode = 'hub';
        }
        render();
    }

    const api = {
        STORAGE_KEY,
        WORLDS,
        toArabicDigits,
        renderEquationHTML,
        splitProductDigits,
        getPacingTimings,
        computeStarMandalaPoints,
        computeNineFingers,
        generateBubbleChoices,
        buildMemoryDeck,
        cleanProgress,
        renderMandalaSVG,
        renderTenFingersSVG,
        init,
        cleanup
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    return api;
})();
