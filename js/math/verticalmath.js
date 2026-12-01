// ============================================================
// الجمع والطرح الرأسي (مع إعادة التجميع) — Vertical Math Module
// Inspired by SplashMath / SplashLearn & Top World Academies
// ============================================================

const VerticalMath = (() => {

    // 1. SplashMath Worksheet Problems (Exact problems from the worksheet image)
    const SPLASH_ADDITION = [
        { id: 'add-1', type: 'add', num1: 114075, num2: 11434, operator: '+' },
        { id: 'add-2', type: 'add', num1: 603661, num2: 61665, operator: '+' },
        { id: 'add-3', type: 'add', num1: 302394, num2: 27892, operator: '+' },
        { id: 'add-4', type: 'add', num1: 785541, num2: 36392, operator: '+' }
    ];

    const SPLASH_SUBTRACTION = [
        { id: 'sub-1', type: 'subtract', num1: 449707, num2: 38965, operator: '-' },
        { id: 'sub-2', type: 'subtract', num1: 149754, num2: 29693, operator: '-' },
        { id: 'sub-3', type: 'subtract', num1: 364917, num2: 65496, operator: '-' },
        { id: 'sub-4', type: 'subtract', num1: 659624, num2: 58632, operator: '-' }
    ];

    // Place value names in Arabic & English
    const PLACE_NAMES = [
        { ar: 'الآحاد', en: 'Ones', key: 'ones', tag: 'tag-ones' },
        { ar: 'العشرات', en: 'Tens', key: 'tens', tag: 'tag-tens' },
        { ar: 'المئات', en: 'Hundreds', key: 'hundreds', tag: 'tag-hundreds' },
        { ar: 'الألوف', en: 'Thousands', key: 'thousands', tag: 'tag-thousands' },
        { ar: 'عشرات الألوف', en: 'Ten Thousands', key: 'tenthousands', tag: 'tag-tenthousands' },
        { ar: 'مئات الألوف', en: 'Hundred Thousands', key: 'hundredthousands', tag: 'tag-hundredthousands' },
        { ar: 'الملايين', en: 'Millions', key: 'millions', tag: 'tag-millions' }
    ];

    // ============================================================
    // Real-Life Moving Demonstrations (مثال الجمع ومثال الطرح الواقعي)
    // ============================================================
    const DEMO_DATA = {
        add: {
            id: 'demo-add-1',
            type: 'add',
            title: 'مثال الجمع الرأسي مع إعادة التجميع (الحمل باليد)',
            subtitle: 'شرح واقعي متحرك يوضح كيف تندمج كل ١٠ وحدات لتصنع حزمة واحدة في الخانة التالية',
            num1: 347856,
            num2: 85468,
            answer: 433324,
            numCols: 6,
            steps: [
                {
                    stepNum: 1,
                    colIndex: 0,
                    placeName: 'الآحاد (Ones)',
                    placeColor: '#2563eb',
                    equation: '6 + 8 = 14',
                    carryIn: 0,
                    keepDigit: 4,
                    carryOut: 1,
                    carryTo: 1,
                    explanation: 'لدينا ٦ وحدات و ٨ وحدات. المجموع ١٤ وحدة!<br>الرقم ١٤ يتكون من <strong>٤ وحدات</strong> و <strong>١ عشرة</strong> (١٠ وحدات).<br>نكتب <strong style="color:#15803d; font-size:1.15rem;">٤</strong> في ناتج الآحاد، ونحمل <strong style="color:#d97706; font-size:1.15rem;">١</strong> بالأعلى فوق خانة العشرات.',
                    physicalText: '١٤ مكعباً منفرداً ➔ تندمج ١٠ مكعبات لتصنع عمود عشرات واحد يطير للعشرات، ويتبقى ٤ مكعبات في الآحاد.',
                    physicalItems: { total: 14, keep: 4, bundle: 1, type: 'cubes' },
                    speech: 'في خانة الآحاد: 6 زائد 8 يساوي 14. نكتب 4 في الناتج، ونعيد تجميع 10 وحدات لتصبح 1 عشرة نحملها في الأعلى فوق خانة العشرات.'
                },
                {
                    stepNum: 2,
                    colIndex: 1,
                    placeName: 'العشرات (Tens)',
                    placeColor: '#7c3aed',
                    equation: '1 (محمول) + 5 + 6 = 12',
                    carryIn: 1,
                    keepDigit: 2,
                    carryOut: 1,
                    carryTo: 2,
                    explanation: 'نجمع المحمول ١ مع العشرات ٥ و ٦: المجموع ١٢ عشرة!<br>الـ ١٢ عشرة تعادل <strong>عشراتين (٢)</strong> و <strong>١ مئة</strong> (١٠ عشرات = ١٠٠).<br>نكتب <strong style="color:#15803d; font-size:1.15rem;">٢</strong> في ناتج العشرات، ونحمل <strong style="color:#d97706; font-size:1.15rem;">١</strong> فوق خانة المئات.',
                    physicalText: '١٢ عمود عشرات ➔ تندمج ١٠ أعمدة لتصنع لوح مئة واحد يطير للمئات، ويتبقى عمودان في العشرات.',
                    physicalItems: { total: 12, keep: 2, bundle: 1, type: 'rods' },
                    speech: 'في خانة العشرات: نجمع المحمول 1 مع 5 و 6 فيكون الناتج 12 عشرة. نكتب 2 في الناتج، ونحمل 1 فوق خانة المئات.'
                },
                {
                    stepNum: 3,
                    colIndex: 2,
                    placeName: 'المئات (Hundreds)',
                    placeColor: '#059669',
                    equation: '1 (محمول) + 8 + 4 = 13',
                    carryIn: 1,
                    keepDigit: 3,
                    carryOut: 1,
                    carryTo: 3,
                    explanation: 'نجمع المحمول ١ مع المئات ٨ و ٤: المجموع ١٣ مئة!<br>الـ ١٣ مئة تعادل <strong>٣ مئات</strong> و <strong>١ ألف</strong> (١٠ مئات = ١٠٠٠).<br>نكتب <strong style="color:#15803d; font-size:1.15rem;">٣</strong> في ناتج المئات، ونحمل <strong style="color:#d97706; font-size:1.15rem;">١</strong> فوق خانة الألوف.',
                    physicalText: '١٣ لوح مئة ➔ تندمج ١٠ ألواح لتصنع مكعب ألف واحد يطير للألوف، ويتبقى ٣ ألواح في المئات.',
                    physicalItems: { total: 13, keep: 3, bundle: 1, type: 'flats' },
                    speech: 'في خانة المئات: نجمع المحمول 1 مع 8 و 4 فيكون الناتج 13 مئة. نكتب 3 في الناتج، ونحمل 1 فوق خانة الألوف.'
                },
                {
                    stepNum: 4,
                    colIndex: 3,
                    placeName: 'آحاد الألوف (Thousands)',
                    placeColor: '#d97706',
                    equation: '1 (محمول) + 7 + 5 = 13',
                    carryIn: 1,
                    keepDigit: 3,
                    carryOut: 1,
                    carryTo: 4,
                    explanation: 'نجمع المحمول ١ مع الألوف ٧ و ٥: المجموع ١٣ ألفاً!<br>نكتب <strong style="color:#15803d; font-size:1.15rem;">٣</strong> في ناتج الألوف، ونحمل <strong style="color:#d97706; font-size:1.15rem;">١</strong> فوق خانة عشرات الألوف.',
                    physicalText: '١٣ مكعب ألف ➔ ١٠ آلاف تعادل حزمة عشرة آلاف تطير للخانة التالية، ويتبقى ٣ آلاف.',
                    physicalItems: { total: 13, keep: 3, bundle: 1, type: 'cubes' },
                    speech: 'في خانة آحاد الألوف: 1 زائد 7 زائد 5 يساوي 13. نكتب 3 في الناتج، ونحمل 1 فوق خانة عشرات الألوف.'
                },
                {
                    stepNum: 5,
                    colIndex: 4,
                    placeName: 'عشرات الألوف (Ten Thousands)',
                    placeColor: '#dc2626',
                    equation: '1 (محمول) + 4 + 8 = 13',
                    carryIn: 1,
                    keepDigit: 3,
                    carryOut: 1,
                    carryTo: 5,
                    explanation: 'نجمع المحمول ١ مع ٤ و ٨: المجموع ١٣ عشرة آلاف!<br>نكتب <strong style="color:#15803d; font-size:1.15rem;">٣</strong> في ناتج عشرات الألوف، ونحمل <strong style="color:#d97706; font-size:1.15rem;">١</strong> فوق خانة مئات الألوف.',
                    physicalText: '١٣ حزمة من عشرات الآلاف ➔ ١٠ حزم تصنع مئة ألف وتطير لمئات الألوف، ويتبقى ٣.',
                    physicalItems: { total: 13, keep: 3, bundle: 1, type: 'rods' },
                    speech: 'في خانة عشرات الألوف: 1 زائد 4 زائد 8 يساوي 13. نكتب 3 في الناتج، ونحمل 1 فوق خانة مئات الألوف.'
                },
                {
                    stepNum: 6,
                    colIndex: 5,
                    placeName: 'مئات الألوف (Hundred Thousands)',
                    placeColor: '#4f46e5',
                    equation: '1 (محمول) + 3 = 4',
                    carryIn: 1,
                    keepDigit: 4,
                    carryOut: 0,
                    carryTo: null,
                    explanation: 'في خانة مئات الألوف: نجمع المحمول ١ مع ٣ ليصبح الناتج <strong style="color:#15803d; font-size:1.25rem;">٤</strong>.<br>نكتب ٤ مباشرة في الناتج (لا يوجد حمل إضافي).',
                    physicalText: '٤ مئات آلاف تنزل في الناتج مباشرة ويكتمل الحل بنجاح!',
                    physicalItems: { total: 4, keep: 4, bundle: 0, type: 'flats' },
                    speech: 'في خانة مئات الألوف: نجمع المحمول 1 مع 3 فيكون الناتج 4. نكتب 4 في الناتج مباشرة.'
                },
                {
                    stepNum: 7,
                    colIndex: -1,
                    placeName: 'الناتج النهائي المكتمل 🏆',
                    placeColor: '#16a34a',
                    equation: '347,856 + 85,468 = 433,324',
                    explanation: 'أحسنتِ يا ميرنا! تم إيجاد الناتج النهائي:<br><span style="font-size:1.8rem; color:#15803d; font-weight:900; font-family:\'Cairo\', monospace;">433,324</span><br><strong>(أربعمئة وثلاثة وثلاثون ألفاً وثلاثمئة وأربعة وعشرون)</strong>',
                    physicalText: 'لاحظتِ كيف تحركت كل حزمة عشرية إلى الخانة الأكبر بسلاسة وبشكل منطقي!',
                    speech: 'مبارك يا ميرنا! الناتج النهائي هو أربعمئة وثلاثة وثلاثون ألفاً وثلاثمئة وأربعة وعشرون.'
                }
            ]
        },
        subtract: {
            id: 'demo-sub-1',
            type: 'subtract',
            title: 'مثال الطرح الرأسي مع إعادة التجميع (الاستلاف وتفكيك الحزم)',
            subtitle: 'شرح واقعي متحرك يوضح كيف نستلف حزمة واحدة ونفككها إلى ١٠ قطع صغيرة عند عدم كفاية الخانة',
            num1: 524316,
            num2: 78548,
            answer: 445768,
            numCols: 6,
            steps: [
                {
                    stepNum: 1,
                    colIndex: 0,
                    placeName: 'الآحاد (Ones) — استلاف وفك الحزمة',
                    placeColor: '#2563eb',
                    problemAlert: '٦ أصغر من ٨ ! (لا نستطيع أخذ ٨ قطع من ٦ قطع)',
                    lenderCol: 1,
                    lenderOriginal: 1,
                    lenderNew: 0,
                    borrowerOriginal: 6,
                    borrowerNew: 16,
                    equation: '16 − 8 = 8',
                    keepDigit: 8,
                    explanation: 'في الآحاد: لدينا ٦ ومطروح منها ٨. بما أن ٦ < ٨، لا يمكن الطرح!<br><strong>الحركة الواقعية:</strong> نطرق باب خانة العشرات المجاورة لنستلف منها (١ عشرة).<br>العشرات كان فيها ١ فتصبح <strong style="color:#be123c;">٠</strong> (نشطبها ونكتب ٠ بالأعلى).<br>الـ ١ عشرة المستلفة تتفكك إلى <strong>١٠ وحدات</strong> كاملة تنضم للـ ٦، فتصبح الآحاد <strong style="color:#be123c;">١٦</strong>!<br>نطرح الآن: <strong>١٦ − ٨ = <span style="color:#15803d; font-size:1.2rem;">٨</span></strong>.',
                    physicalText: '🔓 فككنا عمود عشرات واحد إلى ١٠ مكعبات صغيرة، فانضمت للـ ٦ وأصبح لدينا ١٦ مكعباً. أخذنا منها ٨ فتبقى ٨!',
                    speech: 'في خانة الآحاد: 6 أصغر من 8، لا يمكننا الطرح! نستلف 1 من خانة العشرات المجاورة، فتصبح العشرات 0، والآحاد تصبح 16. نطرح: 16 ناقص 8 يساوي 8.'
                },
                {
                    stepNum: 2,
                    colIndex: 1,
                    placeName: 'العشرات (Tens) — استلاف من المئات',
                    placeColor: '#7c3aed',
                    problemAlert: '٠ أصغر من ٤ ! (لا نستطيع أخذ ٤ من صفر)',
                    lenderCol: 2,
                    lenderOriginal: 3,
                    lenderNew: 2,
                    borrowerOriginal: 0,
                    borrowerNew: 10,
                    equation: '10 − 4 = 6',
                    keepDigit: 6,
                    explanation: 'في العشرات: أصبح لدينا ٠ بعد أن أعطت الآحاد، والمطروح ٤.<br>بما أن ٠ < ٤، نستلف من خانة المئات (فيها ٣ فتصبح <strong style="color:#be123c;">٢</strong>).<br>تعطينا المئات (١ مئة) تتفكك إلى <strong>١٠ عشرات</strong>، فتصبح العشرات <strong style="color:#be123c;">١٠</strong>!<br>نطرح الآن: <strong>١٠ − ٤ = <span style="color:#15803d; font-size:1.2rem;">٦</span></strong>.',
                    physicalText: '🔓 فككنا لوح مئة واحد إلى ١٠ أعمدة عشرات، فانضموا للصفر. أخذنا ٤ أعمدة فتبقى ٦!',
                    speech: 'في خانة العشرات: أصبح لدينا 0 والمطروح 4. نستلف 1 من خانة المئات (فيها 3 فتصبح 2)، وتصبح العشرات 10. نطرح: 10 ناقص 4 يساوي 6.'
                },
                {
                    stepNum: 3,
                    colIndex: 2,
                    placeName: 'المئات (Hundreds) — استلاف من الألوف',
                    placeColor: '#059669',
                    problemAlert: '٢ أصغر من ٥ ! (لا نستطيع أخذ ٥ من ٢)',
                    lenderCol: 3,
                    lenderOriginal: 4,
                    lenderNew: 3,
                    borrowerOriginal: 2,
                    borrowerNew: 12,
                    equation: '12 − 5 = 7',
                    keepDigit: 7,
                    explanation: 'في المئات: تبقى لدينا ٢، والمطروح ٥ (٢ < ٥).<br>نستلف من خانة الألوف (فيها ٤ فتصبح <strong style="color:#be123c;">٣</strong>).<br>الـ ١ ألف المستلفة تعادل <strong>١٠ مئات</strong> تنضم للـ ٢، فتصبح المئات <strong style="color:#be123c;">١٢</strong>!<br>نطرح: <strong>١٢ − ٥ = <span style="color:#15803d; font-size:1.2rem;">٧</span></strong>.',
                    physicalText: '🔓 فككنا مكعب ألف واحد إلى ١٠ ألواح مئة، فانضمت للـ ٢ فأصبحت ١٢. أخذنا ٥ ألواح فتبقى ٧!',
                    speech: 'في خانة المئات: 2 أصغر من 5. نستلف 1 من خانة الألوف (فيها 4 فتصبح 3)، وتصبح المئات 12. نطرح: 12 ناقص 5 يساوي 7.'
                },
                {
                    stepNum: 4,
                    colIndex: 3,
                    placeName: 'آحاد الألوف (Thousands) — استلاف من عشرات الألوف',
                    placeColor: '#d97706',
                    problemAlert: '٣ أصغر من ٨ ! (لا نستطيع أخذ ٨ من ٣)',
                    lenderCol: 4,
                    lenderOriginal: 2,
                    lenderNew: 1,
                    borrowerOriginal: 3,
                    borrowerNew: 13,
                    equation: '13 − 8 = 5',
                    keepDigit: 5,
                    explanation: 'في الألوف: تبقى لدينا ٣، والمطروح ٨ (٣ < ٨).<br>نستلف من خانة عشرات الألوف (فيها ٢ فتصبح <strong style="color:#be123c;">١</strong>).<br>تصبح الألوف <strong style="color:#be123c;">١٣</strong>!<br>نطرح: <strong>١٣ − ٨ = <span style="color:#15803d; font-size:1.2rem;">٥</span></strong>.',
                    physicalText: '🔓 استلفنا حزمة عشرة آلاف وتفككت إلى ١٠ آلاف لتنضم للـ ٣ وتصبح ١٣. أخذنا ٨ آلاف فتبقى ٥ آلاف!',
                    speech: 'في خانة الألوف: 3 أصغر من 8. نستلف 1 من عشرات الألوف (فيها 2 فتصبح 1)، وتصبح الألوف 13. نطرح: 13 ناقص 8 يساوي 5.'
                },
                {
                    stepNum: 5,
                    colIndex: 4,
                    placeName: 'عشرات الألوف (Ten Thousands) — استلاف من مئات الألوف',
                    placeColor: '#dc2626',
                    problemAlert: '١ أصغر من ٧ ! (لا نستطيع أخذ ٧ من ١)',
                    lenderCol: 5,
                    lenderOriginal: 5,
                    lenderNew: 4,
                    borrowerOriginal: 1,
                    borrowerNew: 11,
                    equation: '11 − 7 = 4',
                    keepDigit: 4,
                    explanation: 'في عشرات الألوف: تبقى لدينا ١، والمطروح ٧ (١ < ٧).<br>نستلف من خانة مئات الألوف (فيها ٥ فتصبح <strong style="color:#be123c;">٤</strong>).<br>تصبح عشرات الألوف <strong style="color:#be123c;">١١</strong>!<br>نطرح: <strong>١١ − ٧ = <span style="color:#15803d; font-size:1.2rem;">٤</span></strong>.',
                    physicalText: '🔓 استلفنا مئة ألف وتفككت إلى ١٠ حزم عشرات آلاف، فأصبحت ١١. أخذنا ٧ حزم فتبقى ٤!',
                    speech: 'في خانة عشرات الألوف: 1 أصغر من 7. نستلف 1 من مئات الألوف (فيها 5 فتصبح 4)، وتصبح عشرات الألوف 11. نطرح: 11 ناقص 7 يساوي 4.'
                },
                {
                    stepNum: 6,
                    colIndex: 5,
                    placeName: 'مئات الألوف (Hundred Thousands)',
                    placeColor: '#4f46e5',
                    equation: '4 − 0 = 4',
                    keepDigit: 4,
                    explanation: 'في خانة مئات الألوف: تبقى لدينا ٤ في الأعلى، ولا يوجد مطروح في الأسفل (٠).<br>نطرح: <strong>٤ − ٠ = <span style="color:#15803d; font-size:1.25rem;">٤</span></strong> فينزل الرقم ٤ مباشرة في الناتج.',
                    physicalText: '٤ مئات آلاف تنزل في الناتج مباشرة ويكتمل الحل بنجاح!',
                    speech: 'في خانة مئات الألوف: تبقى لدينا 4 في الأعلى ولا يوجد مطروح، فينزل الرقم 4 مباشرة.'
                },
                {
                    stepNum: 7,
                    colIndex: -1,
                    placeName: 'الناتج النهائي المكتمل 🏆',
                    placeColor: '#16a34a',
                    equation: '524,316 − 78,548 = 445,768',
                    explanation: 'مبارك يا ميرنا! تم إيجاد ناتج الطرح بالكامل:<br><span style="font-size:1.8rem; color:#be123c; font-weight:900; font-family:\'Cairo\', monospace;">445,768</span><br><strong>(أربعمئة وخمسة وأربعون ألفاً وسبعمئة وثمانية وستون)</strong>',
                    physicalText: 'رأيتِ كيف أن كل استلاف هو مجرد فتح لصندوق الخانة المجاورة لفك حزمة واحدة إلى ١٠ أجزاء متساوية!',
                    speech: 'مبارك يا ميرنا! ناتج الطرح النهائي هو أربعمئة وخمسة وأربعون ألفاً وسبعمئة وثمانية وستون.'
                }
            ]
        }
    };

    let demoState = {
        type: 'add',
        stepIndex: 0,
        isPlaying: false,
        timer: null,
        speechEnabled: true
    };

    // Module State
    let state = {
        mode: 'addition', // default: 'addition' (User requirement: start first with plus!)
        userName: 'ميرنا 🌸',
        stars: 0,
        showPlaceValues: false,
        showKeypad: false, // On-screen kid keypad toggleable
        activeInput: null,
        scratchpadOpen: false,
        scratchpadText: '',
        problems: []
    };

    // Smart Scratchpad state (Dual-mode: draw / type)
    let scratchpad = {
        mode: 'draw', // 'draw' or 'type'
        canvas: null,
        ctx: null,
        isDrawing: false,
        color: '#1e293b',
        lineWidth: 3.5,
        isEraser: false
    };

    // Helper: Number formatter with comma separators (e.g. 114,075)
    function formatNumber(num) {
        return Number(num).toLocaleString('en-US');
    }

    // Convert Arabic-Indic digits (٠١٢٣٤٥٦٧٨٩) to standard (0-9)
    function normalizeDigits(str) {
        if (!str) return '';
        const arabicIndic = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
        return String(str).replace(/[٠-٩]/g, d => arabicIndic.indexOf(d));
    }

    // Number to Arabic words for speech
    function numberToArabicWords(num) {
        // Simple natural Arabic reading
        return String(num);
    }

    // ============================================================
    // Compute Top Regrouping / Borrowing Values (الأرقام في الأعلى)
    // ============================================================
    function computeTopRegroupValues(num1, num2, type) {
        const s1 = String(num1);
        const s2 = String(num2);
        const len1 = s1.length;
        const len2 = s2.length;
        const maxLen = Math.max(len1, len2);
        const topValues = {};

        if (type === 'add') {
            let carry = 0;
            for (let i = 0; i < maxLen; i++) {
                const d1 = i < len1 ? parseInt(s1[len1 - 1 - i], 10) : 0;
                const d2 = i < len2 ? parseInt(s2[len2 - 1 - i], 10) : 0;
                const sum = d1 + d2 + carry;
                carry = Math.floor(sum / 10);
                if (carry > 0) {
                    topValues[i + 1] = 1;
                }
            }
        } else {
            // Subtraction: simulation of borrowing
            const d1Arr = s1.padStart(maxLen, '0').split('').map(Number);
            const d2Arr = s2.padStart(maxLen, '0').split('').map(Number);

            for (let i = 0; i < maxLen; i++) {
                const idx = maxLen - 1 - i; // column index from right
                const topD = d1Arr[idx];
                const botD = d2Arr[idx];

                if (topD < botD) {
                    // Need to borrow from left
                    let borrowIdx = idx - 1;
                    while (borrowIdx >= 0 && d1Arr[borrowIdx] === 0) {
                        borrowIdx--;
                    }
                    if (borrowIdx >= 0) {
                        d1Arr[borrowIdx] -= 1;
                        const lenderCol = maxLen - 1 - borrowIdx;
                        topValues[lenderCol] = d1Arr[borrowIdx];

                        for (let k = borrowIdx + 1; k < idx; k++) {
                            d1Arr[k] += 9;
                            const midCol = maxLen - 1 - k;
                            topValues[midCol] = d1Arr[k];
                        }
                        d1Arr[idx] += 10;
                        topValues[i] = d1Arr[idx];
                    }
                }
            }
        }
        return topValues;
    }

    // ============================================================
    // Mathematical Solver: Step-by-Step Breakdown with Regrouping
    // ============================================================
    function solveStepByStep(num1, num2, type) {
        const s1 = String(num1);
        const s2 = String(num2);
        const len1 = s1.length;
        const len2 = s2.length;
        const maxLen = Math.max(len1, len2);
        const steps = [];

        if (type === 'add') {
            let carry = 0;
            const resultDigits = [];
            for (let i = 0; i < maxLen; i++) {
                const d1 = i < len1 ? parseInt(s1[len1 - 1 - i], 10) : 0;
                const d2 = i < len2 ? parseInt(s2[len2 - 1 - i], 10) : 0;
                const placeInfo = PLACE_NAMES[i] || { ar: `الخانة ${i+1}`, tag: '' };
                const prevCarry = carry;
                const sum = d1 + d2 + carry;
                const outDigit = sum % 10;
                carry = Math.floor(sum / 10);
                resultDigits.push(outDigit);

                let mathFormula = `${d1} + ${d2}`;
                if (prevCarry > 0) mathFormula += ` + 1 (المحمول)`;
                mathFormula += ` = ${sum}`;

                let desc = '';
                if (carry > 0) {
                    desc = `نكتب <strong style="color:#15803d; font-size:1.1rem;">${outDigit}</strong> في الناتج، ونعيد التجميع بحمل <strong style="color:#d97706; font-size:1.1rem;">1</strong> في الأعلى فوق خانة ${PLACE_NAMES[i+1]?.ar || 'التالية'} 💭`;
                } else {
                    desc = `نكتب <strong style="color:#15803d; font-size:1.1rem;">${outDigit}</strong> في الناتج مباشرة (لا يوجد حمل).`;
                }

                steps.push({
                    placeName: placeInfo.ar,
                    mathFormula: mathFormula,
                    desc: desc,
                    carryOut: carry,
                    outDigit: outDigit
                });
            }

            if (carry > 0) {
                steps.push({
                    placeName: PLACE_NAMES[maxLen]?.ar || 'الخانة الأخيرة',
                    mathFormula: `1 (المحمول) = 1`,
                    desc: `ننزل المحمول <strong style="color:#15803d; font-size:1.1rem;">1</strong> في أقصى اليسار.`,
                    carryOut: 0,
                    outDigit: 1
                });
            }
        } else {
            // Subtraction with Regrouping / Borrowing
            const d1Arr = s1.split('').map(Number);
            const d2Arr = s2.padStart(len1, '0').split('').map(Number);
            const totalPlaces = d1Arr.length;

            for (let i = 0; i < totalPlaces; i++) {
                const idx = totalPlaces - 1 - i;
                const placeInfo = PLACE_NAMES[i] || { ar: `الخانة ${i+1}`, tag: '' };
                const originalD = parseInt(s1[idx], 10);
                let topD = d1Arr[idx];
                const botD = d2Arr[idx];
                let borrowed = false;
                let lenderName = '';

                let desc = '';
                let mathFormula = '';

                if (topD < botD) {
                    // Need to borrow from left
                    borrowed = true;
                    // Find non-zero to borrow from
                    let borrowIdx = idx - 1;
                    while (borrowIdx >= 0 && d1Arr[borrowIdx] === 0) {
                        borrowIdx--;
                    }
                    if (borrowIdx >= 0) {
                        d1Arr[borrowIdx] -= 1;
                        lenderName = PLACE_NAMES[totalPlaces - 1 - borrowIdx]?.ar || 'المجاورة';
                        for (let k = borrowIdx + 1; k < idx; k++) {
                            d1Arr[k] += 9;
                        }
                        topD += 10;
                    }
                    const diff = topD - botD;
                    mathFormula = `${topD} − ${botD} = ${diff}`;
                    desc = `الرقم (${d1Arr[idx] ? topD - 10 : originalD}) أصغر من المطروح (${botD})، لذا نستلف 1 من خانة ${lenderName} (فتنقص 1 في الأعلى)، ونضع <strong style="color:#be123c; font-size:1.15rem;">${topD}</strong> في الأعلى فوق هذه الخانة. نطرح: ${topD} − ${botD} = <strong style="color:#15803d; font-size:1.1rem;">${diff}</strong>.`;
                } else {
                    const diff = topD - botD;
                    mathFormula = `${topD} − ${botD} = ${diff}`;
                    if (topD !== originalD) {
                        desc = `بعد أن أعطت هذه الخانة 1 للخانة السابقة، أصبح رقمها <strong style="color:#be123c; font-size:1.1rem;">${topD}</strong> في الأعلى. نطرح مباشرة: ${topD} − ${botD} = <strong style="color:#15803d; font-size:1.1rem;">${diff}</strong>.`;
                    } else {
                        desc = `نطرح مباشرة: ${topD} − ${botD} = <strong style="color:#15803d; font-size:1.1rem;">${diff}</strong> (لا حاجة للاستلاف).`;
                    }
                }

                steps.push({
                    placeName: placeInfo.ar,
                    mathFormula: mathFormula,
                    desc: desc
                });
            }
        }

        return steps;
    }

    // Dynamic problem generator for educational vertical math with regrouping
    function generateDynamicProblem(type) {
        let attempts = 0;
        while (attempts < 200) {
            attempts++;
            if (type === 'add') {
                // Top number: 75% 6-digit (100000..899999), 25% 5-digit (20000..99999)
                const is6Digit = Math.random() < 0.75;
                const num1 = is6Digit
                    ? Math.floor(100000 + Math.random() * 800000)
                    : Math.floor(20000 + Math.random() * 79000);

                // Bottom number: 5-digit or 6-digit, strictly guaranteed num1 + num2 <= 999999
                const maxAllowedNum2 = Math.max(10000, 999999 - num1);
                let num2;
                if (is6Digit && maxAllowedNum2 > 100000 && Math.random() < 0.3) {
                    const span6 = Math.min(750000, maxAllowedNum2 - 100000);
                    num2 = Math.floor(100000 + Math.random() * span6);
                } else {
                    const span5 = Math.min(85000, Math.max(1, maxAllowedNum2 - 10000));
                    num2 = Math.floor(10000 + Math.random() * span5);
                }

                const expectedCarries = computeTopRegroupValues(num1, num2, 'add');
                const carryCount = Object.keys(expectedCarries).length;

                // Ensure between 2 and 5 carries occur so Mirna actively practices carrying!
                if (carryCount >= 2 && carryCount <= 5) {
                    return {
                        id: 'dyn-add-' + Date.now() + '-' + Math.floor(Math.random() * 10000),
                        type: 'add',
                        num1: num1,
                        num2: num2,
                        operator: '+'
                    };
                }
            } else {
                // Subtraction: top > bottom
                const is6Digit = Math.random() < 0.75;
                const num1 = is6Digit
                    ? Math.floor(200000 + Math.random() * 750000)
                    : Math.floor(40000 + Math.random() * 55000);

                const num2 = Math.floor(10000 + Math.random() * (num1 > 100000 ? 89000 : num1 - 10000));

                if (num1 > num2) {
                    const expectedBorrows = computeTopRegroupValues(num1, num2, 'subtract');
                    const borrowCount = Object.keys(expectedBorrows).length;

                    // Ensure between 2 and 5 borrows occur so Mirna actively practices borrowing!
                    if (borrowCount >= 2 && borrowCount <= 5) {
                        return {
                            id: 'dyn-sub-' + Date.now() + '-' + Math.floor(Math.random() * 10000),
                            type: 'subtract',
                            num1: num1,
                            num2: num2,
                            operator: '-'
                        };
                    }
                }
            }
        }

        // Fallback
        const n1 = type === 'add' ? 149625 : 528341;
        const n2 = type === 'add' ? 38596 : 46785;
        return {
            id: 'dyn-' + (type === 'add' ? 'add-' : 'sub-') + Date.now(),
            type: type,
            num1: n1,
            num2: n2,
            operator: type === 'add' ? '+' : '-'
        };
    }

    // Helper to generate a set of N unique non-repeating problems
    function generateUniqueProblemSet(type, count) {
        const list = [];
        const seen = new Set();
        let safety = 0;
        while (list.length < count && safety < 100) {
            safety++;
            const p = generateDynamicProblem(type);
            const key = `${p.num1}-${p.num2}`;
            if (!seen.has(key)) {
                seen.add(key);
                list.push(p);
            }
        }
        return list;
    }

    // ============================================================
    // Initialization & Lifecycle
    // ============================================================
    const vmPendingTimers = new Set();
    function scheduleVmTimer(fn, ms) {
        const id = setTimeout(() => {
            vmPendingTimers.delete(id);
            fn();
        }, ms);
        vmPendingTimers.add(id);
        return id;
    }

    let vmResizeTimer = null;
    function handleVmResize() {
        if (state.scratchpadOpen && scratchpad.mode === 'draw') {
            clearTimeout(vmResizeTimer);
            vmResizeTimer = scheduleVmTimer(initScratchpad, 100);
        }
    }

    function init() {
        try {
            state.userName = localStorage.getItem('mirna_name') || 'ميرنا 🌸';
            const parsedStars = parseInt(localStorage.getItem('verticalMath_stars') || '0', 10);
            state.stars = Number.isFinite(parsedStars) && parsedStars >= 0 ? parsedStars : 0;
        } catch (e) {
            state.userName = 'ميرنا 🌸';
            state.stars = 0;
        }
        state.mode = 'addition'; // Always start with PLUS as requested!
        loadProblemsForMode('addition');

        // Hide global app header and XP progress bar so the worksheet takes full focus and screen width
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.classList.add('vm-hidden-header');
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.classList.add('vm-hidden-header');

        if (typeof window !== 'undefined') {
            window.removeEventListener('resize', handleVmResize);
            window.addEventListener('resize', handleVmResize);
        }

        render();
    }

    function cleanup() {
        vmPendingTimers.forEach(id => clearTimeout(id));
        vmPendingTimers.clear();
        clearTimeout(vmResizeTimer);
        vmResizeTimer = null;
        if (typeof window !== 'undefined') {
            window.removeEventListener('resize', handleVmResize);
            if (window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
        }
        if (demoState && demoState.timer) {
            clearInterval(demoState.timer);
            demoState.timer = null;
            demoState.isPlaying = false;
        }
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.classList.remove('vm-hidden-header');
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.classList.remove('vm-hidden-header');
    }

    function setMode(newMode) {
        state.mode = newMode;
        loadProblemsForMode(newMode);
        render();
    }

    function loadProblemsForMode(m) {
        let baseList = [];
        if (m === 'addition') {
            // Fresh, non-repeating 6-digit & 5-digit addition problems with regrouping every visit
            baseList = generateUniqueProblemSet('add', 4);
        } else if (m === 'subtraction') {
            // Fresh, non-repeating 6-digit & 5-digit subtraction problems with regrouping every visit
            baseList = generateUniqueProblemSet('subtract', 4);
        } else if (m === 'worksheet') {
            // Full 8-problem worksheet: 4 fresh addition + 4 fresh subtraction
            baseList = [
                ...generateUniqueProblemSet('add', 4),
                ...generateUniqueProblemSet('subtract', 4)
            ];
        } else if (m === 'generator') {
            // Mixed dynamic problems
            baseList = [
                ...generateUniqueProblemSet('add', 2),
                ...generateUniqueProblemSet('subtract', 2)
            ];
        } else if (m === 'demo') {
            baseList = [];
        }

        // Initialize problem instances
        state.problems = baseList.map(p => {
            const answer = p.type === 'add' ? (p.num1 + p.num2) : (p.num1 - p.num2);
            const answerStr = String(answer);
            const numCols = Math.max(String(p.num1).length, String(p.num2).length, answerStr.length);
            const expectedTopValues = computeTopRegroupValues(p.num1, p.num2, p.type);

            return {
                ...p,
                answer: answer,
                answerStr: answerStr,
                numCols: numCols,
                expectedTopValues: expectedTopValues,
                userDigits: new Array(numCols).fill(''),
                userCarries: new Array(numCols).fill(''),
                verified: false,
                isCorrect: false,
                wrongCols: []
            };
        });
    }

    // ============================================================
    // Main UI Render
    // ============================================================
    function render() {
        const container = document.getElementById('vertical-math-container');
        if (!container) return;

        container.innerHTML = `
            <div class="vm-container">
                <!-- Top Navigation & Action Bar -->
                <div class="vm-top-bar">
                    <button class="vm-back-btn" onclick="app.exitVerticalMath()">
                        <span>🔙</span> العودة لعوالم الرياضيات
                    </button>
                    <div class="vm-quick-tools">
                        <button class="vm-tool-btn" onclick="app.startPlaceValueGame()" title="مملكة الخانات والقيمة المكانية - تدرب وتعلم">
                            <span>🏰</span> مملكة الخانات
                        </button>
                        <button class="vm-tool-btn ${state.showPlaceValues ? 'active' : ''}" onclick="VerticalMath.togglePlaceValues()">
                            <span>🏷️</span> أسماء الخانات
                        </button>
                        <button class="vm-tool-btn ${state.showKeypad ? 'active' : ''}" onclick="VerticalMath.toggleKeypad()" title="لوحة أرقام مساعدة للأجهزة اللوحية">
                            <span>🔢</span> لوحة الأرقام للأطفال
                        </button>
                        <button class="vm-tool-btn ${state.scratchpadOpen ? 'active' : ''}" id="vm-top-scratchpad-btn" onclick="VerticalMath.toggleScratchpad()" title="مسوّدة ذكية للحسابات والرسم بالقلم">
                            <span>✏️</span> مسوّدة ميرنا الذكية
                        </button>
                        <button class="vm-tool-btn" onclick="window.print()">
                            <span>🖨️</span> طباعة ورقة العمل
                        </button>
                    </div>
                </div>

                <!-- SplashMath Worksheet Header Card -->
                <div class="vm-worksheet-header">
                    <div class="vm-header-meta">
                        <div class="vm-name-box">
                            <div class="vm-avatar-circle">👧</div>
                            <div>
                                <span class="vm-name-label">NAME / الاسم:</span>
                                <input type="text" class="vm-name-input" id="vm-name-input" value="${state.userName}" onchange="VerticalMath.updateName(this.value)">
                            </div>
                        </div>

                        <!-- 3 Stars Rating Badge from SplashMath Worksheet -->
                        <div class="vm-stars-badge" id="vm-stars-counter" title="نجوم ميرنا المحققة">
                            <span class="vm-star-icon ${state.stars >= 1 ? 'filled' : ''}">★</span>
                            <span class="vm-star-icon ${state.stars >= 2 ? 'filled' : ''}">★</span>
                            <span class="vm-star-icon ${state.stars >= 3 ? 'filled' : ''}">★</span>
                            <span class="vm-stars-count">${state.stars} نجمة ⭐</span>
                        </div>
                    </div>

                    <div class="vm-header-titles">
                        <h1 class="vm-main-title">
                            <span>الجمع والطرح الرأسي مع إعادة التجميع</span>
                            <span class="vm-academy-pill">SplashMath Edition ⭐</span>
                        </h1>
                        <p class="vm-subtitle">اجمعي واطرحي لإيجاد الناتج الصحيح (أعداد 5 و 6 خانات مع الحمل والاستلاف)</p>
                        <div class="vm-english-subtitle">Add and Subtract 6-Digit and 5-Digit Numbers with Regrouping</div>
                    </div>
                </div>

                <!-- Category Mode Tabs (Start first with PLUS as requested!) -->
                <div class="vm-mode-selector">
                    <button class="vm-mode-tab tab-add ${state.mode === 'addition' ? 'active' : ''}" onclick="VerticalMath.setMode('addition')">
                        <span>➕</span> أمثلة الجمع (SplashMath Plus)
                    </button>
                    <button class="vm-mode-tab tab-sub ${state.mode === 'subtraction' ? 'active' : ''}" onclick="VerticalMath.setMode('subtraction')">
                        <span>➖</span> أمثلة الطرح (SplashMath Minus)
                    </button>
                    <button class="vm-mode-tab tab-demo ${state.mode === 'demo' ? 'active' : ''}" onclick="VerticalMath.openDemo('add')">
                        <span>🎬</span> الشرح المتحرك الواقعي (مثال جمع + مثال طرح) ⭐
                    </button>
                    <button class="vm-mode-tab tab-sheet ${state.mode === 'worksheet' ? 'active' : ''}" onclick="VerticalMath.setMode('worksheet')">
                        <span>📑</span> ورقة العمل الكاملة (8 مسائل)
                    </button>
                    <button class="vm-mode-tab tab-gen ${state.mode === 'generator' ? 'active' : ''}" onclick="VerticalMath.setMode('generator')">
                        <span>🎲</span> تمارين متجددة لا نهائية
                    </button>
                </div>

                ${state.mode !== 'demo' ? `
                    <div class="vm-demo-invite-banner" onclick="VerticalMath.openDemo('${state.mode === 'subtraction' ? 'subtract' : 'add'}')">
                        <div class="vm-demo-invite-left">
                            <span class="vm-demo-invite-badge">🎬 مختبر الشرح التفاعلي المتحرك</span>
                            <div class="vm-demo-invite-title">
                                <strong>تريدين فهم طريقة الحل بالحركة الواقعية خطوة بخطوة؟</strong>
                                <span>شاهدي كيف تنتقل الحزم وتتفكك أمام عينيكِ في مثال ${state.mode === 'subtraction' ? 'الطرح بالاستلاف' : 'الجمع بالحمل'}! 💡</span>
                            </div>
                        </div>
                        <button type="button" class="vm-demo-invite-btn">شغّلي الشرح المتحرك ←</button>
                    </div>
                ` : ''}

                <!-- Optional Place Value Guide Banner -->
                ${state.showPlaceValues && state.mode !== 'demo' ? `
                    <div class="vm-place-value-banner">
                        <div class="vm-banner-info">
                            <span>💡 دليل المنازل العشرية (من اليمين لليسار):</span>
                        </div>
                        <div class="vm-place-legend">
                            <span class="vm-legend-tag tag-ones">الآحاد (Ones)</span>
                            <span class="vm-legend-tag tag-tens">العشرات (Tens)</span>
                            <span class="vm-legend-tag tag-hundreds">المئات (Hundreds)</span>
                            <span class="vm-legend-tag tag-thousands">الألوف (Thousands)</span>
                            <span class="vm-legend-tag tag-tenthousands">عشرات الألوف (Ten Th.)</span>
                            <span class="vm-legend-tag tag-hundredthousands">مئات الألوف (Hundred Th.)</span>
                        </div>
                    </div>
                ` : ''}

                <!-- Main Content: Interactive Demo OR Problems Grid -->
                ${state.mode === 'demo' ? renderInteractiveDemo() : `
                    <div class="vm-problems-grid" id="vm-problems-grid">
                        ${state.problems.map((p, pIndex) => renderProblemCard(p, pIndex)).join('')}
                    </div>

                    <!-- Bottom Floating Action Toolbar -->
                    <div class="vm-bottom-toolbar">
                        <div class="vm-action-group">
                            <button type="button" class="vm-primary-action" id="vm-verify-all-btn" onclick="VerticalMath.verifyAll()">
                                <span>🌟</span> التحقق من جميع المسائل
                            </button>
                            <button type="button" class="vm-secondary-action" onclick="VerticalMath.resetCurrentSheet()" title="توليد مسائل جديدة ومسح الإجابات">
                                <span>🎲</span> مسائل جديدة ومسح
                            </button>
                            ${state.mode === 'generator' ? `
                                <button type="button" class="vm-secondary-action" onclick="VerticalMath.generateNewSet()">
                                    <span>✨</span> توليد مسائل جديدة
                                </button>
                            ` : ''}
                        </div>

                        <!-- Interactive Solved Counter Badge -->
                        <button type="button" class="vm-solved-badge" id="vm-solved-badge" onclick="VerticalMath.focusNextUnsolved()" title="انقري للانتقال إلى المسألة التالية">
                            <span class="vm-badge-dot"></span>
                            <span>تم حل: </span>
                            <strong id="vm-solved-count" class="vm-solved-num">${state.problems.filter(p => p.isCorrect).length}</strong>
                            <span> / </span>
                            <strong id="vm-total-count" class="vm-total-num">${state.problems.length}</strong>
                            <span class="vm-badge-jump-icon">🎯</span>
                        </button>
                    </div>
                `}

                <!-- Floating Toolbar Toast Notification -->
                <div id="vm-toolbar-toast" class="vm-toolbar-toast hidden"></div>

                <!-- On-Screen Kid-Friendly Math Keypad (تظهر عند الرغبة مع شاشة لحظية تؤكد الرقم مباشرة) -->
                ${state.showKeypad ? `
                    <div class="vm-keypad-panel" id="vm-keypad-panel">
                        <div class="vm-keypad-header">
                            <div class="vm-keypad-title-group">
                                <span>🔢</span>
                                <span class="vm-keypad-title">لوحة أرقام لميرنا</span>
                                <span class="vm-keypad-tag">مساعدة للمس والشاشات</span>
                            </div>
                            <button type="button" class="vm-keypad-close-btn" onclick="VerticalMath.toggleKeypad()" title="إغلاق لوحة الأرقام">✕</button>
                        </div>

                        <!-- Live Screen Display (يُظهر الرقم والخانة فوراً عند الضغط ليرى المستخدم أثر الضغط مباشرة!) -->
                        <div class="vm-keypad-screen" id="vm-keypad-screen">
                            <div class="vm-screen-target-info">
                                <span>📍</span>
                                <span>المربع المحدد: </span>
                                <strong id="vm-focused-box-hint" style="color:#2563eb;">المسألة #1 · خانة الآحاد</strong>
                            </div>
                            <div class="vm-screen-val-row">
                                <span class="vm-screen-val-label">الرقم المدخل:</span>
                                <span class="vm-screen-current-digit" id="vm-screen-digit">_</span>
                            </div>
                        </div>

                        <div class="vm-keypad-grid">
                            <button type="button" class="vm-key-btn" onmousedown="event.preventDefault()" onclick="VerticalMath.handlePadKey('1')">1</button>
                            <button type="button" class="vm-key-btn" onmousedown="event.preventDefault()" onclick="VerticalMath.handlePadKey('2')">2</button>
                            <button type="button" class="vm-key-btn" onmousedown="event.preventDefault()" onclick="VerticalMath.handlePadKey('3')">3</button>
                            <button type="button" class="vm-key-btn" onmousedown="event.preventDefault()" onclick="VerticalMath.handlePadKey('4')">4</button>
                            <button type="button" class="vm-key-btn" onmousedown="event.preventDefault()" onclick="VerticalMath.handlePadKey('5')">5</button>
                            <button type="button" class="vm-key-btn" onmousedown="event.preventDefault()" onclick="VerticalMath.handlePadKey('6')">6</button>
                            <button type="button" class="vm-key-btn" onmousedown="event.preventDefault()" onclick="VerticalMath.handlePadKey('7')">7</button>
                            <button type="button" class="vm-key-btn" onmousedown="event.preventDefault()" onclick="VerticalMath.handlePadKey('8')">8</button>
                            <button type="button" class="vm-key-btn" onmousedown="event.preventDefault()" onclick="VerticalMath.handlePadKey('9')">9</button>
                            <button type="button" class="vm-key-btn" onmousedown="event.preventDefault()" onclick="VerticalMath.handlePadKey('0')">0</button>
                            <button type="button" class="vm-key-btn key-backspace" onmousedown="event.preventDefault()" onclick="VerticalMath.handlePadBackspace()">⌫ حذف</button>
                            <button type="button" class="vm-key-btn key-clear" onmousedown="event.preventDefault()" onclick="VerticalMath.handlePadClearCard()">مسح البطاقة</button>
                            <button type="button" class="vm-key-btn key-verify" onmousedown="event.preventDefault()" onclick="VerticalMath.handlePadVerifyCurrent()">✨ تحقق</button>
                        </div>
                    </div>
                ` : ''}

                <!-- Step-by-Step Solution Modal -->
                <div class="vm-modal-overlay hidden" id="vm-solution-modal" onclick="VerticalMath.closeModalOnBackdrop(event)">
                    <div class="vm-modal-box">
                        <div class="vm-modal-header">
                            <h2 class="vm-modal-title">
                                <span>💡</span> طريقة الحل خطوة بخطوة مع إعادة التجميع
                            </h2>
                            <button class="vm-modal-close" onclick="VerticalMath.closeModal()">✕</button>
                        </div>
                        <div class="vm-steps-list" id="vm-modal-steps-container"></div>
                    </div>
                </div>

                <!-- Floating Smart Scratchpad (مسوّدة ميرنا الذكية) -->
                <div class="vm-scratchpad-modal ${state.scratchpadOpen ? '' : 'hidden'}" id="vm-scratchpad">
                    <div class="vm-scratchpad-header">
                        <div class="vm-scratchpad-title-group">
                            <span>✏️</span>
                            <span class="vm-scratchpad-title">مسوّدة ميرنا الذكية</span>
                        </div>
                        <div class="vm-scratchpad-tabs">
                            <button type="button" class="vm-sp-tab ${scratchpad.mode === 'draw' ? 'active' : ''}" onclick="VerticalMath.setScratchpadMode('draw')" title="الرسم الحر بالقلم">
                                ✍️ قلم ورسم
                            </button>
                            <button type="button" class="vm-sp-tab ${scratchpad.mode === 'type' ? 'active' : ''}" onclick="VerticalMath.setScratchpadMode('type')" title="الكتابة بلوحة المفاتيح">
                                ⌨️ كتابة وحسابات
                            </button>
                        </div>
                        <button type="button" class="vm-keypad-close-btn" onclick="VerticalMath.toggleScratchpad()" title="إغلاق المسودة">✕</button>
                    </div>

                    <!-- Mode 1: Freehand Drawing Canvas -->
                    <div class="vm-canvas-container ${scratchpad.mode === 'draw' ? '' : 'hidden'}" id="vm-canvas-container">
                        <canvas id="vm-canvas" class="vm-scratchpad-canvas"></canvas>
                    </div>

                    <!-- Mode 2: Interactive Typing Notebook Textarea -->
                    <div class="vm-scratchpad-text-container ${scratchpad.mode === 'type' ? '' : 'hidden'}" id="vm-scratchpad-text-container">
                        <textarea 
                            id="vm-scratchpad-textarea" 
                            class="vm-scratchpad-textarea" 
                            placeholder="اكتبي خطوات الحسابات هنا يا ميرنا...&#10;مثال:&#10;  125&#10;+ 340&#10;-----&#10;  465"
                            oninput="VerticalMath.handleScratchpadTextInput(this.value)"
                        >${state.scratchpadText || ''}</textarea>
                    </div>

                    <!-- Drawing Tools Toolbar (Visible when in Draw Mode) -->
                    <div class="vm-scratchpad-tools ${scratchpad.mode === 'draw' ? '' : 'hidden'}" id="vm-draw-tools">
                        <div class="vm-pencil-colors">
                            <div class="vm-color-dot ${scratchpad.color === '#1e293b' && !scratchpad.isEraser ? 'active' : ''}" style="background:#1e293b;" title="قلم أسود" onclick="VerticalMath.setPenColor('#1e293b', this)"></div>
                            <div class="vm-color-dot ${scratchpad.color === '#2563eb' && !scratchpad.isEraser ? 'active' : ''}" style="background:#2563eb;" title="قلم أزرق" onclick="VerticalMath.setPenColor('#2563eb', this)"></div>
                            <div class="vm-color-dot ${scratchpad.color === '#e11d48' && !scratchpad.isEraser ? 'active' : ''}" style="background:#e11d48;" title="قلم وردي" onclick="VerticalMath.setPenColor('#e11d48', this)"></div>
                            <div class="vm-color-dot ${scratchpad.color === '#059669' && !scratchpad.isEraser ? 'active' : ''}" style="background:#059669;" title="قلم أخضر" onclick="VerticalMath.setPenColor('#059669', this)"></div>
                            <div class="vm-color-dot ${scratchpad.color === '#7c3aed' && !scratchpad.isEraser ? 'active' : ''}" style="background:#7c3aed;" title="قلم بنفسجي" onclick="VerticalMath.setPenColor('#7c3aed', this)"></div>
                        </div>
                        <div class="vm-scratchpad-actions">
                            <button type="button" class="vm-tool-btn ${scratchpad.isEraser ? 'active' : ''}" id="vm-eraser-btn" onclick="VerticalMath.toggleEraser()" title="ممحاة لتعديل الخطوات">
                                <span>🧼</span> ممحاة
                            </button>
                            <button type="button" class="vm-tool-btn" onclick="VerticalMath.clearCanvas()" title="مسح المسودة بالكامل">
                                <span>🗑️</span> مسح الرسم
                            </button>
                        </div>
                    </div>

                    <!-- Typing & Calculation Tools Toolbar (Visible when in Type Mode) -->
                    <div class="vm-scratchpad-tools ${scratchpad.mode === 'type' ? '' : 'hidden'}" id="vm-type-tools">
                        <div class="vm-scratchpad-quick-math">
                            <button type="button" class="vm-quick-char-btn" onclick="VerticalMath.insertScratchpadMath('+')">+</button>
                            <button type="button" class="vm-quick-char-btn" onclick="VerticalMath.insertScratchpadMath('-')">-</button>
                            <button type="button" class="vm-quick-char-btn" onclick="VerticalMath.insertScratchpadMath('=')">=</button>
                            <button type="button" class="vm-quick-char-btn" onclick="VerticalMath.insertScratchpadMath('\n')">↵ سطر</button>
                        </div>
                        <div class="vm-scratchpad-actions">
                            <button type="button" class="vm-quick-calc-btn" onclick="VerticalMath.calculateScratchpad()" title="احسب ناتج المسألة المكتوبة فوراً">
                                <span>⚡</span> احسب الناتج
                            </button>
                            <button type="button" class="vm-tool-btn" onclick="VerticalMath.clearScratchpadText()" title="مسح النص">
                                <span>🗑️</span> مسح
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        bindInputEvents();
        if (state.scratchpadOpen) {
            scheduleVmTimer(initScratchpad, 60);
        }
    }

    // ============================================================
    // Render Individual Problem Card
    // ============================================================
    function renderProblemCard(problem, pIndex) {
        const s1 = String(problem.num1);
        const s2 = String(problem.num2);
        const numCols = problem.numCols;

        // Pad left with empty strings to match numCols
        const digits1 = s1.padStart(numCols, ' ').split('');
        const digits2 = s2.padStart(numCols, ' ').split('');

        const isAdd = problem.type === 'add';
        const opSymbol = isAdd ? '+' : '−';
        const opClass = isAdd ? 'plus-sign' : 'minus-sign';
        const cardBadge = isAdd ? 'جمع ➕' : 'طرح ➖';
        const badgeClass = isAdd ? 'badge-add' : 'badge-sub';

        return `
            <div class="vm-card ${problem.isCorrect ? 'solved-correct' : (problem.wrongCols.length > 0 ? 'has-error' : '')}" id="vm-card-${pIndex}">
                <div class="vm-card-header">
                    <span class="vm-card-badge ${badgeClass}">
                        <span>#${pIndex + 1}</span> ${cardBadge}
                    </span>
                    <div class="vm-card-actions">
                        <button class="vm-icon-btn" title="استمع للمسألة" onclick="VerticalMath.speakProblem(${pIndex})">
                            🔊
                        </button>
                        ${!isAdd ? `
                            <button class="vm-icon-btn" title="مساعدة: إظهار أرقام الاستلاف بالأعلى" onclick="VerticalMath.toggleTopBorrowHint(${pIndex})">
                                ✏️
                            </button>
                        ` : ''}
                        <button class="vm-icon-btn" title="شرح الحل خطوة بخطوة" onclick="VerticalMath.showSolutionModal(${pIndex})">
                            💡
                        </button>
                    </div>
                </div>

                <!-- The Vertical Math Board (Guaranteed Column Alignment Grid) -->
                <div class="vm-math-board">
                    <div class="vm-board-grid" style="--vm-cols: ${numCols};">
                        <!-- Column Place-Value Titles (Optional Guide) -->
                        ${state.showPlaceValues ? `
                            <div class="vm-columns-header">
                                ${digits1.map((_, i) => {
                                    const placeIdx = numCols - 1 - i;
                                    const pName = PLACE_NAMES[placeIdx]?.ar || '';
                                    return `<div class="vm-col-title">${pName}</div>`;
                                }).join('')}
                                <div class="vm-operator-cell empty" aria-hidden="true"></div>
                            </div>
                        ` : ''}

                        <!-- Regrouping / Carry & Borrow Row (صناديق الحمل والاستلاف بالأعلى) -->
                        <div class="vm-carries-row">
                            ${digits1.map((_, i) => {
                                const colIdx = numCols - 1 - i;
                                const isSub = !isAdd;
                                // For addition, ones column doesn't need carry box, keep empty slot for column alignment
                                if (!isSub && colIdx === 0) {
                                    return `<div class="vm-carry-box empty" aria-hidden="true"></div>`;
                                }
                                const val = problem.userCarries[colIdx] || '';
                                const placeholder = isSub ? '✏️' : '💭';
                                const maxLen = isSub ? '2' : '1';
                                return `
                                    <div class="vm-carry-box">
                                        <input type="text"
                                               class="vm-carry-input ${isSub ? 'borrow-mode' : ''} ${val ? 'has-val' : ''}"
                                               maxlength="${maxLen}"
                                               inputmode="numeric"
                                               placeholder="${placeholder}"
                                               value="${val}"
                                               id="vm-carry-${pIndex}-${colIdx}"
                                               data-pindex="${pIndex}"
                                               data-col="${colIdx}"
                                               data-type="carry"
                                               title="${isSub ? 'الرقم في الأعلى بعد الاستلاف' : 'الرقم المحمول'}"
                                               ${problem.isCorrect ? 'disabled' : ''}>
                                    </div>
                                `;
                            }).join('')}
                            <div class="vm-operator-cell empty" aria-hidden="true"></div>
                        </div>

                        <!-- Row 1: First Number (Top) + empty right operator slot -->
                        <div class="vm-number-row">
                            ${digits1.map(d => `
                                <div class="vm-digit-cell ${d === ' ' ? 'empty' : ''}">${d === ' ' ? '' : d}</div>
                            `).join('')}
                            <div class="vm-operator-cell empty" aria-hidden="true"></div>
                        </div>

                        <!-- Row 2: Second Number (Bottom) + OPERATOR ON THE RIGHT SIDE! -->
                        <div class="vm-number-row">
                            ${digits2.map(d => `
                                <div class="vm-digit-cell ${d === ' ' ? 'empty' : ''}">${d === ' ' ? '' : d}</div>
                            `).join('')}
                            <!-- CRITICAL USER REQUIREMENT: Plus sign on the RIGHT side! -->
                            <div class="vm-operator-cell ${opClass}">${opSymbol}</div>
                        </div>

                        <!-- Calculation Line Divider -->
                        <div class="vm-divider-bar"></div>

                        <!-- Row 3: Mirna's Answer Digit Inputs -->
                        <div class="vm-answer-row">
                            ${digits1.map((_, i) => {
                                const colIdx = numCols - 1 - i; // col 0 is rightmost (ones)
                                const val = problem.userDigits[colIdx] || '';
                                const isWrong = problem.wrongCols.includes(colIdx);
                                const isRight = problem.isCorrect;
                                let statusClass = '';
                                if (isRight) statusClass = 'input-correct';
                                else if (isWrong) statusClass = 'input-wrong';

                                return `
                                    <input type="text"
                                           class="vm-answer-input ${statusClass}"
                                           maxlength="1"
                                           inputmode="numeric"
                                           value="${val}"
                                           id="vm-input-${pIndex}-${colIdx}"
                                           data-pindex="${pIndex}"
                                           data-col="${colIdx}"
                                           data-type="answer"
                                           ${problem.isCorrect ? 'disabled' : ''}>
                                `;
                            }).join('')}
                            <div class="vm-operator-cell empty" aria-hidden="true"></div>
                        </div>
                    </div>
                </div>

                <!-- Footer & Verification Feedback -->
                <div class="vm-card-footer">
                    <button class="vm-verify-btn ${problem.isCorrect ? 'verified-btn' : ''}"
                            id="vm-verify-btn-${pIndex}"
                            onclick="VerticalMath.verifyProblem(${pIndex})">
                        ${problem.isCorrect ? '✓ إجابة صحيحة وممتازة!' : '✨ تحقق من الإجابة'}
                    </button>

                    <div class="vm-feedback-message ${problem.isCorrect ? 'success' : (problem.wrongCols.length > 0 ? 'error' : '')}" id="vm-feedback-${pIndex}">
                        ${problem.isCorrect ? `🎉 رائعة يا ميرنا! الناتج الصحيح هو: ${formatNumber(problem.answer)}` :
                          (problem.wrongCols.length > 0 ? 'راجعي الخانات المحددة باللون الأحمر مع إعادة التجميع 💪' : '')}
                    </div>

                    ${!problem.isCorrect ? `
                        <button class="vm-hint-btn" onclick="VerticalMath.showSolutionModal(${pIndex})">
                            <span>💡</span> شرح الحل خطوة بخطوة
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
    }

    // ============================================================
    // Input Event Listeners & Auto-Advancing Navigation
    // ============================================================
    function bindInputEvents() {
        const inputs = document.querySelectorAll('.vm-answer-input, .vm-carry-input');

        inputs.forEach(input => {
            // Focus tracker for active problem, column, and keypad
            input.addEventListener('focus', function() {
                state.activeInput = this;
                const pIndex = parseInt(this.dataset.pindex, 10);
                const colIdx = parseInt(this.dataset.col, 10);
                const isCarry = this.dataset.type === 'carry';
                updateKeypadHint(pIndex, colIdx, isCarry);
                this.select();
            });

            // Input typing handler: auto-advance to next column (RTL math flow: ones -> tens -> hundreds)
            input.addEventListener('input', function(e) {
                let val = normalizeDigits(this.value.trim());
                const pIndex = parseInt(this.dataset.pindex, 10);
                const colIdx = parseInt(this.dataset.col, 10);
                const isCarry = this.dataset.type === 'carry';
                const p = state.problems[pIndex];
                const isSub = p && p.type === 'subtract';

                if (isCarry) {
                    if (isSub) {
                        // Allow up to 2 digits for subtraction borrowing (e.g. 10, 16, 8, etc.)
                        val = val.replace(/[^0-9]/g, '').slice(0, 2);
                    } else {
                        // Single digit for addition carry
                        val = val.replace(/[^0-9]/g, '').slice(-1);
                    }
                    this.value = val;
                    p.userCarries[colIdx] = val;
                    if (val) this.classList.add('has-val');
                    else this.classList.remove('has-val');
                } else {
                    // Single digit for answer inputs
                    if (val.length > 1) {
                        val = val[val.length - 1];
                    }
                    if (!/^[0-9]$/.test(val)) {
                        val = '';
                    }
                    this.value = val;
                    p.userDigits[colIdx] = val;
                    this.classList.remove('input-wrong');

                    // If user typed a valid digit, auto-advance focus to next column to the left (colIdx + 1)
                    if (val !== '' && colIdx < p.numCols - 1) {
                        const nextInput = document.getElementById(`vm-input-${pIndex}-${colIdx + 1}`);
                        if (nextInput) nextInput.focus();
                    }
                }

                updateKeypadHint(pIndex, colIdx, isCarry);
            });

            // Keyboard navigation (Backspace, Arrows, Enter)
            input.addEventListener('keydown', function(e) {
                const pIndex = parseInt(this.dataset.pindex, 10);
                const colIdx = parseInt(this.dataset.col, 10);
                const isCarry = this.dataset.type === 'carry';
                const p = state.problems[pIndex];

                if (e.key === 'Backspace') {
                    if (this.value === '' && !isCarry && colIdx > 0) {
                        // Move back to the right (previous column calculated)
                        const prevInput = document.getElementById(`vm-input-${pIndex}-${colIdx - 1}`);
                        if (prevInput) {
                            prevInput.focus();
                            prevInput.value = '';
                            p.userDigits[colIdx - 1] = '';
                            updateKeypadHint(pIndex, colIdx - 1, false);
                        }
                    }
                } else if (e.key === 'ArrowLeft') {
                    // Left arrow moves to higher place value (colIdx + 1)
                    if (!isCarry && colIdx < p.numCols - 1) {
                        const nextInput = document.getElementById(`vm-input-${pIndex}-${colIdx + 1}`);
                        if (nextInput) nextInput.focus();
                    }
                } else if (e.key === 'ArrowRight') {
                    // Right arrow moves to lower place value (colIdx - 1)
                    if (!isCarry && colIdx > 0) {
                        const prevInput = document.getElementById(`vm-input-${pIndex}-${colIdx - 1}`);
                        if (prevInput) prevInput.focus();
                    }
                } else if (e.key === 'Enter') {
                    e.preventDefault();
                    verifyProblem(pIndex);
                }
            });
        });
    }

    // ============================================================
    // UI Helpers: Keypad Hint, Focus Next, Toasts & Counter
    // ============================================================
    function updateKeypadHint(pIndex, colIdx, isCarry) {
        const hintEl = document.getElementById('vm-focused-box-hint');
        const screenDigitEl = document.getElementById('vm-screen-digit');
        const placeName = PLACE_NAMES[colIdx]?.ar || `الخانة ${colIdx + 1}`;
        const p = state.problems[pIndex];
        const val = isCarry ? (p?.userCarries[colIdx] || '') : (p?.userDigits[colIdx] || '');

        if (hintEl) {
            hintEl.innerHTML = `المسألة #${pIndex + 1} · ${isCarry ? 'أعلى' : 'ناتج'} ${placeName}`;
        }
        if (screenDigitEl) {
            screenDigitEl.textContent = val || '_';
        }
    }

    function toggleKeypad() {
        state.showKeypad = !state.showKeypad;
        render();
        if (state.showKeypad) {
            showToolbarToast('🔢 تم تفعيل لوحة الأرقام للأطفال أسفل المسائل', 'info');
            scheduleVmTimer(() => {
                const panel = document.getElementById('vm-keypad-panel');
                if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 100);
        } else {
            showToolbarToast('تم إخفاء لوحة الأرقام. يمكنكِ الكتابة مباشرة من الكيبورد أو الشاشة 🌸', 'info');
        }
    }

    function focusNextUnsolved() {
        const unsolvedIdx = state.problems.findIndex(p => !p.isCorrect);
        const pIdx = unsolvedIdx !== -1 ? unsolvedIdx : 0;
        const cardEl = document.getElementById(`vm-card-${pIdx}`);
        if (cardEl) {
            cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            cardEl.classList.remove('pulse-highlight');
            void cardEl.offsetWidth;
            cardEl.classList.add('pulse-highlight');
        }

        const p = state.problems[pIdx];
        let targetCol = 0;
        if (p) {
            const emptyCol = p.userDigits.findIndex(d => d === '');
            if (emptyCol !== -1) targetCol = emptyCol;
        }

        const inp = document.getElementById(`vm-input-${pIdx}-${targetCol}`);
        if (inp) {
            inp.focus();
            state.activeInput = inp;
            updateKeypadHint(pIdx, targetCol, false);
        }
    }

    function showToolbarToast(msg, type = 'info') {
        const toast = document.getElementById('vm-toolbar-toast');
        if (!toast) return;
        toast.className = `vm-toolbar-toast show type-${type}`;
        toast.innerHTML = msg;
        clearTimeout(toast._timeout);
        toast._timeout = setTimeout(() => {
            toast.className = 'vm-toolbar-toast hidden';
        }, 3800);
    }

    function updateSolvedCounter() {
        const solved = state.problems.filter(prob => prob.isCorrect).length;
        const total = state.problems.length;
        const solvedEl = document.getElementById('vm-solved-count');
        const totalEl = document.getElementById('vm-total-count');
        const badgeEl = document.getElementById('vm-solved-badge');

        if (solvedEl) {
            solvedEl.textContent = solved;
            solvedEl.classList.remove('pop-anim');
            void solvedEl.offsetWidth;
            solvedEl.classList.add('pop-anim');
        }
        if (totalEl) totalEl.textContent = total;

        if (badgeEl) {
            if (solved === total && total > 0) {
                badgeEl.classList.add('all-done');
            } else {
                badgeEl.classList.remove('all-done');
            }
        }
    }

    // ============================================================
    // On-Screen Keypad Handler
    // ============================================================
    function handlePadKey(num) {
        if (!state.activeInput || !document.body.contains(state.activeInput)) {
            focusNextUnsolved();
        }

        if (!state.activeInput) return;

        const input = state.activeInput;
        const pIndex = parseInt(input.dataset.pindex, 10);
        const colIdx = parseInt(input.dataset.col, 10);
        const isCarry = input.dataset.type === 'carry';
        const p = state.problems[pIndex];

        // Animate digit in the Live Keypad Screen immediately
        const screenDigitEl = document.getElementById('vm-screen-digit');
        if (screenDigitEl) {
            screenDigitEl.textContent = num;
            screenDigitEl.classList.remove('pop-anim');
            void screenDigitEl.offsetWidth;
            screenDigitEl.classList.add('pop-anim');
        }

        // Soft tap sound
        try {
            Utils.playSound('click-sound');
        } catch(e) {}

        if (isCarry && p && p.type === 'subtract') {
            let cur = input.value || '';
            if (cur.length >= 2) cur = '';
            input.value = cur + num;
        } else {
            input.value = num;
        }

        input.dispatchEvent(new Event('input', { bubbles: true }));

        input.classList.remove('pop-anim');
        void input.offsetWidth;
        input.classList.add('pop-anim');
    }

    function handlePadBackspace() {
        if (!state.activeInput || !document.body.contains(state.activeInput)) {
            focusNextUnsolved();
        }
        if (!state.activeInput) return;

        const input = state.activeInput;
        const pIndex = parseInt(input.dataset.pindex, 10);
        const colIdx = parseInt(input.dataset.col, 10);
        const isCarry = input.dataset.type === 'carry';

        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));

        const screenDigitEl = document.getElementById('vm-screen-digit');
        if (screenDigitEl) screenDigitEl.textContent = '_';

        if (!isCarry && colIdx > 0) {
            const prevInput = document.getElementById(`vm-input-${pIndex}-${colIdx - 1}`);
            if (prevInput) prevInput.focus();
        }
    }

    function handlePadClearCard() {
        if (!state.activeInput || !document.body.contains(state.activeInput)) {
            focusNextUnsolved();
        }
        if (!state.activeInput) return;

        const pIndex = parseInt(state.activeInput.dataset.pindex, 10);
        const p = state.problems[pIndex];
        if (!p || p.isCorrect) return;

        p.userDigits = new Array(p.numCols).fill('');
        p.userCarries = new Array(p.numCols).fill('');
        p.wrongCols = [];

        // Clear DOM inputs
        for (let c = 0; c < p.numCols; c++) {
            const inp = document.getElementById(`vm-input-${pIndex}-${c}`);
            if (inp) {
                inp.value = '';
                inp.classList.remove('input-wrong');
            }
            const cinp = document.getElementById(`vm-carry-${pIndex}-${c}`);
            if (cinp) {
                cinp.value = '';
                cinp.classList.remove('has-val');
            }
        }
        const cardEl = document.getElementById(`vm-card-${pIndex}`);
        if (cardEl) cardEl.classList.remove('has-error');

        const fb = document.getElementById(`vm-feedback-${pIndex}`);
        if (fb) fb.innerHTML = '';

        // Refocus ones
        const ones = document.getElementById(`vm-input-${pIndex}-0`);
        if (ones) ones.focus();
        updateKeypadHint(pIndex, 0, false);
    }

    function handlePadVerifyCurrent() {
        if (!state.activeInput || !document.body.contains(state.activeInput)) {
            verifyAll();
            return;
        }
        const pIndex = parseInt(state.activeInput.dataset.pindex, 10);
        verifyProblem(pIndex);
    }

    // ============================================================
    // Verification Engine (تحقق من الإجابة)
    // ============================================================
    function verifyProblem(pIndex) {
        const p = state.problems[pIndex];
        if (!p || p.isCorrect) return;

        // 1. Sync from DOM inputs first!
        for (let c = 0; c < p.numCols; c++) {
            const inp = document.getElementById(`vm-input-${pIndex}-${c}`);
            if (inp) {
                p.userDigits[c] = normalizeDigits(inp.value.trim());
            }
            const carryInp = document.getElementById(`vm-carry-${pIndex}-${c}`);
            if (carryInp) {
                p.userCarries[c] = normalizeDigits(carryInp.value.trim());
            }
        }

        const isAllEmpty = p.userDigits.every(d => d === '');
        const cardEl = document.getElementById(`vm-card-${pIndex}`);
        const feedbackEl = document.getElementById(`vm-feedback-${pIndex}`);

        if (isAllEmpty) {
            if (cardEl) {
                cardEl.classList.remove('has-error');
                void cardEl.offsetWidth;
                cardEl.classList.add('has-error');
            }
            if (feedbackEl) {
                feedbackEl.className = 'vm-feedback-message warning';
                feedbackEl.innerHTML = '⚠️ يرجى كتابة أرقام الناتج في المربعات بالأسفل أولاً يا بطلة 🌸';
            }
            const ones = document.getElementById(`vm-input-${pIndex}-0`);
            if (ones) ones.focus();
            return;
        }

        // Build entered number from right to left
        let enteredStr = '';
        for (let c = p.numCols - 1; c >= 0; c--) {
            enteredStr += (p.userDigits[c] !== '' ? p.userDigits[c] : '0');
        }
        const userNum = parseInt(enteredStr, 10);
        const correctNum = p.answer;
        const correctStr = String(correctNum);

        // Check column by column to highlight errors
        const wrong = [];
        for (let c = 0; c < p.numCols; c++) {
            const expectedDigit = c < correctStr.length ? correctStr[correctStr.length - 1 - c] : '0';
            const userDigit = p.userDigits[c] || '';
            // If expected is '0' and user left it blank at the leading end, that's fine
            if (c >= correctStr.length && userDigit === '') {
                continue;
            }
            if (userDigit !== expectedDigit) {
                wrong.push(c);
            }
        }

        p.wrongCols = wrong;
        const verifyBtn = document.getElementById(`vm-verify-btn-${pIndex}`);

        if (userNum === correctNum && wrong.length === 0) {
            // SUCCESS!
            p.isCorrect = true;
            p.verified = true;

            // Audio & Confetti
            try { Utils.playSound('correct-sound'); } catch(e) {}
            try { Utils.triggerConfetti(); } catch(e) {}

            // Increment stars
            state.stars += 1;
            try { localStorage.setItem('verticalMath_stars', String(state.stars)); } catch (e) {}

            // Sync with global app math stars & rewards if available
            if (typeof app !== 'undefined') {
                if (app.mathState) {
                    app.mathState.stars = (app.mathState.stars || 0) + 1;
                    if (typeof Utils !== 'undefined' && Utils.storage) {
                        Utils.storage.set('mathStars', app.mathState.stars);
                    }
                }
                if (typeof app.addReward === 'function') {
                    app.addReward(1, 25);
                }
            }

            // Update DOM
            if (cardEl) {
                cardEl.classList.remove('has-error');
                cardEl.classList.add('solved-correct');
            }
            // Disable inputs & mark correct
            for (let c = 0; c < p.numCols; c++) {
                const inp = document.getElementById(`vm-input-${pIndex}-${c}`);
                if (inp) {
                    inp.classList.remove('input-wrong');
                    inp.classList.add('input-correct');
                    inp.disabled = true;
                }
            }
            if (verifyBtn) {
                verifyBtn.classList.add('verified-btn');
                verifyBtn.innerHTML = '✓ إجابة صحيحة وممتازة!';
            }
            if (feedbackEl) {
                feedbackEl.className = 'vm-feedback-message success';
                feedbackEl.innerHTML = `🎉 أحسنتِ يا ميرنا البطلة! الناتج الصحيح: ${formatNumber(correctNum)}`;
            }

            updateStarsDisplay();
            updateSolvedCounter();

            // Check if all problems solved
            const allSolved = state.problems.every(prob => prob.isCorrect);
            if (allSolved) {
                scheduleVmTimer(() => {
                    celebrateFullCompletion();
                }, 600);
            }
        } else {
            // INCORRECT
            p.isCorrect = false;
            try { Utils.playSound('wrong-sound'); } catch(e) {}

            if (cardEl) {
                cardEl.classList.remove('has-error');
                void cardEl.offsetWidth; // trigger reflow for animation restart
                cardEl.classList.add('has-error');
            }

            // Highlight wrong columns
            for (let c = 0; c < p.numCols; c++) {
                const inp = document.getElementById(`vm-input-${pIndex}-${c}`);
                if (inp) {
                    if (wrong.includes(c)) {
                        inp.classList.add('input-wrong');
                    } else {
                        inp.classList.remove('input-wrong');
                    }
                }
            }

            if (feedbackEl) {
                feedbackEl.className = 'vm-feedback-message error';
                const firstWrongPlace = PLACE_NAMES[wrong[0]]?.ar || 'المحددة';
                feedbackEl.innerHTML = `قريبة جداً يا بطلة! تحققي من خانة (${firstWrongPlace}) مع إعادة التجميع 💪`;
            }
            updateSolvedCounter();
        }
    }

    function verifyAll() {
        // Sync all problems from DOM first
        state.problems.forEach((p, pIndex) => {
            if (!p.isCorrect) {
                for (let c = 0; c < p.numCols; c++) {
                    const inp = document.getElementById(`vm-input-${pIndex}-${c}`);
                    if (inp) p.userDigits[c] = normalizeDigits(inp.value.trim());
                    const carryInp = document.getElementById(`vm-carry-${pIndex}-${c}`);
                    if (carryInp) p.userCarries[c] = normalizeDigits(carryInp.value.trim());
                }
            }
        });

        const anyEntered = state.problems.some(p => p.userDigits.some(d => d !== ''));
        if (!anyEntered) {
            showToolbarToast('✍️ اكتبي إجابات المسائل في المربعات أولاً يا بطلة ميرنا!', 'warning');
            focusNextUnsolved();
            return;
        }

        const btn = document.getElementById('vm-verify-all-btn');
        if (btn) {
            btn.innerHTML = '<span>⏳</span> جاري التحقق...';
            btn.disabled = true;
        }

        let newlySolved = 0;
        state.problems.forEach((p, idx) => {
            if (!p.isCorrect) {
                verifyProblem(idx);
                if (p.isCorrect) newlySolved++;
            }
        });

        updateSolvedCounter();

        scheduleVmTimer(() => {
            if (btn) {
                btn.innerHTML = '<span>🌟</span> التحقق من جميع المسائل';
                btn.disabled = false;
            }

            const totalSolved = state.problems.filter(p => p.isCorrect).length;
            const total = state.problems.length;

            if (totalSolved === total) {
                showToolbarToast(`🎉 مبارك يا ميرنا! تم حل جميع المسائل (${total}/${total}) بنجاح تام!`, 'success');
            } else {
                showToolbarToast(`تم حل ${totalSolved} من ${total}! راجعي المسائل المحددة بالأحمر 💪`, 'info');
                focusNextUnsolved();
            }
        }, 350);
    }

    function resetCurrentSheet() {
        loadProblemsForMode(state.mode);
        render();
    }

    function generateNewSet() {
        setMode('generator');
    }

    function updateStarsDisplay() {
        const starCounter = document.getElementById('vm-stars-counter');
        if (starCounter) {
            starCounter.innerHTML = `
                <span class="vm-star-icon ${state.stars >= 1 ? 'filled' : ''}">★</span>
                <span class="vm-star-icon ${state.stars >= 2 ? 'filled' : ''}">★</span>
                <span class="vm-star-icon ${state.stars >= 3 ? 'filled' : ''}">★</span>
                <span class="vm-stars-count">${state.stars} نجمة ⭐</span>
            `;
        }
    }

    function celebrateFullCompletion() {
        try {
            Utils.triggerConfetti();
            Utils.playSound('correct-sound');
        } catch(e) {}

        const modal = document.getElementById('feedback-modal');
        if (modal) {
            const iconEl = document.getElementById('feedback-icon');
            const titleEl = document.getElementById('feedback-title');
            const msgEl = document.getElementById('feedback-message');
            const btnEl = document.getElementById('feedback-btn');

            if (iconEl) iconEl.textContent = '🏆';
            if (titleEl) titleEl.textContent = 'مبارك يا ميرنا يا بطلة الرياضيات! 🌟';
            let modeTitle = 'الجمع والطرح مع إعادة التجميع والاستلاف!';
            if (state.mode === 'addition') modeTitle = 'الجمع الرأسي مع الحمل وإعادة التجميع!';
            else if (state.mode === 'subtraction') modeTitle = 'الطرح الرأسي مع الاستلاف وإعادة التجميع!';
            if (msgEl) msgEl.innerHTML = `لقد أتممتِ جميع مسائل ورقة العمل بنجاح تام، وأتقنتِ ${modeTitle} 🎓✨`;
            if (btnEl) {
                btnEl.textContent = 'رائع! تابعي التميز 👏';
                btnEl.onclick = () => {
                    modal.classList.add('hidden');
                };
            }
            modal.classList.remove('hidden');
        }
    }

    // ============================================================
    // Step-by-Step Walkthrough Modal
    // ============================================================
    function showSolutionModal(pIndex) {
        const p = state.problems[pIndex];
        if (!p) return;

        const modal = document.getElementById('vm-solution-modal');
        const container = document.getElementById('vm-modal-steps-container');
        if (!modal || !container) return;

        const steps = solveStepByStep(p.num1, p.num2, p.type);
        const opSymbol = p.type === 'add' ? '+' : '−';

        container.innerHTML = `
            <div style="background:#f1f5f9; padding:12px 18px; border-radius:14px; margin-bottom:16px; text-align:center;">
                <span style="font-weight:800; color:#334155;">المسألة #${pIndex + 1}: </span>
                <span style="font-size:1.3rem; font-weight:900; color:#1e3a8a; font-family:'Cairo', monospace; direction:ltr; display:inline-block;">
                    ${formatNumber(p.num1)} ${opSymbol} ${formatNumber(p.num2)} = ${formatNumber(p.answer)}
                </span>
            </div>

            ${p.type === 'subtract' && p.expectedTopValues && Object.keys(p.expectedTopValues).length > 0 ? `
                <div class="vm-top-summary-box">
                    <div class="vm-top-summary-title">
                        <span>✏️</span> الأرقام التي نضعها بالأعلى بعد الاستلاف:
                    </div>
                    <div class="vm-top-summary-chips">
                        ${Object.keys(p.expectedTopValues).sort((a,b) => b-a).map(col => `
                            <div class="vm-top-chip">
                                <span>${PLACE_NAMES[col]?.ar || ('الخانة ' + col)}:</span>
                                <strong style="font-size:1.15rem; color:#be123c;">${p.expectedTopValues[col]}</strong>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}

            ${steps.map((st, i) => `
                <div class="vm-step-card">
                    <div class="vm-step-header">
                        <span class="vm-step-place">
                            <span>📍</span> خانة ${st.placeName}
                        </span>
                        <span class="vm-step-badge">الخطوة ${i + 1}</span>
                    </div>
                    <div class="vm-step-math">${st.mathFormula}</div>
                    <div class="vm-step-desc">${st.desc}</div>
                </div>
            `).join('')}
        `;

        modal.classList.remove('hidden');
    }

    function toggleTopBorrowHint(pIndex) {
        const p = state.problems[pIndex];
        if (!p || !p.expectedTopValues) return;

        const cols = Object.keys(p.expectedTopValues);
        const isFilled = cols.every(col => p.userCarries[col] == p.expectedTopValues[col]);

        cols.forEach(col => {
            const val = isFilled ? '' : String(p.expectedTopValues[col]);
            p.userCarries[col] = val;
            const input = document.getElementById(`vm-carry-${pIndex}-${col}`);
            if (input) {
                input.value = val;
                if (val) input.classList.add('has-val');
                else input.classList.remove('has-val');
            }
        });

        const feedbackEl = document.getElementById(`vm-feedback-${pIndex}`);
        if (feedbackEl && !p.isCorrect) {
            feedbackEl.className = 'vm-feedback-message';
            feedbackEl.style.color = '#be123c';
            feedbackEl.innerHTML = isFilled ? '' : '💡 تم وضع أرقام الاستلاف بالأعلى لمساعدتكِ يا بطلة!';
        }
    }

    function closeModal() {
        const modal = document.getElementById('vm-solution-modal');
        if (modal) modal.classList.add('hidden');
    }

    function closeModalOnBackdrop(e) {
        if (e.target.id === 'vm-solution-modal') {
            closeModal();
        }
    }

    // ============================================================
    // Speech Synthesis: Audio Read Aloud
    // ============================================================
    function speakProblem(pIndex) {
        const p = state.problems[pIndex];
        if (!p) return;

        if (!('speechSynthesis' in window)) {
            alert("خاصية الصوت غير مدعومة في متصفحك");
            return;
        }

        window.speechSynthesis.cancel();

        const opWord = p.type === 'add' ? 'زائد' : 'ناقص';
        const text = `${p.num1} ${opWord} ${p.num2}`;

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'ar-SA';
        utterance.rate = 0.85; // pleasant child-friendly speed
        utterance.pitch = 1.1;

        // Try selecting Arabic voice if available
        const voices = window.speechSynthesis.getVoices();
        const arVoice = voices.find(v => v.lang.startsWith('ar'));
        if (arVoice) utterance.voice = arVoice;

        window.speechSynthesis.speak(utterance);
    }

    // ============================================================
    // Scratchpad Canvas (المسوّدة السحرية)
    // ============================================================
    function initScratchpad() {
        const canvas = document.getElementById('vm-canvas');
        if (!canvas) return;
        const container = document.getElementById('vm-canvas-container');
        if (!container) return;

        const modal = document.getElementById('vm-scratchpad');
        if (modal && modal.classList.contains('hidden')) return;

        const rect = container.getBoundingClientRect();
        const width = rect.width > 50 ? Math.round(rect.width) : 410;
        const height = rect.height > 50 ? Math.round(rect.height) : 250;
        const dpr = window.devicePixelRatio || 1;

        // If canvas already has drawings, keep a snapshot to avoid wiping on re-init
        let savedCanvas = null;
        if (canvas.width > 0 && canvas.height > 0) {
            try {
                savedCanvas = document.createElement('canvas');
                savedCanvas.width = canvas.width;
                savedCanvas.height = canvas.height;
                const sCtx = savedCanvas.getContext('2d');
                sCtx.drawImage(canvas, 0, 0);
            } catch (err) {}
        }

        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';

        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        scratchpad.canvas = canvas;
        scratchpad.ctx = ctx;

        if (savedCanvas) {
            try {
                ctx.drawImage(savedCanvas, 0, 0, width, height);
            } catch (err) {}
        }

        setupScratchpadEvents(canvas);
    }

    function setupScratchpadEvents(canvas) {
        let isDrawing = false;
        let lastX = 0;
        let lastY = 0;

        function getCoords(e) {
            const rect = canvas.getBoundingClientRect();
            let clientX = e.clientX;
            let clientY = e.clientY;

            if (e.touches && e.touches.length > 0) {
                clientX = e.touches[0].clientX;
                clientY = e.touches[0].clientY;
            } else if (e.changedTouches && e.changedTouches.length > 0) {
                clientX = e.changedTouches[0].clientX;
                clientY = e.changedTouches[0].clientY;
            }

            return {
                x: clientX - rect.left,
                y: clientY - rect.top
            };
        }

        function onStart(e) {
            if (e.button !== undefined && e.button !== 0) return;
            isDrawing = true;
            try { canvas.setPointerCapture(e.pointerId); } catch (err) {}

            const pos = getCoords(e);
            lastX = pos.x;
            lastY = pos.y;

            const ctx = scratchpad.ctx;
            if (!ctx) return;

            const isEraser = scratchpad.isEraser;
            ctx.beginPath();
            ctx.strokeStyle = isEraser ? '#fefce8' : scratchpad.color;
            ctx.fillStyle = isEraser ? '#fefce8' : scratchpad.color;
            ctx.lineWidth = isEraser ? 22 : scratchpad.lineWidth;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.arc(pos.x, pos.y, isEraser ? 11 : scratchpad.lineWidth / 2, 0, Math.PI * 2);
            ctx.fill();
        }

        function onMove(e) {
            if (!isDrawing) return;
            const pos = getCoords(e);
            const ctx = scratchpad.ctx;
            if (!ctx) return;

            const isEraser = scratchpad.isEraser;
            ctx.beginPath();
            ctx.strokeStyle = isEraser ? '#fefce8' : scratchpad.color;
            ctx.fillStyle = isEraser ? '#fefce8' : scratchpad.color;
            ctx.lineWidth = isEraser ? 22 : scratchpad.lineWidth;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.moveTo(lastX, lastY);
            ctx.lineTo(pos.x, pos.y);
            ctx.stroke();

            lastX = pos.x;
            lastY = pos.y;
        }

        function onEnd(e) {
            if (!isDrawing) return;
            isDrawing = false;
            try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
            if (scratchpad.ctx) scratchpad.ctx.closePath();
        }

        // Pointer Events (Mouse, Stylus, Apple Pencil)
        canvas.onpointerdown = onStart;
        canvas.onpointermove = onMove;
        canvas.onpointerup = onEnd;
        canvas.onpointercancel = onEnd;

        // Touch Events fallback only when PointerEvent is unavailable (avoids duplicate strokes on touch devices)
        if (typeof window === 'undefined' || !('PointerEvent' in window)) {
            canvas.ontouchstart = (e) => { e.preventDefault(); onStart(e); };
            canvas.ontouchmove = (e) => { e.preventDefault(); onMove(e); };
            canvas.ontouchend = (e) => { e.preventDefault(); onEnd(e); };
        }
    }

    function toggleScratchpad() {
        state.scratchpadOpen = !state.scratchpadOpen;
        const el = document.getElementById('vm-scratchpad');
        const topBtn = document.getElementById('vm-top-scratchpad-btn');
        if (el) {
            if (state.scratchpadOpen) {
                el.classList.remove('hidden');
                if (topBtn) topBtn.classList.add('active');
                if (scratchpad.mode === 'draw') {
                    scheduleVmTimer(initScratchpad, 50);
                } else {
                    const ta = document.getElementById('vm-scratchpad-textarea');
                    if (ta) scheduleVmTimer(() => ta.focus(), 60);
                }
            } else {
                el.classList.add('hidden');
                if (topBtn) topBtn.classList.remove('active');
            }
        }
    }

    function setScratchpadMode(mode) {
        scratchpad.mode = mode;
        const canvasWrap = document.getElementById('vm-canvas-container');
        const textWrap = document.getElementById('vm-scratchpad-text-container');
        const drawTools = document.getElementById('vm-draw-tools');
        const typeTools = document.getElementById('vm-type-tools');
        const tabs = document.querySelectorAll('.vm-sp-tab');

        if (mode === 'draw') {
            if (canvasWrap) canvasWrap.classList.remove('hidden');
            if (textWrap) textWrap.classList.add('hidden');
            if (drawTools) drawTools.classList.remove('hidden');
            if (typeTools) typeTools.classList.add('hidden');
            tabs.forEach((t, i) => {
                if (i === 0) t.classList.add('active'); else t.classList.remove('active');
            });
            scheduleVmTimer(initScratchpad, 40);
        } else {
            if (canvasWrap) canvasWrap.classList.add('hidden');
            if (textWrap) textWrap.classList.remove('hidden');
            if (drawTools) drawTools.classList.add('hidden');
            if (typeTools) typeTools.classList.remove('hidden');
            tabs.forEach((t, i) => {
                if (i === 1) t.classList.add('active'); else t.classList.remove('active');
            });
            const ta = document.getElementById('vm-scratchpad-textarea');
            if (ta) {
                ta.focus();
                const len = ta.value.length;
                ta.setSelectionRange(len, len);
            }
        }
    }

    function handleScratchpadTextInput(val) {
        state.scratchpadText = val;
    }

    function insertScratchpadMath(char) {
        const textarea = document.getElementById('vm-scratchpad-textarea');
        if (!textarea) return;
        const start = textarea.selectionStart ?? textarea.value.length;
        const end = textarea.selectionEnd ?? textarea.value.length;
        const val = textarea.value;
        textarea.value = val.substring(0, start) + char + val.substring(end);
        textarea.selectionStart = textarea.selectionEnd = start + char.length;
        textarea.focus();
        state.scratchpadText = textarea.value;
    }

    function safeEvaluateArithmetic(expr) {
        const raw = String(expr || '').trim();
        if (!raw || !/^[\d+\-*/().\s]+$/.test(raw)) return NaN;
        const tokens = raw.match(/\d+(?:\.\d+)?|[+\-*/()]/g);
        if (!tokens || !tokens.length) return NaN;
        let pos = 0;
        function parseExpr() {
            let val = parseTerm();
            while (pos < tokens.length && (tokens[pos] === '+' || tokens[pos] === '-')) {
                const op = tokens[pos++];
                const rhs = parseTerm();
                val = op === '+' ? val + rhs : val - rhs;
            }
            return val;
        }
        function parseTerm() {
            let val = parseFactor();
            while (pos < tokens.length && (tokens[pos] === '*' || tokens[pos] === '/')) {
                const op = tokens[pos++];
                const rhs = parseFactor();
                val = op === '*' ? val * rhs : (rhs === 0 ? NaN : val / rhs);
            }
            return val;
        }
        function parseFactor() {
            const tok = tokens[pos];
            if (tok === '+') { pos++; return parseFactor(); }
            if (tok === '-') { pos++; return -parseFactor(); }
            if (tok === '(') {
                pos++;
                const val = parseExpr();
                if (tokens[pos] !== ')') return NaN;
                pos++;
                return val;
            }
            if (tok && /^\d/.test(tok)) {
                pos++;
                return Number(tok);
            }
            return NaN;
        }
        const result = parseExpr();
        return pos === tokens.length ? result : NaN;
    }

    function calculateScratchpad() {
        const textarea = document.getElementById('vm-scratchpad-textarea');
        if (!textarea) return;
        let text = textarea.value.trim();
        if (!text) {
            textarea.value = "125 + 340";
            text = textarea.value;
        }
        const lines = text.split('\n');
        const lastLine = lines[lines.length - 1];
        const cleaned = lastLine.replace(/[^\d+\-*/.()]/g, '');
        if (cleaned) {
            const res = safeEvaluateArithmetic(cleaned);
            if (!isNaN(res) && isFinite(res)) {
                textarea.value += `\n= ${res.toLocaleString('en-US')}`;
                textarea.scrollTop = textarea.scrollHeight;
                state.scratchpadText = textarea.value;
            }
        }
    }

    function clearScratchpadText() {
        const textarea = document.getElementById('vm-scratchpad-textarea');
        if (textarea) {
            textarea.value = '';
            state.scratchpadText = '';
            textarea.focus();
        }
    }

    function setPenColor(color, dotEl) {
        scratchpad.color = color;
        scratchpad.isEraser = false;
        document.querySelectorAll('#vm-draw-tools .vm-color-dot').forEach(d => d.classList.remove('active'));
        if (dotEl) dotEl.classList.add('active');
        const eraserBtn = document.getElementById('vm-eraser-btn');
        if (eraserBtn) eraserBtn.classList.remove('active');
    }

    function toggleEraser() {
        scratchpad.isEraser = !scratchpad.isEraser;
        const eraserBtn = document.getElementById('vm-eraser-btn');
        if (eraserBtn) {
            if (scratchpad.isEraser) {
                eraserBtn.classList.add('active');
                document.querySelectorAll('#vm-draw-tools .vm-color-dot').forEach(d => d.classList.remove('active'));
            } else {
                eraserBtn.classList.remove('active');
            }
        }
    }

    function clearCanvas() {
        if (!scratchpad.canvas || !scratchpad.ctx) {
            initScratchpad();
        }
        if (!scratchpad.canvas || !scratchpad.ctx) return;
        const canvas = scratchpad.canvas;
        const ctx = scratchpad.ctx;
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
    }

    function togglePlaceValues() {
        state.showPlaceValues = !state.showPlaceValues;
        render();
    }

    function updateName(name) {
        state.userName = name;
        localStorage.setItem('mirna_name', name);
    }

    // ============================================================
    // Interactive Animated Demo Functions (مختبر الشرح التفاعلي)
    // ============================================================
    function openDemo(type) {
        state.mode = 'demo';
        demoState.type = type || 'add';
        demoState.stepIndex = 0;
        if (demoState.timer) {
            clearInterval(demoState.timer);
            demoState.timer = null;
            demoState.isPlaying = false;
        }
        render();
        if (demoState.speechEnabled) {
            scheduleVmTimer(speakDemoCurrentStep, 400);
        }
    }

    function setDemoType(type) {
        demoState.type = type;
        demoState.stepIndex = 0;
        if (demoState.timer) {
            clearInterval(demoState.timer);
            demoState.timer = null;
            demoState.isPlaying = false;
        }
        render();
        if (demoState.speechEnabled) {
            scheduleVmTimer(speakDemoCurrentStep, 400);
        }
    }

    function setDemoStep(stepIdx) {
        const demo = DEMO_DATA[demoState.type];
        if (stepIdx < 0 || stepIdx >= demo.steps.length) return;
        demoState.stepIndex = stepIdx;
        render();
        if (demoState.speechEnabled) {
            scheduleVmTimer(speakDemoCurrentStep, 300);
        }
    }

    function nextDemoStep() {
        const demo = DEMO_DATA[demoState.type];
        if (demoState.stepIndex < demo.steps.length - 1) {
            setDemoStep(demoState.stepIndex + 1);
        } else {
            if (demoState.timer) {
                clearInterval(demoState.timer);
                demoState.timer = null;
                demoState.isPlaying = false;
                render();
            }
        }
    }

    function prevDemoStep() {
        if (demoState.stepIndex > 0) {
            setDemoStep(demoState.stepIndex - 1);
        }
    }

    function toggleDemoPlay() {
        if (demoState.isPlaying) {
            if (demoState.timer) {
                clearInterval(demoState.timer);
                demoState.timer = null;
            }
            demoState.isPlaying = false;
            render();
        } else {
            const demo = DEMO_DATA[demoState.type];
            if (demoState.stepIndex >= demo.steps.length - 1) {
                demoState.stepIndex = 0;
            }
            demoState.isPlaying = true;
            render();
            if (demoState.speechEnabled) {
                speakDemoCurrentStep();
            }
            demoState.timer = setInterval(() => {
                const d = DEMO_DATA[demoState.type];
                if (demoState.stepIndex < d.steps.length - 1) {
                    demoState.stepIndex++;
                    render();
                    if (demoState.speechEnabled) {
                        speakDemoCurrentStep();
                    }
                } else {
                    clearInterval(demoState.timer);
                    demoState.timer = null;
                    demoState.isPlaying = false;
                    render();
                }
            }, 5500);
        }
    }

    function replayDemo() {
        if (demoState.timer) {
            clearInterval(demoState.timer);
            demoState.timer = null;
            demoState.isPlaying = false;
        }
        setDemoStep(0);
    }

    function toggleDemoVoice() {
        demoState.speechEnabled = !demoState.speechEnabled;
        if (!demoState.speechEnabled && window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
        render();
        if (demoState.speechEnabled) {
            speakDemoCurrentStep();
        }
    }

    function speakDemoCurrentStep() {
        if (!('speechSynthesis' in window)) return;
        const demo = DEMO_DATA[demoState.type];
        const currentStep = demo.steps[demoState.stepIndex];
        if (!currentStep || !currentStep.speech) return;

        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(currentStep.speech);
        utterance.lang = 'ar-SA';
        utterance.rate = 0.88;
        utterance.pitch = 1.1;

        const voices = window.speechSynthesis.getVoices();
        const arVoice = voices.find(v => v.lang.startsWith('ar'));
        if (arVoice) utterance.voice = arVoice;

        window.speechSynthesis.speak(utterance);
    }

    function renderManipulativeVisual(step, type) {
        if (step.colIndex === -1) {
            return `
                <div class="vm-visual-flow" style="justify-content:center; text-align:center;">
                    <span class="vm-visual-bundle" style="background:#dcfce7; border-color:#22c55e; color:#15803d; font-size:1.15rem;">
                        🎉 اكتملت جميع المنازل بنجاح وتطابقت كل الحزم العشرية بدقة!
                    </span>
                </div>
            `;
        }

        if (type === 'add') {
            const itemType = step.physicalItems ? step.physicalItems.type : 'cubes';
            const itemEmoji = itemType === 'rods' ? '📏' : (itemType === 'flats' ? '🟫' : '🟦');
            return `
                <div class="vm-visual-flow">
                    <div class="vm-visual-group">
                        <span>القطع في هذه الخانة:</span>
                        <strong style="color:#2563eb; font-size:1.15rem;">${step.physicalItems.total} قطع</strong>
                    </div>
                    <span class="vm-visual-arrow">➔</span>
                    <div class="vm-visual-bundle">
                        <span>🌟 ١٠ قطع اندمجت وصنعت:</span>
                        <strong>حزمة واحدة (+1) تطير للخانة التالية 🚀</strong>
                    </div>
                    <span class="vm-visual-arrow">➔</span>
                    <div class="vm-visual-group" style="background:#ecfdf5; border-color:#86efac; color:#15803d;">
                        <span>تبقى في الخانة:</span>
                        <strong style="font-size:1.2rem;">${step.keepDigit} ${itemEmoji}</strong>
                    </div>
                </div>
            `;
        } else {
            return `
                <div class="vm-visual-flow">
                    <div class="vm-visual-group" style="background:#fff1f2; border-color:#fecdd3; color:#be123c;">
                        <span>⚠️ المشكلة:</span>
                        <strong>${step.problemAlert || 'القطع غير كافية للطرح'}</strong>
                    </div>
                    <span class="vm-visual-arrow">➔</span>
                    <div class="vm-visual-bundle" style="background:#fdf4ff; border-color:#d8b4fe; color:#7e22ce;">
                        <span>🔓 تفكيك حزمة واحدة من ${step.lenderCol !== undefined ? (PLACE_NAMES[step.lenderCol]?.ar || 'الخانة المجاورة') : 'الخانة المجاورة'}:</span>
                        <strong>أصبحت ١٠ قطع صغيرة تنضم للخانة (+10) 📦</strong>
                    </div>
                    <span class="vm-visual-arrow">➔</span>
                    <div class="vm-visual-group" style="background:#ecfdf5; border-color:#86efac; color:#15803d;">
                        <span>بعد الطرح:</span>
                        <strong>تبقى ${step.keepDigit} قطع في الناتج! 🎯</strong>
                    </div>
                </div>
            `;
        }
    }

    function renderInteractiveDemo() {
        const demo = DEMO_DATA[demoState.type];
        const currentStep = demo.steps[demoState.stepIndex] || demo.steps[0];
        const isFinished = demoState.stepIndex === demo.steps.length - 1;
        const s1 = String(demo.num1);
        const s2 = String(demo.num2);
        const numCols = demo.numCols;
        const digits1 = s1.padStart(numCols, ' ').split('');
        const digits2 = s2.padStart(numCols, ' ').split('');

        const answerDigits = new Array(numCols).fill('');
        const shownCarries = new Array(numCols).fill('');
        const topValues = new Array(numCols).fill(null);
        const slashedOriginals = new Array(numCols).fill(false);

        if (demo.type === 'add') {
            for (let i = 0; i <= demoState.stepIndex && i < demo.steps.length - 1; i++) {
                const st = demo.steps[i];
                answerDigits[st.colIndex] = st.keepDigit;
                if (st.carryOut > 0 && st.carryTo !== null) {
                    shownCarries[st.carryTo] = st.carryOut;
                }
            }
            if (isFinished) {
                String(demo.answer).padStart(numCols, ' ').split('').forEach((d, idx) => {
                    answerDigits[numCols - 1 - idx] = d;
                });
            }
        } else {
            for (let i = 0; i <= demoState.stepIndex && i < demo.steps.length - 1; i++) {
                const st = demo.steps[i];
                answerDigits[st.colIndex] = st.keepDigit;
                if (st.lenderCol !== undefined) {
                    slashedOriginals[st.lenderCol] = true;
                    topValues[st.lenderCol] = st.lenderNew;
                }
                if (st.borrowerNew !== undefined) {
                    slashedOriginals[st.colIndex] = true;
                    topValues[st.colIndex] = st.borrowerNew;
                }
            }
            if (isFinished) {
                String(demo.answer).padStart(numCols, ' ').split('').forEach((d, idx) => {
                    answerDigits[numCols - 1 - idx] = d;
                });
            }
        }

        return `
            <div class="vm-demo-container">
                <!-- Type Switcher -->
                <div class="vm-demo-type-bar">
                    <button type="button" class="vm-demo-type-btn add-btn ${demoState.type === 'add' ? 'active' : ''}" onclick="VerticalMath.setDemoType('add')">
                        <span>➕</span> مثال الجمع مع إعادة التجميع (الحمل)
                    </button>
                    <button type="button" class="vm-demo-type-btn sub-btn ${demoState.type === 'subtract' ? 'active' : ''}" onclick="VerticalMath.setDemoType('subtract')">
                        <span>➖</span> مثال الطرح مع إعادة التجميع (الاستلاف)
                    </button>
                </div>

                <!-- Main Demo Card -->
                <div class="vm-demo-card">
                    <div class="vm-demo-header">
                        <div class="vm-demo-title-info">
                            <span class="vm-demo-badge">${demo.type === 'add' ? 'شرح الجمع بالحمل 💡' : 'شرح الطرح بالاستلاف 💡'}</span>
                            <h2 class="vm-demo-title">${demo.title}</h2>
                            <p class="vm-demo-subtitle">${demo.subtitle}</p>
                        </div>
                        <div class="vm-demo-header-actions">
                            <button type="button" class="vm-voice-btn ${demoState.speechEnabled ? 'voice-on' : 'voice-off'}" onclick="VerticalMath.toggleDemoVoice()" title="تفعيل أو كتم الصوت">
                                ${demoState.speechEnabled ? '🔊 الصوت مفعّل' : '🔇 الصوت مكتوم'}
                            </button>
                        </div>
                    </div>

                    <!-- Stepper Dots -->
                    <div class="vm-demo-stepper">
                        ${demo.steps.map((st, sIdx) => {
                            const stepLabels = ['الآحاد', 'العشرات', 'المئات', 'الألوف', 'عشرات الألوف', 'مئات الألوف', 'الناتج'];
                            const label = stepLabels[sIdx] || 'الناتج';
                            return `
                            <button type="button" class="vm-step-dot ${demoState.stepIndex === sIdx ? 'active' : (demoState.stepIndex > sIdx ? 'completed' : '')}" onclick="VerticalMath.setDemoStep(${sIdx})" title="الخطوة ${sIdx + 1}: ${st.placeName}">
                                <span class="dot-num">${sIdx < demo.steps.length - 1 ? (sIdx + 1) : '🏆'}</span>
                                <span class="dot-label">${label}</span>
                            </button>
                            `;
                        }).join('')}
                    </div>

                    <!-- The Interactive Math Board -->
                    <div class="vm-demo-board-wrapper">
                        <div class="vm-demo-board">
                            <!-- Place Value Header Row -->
                            <div class="vm-demo-row row-places">
                                <div class="vm-demo-cell cell-op-spacer"></div>
                                ${digits1.map((_, i) => {
                                    const colIdx = numCols - 1 - i;
                                    const pInfo = PLACE_NAMES[colIdx];
                                    const isActive = currentStep.colIndex === colIdx;
                                    return `<div class="vm-demo-cell cell-place ${isActive ? 'active-col' : ''}">
                                        <span class="place-tag ${pInfo.tag}">${pInfo.ar}</span>
                                        ${isActive ? '<span class="active-col-indicator">⬇️ الخانة الحالية</span>' : ''}
                                    </div>`;
                                }).join('')}
                            </div>

                            <!-- Top Carry / Borrow Row -->
                            <div class="vm-demo-row row-top-regroup">
                                <div class="vm-demo-cell cell-op-spacer"></div>
                                ${digits1.map((_, i) => {
                                    const colIdx = numCols - 1 - i;
                                    const isActive = currentStep.colIndex === colIdx;
                                    if (demo.type === 'add') {
                                        const carryVal = shownCarries[colIdx];
                                        const isNewCarry = currentStep.carryTo === colIdx;
                                        return `<div class="vm-demo-cell cell-carry ${isActive ? 'active-col' : ''}">
                                            ${carryVal ? `<span class="demo-carry-circle ${isNewCarry ? 'fly-in' : ''}">+${carryVal}</span>` : ''}
                                        </div>`;
                                    } else {
                                        const topVal = topValues[colIdx];
                                        const isLender = currentStep.lenderCol === colIdx;
                                        const isBorrower = currentStep.colIndex === colIdx && currentStep.borrowerNew !== undefined;
                                        return `<div class="vm-demo-cell cell-borrow ${isActive ? 'active-col' : ''}">
                                            ${topVal !== null ? `<span class="demo-borrow-pill ${isBorrower ? 'borrower-pop' : ''} ${isLender ? 'lender-pulse' : ''}">${topVal}</span>` : ''}
                                        </div>`;
                                    }
                                }).join('')}
                            </div>

                            <!-- First Number Row -->
                            <div class="vm-demo-row row-num1">
                                <div class="vm-demo-cell cell-op-spacer"></div>
                                ${digits1.map((d, i) => {
                                    const colIdx = numCols - 1 - i;
                                    const isActive = currentStep.colIndex === colIdx;
                                    const isSlashed = demo.type === 'subtract' && slashedOriginals[colIdx];
                                    return `<div class="vm-demo-cell cell-digit ${isActive ? 'active-digit' : ''}">
                                        ${isSlashed ? `<span class="slashed-digit">${d}</span>` : `<span class="normal-digit">${d}</span>`}
                                    </div>`;
                                }).join('')}
                            </div>

                            <!-- Second Number Row (with operator on the right) -->
                            <div class="vm-demo-row row-num2">
                                <div class="vm-demo-cell cell-operator ${demo.type === 'add' ? 'op-add' : 'op-sub'}">
                                    ${demo.type === 'add' ? '+' : '−'}
                                </div>
                                ${digits2.map((d, i) => {
                                    const colIdx = numCols - 1 - i;
                                    const isActive = currentStep.colIndex === colIdx;
                                    return `<div class="vm-demo-cell cell-digit ${isActive ? 'active-digit' : ''}">
                                        <span>${d.trim() || ''}</span>
                                    </div>`;
                                }).join('')}
                            </div>

                            <!-- Result Row Under Horizontal Bar -->
                            <div class="vm-demo-row row-result">
                                <div class="vm-demo-cell cell-op-spacer"></div>
                                ${digits1.map((_, i) => {
                                    const colIdx = numCols - 1 - i;
                                    const digitVal = answerDigits[colIdx];
                                    const isCurrentResult = currentStep.colIndex === colIdx && digitVal !== '';
                                    const isActive = currentStep.colIndex === colIdx;
                                    return `<div class="vm-demo-cell cell-result-digit ${isActive ? 'active-col' : ''}">
                                        ${digitVal !== '' ? `<span class="res-num ${isCurrentResult ? 'pop-result' : ''}">${digitVal}</span>` : '<span class="empty-res">·</span>'}
                                    </div>`;
                                }).join('')}
                            </div>
                        </div>
                    </div>

                    <!-- Dynamic Rule & Math Process Box -->
                    <div class="vm-demo-explanation-box">
                        <div class="vm-explain-header">
                            <span class="vm-explain-place-badge" style="background:${currentStep.placeColor}; color:white;">
                                ${currentStep.placeName}
                            </span>
                            <span class="vm-explain-equation">${currentStep.equation}</span>
                            <button type="button" class="vm-speak-step-btn" onclick="VerticalMath.speakDemoCurrentStep()" title="استمع للشرح">
                                🔊 استمع للشرح
                            </button>
                        </div>
                        ${currentStep.problemAlert ? `
                            <div class="vm-explain-alert">
                                <span>⚠️</span> ${currentStep.problemAlert}
                            </div>
                        ` : ''}
                        <div class="vm-explain-text">
                            ${currentStep.explanation}
                        </div>
                    </div>

                    <!-- Realistic Physical Manipulatives Box -->
                    <div class="vm-demo-manipulatives-box">
                        <div class="vm-manip-title">
                            <span>🧱</span> التمثيل الحسي الواقعي (كيف تتحرك الحزم والقطع بالواقع):
                        </div>
                        <div class="vm-manip-content">
                            ${renderManipulativeVisual(currentStep, demo.type)}
                        </div>
                        <div class="vm-manip-subtext">
                            ${currentStep.physicalText || ''}
                        </div>
                    </div>

                    <!-- Interactive Control Bar -->
                    <div class="vm-demo-controls-bar">
                        <button type="button" class="vm-ctrl-btn prev-btn" onclick="VerticalMath.prevDemoStep()" ${demoState.stepIndex === 0 ? 'disabled' : ''}>
                            <span>➡️</span> الخطوة السابقة
                        </button>
                        <button type="button" class="vm-ctrl-btn play-btn ${demoState.isPlaying ? 'playing' : ''}" onclick="VerticalMath.toggleDemoPlay()">
                            ${demoState.isPlaying ? '<span>⏸️</span> إيقاف مؤقت' : '<span>▶️</span> تشغيل تلقائي'}
                        </button>
                        <button type="button" class="vm-ctrl-btn next-btn" onclick="VerticalMath.nextDemoStep()" ${isFinished ? 'disabled' : ''}>
                            الخطوة التالية <span>⬅️</span>
                        </button>
                        <button type="button" class="vm-ctrl-btn replay-btn" onclick="VerticalMath.replayDemo()">
                            <span>🔁</span> إعادة من البداية
                        </button>
                        <button type="button" class="vm-ctrl-btn practice-btn" onclick="VerticalMath.setMode('${demo.type === 'add' ? 'addition' : 'subtraction'}')">
                            <span>✍️</span> ابدئي حل التمارين الآن ←
                        </button>
                    </div>
                </div>
            </div>
        `;
    }



    // Public API
    return {
        init,
        cleanup,
        setMode,
        verifyProblem,
        verifyAll,
        resetCurrentSheet,
        generateNewSet,
        showSolutionModal,
        closeModal,
        closeModalOnBackdrop,
        speakProblem,
        toggleScratchpad,
        setScratchpadMode,
        handleScratchpadTextInput,
        insertScratchpadMath,
        calculateScratchpad,
        clearScratchpadText,
        setPenColor,
        toggleEraser,
        clearCanvas,
        togglePlaceValues,
        updateName,
        handlePadKey,
        handlePadBackspace,
        handlePadClearCard,
        handlePadVerifyCurrent,
        toggleTopBorrowHint,
        toggleKeypad,
        focusNextUnsolved,
        updateSolvedCounter,
        openDemo,
        setDemoType,
        setDemoStep,
        nextDemoStep,
        prevDemoStep,
        toggleDemoPlay,
        replayDemo,
        toggleDemoVoice,
        speakDemoCurrentStep,
        _generateDynamicProblem: generateDynamicProblem,
        _safeEvaluateArithmetic: safeEvaluateArithmetic
    };

})();
