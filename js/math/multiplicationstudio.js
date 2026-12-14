/* ==========================================================================
   Mirna's 3D Multiplication Architects Studio (مَمْلَكَةُ جَداوِلِ الضَّرْبِ 3D)
   100% Pure Arabic UI — Zero Foreign Words.
   Built around Realistic Mathematics Education principles:
     - 3D Isometric Cube Tower Builder (1..10 x 1..10) with live Smart Split
       and 3D Commutative Rotation (a x b = b x a) + Frog-Hop Number Line
     - All 10 Multiplication Tables (1..10) organized in 3 Cognitive Tiers
       (Golden Anchors -> Doubling & Magic 9 -> Genius Summit)
     - Missing-Factor Detective challenges (7 x ? = 42) + Live 3D Hint Reveal
     - Genius Tower-Splitter Studio (12 toughest facts solved in 3 visual steps)
     - Adaptive Speed Blitz with circular SVG timer & +3s streak bonus
     - Interactive 10x10 Mastery Heatmap (with automatic commutative twin credit)
     - Printable Golden Multiplication Genius Diploma
   ========================================================================== */

const MultiplicationStudio = (function () {
    'use strict';

    const STORAGE_KEY = 'mirna_multiplication_3d_v1';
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

    /* ── ALL 10 MULTIPLICATION TABLES METADATA (3 COGNITIVE TIERS) ───────── */
    const TABLES_META = [
        {
            n: 1, tier: 1, icon: '🪞', color: '#0f766e', soft: '#e6f6f3',
            tierLabel: 'المُسْتَوى الأَوَّل: الأَعْمِدَةُ الذَّهَبِيَّةُ السَّهْلَة',
            title: 'جَدْوَلُ ١ — المِرْآةُ السِّحْرِيَّة',
            badge: 'العَمودُ الذَّهَبِي',
            trick: 'أَيُّ عَدَدٍ يُضْرَبُ فِي ١ يَرى نَفْسَهُ فِي المِرْآةِ كَما هُوَ تَماماً! مِثال: ١ × ٨ = ٨.',
            story: 'صَفٌّ واحِدٌ فَقَط مِنَ المُكَعَّباتِ — لِذا يَبْقى العَدَدُ كَما هُوَ.'
        },
        {
            n: 10, tier: 1, icon: '🚀', color: '#1d4e89', soft: '#eaf2fc',
            tierLabel: 'المُسْتَوى الأَوَّل: الأَعْمِدَةُ الذَّهَبِيَّةُ السَّهْلَة',
            title: 'جَدْوَلُ ١٠ — صاروخُ الصِّفْرِ الذَّهَبِي',
            badge: 'العَمودُ الذَّهَبِي',
            trick: 'أَضيفِي صِفْراً واحِداً عَلى يَمينِ العَدَدِ فَقَط! مِثال: ١٠ × ٧ = ٧٠.',
            story: 'كُلُّ طابَقٍ يَحْمِلُ عَشَرَةً كامِلَةً، وَهُوَ سِرُّ حَلِّ جَدْوَلَيْ ٥ وَ ٩!'
        },
        {
            n: 2, tier: 1, icon: '🦋', color: '#0284c7', soft: '#e0f2fe',
            tierLabel: 'المُسْتَوى الأَوَّل: الأَعْمِدَةُ الذَّهَبِيَّةُ السَّهْلَة',
            title: 'جَدْوَلُ ٢ — جَناحا الفَراشَةِ (الضِّعْف)',
            badge: 'العَمودُ الذَّهَبِي',
            trick: 'الضَّرْبُ فِي ٢ يَعْني جَمْعَ العَدَدِ مَعَ نَفْسِهِ! مِثال: ٢ × ٧ = ٧ + ٧ = ١٤.',
            story: 'جَناحانِ مُتَماثِلانِ؛ إِنْ أَتْقَنْتِ الضِّعْفَ فَتَحْتِ بابَ جَدْوَلَيْ ٤ وَ ٨!'
        },
        {
            n: 5, tier: 1, icon: '✋', color: '#c97d14', soft: '#fef6df',
            tierLabel: 'المُسْتَوى الأَوَّل: الأَعْمِدَةُ الذَّهَبِيَّةُ السَّهْلَة',
            title: 'جَدْوَلُ ٥ — قَفَزاتُ اليَدِ الخَمْسِيَّة',
            badge: 'العَمودُ الذَّهَبِي',
            trick: 'جَدْوَلُ ٥ هُوَ نِصْفُ جَدْوَلِ ١٠ تَماماً! وَناتِجُهُ يَنْتَهي دائِماً بِـ ٠ أَوْ ٥.',
            story: 'اِقْفِزي خَمْسَةً خَمْسَةً كَعَقْرَبِ الدَّقائِقِ، وَبِهِ نَفُكُّ جَدْوَلَيْ ٦ وَ ٧!'
        },
        {
            n: 4, tier: 2, icon: '🍀', color: '#2b7a4b', soft: '#e7f6ed',
            tierLabel: 'المُسْتَوى الثّاني: أَسْرارُ التَّضْعيفِ وَسِحْرُ التِّسْعَة',
            title: 'جَدْوَلُ ٤ — الضِّعْفُ مَرَّتَيْن',
            badge: 'سِرُّ التَّضْعيف',
            trick: 'ضاعِفي العَدَدَ مَرَّةً (×٢)، ثُمَّ ضاعِفي النّاتِجَ مَرَّةً ثانِيَةً! مِثال: ٤ × ٦ ← ١٢ ← ٢٤.',
            story: 'بُرْجانِ مُتَطابِقانِ مِنْ جَدْوَلِ ٢ يُكَوِّنانِ جَدْوَلَ ٤ بِلا عَناء!'
        },
        {
            n: 3, tier: 2, icon: '🔺', color: '#d95d39', soft: '#fdefea',
            tierLabel: 'المُسْتَوى الثّاني: أَسْرارُ التَّضْعيفِ وَسِحْرُ التِّسْعَة',
            title: 'جَدْوَلُ ٣ — الضِّعْفُ + واحِد',
            badge: 'سِرُّ التَّقْسيم',
            trick: 'اِحْسِبي الضِّعْفَ (×٢) ثُمَّ أَضيفي العَدَدَ مَرَّةً واحِدَةً! مِثال: ٣ × ٧ = ١٤ + ٧ = ٢١.',
            story: 'صَفّانِ سَهْلانِ وَفَوْقَهُما صَفٌّ إِضافِيٌّ واحِدٌ فَقَط.'
        },
        {
            n: 9, tier: 2, icon: '🪄', color: '#b45309', soft: '#fef3c7',
            tierLabel: 'المُسْتَوى الثّاني: أَسْرارُ التَّضْعيفِ وَسِحْرُ التِّسْعَة',
            title: 'جَدْوَلُ ٩ — سِحْرُ العَشَرَةِ ناقِصُ واحِد',
            badge: 'الخُدْعَةُ العَبْقَرِيَّة',
            trick: 'اِضْرِبي فِي ١٠ السَّهْلِ ثُمَّ اِطْرَحي العَدَدَ مَرَّةً واحِدَةً! مِثال: ٩ × ٧ = ٧٠ − ٧ = ٦٣.',
            story: 'وَسِرٌّ إِضافِيٌّ: مَجْموعُ رَقْمَيِ النّاتِجِ يساوي ٩ دائِماً (٦ + ٣ = ٩)!'
        },
        {
            n: 6, tier: 3, icon: '🐝', color: '#0f766e', soft: '#e6f6f3',
            tierLabel: 'المُسْتَوى الثّالِث: قِمَّةُ العَباقِرَة (التَّقْسيمُ الذَّكِي)',
            title: 'جَدْوَلُ ٦ — خَمْسَةٌ + واحِد',
            badge: 'قِمَّةُ العَباقِرَة',
            trick: 'قَسِّمي ٦ دائِماً إِلى ٥ السَّهْلِ + ١! مِثال: ٦ × ٨ = ٤٠ + ٨ = ٤٨.',
            story: 'مَهْما كَبُرَ الرَّقْمُ، خَمسَةٌ سَهْلٌ وَواحِدٌ مِرْآةٌ — فَيُصْبِحُ الحَلُّ لُعْبَةً!'
        },
        {
            n: 8, tier: 3, icon: '🐙', color: '#1d4e89', soft: '#eaf2fc',
            tierLabel: 'المُسْتَوى الثّالِث: قِمَّةُ العَباقِرَة (التَّقْسيمُ الذَّكِي)',
            title: 'جَدْوَلُ ٨ — أَرْبَعَةٌ + أَرْبَعَة (ضِعْفُ ٤)',
            badge: 'قِمَّةُ العَباقِرَة',
            trick: 'ضاعِفي ثَلاثَ مَرّات (×٢ ← ×٤ ← ×٨)، أَوْ اِجْمَعي (٤×) + (٤×)! مِثال: ٨ × ٧ = ٢٨ + ٢٨ = ٥٦.',
            story: 'الأُخْطُبوطُ يَمْلِكُ ٤ أَذْرُعٍ يَميناً وَ ٤ يَساراً — ضِعْفُ جَدْوَلِ ٤ تَماماً!'
        },
        {
            n: 7, tier: 3, icon: '🌈', color: '#be123c', soft: '#ffe4e6',
            tierLabel: 'المُسْتَوى الثّالِث: قِمَّةُ العَباقِرَة (التَّقْسيمُ الذَّكِي)',
            title: 'جَدْوَلُ ٧ — بَطَلُ التَّقْسيمِ الذَّكِي (٥ + ٢)',
            badge: 'تاجُ العَبْقَرِيَّة',
            trick: 'قَسِّمي ٧ دائِماً إِلى ٥ السَّهْلِ + ٢ السَّهْلِ! مِثال: ٧ × ٨ = ٤٠ + ١٦ = ٥٦.',
            story: 'أَقْوى جَداوِلِ القِمَّةِ يَسْتَسْلِمُ فَوْراً أَمامَ سِلاحِ التَّقْسيمِ (٥ + ٢)!'
        }
    ];

    const TABLE_MAP = Object.fromEntries(TABLES_META.map(t => [t.n, t]));

    /* ── 12 TOUGHEST FACTS FOR THE GENIUS TOWER-SPLITTER STUDIO ──────────── */
    const SPLITTER_CASES = [
        { id: 's1',  a: 7, b: 8, title: 'بُرْجُ القِمَّةِ الشَّهِير (٧ × ٨)' },
        { id: 's2',  a: 6, b: 7, title: 'بُرْجُ النَّحْلِ وَقَوْسِ قُزَح (٦ × ٧)' },
        { id: 's3',  a: 9, b: 7, title: 'سِحْرُ العَشَرَةِ ناقِصُ واحِد (٩ × ٧)' },
        { id: 's4',  a: 6, b: 8, title: 'بُرْجُ المِئْذَنَةِ المُرْتَفِع (٦ × ٨)' },
        { id: 's5',  a: 7, b: 7, title: 'المُرَبَّعُ السَّحْرِيّ (٧ × ٧)' },
        { id: 's6',  a: 8, b: 8, title: 'بُرْجُ الأُخْطُبوطِ المُضاعَف (٨ × ٨)' },
        { id: 's7',  a: 9, b: 8, title: 'عَمودُ التِّسْعَةِ القَوِيّ (٩ × ٨)' },
        { id: 's8',  a: 7, b: 9, title: 'تَحَدِّي التَّقْسيمِ الكَبير (٧ × ٩)' },
        { id: 's9',  a: 6, b: 9, title: 'خَمْسَةٌ وَواحِدٌ مَعَ تِسْعَة (٦ × ٩)' },
        { id: 's10', a: 8, b: 6, title: 'ضِعْفُ الأَرْبَعَةِ السَّريع (٨ × ٦)' },
        { id: 's11', a: 9, b: 6, title: 'عَشَرَةُ سِتّات ناقِصُ سِتَّة (٩ × ٦)' },
        { id: 's12', a: 9, b: 9, title: 'تاجُ العَبْقَرِيَّةِ الأَخير (٩ × ٩)' }
    ];

    /* ── PURE MATHEMATICAL STRATEGY ENGINE ───────────────────────────────── */
    function computeSmartSplit(a, b) {
        const A = Math.max(1, Math.min(10, Math.round(Number(a) || 1)));
        const B = Math.max(1, Math.min(10, Math.round(Number(b) || 1)));
        const total = A * B;

        if (A === 1) {
            return {
                a: A, b: B, kind: 'direct', part1A: 1, part2A: 0, p1: B, p2: 0, total,
                splitAtRow: 1,
                title: 'المِرْآةُ السِّحْرِيَّة (×١)',
                formulaLtr: `1 × ${B} = ${B}`,
                hintAr: `صَفٌّ واحِدٌ فَقَط فيهِ ${toArabicDigits(B)} مُكَعَّبات ← النّاتِجُ ${toArabicDigits(total)}.`
            };
        }
        if (A === 10) {
            return {
                a: A, b: B, kind: 'direct', part1A: 10, part2A: 0, p1: 10 * B, p2: 0, total,
                splitAtRow: 10,
                title: 'صاروخُ الصِّفْرِ الذَّهَبِي (×١٠)',
                formulaLtr: `10 × ${B} = ${total}`,
                hintAr: `أَضيفي صِفْراً يَمينَ ${toArabicDigits(B)} ← فَيُصْبِحُ ${toArabicDigits(total)} فَوْراً!`
            };
        }
        if (A === 5) {
            return {
                a: A, b: B, kind: 'direct', part1A: 5, part2A: 0, p1: 5 * B, p2: 0, total,
                splitAtRow: 5,
                title: 'نِصْفُ العَشَرَةِ الذَّهَبِي (×٥)',
                formulaLtr: `5 × ${B} = (${10 * B}) ÷ 2 = ${total}`,
                hintAr: `١٠ × ${toArabicDigits(B)} = ${toArabicDigits(10 * B)}، وَنِصْفُها تَماماً هُوَ ${toArabicDigits(total)}!`
            };
        }
        if (A === 2) {
            return {
                a: A, b: B, kind: 'add', part1A: 1, part2A: 1, p1: B, p2: B, total,
                splitAtRow: 1,
                title: 'جَناحا الفَراشَةِ (الضِّعْف)',
                formulaLtr: `(1 × ${B}) + (1 × ${B}) = ${B} + ${B} = ${total}`,
                hintAr: `اِجْمَعي ${toArabicDigits(B)} + ${toArabicDigits(B)} = ${toArabicDigits(total)}!`
            };
        }
        if (A === 3) {
            const p1 = 2 * B;
            const p2 = B;
            return {
                a: A, b: B, kind: 'add', part1A: 2, part2A: 1, p1, p2, total,
                splitAtRow: 2,
                title: 'ضِعْفٌ + واحِد (٢ + ١)',
                formulaLtr: `(2 × ${B}) + (1 × ${B}) = ${p1} + ${p2} = ${total}`,
                hintAr: `اِحْسِبي ٢ × ${toArabicDigits(B)} = ${toArabicDigits(p1)}، ثُمَّ أَضيفي ${toArabicDigits(p2)} ← ${toArabicDigits(total)}!`
            };
        }
        if (A === 4) {
            const p1 = 2 * B;
            const p2 = 2 * B;
            return {
                a: A, b: B, kind: 'add', part1A: 2, part2A: 2, p1, p2, total,
                splitAtRow: 2,
                title: 'ضِعْفُ الضِّعْف (٢ + ٢)',
                formulaLtr: `(2 × ${B}) + (2 × ${B}) = ${p1} + ${p2} = ${total}`,
                hintAr: `ضِعْفُ ${toArabicDigits(B)} هُوَ ${toArabicDigits(p1)}، وَضِعْفُ ${toArabicDigits(p1)} هُوَ ${toArabicDigits(total)}!`
            };
        }
        if (A === 6) {
            const p1 = 5 * B;
            const p2 = B;
            return {
                a: A, b: B, kind: 'add', part1A: 5, part2A: 1, p1, p2, total,
                splitAtRow: 5,
                title: 'خَمْسَةٌ + واحِد (٥ + ١)',
                formulaLtr: `(5 × ${B}) + (1 × ${B}) = ${p1} + ${p2} = ${total}`,
                hintAr: `قَسِّمي ٦ إِلى ٥ + ١: (${toArabicDigits(p1)}) + (${toArabicDigits(p2)}) = ${toArabicDigits(total)}!`
            };
        }
        if (A === 7) {
            const p1 = 5 * B;
            const p2 = 2 * B;
            return {
                a: A, b: B, kind: 'add', part1A: 5, part2A: 2, p1, p2, total,
                splitAtRow: 5,
                title: 'خَمْسَةٌ + اِثْنان (٥ + ٢)',
                formulaLtr: `(5 × ${B}) + (2 × ${B}) = ${p1} + ${p2} = ${total}`,
                hintAr: `قَسِّمي ٧ إِلى ٥ + ٢: (${toArabicDigits(p1)}) + (${toArabicDigits(p2)}) = ${toArabicDigits(total)}!`
            };
        }
        if (A === 8) {
            const p1 = 4 * B;
            const p2 = 4 * B;
            return {
                a: A, b: B, kind: 'add', part1A: 4, part2A: 4, p1, p2, total,
                splitAtRow: 4,
                title: 'أَرْبَعَةٌ + أَرْبَعَة (ضِعْفُ ٤)',
                formulaLtr: `(4 × ${B}) + (4 × ${B}) = ${p1} + ${p2} = ${total}`,
                hintAr: `٤ × ${toArabicDigits(B)} = ${toArabicDigits(p1)}، وَضِعْفُها ${toArabicDigits(p1)} + ${toArabicDigits(p1)} = ${toArabicDigits(total)}!`
            };
        }
        // A === 9
        const p1 = 10 * B;
        const p2 = B;
        return {
            a: A, b: B, kind: 'sub', part1A: 10, part2A: 1, p1, p2, total,
            splitAtRow: 9,
            title: 'عَشَرَةٌ ناقِصُ واحِد (١٠ − ١)',
            formulaLtr: `(10 × ${B}) − (1 × ${B}) = ${p1} − ${p2} = ${total}`,
            hintAr: `اِضْرِبي فِي ١٠ (${toArabicDigits(p1)}) ثُمَّ اِطْرَحي صَفّاً واحِداً (− ${toArabicDigits(p2)}) = ${toArabicDigits(total)}!`
        };
    }

    /* ── MASTERY & ADAPTIVE PROGRESS ENGINE (PURE FUNCTIONS) ─────────────── */
    function cleanProgress(raw) {
        const base = {
            completedTables: {},
            facts: {},
            splitSolved: {},
            bestBlitz: 0,
            totalCorrect: 0,
            starsEarned: 0
        };
        if (!raw || typeof raw !== 'object') return base;
        if (raw.completedTables && typeof raw.completedTables === 'object') {
            for (let n = 1; n <= 10; n++) {
                if (raw.completedTables[n]) base.completedTables[n] = true;
            }
        }
        if (raw.facts && typeof raw.facts === 'object') {
            for (const [k, v] of Object.entries(raw.facts)) {
                if (/^(10|[1-9])x(10|[1-9])$/.test(k) && v && typeof v === 'object') {
                    base.facts[k] = {
                        right: Math.max(0, Math.floor(Number(v.right) || 0)),
                        wrong: Math.max(0, Math.floor(Number(v.wrong) || 0)),
                        streak: Math.max(0, Math.floor(Number(v.streak) || 0))
                    };
                }
            }
        }
        if (raw.splitSolved && typeof raw.splitSolved === 'object') {
            for (const c of SPLITTER_CASES) {
                if (raw.splitSolved[c.id]) base.splitSolved[c.id] = true;
            }
        }
        base.bestBlitz = Math.max(0, Math.floor(Number(raw.bestBlitz) || 0));
        base.totalCorrect = Math.max(0, Math.floor(Number(raw.totalCorrect) || 0));
        base.starsEarned = Math.max(0, Math.floor(Number(raw.starsEarned) || 0));
        return base;
    }

    function factKey(a, b) {
        return `${a}x${b}`;
    }

    function getFactStatus(progress, a, b) {
        const entry = progress && progress.facts && progress.facts[factKey(a, b)];
        if (!entry || (entry.right === 0 && entry.wrong === 0)) return 'unseen';
        if (entry.right >= 2 && entry.right > entry.wrong) return 'mastered';
        if (entry.wrong > 0 && entry.right <= entry.wrong) return 'weak';
        return 'learning';
    }

    function recordFactResult(progress, a, b, isCorrect) {
        const p = cleanProgress(progress);
        const A = Math.max(1, Math.min(10, Math.round(Number(a) || 1)));
        const B = Math.max(1, Math.min(10, Math.round(Number(b) || 1)));
        const k1 = factKey(A, B);
        const cur1 = p.facts[k1] || { right: 0, wrong: 0, streak: 0 };
        if (isCorrect) {
            cur1.right += 1;
            cur1.streak += 1;
            p.totalCorrect += 1;
        } else {
            cur1.wrong += 1;
            cur1.streak = 0;
        }
        p.facts[k1] = cur1;

        // Commutative twin automatic credit on correct answers (a x b === b x a)!
        if (isCorrect && A !== B) {
            const k2 = factKey(B, A);
            const cur2 = p.facts[k2] || { right: 0, wrong: 0, streak: 0 };
            cur2.right += 1;
            cur2.streak += 1;
            p.facts[k2] = cur2;
        }
        return p;
    }

    function getMasteredCount(progress) {
        const p = cleanProgress(progress);
        let mastered = 0, learning = 0, weak = 0;
        for (let a = 1; a <= 10; a++) {
            for (let b = 1; b <= 10; b++) {
                const st = getFactStatus(p, a, b);
                if (st === 'mastered') mastered++;
                else if (st === 'learning') learning++;
                else if (st === 'weak') weak++;
            }
        }
        return { mastered, learning, weak, unseen: 100 - mastered - learning - weak, total: 100 };
    }

    function pickAdaptiveFact(progress, filterMode, lastKey, rng) {
        const rand = typeof rng === 'function' ? rng : Math.random;
        const p = cleanProgress(progress);
        const pool = [];

        if (filterMode === 'anchors') {
            for (const a of [1, 2, 5, 10]) {
                for (let b = 1; b <= 10; b++) pool.push({ a, b, weight: 1 });
            }
        } else if (filterMode === 'hard') {
            for (const a of [6, 7, 8, 9]) {
                for (const b of [3, 4, 6, 7, 8, 9]) pool.push({ a, b, weight: 1 });
            }
        } else if (filterMode === 'adaptive') {
            for (let a = 2; a <= 10; a++) {
                for (let b = 2; b <= 10; b++) {
                    const st = getFactStatus(p, a, b);
                    let w = 1;
                    if (st === 'weak') w = 12;
                    else if (st === 'unseen') w = (a >= 6 || b >= 6) ? 5 : 3;
                    else if (st === 'learning') w = 4;
                    else w = 1;
                    pool.push({ a, b, weight: w });
                }
            }
        } else {
            for (let a = 1; a <= 10; a++) {
                for (let b = 1; b <= 10; b++) pool.push({ a, b, weight: 1 });
            }
        }

        const filtered = pool.filter(item => factKey(item.a, item.b) !== lastKey);
        const candidates = filtered.length ? filtered : pool;
        const totalWeight = candidates.reduce((s, x) => s + x.weight, 0);
        let r = rand() * totalWeight;
        for (const item of candidates) {
            r -= item.weight;
            if (r <= 0) return { a: item.a, b: item.b };
        }
        return { a: candidates[0].a, b: candidates[0].b };
    }

    function generateChoices(correct, a, b, maxVal) {
        const cap = maxVal || 100;
        const set = new Set([correct]);
        const smartDistractors = [
            correct + a,
            correct - a,
            correct + b,
            correct - b,
            correct + 1,
            correct - 1,
            correct + 10,
            correct - 10,
            a + b
        ].filter(v => v >= 1 && v <= cap && v !== correct);

        for (const cand of smartDistractors) {
            if (set.size >= 4) break;
            set.add(cand);
        }
        let step = 2;
        while (set.size < 4) {
            const v = correct + step;
            if (v >= 1 && v <= cap && !set.has(v)) set.add(v);
            else if (correct - step >= 1 && !set.has(correct - step)) set.add(correct - step);
            step++;
        }
        const arr = Array.from(set);
        // Deterministic-friendly Fisher-Yates shuffle
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    /* ── REAL 3D ISOMETRIC CUBE TOWER SVG ENGINE ─────────────────────────── */
    function render3DTowerSVG(rows, cols, opts = {}) {
        const R = Math.max(1, Math.min(10, Math.round(Number(rows) || 1)));
        const C = Math.max(1, Math.min(10, Math.round(Number(cols) || 1)));
        const splitMode = Boolean(opts.splitMode);
        const hideTotal = Boolean(opts.hideTotal);
        const split = computeSmartSplit(R, C);
        const isSubSplit = splitMode && split.kind === 'sub';
        const isAddSplit = splitMode && split.kind === 'add';
        const drawRows = isSubSplit ? 10 : R;

        const W = 460;
        const H = 290;
        const gapRows = (isAddSplit || isSubSplit) ? 1.15 : 0;
        const maxSpan = Math.max(drawRows + gapRows, C);
        // Dynamic isometric tile sizing so 1x1 looks bold and 10x10 fits cleanly
        const tw = Math.max(14.5, Math.min(28, 172 / maxSpan));
        const th = tw * 0.52;
        const ch = tw * 0.72;

        // Compute true bounding box to center the 3D tower flawlessly
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        const rowEff = (r) => {
            if (isAddSplit && r >= split.splitAtRow) return r + gapRows;
            if (isSubSplit && r === 9) return r + 1.15;
            return r;
        };
        for (let r = 0; r < drawRows; r++) {
            const re = rowEff(r);
            for (let c = 0; c < C; c++) {
                const lift = (isSubSplit && r === 9) ? -10 : 0;
                const x = (c - re) * tw;
                const y = (c + re) * th + lift;
                if (x - tw < minX) minX = x - tw;
                if (x + tw > maxX) maxX = x + tw;
                if (y - ch < minY) minY = y - ch;
                if (y + 2 * th > maxY) maxY = y + 2 * th;
            }
        }
        const ox = (W - (minX + maxX)) / 2;
        const oy = (H - (minY + maxY)) / 2 + 8;

        const cubes = [];
        // Ground architectural shadow base
        const shadowCx = W / 2;
        const shadowCy = Math.min(H - 18, oy + maxY + 4);
        const shadowRx = Math.min(200, (maxX - minX) * 0.48 + 16);
        cubes.push(`<ellipse cx="${shadowCx.toFixed(1)}" cy="${shadowCy.toFixed(1)}" rx="${shadowRx.toFixed(1)}" ry="14" fill="rgba(42,32,16,0.09)"/>`);

        for (let r = 0; r < drawRows; r++) {
            const re = rowEff(r);
            const isWingB = isAddSplit && r >= split.splitAtRow;
            const isGhostMinus = isSubSplit && r === 9;
            const liftY = isGhostMinus ? -10 : 0;

            let topFill = '#34d399', leftFill = '#0f766e', rightFill = '#14b8a6', stroke = '#064e3b', dash = '', opacity = '1';
            if (isWingB) {
                topFill = '#fb923c'; leftFill = '#c2410c'; rightFill = '#ea580c'; stroke = '#7c2d12';
            } else if (isGhostMinus) {
                topFill = 'rgba(248,113,113,0.45)'; leftFill = 'rgba(220,38,38,0.42)'; rightFill = 'rgba(239,68,68,0.48)';
                stroke = '#b91c1c'; dash = 'stroke-dasharray="3 2"'; opacity = '0.92';
            } else if (opts.rotatedAccent) {
                topFill = '#60a5fa'; leftFill = '#1d4e89'; rightFill = '#2563eb'; stroke = '#1e3a8a';
            }

            for (let c = 0; c < C; c++) {
                const x = ox + (c - re) * tw;
                const y = oy + (c + re) * th + liftY;
                const pTop = `${x.toFixed(1)},${(y - ch).toFixed(1)} ${(x + tw).toFixed(1)},${(y + th - ch).toFixed(1)} ${x.toFixed(1)},${(y + 2 * th - ch).toFixed(1)} ${(x - tw).toFixed(1)},${(y + th - ch).toFixed(1)}`;
                const pLeft = `${(x - tw).toFixed(1)},${(y + th - ch).toFixed(1)} ${x.toFixed(1)},${(y + 2 * th - ch).toFixed(1)} ${x.toFixed(1)},${(y + 2 * th).toFixed(1)} ${(x - tw).toFixed(1)},${(y + th).toFixed(1)}`;
                const pRight = `${(x + tw).toFixed(1)},${(y + th - ch).toFixed(1)} ${x.toFixed(1)},${(y + 2 * th - ch).toFixed(1)} ${x.toFixed(1)},${(y + 2 * th).toFixed(1)} ${(x + tw).toFixed(1)},${(y + th).toFixed(1)}`;
                cubes.push(
                    `<g opacity="${opacity}">` +
                    `<polygon points="${pLeft}" fill="${leftFill}" stroke="${stroke}" stroke-width="0.9" ${dash}/>` +
                    `<polygon points="${pRight}" fill="${rightFill}" stroke="${stroke}" stroke-width="0.9" ${dash}/>` +
                    `<polygon points="${pTop}" fill="${topFill}" stroke="${stroke}" stroke-width="0.9" ${dash}/>` +
                    `</g>`
                );
            }
        }

        // Top corner badges showing dimensions & split wing equations
        const dimLeft = `${toArabicDigits(R)} صُفوف`;
        const dimRight = `${toArabicDigits(C)} أَعْمِدَة`;
        let badges = `
            <g>
                <rect x="10" y="10" width="106" height="28" rx="14" fill="#0f766e" opacity="0.92"/>
                <text x="63" y="29" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="800" font-family="Cairo,sans-serif">${dimLeft}</text>
                <rect x="${W - 116}" y="10" width="106" height="28" rx="14" fill="#1d4e89" opacity="0.92"/>
                <text x="${W - 63}" y="29" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="800" font-family="Cairo,sans-serif">${dimRight}</text>
            </g>`;

        if (isAddSplit) {
            const p1Txt = hideTotal ? `${split.part1A} × ${C}` : `${split.part1A} × ${C} = ${split.p1}`;
            const p2Txt = hideTotal ? `${split.part2A} × ${C}` : `${split.part2A} × ${C} = ${split.p2}`;
            badges += `
                <g direction="ltr">
                    <rect x="10" y="${H - 36}" width="144" height="28" rx="14" fill="#e6f6f3" stroke="#0f766e" stroke-width="1.6"/>
                    <text x="82" y="${H - 17}" text-anchor="middle" fill="#0f514a" font-size="13" font-weight="900" font-family="Cairo,sans-serif">${p1Txt}</text>
                    <rect x="${W - 154}" y="${H - 36}" width="144" height="28" rx="14" fill="#fdefea" stroke="#d95d39" stroke-width="1.6"/>
                    <text x="${W - 82}" y="${H - 17}" text-anchor="middle" fill="#9a3412" font-size="13" font-weight="900" font-family="Cairo,sans-serif">+ ${p2Txt}</text>
                </g>`;
        } else if (isSubSplit) {
            const p1Txt = hideTotal ? `10 × ${C}` : `10 × ${C} = ${split.p1}`;
            const p2Txt = hideTotal ? `− 1 × ${C}` : `− 1 × ${C} = −${split.p2}`;
            badges += `
                <g direction="ltr">
                    <rect x="10" y="${H - 36}" width="144" height="28" rx="14" fill="#e6f6f3" stroke="#0f766e" stroke-width="1.6"/>
                    <text x="82" y="${H - 17}" text-anchor="middle" fill="#0f514a" font-size="13" font-weight="900" font-family="Cairo,sans-serif">${p1Txt}</text>
                    <rect x="${W - 160}" y="${H - 36}" width="150" height="28" rx="14" fill="#fee2e2" stroke="#dc2626" stroke-width="1.6"/>
                    <text x="${W - 85}" y="${H - 17}" text-anchor="middle" fill="#991b1b" font-size="13" font-weight="900" font-family="Cairo,sans-serif">${p2Txt}</text>
                </g>`;
        }

        return `<svg class="ms-3d-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="بُرْجٌ ثُلاثِيُّ الأَبْعادِ ${R} في ${C}">
            <defs>
                <pattern id="msGridPat" width="24" height="24" patternUnits="userSpaceOnUse">
                    <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(160,136,96,0.14)" stroke-width="1"/>
                </pattern>
            </defs>
            <rect width="${W}" height="${H}" rx="18" fill="url(#msGridPat)"/>
            ${cubes.join('')}
            ${badges}
        </svg>`;
    }

    /* ── FROG-HOP SKIP-COUNTING NUMBER LINE SVG ──────────────────────────── */
    function renderFrogHopSVG(count, step, hideLast) {
        const hops = Math.max(1, Math.min(10, count));
        const W = 440;
        const H = 84;
        const padX = 24;
        const lineY = 58;
        const usable = W - padX * 2;
        const dx = usable / hops;

        let arcs = '';
        let ticks = '';
        for (let i = 0; i <= hops; i++) {
            const x = padX + i * dx;
            const val = i * step;
            const isLast = i === hops;
            const lbl = (isLast && hideLast) ? '؟' : String(val);
            ticks += `
                <circle cx="${x.toFixed(1)}" cy="${lineY}" r="${isLast ? 5.5 : 3.5}" fill="${isLast ? '#d95d39' : '#0f766e'}"/>
                <text x="${x.toFixed(1)}" y="${lineY + 18}" text-anchor="middle" fill="${isLast ? '#9a3412' : '#1e293b'}" font-size="${hops >= 9 ? 11 : 12}" font-weight="900" font-family="Cairo,sans-serif">${lbl}</text>`;
            if (i < hops) {
                const nx = padX + (i + 1) * dx;
                const mx = (x + nx) / 2;
                arcs += `<path d="M ${x.toFixed(1)} ${lineY - 2} Q ${mx.toFixed(1)} 18 ${nx.toFixed(1)} ${lineY - 2}" fill="none" stroke="#0f766e" stroke-width="2.2" stroke-dasharray="4 2"/>`;
                if (hops <= 7 || i === 0) {
                    arcs += `<text x="${mx.toFixed(1)}" y="24" text-anchor="middle" fill="#0f766e" font-size="10.5" font-weight="800" font-family="Cairo,sans-serif">+${step}</text>`;
                }
            }
        }
        const frogX = padX + hops * dx;
        return `<svg class="ms-hop-svg" viewBox="0 0 ${W} ${H}" direction="ltr" role="img" aria-label="خَطُّ قَفَزاتِ الضِّفْدَع">
            <line x1="${padX}" y1="${lineY}" x2="${W - padX}" y2="${lineY}" stroke="#ccb78e" stroke-width="3" stroke-linecap="round"/>
            ${arcs}
            ${ticks}
            <text x="${(frogX - 2).toFixed(1)}" y="44" text-anchor="middle" font-size="16">🐸</text>
        </svg>`;
    }

    /* ── RUNTIME STATE, AUDIO & STORAGE ──────────────────────────────────── */
    let containerEl = null;
    let progress = cleanProgress(null);
    let audioCtx = null;
    let voiceOn = true;
    let blitzInterval = null;

    const state = {
        mode: 'hub', // 'hub' | 'lab' | 'tables' | 'play-table' | 'splitter' | 'blitz' | 'heatmap' | 'diploma'
        labRows: 7,
        labCols: 8,
        labSplit: false,
        labRotated: false,

        // Play-Table Session (8 challenges: 5 product + 3 missing-factor detective)
        tableNum: 7,
        tableIntro: true,
        tableQueue: [],
        tableIdx: 0,
        tableShowHint: false,
        tableFeedback: null, // { ok, text }
        tableAnswered: false,
        tableWrongCount: 0,

        // Genius Tower-Splitter Session
        splitIdx: 0,
        splitStep: 1, // 1=pick split, 2=solve p1, 3=solve p2, 4=combine total
        splitFeedback: null,
        splitDone: false,

        // Adaptive Speed Blitz
        blitzFilter: 'adaptive', // 'adaptive' | 'all' | 'anchors' | 'hard'
        blitzDuration: 60,
        blitzRunning: false,
        blitzFinished: false,
        blitzTimeLeft: 60,
        blitzScore: 0,
        blitzStreak: 0,
        blitzBestStreak: 0,
        blitzQuestion: null,
        blitzChoices: [],
        blitzBanner: null,

        // Heatmap Inspector
        heatA: 7,
        heatB: 8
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

    function playTone(type) {
        try {
            if (typeof window === 'undefined') return;
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            if (!audioCtx || audioCtx.state === 'closed') audioCtx = new Ctx();
            if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
            const now = audioCtx.currentTime;
            const seq = type === 'ok'
                ? [[523.25, 0, 0.1], [659.25, 0.08, 0.12], [783.99, 0.16, 0.18]]
                : type === 'slice'
                ? [[440, 0, 0.07], [660, 0.06, 0.12]]
                : type === 'rotate'
                ? [[392, 0, 0.08], [523.25, 0.07, 0.11]]
                : [[260, 0, 0.11], [210, 0.09, 0.15]];
            seq.forEach(([freq, delay, dur]) => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = type === 'err' ? 'triangle' : 'sine';
                osc.frequency.setValueAtTime(freq, now + delay);
                gain.gain.setValueAtTime(0.001, now + delay);
                gain.gain.exponentialRampToValueAtTime(0.09, now + delay + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start(now + delay);
                osc.stop(now + delay + dur + 0.02);
            });
        } catch (e) {}
    }

    function speakArabic(text, force) {
        if (!force && !voiceOn) return;
        try {
            if (typeof window === 'undefined' || !window.speechSynthesis) return;
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(String(text));
            u.lang = 'ar-SA';
            u.rate = 0.92;
            window.speechSynthesis.speak(u);
        } catch (e) {}
    }

    function stopBlitzTimer() {
        if (blitzInterval) {
            clearInterval(blitzInterval);
            blitzInterval = null;
        }
    }

    function cleanup() {
        stopBlitzTimer();
        state.blitzRunning = false;
        try {
            if (typeof window !== 'undefined' && window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
        } catch (e) {}
        if (audioCtx && audioCtx.state !== 'closed') {
            audioCtx.close().catch(() => {});
            audioCtx = null;
        }
    }

    /* ── SESSION BUILDERS ────────────────────────────────────────────────── */
    function buildTableSession(n) {
        const meta = TABLE_MAP[n] || TABLES_META[0];
        // 8 rich challenges: 5 standard product challenges + 3 missing-factor detective challenges!
        const factors = [2, 3, 5, 4, 6, 7, 8, 9];
        const queue = factors.map((b, idx) => {
            const isMissing = idx === 3 || idx === 5 || idx === 7;
            const correct = isMissing ? b : n * b;
            const choices = isMissing
                ? generateChoices(b, 1, 2, 10)
                : generateChoices(n * b, n, b, Math.max(20, n * 10));
            return {
                a: n,
                b,
                product: n * b,
                isMissing,
                correct,
                choices
            };
        });
        state.tableNum = meta.n;
        state.tableIntro = true;
        state.tableQueue = queue;
        state.tableIdx = 0;
        state.tableShowHint = false;
        state.tableFeedback = null;
        state.tableAnswered = false;
        state.tableWrongCount = 0;
        state.mode = 'play-table';
    }

    function startBlitzSession() {
        stopBlitzTimer();
        state.blitzRunning = true;
        state.blitzFinished = false;
        state.blitzTimeLeft = state.blitzDuration;
        state.blitzScore = 0;
        state.blitzStreak = 0;
        state.blitzBestStreak = 0;
        state.blitzBanner = null;
        nextBlitzQuestion();
        blitzInterval = setInterval(() => {
            if (!state.blitzRunning) {
                stopBlitzTimer();
                return;
            }
            state.blitzTimeLeft = Math.max(0, state.blitzTimeLeft - 1);
            if (state.blitzTimeLeft <= 0) {
                finishBlitzSession();
            } else {
                updateBlitzTimerDOM();
            }
        }, 1000);
        render();
    }

    function nextBlitzQuestion() {
        const lastK = state.blitzQuestion ? factKey(state.blitzQuestion.a, state.blitzQuestion.b) : '';
        const pair = pickAdaptiveFact(progress, state.blitzFilter, lastK);
        const ans = pair.a * pair.b;
        state.blitzQuestion = { a: pair.a, b: pair.b, ans };
        state.blitzChoices = generateChoices(ans, pair.a, pair.b, 100);
    }

    function finishBlitzSession() {
        stopBlitzTimer();
        state.blitzRunning = false;
        state.blitzFinished = true;
        if (state.blitzScore > progress.bestBlitz) {
            progress.bestBlitz = state.blitzScore;
            saveProgress();
        }
        if (state.blitzScore >= 3) {
            awardAppStars(Math.min(15, state.blitzScore), state.blitzScore * 4);
        }
        render();
    }

    function updateBlitzTimerDOM() {
        if (!containerEl) return;
        const readout = containerEl.querySelector('[data-ms-blitz-time]');
        const ring = containerEl.querySelector('[data-ms-blitz-ring]');
        if (readout) readout.textContent = toArabicDigits(state.blitzTimeLeft);
        if (ring) {
            const circ = 2 * Math.PI * 24;
            const frac = Math.max(0, Math.min(1, state.blitzTimeLeft / Math.max(1, state.blitzDuration)));
            ring.setAttribute('stroke-dashoffset', (circ * (1 - frac)).toFixed(1));
        }
    }

    /* ── HTML RENDERERS ──────────────────────────────────────────────────── */
    function renderHud() {
        const mastered = getMasteredCount(progress).mastered;
        const doneTables = Object.keys(progress.completedTables).length;
        const isHub = state.mode === 'hub';
        return `
            <header class="ms-hud">
                <div class="ms-hud-group">
                    ${isHub
                        ? `<button type="button" class="ms-hud-btn" data-ms-action="exit-app">🏠 المَكْتَبَةُ الرَّئِيسِيَّة</button>`
                        : `<button type="button" class="ms-hud-btn" data-ms-action="go-mode" data-ms-val="hub">↩️ عَوْدَةٌ لِلْمَمْلَكَة</button>`
                    }
                    <button type="button" class="ms-hud-btn ${voiceOn ? 'is-voice-on' : ''}" data-ms-action="toggle-voice">
                        ${voiceOn ? '🔊 الصَّوْتُ يَعْمَل' : '🔇 الصَّوْتُ صامِت'}
                    </button>
                </div>
                <div class="ms-hud-group">
                    <span class="ms-pill">🧊 جَداوِل: ${toArabicDigits(doneTables)} / ١٠</span>
                    <span class="ms-pill">💎 إِتْقان: ${toArabicDigits(mastered)} / ١٠٠</span>
                    <button type="button" class="ms-hud-btn is-gold" data-ms-action="go-mode" data-ms-val="diploma">🏅 شَهادَةُ الدِّبْلوم</button>
                </div>
            </header>`;
    }

    function renderHub() {
        const stats = getMasteredCount(progress);
        const doneTables = Object.keys(progress.completedTables).length;
        const chips = TABLES_META.map(t => {
            const done = Boolean(progress.completedTables[t.n]);
            return `<button type="button" class="ms-table-chip ${done ? 'done' : ''}" data-ms-action="open-table" data-ms-val="${t.n}">
                <span>×${toArabicDigits(t.n)}</span>
                <span>${done ? '✅' : t.icon}</span>
            </button>`;
        }).join('');

        return `
            <section class="ms-hero">
                <div class="ms-hero-top">
                    <div>
                        <h1 class="ms-hero-title">🧊 مَمْلَكَةُ جَداوِلِ الضَّرْبِ 3D لِميرنا العَبْقَرِيَّة</h1>
                        <p class="ms-hero-sub">
                            هنا لا نَحْفَظُ الضَّرْبَ بِالمَلَلِ! بَلْ نَبْني <strong>أَبْراجاً ثُلاثِيَّةَ الأَبْعادِ</strong>، نَقُصُّ الأَرْقامَ الصَّعْبَةَ إِلى قِطَعٍ سَهْلَةٍ، نَقْلِبُ الأَبْراجَ، وَنَتَسابَقُ بِذَكاءٍ لِنَتْقِنَ كُلَّ الجَداوِلِ مِنْ ١ إِلى ١٠!
                        </p>
                    </div>
                    <button type="button" class="ms-ear-btn" data-ms-action="speak" data-ms-text="أهلاً بكِ يا ميرنا في مملكة جداول الضرب ثلاثية الأبعاد! اختاري أي جدول أو ابدئي ببناء الأبراج الذكية!" aria-label="استمعي للترحيب">🔊</button>
                </div>

                <div class="ms-tables-ribbon">
                    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;font-weight:900;color:#78350f;">
                        <span>🌟 اِخْتاري أَيَّ جَدْوَلٍ مُباشَرَةً (${toArabicDigits(doneTables)} مِنْ ١٠ مُنْجَزَة):</span>
                        <span>🔥 أَفْضَلُ سِباقِ بَرْق: ${toArabicDigits(progress.bestBlitz)}</span>
                    </div>
                    <div class="ms-ten-pills">${chips}</div>
                </div>
            </section>

            <section class="ms-worlds-grid">
                <button type="button" class="ms-world-card" style="--mw-accent:#0f766e;--mw-soft:#e6f6f3;" data-ms-action="go-mode" data-ms-val="lab">
                    <div class="ms-world-head">
                        <div class="ms-world-ico">🏗️</div>
                        <span class="ms-world-badge">تَفاعُلِيٌّ 3D</span>
                    </div>
                    <h3>١. مُخْتَبَرُ الأَبْراجِ ثُلاثِيَّةِ الأَبْعادِ</h3>
                    <p>اِبْني أَيَّ بُرْجِ ضَرْبٍ (١ ← ١٠)، قُصِّيهِ بِالمِقَصِّ الذَّكِيِّ، اِقْلِبيهِ لِتَكتَشِفي سِرَّ التَّبْديلِ، وَشاهِدي قَفَزاتِ الضِّفْدَعِ!</p>
                </button>

                <button type="button" class="ms-world-card" style="--mw-accent:#1d4e89;--mw-soft:#eaf2fc;" data-ms-action="go-mode" data-ms-val="tables">
                    <div class="ms-world-head">
                        <div class="ms-world-ico">🗺️</div>
                        <span class="ms-world-badge">١٠ جَداوِل كامِلَة</span>
                    </div>
                    <h3>٢. خَريطَةُ الجَداوِلِ العَشَرَةِ (١ ← ١٠)</h3>
                    <p>ثَلاثُ مَراحِلَ ذَكِيَّةٍ: الأَعْمِدَةُ السَّهْلَةُ ← التَّضْعيفُ وَسِحْرُ ٩ ← قِمَّةُ العَباقِرَةِ، مَعَ أَلْغازِ العَدَدِ المَفْقودِ!</p>
                </button>

                <button type="button" class="ms-world-card" style="--mw-accent:#d95d39;--mw-soft:#fdefea;" data-ms-action="go-mode" data-ms-val="splitter">
                    <div class="ms-world-head">
                        <div class="ms-world-ico">✂️</div>
                        <span class="ms-world-badge">${toArabicDigits(Object.keys(progress.splitSolved).length)} / ١٢ بُرْجاً</span>
                    </div>
                    <h3>٣. لُعْبَةُ تَقْسيمِ الأَبْراجِ لِلْعَباقِرَةِ</h3>
                    <p>كَيفَ نَهْزِمُ ٧×٨ وَ ٩×٧ وَ ٦×٨ فِي ثَوانٍ؟ قُصِّي البُرْجَ الثُّلاثِيَّ الأَبْعادِ إِلى جَناحَيْنِ سَهْلَيْنِ وَاِجْمَعيهِما!</p>
                </button>

                <button type="button" class="ms-world-card" style="--mw-accent:#c97d14;--mw-soft:#fef6df;" data-ms-action="go-mode" data-ms-val="blitz">
                    <div class="ms-world-head">
                        <div class="ms-world-ico">⚡</div>
                        <span class="ms-world-badge">تايْمَر ذَكِيّ</span>
                    </div>
                    <h3>٤. سِباقُ البَرْقِ التَّكَيُّفِيّ</h3>
                    <p>سِباقُ سُرْعَةٍ يُرَكِّزُ بِذَكاءٍ عَلى الحَقائِقِ الَّتي تَحْتاجُ تَدْريباً، وَيَمْنَحُكِ +٣ ثَوانٍ عِنْدَ كُلِّ ٣ إِجاباتٍ مُتَتالِيَةٍ!</p>
                </button>

                <button type="button" class="ms-world-card" style="--mw-accent:#2b7a4b;--mw-soft:#e7f6ed;" data-ms-action="go-mode" data-ms-val="heatmap">
                    <div class="ms-world-head">
                        <div class="ms-world-ico">🧭</div>
                        <span class="ms-world-badge">${toArabicDigits(stats.mastered)} / ١٠٠</span>
                    </div>
                    <h3>٥. خَريطَةُ العَبْقَرِيَّةِ (١٠ × ١٠)</h3>
                    <p>لَوْحَةُ المِئَةِ حَقيقَةٍ التَّفاعُلِيَّةُ: اِضْغَطي عَلى أَيِّ مُرَبَّعٍ لِتَرَيْ بُرْجَهُ 3D وَسِرَّ حَلِّهِ السَّريعِ فَوْراً!</p>
                </button>
            </section>

            <section style="margin-top:16px;display:flex;flex-wrap:wrap;gap:10px;justify-content:center;">
                <button type="button" class="ms-hud-btn" data-ms-action="open-cannon">🎯 رامِيَةُ الأَرْقامِ السَّريعَة</button>
                <button type="button" class="ms-hud-btn" data-ms-action="open-builder">🧱 بَنّاءَةُ الأَرْقامِ بِالمُكَعَّبات</button>
            </section>`;
    }

    function renderLab() {
        const r = state.labRows;
        const c = state.labCols;
        const split = computeSmartSplit(r, c);
        const total = r * c;
        const rowBtns = Array.from({ length: 10 }, (_, i) => i + 1).map(n =>
            `<button type="button" class="ms-num-btn ${r === n ? 'active' : ''}" data-ms-action="lab-row" data-ms-val="${n}">${toArabicDigits(n)}</button>`
        ).join('');
        const colBtns = Array.from({ length: 10 }, (_, i) => i + 1).map(n =>
            `<button type="button" class="ms-num-btn ${c === n ? 'active' : ''}" data-ms-action="lab-col" data-ms-val="${n}">${toArabicDigits(n)}</button>`
        ).join('');

        return `
            <section class="ms-stage">
                <div class="ms-stage-head">
                    <div>
                        <h2 class="ms-stage-title">🏗️ مُخْتَبَرُ الأَبْراجِ ثُلاثِيَّةِ الأَبْعادِ</h2>
                        <p class="ms-stage-sub">اِخْتاري عَدَدَ الصُّفوفِ وَالأَعْمِدَةِ، ثُمَّ قُصِّي البُرْجَ أَوْ اِقْلِبيهِ لِتَكتَشِفي أَسْرارَ الضَّرْبِ بِعَيْنَيْكِ!</p>
                    </div>
                    <button type="button" class="ms-ear-btn" data-ms-action="speak" data-ms-text="${escapeHtml(`${r} ضرب ${c} يساوي ${total}. ${split.hintAr}`)}" aria-label="استمعي للشرح">🔊</button>
                </div>

                <div class="ms-split">
                    <div class="ms-3d-frame">
                        <div class="ms-eq-hero">${r} × ${c} = ${total}</div>
                        ${render3DTowerSVG(r, c, { splitMode: state.labSplit, rotatedAccent: state.labRotated })}
                        <div class="ms-btn-row">
                            <button type="button" class="ms-btn ${state.labSplit ? 'ms-btn-coral' : 'ms-btn-teal'}" data-ms-action="lab-toggle-split">
                                ${state.labSplit ? '🧩 أَعيدي دَمْجَ البُرْج' : '✂️ قُصِّي البُرْجَ بِذَكاء'}
                            </button>
                            <button type="button" class="ms-btn ms-btn-indigo" data-ms-action="lab-rotate">
                                🔄 اِقْلِبي البُرْجَ (${c} × ${r})
                            </button>
                        </div>
                    </div>

                    <div>
                        <div style="font-weight:900;margin-bottom:6px;color:#0f766e;">🧱 عَدَدُ الصُّفوفِ (المَجموعات): ${toArabicDigits(r)}</div>
                        <div class="ms-num-row">${rowBtns}</div>

                        <div style="font-weight:900;margin-bottom:6px;color:#1d4e89;">📏 عَدَدُ الأَعْمِدَةِ (في كُلِّ صَفٍّ): ${toArabicDigits(c)}</div>
                        <div class="ms-num-row">${colBtns}</div>

                        <div class="ms-formula-card">
                            <div style="font-size:1.05rem;margin-bottom:4px;">💡 سِرُّ العَبْقَرِيَّة: ${escapeHtml(split.title)}</div>
                            <div style="direction:ltr;unicode-bidi:isolate;font-size:1.06rem;background:#ffffff;padding:6px 10px;border-radius:10px;border:1px solid #9fd4c9;display:inline-block;margin:4px 0;">${escapeHtml(split.formulaLtr)}</div>
                            <div>${escapeHtml(split.hintAr)}</div>
                        </div>

                        <div style="margin-top:12px;background:#fffdf8;border:1.5px solid #e3d5ba;border-radius:16px;padding:10px 12px;">
                            <div style="font-weight:900;font-size:0.9rem;color:#4b5563;">🐸 قَفَزاتُ الضِّفْدَعِ (${toArabicDigits(r)} قَفَزاتٍ بِمِقْدارِ +${toArabicDigits(c)}):</div>
                            ${renderFrogHopSVG(r, c, false)}
                        </div>
                    </div>
                </div>
            </section>`;
    }

    function renderTablesMap() {
        const tiers = [
            { num: 1, title: '🥇 المُسْتَوى الأَوَّل: الأَعْمِدَةُ الذَّهَبِيَّةُ السَّهْلَة (١، ١٠، ٢، ٥)', sub: 'اِبْدَئي بِهذِهِ الأَرْبَعَةِ — فَهِيَ المِفْتاحُ الَّذي يَفْتَحُ كُلَّ الجَداوِلِ الأُخْرى!' },
            { num: 2, title: '🥈 المُسْتَوى الثّاني: أَسْرارُ التَّضْعيفِ وَسِحْرُ التِّسْعَة (٤، ٣، ٩)', sub: 'بِالتَّضْعيفِ وَخُدْعَةِ العَشَرَةِ ناقِصُ واحِدٍ تَنْتَهينَ مِنْها فِي دَقائِق!' },
            { num: 3, title: '🏆 المُسْتَوى الثّالِث: قِمَّةُ العَباقِرَة (٦، ٨، ٧)', sub: 'كُلُّها تَخْضَعُ لِلتَّقْسيمِ الذَّكِيِّ 3D!' }
        ];

        const blocks = tiers.map(tier => {
            const cards = TABLES_META.filter(t => t.tier === tier.num).map(t => {
                const done = Boolean(progress.completedTables[t.n]);
                return `<button type="button" class="ms-table-card ${done ? 'done' : ''}" data-ms-action="open-table" data-ms-val="${t.n}">
                    <div style="display:flex;align-items:center;justify-content:space-between;">
                        <span style="font-size:1.8rem;">${t.icon}</span>
                        <span style="font-size:0.82rem;font-weight:900;color:${done ? '#14532d' : t.color};background:${done ? '#bbf7d0' : t.soft};padding:3px 10px;border-radius:999px;">
                            ${done ? '✅ مُتْقَن' : t.badge}
                        </span>
                    </div>
                    <strong style="font-size:1.05rem;">${escapeHtml(t.title)}</strong>
                    <span style="font-size:0.86rem;color:#4b5563;font-weight:700;line-height:1.5;">${escapeHtml(t.trick)}</span>
                </button>`;
            }).join('');
            return `<div class="ms-tier-box">
                <h3 style="margin:0 0 4px;font-size:1.12rem;font-weight:900;">${tier.title}</h3>
                <p style="margin:0;color:#4b5563;font-size:0.9rem;font-weight:700;">${tier.sub}</p>
                <div class="ms-tier-grid">${cards}</div>
            </div>`;
        }).join('');

        return `
            <section class="ms-stage">
                <div class="ms-stage-head">
                    <div>
                        <h2 class="ms-stage-title">🗺️ خَريطَةُ جَداوِلِ الضَّرْبِ العَشَرَةِ (١ ← ١٠)</h2>
                        <p class="ms-stage-sub">كُلُّ الجَداوِلِ مَفْتوحَةٌ أَمامَكِ — اِخْتاري الجَدْوَلَ الَّذي تُريدينَ إِتْقانَهُ الآن!</p>
                    </div>
                </div>
                ${blocks}
            </section>`;
    }

    function renderPlayTable() {
        const meta = TABLE_MAP[state.tableNum] || TABLES_META[0];
        if (state.tableIntro) {
            const sampleB = meta.n === 1 ? 7 : 6;
            const split = computeSmartSplit(meta.n, sampleB);
            return `
                <section class="ms-stage">
                    <div class="ms-stage-head">
                        <div>
                            <h2 class="ms-stage-title">${meta.icon} ${escapeHtml(meta.title)}</h2>
                            <p class="ms-stage-sub">${escapeHtml(meta.story)}</p>
                        </div>
                        <button type="button" class="ms-ear-btn" data-ms-action="speak" data-ms-text="${escapeHtml(meta.title + '. ' + meta.trick)}" aria-label="استمعي لسر الجدول">🔊</button>
                    </div>
                    <div class="ms-split">
                        <div class="ms-3d-frame">
                            <div class="ms-eq-hero">${meta.n} × ${sampleB} = ${meta.n * sampleB}</div>
                            ${render3DTowerSVG(meta.n, sampleB, { splitMode: true })}
                        </div>
                        <div>
                            <div class="ms-formula-card" style="margin-top:0;">
                                <div style="font-size:1.1rem;margin-bottom:6px;">🪄 القاعِدَةُ السِّحْرِيَّةُ لِجَدْوَلِ ${toArabicDigits(meta.n)}:</div>
                                <p style="margin:0 0 8px;font-size:1rem;">${escapeHtml(meta.trick)}</p>
                                <div style="direction:ltr;unicode-bidi:isolate;background:#fff;padding:7px 12px;border-radius:10px;border:1px solid #9fd4c9;display:inline-block;">${escapeHtml(split.formulaLtr)}</div>
                            </div>
                            <div style="margin-top:12px;background:#fffdf8;border:1.5px solid #e3d5ba;border-radius:16px;padding:12px;">
                                <div style="font-weight:900;margin-bottom:6px;">🎯 ماذا سَتَلْعَبينَ فِي هذا التَّحَدِّي؟</div>
                                <p style="margin:0;color:#4b5563;font-weight:700;line-height:1.65;">
                                    ٨ مَهامٍّ تَفاعُلِيَّةٍ: بُروجٌ 3D + أَلْغازُ العَدَدِ المَفْقودِ (مِثْل: ${toArabicDigits(meta.n)} × ؟ = ${toArabicDigits(meta.n * 4)})، وَيُمْكِنُكِ الضَّغْطُ عَلى <strong>«💡 اِكْشِفي السِّرَّ 3D»</strong> فِي أَيِّ لَحْظَةٍ!
                                </p>
                            </div>
                            <div class="ms-btn-row" style="justify-content:flex-start;margin-top:16px;">
                                <button type="button" class="ms-btn ms-btn-teal" data-ms-action="table-begin">🚀 اِبْدَئي مَهامَّ جَدْوَلِ ${toArabicDigits(meta.n)}</button>
                                <button type="button" class="ms-btn ms-btn-soft" data-ms-action="go-mode" data-ms-val="tables">🗺️ كُلُّ الجَداوِل</button>
                            </div>
                        </div>
                    </div>
                </section>`;
        }

        // Completed table celebration!
        if (state.tableIdx >= state.tableQueue.length) {
            return `
                <section class="ms-stage" style="text-align:center;">
                    <div style="font-size:3.6rem;margin-bottom:8px;">🏆${meta.icon}</div>
                    <h2 class="ms-stage-title" style="font-size:1.65rem;">بَرافو يا عَبْقَرِيَّة! أَتْقَنْتِ ${escapeHtml(meta.title)}!</h2>
                    <p class="ms-stage-sub" style="font-size:1rem;margin-top:8px;">
                        لَقَدْ تَمَّ تَسْجيلُ خَتْمِ جَدْوَلِ ${toArabicDigits(meta.n)} فِي شَهادَتِكِ الذَّهَبِيَّةِ وَفي خَريطَةِ المِئَةِ حَقيقَةٍ!
                    </p>
                    <div class="ms-btn-row" style="margin-top:20px;">
                        <button type="button" class="ms-btn ms-btn-teal" data-ms-action="go-mode" data-ms-val="tables">🗺️ جَدْوَلٌ جَديد</button>
                        <button type="button" class="ms-btn ms-btn-coral" data-ms-action="go-mode" data-ms-val="splitter">✂️ تَقْسيمُ الأَبْراجِ 3D</button>
                        <button type="button" class="ms-btn ms-btn-amber" data-ms-action="go-mode" data-ms-val="diploma">🏅 شاهِدي شَهادَتَكِ</button>
                    </div>
                </section>`;
        }

        const q = state.tableQueue[state.tableIdx];
        const split = computeSmartSplit(q.a, q.b);
        const dots = state.tableQueue.map((_, i) =>
            `<span class="ms-dot ${i < state.tableIdx ? 'done' : i === state.tableIdx ? 'now' : ''}"></span>`
        ).join('');
        const eqText = q.isMissing
            ? `${q.a} × ؟ = ${q.product}`
            : `${q.a} × ${q.b} = ؟`;
        const promptText = q.isMissing
            ? `🔍 لُغْزُ المُحَقِّقَة: كَمْ عَموداً نَحْتاجُ مَعَ ${toArabicDigits(q.a)} صُفوفٍ لِيُصْبِحَ المَجْموعُ ${toArabicDigits(q.product)}؟`
            : `🧊 كَمْ مُكَعَّباً فِي هذا البُرْجِ: ${toArabicDigits(q.a)} × ${toArabicDigits(q.b)}؟`;

        const choicesHtml = q.choices.map(val =>
            `<button type="button" class="ms-choice-btn" data-ms-action="table-pick" data-ms-val="${val}" ${state.tableAnswered ? 'disabled' : ''}>
                ${toArabicDigits(val)}
            </button>`
        ).join('');

        return `
            <section class="ms-stage">
                <div class="ms-stage-head">
                    <div>
                        <h2 class="ms-stage-title">${meta.icon} ${escapeHtml(meta.title)}</h2>
                        <div class="ms-dots" style="margin-top:6px;">${dots} <span style="font-size:0.86rem;font-weight:800;color:#4b5563;">(${toArabicDigits(state.tableIdx + 1)} / ${toArabicDigits(state.tableQueue.length)})</span></div>
                    </div>
                    <button type="button" class="ms-ear-btn" data-ms-action="speak" data-ms-text="${escapeHtml(promptText)}" aria-label="استمعي للسؤال">🔊</button>
                </div>

                <div class="ms-split">
                    <div class="ms-3d-frame">
                        <div class="ms-eq-hero">${eqText}</div>
                        ${render3DTowerSVG(q.a, q.b, { splitMode: state.tableShowHint || state.tableAnswered, hideTotal: !state.tableAnswered })}
                        ${state.tableShowHint
                            ? `<div class="ms-formula-card" style="text-align:right;">
                                <strong>💡 سِرُّ الحَلِّ الذَّكِيّ (${escapeHtml(split.title)}):</strong>
                                <div style="margin-top:4px;">${escapeHtml(split.hintAr)}</div>
                               </div>`
                            : `<div class="ms-btn-row">
                                <button type="button" class="ms-btn ms-btn-amber" data-ms-action="table-hint">💡 اِكْشِفي السِّرَّ 3D</button>
                               </div>`
                        }
                    </div>

                    <div>
                        <p style="font-size:1.1rem;font-weight:900;margin:0 0 14px;line-height:1.6;">${promptText}</p>
                        <div class="ms-choices-grid">${choicesHtml}</div>
                        ${state.tableFeedback ? `
                            <div class="ms-banner ${state.tableFeedback.ok ? 'ok' : 'warn'}">
                                <span>${escapeHtml(state.tableFeedback.text)}</span>
                                ${state.tableAnswered
                                    ? `<button type="button" class="ms-btn ms-btn-teal" data-ms-action="table-next">التّالي ⬅️</button>`
                                    : ''
                                }
                            </div>` : ''}
                    </div>
                </div>
            </section>`;
    }

    /* ── WORLD 3: GENIUS TOWER-SPLITTER STUDIO ───────────────────────────── */
    function buildSplitterStepOptions(split) {
        if (state.splitStep === 1) {
            const correctLabel = split.kind === 'sub'
                ? `(10 × ${split.b}) − (1 × ${split.b})`
                : `(${split.part1A} × ${split.b}) + (${split.part2A} × ${split.b})`;
            const d1 = split.kind === 'sub'
                ? `(10 × ${split.b}) + (1 × ${split.b})`
                : `(${split.part1A} × ${split.b}) + (${split.part2A + 2} × ${split.b})`;
            const d2 = `(${Math.max(1, split.part1A - 1)} × ${split.b}) + (${split.part2A} × ${split.b})`;
            const opts = [
                { label: correctLabel, ok: true },
                { label: d1, ok: false },
                { label: d2, ok: false }
            ];
            // Deterministic rotation by splitIdx so order varies cleanly
            const rot = state.splitIdx % 3;
            return opts.slice(rot).concat(opts.slice(0, rot));
        }
        if (state.splitStep === 2) {
            return generateChoices(split.p1, split.part1A, split.b, 100).map(v => ({ label: toArabicDigits(v), val: v, ok: v === split.p1 }));
        }
        if (state.splitStep === 3) {
            return generateChoices(split.p2, split.part2A, split.b, 100).map(v => ({ label: toArabicDigits(v), val: v, ok: v === split.p2 }));
        }
        return generateChoices(split.total, split.a, split.b, 100).map(v => ({ label: toArabicDigits(v), val: v, ok: v === split.total }));
    }

    function renderSplitter() {
        const cur = SPLITTER_CASES[state.splitIdx % SPLITTER_CASES.length];
        const split = computeSmartSplit(cur.a, cur.b);
        const solvedCount = Object.keys(progress.splitSolved).length;
        const step = state.splitStep;
        const opts = buildSplitterStepOptions(split);

        let stepTitle = '';
        if (step === 1) {
            stepTitle = `✂️ الخُطْوَةُ ١: كَيْفَ نَقُصُّ بُرْجَ (${toArabicDigits(cur.a)} × ${toArabicDigits(cur.b)}) إِلى قِطَعٍ سَهْلَةٍ؟`;
        } else if (step === 2) {
            stepTitle = `🟢 الخُطْوَةُ ٢: اِحْسِبي الجَناحَ الأَخْضَرَ الأَوَّل: ${toArabicDigits(split.part1A)} × ${toArabicDigits(split.b)} = ؟`;
        } else if (step === 3) {
            stepTitle = split.kind === 'sub'
                ? `🔴 الخُطْوَةُ ٣: كَمْ مُكَعَّباً فِي الصَّفِّ الَّذي سَنَطْرَحُهُ (١ × ${toArabicDigits(split.b)})؟`
                : `🟠 الخُطْوَةُ ٣: اِحْسِبي الجَناحَ البُرْتُقالِيَّ الثّاني: ${toArabicDigits(split.part2A)} × ${toArabicDigits(split.b)} = ؟`;
        } else {
            stepTitle = split.kind === 'sub'
                ? `🏆 الخُطْوَةُ الأَخيرَة: اِطْرَحي الآن: ${toArabicDigits(split.p1)} − ${toArabicDigits(split.p2)} = ؟`
                : `🏆 الخُطْوَةُ الأَخيرَة: اِجْمَعي الجَناحَيْنِ الآن: ${toArabicDigits(split.p1)} + ${toArabicDigits(split.p2)} = ؟`;
        }

        const optHtml = opts.map((o, idx) =>
            `<button type="button" class="ms-choice-btn" style="${step === 1 ? 'direction:ltr;unicode-bidi:isolate;font-size:1.05rem;' : ''}" data-ms-action="split-pick" data-ms-ok="${o.ok ? '1' : '0'}" data-ms-idx="${idx}" ${state.splitDone ? 'disabled' : ''}>
                ${escapeHtml(o.label)}
            </button>`
        ).join('');

        return `
            <section class="ms-stage">
                <div class="ms-stage-head">
                    <div>
                        <h2 class="ms-stage-title">✂️ لُعْبَةُ تَقْسيمِ الأَبْراجِ لِلْعَباقِرَةِ — ${escapeHtml(cur.title)}</h2>
                        <p class="ms-stage-sub">أُنْجِزَ ${toArabicDigits(solvedCount)} مِنْ ١٢ بُرْجاً عَبْقَرِيّاً • البُرْجُ رَقْم ${toArabicDigits(state.splitIdx + 1)} مِنْ ١٢</p>
                    </div>
                    <button type="button" class="ms-ear-btn" data-ms-action="speak" data-ms-text="${escapeHtml(stepTitle)}" aria-label="استمعي للخطوة">🔊</button>
                </div>

                <div class="ms-split">
                    <div class="ms-3d-frame">
                        <div class="ms-eq-hero">${cur.a} × ${cur.b} = ${state.splitDone ? split.total : '؟'}</div>
                        ${render3DTowerSVG(cur.a, cur.b, { splitMode: step >= 2, hideTotal: !state.splitDone })}
                        ${step >= 2 ? `
                            <div class="ms-formula-card">
                                ${step >= 2 ? `<div>✅ القَصُّ الذَّكِيّ: <strong>${escapeHtml(split.title)}</strong></div>` : ''}
                                ${step >= 3 ? `<div>🟢 الجَناحُ الأَوَّل: ${toArabicDigits(split.part1A)} × ${toArabicDigits(split.b)} = <strong>${toArabicDigits(split.p1)}</strong></div>` : ''}
                                ${step >= 4 ? `<div>${split.kind === 'sub' ? '🔴 الصَّفُّ المَطْروح:' : '🟠 الجَناحُ الثّاني:'} ${toArabicDigits(split.part2A)} × ${toArabicDigits(split.b)} = <strong>${toArabicDigits(split.p2)}</strong></div>` : ''}
                            </div>` : ''}
                    </div>

                    <div>
                        <div class="ms-dots" style="margin-bottom:12px;">
                            ${[1, 2, 3, 4].map(s => `<span class="ms-dot ${s < step || state.splitDone ? 'done' : s === step ? 'now' : ''}"></span>`).join('')}
                            <span style="font-size:0.86rem;font-weight:800;color:#4b5563;">خُطْوَة ${toArabicDigits(step)} مِنْ ٤</span>
                        </div>
                        <p style="font-size:1.08rem;font-weight:900;margin:0 0 14px;line-height:1.6;">${stepTitle}</p>
                        <div class="ms-choices-grid" style="${step === 1 ? 'grid-template-columns:1fr;' : ''}">${optHtml}</div>

                        ${state.splitFeedback ? `
                            <div class="ms-banner ${state.splitFeedback.ok ? 'ok' : 'warn'}">
                                <span>${escapeHtml(state.splitFeedback.text)}</span>
                                ${state.splitDone
                                    ? `<button type="button" class="ms-btn ms-btn-teal" data-ms-action="split-next">البُرْجُ التّالي ⬅️</button>`
                                    : ''
                                }
                            </div>` : ''}
                    </div>
                </div>
            </section>`;
    }

    /* ── WORLD 4: ADAPTIVE SPEED BLITZ WITH CIRCULAR TIMER ───────────────── */
    function renderBlitz() {
        const filters = [
            { id: 'adaptive', label: '🧠 التَّدْريبُ الذَّكِيّ' },
            { id: 'all',      label: '🌟 جَميعُ الجَداوِل (١–١٠)' },
            { id: 'anchors',  label: '🪜 السَّهْلَة (١،٢،٥،١٠)' },
            { id: 'hard',     label: '🏔️ الأَبْطالُ (٦،٧،٨،٩)' }
        ];
        const durations = [45, 60, 90];

        if (!state.blitzRunning && !state.blitzFinished) {
            return `
                <section class="ms-stage">
                    <div class="ms-stage-head">
                        <div>
                            <h2 class="ms-stage-title">⚡ سِباقُ البَرْقِ التَّكَيُّفِيّ</h2>
                            <p class="ms-stage-sub">كُلُّ ٣ إِجاباتٍ صَحيحَةٍ مُتَتالِيَةٍ تَمْنَحُكِ <strong>+٣ ثَوانٍ إِضافِيَّةٍ 🔥</strong>! أَفْضَلُ نَتيجَةٍ: ${toArabicDigits(progress.bestBlitz)}</p>
                        </div>
                    </div>

                    <div style="margin-bottom:14px;">
                        <div style="font-weight:900;margin-bottom:8px;">🎯 اِخْتاري نَوْعَ التَّحَدِّي:</div>
                        <div class="ms-btn-row" style="justify-content:flex-start;margin-top:0;">
                            ${filters.map(f => `<button type="button" class="ms-btn ms-btn-soft ${state.blitzFilter === f.id ? 'active' : ''}" data-ms-action="blitz-filter" data-ms-val="${f.id}">${f.label}</button>`).join('')}
                        </div>
                    </div>

                    <div style="margin-bottom:18px;">
                        <div style="font-weight:900;margin-bottom:8px;">⏱️ اِخْتاري مُدَّةَ السِّباقِ:</div>
                        <div class="ms-btn-row" style="justify-content:flex-start;margin-top:0;">
                            ${durations.map(d => `<button type="button" class="ms-btn ms-btn-soft ${state.blitzDuration === d ? 'active' : ''}" data-ms-action="blitz-dur" data-ms-val="${d}">${toArabicDigits(d)} ثانِيَة</button>`).join('')}
                        </div>
                    </div>

                    <button type="button" class="ms-btn ms-btn-coral" style="font-size:1.12rem;padding:0 28px;" data-ms-action="blitz-start">🚀 اِبْدَئي سِباقَ البَرْقِ الآن!</button>
                </section>`;
        }

        if (state.blitzFinished) {
            return `
                <section class="ms-stage" style="text-align:center;">
                    <div style="font-size:3.5rem;">⚡🏆</div>
                    <h2 class="ms-stage-title" style="font-size:1.6rem;">اِنْتَهى السِّباقُ! نَتيجَتُكِ: ${toArabicDigits(state.blitzScore)} إِجابَةً صَحيحَةً!</h2>
                    <p class="ms-stage-sub" style="font-size:1rem;margin-top:6px;">
                        أَطْوَلُ سِلْسِلَةٍ مُتَتالِيَةٍ: 🔥 ${toArabicDigits(state.blitzBestStreak)} • أَفْضَلُ رَقْمٍ قِياسِيّ: 🏅 ${toArabicDigits(progress.bestBlitz)}
                    </p>
                    <div class="ms-btn-row" style="margin-top:18px;">
                        <button type="button" class="ms-btn ms-btn-coral" data-ms-action="blitz-start">🔁 جَوْلَةٌ جَديدَة</button>
                        <button type="button" class="ms-btn ms-btn-teal" data-ms-action="go-mode" data-ms-val="heatmap">🧭 شاهِدي خَريطَةَ العَبْقَرِيَّة</button>
                    </div>
                </section>`;
        }

        const q = state.blitzQuestion;
        const circ = 2 * Math.PI * 24;
        const frac = Math.max(0, Math.min(1, state.blitzTimeLeft / Math.max(1, state.blitzDuration)));
        const dashOffset = (circ * (1 - frac)).toFixed(1);

        return `
            <section class="ms-stage">
                <div class="ms-blitz-bar">
                    <div style="display:flex;align-items:center;gap:10px;">
                        <svg width="60" height="60" viewBox="0 0 60 60" aria-label="الوقت المتبقي">
                            <circle cx="30" cy="30" r="24" fill="none" stroke="#e3d5ba" stroke-width="6"/>
                            <circle data-ms-blitz-ring cx="30" cy="30" r="24" fill="none" stroke="#d95d39" stroke-width="6"
                                stroke-linecap="round" transform="rotate(-90 30 30)"
                                stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset}"/>
                            <text data-ms-blitz-time x="30" y="35" text-anchor="middle" font-size="16" font-weight="900" fill="#1e293b" font-family="Cairo,sans-serif">${toArabicDigits(state.blitzTimeLeft)}</text>
                        </svg>
                        <span class="ms-blitz-stat">⭐ النِّقاط: ${toArabicDigits(state.blitzScore)}</span>
                        <span class="ms-blitz-stat">🔥 السِّلْسِلَة: ${toArabicDigits(state.blitzStreak)}</span>
                    </div>
                    <button type="button" class="ms-btn ms-btn-soft" data-ms-action="blitz-stop">⏹️ إِنْهاءُ السِّباق</button>
                </div>

                <div style="text-align:center;margin:10px 0 16px;">
                    <div class="ms-eq-hero" style="font-size:2.1rem;padding:10px 30px;">${q.a} × ${q.b} = ؟</div>
                </div>

                <div class="ms-choices-grid">
                    ${state.blitzChoices.map(val =>
                        `<button type="button" class="ms-choice-btn" data-ms-action="blitz-pick" data-ms-val="${val}" data-ms-correct="${val === q.ans ? '1' : '0'}">${toArabicDigits(val)}</button>`
                    ).join('')}
                </div>

                ${state.blitzBanner ? `
                    <div class="ms-banner ${state.blitzBanner.ok ? 'ok' : 'warn'}">
                        <span>${escapeHtml(state.blitzBanner.text)}</span>
                    </div>` : ''}
            </section>`;
    }

    /* ── WORLD 5: INTERACTIVE 10x10 GENIUS MASTERY HEATMAP ───────────────── */
    function renderHeatmap() {
        const stats = getMasteredCount(progress);
        const split = computeSmartSplit(state.heatA, state.heatB);
        let headCols = '<th>×</th>';
        for (let c = 1; c <= 10; c++) headCols += `<th>${c}</th>`;

        let bodyRows = '';
        for (let r = 1; r <= 10; r++) {
            let tds = `<th>${r}</th>`;
            for (let c = 1; c <= 10; c++) {
                const st = getFactStatus(progress, r, c);
                const selected = (r === state.heatA && c === state.heatB);
                tds += `<td><button type="button" class="ms-hm-cell ${st !== 'unseen' ? st : ''}" style="${selected ? 'outline:3px solid #1d4e89;outline-offset:1px;' : ''}" data-ms-action="heat-cell" data-ms-a="${r}" data-ms-b="${c}">${r * c}</button></td>`;
            }
            bodyRows += `<tr>${tds}</tr>`;
        }

        return `
            <section class="ms-stage">
                <div class="ms-stage-head">
                    <div>
                        <h2 class="ms-stage-title">🧭 خَريطَةُ العَبْقَرِيَّةِ (١٠ × ١٠ = ١٠٠ حَقيقَة)</h2>
                        <p class="ms-stage-sub">
                            🟢 مُتْقَن: ${toArabicDigits(stats.mastered)} • 🟡 قَيْدَ التَّدْريب: ${toArabicDigits(stats.learning)} • 🔴 يَحْتاجُ تَرْكيزاً: ${toArabicDigits(stats.weak)} • اِضْغَطي عَلى أَيِّ خَلِيَّةٍ لِرُؤْيَةِ بُرْجِها 3D!
                        </p>
                    </div>
                </div>

                <div class="ms-heatmap-scroll">
                    <table class="ms-heatmap-table">
                        <thead><tr>${headCols}</tr></thead>
                        <tbody>${bodyRows}</tbody>
                    </table>
                </div>

                <div class="ms-split" style="margin-top:16px;">
                    <div class="ms-3d-frame">
                        <div class="ms-eq-hero">${state.heatA} × ${state.heatB} = ${state.heatA * state.heatB}</div>
                        ${render3DTowerSVG(state.heatA, state.heatB, { splitMode: true })}
                    </div>
                    <div>
                        <div class="ms-formula-card" style="margin-top:0;">
                            <div style="font-size:1.08rem;margin-bottom:4px;">💡 سِرُّ حَلِّ (${toArabicDigits(state.heatA)} × ${toArabicDigits(state.heatB)}): ${escapeHtml(split.title)}</div>
                            <div style="direction:ltr;unicode-bidi:isolate;background:#fff;padding:6px 10px;border-radius:10px;border:1px solid #9fd4c9;display:inline-block;margin:4px 0;">${escapeHtml(split.formulaLtr)}</div>
                            <div>${escapeHtml(split.hintAr)}</div>
                        </div>
                        <div class="ms-btn-row" style="justify-content:flex-start;">
                            <button type="button" class="ms-btn ms-btn-teal" data-ms-action="open-table" data-ms-val="${state.heatA}">🗺️ تَدَرَّبي عَلى جَدْوَلِ ${toArabicDigits(state.heatA)}</button>
                            <button type="button" class="ms-btn ms-btn-coral" data-ms-action="go-mode" data-ms-val="blitz">⚡ سِباقُ البَرْقِ الذَّكِيّ</button>
                        </div>
                    </div>
                </div>
            </section>`;
    }

    /* ── GOLDEN MULTIPLICATION GENIUS DIPLOMA ────────────────────────────── */
    function renderDiploma() {
        const stats = getMasteredCount(progress);
        const doneTables = Object.keys(progress.completedTables).length;
        const seals = TABLES_META.map(t => {
            const done = Boolean(progress.completedTables[t.n]);
            return `<span class="ms-table-chip ${done ? 'done' : ''}" style="cursor:default;">
                ${t.icon} ×${toArabicDigits(t.n)} ${done ? '✅' : '⏳'}
            </span>`;
        }).join('');

        return `
            <section class="ms-stage">
                <div class="ms-diploma-cert">
                    <div style="font-size:3rem;">🏅🧊🌟</div>
                    <h2 style="font-family:'Amiri','Cairo',serif;font-size:2rem;margin:6px 0;color:#78350f;">شَهادَةُ دِبْلومِ عَبْقَرِيَّةِ جَداوِلِ الضَّرْبِ الذَّهَبِيِّ</h2>
                    <p style="font-size:1.08rem;font-weight:800;color:#1e293b;margin:6px 0 14px;">
                        تُشْهِدُ أَكادِيمِيَّةُ البِناءِ الذَّكِيِّ أَنَّ العَبْقَرِيَّةَ الصَّغيرَةَ <strong style="color:#0f766e;">ميرنا</strong> تَتَقَدَّمُ بِبَراعَةٍ فِي إِتْقانِ جَداوِلِ الضَّرْبِ (١ ← ١٠) بِالفَهْمِ وَالتَّقْسيمِ الذَّكِيِّ 3D!
                    </p>
                    <div class="ms-ten-pills" style="justify-content:center;margin:12px 0;">${seals}</div>
                    <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-top:14px;font-weight:900;color:#1d4e89;">
                        <span>🗺️ الجَداوِلُ المُكْتَمِلَة: ${toArabicDigits(doneTables)} / ١٠</span>
                        <span>💎 الحَقائِقُ المُتْقَنَة: ${toArabicDigits(stats.mastered)} / ١٠٠</span>
                        <span>⚡ أَفْضَلُ سِباقِ بَرْق: ${toArabicDigits(progress.bestBlitz)}</span>
                    </div>
                </div>
                <div class="ms-btn-row" style="margin-top:16px;">
                    <button type="button" class="ms-btn ms-btn-amber" data-ms-action="print-diploma">🖨️ طِباعَةُ الشَّهادَة</button>
                    <button type="button" class="ms-btn ms-btn-soft" data-ms-action="go-mode" data-ms-val="hub">↩️ عَوْدَةٌ لِلْمَمْلَكَة</button>
                </div>
            </section>`;
    }

    function render() {
        if (!containerEl) return;
        let body = '';
        if (state.mode === 'hub') body = renderHub();
        else if (state.mode === 'lab') body = renderLab();
        else if (state.mode === 'tables') body = renderTablesMap();
        else if (state.mode === 'play-table') body = renderPlayTable();
        else if (state.mode === 'splitter') body = renderSplitter();
        else if (state.mode === 'blitz') body = renderBlitz();
        else if (state.mode === 'heatmap') body = renderHeatmap();
        else if (state.mode === 'diploma') body = renderDiploma();

        containerEl.innerHTML = `<div class="ms-shell">${renderHud()}${body}</div>`;
    }

    /* ── EVENT DELEGATION ────────────────────────────────────────────────── */
    function onContainerClick(ev) {
        const btn = ev.target.closest('[data-ms-action]');
        if (!btn) return;
        const action = btn.dataset.msAction;
        const val = btn.dataset.msVal;

        if (action === 'exit-app') {
            cleanup();
            if (typeof app !== 'undefined' && typeof app.exitMultiplicationStudio === 'function') {
                app.exitMultiplicationStudio();
            } else if (typeof app !== 'undefined' && typeof app.goHome === 'function') {
                app.goHome();
            }
            return;
        }
        if (action === 'open-cannon') {
            cleanup();
            if (typeof app !== 'undefined' && typeof app.startNumberCannon === 'function') app.startNumberCannon();
            return;
        }
        if (action === 'open-builder') {
            cleanup();
            if (typeof app !== 'undefined' && typeof app.startNumberBuilder === 'function') app.startNumberBuilder();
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
            speakArabic(btn.dataset.msText || '', true);
            return;
        }
        if (action === 'print-diploma') {
            if (typeof window !== 'undefined' && typeof window.print === 'function') window.print();
            return;
        }
        if (action === 'go-mode') {
            stopBlitzTimer();
            state.blitzRunning = false;
            state.blitzFinished = false;
            state.mode = val || 'hub';
            render();
            return;
        }

        // Lab controls
        if (action === 'lab-row') {
            state.labRows = Number(val) || 1;
            state.labRotated = false;
            playTone('slice');
            render();
            return;
        }
        if (action === 'lab-col') {
            state.labCols = Number(val) || 1;
            state.labRotated = false;
            playTone('slice');
            render();
            return;
        }
        if (action === 'lab-toggle-split') {
            state.labSplit = !state.labSplit;
            playTone('slice');
            render();
            return;
        }
        if (action === 'lab-rotate') {
            const tmp = state.labRows;
            state.labRows = state.labCols;
            state.labCols = tmp;
            state.labRotated = !state.labRotated;
            playTone('rotate');
            speakArabic(`انظري! ${state.labRows} ضرب ${state.labCols} يساوي أيضاً ${state.labRows * state.labCols}!`);
            render();
            return;
        }

        // Table Mastery Quest
        if (action === 'open-table') {
            stopBlitzTimer();
            buildTableSession(Number(val) || 1);
            render();
            return;
        }
        if (action === 'table-begin') {
            state.tableIntro = false;
            render();
            return;
        }
        if (action === 'table-hint') {
            state.tableShowHint = true;
            playTone('slice');
            render();
            return;
        }
        if (action === 'table-pick') {
            if (state.tableAnswered) return;
            const q = state.tableQueue[state.tableIdx];
            const picked = Number(val);
            if (picked === q.correct) {
                playTone('ok');
                progress = recordFactResult(progress, q.a, q.b, true);
                saveProgress();
                state.tableAnswered = true;
                state.tableShowHint = true;
                state.tableFeedback = {
                    ok: true,
                    text: `✨ مُمْتازَة يا ميرنا! ${toArabicDigits(q.a)} × ${toArabicDigits(q.b)} = ${toArabicDigits(q.product)} (وَحَصَلْتِ مَجّاناً عَلى التَّبْديلِ ${toArabicDigits(q.b)} × ${toArabicDigits(q.a)} أَيْضاً!).`
                };
            } else {
                playTone('err');
                progress = recordFactResult(progress, q.a, q.b, false);
                saveProgress();
                state.tableWrongCount += 1;
                state.tableShowHint = true;
                const split = computeSmartSplit(q.a, q.b);
                state.tableFeedback = {
                    ok: false,
                    text: `💡 قَريبَةٌ جِدّاً! اُنْظُري إِلى تَقْسيمِ البُرْجِ 3D: ${split.hintAr} — جَرِّبي مَرَّةً أُخْرى!`
                };
            }
            render();
            return;
        }
        if (action === 'table-next') {
            state.tableIdx += 1;
            state.tableAnswered = false;
            state.tableShowHint = false;
            state.tableFeedback = null;
            if (state.tableIdx >= state.tableQueue.length) {
                progress.completedTables[state.tableNum] = true;
                saveProgress();
                awardAppStars(10, 25);
                speakArabic(`أحسنتِ يا بطلة! أنهيتِ جدول ${state.tableNum} بنجاح!`);
            }
            render();
            return;
        }

        // Genius Tower-Splitter Studio
        if (action === 'split-pick') {
            if (state.splitDone) return;
            const cur = SPLITTER_CASES[state.splitIdx % SPLITTER_CASES.length];
            const split = computeSmartSplit(cur.a, cur.b);
            const ok = btn.dataset.msOk === '1';
            if (!ok) {
                playTone('err');
                state.splitFeedback = {
                    ok: false,
                    text: `💡 تَذَكَّري القاعِدَةَ السِّحْرِيَّةَ: ${split.title} — جَرِّبي خِياراً آخَرَ!`
                };
                render();
                return;
            }
            playTone(state.splitStep === 1 ? 'slice' : 'ok');
            if (state.splitStep < 4) {
                state.splitStep += 1;
                state.splitFeedback = {
                    ok: true,
                    text: state.splitStep === 2
                        ? '✂️ رائِع! تَمَّ قَصُّ البُرْجِ الثُّلاثِيِّ الأَبْعادِ بِنَجاح! اِحْسِبي الجَناحَ الأَوَّل الآن.'
                        : state.splitStep === 3
                        ? `🟢 أَحْسَنْتِ! الجَناحُ الأَوَّلُ = ${toArabicDigits(split.p1)}. الآن اِحْسِبي الجَناحَ الثّاني!`
                        : `🔥 مُذْهِلَة! الآن اِجْمَعي (أَوْ اِطْرَحي) لِلْحُصولِ عَلى النّاتِجِ النِّهائِيّ!`
                };
            } else {
                state.splitDone = true;
                progress.splitSolved[cur.id] = true;
                progress = recordFactResult(progress, cur.a, cur.b, true);
                saveProgress();
                awardAppStars(5, 15);
                state.splitFeedback = {
                    ok: true,
                    text: `🏆 عَبْقَرِيَّة! هَزَمْتِ ${toArabicDigits(cur.a)} × ${toArabicDigits(cur.b)} = ${toArabicDigits(split.total)} بِالتَّقْسيمِ الذَّكِيِّ 3D!`
                };
            }
            render();
            return;
        }
        if (action === 'split-next') {
            state.splitIdx = (state.splitIdx + 1) % SPLITTER_CASES.length;
            state.splitStep = 1;
            state.splitDone = false;
            state.splitFeedback = null;
            render();
            return;
        }

        // Adaptive Speed Blitz
        if (action === 'blitz-filter') {
            state.blitzFilter = val;
            render();
            return;
        }
        if (action === 'blitz-dur') {
            state.blitzDuration = Number(val) || 60;
            render();
            return;
        }
        if (action === 'blitz-start') {
            startBlitzSession();
            return;
        }
        if (action === 'blitz-stop') {
            finishBlitzSession();
            return;
        }
        if (action === 'blitz-pick') {
            if (!state.blitzRunning || !state.blitzQuestion) return;
            const q = state.blitzQuestion;
            const picked = Number(val);
            if (picked === q.ans) {
                playTone('ok');
                progress = recordFactResult(progress, q.a, q.b, true);
                saveProgress();
                state.blitzScore += 1;
                state.blitzStreak += 1;
                if (state.blitzStreak > state.blitzBestStreak) state.blitzBestStreak = state.blitzStreak;
                if (state.blitzStreak % 3 === 0) {
                    state.blitzTimeLeft = Math.min(state.blitzDuration + 30, state.blitzTimeLeft + 3);
                    state.blitzBanner = {
                        ok: true,
                        text: `🔥 رائِع! ٣ إِجاباتٍ مُتَتالِيَةٍ — مُكافَأَة +٣ ثَوانٍ إِضافِيَّةٍ!`
                    };
                } else {
                    state.blitzBanner = {
                        ok: true,
                        text: `✅ صَحيح! ${toArabicDigits(q.a)} × ${toArabicDigits(q.b)} = ${toArabicDigits(q.ans)}`
                    };
                }
                nextBlitzQuestion();
            } else {
                playTone('err');
                progress = recordFactResult(progress, q.a, q.b, false);
                saveProgress();
                state.blitzStreak = 0;
                const split = computeSmartSplit(q.a, q.b);
                state.blitzBanner = {
                    ok: false,
                    text: `💡 ${toArabicDigits(q.a)} × ${toArabicDigits(q.b)} = ${toArabicDigits(q.ans)} (${split.title})`
                };
                nextBlitzQuestion();
            }
            render();
            return;
        }

        // Heatmap cell inspection
        if (action === 'heat-cell') {
            state.heatA = Number(btn.dataset.msA) || 1;
            state.heatB = Number(btn.dataset.msB) || 1;
            playTone('slice');
            render();
        }
    }

    /* ── PUBLIC API ──────────────────────────────────────────────────────── */
    function init(container, initialMode, tableNum) {
        cleanup();
        loadProgress();
        containerEl = container || document.getElementById('multiplication-studio-container') || document.getElementById('view-math-map');
        if (!containerEl) return;

        if (!containerEl.dataset.msBound) {
            containerEl.addEventListener('click', onContainerClick);
            containerEl.dataset.msBound = '1';
        }

        if (tableNum && TABLE_MAP[Number(tableNum)]) {
            buildTableSession(Number(tableNum));
        } else {
            const validModes = ['hub', 'lab', 'tables', 'splitter', 'blitz', 'heatmap', 'diploma'];
            state.mode = validModes.includes(initialMode) ? initialMode : 'hub';
        }
        render();
    }

    const api = {
        STORAGE_KEY,
        TABLES_META,
        SPLITTER_CASES,
        toArabicDigits,
        computeSmartSplit,
        cleanProgress,
        factKey,
        getFactStatus,
        recordFactResult,
        getMasteredCount,
        pickAdaptiveFact,
        render3DTowerSVG,
        renderFrogHopSVG,
        init,
        cleanup
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    return api;
})();
