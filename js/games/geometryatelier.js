/* ==========================================================================
   مَرْسَمُ الأُورِيغَامِي والمِعْمَارِيَّةِ الصَّغِيرَة — Mirna's Geometry Origami Atelier
   Interactive Grade 3 Geometry Studio covering the full 35-point school exam:
     1. Live Blueprint Explorer (س١: استخراج العناصر من الشكل المجاور - ٦ درجات)
     2. 3D Polyhedra & Perpendicular Lines Lab (س٢/س٣/س٤: المكعب، متوازي المستطيلات، الهرم، التعامد والتوازي)
     3. Origami Fold & Mirror Symmetry Studio (س٥: رسم خط التناظر للأشكال الخمسة - ٥ درجات)
     4. Geometry Court & Error Surgeon (س٢ + س٣ + س٤: الاختيار، تسمية ٨ أشكال، صح/خطأ مع تصحيح الخطأ)
     5. Official 35/35 Mastery Exam + Adaptive Remediation + Parent Report
   Pedagogy: Montessori Tactile Discovery · Singapore CPA · Brilliant Active Manipulation
   ========================================================================== */

const GeometryAtelier = (() => {
    'use strict';

    const STORAGE_KEY = 'mirna_geometry_atelier_v1';

    // ── 1. CURRICULUM DATA (EXACT MATCH TO BOTH WORKSHEETS — 35 PTS) ──────

    // Blueprint Q1 exact geometry: (و هـ) || (س ل), intersected by (ق ب) at ع and م
    const BLUEPRINT_POINTS = [
        { id: 'و',  x: 150, y: 44,  lx: 150, ly: 24 },
        { id: 'ع',  x: 150, y: 120, lx: 131, ly: 103 },
        { id: 'هـ', x: 150, y: 214, lx: 150, ly: 237 },
        { id: 'س',  x: 278, y: 44,  lx: 278, ly: 24 },
        { id: 'م',  x: 278, y: 152, lx: 259, ly: 135 },
        { id: 'ل',  x: 278, y: 214, lx: 278, ly: 237 },
        { id: 'ق',  x: 54,  y: 96,  lx: 40,  ly: 82 },
        { id: 'ب',  x: 366, y: 174, lx: 382, ly: 184 }
    ];

    const BLUEPRINT_LINES = {
        leftVertical:  ['و', 'ع', 'هـ'],
        rightVertical: ['س', 'م', 'ل'],
        transversal:   ['ق', 'ع', 'م', 'ب']
    };

    const BLUEPRINT_MISSIONS = [
        {
            id: 'segment',
            needCount: 2,
            title: '١. استخرجي قطعة مستقيمة',
            prompt: 'المسي نقطتين على نفس الخط لنغلق عليهما ببوابتين [ ] (لها بداية ولها نهاية).',
            example: '[ع م]',
            hint: 'جربي لمس النقطة (ع) ثم النقطة (م) على الخط المائل، أو (و) ثم (ع)!'
        },
        {
            id: 'ray',
            needCount: 2,
            title: '٢. استخرجي نصف مستقيم',
            prompt: 'المسي نقطة البداية أولاً ثم نقطة باتجاه السهم [ ) (له بداية وليس له نهاية).',
            example: '[ع ق)',
            hint: 'مثلاً: ابدئي من (ع) ثم المسي (ق) لينطلق الشعاع [ع ق)!'
        },
        {
            id: 'line',
            needCount: 2,
            title: '٣. استخرجي مستقيماً',
            prompt: 'المسي نقطتين على أي خط ليمتد من الجهتين ( ) (ليس له بداية وليس له نهاية).',
            example: '(و هـ)',
            hint: 'مثلاً: المسي (و) ثم (هـ)، أو (ق) ثم (ب)!'
        },
        {
            id: 'angle',
            needCount: 3,
            title: '٤. استخرجي زاوية',
            prompt: 'المسي ٣ نقاط بالترتيب: ضلع ← الرأس (ع أو م) ← ضلع آخر. تذكّري: حرف الرأس في الوسط!',
            example: '∠ و ع ق',
            hint: 'جربي لمس (و) ثم الرأس (ع) ثم (ق) لتضيء الزاوية ∠ و ع ق!'
        },
        {
            id: 'parallel',
            needCount: 2,
            title: '٥. استخرجي مستقيماً موازياً للمستقيم (و هـ)',
            prompt: 'المسي نقطتين على المستقيم الذي يسير بجانب (و هـ) ولا يلتقي به أبداً!',
            example: '(س ل)',
            hint: 'انظري للمستقيم العمودي الثاني على اليمين: المسي (س) ثم (ل)!'
        },
        {
            id: 'point',
            needCount: 1,
            title: '٦. استخرجي نقطة',
            prompt: 'المسي أي نقطة واحدة على الخريطة (أثر رأس القلم على الورقة).',
            example: 'ع',
            hint: 'أي نقطة من النقاط الثمانية صحيحة — مثلاً المسي (ع) أو (م)!'
        }
    ];

    // Q2 — Choose the correct answer (5 points)
    const MCQ_QUESTIONS = [
        {
            id: 'mcq1',
            q: '١. للمكعب:',
            options: ['٤ سطوح', '٦ سطوح', '٣ سطوح'],
            correct: '٦ سطوح',
            visual: 'cube',
            skill: 'solids',
            why: 'للمكعب ٦ سطوح (أوجه) مربعة متطابقة: أعلى، أسفل، يمين، يسار، أمام، وخلف!'
        },
        {
            id: 'mcq2',
            q: '٢. أثر رأس القلم على الورقة:',
            options: ['الخط المنكسر', 'نصف المستقيم', 'النقطة'],
            correct: 'النقطة',
            visual: 'point',
            skill: 'blueprint',
            why: 'عندما نضع رأس القلم برفق على الورقة نرسم نقطة تحدد مكاناً!'
        },
        {
            id: 'mcq3',
            q: '٣. مستقيمان يشكّلان أربع زوايا طبوقة:',
            options: ['متوازيان', 'متعامدان', 'متقاطعان'],
            correct: 'متعامدان',
            visual: 'perpendicular',
            skill: 'solids',
            why: 'المستقيمان المتعامدان يصنعان علامة (+) بأربع زوايا قائمة وطَبوقة تماماً (٩٠° لكل زاوية)!'
        },
        {
            id: 'mcq4',
            q: '٤. شكل له بداية وله نهاية:',
            options: ['مستقيم', 'نصف مستقيم', 'قطعة مستقيمة'],
            correct: 'قطعة مستقيمة',
            visual: 'segment',
            skill: 'blueprint',
            why: 'القطعة المستقيمة محصورة بين نقطتين [ ] فلها بداية ولها نهاية ويمكن قياسها بالمسطرة!'
        },
        {
            id: 'mcq5',
            q: '٥. مجسم له قاعدة ورأس واحد:',
            options: ['الدائرة', 'الهرم', 'المكعب'],
            correct: 'الهرم',
            visual: 'pyramid',
            skill: 'solids',
            why: 'الهرم مجسم له قاعدة في الأسفل وتلتقي وجوهه المثلثة في رأس واحد في الأعلى!'
        }
    ];

    // Q3 — Name each of the 8 shapes (8 points)
    const SHAPE_ID_ITEMS = [
        {
            id: 'open_curve',
            label: 'خط منحني مفتوح',
            hint: 'منحنٍ ناعم وطرفاه غير متصلين (مفتوح).',
            skill: 'shapes'
        },
        {
            id: 'ray',
            label: 'نصف مستقيم',
            hint: 'له نقطة بداية واضحة ويمتد من الجهة الأخرى بلا نهاية.',
            skill: 'blueprint'
        },
        {
            id: 'square',
            label: 'مربع',
            hint: 'شكل مستوٍ له ٤ أضلاع متساوية و٤ زوايا قائمة.',
            skill: 'shapes'
        },
        {
            id: 'intersecting',
            label: 'مستقيمان متقاطعان',
            hint: 'مستقيمان يلتقيان في نقطة واحدة.',
            skill: 'shapes'
        },
        {
            id: 'angle',
            label: 'زاوية',
            hint: 'نصفا مستقيمين يلتقيان في نقطة مشتركة (الرأس).',
            skill: 'blueprint'
        },
        {
            id: 'circle',
            label: 'دائرة',
            hint: 'شكل مستدير مغلق ليس له أضلاع ولا زوايا.',
            skill: 'shapes'
        },
        {
            id: 'parallel',
            label: 'مستقيمان متوازيان',
            hint: 'مستقيمان يسيران معاً بنفس المسافة ولا يلتقيان أبداً.',
            skill: 'shapes'
        },
        {
            id: 'cube',
            label: 'مكعب',
            hint: 'مجسم ثلاثي الأبعاد جميع سطوحه الـ ٦ مربعات.',
            skill: 'solids'
        }
    ];

    // Q4 — True/False AND fix the mistake (11 points: 3×1 + 4×2 = 11!)
    const TF_STATEMENTS = [
        {
            id: 'tf1',
            points: 1,
            isTrue: true,
            text: '١. المكعب جميع سطوحه مربعات.',
            skill: 'solids',
            why: 'صحيح! للمكعب ٦ سطوح كلها مربعات متطابقة.'
        },
        {
            id: 'tf2',
            points: 2,
            isTrue: false,
            before: '٢. المستقيمان المتوازيان ',
            wrongPart: 'يلتقيان في نقطة واحدة',
            after: '.',
            text: '٢. المستقيمان المتوازيان يلتقيان في نقطة واحدة.',
            correctFix: 'لا يلتقيان أبداً',
            fixOptions: ['لا يلتقيان أبداً', 'يلتقيان في نقطتين', 'يشكّلان دائرة'],
            skill: 'court',
            why: 'المستقيمان المتوازيان لا يلتقيان أبداً مهما امتدا! (المتقاطعان هما اللذان يلتقيان في نقطة واحدة).'
        },
        {
            id: 'tf3',
            points: 2,
            isTrue: false,
            before: '٣. ',
            wrongPart: 'الدائرة',
            after: ' لها ثلاث أضلاع وثلاث زوايا.',
            text: '٣. الدائرة لها ثلاث أضلاع وثلاث زوايا.',
            correctFix: 'المثلث',
            fixOptions: ['المثلث', 'المربع', 'المكعب'],
            skill: 'court',
            why: 'الدائرة مستديرة ليس لها أضلاع ولا زوايا! أما المثلث فله ٣ أضلاع و٣ زوايا.'
        },
        {
            id: 'tf4',
            points: 1,
            isTrue: true,
            text: '٤. لمتوازي المستطيلات ١٢ حرفاً.',
            skill: 'solids',
            why: 'صحيح! ٤ أحرف في الأعلى + ٤ في الأسفل + ٤ عمودية = ١٢ حرفاً.'
        },
        {
            id: 'tf5',
            points: 2,
            isTrue: false,
            before: '٥. المستقيم خطّ ليس له بداية ',
            wrongPart: 'وله نهاية',
            after: '.',
            text: '٥. المستقيم خطّ ليس له بداية وله نهاية.',
            correctFix: 'وليس له نهاية',
            fixOptions: ['وليس له نهاية', 'وله ٣ رؤوس', 'ومغلق تماماً'],
            skill: 'blueprint',
            why: 'المستقيم ( ) يمتد من الجهتين بلا نهاية: ليس له بداية وليس له نهاية!'
        },
        {
            id: 'tf6',
            points: 2,
            isTrue: false,
            before: '٦. ',
            wrongPart: 'المستطيل',
            after: ' له أربع أضلاع متساوية.',
            text: '٦. المستطيل له أربع أضلاع متساوية.',
            correctFix: 'المربع',
            fixOptions: ['المربع', 'الدائرة', 'الهرم'],
            skill: 'court',
            why: 'المربع هو الذي أضلاعه الأربعة متساوية، أما المستطيل ففيه ضلعان طويلان وضلعان قصيران!'
        },
        {
            id: 'tf7',
            points: 1,
            isTrue: true,
            text: '٧. خط مستقيم التناظر يقسم الشكل إلى قسمين طبوقين.',
            skill: 'symmetry',
            why: 'صحيح تماماً! عند طيّ الشكل على خط التناظر ينطبق القسمان فوق بعضهما.'
        }
    ];

    // Q5 — Draw line of symmetry for the 5 exact worksheet shapes (5 points)
    const ORIGAMI_SHAPES = [
        {
            id: 'bee',
            name: 'الفراشة / النحلة',
            emoji: '🦋',
            validAxes: ['vertical'],
            hint: 'أجنحة النحلة متشابهة تماماً على اليمين واليسار — اطويها بالخط العمودي في المنتصف!',
            wrongFeedback: {
                horizontal: 'انظري! لو طوينا أفقياً سينقلب الرأس على الذيل ولن يتطابقا. جرّبي الخط العمودي!',
                diag_r: 'الخط المائل لا يطابق الجناح الأيمن مع الأيسر. جرّبي الخط العمودي!',
                diag_l: 'الخط المائل لا يطابق الجناح الأيمن مع الأيسر. جرّبي الخط العمودي!'
            }
        },
        {
            id: 'trapezoid',
            name: 'شبه المنحرف',
            emoji: '📐',
            validAxes: ['vertical'],
            hint: 'الضلع العلوي أقصر من الضلع السفلي، لكن الجانبين الأيمن والأيسر متماثلان!',
            wrongFeedback: {
                horizontal: 'الضلع العلوي أقصر من السفلي، فلا ينطبقان عند الطي الأفقي. جرّبي الخط العمودي!',
                diag_r: 'الطيّ المائل يجعل الزوايا تخرج خارج الشكل. جرّبي الخط العمودي!',
                diag_l: 'الطيّ المائل يجعل الزوايا تخرج خارج الشكل. جرّبي الخط العمودي!'
            }
        },
        {
            id: 'apple',
            name: 'التفاحة',
            emoji: '🍎',
            validAxes: ['vertical'],
            hint: 'التفاحة لها ورقتان متماثلتان على الجانبين — مرّري الخط من الساق إلى الأسفل!',
            wrongFeedback: {
                horizontal: 'الطي الأفقي يقلب الورقتين إلى أسفل التفاحة! جرّبي الخط العمودي عبر الساق.',
                diag_r: 'الخط المائل لا يطابق الورقتين معاً. جرّبي الخط العمودي!',
                diag_l: 'الخط المائل لا يطابق الورقتين معاً. جرّبي الخط العمودي!'
            }
        },
        {
            id: 'face_square',
            name: 'المربع ذو الوجه المبتسم',
            emoji: '😊',
            validAxes: ['vertical'],
            hint: 'انتبهي للتفاصيل بالداخل! العينان على اليمين واليسار والفم في الأسفل — أي خط يطابق العينين معاً؟',
            wrongFeedback: {
                horizontal: 'فخّ ذكي! الإطار مربع، لكن بالداخل عينان في الأعلى وفم في الأسفل، فعند الطي الأفقي تنقلب العينان على الفم! الخط العمودي هو الصحيح.',
                diag_r: 'الطي المائل لا يطابق العينين والفم معاً. الخط العمودي يطابق كل عين مع أختها!',
                diag_l: 'الطي المائل لا يطابق العينين والفم معاً. الخط العمودي يطابق كل عين مع أختها!'
            }
        },
        {
            id: 'left_triangle',
            name: 'المثلث المتّجه لليسار',
            emoji: '◀️',
            validAxes: ['horizontal'],
            hint: 'انتبهي! رأس هذا المثلث يشير إلى اليسار وقاعدته عمودية على اليمين — جرّبي الطيّ الأفقي!',
            wrongFeedback: {
                vertical: 'فخّ رائع! ليس كل خط تناظر عمودياً! هنا الرأس على اليسار والقاعدة على اليمين؛ اطويها بالخط الأفقي لينطبق النصف العلوي على السفلي!',
                diag_r: 'الطي المائل لا يمر من الرأس إلى منتصف القاعدة. جرّبي الخط الأفقي!',
                diag_l: 'الطي المائل لا يمر من الرأس إلى منتصف القاعدة. جرّبي الخط الأفقي!'
            }
        }
    ];

    const AXIS_CHOICES = [
        { id: 'vertical',   label: 'خط عمودي',     glyph: '│' },
        { id: 'horizontal', label: 'خط أفقي',       glyph: '─' },
        { id: 'diag_r',     label: 'مائل يمين',     glyph: '╱' },
        { id: 'diag_l',     label: 'مائل يسار',     glyph: '╲' }
    ];

    const SKILLS_META = [
        { id: 'blueprint', title: 'استخراج العناصر والرموز [ ] [ ) ( )', station: 'blueprint', homeTip: 'ارسما خطين متوازيين وقاطعاً على ورقة، وسمّيا النقاط بحروف عائلتكم واستخرجا قطعة ونصف مستقيم وزاوية.' },
        { id: 'solids',    title: 'المجسمات الثلاثية والتعامد',           station: 'solids',    homeTip: 'أمسكا علبة كرتون في البيت وعدّا معاً سطوحها الـ ٦ وأحرفها الـ ١٢ بأصابع ميرنا.' },
        { id: 'symmetry',  title: 'خط التناظر والطيّ',                    station: 'origami',   homeTip: 'قصّا مثلثاً أو ورقة شجر من ورق واطوياه فعلياً بيد ميرنا لترى متى ينطبق القسمان.' },
        { id: 'shapes',    title: 'تمييز وتسمية الأشكال الثمانية',        station: 'court',     homeTip: 'لعبة "أين الشكل في الغرفة؟" — ابحثا عن مربع ودائرة وخطين متوازيين وزاوية قائمة حولكم.' },
        { id: 'court',     title: 'اكتشاف الأخطاء الهندسية وتصحيحها',     station: 'court',     homeTip: 'قولي لميرنا جملة هندسية فيها فخّ طريف ودعيها تلعب دور "المعلمة" التي تصحّح لكِ!' }
    ];

    // ── 2. PURE VALIDATION & GRADING ENGINE (UNIT-TESTABLE) ───────────────

    function arNum(n) {
        return String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
    }

    function esc(s) {
        return String(s ?? '').replace(/[&<>"']/g, ch => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[ch]));
    }

    function getSharedLines(p1, p2) {
        if (!p1 || !p2 || p1 === p2) return [];
        return Object.entries(BLUEPRINT_LINES)
            .filter(([, pts]) => pts.includes(p1) && pts.includes(p2))
            .map(([name]) => name);
    }

    function formatSelectionNotation(taskType, ids) {
        if (!ids || !ids.length) return '—';
        if (taskType === 'point') return `(${ids[0]})`;
        if (taskType === 'segment') return ids.length === 2 ? `[${ids[0]} ${ids[1]}]` : `[${ids[0]} ...]`;
        if (taskType === 'ray') return ids.length === 2 ? `[${ids[0]} ${ids[1]})` : `[${ids[0]} ...)`;
        if (taskType === 'line' || taskType === 'parallel') return ids.length === 2 ? `(${ids[0]} ${ids[1]})` : `(${ids[0]} ...)`;
        if (taskType === 'angle') return ids.length === 3 ? `∠ ${ids[0]} ${ids[1]} ${ids[2]}` : `∠ ${ids.join(' ')}`;
        return ids.join(' ');
    }

    function validateBlueprintSelection(taskType, selectedIds) {
        const ids = Array.isArray(selectedIds) ? selectedIds.filter(Boolean) : [];
        const validSet = new Set(BLUEPRINT_POINTS.map(p => p.id));
        if (!ids.every(id => validSet.has(id))) {
            return { ok: false, reason: 'اختاري نقاطاً من على الخريطة.' };
        }

        if (taskType === 'point') {
            if (ids.length !== 1) return { ok: false, reason: 'اختاري نقطة واحدة فقط.' };
            return { ok: true, notation: `(${ids[0]})`, message: `رائع! النقطة (${ids[0]}) هي أثر رأس القلم على الورقة.` };
        }

        if (taskType === 'segment' || taskType === 'ray' || taskType === 'line') {
            if (ids.length !== 2 || ids[0] === ids[1]) {
                return { ok: false, reason: 'اختاري نقطتين مختلفتين تقعان على نفس المستقيم.' };
            }
            const shared = getSharedLines(ids[0], ids[1]);
            if (shared.length === 0) {
                return { ok: false, reason: `النقطتان (${ids[0]}) و (${ids[1]}) لا تقعان على نفس الخط المستقيم! اختاري نقطتين على خط واحد.` };
            }
            const notation = formatSelectionNotation(taskType, ids);
            const explain = taskType === 'segment'
                ? `ممتازة! ${notation} قطعة مستقيمة لها بداية عند ${ids[0]} ونهاية عند ${ids[1]}.`
                : taskType === 'ray'
                ? `أحسنتِ! ${notation} نصف مستقيم يبدأ عند ${ids[0]} ويمتد مروراً بـ ${ids[1]} بلا نهاية.`
                : `بطلة! ${notation} مستقيم يمتد من الجهتين بلا بداية ولا نهاية.`;
            return { ok: true, notation, message: explain, lineName: shared[0] };
        }

        if (taskType === 'parallel') {
            if (ids.length !== 2 || ids[0] === ids[1]) {
                return { ok: false, reason: 'اختاري نقطتين على المستقيم الموازي لـ (و هـ).' };
            }
            const shared = getSharedLines(ids[0], ids[1]);
            if (shared.includes('rightVertical')) {
                return { ok: true, notation: `(${ids[0]} ${ids[1]})`, message: `ممتازة! المستقيم (${ids[0]} ${ids[1]}) يوازي المستقيم (و هـ) ولا يلتقي به أبداً!`, lineName: 'rightVertical' };
            }
            if (shared.includes('leftVertical')) {
                return { ok: false, reason: 'هذا هو المستقيم (و هـ) نفسه! نريد المستقيم الموازي له على اليمين (س ل).' };
            }
            return { ok: false, reason: 'هذا الخط يقطع المستقيم (و هـ) ولا يوازيه! ابحثي عن الخط العمودي الثاني (س ل).' };
        }

        if (taskType === 'angle') {
            if (ids.length !== 3 || new Set(ids).size !== 3) {
                return { ok: false, reason: 'اختاري ٣ نقاط مختلفة: ضلع ← الرأس (ع أو م) ← ضلع آخر.' };
            }
            const [a, v, b] = ids;
            if (v !== 'ع' && v !== 'م') {
                return { ok: false, reason: `حرف الرأس يجب أن يكون في الوسط (ع أو م)! لقد وضعتِ (${v}) في الوسط.` };
            }
            const l1 = getSharedLines(a, v);
            const l2 = getSharedLines(v, b);
            if (!l1.length || !l2.length) {
                return { ok: false, reason: 'تأكدي أن النقطتين الأولى والثالثة تقعان على خطين يلتقيان عند الرأس!' };
            }
            const sameLine = l1.some(line => l2.includes(line));
            if (sameLine) {
                return { ok: false, reason: 'النقاط الثلاث على نفس الخط المستقيم! اختاري نقطة من الخط العمودي ونقطة من الخط المائل مع الرأس في الوسط.' };
            }
            return { ok: true, notation: `∠ ${a} ${v} ${b}`, message: `عبقرية! الزاوية ∠ ${a} ${v} ${b} رأسها (${v}) في الوسط تماماً!` };
        }

        return { ok: false, reason: 'مهمة غير معروفة.' };
    }

    function validateSymmetryAxis(shapeId, axisId) {
        const shape = ORIGAMI_SHAPES.find(s => s.id === shapeId);
        if (!shape) return { ok: false, feedback: '' };
        const ok = shape.validAxes.includes(axisId);
        return {
            ok,
            feedback: ok
                ? `انطبق القسمان تماماً! خط التناظر الصحيح لـ «${shape.name}» يقسمه إلى قسمين طبوقين.`
                : (shape.wrongFeedback[axisId] || shape.hint)
        };
    }

    // Exam Q1 choices (so Grade 3 child can either tap points directly or pick accurately in Exam)
    const EXAM_Q1_ITEMS = [
        {
            id: 'q1_1', task: 'segment', label: '١. قطعة مستقيمة:',
            options: [
                { val: '[ع م]', text: '[ع م]', ok: true },
                { val: '(و هـ)', text: '(و هـ)', ok: false },
                { val: '[ع ق)', text: '[ع ق)', ok: false },
                { val: 'ع', text: 'النقطة ع', ok: false }
            ],
            correctText: '[ع م]'
        },
        {
            id: 'q1_2', task: 'ray', label: '٢. نصف مستقيم:',
            options: [
                { val: '[ع ق)', text: '[ع ق)', ok: true },
                { val: '[ع م]', text: '[ع م]', ok: false },
                { val: '(س ل)', text: '(س ل)', ok: false },
                { val: '∠ و ع ق', text: '∠ و ع ق', ok: false }
            ],
            correctText: '[ع ق)'
        },
        {
            id: 'q1_3', task: 'line', label: '٣. مستقيم:',
            options: [
                { val: '(ق ب)', text: '(ق ب)', ok: true },
                { val: '[ع م]', text: '[ع م]', ok: false },
                { val: '[م ب)', text: '[م ب)', ok: false },
                { val: 'م', text: 'النقطة م', ok: false }
            ],
            correctText: '(ق ب)'
        },
        {
            id: 'q1_4', task: 'angle', label: '٤. زاوية:',
            options: [
                { val: '∠ و ع ق', text: '∠ و ع ق', ok: true },
                { val: '(و هـ)', text: '(و هـ)', ok: false },
                { val: '[س ل]', text: '[س ل]', ok: false },
                { val: '[ق ب)', text: '[ق ب)', ok: false }
            ],
            correctText: '∠ و ع ق'
        },
        {
            id: 'q1_5', task: 'parallel', label: '٥. مستقيم موازي للمستقيم (و هـ):',
            options: [
                { val: '(س ل)', text: '(س ل)', ok: true },
                { val: '(ق ب)', text: '(ق ب)', ok: false },
                { val: '[ع م]', text: '[ع م]', ok: false },
                { val: '[ع ق)', text: '[ع ق)', ok: false }
            ],
            correctText: '(س ل)'
        },
        {
            id: 'q1_6', task: 'point', label: '٦. نقطة:',
            options: [
                { val: 'ع', text: 'ع', ok: true },
                { val: '(و هـ)', text: '(و هـ)', ok: false },
                { val: '[ع م]', text: '[ع م]', ok: false },
                { val: '∠ س م ب', text: '∠ س م ب', ok: false }
            ],
            correctText: 'ع'
        }
    ];

    function gradeExam(answers = {}) {
        const q1Ans = answers.q1 || {};
        const q2Ans = answers.q2 || {};
        const q3Ans = answers.q3 || {};
        const q4Ans = answers.q4 || {};
        const q5Ans = answers.q5 || {};

        let score = 0;
        const maxScore = 35;
        const mistakes = [];
        const sectionScores = { q1: 0, q2: 0, q3: 0, q4: 0, q5: 0 };

        // Q1 — 6 pts
        for (const item of EXAM_Q1_ITEMS) {
            const chosen = q1Ans[item.id] || '';
            const match = item.options.find(o => o.val === chosen);
            if (match && match.ok) {
                score += 1;
                sectionScores.q1 += 1;
            } else {
                mistakes.push({
                    section: 'س١ (الشكل المجاور)',
                    prompt: item.label,
                    yours: chosen || 'لم يُجَب',
                    expected: item.correctText,
                    station: 'blueprint'
                });
            }
        }

        // Q2 — 5 pts
        for (const q of MCQ_QUESTIONS) {
            const chosen = q2Ans[q.id] || '';
            if (chosen === q.correct) {
                score += 1;
                sectionScores.q2 += 1;
            } else {
                mistakes.push({
                    section: 'س٢ (اختر الإجابة)',
                    prompt: q.q,
                    yours: chosen || 'لم يُجَب',
                    expected: q.correct,
                    station: q.skill === 'blueprint' ? 'blueprint' : 'solids'
                });
            }
        }

        // Q3 — 8 pts
        for (const sh of SHAPE_ID_ITEMS) {
            const chosen = q3Ans[sh.id] || '';
            if (chosen === sh.label) {
                score += 1;
                sectionScores.q3 += 1;
            } else {
                mistakes.push({
                    section: 'س٣ (تسمية الأشكال)',
                    prompt: `شكل: ${sh.label}`,
                    yours: chosen || 'لم يُجَب',
                    expected: sh.label,
                    station: 'court'
                });
            }
        }

        // Q4 — 11 pts (3 true × 1 pt + 4 false × 2 pts [1 pt mark + 1 pt fix])
        for (const st of TF_STATEMENTS) {
            const entry = q4Ans[st.id] || {};
            if (st.isTrue) {
                if (entry.mark === 'true') {
                    score += 1;
                    sectionScores.q4 += 1;
                } else {
                    mistakes.push({
                        section: 'س٤ (صح أم خطأ)',
                        prompt: st.text,
                        yours: entry.mark === 'false' ? '✗ خطأ' : 'لم يُجَب',
                        expected: '✓ صحيحة',
                        station: 'court'
                    });
                }
            } else {
                let earned = 0;
                if (entry.mark === 'false') earned += 1;
                if (entry.mark === 'false' && entry.fix === st.correctFix) earned += 1;
                score += earned;
                sectionScores.q4 += earned;
                if (earned < 2) {
                    mistakes.push({
                        section: 'س٤ (صح أم خطأ وتصحيح الخطأ)',
                        prompt: st.text,
                        yours: entry.mark === 'false' ? `✗ (تصحيح: ${entry.fix || 'ناقص'})` : (entry.mark === 'true' ? '✓ صحيحة' : 'لم يُجَب'),
                        expected: `✗ — التصحيح: ${st.correctFix}`,
                        station: 'court'
                    });
                }
            }
        }

        // Q5 — 5 pts
        for (const sh of ORIGAMI_SHAPES) {
            const chosenAxis = q5Ans[sh.id] || '';
            const res = validateSymmetryAxis(sh.id, chosenAxis);
            if (res.ok) {
                score += 1;
                sectionScores.q5 += 1;
            } else {
                const axisLabel = AXIS_CHOICES.find(a => a.id === sh.validAxes[0])?.label || '';
                const yourLabel = AXIS_CHOICES.find(a => a.id === chosenAxis)?.label || 'لم يُجَب';
                mistakes.push({
                    section: 'س٥ (خط التناظر)',
                    prompt: `خط التناظر لـ «${sh.name}»`,
                    yours: yourLabel,
                    expected: axisLabel,
                    station: 'origami'
                });
            }
        }

        const recommendedStations = [...new Set(mistakes.map(m => m.station))];
        return {
            score,
            maxScore,
            percent: Math.round((score / maxScore) * 100),
            sectionScores,
            mistakes,
            recommendedStations
        };
    }

    // ── 3. PROGRESS PERSISTENCE ───────────────────────────────────────────

    function emptyProgress() {
        return {
            version: 1,
            stationsDone: {},       // { blueprint: true, solids: true, origami: true, court: true, exam: true }
            blueprintSolved: {},    // missionId -> true
            solidsExplored: {},     // 'cube' | 'cuboid' | 'pyramid' | 'lines' -> true
            origamiSolved: {},      // shapeId -> true
            courtShapesSolved: {},  // shapeId -> true
            courtMcqSolved: {},     // mcqId -> true
            courtTfSolved: {},      // tfId -> true
            bestExamScore: 0,
            lastExamScore: null,
            examAttempts: 0,
            rewardedKeys: []
        };
    }

    function cleanProgress(raw) {
        if (!raw || typeof raw !== 'object' || raw.version !== 1) return emptyProgress();
        const base = emptyProgress();
        const boolMap = obj => {
            const out = {};
            if (obj && typeof obj === 'object') {
                Object.keys(obj).forEach(k => { if (obj[k] === true) out[k] = true; });
            }
            return out;
        };
        base.stationsDone = boolMap(raw.stationsDone);
        base.blueprintSolved = boolMap(raw.blueprintSolved);
        base.solidsExplored = boolMap(raw.solidsExplored);
        base.origamiSolved = boolMap(raw.origamiSolved);
        base.courtShapesSolved = boolMap(raw.courtShapesSolved);
        base.courtMcqSolved = boolMap(raw.courtMcqSolved);
        base.courtTfSolved = boolMap(raw.courtTfSolved);
        base.bestExamScore = Number.isInteger(raw.bestExamScore) && raw.bestExamScore >= 0 && raw.bestExamScore <= 35 ? raw.bestExamScore : 0;
        base.lastExamScore = Number.isInteger(raw.lastExamScore) && raw.lastExamScore >= 0 && raw.lastExamScore <= 35 ? raw.lastExamScore : null;
        base.examAttempts = Number.isInteger(raw.examAttempts) && raw.examAttempts >= 0 ? raw.examAttempts : 0;
        base.rewardedKeys = Array.isArray(raw.rewardedKeys) ? raw.rewardedKeys.filter(k => typeof k === 'string').slice(0, 64) : [];
        return base;
    }

    let progress = emptyProgress();
    let containerEl = null;
    let audioCtx = null;
    let dragState = null;

    let ui = {
        station: 'home', // 'home' | 'blueprint' | 'solids' | 'origami' | 'court' | 'exam'
        // Station 1
        bpMissionIdx: 0,
        bpSelected: [],
        bpFeedback: null,
        bpShowHint: false,
        // Station 2 (3D Lab)
        solidMode: 'cube', // 'cube' | 'cuboid' | 'pyramid' | 'lines'
        yaw: -0.58,
        pitch: 0.42,
        cubePaintedFaces: 0,
        cubeUnfolded: false,
        cuboidEdgeGroup: 0, // 0..3 (0=none, 1=top 4, 2=top+bottom 8, 3=all 12)
        pyramidHighlight: 'none', // 'none' | 'base' | 'apex' | 'both'
        linesAngle: 45, // 0 = parallel, 90 = perpendicular, else intersecting
        // Station 3 (Origami)
        origamiIdx: 0,
        origamiAxis: 'vertical',
        origamiFolded: false,
        origamiResult: null,
        // Station 4 (Court)
        courtTab: 'shapes', // 'shapes' | 'mcq' | 'tf'
        courtShapeIdx: 0,
        courtShapeFeedback: null,
        courtMcqIdx: 0,
        courtMcqFeedback: null,
        courtTfIdx: 0,
        courtTfMark: null,
        courtTfFix: null,
        courtTfFeedback: null,
        // Station 5 (Exam 35/35)
        examAnswers: { q1: {}, q2: {}, q3: {}, q4: {}, q5: {} },
        examResult: null
    };

    function loadProgress() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            progress = raw ? cleanProgress(JSON.parse(raw)) : emptyProgress();
        } catch (e) {
            progress = emptyProgress();
        }
    }

    function saveProgress() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
        } catch (e) {
            console.warn('GeometryAtelier save error:', e);
        }
    }

    function awardOnce(key, stars, xp) {
        if (progress.rewardedKeys.includes(key)) return;
        progress.rewardedKeys.push(key);
        saveProgress();
        if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
            app.addReward(stars, xp);
        }
    }

    // ── 4. GENTLE TACTILE AUDIO ENGINE ────────────────────────────────────

    function playTone(kind) {
        if (typeof Utils !== 'undefined' && typeof Utils.isMuted === 'function' && Utils.isMuted()) return;
        if (typeof window === 'undefined') return;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        try {
            if (!audioCtx || audioCtx.state === 'closed') audioCtx = new AudioCtx();
            if (audioCtx.state === 'suspended') {
                const p = audioCtx.resume();
                if (p && typeof p.catch === 'function') p.catch(() => {});
            }
            const now = audioCtx.currentTime;
            if (kind === 'success' || kind === 'celebrate') {
                const notes = kind === 'celebrate' ? [523.25, 659.25, 783.99, 1046.5] : [523.25, 659.25, 783.99];
                notes.forEach((f, idx) => {
                    const o = audioCtx.createOscillator();
                    const g = audioCtx.createGain();
                    o.type = 'triangle';
                    o.frequency.setValueAtTime(f, now + idx * 0.09);
                    g.gain.setValueAtTime(0.16, now + idx * 0.09);
                    g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.32);
                    o.connect(g);
                    g.connect(audioCtx.destination);
                    o.start(now + idx * 0.09);
                    o.stop(now + idx * 0.09 + 0.32);
                });
                return;
            }
            const o = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            o.connect(g);
            g.connect(audioCtx.destination);
            if (kind === 'fold') {
                o.type = 'sine';
                o.frequency.setValueAtTime(360, now);
                o.frequency.exponentialRampToValueAtTime(640, now + 0.16);
                g.gain.setValueAtTime(0.12, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
                o.start(now);
                o.stop(now + 0.18);
            } else if (kind === 'nudge') {
                o.type = 'sine';
                o.frequency.setValueAtTime(320, now);
                o.frequency.exponentialRampToValueAtTime(240, now + 0.2);
                g.gain.setValueAtTime(0.14, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
                o.start(now);
                o.stop(now + 0.22);
            } else {
                // wooden tap
                o.type = 'triangle';
                o.frequency.setValueAtTime(580, now);
                o.frequency.exponentialRampToValueAtTime(420, now + 0.06);
                g.gain.setValueAtTime(0.11, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
                o.start(now);
                o.stop(now + 0.07);
            }
        } catch (e) {}
    }

    function speak(text) {
        if (!text) return;
        if (typeof Utils !== 'undefined' && typeof Utils.speakArabic === 'function') {
            Utils.speakArabic(text, { rate: 0.86, pitch: 1.06 });
        }
    }

    // ── 5. SVG DRAWING ARTISANS ───────────────────────────────────────────

    function renderBlueprintSVG(interactive = true, selectedIds = [], highlightLine = null) {
        const ptMap = Object.fromEntries(BLUEPRINT_POINTS.map(p => [p.id, p]));
        const sel = Array.isArray(selectedIds) ? selectedIds : [];

        // Build active visual highlight for selected geometry
        let activeOverlay = '';
        if (sel.length === 2 && getSharedLines(sel[0], sel[1]).length) {
            const p1 = ptMap[sel[0]];
            const p2 = ptMap[sel[1]];
            activeOverlay = `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="#d95d39" stroke-width="7" stroke-linecap="round" opacity="0.85"/>`;
        } else if (sel.length === 3) {
            const pA = ptMap[sel[0]];
            const pV = ptMap[sel[1]];
            const pB = ptMap[sel[2]];
            if (pA && pV && pB) {
                activeOverlay = `
                    <line x1="${pV.x}" y1="${pV.y}" x2="${pA.x}" y2="${pA.y}" stroke="#0f766e" stroke-width="6" stroke-linecap="round" opacity="0.85"/>
                    <line x1="${pV.x}" y1="${pV.y}" x2="${pB.x}" y2="${pB.y}" stroke="#0f766e" stroke-width="6" stroke-linecap="round" opacity="0.85"/>
                    <circle cx="${pV.x}" cy="${pV.y}" r="18" fill="rgba(217, 93, 57, 0.22)" stroke="#d95d39" stroke-width="2.5"/>
                `;
            }
        }

        const parallelGlow = highlightLine === 'rightVertical'
            ? `<line x1="150" y1="28" x2="150" y2="230" stroke="#0f766e" stroke-width="7" opacity="0.28"/>
               <line x1="278" y1="28" x2="278" y2="230" stroke="#0f766e" stroke-width="7" opacity="0.28"/>`
            : '';

        return `
        <svg viewBox="0 0 420 260" class="ga-blueprint-svg" role="img" aria-label="الشكل الهندسي: مستقيمان متوازيان و هـ و س ل يقطعهما المستقيم ق ب في ع و م">
            <rect x="8" y="8" width="404" height="244" rx="16" fill="#fffdf8" stroke="#e5dcc8" stroke-width="1.5"/>
            ${parallelGlow}
            <!-- Vertical parallel line (و هـ) -->
            <line x1="150" y1="30" x2="150" y2="226" stroke="#1d4e89" stroke-width="3.2" stroke-linecap="round"/>
            <!-- Vertical parallel line (س ل) -->
            <line x1="278" y1="30" x2="278" y2="226" stroke="#1d4e89" stroke-width="3.2" stroke-linecap="round"/>
            <!-- Transversal line (ق ب) -->
            <line x1="42" y1="93" x2="378" y2="177" stroke="#374151" stroke-width="3.2" stroke-linecap="round"/>

            <!-- Subtle angle arcs matching the worksheet -->
            <path d="M 150 104 A 16 16 0 0 0 135 116" fill="none" stroke="#b7791f" stroke-width="2"/>
            <path d="M 150 136 A 16 16 0 0 0 165 124" fill="none" stroke="#b7791f" stroke-width="2"/>
            <path d="M 278 136 A 16 16 0 0 1 294 156" fill="none" stroke="#b7791f" stroke-width="2"/>
            <path d="M 263 148 A 16 16 0 0 1 278 136" fill="none" stroke="#b7791f" stroke-width="2"/>

            ${activeOverlay}

            <!-- Interactive or static points -->
            ${BLUEPRINT_POINTS.map(p => {
                const idx = sel.indexOf(p.id);
                const isSel = idx !== -1;
                const isIntersection = p.id === 'ع' || p.id === 'م';
                return `
                <g class="${interactive ? 'ga-pt-hit' : ''}" ${interactive ? `data-ga-action="bp-point" data-ga-val="${p.id}" role="button" tabindex="0" aria-label="النقطة ${p.id}"` : ''}>
                    <circle cx="${p.x}" cy="${p.y}" r="20" fill="transparent"/>
                    <circle class="ga-pt-ring" cx="${p.x}" cy="${p.y}" r="${isSel ? 12 : (isIntersection ? 8.5 : 6.5)}"
                        fill="${isSel ? '#d95d39' : (isIntersection ? '#1f2933' : '#ffffff')}"
                        stroke="${isSel ? '#ffffff' : '#1d4e89'}" stroke-width="${isSel ? 3 : 2.5}"/>
                    ${isSel ? `<text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">${arNum(idx + 1)}</text>` : ''}
                    <text x="${p.lx}" y="${p.ly}" text-anchor="middle" font-size="18" font-weight="900"
                        fill="${isSel ? '#d95d39' : '#1f2933'}" font-family="Cairo, sans-serif">${p.id}</text>
                </g>`;
            }).join('')}
        </svg>`;
    }

    // Real 3D perspective projection engine for Station 2
    function project3D(pt, yaw, pitch, scale = 96, cx = 190, cy = 148) {
        const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
        const cp = Math.cos(pitch), sp = Math.sin(pitch);
        const x1 = pt[0] * cyaw - pt[2] * syaw;
        const z1 = pt[0] * syaw + pt[2] * cyaw;
        const y2 = pt[1] * cp - z1 * sp;
        const z2 = pt[1] * sp + z1 * cp;
        const dist = 4.6;
        const f = dist / (dist - z2);
        return { x: cx + x1 * scale * f, y: cy - y2 * scale * f, z: z2 };
    }

    function render3DSolidSVG() {
        if (ui.solidMode === 'cube' && ui.cubeUnfolded) {
            // 2D Unfolded Cube Net (6 identical squares!)
            const palette = ['#0f766e', '#d95d39', '#1d4e89', '#b7791f', '#2f7d4a', '#7c4d8a'];
            const squares = [
                { r: 0, c: 1, n: 1 }, { r: 1, c: 0, n: 2 }, { r: 1, c: 1, n: 3 },
                { r: 1, c: 2, n: 4 }, { r: 1, c: 3, n: 5 }, { r: 2, c: 1, n: 6 }
            ];
            return `
            <svg viewBox="0 0 380 280" class="ga-3d-svg" role="img" aria-label="شبكة المكعب المفتوحة: ٦ مربعات متطابقة">
                <text x="190" y="24" text-anchor="middle" font-size="14" font-weight="900" fill="#1d4e89" font-family="Cairo">شبكة المكعب المفتوحة — عدّي المربعات الستة!</text>
                ${squares.map((sq, i) => {
                    const x = 66 + sq.c * 62;
                    const y = 44 + sq.r * 62;
                    const painted = i < ui.cubePaintedFaces;
                    return `
                    <g>
                        <rect x="${x}" y="${y}" width="58" height="58" rx="6"
                            fill="${painted ? palette[i] : '#ffffff'}"
                            fill-opacity="${painted ? '0.88' : '1'}"
                            stroke="#1f2933" stroke-width="2.5"/>
                        <text x="${x + 29}" y="${y + 35}" text-anchor="middle" font-size="18" font-weight="900"
                            fill="${painted ? '#ffffff' : '#1f2933'}" font-family="Cairo">${arNum(sq.n)}</text>
                    </g>`;
                }).join('')}
                <text x="190" y="262" text-anchor="middle" font-size="13" font-weight="800" fill="#2f7d4a" font-family="Cairo">كل سطح هو مربع متطابق تماماً — المجموع ٦ سطوح!</text>
            </svg>`;
        }

        if (ui.solidMode === 'lines') {
            const deg = ui.linesAngle;
            const isParallel = deg === 0;
            const isPerp = Math.abs(deg - 90) <= 4;
            const actualDeg = isPerp ? 90 : deg;
            const rad = (actualDeg * Math.PI) / 180;
            const cx = 190, cy = 142, len = 112;
            const dx = Math.cos(rad) * len;
            const dy = Math.sin(rad) * len;

            return `
            <svg viewBox="0 0 380 280" class="ga-3d-svg" role="img" aria-label="مختبر المستقيمين المتوازيين والمتقاطعين والمتعامدين">
                ${isParallel ? `
                    <line x1="60" y1="108" x2="320" y2="108" stroke="#0f766e" stroke-width="5" stroke-linecap="round"/>
                    <line x1="60" y1="176" x2="320" y2="176" stroke="#1d4e89" stroke-width="5" stroke-linecap="round"/>
                    <text x="190" y="88" text-anchor="middle" font-size="15" font-weight="900" fill="#0f766e" font-family="Cairo">مستقيمان متوازيان — لا يلتقيان أبداً! 🚂🚂</text>
                    <line x1="120" y1="112" x2="120" y2="172" stroke="#b7791f" stroke-width="2" stroke-dasharray="4 4"/>
                    <line x1="260" y1="112" x2="260" y2="172" stroke="#b7791f" stroke-width="2" stroke-dasharray="4 4"/>
                    <text x="190" y="218" text-anchor="middle" font-size="13" font-weight="800" fill="#4b5563" font-family="Cairo">المسافة بينهما تبقى ثابتة دائماً</text>
                ` : `
                    <!-- Fixed horizontal line -->
                    <line x1="${cx - len}" y1="${cy}" x2="${cx + len}" y2="${cy}" stroke="#1d4e89" stroke-width="5" stroke-linecap="round"/>
                    <!-- Rotating line -->
                    <line x1="${(cx - dx).toFixed(1)}" y1="${(cy + dy).toFixed(1)}" x2="${(cx + dx).toFixed(1)}" y2="${(cy - dy).toFixed(1)}" stroke="#d95d39" stroke-width="5" stroke-linecap="round"/>
                    ${isPerp ? `
                        <!-- 4 congruent right-angle gold squares -->
                        <rect x="${cx - 22}" y="${cy - 22}" width="22" height="22" fill="rgba(183,121,31,0.22)" stroke="#b7791f" stroke-width="2.5"/>
                        <rect x="${cx}" y="${cy - 22}" width="22" height="22" fill="rgba(183,121,31,0.22)" stroke="#b7791f" stroke-width="2.5"/>
                        <rect x="${cx - 22}" y="${cy}" width="22" height="22" fill="rgba(183,121,31,0.22)" stroke="#b7791f" stroke-width="2.5"/>
                        <rect x="${cx}" y="${cy}" width="22" height="22" fill="rgba(183,121,31,0.22)" stroke="#b7791f" stroke-width="2.5"/>
                        <text x="190" y="26" text-anchor="middle" font-size="15" font-weight="900" fill="#2f7d4a" font-family="Cairo">✨ مستقيمان متعامدان — ٤ زوايا طبوقة (٩٠°)!</text>
                    ` : `
                        <circle cx="${cx}" cy="${cy}" r="7" fill="#1f2933"/>
                        <text x="190" y="26" text-anchor="middle" font-size="15" font-weight="900" fill="#d95d39" font-family="Cairo">مستقيمان متقاطعان (زاوية ${arNum(actualDeg)}°)</text>
                        <text x="190" y="262" text-anchor="middle" font-size="13" font-weight="800" fill="#4b5563" font-family="Cairo">حرّكي المؤشر إلى ٩٠° لتشاهدي الزوايا الطبوقة الأربع!</text>
                    `}
                `}
            </svg>`;
        }

        if (ui.solidMode === 'cube' || ui.solidMode === 'cuboid') {
            const rx = ui.solidMode === 'cuboid' ? 1.18 : 0.78;
            const ry = 0.72;
            const rz = 0.72;
            const verts = [
                [-rx, -ry, -rz], [rx, -ry, -rz], [rx, ry, -rz], [-rx, ry, -rz],
                [-rx, -ry,  rz], [rx, -ry,  rz], [rx, ry,  rz], [-rx, ry,  rz]
            ];
            const pts = verts.map(v => project3D(v, ui.yaw, ui.pitch, 86, 190, 146));
            const faces = [
                { idx: [0, 1, 2, 3], color: '#0f766e', num: 1 },
                { idx: [4, 5, 6, 7], color: '#d95d39', num: 2 },
                { idx: [0, 1, 5, 4], color: '#1d4e89', num: 3 },
                { idx: [2, 3, 7, 6], color: '#b7791f', num: 4 },
                { idx: [1, 2, 6, 5], color: '#2f7d4a', num: 5 },
                { idx: [0, 3, 7, 4], color: '#7c4d8a', num: 6 }
            ].map(f => ({
                ...f,
                depth: f.idx.reduce((s, i) => s + pts[i].z, 0) / 4
            })).sort((a, b) => a.depth - b.depth);

            // 12 edges grouped: 4 top (gold), 4 bottom (indigo), 4 vertical (coral)
            const edgeGroups = [
                { group: 1, color: '#b7791f', pairs: [[2,3],[3,7],[7,6],[6,2]] },
                { group: 2, color: '#1d4e89', pairs: [[0,1],[1,5],[5,4],[4,0]] },
                { group: 3, color: '#d95d39', pairs: [[0,3],[1,2],[5,6],[4,7]] }
            ];

            return `
            <svg viewBox="0 0 380 280" class="ga-3d-svg" role="img" aria-label="${ui.solidMode === 'cube' ? 'مكعب ثلاثي الأبعاد' : 'متوازي مستطيلات ثلاثي الأبعاد'}">
                ${faces.map(f => {
                    const poly = f.idx.map(i => `${pts[i].x.toFixed(1)},${pts[i].y.toFixed(1)}`).join(' ');
                    const cx = f.idx.reduce((s, i) => s + pts[i].x, 0) / 4;
                    const cy = f.idx.reduce((s, i) => s + pts[i].y, 0) / 4;
                    const painted = ui.solidMode === 'cube' && f.num <= ui.cubePaintedFaces;
                    const fill = painted ? f.color : (ui.solidMode === 'cuboid' ? '#eef5fb' : '#ffffff');
                    const opacity = painted ? 0.78 : 0.55;
                    return `
                    <polygon points="${poly}" fill="${fill}" fill-opacity="${opacity}" stroke="#1f2933" stroke-width="1.8" stroke-linejoin="round"/>
                    ${painted && f.depth > -0.2 ? `<text x="${cx.toFixed(1)}" y="${(cy + 6).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="900" fill="#ffffff" font-family="Cairo">${arNum(f.num)}</text>` : ''}`;
                }).join('')}
                ${ui.solidMode === 'cuboid' ? edgeGroups.map(eg => eg.pairs.map(([a, b]) => {
                    const active = ui.cuboidEdgeGroup >= eg.group;
                    return `<line x1="${pts[a].x.toFixed(1)}" y1="${pts[a].y.toFixed(1)}" x2="${pts[b].x.toFixed(1)}" y2="${pts[b].y.toFixed(1)}"
                        stroke="${active ? eg.color : '#374151'}" stroke-width="${active ? 5.2 : 2.2}" stroke-linecap="round"/>`;
                }).join('')).join('') : ''}
            </svg>`;
        }

        // Pyramid (Square Base + 1 Single Apex!)
        const pVerts = [
            [-0.95, -0.68, -0.95], [0.95, -0.68, -0.95], [0.95, -0.68, 0.95], [-0.95, -0.68, 0.95],
            [0, 1.05, 0] // apex
        ];
        const pPts = pVerts.map(v => project3D(v, ui.yaw, ui.pitch, 92, 190, 152));
        const pFaces = [
            { idx: [0, 1, 2, 3], isBase: true },
            { idx: [0, 1, 4], isBase: false },
            { idx: [1, 2, 4], isBase: false },
            { idx: [2, 3, 4], isBase: false },
            { idx: [3, 0, 4], isBase: false }
        ].map(f => ({
            ...f,
            depth: f.idx.reduce((s, i) => s + pPts[i].z, 0) / f.idx.length
        })).sort((a, b) => a.depth - b.depth);

        const hlBase = ui.pyramidHighlight === 'base' || ui.pyramidHighlight === 'both';
        const hlApex = ui.pyramidHighlight === 'apex' || ui.pyramidHighlight === 'both';
        const apex = pPts[4];

        return `
        <svg viewBox="0 0 380 280" class="ga-3d-svg" role="img" aria-label="الهرم: قاعدة واحدة ورأس واحد">
            ${pFaces.map(f => {
                const poly = f.idx.map(i => `${pPts[i].x.toFixed(1)},${pPts[i].y.toFixed(1)}`).join(' ');
                const fill = f.isBase
                    ? (hlBase ? '#0f766e' : '#e5dcc8')
                    : '#fef6e4';
                return `<polygon points="${poly}" fill="${fill}" fill-opacity="${f.isBase && hlBase ? 0.85 : 0.65}" stroke="#1f2933" stroke-width="2.2" stroke-linejoin="round"/>`;
            }).join('')}
            ${hlApex ? `
                <circle cx="${apex.x.toFixed(1)}" cy="${apex.y.toFixed(1)}" r="15" fill="rgba(217, 93, 57, 0.25)"/>
                <circle cx="${apex.x.toFixed(1)}" cy="${apex.y.toFixed(1)}" r="8" fill="#d95d39" stroke="#ffffff" stroke-width="2.5"/>
                <text x="${apex.x.toFixed(1)}" y="${(apex.y - 18).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="900" fill="#d95d39" font-family="Cairo">رأس واحد ✨</text>
            ` : `<circle cx="${apex.x.toFixed(1)}" cy="${apex.y.toFixed(1)}" r="5" fill="#d95d39"/>`}
        </svg>`;
    }

    // Q3 exact 8 shape illustrations
    function renderQ3ShapeSVG(id, size = 150) {
        const w = Math.round(size * 1.3), h = size;
        switch (id) {
            case 'open_curve':
                return `<svg viewBox="0 0 200 110" width="${w}" height="${h}" role="img" aria-label="شكل هندسي">
                    <path d="M 22 62 C 36 16, 68 16, 84 58 C 100 100, 134 100, 150 56 C 160 28, 174 28, 180 42" fill="none" stroke="#1f2933" stroke-width="5" stroke-linecap="round"/>
                </svg>`;
            case 'ray':
                return `<svg viewBox="0 0 200 110" width="${w}" height="${h}" role="img" aria-label="شكل هندسي">
                    <line x1="34" y1="56" x2="156" y2="56" stroke="#1f2933" stroke-width="5" stroke-linecap="round"/>
                    <circle cx="156" cy="56" r="8" fill="#1f2933"/>
                </svg>`;
            case 'square':
                return `<svg viewBox="0 0 200 110" width="${w}" height="${h}" role="img" aria-label="شكل هندسي">
                    <rect x="60" y="15" width="80" height="80" fill="#cbd5e1" stroke="#1f2933" stroke-width="4"/>
                </svg>`;
            case 'intersecting':
                return `<svg viewBox="0 0 200 110" width="${w}" height="${h}" role="img" aria-label="شكل هندسي">
                    <line x1="28" y1="30" x2="172" y2="82" stroke="#1f2933" stroke-width="4.2" stroke-linecap="round"/>
                    <line x1="48" y1="90" x2="152" y2="20" stroke="#1f2933" stroke-width="4.2" stroke-linecap="round"/>
                    <circle cx="100" cy="56" r="7" fill="#1f2933"/>
                </svg>`;
            case 'angle':
                return `<svg viewBox="0 0 200 110" width="${w}" height="${h}" role="img" aria-label="شكل هندسي">
                    <line x1="36" y1="86" x2="164" y2="86" stroke="#1f2933" stroke-width="4.5" stroke-linecap="round"/>
                    <line x1="164" y1="86" x2="54" y2="24" stroke="#1f2933" stroke-width="4.5" stroke-linecap="round"/>
                    <path d="M 134 86 A 30 30 0 0 1 138 71" fill="none" stroke="#d95d39" stroke-width="3"/>
                </svg>`;
            case 'circle':
                return `<svg viewBox="0 0 200 110" width="${w}" height="${h}" role="img" aria-label="شكل هندسي">
                    <circle cx="100" cy="55" r="40" fill="#cbd5e1" stroke="#1f2933" stroke-width="4"/>
                </svg>`;
            case 'parallel':
                return `<svg viewBox="0 0 200 110" width="${w}" height="${h}" role="img" aria-label="شكل هندسي">
                    <line x1="78" y1="14" x2="78" y2="96" stroke="#1f2933" stroke-width="5" stroke-linecap="round"/>
                    <line x1="122" y1="14" x2="122" y2="96" stroke="#1f2933" stroke-width="5" stroke-linecap="round"/>
                </svg>`;
            case 'cube':
                return `<svg viewBox="0 0 200 110" width="${w}" height="${h}" role="img" aria-label="شكل هندسي">
                    <polygon points="56,36 126,36 126,96 56,96" fill="#cbd5e1" stroke="#1f2933" stroke-width="3.2"/>
                    <polygon points="56,36 82,16 152,16 126,36" fill="#e2e8f0" stroke="#1f2933" stroke-width="3.2"/>
                    <polygon points="126,36 152,16 152,76 126,96" fill="#94a3b8" stroke="#1f2933" stroke-width="3.2"/>
                    <line x1="82" y1="16" x2="82" y2="76" stroke="#1f2933" stroke-width="1.6" stroke-dasharray="4 3"/>
                    <line x1="82" y1="76" x2="56" y2="96" stroke="#1f2933" stroke-width="1.6" stroke-dasharray="4 3"/>
                    <line x1="82" y1="76" x2="152" y2="76" stroke="#1f2933" stroke-width="1.6" stroke-dasharray="4 3"/>
                </svg>`;
            default:
                return '';
        }
    }

    // Q5 exact 5 Origami shapes (drawn cleanly around center (150, 120) so reflections are mathematically exact!)
    function getOrigamiShapeMarkup(shapeId) {
        switch (shapeId) {
            case 'bee':
                return `
                    <!-- Symmetrical Bee / Butterfly centered at x=150, y=120 -->
                    <ellipse cx="102" cy="96" rx="44" ry="22" transform="rotate(-18 102 96)" fill="#e6f4f1" stroke="#1f2933" stroke-width="3"/>
                    <ellipse cx="198" cy="96" rx="44" ry="22" transform="rotate(18 198 96)" fill="#e6f4f1" stroke="#1f2933" stroke-width="3"/>
                    <ellipse cx="106" cy="134" rx="38" ry="18" transform="rotate(14 106 134)" fill="#fef6e4" stroke="#1f2933" stroke-width="3"/>
                    <ellipse cx="194" cy="134" rx="38" ry="18" transform="rotate(-14 194 134)" fill="#fef6e4" stroke="#1f2933" stroke-width="3"/>
                    <!-- Antennae -->
                    <path d="M 142 62 C 134 38, 120 38, 122 50" fill="none" stroke="#1f2933" stroke-width="2.8" stroke-linecap="round"/>
                    <path d="M 158 62 C 166 38, 180 38, 178 50" fill="none" stroke="#1f2933" stroke-width="2.8" stroke-linecap="round"/>
                    <!-- Body -->
                    <path d="M 130 98 C 128 142, 138 174, 150 192 C 162 174, 172 142, 170 98 Z" fill="#f7c948" stroke="#1f2933" stroke-width="3"/>
                    <path d="M 131 122 Q 150 128 169 122" fill="none" stroke="#1f2933" stroke-width="5"/>
                    <path d="M 134 146 Q 150 152 166 146" fill="none" stroke="#1f2933" stroke-width="5"/>
                    <path d="M 140 168 Q 150 173 160 168" fill="none" stroke="#1f2933" stroke-width="4.5"/>
                    <!-- Head -->
                    <circle cx="150" cy="80" r="21" fill="#fde68a" stroke="#1f2933" stroke-width="3"/>
                    <circle cx="143" cy="76" r="3" fill="#1f2933"/>
                    <circle cx="157" cy="76" r="3" fill="#1f2933"/>
                    <path d="M 143 87 Q 150 94 157 87" fill="none" stroke="#1f2933" stroke-width="2.6" stroke-linecap="round"/>
                `;
            case 'trapezoid':
                return `
                    <!-- Isosceles Trapezoid centered at (150, 120) -->
                    <polygon points="104,64 196,64 236,176 64,176" fill="#eaf2fb" stroke="#1f2933" stroke-width="4" stroke-linejoin="round"/>
                `;
            case 'apple':
                return `
                    <!-- Symmetrical Apple with 2 symmetric leaves centered at (150, 120) -->
                    <path d="M 150 86 C 120 72, 82 96, 86 138 C 90 178, 124 192, 150 180 C 176 192, 210 178, 214 138 C 218 96, 180 72, 150 86 Z"
                        fill="#f8b4a0" stroke="#1f2933" stroke-width="3.5"/>
                    <!-- Stem -->
                    <line x1="150" y1="86" x2="150" y2="52" stroke="#5c4033" stroke-width="4.5" stroke-linecap="round"/>
                    <!-- Symmetric left & right leaves -->
                    <path d="M 148 68 C 128 52, 108 58, 114 74 C 126 78, 140 76, 148 68 Z" fill="#68b684" stroke="#1f2933" stroke-width="2.6"/>
                    <path d="M 152 68 C 172 52, 192 58, 186 74 C 174 78, 160 76, 152 68 Z" fill="#68b684" stroke="#1f2933" stroke-width="2.6"/>
                `;
            case 'face_square':
                return `
                    <!-- Square frame with smiling face centered at (150, 120) -->
                    <rect x="78" y="54" width="144" height="132" rx="6" fill="#fffdf8" stroke="#1f2933" stroke-width="8"/>
                    <rect x="86" y="62" width="128" height="116" fill="#fef6e4" stroke="#9ca3af" stroke-width="1.5"/>
                    <!-- Left & Right Eyes -->
                    <ellipse cx="122" cy="100" rx="11" ry="15" fill="#ffffff" stroke="#1f2933" stroke-width="2.8"/>
                    <circle cx="122" cy="103" r="5.5" fill="#1f2933"/>
                    <ellipse cx="178" cy="100" rx="11" ry="15" fill="#ffffff" stroke="#1f2933" stroke-width="2.8"/>
                    <circle cx="178" cy="103" r="5.5" fill="#1f2933"/>
                    <!-- Lashes -->
                    <line x1="115" y1="84" x2="111" y2="77" stroke="#1f2933" stroke-width="2.2"/>
                    <line x1="122" y1="82" x2="122" y2="74" stroke="#1f2933" stroke-width="2.2"/>
                    <line x1="185" y1="84" x2="189" y2="77" stroke="#1f2933" stroke-width="2.2"/>
                    <line x1="178" y1="82" x2="178" y2="74" stroke="#1f2933" stroke-width="2.2"/>
                    <!-- Nose & Smile -->
                    <circle cx="150" cy="122" r="3" fill="#d95d39"/>
                    <path d="M 122 138 Q 150 166 178 138 Q 150 148 122 138 Z" fill="#d95d39" stroke="#1f2933" stroke-width="2.6"/>
                `;
            case 'left_triangle':
                return `
                    <!-- Left-pointing Isosceles Triangle centered vertically at y=120 -->
                    <polygon points="64,120 226,56 226,184" fill="#cbd5e1" stroke="#1f2933" stroke-width="4" stroke-linejoin="round"/>
                `;
            default:
                return '';
        }
    }

    function getAxisLineCoords(axisId) {
        if (axisId === 'vertical')   return { x1: 150, y1: 16,  x2: 150, y2: 224 };
        if (axisId === 'horizontal') return { x1: 24,  y1: 120, x2: 276, y2: 120 };
        if (axisId === 'diag_r')     return { x1: 50,  y1: 220, x2: 250, y2: 20 };
        return                              { x1: 50,  y1: 20,  x2: 250, y2: 220 };
    }

    function getReflectionTransform(axisId) {
        // Mathematically exact reflection across the chosen axis passing through (150, 120)
        if (axisId === 'vertical')   return 'translate(300, 0) scale(-1, 1)';
        if (axisId === 'horizontal') return 'translate(0, 240) scale(1, -1)';
        if (axisId === 'diag_r')     return 'translate(150, 120) rotate(-45) scale(1, -1) rotate(45) translate(-150, -120)';
        return                              'translate(150, 120) rotate(45) scale(1, -1) rotate(-45) translate(-150, -120)';
    }

    function renderOrigamiSVG(shapeId, axisId, folded = false, isMatch = false) {
        const shapeMarkup = getOrigamiShapeMarkup(shapeId);
        const line = axisId ? getAxisLineCoords(axisId) : null;
        const reflect = axisId ? getReflectionTransform(axisId) : '';
        const lineColor = folded ? (isMatch ? '#2f7d4a' : '#d95d39') : '#0f766e';

        return `
        <svg viewBox="0 0 300 240" class="ga-origami-svg" role="img" aria-label="لوحة طي الأوريغامي">
            <!-- Base shape -->
            <g opacity="${folded ? '0.88' : '1'}">${shapeMarkup}</g>

            <!-- Folded mirror reflection overlay when Fold button is active -->
            ${folded && axisId ? `
                <g class="ga-fold-ghost" transform="${reflect}" opacity="${isMatch ? '0.45' : '0.52'}"
                   style="filter: ${isMatch ? 'drop-shadow(0 0 6px rgba(47,125,74,0.45))' : 'hue-rotate(155deg) saturate(1.4)'};">
                    ${shapeMarkup}
                </g>
            ` : ''}

            <!-- Symmetry axis line -->
            ${line ? `
                <line x1="${line.x1}" y1="${line.y1}" x2="${line.x2}" y2="${line.y2}"
                    stroke="${lineColor}" stroke-width="4.2" stroke-dasharray="9 6" stroke-linecap="round"/>
                <circle cx="${line.x1}" cy="${line.y1}" r="5.5" fill="${lineColor}"/>
                <circle cx="${line.x2}" cy="${line.y2}" r="5.5" fill="${lineColor}"/>
            ` : ''}
        </svg>`;
    }

    // ── 6. VIEW RENDERERS ─────────────────────────────────────────────────

    function countCompletedStations() {
        return ['blueprint', 'solids', 'origami', 'court', 'exam'].filter(k => progress.stationsDone[k]).length;
    }

    function renderTopBar() {
        const doneCount = countCompletedStations();
        return `
        <header class="ga-topbar">
            <div class="ga-topbar-left">
                <button type="button" class="ga-btn-back" data-ga-action="exit-app">🏠 الرئيسية</button>
                <div class="ga-brand">
                    <span class="ga-brand-title">🦋 مرسم الأوريغامي والمعمارية الصغيرة</span>
                    <span class="ga-brand-sub">إتقان سبر الهندسة للصف الثالث باللعب والاكتشاف</span>
                </div>
            </div>
            <div class="ga-topbar-stats">
                <span class="ga-stat-chip mastery">🏅 ${arNum(doneCount)} / ٥ محطات</span>
                <span class="ga-stat-chip">⭐ أفضل سبر: ${arNum(progress.bestExamScore)} / ٣٥</span>
            </div>
        </header>

        <nav class="ga-nav-rail" aria-label="محطات مرسم الهندسة">
            ${[
                { id: 'home',      icon: '🗺️', label: 'خريطة المرسم' },
                { id: 'blueprint', icon: '📍', label: '١. الخريطة الحية (س١)' },
                { id: 'solids',    icon: '🧊', label: '٢. مصنع المجسمات 3D' },
                { id: 'origami',   icon: '🦋', label: '٣. طيّ الأوريغامي (س٥)' },
                { id: 'court',     icon: '⚖️', label: '٤. محكمة الأخطاء (س٢-٤)' },
                { id: 'exam',      icon: '🏆', label: '٥. سبر البطلة (٣٥/٣٥)' }
            ].map(tab => `
                <button type="button"
                    class="ga-nav-pill ${ui.station === tab.id ? 'active' : ''} ${progress.stationsDone[tab.id] ? 'done-mark' : ''}"
                    data-ga-action="nav" data-ga-val="${tab.id}">
                    <span>${tab.icon}</span><span>${tab.label}</span>
                </button>
            `).join('')}
        </nav>`;
    }

    function renderHome() {
        const bpCount = Object.keys(progress.blueprintSolved).length;
        const solCount = Object.keys(progress.solidsExplored).length;
        const oriCount = Object.keys(progress.origamiSolved).length;
        const courtTotal = Object.keys(progress.courtShapesSolved).length + Object.keys(progress.courtMcqSolved).length + Object.keys(progress.courtTfSolved).length;

        return `
        <section class="ga-hero">
            <div>
                <h2 class="ga-hero-title">أهلاً بالمعمارية الصغيرة ميرنا! ✨</h2>
                <p class="ga-hero-desc">
                    الهندسة ليست حفظاً صعباً — بل هي <strong>فنّ اللمس والطيّ والبناء</strong>!
                    في هذا المرسم ستلمسين الخريطة، وتدوّرين المجسمات بيدكِ، وتطوين الفراشة والتفاحة والمثلث مثل الأوريغامي الياباني، ثم تخوضين سبر البطلة الكامل (٣٥/٣٥)!
                </p>
                <div class="ga-hero-actions">
                    <button type="button" class="ga-btn ga-btn-primary" data-ga-action="nav" data-ga-val="blueprint">▶ ابدئي الرحلة من المحطة ١</button>
                    <button type="button" class="ga-btn ga-btn-coral" data-ga-action="nav" data-ga-val="origami">🦋 جرّبي طيّ الأوريغامي</button>
                    <button type="button" class="ga-btn ga-btn-amber" data-ga-action="nav" data-ga-val="exam">🏆 سبر البطلة (٣٥/٣٥)</button>
                </div>
            </div>
            <div class="ga-hero-art" aria-hidden="true">
                ${renderOrigamiSVG('bee', 'vertical', false, true)}
            </div>
        </section>

        <div class="ga-stations-grid">
            <button type="button" class="ga-station-card" data-ga-action="nav" data-ga-val="blueprint">
                <div class="ga-sc-top">
                    <div class="ga-sc-icon">📍</div>
                    <span class="ga-sc-badge ${bpCount >= 6 ? 'done' : ''}">${arNum(bpCount)} / ٦ مهمات</span>
                </div>
                <h3 class="ga-sc-title">١. مفتّشة الخريطة الحية</h3>
                <p class="ga-sc-desc">المسي نقاط الشكل المجاور (و هـ ∥ س ل) لتكتشفي بنفسكِ سرّ الأقواس [ ] و [ ) و ( ) والزاوية والموازي.</p>
                <div class="ga-sc-meta"><span>تغطي السؤال الأول (٦ درجات)</span><span>ابدئي ←</span></div>
            </button>

            <button type="button" class="ga-station-card" data-ga-action="nav" data-ga-val="solids">
                <div class="ga-sc-top">
                    <div class="ga-sc-icon">🧊</div>
                    <span class="ga-sc-badge ${solCount >= 4 ? 'done' : ''}">${arNum(solCount)} / ٤ تجارب</span>
                </div>
                <h3 class="ga-sc-title">٢. مصنع المجسمات والزوايا 3D</h3>
                <p class="ga-sc-desc">دوّري المكعب وافتحي شبكته، عدّي أحرف متوازي المستطيلات الـ ١٢، اكتشفي رأس الهرم، واصنعي ٤ زوايا طبوقة!</p>
                <div class="ga-sc-meta"><span>المجسمات والتعامد باللمس</span><span>اكتشفي ←</span></div>
            </button>

            <button type="button" class="ga-station-card" data-ga-action="nav" data-ga-val="origami">
                <div class="ga-sc-top">
                    <div class="ga-sc-icon">🦋</div>
                    <span class="ga-sc-badge ${oriCount >= 5 ? 'done' : ''}">${arNum(oriCount)} / ٥ أشكال</span>
                </div>
                <h3 class="ga-sc-title">٣. مرسم طيّ الأوريغامي</h3>
                <p class="ga-sc-desc">ضعي خط التناظر واضغطي «اطوِ الورقة!» لتري بعينيكِ كيف ينطبق النصفان في الفراشة والتفاحة والوجه والمثلث!</p>
                <div class="ga-sc-meta"><span>تغطي السؤال الخامس (٥ درجات)</span><span>اطوي ←</span></div>
            </button>

            <button type="button" class="ga-station-card" data-ga-action="nav" data-ga-val="court">
                <div class="ga-sc-top">
                    <div class="ga-sc-icon">⚖️</div>
                    <span class="ga-sc-badge ${courtTotal >= 20 ? 'done' : ''}">${arNum(courtTotal)} / ٢٠ تحدياً</span>
                </div>
                <h3 class="ga-sc-title">٤. محكمة الهندسة ومصحّحة الأخطاء</h3>
                <p class="ga-sc-desc">سمّي الأشكال الثمانية، حلّي الاختيار الدقيق، والعبِي دور القاضية لتكشفي الخطأ وتصحّحيه بنفسكِ!</p>
                <div class="ga-sc-meta"><span>تغطي س٢ وس٣ وس٤ (٢٤ درجة)</span><span>احكمي ←</span></div>
            </button>
        </div>

        ${renderParentDetails()}`;
    }

    function renderBlueprintStation() {
        const mission = BLUEPRINT_MISSIONS[ui.bpMissionIdx] || BLUEPRINT_MISSIONS[0];
        const notation = formatSelectionNotation(mission.id, ui.bpSelected);
        const solvedCount = Object.keys(progress.blueprintSolved).length;
        const hlLine = ui.bpFeedback?.ok && ui.bpFeedback?.lineName ? ui.bpFeedback.lineName : null;

        return `
        <section class="ga-panel">
            <div class="ga-panel-head">
                <div>
                    <h2 class="ga-panel-title">📍 المحطة ١: مفتّشة الخريطة الحية (السؤال الأول)</h2>
                    <p class="ga-panel-sub">المسي النقاط مباشرة على الرسمة — تقبل الخريطة <strong>أي إجابة هندسية صحيحة</strong> تماماً كما تفهمها المعمارية الحقيقية!</p>
                </div>
                <button type="button" class="ga-btn ga-btn-audio" data-ga-action="speak" data-ga-val="${esc(mission.title + '. ' + mission.prompt)}">🔊 اسمعي المهمة</button>
            </div>

            <div class="ga-brackets-bar">
                <div class="ga-bracket-pill">
                    <div class="ga-bracket-sym">[ ع م ]</div>
                    <div class="ga-bracket-name">قطعة مستقيمة</div>
                    <div class="ga-bracket-hint">بابان مغلقان: بداية ونهاية</div>
                </div>
                <div class="ga-bracket-pill">
                    <div class="ga-bracket-sym">[ ع ق )</div>
                    <div class="ga-bracket-name">نصف مستقيم</div>
                    <div class="ga-bracket-hint">باب مغلق وباب مفتوح</div>
                </div>
                <div class="ga-bracket-pill">
                    <div class="ga-bracket-sym">( و هـ )</div>
                    <div class="ga-bracket-name">مستقيم</div>
                    <div class="ga-bracket-hint">بابان مفتوحان بلا نهاية</div>
                </div>
            </div>

            <div class="ga-blueprint-layout">
                <div class="ga-board-frame">
                    ${renderBlueprintSVG(true, ui.bpSelected, hlLine)}
                </div>

                <div class="ga-mission-box">
                    <div class="ga-mission-progress" aria-label="تقدم المهمات">
                        ${BLUEPRINT_MISSIONS.map((m, idx) => `
                            <span class="ga-step-dot ${progress.blueprintSolved[m.id] ? 'done' : (idx === ui.bpMissionIdx ? 'active' : '')}"></span>
                        `).join('')}
                    </div>

                    <p class="ga-mission-prompt">${mission.title}</p>
                    <p class="ga-panel-sub">${mission.prompt}</p>

                    <div class="ga-selection-tray">
                        ${ui.bpSelected.length
                            ? ui.bpSelected.map(id => `<span class="ga-sel-chip">${id}</span>`).join('')
                            : '<span style="color:#6b7280;font-weight:700;">المسي النقاط على الخريطة...</span>'}
                        <span class="ga-sel-notation">${notation}</span>
                    </div>

                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        <button type="button" class="ga-btn ga-btn-primary" data-ga-action="bp-check" ${ui.bpSelected.length < mission.needCount ? 'disabled' : ''}>✅ تحقّقي من إجابتي</button>
                        <button type="button" class="ga-btn ga-btn-ghost" data-ga-action="bp-clear">🔄 مسح النقاط</button>
                        <button type="button" class="ga-btn ga-btn-ghost" data-ga-action="bp-hint">💡 تلميح</button>
                    </div>

                    ${ui.bpShowHint ? `<div class="ga-feedback info">💡 ${mission.hint} (مثال: <strong>${mission.example}</strong>)</div>` : ''}
                    ${ui.bpFeedback ? `<div class="ga-feedback ${ui.bpFeedback.ok ? 'ok' : 'warn'}">${ui.bpFeedback.ok ? '🌟 ' : '💪 '}${ui.bpFeedback.text}</div>` : ''}

                    <div style="display:flex;justify-content:space-between;gap:8px;margin-top:4px;flex-wrap:wrap;">
                        <button type="button" class="ga-btn ga-btn-ghost" data-ga-action="bp-step" data-ga-val="-1" ${ui.bpMissionIdx === 0 ? 'disabled' : ''}>السابقة</button>
                        ${ui.bpMissionIdx < BLUEPRINT_MISSIONS.length - 1
                            ? `<button type="button" class="ga-btn ga-btn-coral" data-ga-action="bp-step" data-ga-val="1">المهمة التالية ←</button>`
                            : `<button type="button" class="ga-btn ga-btn-amber" data-ga-action="nav" data-ga-val="solids">المحطة التالية: المجسمات 3D ←</button>`}
                    </div>
                    <div style="font-size:0.84rem;color:#4b5563;font-weight:700;">أنجزتِ ${arNum(solvedCount)} من ٦ مهمات في الخريطة الحية.</div>
                </div>
            </div>
        </section>`;
    }

    function renderSolidsStation() {
        const modes = [
            { id: 'cube',    label: '🧊 المكعب (٦ سطوح مربعة)' },
            { id: 'cuboid',  label: '📦 متوازي المستطيلات (١٢ حرفاً)' },
            { id: 'pyramid', label: '🔺 الهرم (قاعدة ورأس واحد)' },
            { id: 'lines',   label: '➕ التعامد والتوازي (٤ زوايا طبوقة)' }
        ];

        let rightPanel = '';
        if (ui.solidMode === 'cube') {
            rightPanel = `
                <div class="ga-fact-card">
                    <h4>🧊 اكتشفي أسرار المكعب بيدكِ!</h4>
                    <ul class="ga-fact-list">
                        <li>للمكعب <strong>٦ سطوح (أوجه)</strong> — اضغطي لتلوينها وعدّها واحداً تلو الآخر!</li>
                        <li><strong>جميع سطوح المكعب مربعات متطابقة</strong> تماماً.</li>
                        <li>اضغطي «افتحي الصندوق» لتشاهدي الـ ٦ مربعات مسطّحة على الورقة!</li>
                    </ul>
                    <div class="ga-counter-chips">
                        <span class="ga-edge-badge" style="background:#e6f4f1;color:#0f766e;">السطوح الملوّنة: ${arNum(ui.cubePaintedFaces)} / ٦</span>
                    </div>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button type="button" class="ga-btn ga-btn-primary" data-ga-action="cube-paint">🎨 لوّني وجهاً جديداً (${arNum(Math.min(6, ui.cubePaintedFaces + 1))}/٦)</button>
                    <button type="button" class="ga-btn ga-btn-coral" data-ga-action="cube-unfold">${ui.cubeUnfolded ? '🧊 اطوِ المكعب 3D' : '📄 افتحي الصندوق (شبكة ٦ مربعات)'}</button>
                    <button type="button" class="ga-btn ga-btn-audio" data-ga-action="speak" data-ga-val="للمكعب ستة سطوح، وجميع سطوح المكعب مربعات متطابقة.">🔊 اسمعي</button>
                </div>`;
        } else if (ui.solidMode === 'cuboid') {
            const counts = [0, 4, 8, 12];
            const labels = ['ابدئي العدّ', '٤ أحرف علوية (ذهبي)', '٨ أحرف (+ ٤ سفلية أزرق)', '١٢ حرفاً كاملاً (+ ٤ عمودية مرجاني)!'];
            rightPanel = `
                <div class="ga-fact-card">
                    <h4>📦 كيف نعدّ أحرف متوازي المستطيلات الـ ١٢ بسهولة؟</h4>
                    <ul class="ga-fact-list">
                        <li>الحرف هو الخط الذي يلتقي عنده وجهان.</li>
                        <li><strong>٤</strong> في السقف + <strong>٤</strong> في الأرض + <strong>٤</strong> أعمدة واقفة = <strong>١٢ حرفاً</strong>!</li>
                    </ul>
                    <div class="ga-counter-chips">
                        <span class="ga-edge-badge" style="background:#fef6e4;color:#8a560e;">المُضاء الآن: ${arNum(counts[ui.cuboidEdgeGroup])} / ١٢ حرفاً</span>
                    </div>
                </div>
                <div class="ga-feedback info">✨ ${labels[ui.cuboidEdgeGroup]}</div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button type="button" class="ga-btn ga-btn-primary" data-ga-action="cuboid-edges">✨ أضيئي المجموعة التالية (${arNum(counts[(ui.cuboidEdgeGroup + 1) % 4])} حرفاً)</button>
                    <button type="button" class="ga-btn ga-btn-audio" data-ga-action="speak" data-ga-val="لمتوازي المستطيلات اثنا عشر حرفاً: أربعة في الأعلى، وأربعة في الأسفل، وأربعة أعمدة جانبية.">🔊 اسمعي</button>
                </div>`;
        } else if (ui.solidMode === 'pyramid') {
            rightPanel = `
                <div class="ga-fact-card">
                    <h4>🔺 لماذا نعرف الهرم فوراً؟</h4>
                    <ul class="ga-fact-list">
                        <li>الهرم <strong>مجسم</strong> له <strong>قاعدة واحدة</strong> في الأسفل.</li>
                        <li>وترتفع جوانبه المثلثة لتلتقي في <strong>رأس واحد</strong> مدبّب في الأعلى!</li>
                    </ul>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button type="button" class="ga-btn ga-btn-primary" data-ga-action="pyramid-hl" data-ga-val="base">🟩 أضيئي القاعدة</button>
                    <button type="button" class="ga-btn ga-btn-coral" data-ga-action="pyramid-hl" data-ga-val="apex">✨ أضيئي الرأس الواحد</button>
                    <button type="button" class="ga-btn ga-btn-amber" data-ga-action="pyramid-hl" data-ga-val="both">🌟 القاعدة والرأس معاً</button>
                </div>`;
        } else {
            const isPerp = Math.abs(ui.linesAngle - 90) <= 4;
            const isPar = ui.linesAngle === 0;
            rightPanel = `
                <div class="ga-fact-card">
                    <h4>➕ ما الفرق بين المتوازيين والمتقاطعين والمتعامدين؟</h4>
                    <ul class="ga-fact-list">
                        <li><strong>متوازيان:</strong> لا يلتقيان أبداً (الدرجة ٠°).</li>
                        <li><strong>متقاطعان:</strong> يلتقيان في نقطة واحدة بأي زاوية.</li>
                        <li><strong>متعامدان:</strong> حالة خاصة رائعة! يشكّلان <strong>أربع زوايا طبوقة (٩٠°)</strong>!</li>
                    </ul>
                </div>
                <label style="font-weight:800;font-size:0.95rem;" for="ga-lines-slider">حرّكي الزاوية بيدكِ: <strong>${isPar ? 'توازي (لا التقاء)' : arNum(isPerp ? 90 : ui.linesAngle) + '°'}</strong></label>
                <input id="ga-lines-slider" class="ga-angle-slider" type="range" min="0" max="150" step="5" value="${ui.linesAngle}" data-ga-input="lines-angle"/>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button type="button" class="ga-btn ga-btn-ghost" data-ga-action="lines-preset" data-ga-val="0">∥ متوازيان</button>
                    <button type="button" class="ga-btn ga-btn-ghost" data-ga-action="lines-preset" data-ga-val="45">✕ متقاطعان</button>
                    <button type="button" class="ga-btn ga-btn-primary" data-ga-action="lines-preset" data-ga-val="90">➕ متعامدان (٩٠°)</button>
                </div>`;
        }

        return `
        <section class="ga-panel">
            <div class="ga-panel-head">
                <div>
                    <h2 class="ga-panel-title">🧊 المحطة ٢: مصنع المجسمات الطائرة 3D والزوايا</h2>
                    <p class="ga-panel-sub">اسحبي المجسم بإصبعكِ أو بالماوس لتدويرِه في الفضاء، وافهمي الأرقام بعينيكِ دون حفظ جامد!</p>
                </div>
            </div>

            <div class="ga-subtabs">
                ${modes.map(m => `
                    <button type="button" class="ga-subtab ${ui.solidMode === m.id ? 'active' : ''}" data-ga-action="solid-mode" data-ga-val="${m.id}">
                        ${m.label} ${progress.solidsExplored[m.id] ? '✓' : ''}
                    </button>
                `).join('')}
            </div>

            <div class="ga-3d-layout">
                <div class="ga-3d-stage" id="ga-3d-stage">
                    ${render3DSolidSVG()}
                    ${ui.solidMode !== 'lines' && !(ui.solidMode === 'cube' && ui.cubeUnfolded) ? `
                        <div class="ga-3d-drag-hint">✋ اسحبي هنا لتدوير المجسم بحرية — أو استخدمي أزرار التدوير:
                            <button type="button" class="ga-btn ga-btn-ghost" style="min-height:36px;padding:4px 10px;font-size:0.84rem;" data-ga-action="solid-rot" data-ga-val="left">⟲ يمين</button>
                            <button type="button" class="ga-btn ga-btn-ghost" style="min-height:36px;padding:4px 10px;font-size:0.84rem;" data-ga-action="solid-rot" data-ga-val="right">⟳ يسار</button>
                        </div>
                    ` : ''}
                </div>
                <div class="ga-3d-controls">
                    ${rightPanel}
                    <div style="margin-top:6px;">
                        <button type="button" class="ga-btn ga-btn-amber" data-ga-action="nav" data-ga-val="origami">المحطة التالية: طيّ الأوريغامي 🦋 ←</button>
                    </div>
                </div>
            </div>
        </section>`;
    }

    function renderOrigamiStation() {
        const shape = ORIGAMI_SHAPES[ui.origamiIdx] || ORIGAMI_SHAPES[0];
        const solvedCount = Object.keys(progress.origamiSolved).length;
        const isMatch = Boolean(ui.origamiResult && ui.origamiResult.ok);

        return `
        <section class="ga-panel">
            <div class="ga-panel-head">
                <div>
                    <h2 class="ga-panel-title">🦋 المحطة ٣: مرسم طيّ الأوريغامي والتناظر (السؤال الخامس)</h2>
                    <p class="ga-panel-sub">خط التناظر يقسم الشكل إلى <strong>قسمين طبوقين تماماً</strong> عند الطيّ! اختاري اتجاه الخط ثم اضغطي <strong>«اطوِ الورقة!»</strong> لتختبري بنفسكِ.</p>
                </div>
                <button type="button" class="ga-btn ga-btn-audio" data-ga-action="speak" data-ga-val="اختاري خط التناظر الصحيح لـ ${shape.name} ثم اضغطي اطوِ الورقة لتري هل ينطبق القسمان.">🔊 اسمعي</button>
            </div>

            <div class="ga-shape-thumbs">
                ${ORIGAMI_SHAPES.map((s, idx) => `
                    <button type="button" class="ga-thumb-btn ${idx === ui.origamiIdx ? 'active' : ''} ${progress.origamiSolved[s.id] ? 'solved' : ''}"
                        data-ga-action="origami-pick" data-ga-val="${idx}">
                        <span>${s.emoji}</span><span>${s.name}</span>${progress.origamiSolved[s.id] ? '<span>✓</span>' : ''}
                    </button>
                `).join('')}
            </div>

            <div class="ga-origami-layout">
                <div class="ga-origami-paper">
                    ${renderOrigamiSVG(shape.id, ui.origamiAxis, ui.origamiFolded, isMatch)}
                </div>

                <div class="ga-mission-box">
                    <p class="ga-mission-prompt">${shape.emoji} أين خط التناظر لـ «${shape.name}»؟</p>
                    <div class="ga-axis-grid">
                        ${AXIS_CHOICES.map(ax => `
                            <button type="button" class="ga-axis-btn ${ui.origamiAxis === ax.id ? 'selected' : ''}"
                                data-ga-action="origami-axis" data-ga-val="${ax.id}">
                                <span class="ga-axis-glyph">${ax.glyph}</span>
                                <span>${ax.label}</span>
                            </button>
                        `).join('')}
                    </div>

                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        <button type="button" class="ga-btn ga-btn-coral" data-ga-action="origami-fold">✨ اطوِ الورقة واختبري التطابق!</button>
                        ${ui.origamiFolded ? `<button type="button" class="ga-btn ga-btn-ghost" data-ga-action="origami-unfold">📄 افتحي الورقة</button>` : ''}
                    </div>

                    ${ui.origamiResult ? `
                        <div class="ga-feedback ${ui.origamiResult.ok ? 'ok' : 'warn'}">
                            ${ui.origamiResult.ok ? '🎉 ' : '🔍 '}${ui.origamiResult.feedback}
                        </div>
                    ` : `<div class="ga-feedback info">💡 اختاري أحد الخطوط الأربعة ثم اضغطي زر الطيّ السحري!</div>`}

                    <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                        <button type="button" class="ga-btn ga-btn-ghost" data-ga-action="origami-step" data-ga-val="-1" ${ui.origamiIdx === 0 ? 'disabled' : ''}>الشكل السابق</button>
                        ${ui.origamiIdx < ORIGAMI_SHAPES.length - 1
                            ? `<button type="button" class="ga-btn ga-btn-primary" data-ga-action="origami-step" data-ga-val="1">الشكل التالي ←</button>`
                            : `<button type="button" class="ga-btn ga-btn-amber" data-ga-action="nav" data-ga-val="court">المحطة التالية: محكمة الأخطاء ⚖️ ←</button>`}
                    </div>
                    <div style="font-size:0.84rem;color:#4b5563;font-weight:700;">أتقنتِ طيّ ${arNum(solvedCount)} من ٥ أشكال!</div>
                </div>
            </div>
        </section>`;
    }

    function renderCourtStation() {
        const subtabs = [
            { id: 'shapes', label: `🖼️ سمّي الأشكال الثمانية (س٣) • ${arNum(Object.keys(progress.courtShapesSolved).length)}/٨` },
            { id: 'mcq',    label: `🎯 اختر الإجابة الصحيحة (س٢) • ${arNum(Object.keys(progress.courtMcqSolved).length)}/٥` },
            { id: 'tf',     label: `🩺 صح ✓ أم خطأ ✗ وصحّح الخطأ (س٤) • ${arNum(Object.keys(progress.courtTfSolved).length)}/٧` }
        ];

        let body = '';
        if (ui.courtTab === 'shapes') {
            const item = SHAPE_ID_ITEMS[ui.courtShapeIdx] || SHAPE_ID_ITEMS[0];
            // Build 4 deterministic well-chosen options including the right answer
            const allLabels = SHAPE_ID_ITEMS.map(s => s.label);
            const distractors = allLabels.filter(l => l !== item.label);
            const start = (ui.courtShapeIdx * 3) % distractors.length;
            const opts = [item.label, distractors[start], distractors[(start + 1) % distractors.length], distractors[(start + 2) % distractors.length]];
            opts.sort((a, b) => a.localeCompare(b, 'ar'));

            body = `
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
                    <strong>الشكل ${arNum(ui.courtShapeIdx + 1)} من ٨</strong>
                    <button type="button" class="ga-btn ga-btn-audio" data-ga-action="speak" data-ga-val="ما اسم هذا الشكل الهندسي؟">🔊 اسمعي</button>
                </div>
                <div class="ga-shape-showcase">${renderQ3ShapeSVG(item.id, 130)}</div>
                <div class="ga-choices-grid">
                    ${opts.map(lbl => {
                        const cls = ui.courtShapeFeedback
                            ? (lbl === item.label ? 'correct' : (ui.courtShapeFeedback.chosen === lbl ? 'wrong' : ''))
                            : '';
                        return `<button type="button" class="ga-choice-btn ${cls}" data-ga-action="court-shape-ans" data-ga-val="${esc(lbl)}">${lbl}</button>`;
                    }).join('')}
                </div>
                ${ui.courtShapeFeedback ? `
                    <div class="ga-feedback ${ui.courtShapeFeedback.ok ? 'ok' : 'warn'}" style="margin-top:12px;">
                        ${ui.courtShapeFeedback.ok ? '🌟 أحسنتِ! ' : '💡 '} ${item.label}: ${item.hint}
                    </div>
                ` : ''}
                <div style="display:flex;justify-content:space-between;gap:8px;margin-top:14px;flex-wrap:wrap;">
                    <button type="button" class="ga-btn ga-btn-ghost" data-ga-action="court-shape-step" data-ga-val="-1" ${ui.courtShapeIdx === 0 ? 'disabled' : ''}>السابق</button>
                    ${ui.courtShapeIdx < SHAPE_ID_ITEMS.length - 1
                        ? `<button type="button" class="ga-btn ga-btn-primary" data-ga-action="court-shape-step" data-ga-val="1">الشكل التالي ←</button>`
                        : `<button type="button" class="ga-btn ga-btn-coral" data-ga-action="court-tab" data-ga-val="mcq">انتقلي لأسئلة الاختيار (س٢) ←</button>`}
                </div>`;
        } else if (ui.courtTab === 'mcq') {
            const q = MCQ_QUESTIONS[ui.courtMcqIdx] || MCQ_QUESTIONS[0];
            body = `
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
                    <strong>السؤال ${arNum(ui.courtMcqIdx + 1)} من ٥</strong>
                    <button type="button" class="ga-btn ga-btn-audio" data-ga-action="speak" data-ga-val="${esc(q.q)}">🔊 اسمعي السؤال</button>
                </div>
                <div class="ga-tf-statement">${q.q}</div>
                <div class="ga-choices-grid">
                    ${q.options.map(opt => {
                        const cls = ui.courtMcqFeedback
                            ? (opt === q.correct ? 'correct' : (ui.courtMcqFeedback.chosen === opt ? 'wrong' : ''))
                            : '';
                        return `<button type="button" class="ga-choice-btn ${cls}" data-ga-action="court-mcq-ans" data-ga-val="${esc(opt)}">${opt}</button>`;
                    }).join('')}
                </div>
                ${ui.courtMcqFeedback ? `
                    <div class="ga-feedback ${ui.courtMcqFeedback.ok ? 'ok' : 'warn'}" style="margin-top:12px;">
                        ${ui.courtMcqFeedback.ok ? '🎉 ممتازة! ' : '💡 تذكّري: '} ${q.why}
                    </div>
                ` : ''}
                <div style="display:flex;justify-content:space-between;gap:8px;margin-top:14px;flex-wrap:wrap;">
                    <button type="button" class="ga-btn ga-btn-ghost" data-ga-action="court-mcq-step" data-ga-val="-1" ${ui.courtMcqIdx === 0 ? 'disabled' : ''}>السابق</button>
                    ${ui.courtMcqIdx < MCQ_QUESTIONS.length - 1
                        ? `<button type="button" class="ga-btn ga-btn-primary" data-ga-action="court-mcq-step" data-ga-val="1">السؤال التالي ←</button>`
                        : `<button type="button" class="ga-btn ga-btn-coral" data-ga-action="court-tab" data-ga-val="tf">انتقلي لعيادة تصحيح الخطأ (س٤) ←</button>`}
                </div>`;
        } else {
            const st = TF_STATEMENTS[ui.courtTfIdx] || TF_STATEMENTS[0];
            const showFixStep = !st.isTrue && ui.courtTfMark === 'false';
            const fixedSuccess = ui.courtTfFeedback && ui.courtTfFeedback.ok;
            const statementHtml = (!st.isTrue && showFixStep)
                ? `${st.before}<span class="${fixedSuccess ? 'ga-fixed-highlight' : 'ga-wrong-highlight'}">${fixedSuccess ? st.correctFix : st.wrongPart}</span>${st.after}`
                : st.text;

            body = `
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
                    <strong>العبارة ${arNum(ui.courtTfIdx + 1)} من ٧</strong>
                    <button type="button" class="ga-btn ga-btn-audio" data-ga-action="speak" data-ga-val="${esc(st.text)}">🔊 اسمعي العبارة</button>
                </div>
                <div class="ga-tf-statement">${statementHtml}</div>
                <div class="ga-tf-btns">
                    <button type="button" class="ga-tf-btn true-btn ${ui.courtTfMark === 'true' ? 'selected' : ''}" data-ga-action="court-tf-mark" data-ga-val="true">✅ عبارة صحيحة (✓)</button>
                    <button type="button" class="ga-tf-btn false-btn ${ui.courtTfMark === 'false' ? 'selected' : ''}" data-ga-action="court-tf-mark" data-ga-val="false">❌ فيها خطأ — سأصحّحه! (✗)</button>
                </div>

                ${showFixStep ? `
                    <div style="margin:12px 0;">
                        <p style="font-weight:900;margin:0 0 8px;color:#9b3316;">🩺 ممتاز! كشفتِ أن فيها خطأ! الآن استبدلي الجزء المظلّل «${st.wrongPart}» بالتصحيح الصحيح:</p>
                        <div class="ga-choices-grid">
                            ${st.fixOptions.map(opt => {
                                const cls = ui.courtTfFix
                                    ? (opt === st.correctFix ? 'correct' : (ui.courtTfFix === opt ? 'wrong' : ''))
                                    : '';
                                return `<button type="button" class="ga-choice-btn ${cls}" data-ga-action="court-tf-fix" data-ga-val="${esc(opt)}">${opt}</button>`;
                            }).join('')}
                        </div>
                    </div>
                ` : ''}

                ${ui.courtTfFeedback ? `
                    <div class="ga-feedback ${ui.courtTfFeedback.ok ? 'ok' : 'warn'}" style="margin-top:12px;">
                        ${ui.courtTfFeedback.ok ? '🌟 ' : '💡 '} ${ui.courtTfFeedback.text}
                    </div>
                ` : ''}

                <div style="display:flex;justify-content:space-between;gap:8px;margin-top:14px;flex-wrap:wrap;">
                    <button type="button" class="ga-btn ga-btn-ghost" data-ga-action="court-tf-step" data-ga-val="-1" ${ui.courtTfIdx === 0 ? 'disabled' : ''}>السابقة</button>
                    ${ui.courtTfIdx < TF_STATEMENTS.length - 1
                        ? `<button type="button" class="ga-btn ga-btn-primary" data-ga-action="court-tf-step" data-ga-val="1">العبارة التالية ←</button>`
                        : `<button type="button" class="ga-btn ga-btn-amber" data-ga-action="nav" data-ga-val="exam">🏆 جاهزة لسبر البطلة (٣٥/٣٥)! ←</button>`}
                </div>`;
        }

        return `
        <section class="ga-panel">
            <div class="ga-panel-head">
                <div>
                    <h2 class="ga-panel-title">⚖️ المحطة ٤: محكمة الهندسة ومصحّحة الأخطاء</h2>
                    <p class="ga-panel-sub">تدرّبي على تسمية الأشكال الثمانية والاختيار الدقيق وتصحيح الأخطاء تماماً كما في ورقة المدرسة!</p>
                </div>
            </div>
            <div class="ga-subtabs">
                ${subtabs.map(t => `
                    <button type="button" class="ga-subtab ${ui.courtTab === t.id ? 'active' : ''}" data-ga-action="court-tab" data-ga-val="${t.id}">${t.label}</button>
                `).join('')}
            </div>
            ${body}
        </section>`;
    }

    function renderExamStation() {
        const res = ui.examResult;
        if (res) {
            const trophy = res.score >= 32 ? '🏆' : res.score >= 25 ? '🌟' : '💪';
            const praise = res.score === 35
                ? 'علامة كاملة ٣٥ من ٣٥!! أنتِ معمارية عبقرية يا ميرنا!'
                : res.score >= 30
                ? 'نتيجة مذهلة وممتازة جداً يا ميرنا! بقي القليل للعلامة الكاملة!'
                : 'بداية رائعة يا بطلة! انظري للمراجعة الذكية بالأسفل لتقوّي النقاط التي أخطأتِ فيها.';

            return `
            <section class="ga-panel">
                <div class="ga-result-hero">
                    <div style="font-size:3rem;">${trophy}</div>
                    <div class="ga-result-score">${arNum(res.score)} / ٣٥</div>
                    <div style="font-size:1.12rem;font-weight:800;">${praise}</div>
                    <div style="margin-top:12px;display:flex;justify-content:center;gap:8px;flex-wrap:wrap;font-size:0.88rem;">
                        <span class="ga-grade-pill">س١: ${arNum(res.sectionScores.q1)}/٦</span>
                        <span class="ga-grade-pill">س٢: ${arNum(res.sectionScores.q2)}/٥</span>
                        <span class="ga-grade-pill">س٣: ${arNum(res.sectionScores.q3)}/٨</span>
                        <span class="ga-grade-pill">س٤: ${arNum(res.sectionScores.q4)}/١١</span>
                        <span class="ga-grade-pill">س٥: ${arNum(res.sectionScores.q5)}/٥</span>
                    </div>
                </div>

                ${res.mistakes.length > 0 ? `
                    <h3 style="margin:0 0 8px;color:#9b3316;">🔎 المراجعة الذكية للأخطاء (${arNum(res.mistakes.length)}):</h3>
                    <div class="ga-review-list">
                        ${res.mistakes.map(m => `
                            <div class="ga-review-card is-wrong">
                                <div>
                                    <div style="font-weight:900;font-size:0.95rem;">${m.section} — ${m.prompt}</div>
                                    <div style="font-size:0.86rem;color:#4b5563;">إجابتكِ: <strong>${esc(m.yours)}</strong> • الصحيح: <strong style="color:#1c5b32;">${esc(m.expected)}</strong></div>
                                </div>
                                <button type="button" class="ga-btn ga-btn-primary" style="min-height:40px;padding:8px 14px;font-size:0.86rem;"
                                    data-ga-action="nav" data-ga-val="${m.station}">تدرّبي عليها الآن ←</button>
                            </div>
                        `).join('')}
                    </div>
                ` : `
                    <div class="ga-feedback ok">🎉 بدون أي خطأ! لقد أتقنتِ كل سؤال في الورقتين بجدارة!</div>
                `}

                <div class="ga-certificate">
                    <div style="font-size:2.4rem;">🎖️📐🦋</div>
                    <h3>شهادة المعمارية الصغيرة</h3>
                    <p style="font-weight:800;margin:6px 0;">تُمنح هذه الشهادة للبطلة <strong>ميرنا</strong> لإنجاز سبر الهندسة بدرجة <strong>${arNum(res.score)} / ٣٥</strong> (${arNum(res.percent)}٪)</p>
                    <p style="font-size:0.88rem;color:#4b5563;">مرسم الأوريغامي والمعمارية الصغيرة — الصف الثالث</p>
                </div>

                <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;justify-content:center;">
                    <button type="button" class="ga-btn ga-btn-primary" data-ga-action="exam-reset">🔄 إعادة السبر لمحاولة أعلى</button>
                    <button type="button" class="ga-btn ga-btn-amber" data-ga-action="exam-print">🖨️ طباعة الشهادة</button>
                    <button type="button" class="ga-btn ga-btn-ghost" data-ga-action="nav" data-ga-val="home">🗺️ العودة للخريطة</button>
                </div>
            </section>
            ${renderParentDetails()}`;
        }

        const shapeNames = SHAPE_ID_ITEMS.map(s => s.label);

        return `
        <section class="ga-panel">
            <div class="ga-exam-header">
                <div>
                    <h2 class="ga-panel-title">🏆 المحطة ٥: سبر البطلة الكامل (مطابق للورقتين)</h2>
                    <p class="ga-panel-sub">حلّي الأسئلة الخمسة بهدوء وبدون مؤقّت، ثم اضغطي <strong>«تصحيح السبر»</strong> لترين نتيجتكِ من ٣٥!</p>
                </div>
                <span class="ga-grade-pill">الدرجة الكاملة: ٣٥ / ٣٥</span>
            </div>

            <!-- Q1 (6 pts) -->
            <div class="ga-exam-section">
                <div class="ga-exam-sec-head">
                    <h3 class="ga-exam-sec-title">س١: انظري إلى الشكل المجاور، واستخرجي منه ما يلي:</h3>
                    <span class="ga-grade-pill">٦ درجات</span>
                </div>
                <div style="max-width:440px;margin:0 auto 12px;">${renderBlueprintSVG(false, [], null)}</div>
                <div class="ga-exam-q1-grid">
                    ${EXAM_Q1_ITEMS.map(item => `
                        <div class="ga-exam-item">
                            <p class="ga-exam-item-q">${item.label}</p>
                            <select class="ga-select" data-ga-exam="q1" data-ga-qid="${item.id}" aria-label="${item.label}">
                                <option value="">— اختاري الإجابة —</option>
                                ${item.options.map(o => `<option value="${esc(o.val)}" ${ui.examAnswers.q1[item.id] === o.val ? 'selected' : ''}>${o.text}</option>`).join('')}
                            </select>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- Q2 (5 pts) -->
            <div class="ga-exam-section">
                <div class="ga-exam-sec-head">
                    <h3 class="ga-exam-sec-title">س٢: اختاري الإجابة الصحيحة:</h3>
                    <span class="ga-grade-pill">٥ درجات</span>
                </div>
                <div class="ga-exam-q-list">
                    ${MCQ_QUESTIONS.map(q => `
                        <div class="ga-exam-item">
                            <p class="ga-exam-item-q">${q.q}</p>
                            <div class="ga-choices-grid">
                                ${q.options.map(opt => `
                                    <button type="button" class="ga-choice-btn ${ui.examAnswers.q2[q.id] === opt ? 'selected' : ''}"
                                        data-ga-action="exam-q2" data-ga-qid="${q.id}" data-ga-val="${esc(opt)}">${opt}</button>
                                `).join('')}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- Q3 (8 pts) -->
            <div class="ga-exam-section">
                <div class="ga-exam-sec-head">
                    <h3 class="ga-exam-sec-title">س٣: اكتبي (اختاري) اسم كل شكل من الأشكال التالية:</h3>
                    <span class="ga-grade-pill">٨ درجات</span>
                </div>
                <div class="ga-exam-shapes-grid">
                    ${SHAPE_ID_ITEMS.map((sh, idx) => `
                        <div class="ga-exam-shape-card">
                            ${renderQ3ShapeSVG(sh.id, 88)}
                            <select class="ga-select" data-ga-exam="q3" data-ga-qid="${sh.id}" aria-label="اسم الشكل ${arNum(idx + 1)}">
                                <option value="">— ما اسم هذا الشكل؟ —</option>
                                ${shapeNames.map(n => `<option value="${esc(n)}" ${ui.examAnswers.q3[sh.id] === n ? 'selected' : ''}>${n}</option>`).join('')}
                            </select>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- Q4 (11 pts) -->
            <div class="ga-exam-section">
                <div class="ga-exam-sec-head">
                    <h3 class="ga-exam-sec-title">س٤: ضعي إشارة ✓ أو ✗ وصحّحي الخطأ:</h3>
                    <span class="ga-grade-pill">١١ درجة</span>
                </div>
                <div class="ga-exam-q-list">
                    ${TF_STATEMENTS.map(st => {
                        const ans = ui.examAnswers.q4[st.id] || {};
                        return `
                        <div class="ga-exam-item">
                            <p class="ga-exam-item-q">${st.text}</p>
                            <div class="ga-tf-btns" style="margin-bottom:${!st.isTrue && ans.mark === 'false' ? '10px' : '0'};">
                                <button type="button" class="ga-tf-btn true-btn ${ans.mark === 'true' ? 'selected' : ''}"
                                    data-ga-action="exam-q4-mark" data-ga-qid="${st.id}" data-ga-val="true">✓ صحيح</button>
                                <button type="button" class="ga-tf-btn false-btn ${ans.mark === 'false' ? 'selected' : ''}"
                                    data-ga-action="exam-q4-mark" data-ga-qid="${st.id}" data-ga-val="false">✗ خطأ</button>
                            </div>
                            ${!st.isTrue && ans.mark === 'false' ? `
                                <div style="margin-top:8px;">
                                    <label style="display:block;font-size:0.88rem;font-weight:800;margin-bottom:6px;color:#9b3316;">
                                        تصحيح «${st.wrongPart}»:
                                    </label>
                                    <select class="ga-select" data-ga-exam="q4fix" data-ga-qid="${st.id}" aria-label="تصحيح العبارة ${st.id}">
                                        <option value="">— اختاري التصحيح الصحيح —</option>
                                        ${st.fixOptions.map(opt => `<option value="${esc(opt)}" ${ans.fix === opt ? 'selected' : ''}>${opt}</option>`).join('')}
                                    </select>
                                </div>
                            ` : ''}
                        </div>`;
                    }).join('')}
                </div>
            </div>

            <!-- Q5 (5 pts) -->
            <div class="ga-exam-section">
                <div class="ga-exam-sec-head">
                    <h3 class="ga-exam-sec-title">س٥: ارسمي (اختاري) خطّ التناظر للأشكال التالية:</h3>
                    <span class="ga-grade-pill">٥ درجات</span>
                </div>
                <div class="ga-exam-shapes-grid">
                    ${ORIGAMI_SHAPES.map(sh => {
                        const chosen = ui.examAnswers.q5[sh.id] || '';
                        return `
                        <div class="ga-exam-shape-card">
                            <div style="width:165px;">${renderOrigamiSVG(sh.id, chosen || null, false, false)}</div>
                            <strong style="font-size:0.9rem;">${sh.name}</strong>
                            <select class="ga-select" data-ga-exam="q5" data-ga-qid="${sh.id}" aria-label="خط التناظر لـ ${sh.name}">
                                <option value="">— اختاري خط التناظر —</option>
                                ${AXIS_CHOICES.map(ax => `<option value="${ax.id}" ${chosen === ax.id ? 'selected' : ''}>${ax.glyph} ${ax.label}</option>`).join('')}
                            </select>
                        </div>`;
                    }).join('')}
                </div>
            </div>

            <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-top:20px;">
                <button type="button" class="ga-btn ga-btn-primary" style="font-size:1.08rem;padding:14px 30px;" data-ga-action="exam-submit">🌟 تصحيح السبر وحساب الدرجة (٣٥/٣٥)</button>
            </div>
        </section>`;
    }

    function renderParentDetails() {
        const skillStatus = id => {
            if (id === 'blueprint') return Object.keys(progress.blueprintSolved).length >= 6 ? 'أتقنت التدريب ✓' : `${arNum(Object.keys(progress.blueprintSolved).length)} من ٦`;
            if (id === 'solids')    return Object.keys(progress.solidsExplored).length >= 4 ? 'أكملت التجارب ✓' : `${arNum(Object.keys(progress.solidsExplored).length)} من ٤`;
            if (id === 'symmetry')  return Object.keys(progress.origamiSolved).length >= 5 ? 'أتقنت الطيّ ✓' : `${arNum(Object.keys(progress.origamiSolved).length)} من ٥`;
            if (id === 'shapes')    return Object.keys(progress.courtShapesSolved).length >= 8 ? 'أتقنت التسمية ✓' : `${arNum(Object.keys(progress.courtShapesSolved).length)} من ٨`;
            return Object.keys(progress.courtTfSolved).length >= 7 ? 'أتقنت التصحيح ✓' : `${arNum(Object.keys(progress.courtTfSolved).length)} من ٧`;
        };

        return `
        <details class="ga-parent-details">
            <summary>👨‍👧 لوحة وليّ الأمر — كيف نضمن أن ميرنا فهمت وأحبّت الهندسة؟</summary>
            <p style="font-size:0.9rem;color:#4b5563;line-height:1.7;margin:8px 0 0;">
                عدد محاولات السبر: <strong>${arNum(progress.examAttempts)}</strong> •
                أفضل علامة: <strong>${arNum(progress.bestExamScore)} / ٣٥</strong>
                ${progress.lastExamScore !== null ? ` • آخر علامة: <strong>${arNum(progress.lastExamScore)} / ٣٥</strong>` : ''}
            </p>
            <div class="ga-parent-grid">
                ${SKILLS_META.map(sk => `
                    <article class="ga-parent-skill">
                        <h4>${sk.title}</h4>
                        <p><strong>الحالة:</strong> ${skillStatus(sk.id)}</p>
                        <p><strong>نشاط بيتي بالورقة والقلم:</strong> ${sk.homeTip}</p>
                        <button type="button" class="ga-btn ga-btn-ghost" style="min-height:38px;padding:6px 12px;font-size:0.84rem;"
                            data-ga-action="nav" data-ga-val="${sk.station}">افتحي محطة التدريب</button>
                    </article>
                `).join('')}
            </div>
        </details>`;
    }

    function render() {
        if (!containerEl) return;
        let content = '';
        if (ui.station === 'blueprint') content = renderBlueprintStation();
        else if (ui.station === 'solids') content = renderSolidsStation();
        else if (ui.station === 'origami') content = renderOrigamiStation();
        else if (ui.station === 'court') content = renderCourtStation();
        else if (ui.station === 'exam') content = renderExamStation();
        else content = renderHome();

        containerEl.innerHTML = `<div class="ga-shell">${renderTopBar()}${content}</div>`;
    }

    // ── 7. EVENT DELEGATION & 3D DRAG CONTROLLER ──────────────────────────

    function handleClick(event) {
        const el = event.target.closest('[data-ga-action]');
        if (!el || !containerEl || !containerEl.contains(el)) return;
        const action = el.dataset.gaAction;
        const val = el.dataset.gaVal || '';
        const qid = el.dataset.gaQid || '';

        if (action === 'exit-app') {
            if (typeof app !== 'undefined' && typeof app.exitGeometryAtelier === 'function') app.exitGeometryAtelier();
            else if (typeof app !== 'undefined' && typeof app.goHome === 'function') app.goHome();
            return;
        }
        if (action === 'speak') { speak(val); return; }
        if (action === 'nav') {
            playTone('tap');
            ui.station = val;
            if (val === 'solids') {
                progress.solidsExplored[ui.solidMode] = true;
                saveProgress();
            }
            render();
            return;
        }

        // Station 1: Blueprint
        if (action === 'bp-point') {
            const mission = BLUEPRINT_MISSIONS[ui.bpMissionIdx];
            playTone('tap');
            ui.bpFeedback = null;
            if (ui.bpSelected.includes(val)) {
                ui.bpSelected = ui.bpSelected.filter(p => p !== val);
            } else {
                if (ui.bpSelected.length >= mission.needCount) ui.bpSelected = ui.bpSelected.slice(1);
                ui.bpSelected.push(val);
            }
            render();
            return;
        }
        if (action === 'bp-clear') {
            ui.bpSelected = [];
            ui.bpFeedback = null;
            render();
            return;
        }
        if (action === 'bp-hint') {
            ui.bpShowHint = !ui.bpShowHint;
            render();
            return;
        }
        if (action === 'bp-check') {
            const mission = BLUEPRINT_MISSIONS[ui.bpMissionIdx];
            const res = validateBlueprintSelection(mission.id, ui.bpSelected);
            if (res.ok) {
                playTone('success');
                ui.bpFeedback = { ok: true, text: res.message, lineName: res.lineName || null };
                progress.blueprintSolved[mission.id] = true;
                if (Object.keys(progress.blueprintSolved).length >= BLUEPRINT_MISSIONS.length) {
                    progress.stationsDone.blueprint = true;
                    awardOnce('ga_station_blueprint', 3, 25);
                }
                saveProgress();
            } else {
                playTone('nudge');
                ui.bpFeedback = { ok: false, text: res.reason };
            }
            render();
            return;
        }
        if (action === 'bp-step') {
            const next = ui.bpMissionIdx + Number(val);
            if (next >= 0 && next < BLUEPRINT_MISSIONS.length) {
                ui.bpMissionIdx = next;
                ui.bpSelected = [];
                ui.bpFeedback = null;
                ui.bpShowHint = false;
                render();
            }
            return;
        }

        // Station 2: 3D Solids & Lines
        if (action === 'solid-mode') {
            playTone('tap');
            ui.solidMode = val;
            progress.solidsExplored[val] = true;
            if (Object.keys(progress.solidsExplored).length >= 4) {
                progress.stationsDone.solids = true;
                awardOnce('ga_station_solids', 3, 25);
            }
            saveProgress();
            render();
            return;
        }
        if (action === 'solid-rot') {
            ui.yaw += val === 'left' ? -0.35 : 0.35;
            render();
            return;
        }
        if (action === 'cube-paint') {
            playTone('tap');
            ui.cubePaintedFaces = ui.cubePaintedFaces >= 6 ? 1 : ui.cubePaintedFaces + 1;
            if (ui.cubePaintedFaces === 6) {
                playTone('success');
                progress.solidsExplored.cube = true;
                saveProgress();
            }
            render();
            return;
        }
        if (action === 'cube-unfold') {
            playTone('fold');
            ui.cubeUnfolded = !ui.cubeUnfolded;
            progress.solidsExplored.cube = true;
            saveProgress();
            render();
            return;
        }
        if (action === 'cuboid-edges') {
            playTone('tap');
            ui.cuboidEdgeGroup = (ui.cuboidEdgeGroup + 1) % 4;
            if (ui.cuboidEdgeGroup === 3) {
                playTone('success');
                progress.solidsExplored.cuboid = true;
                saveProgress();
            }
            render();
            return;
        }
        if (action === 'pyramid-hl') {
            playTone('tap');
            ui.pyramidHighlight = val;
            progress.solidsExplored.pyramid = true;
            saveProgress();
            render();
            return;
        }
        if (action === 'lines-preset') {
            ui.linesAngle = Number(val);
            if (ui.linesAngle === 90) playTone('success'); else playTone('tap');
            progress.solidsExplored.lines = true;
            if (Object.keys(progress.solidsExplored).length >= 4) {
                progress.stationsDone.solids = true;
                awardOnce('ga_station_solids', 3, 25);
            }
            saveProgress();
            render();
            return;
        }

        // Station 3: Origami Symmetry
        if (action === 'origami-pick') {
            ui.origamiIdx = Number(val);
            ui.origamiFolded = false;
            ui.origamiResult = null;
            render();
            return;
        }
        if (action === 'origami-axis') {
            playTone('tap');
            ui.origamiAxis = val;
            ui.origamiFolded = false;
            ui.origamiResult = null;
            render();
            return;
        }
        if (action === 'origami-fold') {
            const shape = ORIGAMI_SHAPES[ui.origamiIdx];
            const res = validateSymmetryAxis(shape.id, ui.origamiAxis);
            ui.origamiFolded = true;
            ui.origamiResult = res;
            if (res.ok) {
                playTone('success');
                progress.origamiSolved[shape.id] = true;
                if (Object.keys(progress.origamiSolved).length >= ORIGAMI_SHAPES.length) {
                    progress.stationsDone.origami = true;
                    awardOnce('ga_station_origami', 4, 30);
                }
                saveProgress();
            } else {
                playTone('fold');
            }
            render();
            return;
        }
        if (action === 'origami-unfold') {
            ui.origamiFolded = false;
            render();
            return;
        }
        if (action === 'origami-step') {
            const next = ui.origamiIdx + Number(val);
            if (next >= 0 && next < ORIGAMI_SHAPES.length) {
                ui.origamiIdx = next;
                ui.origamiFolded = false;
                ui.origamiResult = null;
                render();
            }
            return;
        }

        // Station 4: Court
        if (action === 'court-tab') {
            playTone('tap');
            ui.courtTab = val;
            render();
            return;
        }
        if (action === 'court-shape-ans') {
            const item = SHAPE_ID_ITEMS[ui.courtShapeIdx];
            const ok = val === item.label;
            ui.courtShapeFeedback = { ok, chosen: val };
            if (ok) {
                playTone('success');
                progress.courtShapesSolved[item.id] = true;
                checkCourtMastery();
                saveProgress();
            } else playTone('nudge');
            render();
            return;
        }
        if (action === 'court-shape-step') {
            const next = ui.courtShapeIdx + Number(val);
            if (next >= 0 && next < SHAPE_ID_ITEMS.length) {
                ui.courtShapeIdx = next;
                ui.courtShapeFeedback = null;
                render();
            }
            return;
        }
        if (action === 'court-mcq-ans') {
            const q = MCQ_QUESTIONS[ui.courtMcqIdx];
            const ok = val === q.correct;
            ui.courtMcqFeedback = { ok, chosen: val };
            if (ok) {
                playTone('success');
                progress.courtMcqSolved[q.id] = true;
                checkCourtMastery();
                saveProgress();
            } else playTone('nudge');
            render();
            return;
        }
        if (action === 'court-mcq-step') {
            const next = ui.courtMcqIdx + Number(val);
            if (next >= 0 && next < MCQ_QUESTIONS.length) {
                ui.courtMcqIdx = next;
                ui.courtMcqFeedback = null;
                render();
            }
            return;
        }
        if (action === 'court-tf-mark') {
            const st = TF_STATEMENTS[ui.courtTfIdx];
            ui.courtTfMark = val;
            ui.courtTfFix = null;
            if (st.isTrue && val === 'true') {
                playTone('success');
                ui.courtTfFeedback = { ok: true, text: st.why };
                progress.courtTfSolved[st.id] = true;
                checkCourtMastery();
                saveProgress();
            } else if (!st.isTrue && val === 'false') {
                playTone('tap');
                ui.courtTfFeedback = null;
            } else {
                playTone('nudge');
                ui.courtTfFeedback = { ok: false, text: st.why };
            }
            render();
            return;
        }
        if (action === 'court-tf-fix') {
            const st = TF_STATEMENTS[ui.courtTfIdx];
            ui.courtTfFix = val;
            const ok = val === st.correctFix;
            if (ok) {
                playTone('success');
                ui.courtTfFeedback = { ok: true, text: `شُفيت العبارة! ${st.why}` };
                progress.courtTfSolved[st.id] = true;
                checkCourtMastery();
                saveProgress();
            } else {
                playTone('nudge');
                ui.courtTfFeedback = { ok: false, text: `جرّبي خياراً آخر! ${st.why}` };
            }
            render();
            return;
        }
        if (action === 'court-tf-step') {
            const next = ui.courtTfIdx + Number(val);
            if (next >= 0 && next < TF_STATEMENTS.length) {
                ui.courtTfIdx = next;
                ui.courtTfMark = null;
                ui.courtTfFix = null;
                ui.courtTfFeedback = null;
                render();
            }
            return;
        }

        // Station 5: Exam
        if (action === 'exam-q2') {
            playTone('tap');
            ui.examAnswers.q2[qid] = val;
            render();
            return;
        }
        if (action === 'exam-q4-mark') {
            playTone('tap');
            const prev = ui.examAnswers.q4[qid] || {};
            ui.examAnswers.q4[qid] = { mark: val, fix: val === 'false' ? (prev.fix || '') : '' };
            render();
            return;
        }
        if (action === 'exam-submit') {
            const result = gradeExam(ui.examAnswers);
            ui.examResult = result;
            progress.examAttempts += 1;
            progress.lastExamScore = result.score;
            if (result.score > progress.bestExamScore) progress.bestExamScore = result.score;
            if (result.score >= 28) {
                progress.stationsDone.exam = true;
                awardOnce('ga_exam_pass', 5, 50);
            }
            if (result.score === 35) {
                awardOnce('ga_exam_perfect', 5, 60);
            }
            saveProgress();
            playTone(result.score >= 28 ? 'celebrate' : 'success');
            if (result.score >= 28 && typeof Utils !== 'undefined' && typeof Utils.triggerConfetti === 'function') {
                Utils.triggerConfetti();
            }
            render();
            if (typeof window !== 'undefined') window.scrollTo(0, 0);
            return;
        }
        if (action === 'exam-reset') {
            ui.examAnswers = { q1: {}, q2: {}, q3: {}, q4: {}, q5: {} };
            ui.examResult = null;
            render();
            return;
        }
        if (action === 'exam-print') {
            if (typeof window !== 'undefined' && typeof window.print === 'function') window.print();
            return;
        }
    }

    function handleChangeOrInput(event) {
        const el = event.target;
        if (!el || !containerEl || !containerEl.contains(el)) return;

        if (el.dataset.gaInput === 'lines-angle') {
            const deg = Number(el.value);
            ui.linesAngle = Math.abs(deg - 90) <= 4 ? 90 : deg;
            if (ui.linesAngle === 90) {
                playTone('success');
                progress.solidsExplored.lines = true;
                saveProgress();
            }
            render();
            return;
        }

        const examSec = el.dataset.gaExam;
        const qid = el.dataset.gaQid;
        if (!examSec || !qid) return;
        if (examSec === 'q1') ui.examAnswers.q1[qid] = el.value;
        else if (examSec === 'q3') ui.examAnswers.q3[qid] = el.value;
        else if (examSec === 'q4fix') {
            ui.examAnswers.q4[qid] = { ...(ui.examAnswers.q4[qid] || { mark: 'false' }), fix: el.value };
        } else if (examSec === 'q5') {
            ui.examAnswers.q5[qid] = el.value;
            render();
        }
    }

    function handleKeyDown(event) {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        const el = event.target.closest('[data-ga-action="bp-point"]');
        if (!el || !containerEl || !containerEl.contains(el)) return;
        event.preventDefault();
        el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }

    function handlePointerDown(event) {
        const stage = event.target.closest('#ga-3d-stage');
        if (!stage || ui.station !== 'solids' || ui.solidMode === 'lines' || (ui.solidMode === 'cube' && ui.cubeUnfolded)) return;
        if (event.target.closest('button')) return;
        dragState = { x: event.clientX, y: event.clientY, yaw: ui.yaw, pitch: ui.pitch };
    }

    function handlePointerMove(event) {
        if (!dragState) return;
        const dx = event.clientX - dragState.x;
        const dy = event.clientY - dragState.y;
        ui.yaw = dragState.yaw + dx * 0.012;
        ui.pitch = Math.max(-1.1, Math.min(1.1, dragState.pitch + dy * 0.012));
        const stage = containerEl && containerEl.querySelector('#ga-3d-stage svg');
        if (stage) stage.outerHTML = render3DSolidSVG();
    }

    function handlePointerUp() {
        dragState = null;
    }

    function checkCourtMastery() {
        const total = Object.keys(progress.courtShapesSolved).length
            + Object.keys(progress.courtMcqSolved).length
            + Object.keys(progress.courtTfSolved).length;
        if (total >= 20) {
            progress.stationsDone.court = true;
            awardOnce('ga_station_court', 4, 35);
        }
    }

    // ── 8. LIFECYCLE ──────────────────────────────────────────────────────

    function init(container, initialStation) {
        cleanup();
        containerEl = container || (typeof document !== 'undefined' ? document.getElementById('geometry-atelier-container') : null);
        loadProgress();
        const validStations = ['home', 'blueprint', 'solids', 'origami', 'court', 'exam'];
        ui.station = validStations.includes(initialStation) ? initialStation : 'home';
        ui.bpSelected = [];
        ui.bpFeedback = null;
        ui.origamiFolded = false;
        ui.origamiResult = null;
        ui.examResult = null;

        if (containerEl) {
            containerEl.addEventListener('click', handleClick);
            containerEl.addEventListener('change', handleChangeOrInput);
            containerEl.addEventListener('input', handleChangeOrInput);
            containerEl.addEventListener('keydown', handleKeyDown);
            containerEl.addEventListener('pointerdown', handlePointerDown);
            if (typeof window !== 'undefined') {
                window.addEventListener('pointermove', handlePointerMove);
                window.addEventListener('pointerup', handlePointerUp);
                window.addEventListener('pointercancel', handlePointerUp);
            }
            render();
        }
    }

    function cleanup() {
        dragState = null;
        if (containerEl) {
            containerEl.removeEventListener('click', handleClick);
            containerEl.removeEventListener('change', handleChangeOrInput);
            containerEl.removeEventListener('input', handleChangeOrInput);
            containerEl.removeEventListener('keydown', handleKeyDown);
            containerEl.removeEventListener('pointerdown', handlePointerDown);
        }
        if (typeof window !== 'undefined') {
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', handlePointerUp);
            window.removeEventListener('pointercancel', handlePointerUp);
            if ('speechSynthesis' in window) {
                try { window.speechSynthesis.cancel(); } catch (e) {}
            }
        }
        if (audioCtx) {
            try {
                if (audioCtx.state !== 'closed') {
                    const p = audioCtx.close();
                    if (p && typeof p.catch === 'function') p.catch(() => {});
                }
            } catch (e) {}
            audioCtx = null;
        }
        containerEl = null;
    }

    return {
        init,
        cleanup,
        // Pure data & functions exported for automated verification
        BLUEPRINT_POINTS,
        BLUEPRINT_MISSIONS,
        MCQ_QUESTIONS,
        SHAPE_ID_ITEMS,
        TF_STATEMENTS,
        ORIGAMI_SHAPES,
        EXAM_Q1_ITEMS,
        validateBlueprintSelection,
        validateSymmetryAxis,
        gradeExam,
        cleanProgress,
        _getUI: () => ui,
        _getProgress: () => progress
    };
})();

if (typeof window !== 'undefined') window.GeometryAtelier = GeometryAtelier;
if (typeof module !== 'undefined' && module.exports) module.exports = GeometryAtelier;
