/* ==========================================================================
   Mirna's Light & Paper Geometry Adventure (مغامرة النور والورق)
   Zero-text-wall, voice-first interactive game world built for a 9-year-old
   who is still growing confident in Arabic reading — covering 100% of both
   Grade 3 Geometry Exam Worksheets (35/35 points) in 1–2 days of joyful play.
   ========================================================================== */

(function (globalScope) {
    'use strict';

    const STORAGE_KEY = 'mirna_geometry_atelier_v1';

    // ── 1. EXACT WORKSHEET CURRICULUM DATA (35 POINTS TOTAL) ────────────────

    // Q1 Exact Diagram: (و هـ) ∥ (س ل) intersected by (ق ب) at ع and م
    const BLUEPRINT_POINTS = {
        'و': { id: 'و', x: 155, y: 58,  lx: 155, ly: 32,  lines: ['L1'] },
        'ع': { id: 'ع', x: 155, y: 152, lx: 132, ly: 132, lines: ['L1', 'T'] },
        'هـ': { id: 'هـ', x: 155, y: 248, lx: 155, ly: 278, lines: ['L1'] },
        'س': { id: 'س', x: 325, y: 58,  lx: 325, ly: 32,  lines: ['L2'] },
        'م': { id: 'م', x: 325, y: 186, lx: 304, ly: 164, lines: ['L2', 'T'] },
        'ل': { id: 'ل', x: 325, y: 248, lx: 325, ly: 278, lines: ['L2'] },
        'ق': { id: 'ق', x: 52,  y: 131, lx: 34,  ly: 112, lines: ['T'] },
        'ب': { id: 'ب', x: 432, y: 207, lx: 452, ly: 224, lines: ['T'] }
    };

    const BLUEPRINT_LINES = {
        L1: { id: 'L1', name: '(و هـ)', points: ['و', 'ع', 'هـ'] },
        L2: { id: 'L2', name: '(س ل)',  points: ['س', 'م', 'ل'] },
        T:  { id: 'T',  name: '(ق ب)',  points: ['ق', 'ع', 'م', 'ب'] }
    };

    const BLUEPRINT_MISSIONS = [
        {
            id: 'segment',
            icon: '🧱—🧱',
            shortTitle: 'قِطْعَة مُسْتَقِيمَة [  ]',
            voice: 'اِلْمَسي فانوسَيْنِ عَلى نَفْسِ الخَطِّ لِنَصْنَعَ قِطْعَةً مُسْتَقِيمَةً لَها بِدايَةٌ وَنِهايَة!',
            needed: 2,
            demo: ['ع', 'م']
        },
        {
            id: 'ray',
            icon: '🧱—➡️',
            shortTitle: 'نِصْفُ مُسْتَقِيم [  )',
            voice: 'اِلْمَسي فانوسَ البِدايَةِ ثُمَّ فانوسَ الاِتِّجاهِ لِيَنْطَلِقَ نِصْفُ المُسْتَقِيم!',
            needed: 2,
            demo: ['ع', 'ق']
        },
        {
            id: 'line',
            icon: '⬅️—➡️',
            shortTitle: 'مُسْتَقِيم (  )',
            voice: 'اِلْمَسي فانوسَيْنِ عَلى نَفْسِ الخَطِّ لِنُضيءَ مُسْتَقِيماً بِلا بِدايَةٍ وَلا نِهايَة!',
            needed: 2,
            demo: ['و', 'هـ']
        },
        {
            id: 'angle',
            icon: '📐',
            shortTitle: 'زاوِيَة ∠',
            voice: 'اِلْمَسي ثَلاثَ نِقاطٍ: ضِلْعٌ، ثُمَّ الرَّأْسُ ع أَو م في الوَسَط، ثُمَّ الضِّلْعُ الثّاني!',
            needed: 3,
            demo: ['و', 'ع', 'ق']
        },
        {
            id: 'parallel',
            icon: '║',
            shortTitle: 'مُوازٍ لِـ (و هـ)',
            voice: 'اِلْمَسي فانوسَيْنِ عَلى الخَطِّ المُقابِلِ الَّذي يُوازي و هـ ولا يَلْتَقي بِهِ أَبَداً!',
            needed: 2,
            demo: ['س', 'ل']
        },
        {
            id: 'point',
            icon: '●',
            shortTitle: 'نُقْطَة ●',
            voice: 'اِلْمَسي أَيَّ فانوسٍ واحِدٍ فَقَطْ لِتَخْتاري نُقْطَةً عَلى الخَريطَة!',
            needed: 1,
            demo: ['ع']
        }
    ];

    // Q2: 5 Exact Worksheet MCQs (5 pts)
    const MCQ_QUESTIONS = [
        {
            id: 'mcq1',
            icon: '🧊',
            prompt: 'لِلْمُكَعَّبِ ...',
            voice: 'لِلْمُكَعَّبِ كَمْ سَطْحاً؟ أَرْبَعَةُ سُطوحٍ، أَمْ سِتَّةُ سُطوحٍ، أَمْ ثَمانِيَةُ سُطوحٍ؟',
            options: ['٤ سطوح', '٦ سطوح', '٨ سطوح'],
            vowelled: ['٤ سُطوح', '٦ سُطوح', '٨ سُطوح'],
            correct: '٦ سطوح',
            explain: 'لِلْمُكَعَّبِ ٦ سُطوحٍ مُرَبَّعَة!',
            worldLink: 'solids'
        },
        {
            id: 'mcq2',
            icon: '✏️●',
            prompt: 'أَثَرُ رَأْسِ القَلَمِ عَلى الوَرَقَةِ يُسَمّى ...',
            voice: 'أَثَرُ رَأْسِ القَلَمِ عَلى الوَرَقَةِ يُسَمّى: المُسْتَقِيم، أَمِ النُّقْطَة، أَمِ الزّاوِيَة؟',
            options: ['المستقيم', 'النقطة', 'الزاوية'],
            vowelled: ['المُسْتَقِيم', 'النُّقْطَة', 'الزّاوِيَة'],
            correct: 'النقطة',
            explain: 'لَمْسَةُ رَأْسِ القَلَمِ تَصْنَعُ النُّقْطَة!',
            worldLink: 'laser'
        },
        {
            id: 'mcq3',
            icon: '✚',
            prompt: 'مُسْتَقِيمانِ يُشَكِّلانِ أَرْبَعَ زَوايا طَبوقَة هُما ...',
            voice: 'مُسْتَقِيمانِ يُشَكِّلانِ أَرْبَعَ زَوايا طَبوقَة هُما: مُتَوازِيانِ، أَمْ مُتَعامِدانِ، أَمْ مُنْحَنِيانِ؟',
            options: ['متوازيان', 'متعامدان', 'منحنيان'],
            vowelled: ['مُتَوازِيانِ', 'مُتَعامِدانِ', 'مُنْحَنِيانِ'],
            correct: 'متعامدان',
            explain: 'المُتَعامِدانِ يَصْنَعانِ ٤ زَوايا طَبوقَة!',
            worldLink: 'solids'
        },
        {
            id: 'mcq4',
            icon: '🧱—🧱',
            prompt: 'شَكْلٌ هَنْدَسِيٌّ لَهُ بِدايَةٌ وَلَهُ نِهايَة ...',
            voice: 'شَكْلٌ هَنْدَسِيٌّ لَهُ بِدايَةٌ وَلَهُ نِهايَة: المُسْتَقِيم، أَمْ نِصْفُ المُسْتَقِيم، أَمْ قِطْعَةٌ مُسْتَقِيمَة؟',
            options: ['المستقيم', 'نصف مستقيم', 'قطعة مستقيمة'],
            vowelled: ['المُسْتَقِيم', 'نِصْفُ مُسْتَقِيم', 'قِطْعَة مُسْتَقِيمَة'],
            correct: 'قطعة مستقيمة',
            explain: 'القِطْعَةُ المُسْتَقِيمَةُ لَها بَوّابَتانِ: بِدايَةٌ وَنِهايَة!',
            worldLink: 'laser'
        },
        {
            id: 'mcq5',
            icon: '🔺👑',
            prompt: 'مُجَسَّمٌ لَهُ قاعِدَةٌ وَرَأْسٌ واحِد ...',
            voice: 'مُجَسَّمٌ لَهُ قاعِدَةٌ وَرَأْسٌ واحِد: المُكَعَّب، أَمِ الهَرَم، أَمْ مُتَوازي المُسْتَطيلات؟',
            options: ['المكعب', 'الهرم', 'متوازي المستطيلات'],
            vowelled: ['المُكَعَّب', 'الهَرَم', 'مُتَوازي المُسْتَطيلات'],
            correct: 'الهرم',
            explain: 'الهَرَمُ لَهُ قاعِدَةٌ وَرَأْسٌ واحِدٌ في الأَعْلى!',
            worldLink: 'solids'
        }
    ];

    // Q3: 8 Exact Worksheet Shapes (8 pts)
    const SHAPE_ID_ITEMS = [
        { id: 'open_curve',   label: 'خط منحني مفتوح',   vowelled: 'خَطٌّ مُنْحَنٍ مَفْتوح',   distractors: ['دائرة', 'زاوية'] },
        { id: 'ray',          label: 'نصف مستقيم',        vowelled: 'نِصْفُ مُسْتَقِيم',         distractors: ['قطعة مستقيمة', 'مستقيمان متوازيان'] },
        { id: 'square',       label: 'مربع',              vowelled: 'مُرَبَّع',                  distractors: ['مكعب', 'دائرة'] },
        { id: 'intersecting', label: 'مستقيمان متقاطعان', vowelled: 'مُسْتَقِيمانِ مُتَقاطِعانِ', distractors: ['مستقيمان متوازيان', 'زاوية'] },
        { id: 'angle',        label: 'زاوية',             vowelled: 'زاوِيَة',                   distractors: ['نصف مستقيم', 'مستقيمان متقاطعان'] },
        { id: 'circle',       label: 'دائرة',             vowelled: 'دائِرَة',                   distractors: ['خط منحني مفتوح', 'مربع'] },
        { id: 'parallel',     label: 'مستقيمان متوازيان', vowelled: 'مُسْتَقِيمانِ مُتَوازِيانِ', distractors: ['مستقيمان متقاطعان', 'نصف مستقيم'] },
        { id: 'cube',         label: 'مكعب',              vowelled: 'مُكَعَّب',                  distractors: ['مربع', 'دائرة'] }
    ];

    // Q4: 7 Exact Worksheet True/False + Correction (3×1 + 4×2 = 11 pts)
    const TF_STATEMENTS = [
        {
            id: 'tf1',
            scene: 'cube_squares',
            text: 'المكعب جميع سطوحه مربعات',
            vowelled: 'المُكَعَّبُ جَميعُ سُطوحِهِ مُرَبَّعاتٌ',
            voice: 'يَقولُ فَرفور: المُكَعَّبُ جَميعُ سُطوحِهِ مُرَبَّعاتٌ! هَلْ هُوَ صادِقٌ أَمْ مُخادِع؟',
            isTrue: true,
            wrongPart: null,
            correctFix: null,
            fixOptions: [],
            explain: 'صَحيح! كُلُّ سُطوحِ المُكَعَّبِ الـ ٦ مُرَبَّعاتٌ!'
        },
        {
            id: 'tf2',
            scene: 'parallel_crash',
            text: 'المستقيمان المتوازيان يلتقيان في نقطة واحدة',
            vowelled: 'المُسْتَقِيمانِ المُتَوازِيانِ يَلْتَقِيانِ في نُقْطَةٍ واحِدَة',
            voice: 'يَقولُ فَرفور: المُسْتَقِيمانِ المُتَوازِيانِ يَلْتَقِيانِ في نُقْطَةٍ واحِدَة! هَلْ هُوَ صادِقٌ أَمْ مُخادِع؟',
            isTrue: false,
            wrongPart: 'يلتقيان في نقطة واحدة',
            correctFix: 'لا يلتقيان أبداً',
            fixOptions: [
                { val: 'لا يلتقيان أبداً', icon: '🚆║', label: 'لا يَلْتَقِيانِ أَبَداً' },
                { val: 'يلتقيان في نقطتين', icon: '❌', label: 'يَلْتَقِيانِ في نُقْطَتَيْن' },
                { val: 'يشكلان مثلثاً', icon: '🔺', label: 'يُشَكِّلانِ مُثَلَّثاً' },
                { val: 'يلتقيان في دائرة', icon: '⭕', label: 'يَلْتَقِيانِ في دائِرَة' }
            ],
            explain: 'خَدْعَة! المُتَوازِيانِ كَسِكَّةِ القِطارِ لا يَلْتَقِيانِ أَبَداً!'
        },
        {
            id: 'tf3',
            scene: 'circle_corners',
            text: 'الدائرة لها ثلاث أضلاع وثلاث زوايا',
            vowelled: 'الدّائِرَةُ لَها ثَلاثُ أَضْلاعٍ وَثَلاثُ زَوايا',
            voice: 'يَقولُ فَرفور: الدّائِرَةُ لَها ثَلاثُ أَضْلاعٍ وَثَلاثُ زَوايا! هَلْ هُوَ صادِقٌ أَمْ مُخادِع؟',
            isTrue: false,
            wrongPart: 'الدائرة',
            correctFix: 'المثلث',
            fixOptions: [
                { val: 'المثلث', icon: '🔺', label: 'المُثَلَّث' },
                { val: 'المربع', icon: '🟦', label: 'المُرَبَّع' },
                { val: 'المستطيل', icon: '▬', label: 'المُسْتَطيل' },
                { val: 'المكعب', icon: '🧊', label: 'المُكَعَّب' }
            ],
            explain: 'خَدْعَة! المُثَلَّثُ هُوَ الَّذي لَهُ ٣ أَضْلاعٍ وَ٣ زَوايا!'
        },
        {
            id: 'tf4',
            scene: 'cuboid_12',
            text: 'لمتوازي المستطيلات ١٢ حرفاً',
            vowelled: 'لِمُتَوازي المُسْتَطيلاتِ ١٢ حَرْفاً',
            voice: 'يَقولُ فَرفور: لِمُتَوازي المُسْتَطيلاتِ اِثْنا عَشَرَ حَرْفاً! هَلْ هُوَ صادِقٌ أَمْ مُخادِع؟',
            isTrue: true,
            wrongPart: null,
            correctFix: null,
            fixOptions: [],
            explain: 'صَحيح! ٤ + ٤ + ٤ = ١٢ حَرْفاً!'
        },
        {
            id: 'tf5',
            scene: 'line_wall',
            text: 'المستقيم خطّ ليس له بداية وله نهاية',
            vowelled: 'المُسْتَقِيمُ خَطٌّ لَيْسَ لَهُ بِدايَةٌ وَلَهُ نِهايَة',
            voice: 'يَقولُ فَرفور: المُسْتَقِيمُ خَطٌّ لَيْسَ لَهُ بِدايَةٌ وَلَهُ نِهايَة! هَلْ هُوَ صادِقٌ أَمْ مُخادِع؟',
            isTrue: false,
            wrongPart: 'وله نهاية',
            correctFix: 'وليس له نهاية',
            fixOptions: [
                { val: 'وليس له نهاية', icon: '⬅️➡️', label: 'وَلَيْسَ لَهُ نِهايَة' },
                { val: 'وله بوابتان', icon: '🧱', label: 'وَلَهُ بَوّابَتان' },
                { val: 'وله ٣ زوايا', icon: '🔺', label: 'وَلَهُ ٣ زَوايا' },
                { val: 'وله نقطة بداية', icon: '📍', label: 'وَلَهُ بِدايَة' }
            ],
            explain: 'خَدْعَة! المُسْتَقِيمُ لَيْسَ لَهُ بِدايَةٌ وَلَيْسَ لَهُ نِهايَة!'
        },
        {
            id: 'tf6',
            scene: 'rect_sides',
            text: 'المستطيل له أربع أضلاع متساوية',
            vowelled: 'المُسْتَطيلُ لَهُ أَرْبَعُ أَضْلاعٍ مُتَساوِيَة',
            voice: 'يَقولُ فَرفور: المُسْتَطيلُ لَهُ أَرْبَعُ أَضْلاعٍ مُتَساوِيَة! هَلْ هُوَ صادِقٌ أَمْ مُخادِع؟',
            isTrue: false,
            wrongPart: 'المستطيل',
            correctFix: 'المربع',
            fixOptions: [
                { val: 'المربع', icon: '🟦', label: 'المُرَبَّع' },
                { val: 'الدائرة', icon: '⭕', label: 'الدّائِرَة' },
                { val: 'المثلث', icon: '🔺', label: 'المُثَلَّث' },
                { val: 'الهرم', icon: '▲', label: 'الهَرَم' }
            ],
            explain: 'خَدْعَة! المُرَبَّعُ هُوَ الَّذي جَميعُ أَضْلاعِهِ الـ ٤ مُتَساوِيَة!'
        },
        {
            id: 'tf7',
            scene: 'sym_fold',
            text: 'خط مستقيم التناظر يقسم الشكل إلى قسمين طبوقين',
            vowelled: 'خَطُّ التَّناظُرِ يَقْسِمُ الشَّكْلَ إِلى قِسْمَيْنِ طَبوقَيْنِ',
            voice: 'يَقولُ فَرفور: خَطُّ التَّناظُرِ يَقْسِمُ الشَّكْلَ إِلى قِسْمَيْنِ طَبوقَيْنِ! هَلْ هُوَ صادِقٌ أَمْ مُخادِع؟',
            isTrue: true,
            wrongPart: null,
            correctFix: null,
            fixOptions: [],
            explain: 'صَحيح! عِنْدَ الطَّيِّ يَنْطَبِقُ القِسْمانِ تَماماً!'
        }
    ];

    // Q5: 5 Exact Worksheet Origami Symmetry Shapes (5 pts)
    const ORIGAMI_SHAPES = [
        {
            id: 'bee',
            icon: '🦋',
            name: 'الفراشة / النحلة',
            vowelled: 'الفَراشَةُ',
            validAxes: ['vertical'],
            voice: 'اِسْحَبي إِصْبَعَكِ في مُنْتَصَفِ الفَراشَةِ لِتَطْوِيها إِلى نِصْفَيْنِ طَبوقَيْن!',
            wrongVoice: 'اُنْظُري! الرَّأْسُ نَزَلَ فَوْقَ الذَّيْل! جَرِّبي خَطّاً عَمودِيّاً مِنْ فَوْقَ إِلى تَحْت!',
            okVoice: 'رائِعَة يا ميرنا! الجَناحُ الأَيْمَنُ انْطَبَقَ عَلى الأَيْسَرِ تَماماً!'
        },
        {
            id: 'trapezoid',
            icon: '📐',
            name: 'شبه المنحرف',
            vowelled: 'شِبْهُ المُنْحَرِف',
            validAxes: ['vertical'],
            voice: 'اِسْحَبي إِصْبَعَكِ لِتَطْوي شِبْهَ المُنْحَرِفِ إِلى نِصْفَيْنِ مُتَطابِقَيْن!',
            wrongVoice: 'القاعِدَةُ السُّفْلِيَّةُ أَعْرَضُ مِنَ العُلْوِيَّة! جَرِّبي خَطّاً عَمودِيّاً!',
            okVoice: 'أَحْسَنْتِ! خَطٌّ عَمودِيٌّ في المُنتَصَفِ يَقْسِمُهُ تَماماً!'
        },
        {
            id: 'apple',
            icon: '🍎',
            name: 'التفاحة',
            vowelled: 'التُّفّاحَةُ',
            validAxes: ['vertical'],
            voice: 'اِسْحَبي إِصْبَعَكِ لِتَقْسِمي التُّفّاحَةَ وَوَرَقَتَيْها إِلى نِصْفَيْنِ طَبوقَيْن!',
            wrongVoice: 'الوَرَقَتانِ في الأَعْلى فَقَط! جَرِّبي خَطّاً عَمودِيّاً مِنَ الأَعْلى لِلأَسْفَل!',
            okVoice: 'يا سَلام! نِصْفُ تُفّاحَةٍ وَوَرَقَةٌ في كُلِّ جِهَة!'
        },
        {
            id: 'face_square',
            icon: '😊',
            name: 'المربع ذو الوجه المبتسم',
            vowelled: 'الوَجْهُ المُبْتَسِم',
            validAxes: ['vertical'],
            voice: 'اِنْتَبِهي لِلْعَيْنَيْنِ وَالفَمِ! كَيْفَ نَطْوي الوَجْهَ المُبْتَسِمَ بِدونِ أَنْ تَسْقُطَ العَيْنانِ عَلى الفَم؟',
            wrongVoice: 'هاها! اُنْظُري! العَيْنانِ سَقَطَتا فَوْقَ الفَمِ! جَرِّبي خَطّاً عَمودِيّاً بَيْنَ العَيْنَيْن!',
            okVoice: 'ذَكِيَّة جِدّاً! عَيْنٌ فَوْقَ عَيْنٍ، وَنِصْفُ ابْتِسامَةٍ فَوْقَ نِصْفِ ابْتِسامَة!'
        },
        {
            id: 'left_triangle',
            icon: '◀️',
            name: 'المثلث المتّجه لليسار',
            vowelled: 'المُثَلَّثُ لِلْيَسار',
            validAxes: ['horizontal'],
            voice: 'اِنْتَبِهي! رَأْسُ المُثَلَّثِ يَتَّجِهُ لِلْيَسارِ! اِسْحَبي إِصْبَعَكِ مِنَ اليَمينِ لِلْيَسار!',
            wrongVoice: 'الرَّأْسُ في اليَسارِ وَالضِّلْعُ في اليَمين! جَرِّبي خَطّاً أُفُقِيّاً يَمُرُّ بِالرَّأْس!',
            okVoice: 'بَطَلَة! كَسَرْتِ الفَخَّ وَرَسَمْتِ خَطَّ التَّناظُرِ الأُفُقِيَّ بِبَراعَة!'
        }
    ];

    // Exam Q1 items (6 pts, matching exact worksheet order)
    const EXAM_Q1_ITEMS = [
        {
            id: 'q1_segment',
            prompt: '١) قِطْعَة مُسْتَقِيمَة:',
            voice: 'اِخْتاري رَمْزَ قِطْعَةٍ مُسْتَقِيمَةٍ مِنَ الشَّكْل',
            choices: ['[ع م]', '[ع ق)', '(و هـ)', '∠ و ع ق'],
            correctText: '[ع م]'
        },
        {
            id: 'q1_ray',
            prompt: '٢) نِصْفُ مُسْتَقِيم:',
            voice: 'اِخْتاري رَمْزَ نِصْفِ مُسْتَقِيمٍ مِنَ الشَّكْل',
            choices: ['[ع ق)', '[ع م]', '(س ل)', '∠ و ع ق'],
            correctText: '[ع ق)'
        },
        {
            id: 'q1_line',
            prompt: '٣) مُسْتَقِيم:',
            voice: 'اِخْتاري رَمْزَ مُسْتَقِيمٍ مِنَ الشَّكْل',
            choices: ['(و هـ)', '[ع م]', '[و ع)', 'ع'],
            correctText: '(و هـ)'
        },
        {
            id: 'q1_angle',
            prompt: '٤) زاوِيَة:',
            voice: 'اِخْتاري رَمْزَ زاوِيَةٍ مِنَ الشَّكْل',
            choices: ['∠ و ع ق', '[ع م]', '(س ل)', 'م'],
            correctText: '∠ و ع ق'
        },
        {
            id: 'q1_parallel',
            prompt: '٥) مُسْتَقِيم مُوازٍ لِـ (و هـ):',
            voice: 'أَيُّ مُسْتَقِيمٍ يُوازي المُسْتَقِيمَ و هـ؟',
            choices: ['(س ل)', '(ق ب)', '[ع ق)', 'ع'],
            correctText: '(س ل)'
        },
        {
            id: 'q1_point',
            prompt: '٦) نُقْطَة:',
            voice: 'اِخْتاري نُقْطَةً مِنَ الشَّكْل',
            choices: ['ع', '(س ل)', '[ع م]', '∠ و ع ق'],
            correctText: 'ع'
        }
    ];

    const ISLANDS = [
        { id: 'laser',     num: '١', icon: '🔦', name: 'شُعاعُ النّور',      voice: 'هَيّا نَلْعَبْ شُعاعَ النّورِ وَالبَوّابات!' },
        { id: 'origami',   num: '٢', icon: '🦋', name: 'طَيُّ الأُورِيغامي',  voice: 'هَيّا نَطْوي الأَشْكالَ بِإِصْبَعِنا!' },
        { id: 'solids',    num: '٣', icon: '🧊', name: 'وَرْشَةُ 3D',         voice: 'هَيّا نُزَيِّنِ المُجَسَّماتِ وَسِكَّةَ القِطار!' },
        { id: 'trickster', num: '٤', icon: '👾', name: 'أَمْسِكي المُخادِع',  voice: 'هَيّا نَكْشِفْ خُدَعَ فَرفور المُخادِع!' },
        { id: 'bridge',    num: '٥', icon: '🌉', name: 'جِسْرُ الكَلِمات',   voice: 'هَيّا نَرْبِطِ الأَشْكالَ بِأَسْمائِها بِالصَّوْت!' },
        { id: 'exam',      num: '٦', icon: '👑', name: 'سَبْرُ البَطَلَة',    voice: 'هَيّا نَخوضُ تَحَدّي الوَرَقَةِ الكامِل ٣٥ مِن ٣٥!' }
    ];

    // ── 2. PURE VALIDATION & GRADING FUNCTIONS (EXPORTED FOR UNIT TESTS) ───

    function sharedLine(a, b) {
        const pa = BLUEPRINT_POINTS[a];
        const pb = BLUEPRINT_POINTS[b];
        if (!pa || !pb || a === b) return null;
        return pa.lines.find(l => pb.lines.includes(l)) || null;
    }

    function validateBlueprintSelection(missionId, selected) {
        const pts = Array.isArray(selected) ? selected.filter(p => !!BLUEPRINT_POINTS[p]) : [];
        if (missionId === 'point') {
            if (pts.length !== 1) return { ok: false, reason: 'اِلْمَسي نُقْطَةً واحِدَةً فَقَط!' };
            return { ok: true, notation: pts[0], lineName: null, msg: `مُمْتازَة! النُّقْطَة ${pts[0]} ✨` };
        }
        if (missionId === 'segment' || missionId === 'ray' || missionId === 'line') {
            if (pts.length !== 2) return { ok: false, reason: 'اِلْمَسي فانوسَيْنِ اثْنَيْنِ عَلى نَفْسِ الخَطّ!' };
            const lineId = sharedLine(pts[0], pts[1]);
            if (!lineId) return { ok: false, reason: 'الفانوسانِ لَيْسا عَلى نَفْسِ الخَطّ! جَرِّبي نُقْطَتَيْنِ عَلى خَطٍّ واحِد.' };
            const notation = missionId === 'segment'
                ? `[${pts[0]} ${pts[1]}]`
                : missionId === 'ray'
                    ? `[${pts[0]} ${pts[1]})`
                    : `(${pts[0]} ${pts[1]})`;
            const label = missionId === 'segment' ? 'قِطْعَة مُسْتَقِيمَة' : missionId === 'ray' ? 'نِصْفُ مُسْتَقِيم' : 'مُسْتَقِيم';
            return { ok: true, notation, lineName: lineId, msg: `رائِعَة! ${notation} ${label} ✨` };
        }
        if (missionId === 'parallel') {
            if (pts.length !== 2) return { ok: false, reason: 'اِلْمَسي فانوسَيْنِ عَلى الخَطِّ المُقابِلِ (س ل)!' };
            const lineId = sharedLine(pts[0], pts[1]);
            if (lineId !== 'L2') return { ok: false, reason: 'هٰذا لَيْسَ الخَطَّ المُوازِي! اِلْمَسي نُقْطَتَيْنِ عَلى (س — م — ل).' };
            return { ok: true, notation: `(${pts[0]} ${pts[1]})`, lineName: 'L2', msg: `بَطَلَة! (${pts[0]} ${pts[1]}) يُوازي (و هـ) ولا يَلْتَقي بِهِ أَبَداً!` };
        }
        if (missionId === 'angle') {
            if (pts.length !== 3) return { ok: false, reason: 'اِلْمَسي ٣ نِقاطٍ: ضِلْعٌ ثُمَّ الرَّأْسُ في الوَسَطِ ثُمَّ ضِلْع!' };
            const [a, v, c] = pts;
            if (a === v || c === v || a === c) return { ok: false, reason: 'اِخْتاري ٣ نِقاطٍ مُخْتَلِفَة!' };
            const l1 = sharedLine(a, v);
            const l2 = sharedLine(v, c);
            if (!l1 || !l2) return { ok: false, reason: 'الرَّأْسُ في الوَسَطِ يَجِبُ أَنْ يَتَّصِلَ بِالنُّقْطَتَيْنِ (مِثْلَ ع أَو م)!' };
            if (l1 === l2) return { ok: false, reason: 'النِّقاطُ الثَّلاثُ عَلى خَطٍّ واحِد! جَرِّبي ضِلْعَيْنِ مُخْتَلِفَيْنِ مِثْلَ و ← ع ← ق!' };
            return { ok: true, notation: `∠ ${a} ${v} ${c}`, lineName: null, msg: `مُمْتازَة! الزّاوِيَة ∠ ${a} ${v} ${c} رَأْسُها ${v} ✨` };
        }
        return { ok: false, reason: 'مُهِمَّة غَيْرُ مَعْروفَة' };
    }

    function validateSymmetryAxis(shapeId, axis) {
        const shape = ORIGAMI_SHAPES.find(s => s.id === shapeId);
        if (!shape) return { ok: false };
        return { ok: shape.validAxes.includes(axis), shape };
    }

    // Classifies Mirna's finger swipe vector (dx, dy) into symmetry axis
    function classifySwipeAxis(dx, dy) {
        const ax = Math.abs(Number(dx) || 0);
        const ay = Math.abs(Number(dy) || 0);
        const dist = Math.hypot(ax, ay);
        if (dist < 24) return null;
        if (ay >= ax * 1.35) return 'vertical';
        if (ax >= ay * 1.35) return 'horizontal';
        return 'diagonal';
    }

    function gradeExam(answers) {
        const ans = answers || {};
        const q1Ans = ans.q1 || {};
        const q2Ans = ans.q2 || {};
        const q3Ans = ans.q3 || {};
        const q4Mark = ans.q4Mark || {};
        const q4Fix = ans.q4Fix || {};
        const q5Ans = ans.q5 || {};

        let s1 = 0, s2 = 0, s3 = 0, s4 = 0, s5 = 0;
        const mistakes = [];

        EXAM_Q1_ITEMS.forEach(it => {
            if (q1Ans[it.id] === it.correctText) s1 += 1;
            else mistakes.push({ section: 'س١', world: 'laser', label: it.prompt, expected: it.correctText });
        });

        MCQ_QUESTIONS.forEach(q => {
            if (q2Ans[q.id] === q.correct) s2 += 1;
            else mistakes.push({ section: 'س٢', world: q.worldLink || 'bridge', label: q.prompt, expected: q.correct });
        });

        SHAPE_ID_ITEMS.forEach(sh => {
            if (q3Ans[sh.id] === sh.label) s3 += 1;
            else mistakes.push({ section: 'س٣', world: 'bridge', label: 'تَسْمِيَةُ شَكْلٍ', expected: sh.label });
        });

        TF_STATEMENTS.forEach(st => {
            const want = st.isTrue ? 'true' : 'false';
            const picked = q4Mark[st.id];
            if (st.isTrue) {
                if (picked === 'true') s4 += 1;
                else mistakes.push({ section: 'س٤', world: 'trickster', label: st.text, expected: 'صَحيح ✓' });
            } else {
                const markOk = picked === want;
                const fixOk = q4Fix[st.id] === st.correctFix;
                if (markOk) s4 += 1;
                if (markOk && fixOk) s4 += 1;
                if (!markOk || !fixOk) {
                    mistakes.push({ section: 'س٤', world: 'trickster', label: st.text, expected: `خَطَأ ✗ ← ${st.correctFix}` });
                }
            }
        });

        ORIGAMI_SHAPES.forEach(sh => {
            if (validateSymmetryAxis(sh.id, q5Ans[sh.id]).ok) s5 += 1;
            else mistakes.push({ section: 'س٥', world: 'origami', label: `تَناظُر ${sh.name}`, expected: sh.validAxes[0] === 'horizontal' ? 'أُفُقِيّ ↔️' : 'عَمودِيّ ↕️' });
        });

        return {
            total: s1 + s2 + s3 + s4 + s5,
            max: 35,
            breakdown: { s1, s2, s3, s4, s5 },
            mistakes
        };
    }

    function createEmptyProgress() {
        return {
            laserGatesDone: false,
            blueprintSolved: {},
            origamiSolved: {},
            solidsDone: { cube: false, cuboid: false, pyramid: false, lines: false },
            tricksterSolved: {},
            bridgeShapesSolved: {},
            bridgeMcqSolved: {},
            bestExamScore: 0,
            examAttempts: 0,
            starsAwarded: {}
        };
    }

    function cleanProgress(raw) {
        const base = createEmptyProgress();
        if (!raw || typeof raw !== 'object') return base;
        base.laserGatesDone = raw.laserGatesDone === true;
        if (raw.blueprintSolved && typeof raw.blueprintSolved === 'object') {
            BLUEPRINT_MISSIONS.forEach(m => { if (raw.blueprintSolved[m.id] === true) base.blueprintSolved[m.id] = true; });
        }
        if (raw.origamiSolved && typeof raw.origamiSolved === 'object') {
            ORIGAMI_SHAPES.forEach(s => { if (raw.origamiSolved[s.id] === true) base.origamiSolved[s.id] = true; });
        }
        if (raw.solidsDone && typeof raw.solidsDone === 'object') {
            ['cube', 'cuboid', 'pyramid', 'lines'].forEach(k => { if (raw.solidsDone[k] === true) base.solidsDone[k] = true; });
        }
        if (raw.tricksterSolved && typeof raw.tricksterSolved === 'object') {
            TF_STATEMENTS.forEach(t => { if (raw.tricksterSolved[t.id] === true) base.tricksterSolved[t.id] = true; });
        }
        if (raw.bridgeShapesSolved && typeof raw.bridgeShapesSolved === 'object') {
            SHAPE_ID_ITEMS.forEach(s => { if (raw.bridgeShapesSolved[s.id] === true) base.bridgeShapesSolved[s.id] = true; });
        }
        if (raw.bridgeMcqSolved && typeof raw.bridgeMcqSolved === 'object') {
            MCQ_QUESTIONS.forEach(q => { if (raw.bridgeMcqSolved[q.id] === true) base.bridgeMcqSolved[q.id] = true; });
        }
        const best = Number(raw.bestExamScore);
        base.bestExamScore = Number.isFinite(best) && best >= 0 && best <= 35 ? Math.round(best) : 0;
        const attempts = Number(raw.examAttempts);
        base.examAttempts = Number.isFinite(attempts) && attempts >= 0 && attempts < 10000 ? Math.round(attempts) : 0;
        if (raw.starsAwarded && typeof raw.starsAwarded === 'object') {
            Object.keys(raw.starsAwarded).forEach(k => { if (raw.starsAwarded[k] === true) base.starsAwarded[k] = true; });
        }
        return base;
    }

    // ── 3. STATE, AUDIO & VOICE ENGINE ──────────────────────────────────────

    let containerEl = null;
    let audioCtx = null;
    let progress = createEmptyProgress();
    let drag3D = null;
    let swipeState = null;

    let ui = {
        world: 'map',       // map | laser | origami | solids | trickster | bridge | exam
        autoVoice: true,
        showParentModal: false,

        // World 1: Laser & Gates
        laserStage: 'gates', // gates | missions
        gateMode: 'segment', // segment | ray | line | dot
        gatesTried: { segment: false, ray: false, line: false, dot: false },
        bpIdx: 0,
        bpSelected: [],
        bpFeedback: null,

        // World 2: Finger-Swipe Origami
        origamiIdx: 0,
        origamiAxis: null,
        origamiFolded: false,
        origamiFeedback: null,
        swipePreview: null, // { x1, y1, x2, y2 }

        // World 3: 3D Workshop & Train Tracks
        solidTab: 'cube',   // cube | cuboid | pyramid | lines
        rotX: -22,
        rotY: 32,
        cubeStickers: 0,
        cubeUnfolded: false,
        cuboidGroups: 0,
        pyramidCrowned: false,
        lineAngle: 0,

        // World 4: Trickster Theater
        trickIdx: 0,
        trickPicked: null,
        trickHealed: false,
        trickFeedback: null,

        // World 5: Audio-Picture Word Bridge
        bridgeMode: 'shapes', // shapes | mcq
        bridgeIdx: 0,
        bridgeFeedback: null,

        // World 6: 35/35 Audio-Assisted Exam
        examAudioMode: true,
        examAns: { q1: {}, q2: {}, q3: {}, q4Mark: {}, q4Fix: {}, q5: {} },
        examResult: null
    };

    function esc(v) {
        return String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    }

    function toArabicDigits(n) {
        return String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
    }

    function loadProgress() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            progress = raw ? cleanProgress(JSON.parse(raw)) : createEmptyProgress();
        } catch (e) {
            progress = createEmptyProgress();
        }
    }

    function saveProgress() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch (e) {}
    }

    function awardOnce(key, stars) {
        if (progress.starsAwarded[key]) return;
        progress.starsAwarded[key] = true;
        saveProgress();
        if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
            try { app.addReward(stars); } catch (e) {}
        }
    }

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
                    o.frequency.setValueAtTime(f, now + idx * 0.085);
                    g.gain.setValueAtTime(0.15, now + idx * 0.085);
                    g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.085 + 0.3);
                    o.connect(g);
                    g.connect(audioCtx.destination);
                    o.start(now + idx * 0.085);
                    o.stop(now + idx * 0.085 + 0.3);
                });
                return;
            }
            const o = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            o.connect(g);
            g.connect(audioCtx.destination);
            if (kind === 'boing') {
                o.type = 'sine';
                o.frequency.setValueAtTime(280, now);
                o.frequency.exponentialRampToValueAtTime(190, now + 0.22);
                g.gain.setValueAtTime(0.15, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
                o.start(now);
                o.stop(now + 0.24);
            } else if (kind === 'fold') {
                o.type = 'sine';
                o.frequency.setValueAtTime(380, now);
                o.frequency.exponentialRampToValueAtTime(680, now + 0.16);
                g.gain.setValueAtTime(0.12, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
                o.start(now);
                o.stop(now + 0.18);
            } else {
                o.type = 'triangle';
                o.frequency.setValueAtTime(560, now);
                o.frequency.exponentialRampToValueAtTime(440, now + 0.06);
                g.gain.setValueAtTime(0.11, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
                o.start(now);
                o.stop(now + 0.07);
            }
        } catch (e) {}
    }

    function speakArabic(text, force) {
        if (!text) return;
        if (!force && !ui.autoVoice) return;
        if (typeof Utils !== 'undefined' && typeof Utils.isMuted === 'function' && Utils.isMuted()) return;
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
        try {
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(String(text));
            u.lang = 'ar-SA';
            u.rate = 0.84;
            u.pitch = 1.06;
            const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
            const ar = voices.find(v => /^ar/i.test(v.lang));
            if (ar) u.voice = ar;
            window.speechSynthesis.speak(u);
        } catch (e) {}
    }

    function islandDone(id) {
        if (id === 'laser') return Object.keys(progress.blueprintSolved).length >= 6;
        if (id === 'origami') return Object.keys(progress.origamiSolved).length >= 5;
        if (id === 'solids') return progress.solidsDone.cube && progress.solidsDone.cuboid && progress.solidsDone.pyramid && progress.solidsDone.lines;
        if (id === 'trickster') return Object.keys(progress.tricksterSolved).length >= 7;
        if (id === 'bridge') return Object.keys(progress.bridgeShapesSolved).length >= 8 && Object.keys(progress.bridgeMcqSolved).length >= 5;
        if (id === 'exam') return progress.bestExamScore >= 30;
        return false;
    }

    function nextUnfinishedIsland() {
        const found = ISLANDS.find(isl => !islandDone(isl.id));
        return found ? found.id : 'exam';
    }

    // ── 4. SVG ARTISTS (LANTERN MAP, ORIGAMI, 3D SOLIDS, TRICKSTER, SHAPES) ─

    function renderLanternMapSVG(interactive, selectedPts, highlightLine) {
        const sel = Array.isArray(selectedPts) ? selectedPts : [];
        const lineGlow = id => highlightLine === id ? '#fbbf24' : '#64748b';
        const lineW = id => highlightLine === id ? 6 : 3.2;

        let activeBeam = '';
        if (sel.length === 2) {
            const p1 = BLUEPRINT_POINTS[sel[0]];
            const p2 = BLUEPRINT_POINTS[sel[1]];
            if (p1 && p2) {
                const mission = BLUEPRINT_MISSIONS[ui.bpIdx] || BLUEPRINT_MISSIONS[0];
                const dx = p2.x - p1.x;
                const dy = p2.y - p1.y;
                const len = Math.hypot(dx, dy) || 1;
                const ux = dx / len, uy = dy / len;
                let x1 = p1.x, y1 = p1.y, x2 = p2.x, y2 = p2.y;
                if (interactive && mission.id === 'ray') { x2 = p2.x + ux * 68; y2 = p2.y + uy * 68; }
                if (interactive && (mission.id === 'line' || mission.id === 'parallel')) {
                    x1 = p1.x - ux * 54; y1 = p1.y - uy * 54;
                    x2 = p2.x + ux * 54; y2 = p2.y + uy * 54;
                }
                activeBeam = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fbbf24" stroke-width="8" stroke-linecap="round" opacity="0.92" />`;
            }
        } else if (sel.length === 3) {
            const p1 = BLUEPRINT_POINTS[sel[0]], pv = BLUEPRINT_POINTS[sel[1]], p2 = BLUEPRINT_POINTS[sel[2]];
            if (p1 && pv && p2) {
                activeBeam = `<polyline points="${p1.x},${p1.y} ${pv.x},${pv.y} ${p2.x},${p2.y}" fill="none" stroke="#34d399" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" />`;
            }
        }

        // Animated guide hand on mission 0 when nothing selected yet
        let guideHand = '';
        if (interactive && ui.bpIdx === 0 && sel.length === 0) {
            guideHand = `<text x="166" y="182" font-size="28" class="ga-hand-badge">👆</text>`;
        }

        const nodes = Object.values(BLUEPRINT_POINTS).map(p => {
            const idx = sel.indexOf(p.id);
            const picked = idx !== -1;
            const fill = picked ? '#fbbf24' : '#fffdf7';
            const stroke = picked ? '#f97316' : '#38bdf8';
            return `
            <g class="${interactive ? 'ga-lantern-node' : ''}" ${interactive ? `data-ga-action="bp-point" data-ga-val="${p.id}" role="button" tabindex="0" aria-label="النقطة ${p.id}"` : ''}>
                <circle cx="${p.x}" cy="${p.y}" r="${picked ? 22 : 17}" fill="${picked ? 'rgba(251,191,36,0.28)' : 'rgba(56,189,248,0.14)'}" />
                <circle class="ga-lantern-ring" cx="${p.x}" cy="${p.y}" r="${picked ? 13 : 10}" fill="${fill}" stroke="${stroke}" stroke-width="3.5" />
                ${picked ? `<text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="11" font-weight="900" fill="#17263c">${toArabicDigits(idx + 1)}</text>` : ''}
                <text x="${p.lx}" y="${p.ly}" text-anchor="middle" font-size="22" font-weight="900" fill="${picked ? '#fde68a' : '#f8fafc'}">${p.id}</text>
            </g>`;
        }).join('');

        return `
        <svg class="ga-laser-svg" viewBox="0 0 490 300" role="img" aria-label="خريطة الفوانيس الهندسية و هـ يوازي س ل والقاطع ق ب">
            <circle cx="42" cy="36" r="2" fill="#fde68a" opacity="0.65" />
            <circle cx="448" cy="44" r="2.5" fill="#fde68a" opacity="0.7" />
            <circle cx="240" cy="24" r="2" fill="#bae6fd" opacity="0.6" />
            <circle cx="430" cy="272" r="2" fill="#fde68a" opacity="0.55" />

            <line x1="155" y1="22" x2="155" y2="278" stroke="${lineGlow('L1')}" stroke-width="${lineW('L1')}" stroke-linecap="round" />
            <line x1="325" y1="22" x2="325" y2="278" stroke="${lineGlow('L2')}" stroke-width="${lineW('L2')}" stroke-linecap="round" />
            <line x1="22" y1="125" x2="466" y2="214" stroke="${lineGlow('T')}" stroke-width="${lineW('T')}" stroke-linecap="round" />

            <!-- Subtle angle arcs like worksheet -->
            <path d="M 155 130 A 22 22 0 0 1 176 156" fill="none" stroke="#94a3b8" stroke-width="2" />
            <path d="M 325 164 A 22 22 0 0 1 346 190" fill="none" stroke="#94a3b8" stroke-width="2" />

            ${activeBeam}
            ${nodes}
            ${guideHand}
        </svg>`;
    }

    function renderGateSandboxSVG(mode) {
        if (mode === 'dot') {
            return `
            <svg class="ga-laser-svg" viewBox="0 0 480 185" role="img" aria-label="أثر رأس القلم يصنع نقطة">
                <rect x="30" y="20" width="420" height="145" rx="20" fill="#fffdf8" stroke="#cbd5e1" stroke-width="2.5" />
                <circle cx="240" cy="96" r="14" fill="#fbbf24" opacity="0.35" />
                <circle cx="240" cy="96" r="6.5" fill="#0f766e" />
                <text x="240" y="138" text-anchor="middle" font-size="22" font-weight="900" fill="#0f766e">● النُّقْطَةُ (أَثَرُ رَأْسِ القَلَمِ)</text>
                <!-- Cute pencil tip touching the dot -->
                <g transform="translate(244, 88) rotate(-32)">
                    <polygon points="0,0 16,-8 16,8" fill="#fde68a" stroke="#b45309" stroke-width="2" />
                    <polygon points="0,0 6,-3 6,3" fill="#1e293b" />
                    <rect x="16" y="-8" width="66" height="16" rx="3" fill="#f59e0b" stroke="#b45309" stroke-width="2" />
                    <rect x="82" y="-8" width="12" height="16" rx="3" fill="#fb7185" stroke="#be123c" stroke-width="2" />
                </g>
            </svg>`;
        }

        const isSeg = mode === 'segment';
        const isRay = mode === 'ray';
        const isLine = mode === 'line';
        const x1 = isLine ? 24 : 135;
        const x2 = isSeg ? 345 : 456;

        return `
        <svg class="ga-laser-svg" viewBox="0 0 480 185" role="img" aria-label="شعاع الليزر والبوابات">
            <line x1="${x1}" y1="88" x2="${x2}" y2="88" stroke="#fbbf24" stroke-width="10" stroke-linecap="round" opacity="0.32" />
            <line x1="${x1}" y1="88" x2="${x2}" y2="88" stroke="#fde047" stroke-width="5" stroke-linecap="round" />

            <!-- Left end: closed gate [ on segment & ray, open arrow on line -->
            ${isLine
                ? `<polygon points="18,88 38,76 38,100" fill="#38bdf8" />
                   <text x="58" y="64" text-anchor="middle" font-size="16" font-weight="900" fill="#7dd3fc">لا نِهايَة</text>`
                : `<rect x="122" y="54" width="14" height="68" rx="4" fill="#d97706" stroke="#fef3c7" stroke-width="2.5" />
                   <text x="129" y="42" text-anchor="middle" font-size="17" font-weight="900" fill="#fde68a">بِدايَة [</text>`
            }

            <!-- Right end: closed gate ] on segment, open rocket arrow on ray & line -->
            ${isSeg
                ? `<rect x="344" y="54" width="14" height="68" rx="4" fill="#d97706" stroke="#fef3c7" stroke-width="2.5" />
                   <text x="351" y="42" text-anchor="middle" font-size="17" font-weight="900" fill="#fde68a">] نِهايَة</text>`
                : `<polygon points="464,88 442,76 442,100" fill="#38bdf8" />
                   <text x="415" y="64" text-anchor="middle" font-size="16" font-weight="900" fill="#7dd3fc">لا نِهايَة )</text>`
            }

            <!-- Two lanterns -->
            <circle cx="155" cy="88" r="11" fill="#fffdf7" stroke="#f97316" stroke-width="3" />
            <text x="155" y="128" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">ع</text>
            <circle cx="325" cy="88" r="11" fill="#fffdf7" stroke="#f97316" stroke-width="3" />
            <text x="325" y="128" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">م</text>

            <text x="240" y="166" text-anchor="middle" font-size="21" font-weight="900" fill="#fde68a">
                ${isSeg ? '[ ع م ] قِطْعَة مُسْتَقِيمَة' : isRay ? '[ ع م ) نِصْفُ مُسْتَقِيم' : '( ع م ) مُسْتَقِيم'}
            </text>
        </svg>`;
    }

    // Exact 5 worksheet origami shapes centered at (150, 120)
    function origamiShapeArtwork(shapeId) {
        if (shapeId === 'bee') {
            return `
                <ellipse cx="110" cy="110" rx="40" ry="18" transform="rotate(-14 110 110)" fill="#e0f2fe" stroke="#1e293b" stroke-width="3" />
                <ellipse cx="190" cy="110" rx="40" ry="18" transform="rotate(14 190 110)" fill="#e0f2fe" stroke="#1e293b" stroke-width="3" />
                <ellipse cx="117" cy="144" rx="28" ry="14" transform="rotate(12 117 144)" fill="#bae6fd" stroke="#1e293b" stroke-width="3" />
                <ellipse cx="183" cy="144" rx="28" ry="14" transform="rotate(-12 183 144)" fill="#bae6fd" stroke="#1e293b" stroke-width="3" />
                <ellipse cx="150" cy="134" rx="20" ry="44" fill="#fde047" stroke="#1e293b" stroke-width="3.2" />
                <line x1="132" y1="120" x2="168" y2="120" stroke="#1e293b" stroke-width="4" />
                <line x1="131" y1="138" x2="169" y2="138" stroke="#1e293b" stroke-width="4" />
                <line x1="135" y1="156" x2="165" y2="156" stroke="#1e293b" stroke-width="4" />
                <circle cx="150" cy="78" r="18" fill="#fef08a" stroke="#1e293b" stroke-width="3.2" />
                <circle cx="143" cy="75" r="3.2" fill="#1e293b" />
                <circle cx="157" cy="75" r="3.2" fill="#1e293b" />
                <path d="M 142 62 Q 134 44 126 42" fill="none" stroke="#1e293b" stroke-width="2.8" stroke-linecap="round" />
                <path d="M 158 62 Q 166 44 174 42" fill="none" stroke="#1e293b" stroke-width="2.8" stroke-linecap="round" />
            `;
        }
        if (shapeId === 'trapezoid') {
            return `<polygon points="104,64 196,64 236,178 64,178" fill="#fed7aa" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round" />`;
        }
        if (shapeId === 'apple') {
            return `
                <path d="M 150 82 C 122 58 76 74 78 122 C 80 164 114 192 142 184 C 147 182 153 182 158 184 C 186 192 220 164 222 122 C 224 74 178 58 150 82 Z" fill="#f87171" stroke="#1e293b" stroke-width="3.5" />
                <line x1="150" y1="82" x2="150" y2="48" stroke="#78350f" stroke-width="4.5" stroke-linecap="round" />
                <path d="M 150 62 C 132 44 108 50 112 68 C 122 76 140 72 150 62 Z" fill="#4ade80" stroke="#1e293b" stroke-width="2.8" />
                <path d="M 150 62 C 168 44 192 50 188 68 C 178 76 160 72 150 62 Z" fill="#4ade80" stroke="#1e293b" stroke-width="2.8" />
            `;
        }
        if (shapeId === 'face_square') {
            return `
                <rect x="78" y="48" width="144" height="144" rx="16" fill="#fef3c7" stroke="#1e293b" stroke-width="3.6" />
                <circle cx="122" cy="98" r="10" fill="#1e293b" />
                <circle cx="178" cy="98" r="10" fill="#1e293b" />
                <circle cx="125" cy="95" r="3" fill="#fff" />
                <circle cx="181" cy="95" r="3" fill="#fff" />
                <path d="M 114 140 Q 150 174 186 140" fill="none" stroke="#e05a3a" stroke-width="6" stroke-linecap="round" />
            `;
        }
        // left_triangle: points strictly left so ONLY horizontal symmetry works
        return `<polygon points="56,120 230,52 230,188" fill="#a7f3d0" stroke="#1e293b" stroke-width="3.6" stroke-linejoin="round" />`;
    }

    function renderOrigamiSVG(shapeId, axis, folded, swipePreview, showDemo) {
        const art = origamiShapeArtwork(shapeId);
        const match = axis ? validateSymmetryAxis(shapeId, axis).ok : false;
        let mirrorOverlay = '';
        if (folded && axis) {
            let transform = '';
            if (axis === 'vertical') transform = 'translate(300, 0) scale(-1, 1)';
            else if (axis === 'horizontal') transform = 'translate(0, 240) scale(1, -1)';
            else transform = 'translate(150, 120) rotate(-90) scale(1, -1) translate(-150, -120)';
            mirrorOverlay = `
                <g transform="${transform}" opacity="${match ? '0.45' : '0.68'}" style="mix-blend-mode: multiply;">
                    ${art}
                </g>`;
        }

        let axisLine = '';
        if (axis === 'vertical') {
            axisLine = `<line x1="150" y1="16" x2="150" y2="224" stroke="${folded ? (match ? '#16a34a' : '#dc2626') : '#0f766e'}" stroke-width="5" stroke-dasharray="10 7" stroke-linecap="round" />`;
        } else if (axis === 'horizontal') {
            axisLine = `<line x1="20" y1="120" x2="280" y2="120" stroke="${folded ? (match ? '#16a34a' : '#dc2626') : '#0f766e'}" stroke-width="5" stroke-dasharray="10 7" stroke-linecap="round" />`;
        } else if (axis === 'diagonal') {
            axisLine = `<line x1="40" y1="30" x2="260" y2="210" stroke="#dc2626" stroke-width="5" stroke-dasharray="10 7" stroke-linecap="round" />`;
        }

        const liveStroke = swipePreview
            ? `<line x1="${swipePreview.x1}" y1="${swipePreview.y1}" x2="${swipePreview.x2}" y2="${swipePreview.y2}" stroke="#f59e0b" stroke-width="6" stroke-linecap="round" />`
            : '';

        const demoGuide = showDemo && !folded && !swipePreview
            ? (shapeId === 'left_triangle'
                ? `<g class="ga-swipe-demo horiz"><text x="150" y="132" text-anchor="middle" font-size="30">👆</text></g>`
                : `<g class="ga-swipe-demo"><text x="158" y="128" text-anchor="middle" font-size="30">👆</text></g>`)
            : '';

        return `
        <svg class="ga-origami-svg" data-ga-origami-pad="1" viewBox="0 0 300 240" role="img" aria-label="ورقة الأوريغامي للطي والتناظر">
            ${art}
            ${mirrorOverlay}
            ${axisLine}
            ${liveStroke}
            ${demoGuide}
        </svg>`;
    }

    // Real 3D Perspective Engine for Cube, Cuboid & Pyramid
    function project3D(pt, rxDeg, ryDeg, cx, cy, scale) {
        const rx = rxDeg * Math.PI / 180;
        const ry = ryDeg * Math.PI / 180;
        const x1 = pt[0] * Math.cos(ry) - pt[2] * Math.sin(ry);
        const z1 = pt[0] * Math.sin(ry) + pt[2] * Math.cos(ry);
        const y2 = pt[1] * Math.cos(rx) - z1 * Math.sin(rx);
        const z2 = pt[1] * Math.sin(rx) + z1 * Math.cos(rx);
        const d = 4.6;
        const k = (d / (d - z2)) * scale;
        return { x: cx + x1 * k, y: cy + y2 * k, z: z2 };
    }

    function renderCube3DSVG() {
        if (ui.cubeUnfolded) {
            const cells = [
                { x: 140, y: 20,  n: '١', c: '#14b8a6' },
                { x: 75,  y: 85,  n: '٢', c: '#f59e0b' },
                { x: 140, y: 85,  n: '٣', c: '#e05a3a' },
                { x: 205, y: 85,  n: '٤', c: '#3b82f6' },
                { x: 270, y: 85,  n: '٥', c: '#8b5cf6' },
                { x: 140, y: 150, n: '٦', c: '#22c55e' }
            ];
            return `
            <svg class="ga-3d-svg" viewBox="0 0 410 245" role="img" aria-label="شبكة المكعب المفرودة ٦ مربعات">
                ${cells.map(cl => `
                    <rect x="${cl.x}" y="${cl.y}" width="62" height="62" rx="8" fill="${cl.c}" fill-opacity="0.82" stroke="#1e293b" stroke-width="3" />
                    <text x="${cl.x + 31}" y="${cl.y + 39}" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">⭐ ${cl.n}</text>
                `).join('')}
                <text x="205" y="234" text-anchor="middle" font-size="18" font-weight="900" fill="#0f766e">٦ سُطوحٍ كُلُّها مُرَبَّعاتٌ!</text>
            </svg>`;
        }
        const V = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
        const P = V.map(v => project3D(v, ui.rotX, ui.rotY, 205, 122, 66));
        const faces = [
            { idx: [4,5,6,7], color: '#e05a3a', num: '١' },
            { idx: [1,0,3,2], color: '#14b8a6', num: '٢' },
            { idx: [5,1,2,6], color: '#f59e0b', num: '٣' },
            { idx: [0,4,7,3], color: '#3b82f6', num: '٤' },
            { idx: [0,1,5,4], color: '#8b5cf6', num: '٥' },
            { idx: [7,6,2,3], color: '#22c55e', num: '٦' }
        ].map((f, i) => ({
            ...f,
            order: i,
            z: f.idx.reduce((s, k) => s + P[k].z, 0) / 4,
            cx: f.idx.reduce((s, k) => s + P[k].x, 0) / 4,
            cy: f.idx.reduce((s, k) => s + P[k].y, 0) / 4
        })).sort((a, b) => a.z - b.z);

        return `
        <svg class="ga-3d-svg" data-ga-drag3d="1" viewBox="0 0 410 245" role="img" aria-label="مكعب ثلاثي الأبعاد قابل للتدوير">
            ${faces.map(f => {
                const stamped = f.order < ui.cubeStickers;
                const pts = f.idx.map(k => `${P[k].x.toFixed(1)},${P[k].y.toFixed(1)}`).join(' ');
                return `
                    <polygon points="${pts}" fill="${stamped ? f.color : '#fffdf8'}" fill-opacity="${stamped ? 0.86 : 0.72}" stroke="#1e293b" stroke-width="3" stroke-linejoin="round" />
                    ${stamped ? `<text x="${f.cx.toFixed(1)}" y="${(f.cy + 7).toFixed(1)}" text-anchor="middle" font-size="20" font-weight="900" fill="#fff">⭐${f.num}</text>` : ''}
                `;
            }).join('')}
        </svg>`;
    }

    function renderCuboid3DSVG() {
        const V = [[-1.35,-0.75,-0.8],[1.35,-0.75,-0.8],[1.35,0.75,-0.8],[-1.35,0.75,-0.8],[-1.35,-0.75,0.8],[1.35,-0.75,0.8],[1.35,0.75,0.8],[-1.35,0.75,0.8]];
        const P = V.map(v => project3D(v, ui.rotX, ui.rotY, 205, 122, 68));
        const groups = [
            { color: '#16a34a', edges: [[0,1],[3,2],[4,5],[7,6]] },
            { color: '#ea580c', edges: [[0,3],[1,2],[4,7],[5,6]] },
            { color: '#2563eb', edges: [[0,4],[1,5],[2,6],[3,7]] }
        ];
        const lines = groups.map((g, gi) => {
            const lit = gi < ui.cuboidGroups;
            return g.edges.map(([a, b]) =>
                `<line x1="${P[a].x.toFixed(1)}" y1="${P[a].y.toFixed(1)}" x2="${P[b].x.toFixed(1)}" y2="${P[b].y.toFixed(1)}" stroke="${lit ? g.color : '#cbd5e1'}" stroke-width="${lit ? 6 : 3}" stroke-linecap="round" />`
            ).join('');
        }).join('');
        return `
        <svg class="ga-3d-svg" data-ga-drag3d="1" viewBox="0 0 410 245" role="img" aria-label="متوازي مستطيلات ثلاثي الأبعاد له ١٢ حرفاً">
            ${lines}
            ${P.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="#1e293b" />`).join('')}
        </svg>`;
    }

    function renderPyramid3DSVG() {
        const V = [[-1,0.8,-1],[1,0.8,-1],[1,0.8,1],[-1,0.8,1],[0,-1.1,0]];
        const P = V.map(v => project3D(v, ui.rotX, ui.rotY, 205, 128, 72));
        const basePts = [0,1,2,3].map(k => `${P[k].x.toFixed(1)},${P[k].y.toFixed(1)}`).join(' ');
        const sideFaces = [[0,1,4],[1,2,4],[2,3,4],[3,0,4]];
        return `
        <svg class="ga-3d-svg" data-ga-drag3d="1" viewBox="0 0 410 245" role="img" aria-label="هرم له قاعدة واحدة ورأس واحد">
            <polygon points="${basePts}" fill="${ui.pyramidCrowned ? '#99f6e4' : '#e2e8f0'}" fill-opacity="0.75" stroke="#0f766e" stroke-width="3.5" />
            ${sideFaces.map(f => {
                const pts = f.map(k => `${P[k].x.toFixed(1)},${P[k].y.toFixed(1)}`).join(' ');
                return `<polygon points="${pts}" fill="#fde68a" fill-opacity="0.45" stroke="#1e293b" stroke-width="3" stroke-linejoin="round" />`;
            }).join('')}
            <circle cx="${P[4].x.toFixed(1)}" cy="${P[4].y.toFixed(1)}" r="10" fill="${ui.pyramidCrowned ? '#f59e0b' : '#cbd5e1'}" stroke="#1e293b" stroke-width="2.5" />
            ${ui.pyramidCrowned ? `<text x="${P[4].x.toFixed(1)}" y="${(P[4].y - 16).toFixed(1)}" text-anchor="middle" font-size="28">👑</text>` : ''}
        </svg>`;
    }

    function renderTrainLinesSVG() {
        const ang = ui.lineAngle;
        const isParallel = ang === 0;
        const isPerp = ang === 90;
        const cx = 205, cy = 122;

        if (isParallel) {
            return `
            <svg class="ga-3d-svg" viewBox="0 0 410 245" role="img" aria-label="مستقيمان متوازيان مثل سكة القطار">
                <line x1="36" y1="88" x2="374" y2="88" stroke="#1d4e89" stroke-width="7" stroke-linecap="round" />
                <line x1="36" y1="156" x2="374" y2="156" stroke="#e05a3a" stroke-width="7" stroke-linecap="round" />
                <text x="115" y="76" font-size="28">🚂</text>
                <text x="265" y="144" font-size="28">🚆</text>
                <text x="205" y="216" text-anchor="middle" font-size="20" font-weight="900" fill="#0f766e">║ مُتَوازِيانِ — لا يَلْتَقِيانِ أَبَداً!</text>
            </svg>`;
        }

        const rad = ang * Math.PI / 180;
        const len = 100;
        const x1 = cx - Math.cos(rad) * len, y1 = cy - Math.sin(rad) * len;
        const x2 = cx + Math.cos(rad) * len, y2 = cy + Math.sin(rad) * len;

        return `
        <svg class="ga-3d-svg" viewBox="0 0 410 245" role="img" aria-label="مستقيمان متقاطعان أو متعامدان">
            ${isPerp ? `
                <rect x="${cx - 28}" y="${cy - 28}" width="28" height="28" fill="#fef08a" stroke="#d97706" stroke-width="2.5" />
                <rect x="${cx}" y="${cy - 28}" width="28" height="28" fill="#fef08a" stroke="#d97706" stroke-width="2.5" />
                <rect x="${cx - 28}" y="${cy}" width="28" height="28" fill="#fef08a" stroke="#d97706" stroke-width="2.5" />
                <rect x="${cx}" y="${cy}" width="28" height="28" fill="#fef08a" stroke="#d97706" stroke-width="2.5" />
            ` : ''}
            <line x1="65" y1="${cy}" x2="345" y2="${cy}" stroke="#1d4e89" stroke-width="7" stroke-linecap="round" />
            <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#e05a3a" stroke-width="7" stroke-linecap="round" />
            <circle cx="${cx}" cy="${cy}" r="6" fill="#0f766e" />
            <text x="205" y="226" text-anchor="middle" font-size="19" font-weight="900" fill="${isPerp ? '#15803d' : '#b45309'}">
                ${isPerp ? '✨ مُتَعامِدانِ — ٤ زَوايا طَبوقَة (٩٠°)!' : `مُتَقاطِعانِ بِزاوِيَةِ ${toArabicDigits(ang)}° — حَرِّكي إِلى ٩٠°!`}
            </text>
        </svg>`;
    }

    // Visual cartoon scene for World 4 Trickster Theater
    function renderTricksterSceneSVG(scene, healed) {
        if (scene === 'cube_squares') {
            return `<svg viewBox="0 0 240 130" width="220" height="120" aria-hidden="true">
                <rect x="42" y="34" width="60" height="60" rx="6" fill="#99f6e4" stroke="#0f766e" stroke-width="3" />
                <polygon points="102,34 134,14 134,74 102,94" fill="#5eead4" stroke="#0f766e" stroke-width="3" />
                <polygon points="42,34 74,14 134,14 102,34" fill="#ccfbf1" stroke="#0f766e" stroke-width="3" />
                <text x="176" y="72" font-size="34">🟦×٦</text>
            </svg>`;
        }
        if (scene === 'parallel_crash') {
            return healed
                ? `<svg viewBox="0 0 240 130" width="220" height="120" aria-hidden="true">
                    <line x1="20" y1="42" x2="220" y2="42" stroke="#16a34a" stroke-width="6" stroke-linecap="round" />
                    <line x1="20" y1="90" x2="220" y2="90" stroke="#16a34a" stroke-width="6" stroke-linecap="round" />
                    <text x="120" y="32" text-anchor="middle" font-size="22">🚆✨</text>
                    <text x="120" y="118" text-anchor="middle" font-size="16" font-weight="900" fill="#15803d">لا يَلْتَقِيانِ أَبَداً!</text>
                  </svg>`
                : `<svg viewBox="0 0 240 130" width="220" height="120" aria-hidden="true">
                    <line x1="20" y1="30" x2="220" y2="100" stroke="#dc2626" stroke-width="6" stroke-linecap="round" />
                    <line x1="20" y1="100" x2="220" y2="30" stroke="#dc2626" stroke-width="6" stroke-linecap="round" />
                    <text x="120" y="74" text-anchor="middle" font-size="30">💥</text>
                  </svg>`;
        }
        if (scene === 'circle_corners') {
            return healed
                ? `<svg viewBox="0 0 240 130" width="220" height="120" aria-hidden="true">
                    <polygon points="120,16 56,108 184,108" fill="#bbf7d0" stroke="#15803d" stroke-width="4" />
                    <circle cx="120" cy="16" r="6" fill="#e05a3a" /><circle cx="56" cy="108" r="6" fill="#e05a3a" /><circle cx="184" cy="108" r="6" fill="#e05a3a" />
                  </svg>`
                : `<svg viewBox="0 0 240 130" width="220" height="120" aria-hidden="true">
                    <circle cx="120" cy="66" r="44" fill="#fde68a" stroke="#1e293b" stroke-width="4" />
                    <text x="120" y="74" text-anchor="middle" font-size="24" font-weight="900" fill="#b91c1c">٣ زَوايا؟ 🤨</text>
                  </svg>`;
        }
        if (scene === 'cuboid_12') {
            return `<svg viewBox="0 0 240 130" width="220" height="120" aria-hidden="true">
                <rect x="34" y="42" width="110" height="58" fill="#e0f2fe" stroke="#1d4e89" stroke-width="3.5" />
                <polygon points="34,42 66,20 176,20 144,42" fill="#bae6fd" stroke="#1d4e89" stroke-width="3.5" />
                <polygon points="144,42 176,20 176,78 144,100" fill="#93c5fd" stroke="#1d4e89" stroke-width="3.5" />
                <text x="205" y="70" text-anchor="middle" font-size="22" font-weight="900" fill="#0f766e">١٢</text>
            </svg>`;
        }
        if (scene === 'line_wall') {
            return healed
                ? `<svg viewBox="0 0 240 130" width="220" height="120" aria-hidden="true">
                    <line x1="22" y1="65" x2="218" y2="65" stroke="#16a34a" stroke-width="6" />
                    <polygon points="14,65 32,54 32,76" fill="#16a34a" />
                    <polygon points="226,65 208,54 208,76" fill="#16a34a" />
                    <text x="120" y="108" text-anchor="middle" font-size="16" font-weight="900" fill="#15803d">بِلا بِدايَةٍ وَبِلا نِهايَة!</text>
                  </svg>`
                : `<svg viewBox="0 0 240 130" width="220" height="120" aria-hidden="true">
                    <line x1="22" y1="65" x2="180" y2="65" stroke="#dc2626" stroke-width="6" />
                    <polygon points="14,65 32,54 32,76" fill="#dc2626" />
                    <rect x="180" y="30" width="16" height="70" rx="4" fill="#991b1b" />
                    <text x="188" y="22" text-anchor="middle" font-size="18">🧱</text>
                  </svg>`;
        }
        if (scene === 'rect_sides') {
            return healed
                ? `<svg viewBox="0 0 240 130" width="220" height="120" aria-hidden="true">
                    <rect x="78" y="22" width="84" height="84" rx="6" fill="#bbf7d0" stroke="#15803d" stroke-width="4" />
                    <text x="120" y="72" text-anchor="middle" font-size="19" font-weight="900" fill="#15803d">المُرَبَّع!</text>
                  </svg>`
                : `<svg viewBox="0 0 240 130" width="220" height="120" aria-hidden="true">
                    <rect x="26" y="42" width="188" height="48" rx="6" fill="#fee2e2" stroke="#dc2626" stroke-width="4" />
                    <text x="120" y="34" text-anchor="middle" font-size="15" font-weight="900" fill="#b91c1c">طَويلٌ جِدّاً</text>
                    <text x="120" y="72" text-anchor="middle" font-size="16" font-weight="900" fill="#991b1b">قَصيرٌ!</text>
                  </svg>`;
        }
        return `<svg viewBox="0 0 240 130" width="220" height="120" aria-hidden="true">
            <ellipse cx="90" cy="65" rx="34" ry="20" fill="#bae6fd" stroke="#0f766e" stroke-width="3" />
            <ellipse cx="150" cy="65" rx="34" ry="20" fill="#bae6fd" stroke="#0f766e" stroke-width="3" />
            <line x1="120" y1="16" x2="120" y2="114" stroke="#d97706" stroke-width="4" stroke-dasharray="7 5" />
        </svg>`;
    }

    // Exact 8 Q3 Shape Drawings
    function renderShapeSVG(shapeId, size) {
        const w = size || 170;
        const h = Math.round(w * 0.68);
        const map = {
            open_curve: `<path d="M 30 85 C 40 20, 100 18, 110 60 C 118 96, 152 88, 160 32" fill="none" stroke="#1d4e89" stroke-width="5.5" stroke-linecap="round" />`,
            ray: `<line x1="32" y1="62" x2="162" y2="62" stroke="#0f766e" stroke-width="5.5" stroke-linecap="round" /><circle cx="32" cy="62" r="7" fill="#e05a3a" /><polygon points="174,62 154,52 154,72" fill="#0f766e" />`,
            square: `<rect x="52" y="18" width="82" height="82" rx="4" fill="#fef3c7" stroke="#b45309" stroke-width="4.5" />`,
            intersecting: `<line x1="30" y1="24" x2="160" y2="96" stroke="#1d4e89" stroke-width="5" stroke-linecap="round" /><line x1="30" y1="96" x2="160" y2="24" stroke="#e05a3a" stroke-width="5" stroke-linecap="round" /><circle cx="95" cy="60" r="5" fill="#1e293b" />`,
            angle: `<line x1="42" y1="94" x2="156" y2="94" stroke="#0f766e" stroke-width="5" stroke-linecap="round" /><line x1="42" y1="94" x2="128" y2="22" stroke="#0f766e" stroke-width="5" stroke-linecap="round" /><path d="M 76 94 A 34 34 0 0 0 68 71" fill="none" stroke="#e05a3a" stroke-width="3.5" /><circle cx="42" cy="94" r="5.5" fill="#e05a3a" />`,
            circle: `<circle cx="95" cy="59" r="42" fill="#e0f2fe" stroke="#1d4e89" stroke-width="4.5" />`,
            parallel: `<line x1="28" y1="40" x2="162" y2="40" stroke="#0f766e" stroke-width="5" stroke-linecap="round" /><line x1="28" y1="80" x2="162" y2="80" stroke="#0f766e" stroke-width="5" stroke-linecap="round" />`,
            cube: `<rect x="52" y="38" width="58" height="58" fill="#ccfbf1" stroke="#0f766e" stroke-width="3.8" /><polygon points="52,38 78,16 136,16 110,38" fill="#99f6e4" stroke="#0f766e" stroke-width="3.8" /><polygon points="110,38 136,16 136,74 110,96" fill="#5eead4" stroke="#0f766e" stroke-width="3.8" />`
        };
        return `<svg width="${w}" height="${h}" viewBox="0 0 190 120" role="img" aria-label="شكل هندسي">${map[shapeId] || ''}</svg>`;
    }

    // ── 5. RENDERING ALL 6 WORLDS + LIVING MAP + PARENT MODAL ───────────────

    function renderHUD() {
        return `
        <header class="ga-hud">
            <div class="ga-hud-group">
                ${ui.world === 'map'
                    ? `<button type="button" class="ga-icon-btn" data-ga-action="exit-app">🏠 الرئيسية</button>`
                    : `<button type="button" class="ga-icon-btn" data-ga-action="go-world" data-ga-val="map">🗺️ الخريطة</button>`}
                <button type="button" class="ga-icon-btn ${ui.autoVoice ? 'voice-on' : 'voice-off'}" data-ga-action="toggle-voice" aria-pressed="${ui.autoVoice}">
                    ${ui.autoVoice ? '🔊 الصوت' : '🔇 صامت'}
                </button>
            </div>

            <nav class="ga-necklace" aria-label="جواهر التقدم">
                ${ISLANDS.map(isl => {
                    const done = islandDone(isl.id);
                    const cur = ui.world === isl.id;
                    return `<button type="button" class="ga-gem ${done ? 'done' : ''} ${cur ? 'current' : ''}" data-ga-action="go-world" data-ga-val="${isl.id}" title="${isl.name}">${done ? '⭐' : isl.icon}</button>`;
                }).join('')}
            </nav>

            <div class="ga-hud-group">
                <button type="button" class="ga-icon-btn parent-btn" data-ga-action="open-parent">👨‍👧 الأهل</button>
            </div>
        </header>`;
    }

    function renderMapWorld() {
        const nextId = nextUnfinishedIsland();
        const doneCount = ISLANDS.filter(i => islandDone(i.id)).length;
        return `
        <section class="ga-map-stage">
            <div class="ga-map-hero">
                <div class="ga-owl-bubble">
                    <button type="button" class="ga-owl-avatar" data-ga-action="speak" data-ga-val="مَرْحَباً يا ميرنا! اِضْغَطي عَلى الجَزيرَةِ المُضيئَةِ لِنَلْعَبَ مَعاً بِالهَنْدَسَة!" aria-label="استمعي للبومة">🦉</button>
                    <div>
                        <h1 class="ga-owl-title">مُغامَرَةُ النّورِ وَالوَرَق ✨</h1>
                        <p class="ga-owl-sub">${doneCount === 6 ? '👑 بَطَلَةُ الهَنْدَسَةِ! أَتْمَمْتِ كُلَّ الجُزُر!' : `اِضْغَطي 🦉 لِتَسْمَعي، ثُمَّ اِبْدَئي اللَّعِب!`}</p>
                    </div>
                </div>
                <button type="button" class="ga-play-big" data-ga-action="go-world" data-ga-val="${nextId}">
                    ▶ اِلْعَبي الآن!
                </button>
            </div>

            <div class="ga-islands-grid">
                ${ISLANDS.map(isl => {
                    const done = islandDone(isl.id);
                    const isNext = !done && isl.id === nextId;
                    let badge = '';
                    if (isl.id === 'laser') badge = `${toArabicDigits(Object.keys(progress.blueprintSolved).length)} / ٦`;
                    if (isl.id === 'origami') badge = `${toArabicDigits(Object.keys(progress.origamiSolved).length)} / ٥`;
                    if (isl.id === 'solids') badge = `${toArabicDigits(Object.values(progress.solidsDone).filter(Boolean).length)} / ٤`;
                    if (isl.id === 'trickster') badge = `${toArabicDigits(Object.keys(progress.tricksterSolved).length)} / ٧`;
                    if (isl.id === 'bridge') badge = `${toArabicDigits(Object.keys(progress.bridgeShapesSolved).length + Object.keys(progress.bridgeMcqSolved).length)} / ١٣`;
                    if (isl.id === 'exam') badge = `${toArabicDigits(progress.bestExamScore)} / ٣٥`;
                    return `
                    <button type="button" class="ga-island ${done ? 'done' : ''} ${isNext ? 'next-up' : ''}" data-ga-action="go-world" data-ga-val="${isl.id}">
                        <span class="ga-island-num">${done ? '✓' : isl.num}</span>
                        ${isNext ? `<span class="ga-hand-badge" aria-hidden="true">👆</span>` : ''}
                        <div class="ga-island-icon">${isl.icon}</div>
                        <div class="ga-island-name">${isl.name}</div>
                        <div class="ga-island-stars">${badge}</div>
                    </button>`;
                }).join('')}
            </div>
        </section>`;
    }

    // World 1: Laser & Gates + Lantern Map (Q1)
    function renderLaserWorld() {
        if (ui.laserStage === 'gates') {
            const triedCount = Object.values(ui.gatesTried).filter(Boolean).length;
            const voicePrompt = ui.gateMode === 'segment'
                ? 'قِطْعَةٌ مُسْتَقِيمَةٌ: لَها بَوّابَتانِ، بِدايَةٌ وَنِهايَة!'
                : ui.gateMode === 'ray'
                    ? 'نِصْفُ مُسْتَقِيمٍ: بَوّابَةُ بِدايَةٍ وَسَهْمٌ بِلا نِهايَة!'
                    : ui.gateMode === 'line'
                        ? 'مُسْتَقِيمٌ: لَيْسَ لَهُ بِدايَةٌ وَلَيْسَ لَهُ نِهايَة!'
                        : 'النُّقْطَةُ: هِيَ أَثَرُ رَأْسِ القَلَمِ عَلى الوَرَقَة!';
            return `
            <section class="ga-arena">
                <div class="ga-stage-bar">
                    <div class="ga-mascot-prompt">
                        <button type="button" class="ga-speak-orb" data-ga-action="speak" data-ga-val="${esc(voicePrompt)}">🔊</button>
                        <div>
                            <h2 class="ga-prompt-word">🔦 جَرِّبي البَوّاباتِ السِّحْرِيَّة!</h2>
                            <p class="ga-prompt-mini">اِلْمَسي كُلَّ زِرٍّ لِتَري كَيْفَ يَتَحَرَّكُ الشُّعاع</p>
                        </div>
                    </div>
                    <button type="button" class="ga-btn ga-btn-coral" data-ga-action="laser-to-missions">
                        🗺️ خَريطَةُ الفَوانيس ←
                    </button>
                </div>

                <div class="ga-laser-stage">
                    ${renderGateSandboxSVG(ui.gateMode)}
                </div>

                <div class="ga-gate-dock">
                    <button type="button" class="ga-gate-tool ${ui.gateMode === 'segment' ? 'active' : ''}" data-ga-action="gate-mode" data-ga-val="segment">
                        <span class="ga-bracket-sym">[ ع م ]</span>
                        <strong>🧱 قِطْعَة مُسْتَقِيمَة</strong>
                    </button>
                    <button type="button" class="ga-gate-tool ${ui.gateMode === 'ray' ? 'active' : ''}" data-ga-action="gate-mode" data-ga-val="ray">
                        <span class="ga-bracket-sym">[ ع م )</span>
                        <strong>➡️ نِصْفُ مُسْتَقِيم</strong>
                    </button>
                    <button type="button" class="ga-gate-tool ${ui.gateMode === 'line' ? 'active' : ''}" data-ga-action="gate-mode" data-ga-val="line">
                        <span class="ga-bracket-sym">( ع م )</span>
                        <strong>⬅️➡️ مُسْتَقِيم</strong>
                    </button>
                </div>

                <div class="ga-btn-row">
                    <button type="button" class="ga-btn ${ui.gateMode === 'dot' ? 'ga-btn-gold' : 'ga-btn-soft'}" data-ga-action="gate-mode" data-ga-val="dot">
                        ✏️● لَمْسَةُ القَلَمِ (النُّقْطَة)
                    </button>
                    ${triedCount >= 2 ? `<button type="button" class="ga-btn ga-btn-teal" data-ga-action="laser-to-missions">✨ هَيّا إِلى خَريطَةِ الفَوانيس! ←</button>` : ''}
                </div>
            </section>`;
        }

        const mission = BLUEPRINT_MISSIONS[ui.bpIdx] || BLUEPRINT_MISSIONS[0];
        const hlLine = (ui.bpFeedback?.ok && ui.bpFeedback?.lineName && (mission.id === 'line' || mission.id === 'parallel'))
            ? ui.bpFeedback.lineName
            : null;
        let codePreview = '؟';
        if (ui.bpSelected.length) {
            if (mission.id === 'segment') codePreview = `[ ${ui.bpSelected.join(' ')} ]`;
            else if (mission.id === 'ray') codePreview = `[ ${ui.bpSelected.join(' ')} )`;
            else if (mission.id === 'line' || mission.id === 'parallel') codePreview = `( ${ui.bpSelected.join(' ')} )`;
            else if (mission.id === 'angle') codePreview = `∠ ${ui.bpSelected.join(' ')}`;
            else codePreview = ui.bpSelected[0];
        }

        return `
        <section class="ga-arena">
            <div class="ga-stage-bar">
                <div class="ga-mascot-prompt">
                    <button type="button" class="ga-speak-orb" data-ga-action="speak" data-ga-val="${esc(mission.voice)}">🔊</button>
                    <div>
                        <h2 class="ga-prompt-word">${mission.icon} ${mission.shortTitle}</h2>
                        <p class="ga-prompt-mini">اِلْمَسي ${toArabicDigits(mission.needed)} فانوس عَلى الخَريطَة</p>
                    </div>
                </div>
                <div class="ga-dots-track">
                    ${BLUEPRINT_MISSIONS.map((m, idx) => `<span class="ga-dot ${progress.blueprintSolved[m.id] ? 'done' : idx === ui.bpIdx ? 'now' : ''}"></span>`).join('')}
                </div>
            </div>

            <div class="ga-laser-stage">
                ${renderLanternMapSVG(true, ui.bpSelected, hlLine)}
                <div class="ga-sel-strip">
                    ${ui.bpSelected.length
                        ? ui.bpSelected.map(p => `<span class="ga-sel-pill">${p}</span>`).join('')
                        : `<span>👆 اِلْمَسي الفَوانيسَ فَوْق...</span>`}
                    <span class="ga-sel-code">${codePreview}</span>
                </div>
            </div>

            <div class="ga-btn-row">
                <button type="button" class="ga-btn ga-btn-teal" data-ga-action="bp-check">✨ أَشْعِلي النّور!</button>
                <button type="button" class="ga-btn ga-btn-soft" data-ga-action="bp-clear">🔄 مَسْح</button>
                <button type="button" class="ga-btn ga-btn-soft" data-ga-action="bp-demo">💡 أَرِيني مِثالاً</button>
                <button type="button" class="ga-btn ga-btn-soft" data-ga-action="laser-to-gates">🧱 البَوّابات</button>
            </div>

            ${ui.bpFeedback ? `
                <div class="ga-banner ${ui.bpFeedback.ok ? 'ok' : 'warn'}">
                    <span>${ui.bpFeedback.ok ? '🌟 ' + esc(ui.bpFeedback.msg) : '💡 ' + esc(ui.bpFeedback.reason)}</span>
                    ${ui.bpFeedback.ok ? `
                        <button type="button" class="ga-btn ga-btn-coral" data-ga-action="bp-next">
                            ${ui.bpIdx < BLUEPRINT_MISSIONS.length - 1 ? 'التّالي ←' : '🦋 إِلى الأُورِيغامي ←'}
                        </button>` : ''}
                </div>` : ''}
        </section>`;
    }

    // World 2: Real Finger-Swipe Origami Slicer (Q5)
    function renderOrigamiWorld() {
        const shape = ORIGAMI_SHAPES[ui.origamiIdx] || ORIGAMI_SHAPES[0];
        const ok = ui.origamiFeedback?.ok === true;
        const showDemo = !progress.origamiSolved[shape.id] && (ui.origamiIdx === 0 || ui.origamiIdx === 4);

        return `
        <section class="ga-arena">
            <div class="ga-stage-bar">
                <div class="ga-mascot-prompt">
                    <button type="button" class="ga-speak-orb" data-ga-action="speak" data-ga-val="${esc(shape.voice)}">🔊</button>
                    <div>
                        <h2 class="ga-prompt-word">✂️ ${shape.icon} ${shape.vowelled}</h2>
                        <p class="ga-prompt-mini">اِسْحَبي إِصْبَعَكِ فَوْقَ الشَّكْلِ لِتَطْوِيهِ إِلى نِصْفَيْنِ طَبوقَيْن!</p>
                    </div>
                </div>
                <div class="ga-dots-track">
                    ${ORIGAMI_SHAPES.map((s, idx) => `<span class="ga-dot ${progress.origamiSolved[s.id] ? 'done' : idx === ui.origamiIdx ? 'now' : ''}"></span>`).join('')}
                </div>
            </div>

            <div class="ga-shape-strip">
                ${ORIGAMI_SHAPES.map((s, idx) => `
                    <button type="button" class="ga-shape-chip ${idx === ui.origamiIdx ? 'active' : ''} ${progress.origamiSolved[s.id] ? 'done' : ''}" data-ga-action="origami-pick" data-ga-val="${idx}">
                        <span>${s.icon}</span>
                        ${progress.origamiSolved[s.id] ? '<span>✓</span>' : ''}
                    </button>
                `).join('')}
            </div>

            <div class="ga-origami-table">
                ${renderOrigamiSVG(shape.id, ui.origamiAxis, ui.origamiFolded, ui.swipePreview, showDemo)}
            </div>

            <div class="ga-btn-row">
                <button type="button" class="ga-btn ga-btn-teal" data-ga-action="origami-quick" data-ga-val="vertical">↕️ طَيٌّ عَمودِيّ</button>
                <button type="button" class="ga-btn ga-btn-gold" data-ga-action="origami-quick" data-ga-val="horizontal">↔️ طَيٌّ أُفُقِيّ</button>
                ${ui.origamiFolded ? `<button type="button" class="ga-btn ga-btn-soft" data-ga-action="origami-reset">🔄 اِفْتَحي الوَرَقَة</button>` : ''}
            </div>

            ${ui.origamiFeedback ? `
                <div class="ga-banner ${ok ? 'ok' : 'warn'}">
                    <span>${ok ? '🎉 ' + esc(ui.origamiFeedback.text) : '😄 ' + esc(ui.origamiFeedback.text)}</span>
                    ${ok ? `
                        <button type="button" class="ga-btn ga-btn-coral" data-ga-action="origami-next">
                            ${ui.origamiIdx < ORIGAMI_SHAPES.length - 1 ? 'الشَّكْلُ التّالي ←' : '🧊 إِلى وَرْشَةِ 3D ←'}
                        </button>` : ''}
                </div>` : ''}
        </section>`;
    }

    // World 3: 3D Tactile Workshop & Train Tracks
    function renderSolidsWorld() {
        const tabs = [
            { id: 'cube',    icon: '🧊', label: 'المُكَعَّب (٦)' },
            { id: 'cuboid',  icon: '📦', label: 'مُتَوازي (١٢)' },
            { id: 'pyramid', icon: '🔺', label: 'الهَرَم (١)' },
            { id: 'lines',   icon: '🚆', label: 'التَّعامُد (٩٠°)' }
        ];
        const voiceMap = {
            cube: 'اِضْغَطي لِتُلْصِقي ٦ نُجومٍ عَلى سُطوحِ المُكَعَّبِ المُرَبَّعَة، وَدَوِّريهِ بِإِصْبَعِك!',
            cuboid: 'اِضْغَطي لِتُضيئي أَحْرُفَ مُتَوازي المُسْتَطيلاتِ الـ ١٢!',
            pyramid: 'ضَعي التّاجَ عَلى الرَّأْسِ الوَحيدِ لِلْهَرَم!',
            lines: 'حَرِّكي السِّكَّةَ لِتَري التَّوازي لا يَلْتَقيانِ، وَالتَّعامُدَ أَرْبَعَ زَوايا طَبوقَة!'
        };

        let stageSvg = '';
        let controls = '';
        let counter = '';

        if (ui.solidTab === 'cube') {
            stageSvg = renderCube3DSVG();
            counter = `<div class="ga-counter-pill">⭐ ${toArabicDigits(ui.cubeStickers)} / ٦ سُطوحٍ مُرَبَّعَة</div>`;
            controls = `
                <button type="button" class="ga-btn ga-btn-teal" data-ga-action="cube-stamp">⭐ أَلْصِقي نَجْمَةً (${toArabicDigits(ui.cubeStickers)}/٦)</button>
                <button type="button" class="ga-btn ga-btn-coral" data-ga-action="cube-unfold">${ui.cubeUnfolded ? '🧊 أَغْلِقي المُكَعَّب' : '📄 اِفْرِدي الشَّبَكَة'}</button>
                <button type="button" class="ga-btn ga-btn-soft" data-ga-action="rot-3d" data-ga-val="32">↻ دَوِّري</button>`;
        } else if (ui.solidTab === 'cuboid') {
            stageSvg = renderCuboid3DSVG();
            counter = `<div class="ga-counter-pill">💡 ${toArabicDigits(ui.cuboidGroups * 4)} / ١٢ حَرْفاً</div>`;
            controls = `
                <button type="button" class="ga-btn ga-btn-teal" data-ga-action="cuboid-light">💡 أَضيئي ٤ أَحْرُفٍ (${toArabicDigits(ui.cuboidGroups * 4)}/١٢)</button>
                <button type="button" class="ga-btn ga-btn-soft" data-ga-action="rot-3d" data-ga-val="32">↻ دَوِّري</button>`;
        } else if (ui.solidTab === 'pyramid') {
            stageSvg = renderPyramid3DSVG();
            counter = `<div class="ga-counter-pill">${ui.pyramidCrowned ? '👑 قاعِدَةٌ وَرَأْسٌ واحِد!' : '🔺 اِكْتَشِفي الهَرَم!'}</div>`;
            controls = `
                <button type="button" class="ga-btn ga-btn-gold" data-ga-action="pyramid-crown">👑 ضَعي التّاجَ عَلى الرَّأْسِ الوَحيد!</button>
                <button type="button" class="ga-btn ga-btn-soft" data-ga-action="rot-3d" data-ga-val="32">↻ دَوِّري</button>`;
        } else {
            stageSvg = renderTrainLinesSVG();
            counter = `<div class="ga-counter-pill">زاوِيَةُ السِّكَّة: ${toArabicDigits(ui.lineAngle)}°</div>`;
            controls = `
                <input type="range" class="ga-angle-range" min="0" max="90" step="5" value="${ui.lineAngle}" data-ga-range="lines" aria-label="زاوية المستقيمين" />
                <div class="ga-btn-row" style="margin-top:4px;">
                    <button type="button" class="ga-btn ga-btn-soft" data-ga-action="lines-set" data-ga-val="0">🚆 مُتَوازِيانِ (٠°)</button>
                    <button type="button" class="ga-btn ga-btn-teal" data-ga-action="lines-set" data-ga-val="90">✚ مُتَعامِدانِ (٩٠°)</button>
                </div>`;
        }

        const allSolidsDone = islandDone('solids');
        return `
        <section class="ga-arena">
            <div class="ga-stage-bar">
                <div class="ga-mascot-prompt">
                    <button type="button" class="ga-speak-orb" data-ga-action="speak" data-ga-val="${esc(voiceMap[ui.solidTab])}">🔊</button>
                    <div>
                        <h2 class="ga-prompt-word">🧊 وَرْشَةُ المُجَسَّماتِ 3D</h2>
                        <p class="ga-prompt-mini">اِسْحَبي المُجَسَّمَ بِإِصْبَعِكِ لِيَدور!</p>
                    </div>
                </div>
                <div class="ga-dots-track">
                    ${tabs.map(t => `<span class="ga-dot ${progress.solidsDone[t.id] ? 'done' : t.id === ui.solidTab ? 'now' : ''}"></span>`).join('')}
                </div>
            </div>

            <div class="ga-shape-strip">
                ${tabs.map(t => `
                    <button type="button" class="ga-shape-chip ${ui.solidTab === t.id ? 'active' : ''} ${progress.solidsDone[t.id] ? 'done' : ''}" data-ga-action="solid-tab" data-ga-val="${t.id}" style="font-size:0.96rem;">
                        <span>${t.icon}</span><span>${t.label}</span>${progress.solidsDone[t.id] ? '<span>✓</span>' : ''}
                    </button>
                `).join('')}
            </div>

            <div class="ga-3d-stage">
                ${counter}
                ${stageSvg}
                <div class="ga-btn-row">${controls}</div>
            </div>

            ${allSolidsDone ? `
                <div class="ga-banner ok">
                    <span>🌟 بَطَلَة! أَتْقَنْتِ كُلَّ المُجَسَّماتِ وَالتَّعامُد!</span>
                    <button type="button" class="ga-btn ga-btn-coral" data-ga-action="go-world" data-ga-val="trickster">👾 إِلى الكائِنِ المُخادِع ←</button>
                </div>` : ''}
        </section>`;
    }

    // World 4: Visual Trickster Theater (Q4 — 7 True/False + Visual Repair)
    function renderTricksterWorld() {
        const st = TF_STATEMENTS[ui.trickIdx] || TF_STATEMENTS[0];
        let claimHtml = esc(st.vowelled);
        if (!st.isTrue && ui.trickPicked === 'false') {
            claimHtml = ui.trickHealed
                ? `${esc(st.text.replace(st.wrongPart, ''))} <span class="ga-fixed-word">✨ ${esc(st.correctFix)}</span>`
                : esc(st.text).replace(esc(st.wrongPart), `<span class="ga-wrong-word">${esc(st.wrongPart)}</span>`);
        }

        const solvedNow = progress.tricksterSolved[st.id] && (st.isTrue ? ui.trickPicked === 'true' : ui.trickHealed);
        const needRepair = !st.isTrue && ui.trickPicked === 'false' && !ui.trickHealed;

        return `
        <section class="ga-arena">
            <div class="ga-stage-bar">
                <div class="ga-mascot-prompt">
                    <button type="button" class="ga-speak-orb" data-ga-action="speak" data-ga-val="${esc(st.voice)}">🔊</button>
                    <div>
                        <h2 class="ga-prompt-word">👾 أَمْسِكي فَرفور المُخادِع!</h2>
                        <p class="ga-prompt-mini">اِسْمَعي كَلامَ فَرفور وَانْظُري لِلصّورَة: صادِقٌ أَمْ خَدْعَة؟</p>
                    </div>
                </div>
                <div class="ga-dots-track">
                    ${TF_STATEMENTS.map((t, idx) => `<span class="ga-dot ${progress.tricksterSolved[t.id] ? 'done' : idx === ui.trickIdx ? 'now' : ''}"></span>`).join('')}
                </div>
            </div>

            <div class="ga-theater">
                <div class="ga-trickster-row">
                    <div style="font-size:3.2rem;" aria-hidden="true">${ui.trickHealed || (st.isTrue && ui.trickPicked === 'true') ? '😇' : '👾'}</div>
                    <div class="ga-claim-bubble">${claimHtml}</div>
                </div>

                <div style="margin: 6px auto;">
                    ${renderTricksterSceneSVG(st.scene, ui.trickHealed)}
                </div>

                ${!needRepair && !solvedNow ? `
                    <div class="ga-verdict-row">
                        <button type="button" class="ga-verdict-btn truth" data-ga-action="trick-judge" data-ga-val="true">✅ صادِق!</button>
                        <button type="button" class="ga-verdict-btn trick" data-ga-action="trick-judge" data-ga-val="false">🚨 خَدْعَة!</button>
                    </div>` : ''}

                ${needRepair ? `
                    <p style="margin:12px 0 6px;font-weight:900;color:#b91c1c;font-size:1.05rem;">🔧 أَصْلِحي خَدْعَةَ فَرفور!</p>
                    <div class="ga-fix-grid">
                        ${st.fixOptions.map(opt => `
                            <button type="button" class="ga-fix-card" data-ga-action="trick-fix" data-ga-val="${esc(opt.val)}">
                                <span style="font-size:1.45rem;">${opt.icon}</span>
                                <span>${opt.label}</span>
                            </button>
                        `).join('')}
                    </div>` : ''}
            </div>

            ${ui.trickFeedback ? `
                <div class="ga-banner ${ui.trickFeedback.ok ? 'ok' : 'warn'}">
                    <span>${ui.trickFeedback.ok ? '🌟 ' + esc(ui.trickFeedback.text) : '🤔 ' + esc(ui.trickFeedback.text)}</span>
                    ${solvedNow ? `
                        <button type="button" class="ga-btn ga-btn-coral" data-ga-action="trick-next">
                            ${ui.trickIdx < TF_STATEMENTS.length - 1 ? 'المَشْهَدُ التّالي ←' : '🌉 إِلى جِسْرِ الكَلِمات ←'}
                        </button>` : ''}
                </div>` : ''}
        </section>`;
    }

    // World 5: Audio-Picture Word Bridge (Q3 8 shapes + Q2 5 MCQs)
    function renderBridgeWorld() {
        const isShapes = ui.bridgeMode === 'shapes';
        if (isShapes) {
            const item = SHAPE_ID_ITEMS[ui.bridgeIdx] || SHAPE_ID_ITEMS[0];
            const choices = [
                { val: item.label, label: item.vowelled },
                ...item.distractors.map(d => {
                    const found = SHAPE_ID_ITEMS.find(s => s.label === d);
                    return { val: d, label: found ? found.vowelled : d };
                })
            ].sort((a, b) => a.val.localeCompare(b.val, 'ar'));

            return `
            <section class="ga-arena">
                <div class="ga-stage-bar">
                    <div class="ga-mascot-prompt">
                        <button type="button" class="ga-speak-orb" data-ga-action="speak" data-ga-val="ما اِسْمُ هٰذا الشَّكْلِ؟ يُمْكِنُكِ الضَّغْطُ عَلى السَّمّاعَةِ بِجانِبِ كُلِّ كَلِمَةٍ لِتَسْمَعِيها!">🔊</button>
                        <div>
                            <h2 class="ga-prompt-word">🌉 ما اِسْمُ هٰذا الشَّكْل؟</h2>
                            <p class="ga-prompt-mini">اِضْغَطي 🔊 بِجانِبِ أَيِّ كَلِمَةٍ لِتَسْمَعِيها قَبْلَ الاِخْتِيار!</p>
                        </div>
                    </div>
                    <div class="ga-dots-track">
                        ${SHAPE_ID_ITEMS.map((s, idx) => `<span class="ga-dot ${progress.bridgeShapesSolved[s.id] ? 'done' : idx === ui.bridgeIdx ? 'now' : ''}"></span>`).join('')}
                    </div>
                </div>

                <div class="ga-shape-strip">
                    <button type="button" class="ga-shape-chip active" data-ga-action="bridge-mode" data-ga-val="shapes" style="font-size:0.95rem;">🎨 الأَشْكال الـ ٨</button>
                    <button type="button" class="ga-shape-chip" data-ga-action="bridge-mode" data-ga-val="mcq" style="font-size:0.95rem;">💎 أَسْئِلَةُ الوَرَقَةِ الـ ٥</button>
                </div>

                <div class="ga-crystal-box">
                    ${renderShapeSVG(item.id, 210)}
                </div>

                <div class="ga-bubble-grid">
                    ${choices.map(c => `
                        <div class="ga-word-bubble">
                            <button type="button" class="ga-bubble-pick" data-ga-action="bridge-shape-pick" data-ga-val="${esc(c.val)}">${c.label}</button>
                            <button type="button" class="ga-mini-ear" data-ga-action="speak" data-ga-val="${esc(c.label)}" aria-label="اسمعي الكلمة">🔊</button>
                        </div>
                    `).join('')}
                </div>

                ${ui.bridgeFeedback ? `
                    <div class="ga-banner ${ui.bridgeFeedback.ok ? 'ok' : 'warn'}">
                        <span>${ui.bridgeFeedback.ok ? '🌟 ' + esc(ui.bridgeFeedback.text) : '💡 ' + esc(ui.bridgeFeedback.text)}</span>
                        ${ui.bridgeFeedback.ok ? `
                            <button type="button" class="ga-btn ga-btn-coral" data-ga-action="bridge-next">
                                ${ui.bridgeIdx < SHAPE_ID_ITEMS.length - 1 ? 'الشَّكْلُ التّالي ←' : '💎 أَسْئِلَةُ الوَرَقَةِ الـ ٥ ←'}
                            </button>` : ''}
                    </div>` : ''}
            </section>`;
        }

        const q = MCQ_QUESTIONS[ui.bridgeIdx] || MCQ_QUESTIONS[0];
        return `
        <section class="ga-arena">
            <div class="ga-stage-bar">
                <div class="ga-mascot-prompt">
                    <button type="button" class="ga-speak-orb" data-ga-action="speak" data-ga-val="${esc(q.voice)}">🔊</button>
                    <div>
                        <h2 class="ga-prompt-word">${q.icon} ${q.prompt}</h2>
                        <p class="ga-prompt-mini">اِسْمَعي الجَوابَ بِالسَّمّاعَةِ ثُمَّ اِخْتاريه!</p>
                    </div>
                </div>
                <div class="ga-dots-track">
                    ${MCQ_QUESTIONS.map((m, idx) => `<span class="ga-dot ${progress.bridgeMcqSolved[m.id] ? 'done' : idx === ui.bridgeIdx ? 'now' : ''}"></span>`).join('')}
                </div>
            </div>

            <div class="ga-shape-strip">
                <button type="button" class="ga-shape-chip" data-ga-action="bridge-mode" data-ga-val="shapes" style="font-size:0.95rem;">🎨 الأَشْكال الـ ٨</button>
                <button type="button" class="ga-shape-chip active" data-ga-action="bridge-mode" data-ga-val="mcq" style="font-size:0.95rem;">💎 أَسْئِلَةُ الوَرَقَةِ الـ ٥</button>
            </div>

            <div class="ga-crystal-box">
                <div style="font-size:3.2rem;margin-bottom:6px;">${q.icon}</div>
                <div style="font-size:1.28rem;font-weight:900;color:#1e293b;">${q.prompt}</div>
            </div>

            <div class="ga-bubble-grid">
                ${q.options.map((opt, idx) => `
                    <div class="ga-word-bubble">
                        <button type="button" class="ga-bubble-pick" data-ga-action="bridge-mcq-pick" data-ga-val="${esc(opt)}">${q.vowelled[idx] || opt}</button>
                        <button type="button" class="ga-mini-ear" data-ga-action="speak" data-ga-val="${esc(q.vowelled[idx] || opt)}" aria-label="اسمعي الخيار">🔊</button>
                    </div>
                `).join('')}
            </div>

            ${ui.bridgeFeedback ? `
                <div class="ga-banner ${ui.bridgeFeedback.ok ? 'ok' : 'warn'}">
                    <span>${ui.bridgeFeedback.ok ? '🌟 ' + esc(ui.bridgeFeedback.text) : '💡 ' + esc(ui.bridgeFeedback.text)}</span>
                    ${ui.bridgeFeedback.ok ? `
                        <button type="button" class="ga-btn ga-btn-coral" data-ga-action="bridge-next">
                            ${ui.bridgeIdx < MCQ_QUESTIONS.length - 1 ? 'السُّؤالُ التّالي ←' : '👑 هَيّا إِلى سَبْرِ البَطَلَة (٣٥/٣٥) ←'}
                        </button>` : ''}
                </div>` : ''}
        </section>`;
    }

    // World 6: Audio-Assisted 35/35 Official School Exam Simulator
    function renderExamWorld() {
        if (ui.examResult) {
            const r = ui.examResult;
            return `
            <section class="ga-arena">
                <div class="ga-result-hero">
                    <div style="font-size:2.8rem;">${r.total === 35 ? '👑🏆🌟' : r.total >= 28 ? '🌟🎉' : '💪🦋'}</div>
                    <div class="ga-result-score">${toArabicDigits(r.total)} / ٣٥</div>
                    <p style="font-weight:900;font-size:1.1rem;margin:6px 0;">
                        ${r.total === 35 ? 'عَلامَةٌ كامِلَةٌ يا ميرنا! أَنْتِ جاهِزَةٌ لِلْمَدْرَسَةِ ١٠٠٪!' : 'رائِعَة! لِنَلْعَبْ دَقيقَتَيْنِ عَلى الأَسْئِلَةِ المُتَبَقِّيَةِ وَنَصِلْ إِلى ٣٥ / ٣٥!'}
                    </p>
                    <div class="ga-btn-row">
                        <span class="ga-island-stars">س١: ${toArabicDigits(r.breakdown.s1)}/٦</span>
                        <span class="ga-island-stars">س٢: ${toArabicDigits(r.breakdown.s2)}/٥</span>
                        <span class="ga-island-stars">س٣: ${toArabicDigits(r.breakdown.s3)}/٨</span>
                        <span class="ga-island-stars">س٤: ${toArabicDigits(r.breakdown.s4)}/١١</span>
                        <span class="ga-island-stars">س٥: ${toArabicDigits(r.breakdown.s5)}/٥</span>
                    </div>
                </div>

                ${r.mistakes.length ? `
                    <div class="ga-exam-section">
                        <div class="ga-exam-sec-title"><span>🎯 هَيّا نَلْعَبْ ما أَخْطَأْنا بِهِ لِنُتْقِنَهُ فَوْراً:</span></div>
                        ${r.mistakes.map(m => `
                            <div class="ga-parent-row">
                                <span><strong>${m.section}:</strong> ${esc(m.label)} ← <span style="color:#15803d;">${esc(m.expected)}</span></span>
                                <button type="button" class="ga-btn ga-btn-teal" style="min-height:40px;padding:0 14px;font-size:0.88rem;" data-ga-action="go-world" data-ga-val="${m.world}">🎮 اِلْعَبيها</button>
                            </div>
                        `).join('')}
                    </div>` : ''}

                <div class="ga-certificate">
                    <div style="font-size:2.2rem;">🦋👑📐</div>
                    <h3 style="margin:6px 0;color:#0f766e;font-size:1.4rem;">شَهادَةُ بَطَلَةِ الهَنْدَسَةِ — ميرنا</h3>
                    <p style="font-weight:800;color:#526071;">أَتَمَّتْ مُغامَرَةَ النّورِ وَالوَرَقِ وَسَبْرَ الهَنْدَسَةِ لِلصَّفِّ الثّالِثِ بِنَتيجَةِ <strong>${toArabicDigits(r.total)} / ٣٥</strong></p>
                </div>

                <div class="ga-btn-row">
                    <button type="button" class="ga-btn ga-btn-coral" data-ga-action="exam-retry">🔄 أَعيدي السَّبْرَ لِتَحْطيمِ الرَّقْم</button>
                    <button type="button" class="ga-btn ga-btn-soft" data-ga-action="print-cert">🖨️ طِباعَةُ الشَّهادَة</button>
                    <button type="button" class="ga-btn ga-btn-soft" data-ga-action="go-world" data-ga-val="map">🗺️ الخَريطَة</button>
                </div>
            </section>`;
        }

        const earBtn = (txt) => ui.examAudioMode
            ? `<button type="button" class="ga-mini-ear" data-ga-action="speak" data-ga-val="${esc(txt)}" aria-label="اسمعي السؤال">🔊</button>`
            : '';

        return `
        <section class="ga-arena">
            <div class="ga-exam-head">
                <div>
                    <h2 class="ga-prompt-word">👑 سَبْرُ البَطَلَةِ الكامِل (٣٥ / ٣٥)</h2>
                    <p class="ga-prompt-mini">نَفْسُ أَسْئِلَةِ وَرَقَتَي المَدْرَسَةِ بِالضَّبْط — اِخْتاري الإِجابَةَ بِاللَّمْس!</p>
                </div>
                <button type="button" class="ga-btn ${ui.examAudioMode ? 'ga-btn-teal' : 'ga-btn-soft'}" data-ga-action="exam-audio-toggle">
                    ${ui.examAudioMode ? '🔊 بِالصَّوْت (تَدْريب)' : '🤫 صامِت (اِمْتِحان)'}
                </button>
            </div>

            <!-- س١: 6 pts -->
            <div class="ga-exam-section">
                <div class="ga-exam-sec-title"><span>📍 السُّؤالُ الأَوَّلُ (٦ دَرَجات)</span></div>
                <div class="ga-laser-stage" style="margin-bottom:12px;">
                    ${renderLanternMapSVG(false, [], null)}
                </div>
                ${EXAM_Q1_ITEMS.map(it => `
                    <div class="ga-exam-q">
                        <div class="ga-exam-q-head"><span>${it.prompt}</span>${earBtn(it.voice)}</div>
                        <div class="ga-choice-pills">
                            ${it.choices.map(c => `
                                <button type="button" class="ga-pill-opt ${ui.examAns.q1[it.id] === c ? 'selected' : ''}" data-ga-action="exam-pick" data-ga-sec="q1" data-ga-qid="${it.id}" data-ga-val="${esc(c)}">${esc(c)}</button>
                            `).join('')}
                        </div>
                    </div>
                `).join('')}
            </div>

            <!-- س٢: 5 pts -->
            <div class="ga-exam-section">
                <div class="ga-exam-sec-title"><span>💎 السُّؤالُ الثّاني (٥ دَرَجات)</span></div>
                ${MCQ_QUESTIONS.map((q, idx) => `
                    <div class="ga-exam-q">
                        <div class="ga-exam-q-head"><span>${toArabicDigits(idx + 1)}) ${q.icon} ${q.prompt}</span>${earBtn(q.voice)}</div>
                        <div class="ga-choice-pills">
                            ${q.options.map((opt, oi) => `
                                <button type="button" class="ga-pill-opt ${ui.examAns.q2[q.id] === opt ? 'selected' : ''}" data-ga-action="exam-pick" data-ga-sec="q2" data-ga-qid="${q.id}" data-ga-val="${esc(opt)}">${q.vowelled[oi] || opt}</button>
                            `).join('')}
                        </div>
                    </div>
                `).join('')}
            </div>

            <!-- س٣: 8 pts -->
            <div class="ga-exam-section">
                <div class="ga-exam-sec-title"><span>🎨 السُّؤالُ الثّالِثُ — سَمّي الأَشْكالَ (٨ دَرَجات)</span></div>
                <div class="ga-exam-shapes-grid">
                    ${SHAPE_ID_ITEMS.map(sh => {
                        const opts = [sh.label, ...sh.distractors].sort((a, b) => a.localeCompare(b, 'ar'));
                        return `
                        <div class="ga-exam-q" style="text-align:center;">
                            <div style="margin-bottom:6px;">${renderShapeSVG(sh.id, 145)}</div>
                            <div class="ga-choice-pills" style="justify-content:center;">
                                ${opts.map(opt => `
                                    <button type="button" class="ga-pill-opt ${ui.examAns.q3[sh.id] === opt ? 'selected' : ''}" data-ga-action="exam-pick" data-ga-sec="q3" data-ga-qid="${sh.id}" data-ga-val="${esc(opt)}">${esc(opt)}</button>
                                `).join('')}
                            </div>
                        </div>`;
                    }).join('')}
                </div>
            </div>

            <!-- س٤: 11 pts -->
            <div class="ga-exam-section">
                <div class="ga-exam-sec-title"><span>👾 السُّؤالُ الرّابِعُ — صَحٌّ أَمْ خَطَأٌ مَعَ التَّصْحيح (١١ دَرَجَة)</span></div>
                ${TF_STATEMENTS.map((st, idx) => `
                    <div class="ga-exam-q">
                        <div class="ga-exam-q-head"><span>${toArabicDigits(idx + 1)}) ${st.vowelled}</span>${earBtn(st.vowelled)}</div>
                        <div class="ga-choice-pills">
                            <button type="button" class="ga-pill-opt ${ui.examAns.q4Mark[st.id] === 'true' ? 'selected' : ''}" data-ga-action="exam-pick" data-ga-sec="q4Mark" data-ga-qid="${st.id}" data-ga-val="true">✅ صَحيح</button>
                            <button type="button" class="ga-pill-opt ${ui.examAns.q4Mark[st.id] === 'false' ? 'selected' : ''}" data-ga-action="exam-pick" data-ga-sec="q4Mark" data-ga-qid="${st.id}" data-ga-val="false">❌ خَطَأ</button>
                        </div>
                        ${!st.isTrue && ui.examAns.q4Mark[st.id] === 'false' ? `
                            <div style="margin-top:8px;padding-top:8px;border-top:1px dashed #e5dac3;">
                                <div style="font-size:0.88rem;font-weight:900;color:#b91c1c;margin-bottom:6px;">🔧 اِخْتاري التَّصْحيحَ:</div>
                                <div class="ga-choice-pills">
                                    ${st.fixOptions.map(opt => `
                                        <button type="button" class="ga-pill-opt ${ui.examAns.q4Fix[st.id] === opt.val ? 'selected' : ''}" data-ga-action="exam-pick" data-ga-sec="q4Fix" data-ga-qid="${st.id}" data-ga-val="${esc(opt.val)}">${opt.icon} ${opt.label}</button>
                                    `).join('')}
                                </div>
                            </div>` : ''}
                    </div>
                `).join('')}
            </div>

            <!-- س٥: 5 pts -->
            <div class="ga-exam-section">
                <div class="ga-exam-sec-title"><span>🦋 السُّؤالُ الخامِسُ — خَطُّ التَّناظُرِ (٥ دَرَجات)</span></div>
                <div class="ga-exam-shapes-grid">
                    ${ORIGAMI_SHAPES.map(sh => `
                        <div class="ga-exam-q" style="text-align:center;">
                            <div style="font-weight:900;margin-bottom:4px;">${sh.icon} ${sh.vowelled}</div>
                            <svg width="130" height="104" viewBox="0 0 300 240" aria-hidden="true">${origamiShapeArtwork(sh.id)}</svg>
                            <div class="ga-choice-pills" style="justify-content:center;margin-top:6px;">
                                <button type="button" class="ga-pill-opt ${ui.examAns.q5[sh.id] === 'vertical' ? 'selected' : ''}" data-ga-action="exam-pick" data-ga-sec="q5" data-ga-qid="${sh.id}" data-ga-val="vertical">↕️ عَمودِيّ</button>
                                <button type="button" class="ga-pill-opt ${ui.examAns.q5[sh.id] === 'horizontal' ? 'selected' : ''}" data-ga-action="exam-pick" data-ga-sec="q5" data-ga-qid="${sh.id}" data-ga-val="horizontal">↔️ أُفُقِيّ</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="ga-btn-row">
                <button type="button" class="ga-play-big" data-ga-action="exam-submit">🏆 اِعْرِضي نَتيجَتي (٣٥ / ٣٥)</button>
            </div>
        </section>`;
    }

    function renderParentModal() {
        if (!ui.showParentModal) return '';
        const rows = [
            { label: 'س١ — الخريطة والأقواس [ ] [ ) ( )', cur: Object.keys(progress.blueprintSolved).length, max: 6, world: 'laser' },
            { label: 'س٥ — طيّ التناظر (بما فيه الوجه والمثلث)', cur: Object.keys(progress.origamiSolved).length, max: 5, world: 'origami' },
            { label: 'س٢ و س٤ — المجسمات 3D والتعامد', cur: Object.values(progress.solidsDone).filter(Boolean).length, max: 4, world: 'solids' },
            { label: 'س٤ — كشف وتصحيح الأخطاء السبعة', cur: Object.keys(progress.tricksterSolved).length, max: 7, world: 'trickster' },
            { label: 'س٣ و س٢ — ربط الأشكال والكلمات بالصوت', cur: Object.keys(progress.bridgeShapesSolved).length + Object.keys(progress.bridgeMcqSolved).length, max: 13, world: 'bridge' }
        ];
        return `
        <div class="ga-modal-backdrop" data-ga-action="close-parent-bg">
            <div class="ga-modal-card">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
                    <h3 style="margin:0;color:#0f766e;">👨‍👧 تقرير إتقان ميرنا (خطة اليومين قبل السبر)</h3>
                    <button type="button" class="ga-icon-btn" data-ga-action="close-parent">✕</button>
                </div>
                ${rows.map(r => {
                    const status = r.cur >= r.max ? '🟢 متقنة' : r.cur > 0 ? '🟡 قيد التدريب' : '🔴 لم تبدأ';
                    return `
                    <div class="ga-parent-row">
                        <span>${r.label} (${toArabicDigits(r.cur)}/${toArabicDigits(r.max)})</span>
                        <span>${status}</span>
                    </div>`;
                }).join('')}
                <div class="ga-parent-row" style="background:#fef6dd;border-color:#d98218;">
                    <span>🏆 أفضل نتيجة في سبر الورقتين الكامل:</span>
                    <strong>${toArabicDigits(progress.bestExamScore)} / ٣٥</strong>
                </div>
                <p style="font-size:0.88rem;color:#526071;line-height:1.65;margin:10px 0 0;">
                    <strong>خطة سريعة ليومين بدون معلمة:</strong><br/>
                    • <strong>اليوم ١ (١٥ د):</strong> تلعب ميرنا الجزر ١ ← ٤ بالصوت التلقائي لتفهم كل فكرة باللمس.<br/>
                    • <strong>اليوم ٢ (١٥ د):</strong> تلعب جزيرة ٥ «جسر الكلمات» ثم جزيرة ٦ «سبر البطلة» مرة بالصوت ومرة صامتاً!
                </p>
            </div>
        </div>`;
    }

    function render() {
        if (!containerEl) return;
        let body = '';
        if (ui.world === 'map') body = renderMapWorld();
        else if (ui.world === 'laser') body = renderLaserWorld();
        else if (ui.world === 'origami') body = renderOrigamiWorld();
        else if (ui.world === 'solids') body = renderSolidsWorld();
        else if (ui.world === 'trickster') body = renderTricksterWorld();
        else if (ui.world === 'bridge') body = renderBridgeWorld();
        else if (ui.world === 'exam') body = renderExamWorld();

        containerEl.innerHTML = `<div class="ga-shell">${renderHUD()}${body}${renderParentModal()}</div>`;
    }

    // ── 6. INTERACTION & GESTURE HANDLERS (FINGER SWIPE + 3D DRAG + CLICKS) ─

    function enterWorld(worldId) {
        const aliasMap = { home: 'map', blueprint: 'laser', court: 'trickster' };
        const target = aliasMap[worldId] || worldId;
        const valid = ['map', 'laser', 'origami', 'solids', 'trickster', 'bridge', 'exam'];
        ui.world = valid.includes(target) ? target : 'map';
        ui.showParentModal = false;
        playTone('tap');
        render();

        if (ui.world === 'laser') {
            if (ui.laserStage === 'gates') speakArabic('جَرِّبي البَوّاباتِ السِّحْرِيَّةَ لِتَري كَيْفَ يَتَحَرَّكُ الشُّعاع!');
            else speakArabic((BLUEPRINT_MISSIONS[ui.bpIdx] || BLUEPRINT_MISSIONS[0]).voice);
        } else if (ui.world === 'origami') {
            speakArabic((ORIGAMI_SHAPES[ui.origamiIdx] || ORIGAMI_SHAPES[0]).voice);
        } else if (ui.world === 'solids') {
            speakArabic('اِضْغَطي لِتُلْصِقي ٦ نُجومٍ عَلى المُكَعَّبِ، وَدَوِّريهِ بِإِصْبَعِك!');
        } else if (ui.world === 'trickster') {
            speakArabic((TF_STATEMENTS[ui.trickIdx] || TF_STATEMENTS[0]).voice);
        } else if (ui.world === 'bridge') {
            speakArabic(ui.bridgeMode === 'shapes'
                ? 'ما اِسْمُ هٰذا الشَّكْلِ؟ اِضْغَطي السَّمّاعَةَ لِتَسْمَعي أَيَّ كَلِمَة!'
                : (MCQ_QUESTIONS[ui.bridgeIdx] || MCQ_QUESTIONS[0]).voice);
        } else if (ui.world === 'exam') {
            speakArabic('مَرْحَباً في سَبْرِ البَطَلَةِ! اِخْتاري الإِجابَةَ بِاللَّمْس، وَاضْغَطي السَّمّاعَةَ عِنْدَ أَيِّ سُؤال!');
        }
    }

    function applyOrigamiCut(axis) {
        const shape = ORIGAMI_SHAPES[ui.origamiIdx] || ORIGAMI_SHAPES[0];
        ui.origamiAxis = axis;
        ui.origamiFolded = true;
        ui.swipePreview = null;
        const ok = validateSymmetryAxis(shape.id, axis).ok;
        if (ok) {
            progress.origamiSolved[shape.id] = true;
            saveProgress();
            playTone('success');
            if (islandDone('origami')) awardOnce('origami', 4);
            ui.origamiFeedback = { ok: true, text: shape.okVoice };
            speakArabic(shape.okVoice);
        } else {
            playTone('boing');
            ui.origamiFeedback = { ok: false, text: shape.wrongVoice };
            speakArabic(shape.wrongVoice);
        }
        render();
    }

    function handleClick(e) {
        const btn = e.target.closest('[data-ga-action]');
        if (!btn) return;
        const action = btn.dataset.gaAction;
        const val = btn.dataset.gaVal;

        if (action === 'exit-app') {
            if (typeof app !== 'undefined' && typeof app.exitGeometryAtelier === 'function') app.exitGeometryAtelier();
            return;
        }
        if (action === 'go-world') { enterWorld(val); return; }
        if (action === 'toggle-voice') {
            ui.autoVoice = !ui.autoVoice;
            if (!ui.autoVoice && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                try { window.speechSynthesis.cancel(); } catch (err) {}
            }
            playTone('tap');
            render();
            return;
        }
        if (action === 'speak') { speakArabic(val, true); return; }
        if (action === 'open-parent') { ui.showParentModal = true; playTone('tap'); render(); return; }
        if (action === 'close-parent') { ui.showParentModal = false; render(); return; }
        if (action === 'close-parent-bg' && e.target === btn) { ui.showParentModal = false; render(); return; }

        // World 1: Laser & Gates
        if (action === 'gate-mode') {
            ui.gateMode = val;
            ui.gatesTried[val] = true;
            if (Object.values(ui.gatesTried).filter(Boolean).length >= 3) {
                progress.laserGatesDone = true;
                saveProgress();
            }
            playTone('fold');
            render();
            const speech = val === 'segment' ? 'قِطْعَةٌ مُسْتَقِيمَةٌ، لَها بِدايَةٌ وَنِهايَة!'
                : val === 'ray' ? 'نِصْفُ مُسْتَقِيمٍ، لَهُ بِدايَةٌ وَلَيْسَ لَهُ نِهايَة!'
                : val === 'line' ? 'مُسْتَقِيمٌ، لَيْسَ لَهُ بِدايَةٌ وَلَيْسَ لَهُ نِهايَة!'
                : 'النُّقْطَةُ، أَثَرُ رَأْسِ القَلَمِ عَلى الوَرَقَة!';
            speakArabic(speech);
            return;
        }
        if (action === 'laser-to-missions') {
            ui.laserStage = 'missions';
            ui.bpSelected = [];
            ui.bpFeedback = null;
            playTone('tap');
            render();
            speakArabic((BLUEPRINT_MISSIONS[ui.bpIdx] || BLUEPRINT_MISSIONS[0]).voice);
            return;
        }
        if (action === 'laser-to-gates') {
            ui.laserStage = 'gates';
            playTone('tap');
            render();
            return;
        }
        if (action === 'bp-point') {
            const mission = BLUEPRINT_MISSIONS[ui.bpIdx] || BLUEPRINT_MISSIONS[0];
            if (ui.bpSelected.includes(val)) ui.bpSelected = ui.bpSelected.filter(p => p !== val);
            else {
                if (ui.bpSelected.length >= mission.needed) ui.bpSelected = ui.bpSelected.slice(1);
                ui.bpSelected.push(val);
            }
            ui.bpFeedback = null;
            playTone('tap');
            render();
            return;
        }
        if (action === 'bp-clear') { ui.bpSelected = []; ui.bpFeedback = null; playTone('tap'); render(); return; }
        if (action === 'bp-demo') {
            const mission = BLUEPRINT_MISSIONS[ui.bpIdx] || BLUEPRINT_MISSIONS[0];
            ui.bpSelected = mission.demo.slice();
            ui.bpFeedback = null;
            playTone('fold');
            render();
            return;
        }
        if (action === 'bp-check') {
            const mission = BLUEPRINT_MISSIONS[ui.bpIdx] || BLUEPRINT_MISSIONS[0];
            const res = validateBlueprintSelection(mission.id, ui.bpSelected);
            ui.bpFeedback = res;
            if (res.ok) {
                progress.blueprintSolved[mission.id] = true;
                saveProgress();
                playTone('success');
                if (islandDone('laser')) awardOnce('laser', 4);
                speakArabic(res.msg);
            } else {
                playTone('boing');
                speakArabic(res.reason);
            }
            render();
            return;
        }
        if (action === 'bp-next') {
            if (ui.bpIdx < BLUEPRINT_MISSIONS.length - 1) {
                ui.bpIdx += 1;
                ui.bpSelected = [];
                ui.bpFeedback = null;
                playTone('tap');
                render();
                speakArabic(BLUEPRINT_MISSIONS[ui.bpIdx].voice);
            } else {
                enterWorld('origami');
            }
            return;
        }

        // World 2: Origami
        if (action === 'origami-pick') {
            ui.origamiIdx = Number(val) || 0;
            ui.origamiAxis = null;
            ui.origamiFolded = false;
            ui.origamiFeedback = null;
            playTone('tap');
            render();
            speakArabic((ORIGAMI_SHAPES[ui.origamiIdx] || ORIGAMI_SHAPES[0]).voice);
            return;
        }
        if (action === 'origami-quick') { applyOrigamiCut(val); return; }
        if (action === 'origami-reset') {
            ui.origamiFolded = false;
            ui.origamiAxis = null;
            ui.origamiFeedback = null;
            playTone('tap');
            render();
            return;
        }
        if (action === 'origami-next') {
            if (ui.origamiIdx < ORIGAMI_SHAPES.length - 1) {
                ui.origamiIdx += 1;
                ui.origamiAxis = null;
                ui.origamiFolded = false;
                ui.origamiFeedback = null;
                playTone('tap');
                render();
                speakArabic(ORIGAMI_SHAPES[ui.origamiIdx].voice);
            } else {
                enterWorld('solids');
            }
            return;
        }

        // World 3: 3D Workshop
        if (action === 'solid-tab') {
            ui.solidTab = val;
            playTone('tap');
            render();
            return;
        }
        if (action === 'rot-3d') {
            ui.rotY = (ui.rotY + (Number(val) || 30)) % 360;
            playTone('tap');
            render();
            return;
        }
        if (action === 'cube-stamp') {
            ui.cubeUnfolded = false;
            ui.cubeStickers = ui.cubeStickers < 6 ? ui.cubeStickers + 1 : 1;
            ui.rotY += 38;
            if (ui.cubeStickers === 6) {
                progress.solidsDone.cube = true;
                saveProgress();
                playTone('celebrate');
                if (islandDone('solids')) awardOnce('solids', 4);
                speakArabic('بَطَلَة! لِلْمُكَعَّبِ سِتَّةُ سُطوحٍ كُلُّها مُرَبَّعاتٌ!');
            } else {
                playTone('fold');
                speakArabic(toArabicDigits(ui.cubeStickers));
            }
            render();
            return;
        }
        if (action === 'cube-unfold') {
            ui.cubeUnfolded = !ui.cubeUnfolded;
            if (ui.cubeUnfolded) {
                progress.solidsDone.cube = true;
                saveProgress();
                speakArabic('شاهِدي الـ ٦ مُرَبَّعاتٍ مَفْرودَةً عَلى الوَرَقَة!');
            }
            playTone('fold');
            render();
            return;
        }
        if (action === 'cuboid-light') {
            ui.cuboidGroups = ui.cuboidGroups < 3 ? ui.cuboidGroups + 1 : 1;
            if (ui.cuboidGroups === 3) {
                progress.solidsDone.cuboid = true;
                saveProgress();
                playTone('celebrate');
                if (islandDone('solids')) awardOnce('solids', 4);
                speakArabic('رائِعَة! لِمُتَوازي المُسْتَطيلاتِ اِثْنا عَشَرَ حَرْفاً!');
            } else {
                playTone('fold');
            }
            render();
            return;
        }
        if (action === 'pyramid-crown') {
            ui.pyramidCrowned = true;
            progress.solidsDone.pyramid = true;
            saveProgress();
            playTone('celebrate');
            if (islandDone('solids')) awardOnce('solids', 4);
            speakArabic('مُمْتازَة! لِلْهَرَمِ قاعِدَةٌ وَرَأْسٌ واحِدٌ فَقَط!');
            render();
            return;
        }
        if (action === 'lines-set') {
            ui.lineAngle = Number(val) || 0;
            if (ui.lineAngle === 90) {
                progress.solidsDone.lines = true;
                saveProgress();
                playTone('celebrate');
                if (islandDone('solids')) awardOnce('solids', 4);
                speakArabic('مُسْتَقِيمانِ مُتَعامِدانِ، يُشَكِّلانِ أَرْبَعَ زَوايا طَبوقَة!');
            } else {
                playTone('fold');
                speakArabic('مُسْتَقِيمانِ مُتَوازِيانِ، لا يَلْتَقِيانِ أَبَداً!');
            }
            render();
            return;
        }

        // World 4: Trickster Theater
        if (action === 'trick-judge') {
            const st = TF_STATEMENTS[ui.trickIdx] || TF_STATEMENTS[0];
            const pickedTrue = val === 'true';
            if (pickedTrue === st.isTrue) {
                ui.trickPicked = val;
                if (st.isTrue) {
                    progress.tricksterSolved[st.id] = true;
                    saveProgress();
                    playTone('success');
                    if (islandDone('trickster')) awardOnce('trickster', 4);
                    ui.trickFeedback = { ok: true, text: st.explain };
                    speakArabic(st.explain);
                } else {
                    playTone('fold');
                    ui.trickFeedback = { ok: true, text: 'أَمْسَكْتِ فَرفور! الآنَ اِخْتاري التَّصْحيحَ تَحْت!' };
                    speakArabic('أَمْسَكْتِ الخَدْعَةَ! اِخْتاري التَّصْحيحَ الصَّحيح!');
                }
            } else {
                playTone('boing');
                ui.trickFeedback = { ok: false, text: st.isTrue ? 'فَكِّري جَيِّداً! فَرفور صادِقٌ هٰذِهِ المَرَّة!' : 'اِنْتَبِهي لِلصّورَة! فَرفور يَخْدَعُكِ!' };
                speakArabic(ui.trickFeedback.text);
            }
            render();
            return;
        }
        if (action === 'trick-fix') {
            const st = TF_STATEMENTS[ui.trickIdx] || TF_STATEMENTS[0];
            if (val === st.correctFix) {
                ui.trickHealed = true;
                progress.tricksterSolved[st.id] = true;
                saveProgress();
                playTone('celebrate');
                if (islandDone('trickster')) awardOnce('trickster', 4);
                ui.trickFeedback = { ok: true, text: st.explain };
                speakArabic(st.explain);
            } else {
                playTone('boing');
                ui.trickFeedback = { ok: false, text: 'جَرِّبي تَصْحيحاً آخَرَ وَانْظُري لِلرَّمْز!' };
                speakArabic(ui.trickFeedback.text);
            }
            render();
            return;
        }
        if (action === 'trick-next') {
            if (ui.trickIdx < TF_STATEMENTS.length - 1) {
                ui.trickIdx += 1;
                ui.trickPicked = null;
                ui.trickHealed = false;
                ui.trickFeedback = null;
                playTone('tap');
                render();
                speakArabic(TF_STATEMENTS[ui.trickIdx].voice);
            } else {
                enterWorld('bridge');
            }
            return;
        }

        // World 5: Audio-Picture Word Bridge
        if (action === 'bridge-mode') {
            ui.bridgeMode = val;
            ui.bridgeIdx = 0;
            ui.bridgeFeedback = null;
            playTone('tap');
            render();
            return;
        }
        if (action === 'bridge-shape-pick') {
            const item = SHAPE_ID_ITEMS[ui.bridgeIdx] || SHAPE_ID_ITEMS[0];
            if (val === item.label) {
                progress.bridgeShapesSolved[item.id] = true;
                saveProgress();
                playTone('success');
                if (islandDone('bridge')) awardOnce('bridge', 4);
                ui.bridgeFeedback = { ok: true, text: `مُمْتازَة! هٰذا ${item.vowelled}!` };
                speakArabic(ui.bridgeFeedback.text);
            } else {
                playTone('boing');
                ui.bridgeFeedback = { ok: false, text: 'جَرِّبي مَرَّةً أُخْرى! اِضْغَطي 🔊 لِتَسْمَعي الكَلِمات.' };
                speakArabic(ui.bridgeFeedback.text);
            }
            render();
            return;
        }
        if (action === 'bridge-mcq-pick') {
            const q = MCQ_QUESTIONS[ui.bridgeIdx] || MCQ_QUESTIONS[0];
            if (val === q.correct) {
                progress.bridgeMcqSolved[q.id] = true;
                saveProgress();
                playTone('success');
                if (islandDone('bridge')) awardOnce('bridge', 4);
                ui.bridgeFeedback = { ok: true, text: q.explain };
                speakArabic(q.explain);
            } else {
                playTone('boing');
                ui.bridgeFeedback = { ok: false, text: 'حاوِلي مَرَّةً أُخْرى يا بَطَلَة!' };
                speakArabic(ui.bridgeFeedback.text);
            }
            render();
            return;
        }
        if (action === 'bridge-next') {
            ui.bridgeFeedback = null;
            if (ui.bridgeMode === 'shapes') {
                if (ui.bridgeIdx < SHAPE_ID_ITEMS.length - 1) {
                    ui.bridgeIdx += 1;
                    playTone('tap');
                    render();
                } else {
                    ui.bridgeMode = 'mcq';
                    ui.bridgeIdx = 0;
                    playTone('fold');
                    render();
                    speakArabic(MCQ_QUESTIONS[0].voice);
                }
            } else if (ui.bridgeIdx < MCQ_QUESTIONS.length - 1) {
                ui.bridgeIdx += 1;
                playTone('tap');
                render();
                speakArabic(MCQ_QUESTIONS[ui.bridgeIdx].voice);
            } else {
                enterWorld('exam');
            }
            return;
        }

        // World 6: 35/35 Official Exam
        if (action === 'exam-audio-toggle') {
            ui.examAudioMode = !ui.examAudioMode;
            playTone('tap');
            render();
            return;
        }
        if (action === 'exam-pick') {
            const sec = btn.dataset.gaSec;
            const qid = btn.dataset.gaQid;
            if (ui.examAns[sec]) ui.examAns[sec][qid] = val;
            playTone('tap');
            render();
            return;
        }
        if (action === 'exam-submit') {
            const res = gradeExam(ui.examAns);
            ui.examResult = res;
            progress.examAttempts += 1;
            if (res.total > progress.bestExamScore) progress.bestExamScore = res.total;
            saveProgress();
            playTone(res.total >= 30 ? 'celebrate' : 'success');
            if (res.total === 35) awardOnce('exam_35', 10);
            else if (res.total >= 25) awardOnce('exam_25', 5);
            speakArabic(`نَتيجَتُكِ ${toArabicDigits(res.total)} مِنْ خَمْسَةٍ وَثَلاثينَ يا بَطَلَة!`);
            render();
            if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
        if (action === 'exam-retry') {
            ui.examAns = { q1: {}, q2: {}, q3: {}, q4Mark: {}, q4Fix: {}, q5: {} };
            ui.examResult = null;
            playTone('tap');
            render();
            return;
        }
        if (action === 'print-cert' && typeof window !== 'undefined') {
            window.print();
        }
    }

    function handleInput(e) {
        if (e.target && e.target.dataset && e.target.dataset.gaRange === 'lines') {
            let v = Number(e.target.value) || 0;
            if (v >= 85) v = 90;
            ui.lineAngle = v;
            if (v === 90) {
                progress.solidsDone.lines = true;
                saveProgress();
                playTone('celebrate');
                if (islandDone('solids')) awardOnce('solids', 4);
            }
            render();
        }
    }

    function svgPointFromRect(rect, e) {
        const x = ((e.clientX - rect.left) / (rect.width || 1)) * 300;
        const y = ((e.clientY - rect.top) / (rect.height || 1)) * 240;
        return { x, y };
    }

    function handlePointerDown(e) {
        const pad = e.target.closest('[data-ga-origami-pad]');
        if (pad) {
            const rect = pad.getBoundingClientRect();
            const pt = svgPointFromRect(rect, e);
            swipeState = { rect, x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y };
            ui.swipePreview = { x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y };
            return;
        }
        const stage3d = e.target.closest('[data-ga-drag3d]');
        if (stage3d) {
            drag3D = { x: e.clientX, y: e.clientY, rx: ui.rotX, ry: ui.rotY };
        }
    }

    function handlePointerMove(e) {
        if (swipeState && swipeState.rect) {
            const pt = svgPointFromRect(swipeState.rect, e);
            swipeState.x2 = pt.x;
            swipeState.y2 = pt.y;
            ui.swipePreview = { x1: swipeState.x1, y1: swipeState.y1, x2: pt.x, y2: pt.y };
            render();
            return;
        }
        if (drag3D) {
            const dx = e.clientX - drag3D.x;
            const dy = e.clientY - drag3D.y;
            ui.rotY = drag3D.ry + dx * 0.65;
            ui.rotX = Math.max(-75, Math.min(75, drag3D.rx - dy * 0.55));
            render();
        }
    }

    function handlePointerUp() {
        if (swipeState) {
            const dx = swipeState.x2 - swipeState.x1;
            const dy = swipeState.y2 - swipeState.y1;
            swipeState = null;
            const axis = classifySwipeAxis(dx, dy);
            if (axis) applyOrigamiCut(axis);
            else { ui.swipePreview = null; render(); }
        }
        drag3D = null;
    }

    function handleKeyDown(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            const node = e.target.closest('[data-ga-action="bp-point"]');
            if (node) { e.preventDefault(); node.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
        }
    }

    // ── 7. LIFECYCLE ────────────────────────────────────────────────────────

    function init(container, initialWorld) {
        cleanup();
        containerEl = container;
        loadProgress();
        const aliasMap = { home: 'map', blueprint: 'laser', court: 'trickster' };
        const w = aliasMap[initialWorld] || initialWorld;
        ui.world = ['map', 'laser', 'origami', 'solids', 'trickster', 'bridge', 'exam'].includes(w) ? w : 'map';
        ui.showParentModal = false;
        ui.examResult = null;
        if (!containerEl) return;
        containerEl.addEventListener('click', handleClick);
        containerEl.addEventListener('input', handleInput);
        containerEl.addEventListener('keydown', handleKeyDown);
        containerEl.addEventListener('pointerdown', handlePointerDown);
        if (typeof window !== 'undefined') {
            window.addEventListener('pointermove', handlePointerMove);
            window.addEventListener('pointerup', handlePointerUp);
            window.addEventListener('pointercancel', handlePointerUp);
        }
        render();
    }

    function cleanup() {
        drag3D = null;
        swipeState = null;
        if (containerEl) {
            containerEl.removeEventListener('click', handleClick);
            containerEl.removeEventListener('input', handleInput);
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

    const api = {
        init,
        cleanup,
        BLUEPRINT_POINTS,
        BLUEPRINT_MISSIONS,
        MCQ_QUESTIONS,
        SHAPE_ID_ITEMS,
        TF_STATEMENTS,
        ORIGAMI_SHAPES,
        EXAM_Q1_ITEMS,
        validateBlueprintSelection,
        validateSymmetryAxis,
        classifySwipeAxis,
        gradeExam,
        cleanProgress
    };

    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    if (globalScope) globalScope.GeometryAtelier = api;
})(typeof window !== 'undefined' ? window : globalThis);
