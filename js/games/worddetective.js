/* ==========================================================================
   Mirna's Word-Detective Agency (وَكالَةُ ميرنا لِفَكِّ الشِّيْفْرات وَكَنْزِ الكَلِمات)
   Inspired by Dutch Basisschool play pedagogy (Speurtocht, Woordtrap,
   Woordspin, Context Detective) for a bright 9-year-old bridging to rich
   Modern Standard Arabic and Grade 3 school exam fluency.
   ========================================================================== */

(function (globalScope) {
    'use strict';

    const STORAGE_KEY = 'mirna_word_detective_v1';

    // ── 1. GADGETS & CURRICULUM BANKS ───────────────────────────────────────

    const GADGETS = {
        extract:  { id: 'extract',  icon: '🧲', name: 'المِلْقَط (اِسْتَخْرِجْ)',       short: 'أَسْحَبُ المَطْلوبَ مِنَ النَّصِّ أَوِ الشَّكْل' },
        connect:  { id: 'connect',  icon: '🔗', name: 'الحَبْل (صِلْ)',                short: 'أَرْبِطُ كُلَّ عُنْصُرٍ بِما يُناسِبُهُ' },
        asc:      { id: 'asc',      icon: '📶', name: 'الدَّرَجُ الصّاعِد (تَصاعُدِيّاً)', short: 'مِنَ الأَصْغَرِ إِلى الأَكْبَر' },
        desc:     { id: 'desc',     icon: '📉', name: 'الدَّرَجُ النّازِل (تَنازُلِيّاً)', short: 'مِنَ الأَكْبَرِ إِلى الأَصْغَر' },
        reason:   { id: 'reason',   icon: '💡', name: 'المِصْباح (عَلِّلْ / لِماذا)',   short: 'أَشْرَحُ السَّبَبَ بـ «لِأَنَّ...»' },
        compare:  { id: 'compare',  icon: '⚖️', name: 'الميزان (قارِنْ)',              short: 'أَضَعُ أَكْبَر > أَو أَصْغَر < أَو يُساوي =' },
        synonym:  { id: 'synonym',  icon: '👯', name: 'التَّوْأَم (مُرادِف)',          short: 'كَلِمَةٌ لَها نَفْسُ المَعْنى' },
        antonym:  { id: 'antonym',  icon: '🔄', name: 'المِرْآة (ضِدّ / عَكْس)',        short: 'كَلِمَةٌ مَعْناها عَكْسُ الأُولى' },
        subtract: { id: 'subtract', icon: '✂️', name: 'المِقَصّ (الفَرْق / الباقي)',    short: 'أَطْرَحُ لِأَعْرِفَ كَمْ بَقِيَ (➖)' },
        add:      { id: 'add',      icon: '🧺', name: 'السَّلَّة (المَجْموع)',          short: 'أَجْمَعُ الكُلَّ مَعاً (➕)' },
        fix:      { id: 'fix',      icon: '🔧', name: 'المِفَكّ (صَحِّحِ الخَطَأ)',     short: 'أُبَدِّلُ الكَلِمَةَ الخَطَأَ بِالصَّحيحَة' },
        fill:     { id: 'fill',     icon: '🧩', name: 'القِطْعَة (أَكْمِلِ الفَراغ)',   short: 'أَضَعُ الكَلِمَةَ النّاقِصَةَ في مَكانِها' },
        odd:      { id: 'odd',      icon: '⭕', name: 'الدّائِرَة (المُخْتَلِف)',       short: 'أُحَدِّدُ الكَلِمَةَ الَّتي لا تُشْبِهُ البَقِيَّة' },
        match:    { id: 'match',    icon: '🪞', name: 'التَّطابُق (طَبوقانِ)',          short: 'شَكْلانِ أَو جُزْءانِ قَدَّ بَعْضٍ تَماماً' },
        number:   { id: 'number',   icon: '📦', name: 'الصُّنْدوق (مُفْرَد / جَمْع)',   short: 'واحِدٌ فَقَطْ أَمْ ثَلاثَةٌ وَأَكْثَر' },
        mainidea: { id: 'mainidea', icon: '🎯', name: 'الهَدَف (الفِكْرَةُ الرَّئيسِيَّة)', short: 'عَمَّ تَتَحَدَّثُ القِصَّةُ بِاخْتِصار؟' }
    };

    // 16 Real Damascus Grade 3 Exam Question Codes (2-phase: decode gadget -> execute 10-sec micro-task!)
    const CODE_CASES = [
        {
            id: 'c1', subject: 'اللغة العربية', verb: 'اِسْتَخْرِجْ',
            question: 'اِسْتَخْرِجْ مِنَ الجُمْلَةِ اِسْمَ حَيَوانٍ: «قَفَزَ الأَرْنَبُ فَوْقَ العُشْبِ».',
            colloquialHint: 'بالعامية: طَلِّعي الكلمة المطلوبة من قلب الجملة!',
            correctGadget: 'extract', distractors: ['asc', 'subtract', 'antonym'],
            actionPrompt: 'شَغِّلي المِلْقَط! اِسْتَخْرِجي اِسْمَ الحَيَوانِ الآن:',
            actionOptions: ['قَفَزَ', 'الأَرْنَبُ', 'فَوْقَ'], actionAnswer: 'الأَرْنَبُ'
        },
        {
            id: 'c2', subject: 'الرياضيات', verb: 'تَصاعُدِيّاً',
            question: 'رَتِّبِ الأَعْدادَ الآتِيَةَ تَصاعُدِيّاً: ٨٥ ، ٢٤ ، ٥٠',
            colloquialHint: 'بالعامية: مثل طلوع الدرج — من الصغير للكبير!',
            correctGadget: 'asc', distractors: ['desc', 'extract', 'reason'],
            actionPrompt: 'شَغِّلي الدَّرَجَ الصّاعِد! أَيُّ تَرْتيبٍ مِنَ الأَصْغَرِ لِلأَكْبَر؟',
            actionOptions: ['٢٤ ← ٥٠ ← ٨٥', '٨٥ ← ٥٠ ← ٢٤', '٥٠ ← ٨٥ ← ٢٤'], actionAnswer: '٢٤ ← ٥٠ ← ٨٥'
        },
        {
            id: 'c3', subject: 'الرياضيات', verb: 'تَنازُلِيّاً',
            question: 'رَتِّبِ الأَعْدادَ تَنازُلِيّاً: ٣٠ ، ٩٢ ، ٦٤',
            colloquialHint: 'بالعامية: مثل نزول الدرج — من الكبير للصغير!',
            correctGadget: 'desc', distractors: ['asc', 'add', 'connect'],
            actionPrompt: 'شَغِّلي الدَّرَجَ النّازِل! أَيُّ تَرْتيبٍ مِنَ الأَكْبَرِ لِلأَصْغَر؟',
            actionOptions: ['٩٢ ← ٦٤ ← ٣٠', '٣٠ ← ٦٤ ← ٩٢', '٦٤ ← ٩٢ ← ٣٠'], actionAnswer: '٩٢ ← ٦٤ ← ٣٠'
        },
        {
            id: 'c4', subject: 'العلوم', verb: 'عَلِّلْ',
            question: 'عَلِّلْ: يَبْني الطّائِرُ عُشَّهُ عالِياً فَوْقَ الشَّجَرَةِ.',
            colloquialHint: 'بالعامية: «عَلِّلْ» يعني ليش؟ شو السبب؟',
            correctGadget: 'reason', distractors: ['connect', 'compare', 'odd'],
            actionPrompt: 'شَغِّلي المِصْباح! اِخْتاري السَّبَبَ الصَّحيح:',
            actionOptions: ['لِحِمايَةِ صِغارِهِ مِنَ الأَخْطار', 'لِأَنَّ العُشَّ أَزْرَقُ اللَّوْن', 'لِأَنَّ الشَّجَرَةَ قَصيرَة'], actionAnswer: 'لِحِمايَةِ صِغارِهِ مِنَ الأَخْطار'
        },
        {
            id: 'c5', subject: 'الرياضيات', verb: 'الفَرْق',
            question: 'أَوْجِدِ الفَرْقَ بَيْنَ ١٥ وَ ٩ (كَمْ بَقِيَ؟).',
            colloquialHint: 'بالعامية: «الفرق / كم بقي» يعني عملية طرح (ناقص)!',
            correctGadget: 'subtract', distractors: ['add', 'compare', 'fill'],
            actionPrompt: 'شَغِّلي المِقَصّ (١٥ − ٩) =',
            actionOptions: ['٦', '٢٤', '٩'], actionAnswer: '٦'
        },
        {
            id: 'c6', subject: 'الرياضيات', verb: 'المَجْموع',
            question: 'ما مَجْموعُ قَلَمَيْنِ مَعَ ٧ أَقْلامٍ في الحَقيبَةِ؟',
            colloquialHint: 'بالعامية: «المجموع» يعني جمعيهم كلهم مع بعض (زائد)!',
            correctGadget: 'add', distractors: ['subtract', 'odd', 'antonym'],
            actionPrompt: 'شَغِّلي السَّلَّة (٢ + ٧) =',
            actionOptions: ['٩ أَقْلام', '٥ أَقْلام', '٢ أَقْلام'], actionAnswer: '٩ أَقْلام'
        },
        {
            id: 'c7', subject: 'اللغة العربية', verb: 'مُرادِف',
            question: 'ما مُرادِفُ كَلِمَةِ «سَعيدٌ» في الجُمْلَةِ؟',
            colloquialHint: 'بالعامية: «مرادف» يعني كلمة تانية إلها نفس المعنى تماماً!',
            correctGadget: 'synonym', distractors: ['antonym', 'fix', 'number'],
            actionPrompt: 'شَغِّلي التَّوْأَم! أَيُّ كَلِمَةٍ مُرادِفُ «سَعيد»؟',
            actionOptions: ['مَسْرور', 'حَزين', 'غاضِب'], actionAnswer: 'مَسْرور'
        },
        {
            id: 'c8', subject: 'اللغة العربية', verb: 'ضِدّ',
            question: 'اُكْتُبْ ضِدَّ كَلِمَةِ «شُجاعٌ».',
            colloquialHint: 'بالعامية: «ضدّ» يعني عكس الكلمة تماماً!',
            correctGadget: 'antonym', distractors: ['synonym', 'extract', 'mainidea'],
            actionPrompt: 'شَغِّلي المِرْآة! ما ضِدُّ «شُجاع»؟',
            actionOptions: ['جَبان', 'بَطَل', 'قَوِيّ'], actionAnswer: 'جَبان'
        },
        {
            id: 'c9', subject: 'العلوم / العربية', verb: 'صِلْ',
            question: 'صِلْ بَيْنَ الحَيَوانِ وَطَعامِهِ المُناسِبِ.',
            colloquialHint: 'بالعامية: «صِلْ» يعني وصّلي بخط بين كل شي واللي بيناسبه!',
            correctGadget: 'connect', distractors: ['reason', 'desc', 'fix'],
            actionPrompt: 'شَغِّلي الحَبْل! بِماذا نَصِلُ «الأَرْنَب»؟',
            actionOptions: ['🥕 الجَزَر', '🐟 السَّمَك', '🪨 الحَجَر'], actionAnswer: '🥕 الجَزَر'
        },
        {
            id: 'c10', subject: 'الرياضيات', verb: 'قارِنْ',
            question: 'قارِنْ بَيْنَ العَدَدَيْنِ بِوَضْعِ (> أَو < أَو =): ٤٨ ___ ٨٤',
            colloquialHint: 'بالعامية: «قارن» يعني شوفي مين أكبر ومين أصغر أو قد بعض!',
            correctGadget: 'compare', distractors: ['add', 'connect', 'synonym'],
            actionPrompt: 'شَغِّلي الميزان! ٤٨ ___ ٨٤',
            actionOptions: ['٤٨ < ٨٤ (٨٤ أَكْبَر)', '٤٨ > ٨٤', '٤٨ = ٨٤'], actionAnswer: '٤٨ < ٨٤ (٨٤ أَكْبَر)'
        },
        {
            id: 'c11', subject: 'الهندسة / العلوم', verb: 'صَحِّحِ الخَطَأ',
            question: 'صَحِّحِ الخَطَأ: «لِلدّائِرَةِ ثَلاثُ أَضْلاعٍ».',
            colloquialHint: 'بالعامية: في كلمة غلط بالجملة — بدّليها بالصح!',
            correctGadget: 'fix', distractors: ['fill', 'odd', 'asc'],
            actionPrompt: 'شَغِّلي المِفَكّ! نُبَدِّلُ «الدّائِرَةِ» بـ:',
            actionOptions: ['🔺 المُثَلَّث', '⭕ النُّقْطَة', '📏 المُسْتَقيم'], actionAnswer: '🔺 المُثَلَّث'
        },
        {
            id: 'c12', subject: 'اللغة العربية', verb: 'أَكْمِلِ الفَراغ',
            question: 'أَكْمِلِ الفَراغَ: «تُشْرِقُ الشَّمْسُ في _____».',
            colloquialHint: 'بالعامية: حطي الكلمة الناقصة جوا الفراغ!',
            correctGadget: 'fill', distractors: ['fix', 'subtract', 'match'],
            actionPrompt: 'ضَعي القِطْعَةَ النّاقِصَةَ في الفَراغ:',
            actionOptions: ['الصَّباح', 'المِسْطَرَة', 'السَّبّورَة'], actionAnswer: 'الصَّباح'
        },
        {
            id: 'c13', subject: 'اللغة والذكاء', verb: 'المُخْتَلِف',
            question: 'ضَعْ دائِرَةً حَوْلَ الكَلِمَةِ المُخْتَلِفَةِ: تُفّاح ، مَوْز ، قَلَم ، بُرْتُقال.',
            colloquialHint: 'بالعامية: في كلمة وحدة غريبة ما بتنتمي للباقي!',
            correctGadget: 'odd', distractors: ['match', 'synonym', 'reason'],
            actionPrompt: 'شَغِّلي الدّائِرَة! أَيُّ كَلِمَةٍ مُخْتَلِفَة؟',
            actionOptions: ['✏️ قَلَم', '🍎 تُفّاح', '🍌 مَوْز'], actionAnswer: '✏️ قَلَم'
        },
        {
            id: 'c14', subject: 'الهندسة', verb: 'طَبوقانِ',
            question: 'خَطُّ التَّناظُرِ يَقْسِمُ الفَراشَةَ إِلى قِسْمَيْنِ طَبوقَيْنِ.',
            colloquialHint: 'بالعامية: «طبوقان / متطابقان» يعني قد بعض وشبه بعض ١٠٠٪!',
            correctGadget: 'match', distractors: ['odd', 'desc', 'number'],
            actionPrompt: 'شَغِّلي المِرْآة! ماذا يَعْني «قِسْمانِ طَبوقانِ»؟',
            actionOptions: ['يَنْطَبِقانِ قَدَّ بَعْضٍ تَماماً', 'أَحَدُهُما أَكْبَرُ بِكَثير', 'يَخْتَلِفانِ في الشَّكْل'], actionAnswer: 'يَنْطَبِقانِ قَدَّ بَعْضٍ تَماماً'
        },
        {
            id: 'c15', subject: 'اللغة العربية', verb: 'الجَمْع',
            question: 'حَوِّلْ كَلِمَةَ «كِتابٌ» مِنَ المُفْرَدِ إِلى الجَمْعِ.',
            colloquialHint: 'بالعامية: «مفرد» يعني واحد، «جمع» يعني كتير!',
            correctGadget: 'number', distractors: ['antonym', 'compare', 'extract'],
            actionPrompt: 'شَغِّلي الصُّنْدوق! ما جَمْعُ «كِتاب»؟',
            actionOptions: ['كُتُب', 'كِتابانِ', 'مَكْتَبَة'], actionAnswer: 'كُتُب'
        },
        {
            id: 'c16', subject: 'فهم المقروء', verb: 'الفِكْرَةُ الرَّئيسِيَّة',
            question: 'ما الفِكْرَةُ الرَّئيسِيَّةُ لِقِصَّةٍ تَتَحَدَّثُ عَنْ أَطْفالٍ نَظَّفوا حَديقَةَ المَدْرَسَةِ مَعاً؟',
            colloquialHint: 'بالعامية: عن شو القصة كلها بجملة وحدة قصيرة؟',
            correctGadget: 'mainidea', distractors: ['fill', 'asc', 'subtract'],
            actionPrompt: 'شَغِّلي الهَدَف! ما الفِكْرَةُ الرَّئيسِيَّة؟',
            actionOptions: ['التَّعاوُنُ عَلى نَظافَةِ المَدْرَسَة', 'لَوْنُ حَقيبَةِ سارَة', 'عَدَدُ الأَقْلامِ في الصَّفّ'], actionAnswer: 'التَّعاوُنُ عَلى نَظافَةِ المَدْرَسَة'
        }
    ];

    // 8 Dutch-Style Word-Strength Ladders (Woordtrap — 32 rich Arabic words!)
    const WORD_LADDERS = [
        {
            id: 'l_sound', title: 'قُوَّةُ الصَّوْت', icon: '🔊', lowLabel: 'الأَهْدَأ', highLabel: 'الأَعْلى صَوْتاً',
            words: [
                { word: 'هَمَسَ', icon: '🤫', meaning: 'تَكَلَّمَ بِصَوْتٍ خافِتٍ جِدّاً' },
                { word: 'تَكَلَّمَ', icon: '🗣️', meaning: 'تَحَدَّثَ بِصَوْتٍ عادِيّ' },
                { word: 'صاحَ', icon: '📢', meaning: 'رَفَعَ صَوْتَهُ بِقُوَّة' },
                { word: 'زَأَرَ', icon: '🦁', meaning: 'أَصْدَرَ صَوْتاً عالِياً جِدّاً كَالأَسَد' }
            ]
        },
        {
            id: 'l_speed', title: 'سُرْعَةُ الحَرَكَة', icon: '🏃‍♀️', lowLabel: 'الأَبْطَأ', highLabel: 'الأَسْرَع',
            words: [
                { word: 'تَمَهَّلَ', icon: '🐢', meaning: 'مَشى بِبُطْءٍ وَهُدوء' },
                { word: 'سارَ', icon: '🚶‍♀️', meaning: 'مَشى بِسُرْعَةٍ عادِيَّة' },
                { word: 'هَرْوَلَ', icon: '🏃‍♀️', meaning: 'أَسْرَعَ في مَشْيِهِ' },
                { word: 'اِنْطَلَقَ كَالسَّهْمِ', icon: '🚀', meaning: 'جَرى بِأَقْصى سُرْعَةٍ مُمْكِنَة' }
            ]
        },
        {
            id: 'l_heat', title: 'دَرَجَةُ الحَرارَة', icon: '🌡️', lowLabel: 'الأَبْرَد', highLabel: 'الأَشَدُّ حَرارَة',
            words: [
                { word: 'بارِدٌ', icon: '❄️', meaning: 'دَرَجَةُ حَرارَتِهِ مُنْخَفِضَة' },
                { word: 'مُعْتَدِلٌ', icon: '🌤️', meaning: 'لَطيفٌ لَيْسَ بارِداً وَلا حارّاً' },
                { word: 'حارٌّ', icon: '☀️', meaning: 'شَديدُ الدِّفْءِ وَالحَرارَة' },
                { word: 'لاهَبٌ', icon: '🔥', meaning: 'حارٌّ جِدّاً كَاللهيب' }
            ]
        },
        {
            id: 'l_joy', title: 'قُوَّةُ الفَرَح', icon: '😊', lowLabel: 'فَرَحٌ هادِئ', highLabel: 'أَكْبَرُ سَعادَة',
            words: [
                { word: 'اِبْتَسَمَ', icon: '🙂', meaning: 'رَسَمَ بَسْمَةً لَطيفَةً عَلى وَجْهِهِ' },
                { word: 'فَرِحَ', icon: '😊', meaning: 'شَعَرَ بِالسُّرور' },
                { word: 'اِبْتَهَجَ', icon: '😄', meaning: 'أَشْرَقَ وَجْهُهُ مِنَ السَّعادَة' },
                { word: 'طارَ مِنَ السَّعادَةِ', icon: '🤩', meaning: 'سَعادَةٌ غامِرَةٌ جِدّاً' }
            ]
        },
        {
            id: 'l_size', title: 'حَجْمُ الأَشْياء', icon: '📏', lowLabel: 'الأَصْغَرُ جِدّاً', highLabel: 'الأَضْخَم',
            words: [
                { word: 'ضَئيلٌ', icon: '🐜', meaning: 'صَغيرٌ وَدَقيقٌ جِدّاً' },
                { word: 'صَغيرٌ', icon: '🐁', meaning: 'حَجْمُهُ قَليل' },
                { word: 'كَبيرٌ', icon: '🐘', meaning: 'حَجْمُهُ واسِعٌ وَمُمْتَلِئ' },
                { word: 'عِمْلاقٌ', icon: '🦕', meaning: 'ضَخْمٌ جِدّاً جِدّاً' }
            ]
        },
        {
            id: 'l_rain', title: 'شِدَّةُ المَطَر', icon: '🌧️', lowLabel: 'الأَخَفّ', highLabel: 'الأَغْزَر',
            words: [
                { word: 'رَذاذٌ', icon: '🌦️', meaning: 'قَطَراتٌ خَفيفَةٌ جِدّاً مِنَ المَطَر' },
                { word: 'مَطَرٌ خَفيفٌ', icon: '🌧️', meaning: 'مَطَرٌ هادِئٌ وَلَطيف' },
                { word: 'مَطَرٌ غَزيرٌ', icon: '⛈️', meaning: 'مَطَرٌ كَثيرٌ وَقَوِيّ' },
                { word: 'عاصِفَةٌ مُمْطِرَةٌ', icon: '🌪️', meaning: 'مَطَرٌ شَديدٌ مَعَ رِياحٍ قَوِيَّة' }
            ]
        },
        {
            id: 'l_light', title: 'قُوَّةُ الضَّوْء', icon: '💡', lowLabel: 'الأَضْعَف', highLabel: 'الأَشَدُّ إِشْراقاً',
            words: [
                { word: 'خافِتٌ', icon: '🕯️', meaning: 'ضَوْءٌ ضَعيفٌ وَهادِئ' },
                { word: 'مُضيءٌ', icon: '💡', meaning: 'يُعْطي نوراً واضِحاً' },
                { word: 'ساطِعٌ', icon: '☀️', meaning: 'ضَوْءٌ قَوِيٌّ وَمُشْرِق' },
                { word: 'مُتَوَهِّجٌ', icon: '✨', meaning: 'يَلْمَعُ بِبَريقٍ مُبْهِرٍ جِدّاً' }
            ]
        },
        {
            id: 'l_wonder', title: 'شُعورُ الدَّهْشَة', icon: '✨', lowLabel: 'سُؤالٌ هادِئ', highLabel: 'دَهْشَةٌ كَبيرَة',
            words: [
                { word: 'تَساءَلَ', icon: '🤔', meaning: 'فَكَّرَ وَطَرَحَ سُؤالاً' },
                { word: 'اِسْتَغْرَبَ', icon: '🤨', meaning: 'وَجَدَ الأَمْرَ غَيْرَ عادِيّ' },
                { word: 'تَعَجَّبَ', icon: '😮', meaning: 'أُصيبَ بِالدَّهْشَة' },
                { word: 'اِنْبَهَرَ', icon: '🤩', meaning: 'أُعْجِبَ وَدُهِشَ إِلى أَقْصى حَدّ' }
            ]
        }
    ];

    // 8 Dutch Word-Spider & Arabic Root Tree Webs (Woordspin)
    const WORD_SPIDERS = [
        {
            id: 'sp_brave', kind: 'vocab', center: 'شُجاعٌ', icon: '🦁', hint: 'شَخْصٌ قَوِيُّ القَلْبِ لا يَخافُ الخَطَر',
            slots: [
                { label: '👯 المُرادِف (نَفْسُ المَعْنى)', answer: 'جَريءٌ', options: ['جَريءٌ', 'كَسولٌ', 'طَويلٌ'] },
                { label: '🔄 الضِّدّ (العَكْس)', answer: 'جَبانٌ', options: ['جَبانٌ', 'بَطَلٌ', 'سَريعٌ'] },
                { label: '🚫 اُطْرُدي الكَلِمَةَ الدَّخيلَة', answer: 'طاوِلَةٌ', options: ['مُغامِرٌ', 'بَطَلٌ', 'طاوِلَةٌ'] }
            ]
        },
        {
            id: 'sp_rain', kind: 'vocab', center: 'غَزيرٌ', icon: '⛈️', hint: 'كَثيرٌ جِدّاً وَيَتَدَفَّقُ بِقُوَّة',
            slots: [
                { label: '👯 المُرادِف (نَفْسُ المَعْنى)', answer: 'وَفيرٌ وَكَثيرٌ', options: ['وَفيرٌ وَكَثيرٌ', 'جافٌّ', 'صَغيرٌ'] },
                { label: '🔄 الضِّدّ (العَكْس)', answer: 'قَليلٌ وَنادِرٌ', options: ['قَليلٌ وَنادِرٌ', 'سَريعٌ', 'جَميلٌ'] },
                { label: '🚫 اُطْرُدي الكَلِمَةَ الدَّخيلَة', answer: 'مِقَصٌّ', options: ['مَطَرٌ', 'نَهْرٌ', 'مِقَصٌّ'] }
            ]
        },
        {
            id: 'sp_active', kind: 'vocab', center: 'نَشيطٌ', icon: '🐝', hint: 'يَعْمَلُ بِحَيَوِيَّةٍ وَهِمَّةٍ عالِيَة',
            slots: [
                { label: '👯 المُرادِف (نَفْسُ المَعْنى)', answer: 'مُجْتَهِدٌ', options: ['مُجْتَهِدٌ', 'نائِمٌ', 'بارِدٌ'] },
                { label: '🔄 الضِّدّ (العَكْس)', answer: 'كَسولٌ', options: ['كَسولٌ', 'ذَكِيٌّ', 'نَظيفٌ'] },
                { label: '🚫 اُطْرُدي الكَلِمَةَ الدَّخيلَة', answer: 'وِسادَةٌ', options: ['حَيَوِيٌّ', 'مُثابِرٌ', 'وِسادَةٌ'] }
            ]
        },
        {
            id: 'sp_coop', kind: 'vocab', center: 'مُتَعاوِنٌ', icon: '🤝', hint: 'يُساعِدُ الآخَرينَ وَيَعْمَلُ مَعَهُمْ',
            slots: [
                { label: '👯 المُرادِف (نَفْسُ المَعْنى)', answer: 'مُساعِدٌ', options: ['مُساعِدٌ', 'بَعيدٌ', 'غاضِبٌ'] },
                { label: '🔄 الضِّدّ (العَكْس)', answer: 'أَنانِيٌّ', options: ['أَنانِيٌّ', 'لَطيفٌ', 'صادِقٌ'] },
                { label: '🚫 اُطْرُدي الكَلِمَةَ الدَّخيلَة', answer: 'حَجَرٌ', options: ['فَريقٌ', 'مُشارَكَةٌ', 'حَجَرٌ'] }
            ]
        },
        {
            id: 'sp_root_ktb', kind: 'root', center: 'جَذْر: ك - ت - ب', icon: '📚', hint: 'كُلُّ كَلِمَةٍ تَحْمِلُ الحُروفَ (ك ت ب) تَتَعَلَّقُ بِالكِتابَة!',
            slots: [
                { label: '🏛️ المَكانُ مِنَ الجَذْر', answer: 'مَكْتَبَةٌ', options: ['مَكْتَبَةٌ', 'مَطْبَخٌ', 'حَديقَةٌ'] },
                { label: '👩‍💼 الشَّخْصُ مِنَ الجَذْر', answer: 'كاتِبٌ', options: ['كاتِبٌ', 'سائِقٌ', 'خَبّازٌ'] },
                { label: '🚫 اُطْرُدي الدَّخيلَ (لَيْسَ مِنْ ك-ت-ب)', answer: 'كُرَةٌ', options: ['كِتابٌ', 'مَكْتوبٌ', 'كُرَةٌ'] }
            ]
        },
        {
            id: 'sp_root_alm', kind: 'root', center: 'جَذْر: ع - ل - م', icon: '🔬', hint: 'كُلُّ كَلِمَةٍ تَحْمِلُ الحُروفَ (ع ل م) تَتَعَلَّقُ بِالعِلْمِ وَالمَعْرِفَة!',
            slots: [
                { label: '👩‍🏫 الشَّخْصُ مِنَ الجَذْر', answer: 'مُعَلِّمَةٌ', options: ['مُعَلِّمَةٌ', 'طَبّاخَةٌ', 'نَجّارٌ'] },
                { label: '💡 الشَّيْءُ مِنَ الجَذْر', answer: 'مَعْلومَةٌ', options: ['مَعْلومَةٌ', 'سَيّارَةٌ', 'شَجَرَةٌ'] },
                { label: '🚫 اُطْرُدي الدَّخيلَ (لَيْسَ مِنْ ع-ل-م)', answer: 'عَسَلٌ', options: ['عالِمٌ', 'تَعْليمٌ', 'عَسَلٌ'] }
            ]
        },
        {
            id: 'sp_root_zra', kind: 'root', center: 'جَذْر: ز - ر - ع', icon: '🌱', hint: 'كُلُّ كَلِمَةٍ تَحْمِلُ الحُروفَ (ز ر ع) تَتَعَلَّقُ بِالنَّباتِ وَالأَرْض!',
            slots: [
                { label: '🌾 المَكانُ مِنَ الجَذْر', answer: 'مَزْرَعَةٌ', options: ['مَزْرَعَةٌ', 'مَلْعَبٌ', 'مَطارٌ'] },
                { label: '🧑‍🌾 الشَّخْصُ مِنَ الجَذْر', answer: 'مُزارِعٌ', options: ['مُزارِعٌ', 'طَبِيبٌ', 'طَيّارٌ'] },
                { label: '🚫 اُطْرُدي الدَّخيلَ (لَيْسَ مِنْ ز-ر-ع)', answer: 'زُجاجٌ', options: ['زِراعَةٌ', 'مَزْروعٌ', 'زُجاجٌ'] }
            ]
        },
        {
            id: 'sp_root_rsm', kind: 'root', center: 'جَذْر: ر - س - م', icon: '🎨', hint: 'كُلُّ كَلِمَةٍ تَحْمِلُ الحُروفَ (ر س م) تَتَعَلَّقُ بِالفَنِّ وَالأَلْوان!',
            slots: [
                { label: '🖼️ المَكانُ مِنَ الجَذْر', answer: 'مَرْسَمٌ', options: ['مَرْسَمٌ', 'مَسْبَحٌ', 'مَخْبَزٌ'] },
                { label: '👩‍🎨 الشَّخْصُ مِنَ الجَذْر', answer: 'رَسّامَةٌ', options: ['رَسّامَةٌ', 'سَبّاحَةٌ', 'قائِدَةٌ'] },
                { label: '🚫 اُطْرُدي الدَّخيلَ (لَيْسَ مِنْ ر-س-م)', answer: 'رَمْلٌ', options: ['رَسْمَةٌ', 'مَرْسومٌ', 'رَمْلٌ'] }
            ]
        }
    ];

    // 12 Rich Context-Clue Stories (plus any Parent Custom Weekly Words!)
    const CONTEXT_STORIES = [
        {
            id: 'ctx_ghazir', word: 'غَزيراً', meaning: 'كَثيراً وَقَوِيّاً جِدّاً', opposite: 'قَليلاً',
            sentenceBefore: 'هَطَلَ المَطَرُ ', sentenceAfter: ' حَتّى ', clue: 'امْتَلَأَتِ الشَّوارِعُ بِالمِياهِ', tail: ' وَفَتَحَ النّاسُ المِظَلّاتِ.',
            distractors: ['جافّاً وَبَطيئاً', 'صَغيراً وَهادِئاً']
        },
        {
            id: 'ctx_daeil', word: 'ضَئيلَةٌ', meaning: 'صَغيرَةٌ جِدّاً', opposite: 'ضَخْمَةٌ',
            sentenceBefore: 'تَمْشي النَّمْلَةُ الـ ', sentenceAfter: ' بِهُدوءٍ، حَتّى إِنَّنا ', clue: 'نَحْتاجُ عَدَسَةً مُكَبِّرَةً لِرُؤْيَتِها', tail: '.',
            distractors: ['عِمْلاقَةٌ جِدّاً', 'سَريعَةٌ كَالصّاروخ']
        },
        {
            id: 'ctx_shamikh', word: 'الشّامِخُ', meaning: 'العالي وَالمُرْتَفِعُ جِدّاً', opposite: 'المُنْخَفِضُ',
            sentenceBefore: 'نَظَرَتْ ميرنا إِلى جَبَلِ قاسِيونَ ', sentenceAfter: ' الَّذي ', clue: 'تُلامِسُ قِمَّتُهُ الغُيومَ في السَّماءِ', tail: '.',
            distractors: ['القَصيرُ جِدّاً', 'المُخْتَفي تَحْتَ الأَرْض']
        },
        {
            id: 'ctx_mutalahif', word: 'مُتَلَهِّفَةً', meaning: 'مُشْتاقَةً وَمُتَحَمِّسَةً جِدّاً', opposite: 'غَيْرَ مُهْتَمَّة',
            sentenceBefore: 'وَقَفَتْ لينا ', sentenceAfter: ' عِنْدَ البابِ ', clue: 'تَنْتَظِرُ فَتْحَ هَدِيَّةِ عيدِ ميلادِها بِشَوْقٍ', tail: '.',
            distractors: ['نائِمَةً وَمُتْعَبَةً', 'غاضِبَةً وَحَزينَةً']
        },
        {
            id: 'ctx_taamal', word: 'تَأَمَّلَتْ', meaning: 'نَظَرَتْ بِدِقَّةٍ وَتَفْكيرٍ عَميق', opposite: 'تَجاهَلَتْ',
            sentenceBefore: '', sentenceAfter: ' الطِّفْلَةُ النُّجومَ في السَّماءِ ', clue: 'وَبَقِيَتْ تُفَكِّرُ في جَمالِها طَويلاً', tail: '.',
            distractors: ['رَكَضَتْ بِسُرْعَةٍ بَعيداً عَنْها', 'أَغْمَضَتْ عَيْنَيْها عَنْها']
        },
        {
            id: 'ctx_taawan', word: 'تَعاوَنَ', meaning: 'عَمِلَ مَعاً وَساعَدَ بَعْضُهُ بَعْضاً', opposite: 'تَخاصَمَ',
            sentenceBefore: '', sentenceAfter: ' طُلّابُ الصَّفِّ الثّالِثِ ', clue: 'فَحَمَلَ كُلُّ واحِدٍ كِتاباً لِتَرْتيبِ المَكْتَبَةِ مَعاً', tail: '.',
            distractors: ['تَرَكَ العَمَلَ وَغادَرَ', 'أَخْفى الكُتُبَ وَحْدَهُ']
        },
        {
            id: 'ctx_ikhtabaa', word: 'اِخْتَبَأَ', meaning: 'تَخَفّى حَتّى لا يَراهُ أَحَد', opposite: 'ظَهَرَ',
            sentenceBefore: '', sentenceAfter: ' القِطُّ الصَّغيرُ ', clue: 'خَلْفَ السِّتارَةِ الطَّويلَةِ حَتّى لا تَراهُ ميرنا', tail: ' في لُعْبَةِ الغُمَّيْضَة!',
            distractors: ['وَقَفَ في وَسَطِ الغُرْفَةِ', 'قَفَزَ فَوْقَ الطّاوِلَةِ']
        },
        {
            id: 'ctx_satea', word: 'ساطِعاً', meaning: 'مُشْرِقاً وَشَديدَ الضَّوْء', opposite: 'خافِتاً',
            sentenceBefore: 'كانَ القَمَرُ البَدْرُ ', sentenceAfter: ' لَيْلَةَ أَمْسِ ', clue: 'فَأَضاءَ الحَديقَةَ كُلَّها بِنورِهِ القَوِيِّ', tail: '.',
            distractors: ['مُظْلِماً لا يُرى', 'بارِداً وَمُمْطِراً']
        },
        {
            id: 'ctx_mutawadea', word: 'مُتَواضِعٌ', meaning: 'لَطيفٌ وَلا يَتَكَبَّرُ عَلى أَحَد', opposite: 'مُتَكَبِّرٌ',
            sentenceBefore: 'العالِمُ الكَبيرُ ', sentenceAfter: '، فَهُوَ ', clue: 'يَبْتَسِمُ لِلْجَميعِ وَلا يَتَفاخَرُ بِنَفْسِهِ', tail: '.',
            distractors: ['يَتَفاخَرُ وَيَحْتَقِرُ الآخَرينَ', 'يَغْضَبُ مِنْ كُلِّ سُؤالٍ']
        },
        {
            id: 'ctx_mubdea', word: 'مُبْدِعَةٌ', meaning: 'تَبْتَكِرُ أَفْكاراً جَديدَةً وَجَميلَة', opposite: 'مُقَلِّدَةٌ',
            sentenceBefore: 'ميرنا فَنّانَةٌ ', sentenceAfter: '، فَقَدْ ', clue: 'صَنَعَتْ فَكْرَةً جَديدَةً وَمُمَيَّزَةً لَمْ يَرَها أَحَدٌ مِنْ قَبْل', tail: '.',
            distractors: ['تُكَرِّرُ نَفْسَ الرَّسْمِ كُلَّ يَوْم', 'تَرْفُضُ الرَّسْمَ وَاللَّعِب']
        },
        {
            id: 'ctx_muthabir', word: 'مُثابِرَةٌ', meaning: 'تُحاوِلُ بِإِصْرارٍ وَلا تَسْتَسْلِم', opposite: 'كَسولَةٌ',
            sentenceBefore: 'الطّالِبَةُ ', sentenceAfter: ' تَتَفَوَّقُ دائِماً، لِأَنَّها ', clue: 'تُحاوِلُ مَرَّةً بَعْدَ مَرَّةٍ حَتّى تَنْجَحَ وَلا تَيَأَسُ', tail: '.',
            distractors: ['تَسْتَسْلِمُ مِنْ أَوَّلِ خَطَأ', 'لا تَفْتَحُ كِتابَها أَبَداً']
        },
        {
            id: 'ctx_shujaa', word: 'شُجاعٌ', meaning: 'قَوِيُّ القَلْبِ لا يَخافُ', opposite: 'جَبانٌ',
            sentenceBefore: 'رَجُلُ الإِطْفاءِ ', sentenceAfter: '، فَقَدْ ', clue: 'دَخَلَ بِقُوَّةٍ وَدونَ خَوْفٍ لِإِنْقاذِ القِطَّةِ الصَّغيرَة', tail: '.',
            distractors: ['هَرَبَ بِسُرْعَةٍ عِنْدَ سَماعِ الصَّوْت', 'اِخْتَبَأَ خَلْفَ الشَّجَرَة']
        }
    ];

    const ESCAPE_STORIES = [
        { id: 'esc1', title: 'قَضِيَّةُ الكِتابِ المَفْقودِ في مَكْتَبَةِ دِمَشْق 📚', rewardMsg: 'فَتَحْتِ الخَزْنَةَ وَوَجَدْتِ كِتابَ القِصَصِ الذَّهَبِيَّ!' },
        { id: 'esc2', title: 'قَضِيَّةُ كَنْزِ حَديقَةِ الياسَمين 🌸', rewardMsg: 'تَأَلَّقَتْ خَزْنَةُ الياسَمينِ بِأَلْماسَةِ الكَلِماتِ الجَديدَة!' },
        { id: 'esc3', title: 'قَضِيَّةُ رِسالَةِ البومَةِ المُشَفَّرَة 🦉', rewardMsg: 'فَكَكْتِ شِيفْرَةَ البومَةِ وَأَصْبَحْتِ مُحَقِّقَةً خارِقَة!' }
    ];

    // ── 2. PURE LOGIC HELPERS (EXPORTED FOR UNIT TESTS) ─────────────────────

    function validateGadgetPick(caseId, gadgetId) {
        const c = CODE_CASES.find(x => x.id === caseId);
        if (!c) return { ok: false };
        return { ok: c.correctGadget === gadgetId, caseItem: c };
    }

    function validateLadderOrder(ladderId, placedWords) {
        const lad = WORD_LADDERS.find(x => x.id === ladderId);
        if (!lad || !Array.isArray(placedWords) || placedWords.length !== lad.words.length) {
            return { ok: false, firstWrongIdx: 0 };
        }
        for (let i = 0; i < lad.words.length; i++) {
            if (placedWords[i] !== lad.words[i].word) return { ok: false, firstWrongIdx: i };
        }
        return { ok: true, firstWrongIdx: -1 };
    }

    function validateWebSlot(spiderId, slotIdx, chosen) {
        const sp = WORD_SPIDERS.find(x => x.id === spiderId);
        if (!sp || !sp.slots[slotIdx]) return { ok: false };
        return { ok: sp.slots[slotIdx].answer === chosen };
    }

    function buildCustomWordCase(raw) {
        const word = String(raw?.word || '').trim().slice(0, 40);
        const meaning = String(raw?.meaning || '').trim().slice(0, 80);
        const sentence = String(raw?.sentence || '').trim().slice(0, 160);
        const opposite = String(raw?.opposite || '').trim().slice(0, 40);
        if (!word || !meaning) return null;
        const pool = CONTEXT_STORIES.map(s => s.meaning).filter(m => m !== meaning);
        const d1 = pool[0] || 'عَكْسُ المَعْنى تَماماً';
        const d2 = pool[3] || 'لَيْسَ لَها عَلاقَةٌ بِالجُمْلَة';
        return {
            id: 'custom_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
            isCustom: true,
            word,
            meaning,
            opposite: opposite || '—',
            sentenceBefore: sentence ? sentence + ' — الكَلِمَةُ: ' : 'كَلِمَةُ دَرْسِ هٰذا الأُسْبوعِ: ',
            sentenceAfter: '',
            clue: sentence || 'تَذَكَّري مَعْناها مِنْ دَرْسِ المَدْرَسَة!',
            tail: '',
            distractors: [d1, d2]
        };
    }

    function getDetectiveRank(unlockedCount) {
        const n = Number(unlockedCount) || 0;
        if (n >= 24) return { title: 'قائِدَةُ الوَكالَة 👑', level: 4 };
        if (n >= 14) return { title: 'حارِسَةُ المُفْرَدات 🦉', level: 3 };
        if (n >= 6)  return { title: 'خَبيرَةُ الشِّيفْرات 🗝️', level: 2 };
        return { title: 'مُحَقِّقَةٌ مُبْتَدِئَة 🔎', level: 1 };
    }

    function createEmptyProgress() {
        return {
            codesSolved: {},
            laddersSolved: {},
            spidersSolved: {},
            contextSolved: {},
            escapesWon: 0,
            customWords: [],
            starsAwarded: {}
        };
    }

    function cleanProgress(raw) {
        const base = createEmptyProgress();
        if (!raw || typeof raw !== 'object') return base;
        if (raw.codesSolved && typeof raw.codesSolved === 'object') {
            CODE_CASES.forEach(c => { if (raw.codesSolved[c.id] === true) base.codesSolved[c.id] = true; });
        }
        if (raw.laddersSolved && typeof raw.laddersSolved === 'object') {
            WORD_LADDERS.forEach(l => { if (raw.laddersSolved[l.id] === true) base.laddersSolved[l.id] = true; });
        }
        if (raw.spidersSolved && typeof raw.spidersSolved === 'object') {
            WORD_SPIDERS.forEach(s => { if (raw.spidersSolved[s.id] === true) base.spidersSolved[s.id] = true; });
        }
        if (raw.contextSolved && typeof raw.contextSolved === 'object') {
            Object.keys(raw.contextSolved).forEach(k => {
                if (raw.contextSolved[k] === true && typeof k === 'string' && k.length < 60) base.contextSolved[k] = true;
            });
        }
        const esc = Number(raw.escapesWon);
        base.escapesWon = Number.isFinite(esc) && esc >= 0 && esc < 10000 ? Math.round(esc) : 0;
        if (Array.isArray(raw.customWords)) {
            base.customWords = raw.customWords
                .filter(w => w && typeof w.word === 'string' && typeof w.meaning === 'string' && w.word.trim() && w.meaning.trim())
                .slice(0, 30)
                .map(w => ({
                    id: String(w.id || 'custom_saved'),
                    isCustom: true,
                    word: w.word.trim().slice(0, 40),
                    meaning: w.meaning.trim().slice(0, 80),
                    opposite: String(w.opposite || '—').trim().slice(0, 40),
                    sentenceBefore: String(w.sentenceBefore || ''),
                    sentenceAfter: String(w.sentenceAfter || ''),
                    clue: String(w.clue || ''),
                    tail: String(w.tail || ''),
                    distractors: Array.isArray(w.distractors) && w.distractors.length >= 2
                        ? [String(w.distractors[0]), String(w.distractors[1])]
                        : ['عَكْسُ المَعْنى', 'كَلِمَةٌ مُخْتَلِفَة']
                }));
        }
        if (raw.starsAwarded && typeof raw.starsAwarded === 'object') {
            Object.keys(raw.starsAwarded).forEach(k => { if (raw.starsAwarded[k] === true) base.starsAwarded[k] = true; });
        }
        return base;
    }

    // ── 3. STATE, AUDIO & VOICE ENGINE ──────────────────────────────────────

    let containerEl = null;
    let audioCtx = null;
    let progress = createEmptyProgress();

    let ui = {
        mode: 'hq',          // hq | codes | ladder | spider | lens | vault | escape
        autoVoice: true,
        showParentModal: false,
        parentMsg: '',

        // Gadget 1: Codes
        codeIdx: 0,
        codeShowHint: false,
        codeDecoded: false,
        codeDoneNow: false,
        codeFeedback: null,

        // Gadget 2: Ladder
        ladderIdx: 0,
        ladderPlaced: [],
        ladderShuffled: [],
        ladderFeedback: null,

        // Gadget 3: Spider
        spiderIdx: 0,
        spiderSlotIdx: 0,
        spiderSolvedSlots: {},
        spiderFeedback: null,

        // Gadget 4: Lens
        lensIdx: 0,
        lensClueLit: false,
        lensFeedback: null,

        // 3-Key Daily Escape Mission
        escapeActive: false,
        escapeStoryIdx: 0,
        escapeKeys: [false, false, false]
    };

    function esc(v) {
        return String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    }

    function toAr(n) {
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

    function allContextItems() {
        return [...(progress.customWords || []), ...CONTEXT_STORIES];
    }

    function totalUnlockedWords() {
        const ctxCount = Object.keys(progress.contextSolved).length;
        const ladCount = Object.keys(progress.laddersSolved).length * 4;
        const spCount = Object.keys(progress.spidersSolved).length;
        return ctxCount + ladCount + spCount;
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
                notes.forEach((f, i) => {
                    const o = audioCtx.createOscillator();
                    const g = audioCtx.createGain();
                    o.type = 'triangle';
                    o.frequency.setValueAtTime(f, now + i * 0.085);
                    g.gain.setValueAtTime(0.14, now + i * 0.085);
                    g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.085 + 0.28);
                    o.connect(g); g.connect(audioCtx.destination);
                    o.start(now + i * 0.085); o.stop(now + i * 0.085 + 0.28);
                });
                return;
            }
            const o = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            o.connect(g); g.connect(audioCtx.destination);
            if (kind === 'nudge') {
                o.type = 'sine';
                o.frequency.setValueAtTime(280, now);
                o.frequency.exponentialRampToValueAtTime(200, now + 0.2);
                g.gain.setValueAtTime(0.13, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
                o.start(now); o.stop(now + 0.22);
            } else {
                o.type = 'triangle';
                o.frequency.setValueAtTime(540, now);
                o.frequency.exponentialRampToValueAtTime(420, now + 0.06);
                g.gain.setValueAtTime(0.1, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
                o.start(now); o.stop(now + 0.07);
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
            u.rate = 0.85;
            u.pitch = 1.04;
            const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
            const ar = voices.find(v => /^ar/i.test(v.lang));
            if (ar) u.voice = ar;
            window.speechSynthesis.speak(u);
        } catch (e) {}
    }

    function prepareLadder(idx) {
        ui.ladderIdx = idx;
        const lad = WORD_LADDERS[idx] || WORD_LADDERS[0];
        ui.ladderPlaced = [];
        ui.ladderFeedback = null;
        // Deterministic scrambled order (never starts already sorted)
        ui.ladderShuffled = [lad.words[2], lad.words[0], lad.words[3], lad.words[1]];
    }

    function recordEscapeKey(keyIdx) {
        if (!ui.escapeActive) return;
        ui.escapeKeys[keyIdx] = true;
        if (ui.escapeKeys.every(Boolean)) {
            progress.escapesWon += 1;
            saveProgress();
            awardOnce('escape_' + progress.escapesWon, 6);
        }
    }

    // ── 4. RENDERING VIEWS ──────────────────────────────────────────────────

    function renderHUD() {
        const unlocked = totalUnlockedWords();
        const rank = getDetectiveRank(unlocked);
        return `
        <header class="wd-hud">
            <div class="wd-hud-group">
                ${ui.mode === 'hq'
                    ? `<button type="button" class="wd-hud-btn" data-wd-action="exit-app">🏛️ المكتبة</button>`
                    : `<button type="button" class="wd-hud-btn" data-wd-action="go-mode" data-wd-val="hq">🕵️‍♀️ مكتب الوكالة</button>`}
                <button type="button" class="wd-hud-btn ${ui.autoVoice ? 'is-voice-on' : ''}" data-wd-action="toggle-voice">
                    ${ui.autoVoice ? '🔊 الصوت' : '🔇 صامت'}
                </button>
            </div>

            <div class="wd-rank-pill">${rank.title}</div>

            <div class="wd-hud-group">
                <button type="button" class="wd-hud-btn is-vault" data-wd-action="go-mode" data-wd-val="vault">
                    💎 كنز الكلمات (${toAr(unlocked)})
                </button>
                <button type="button" class="wd-hud-btn is-parent" data-wd-action="open-parent">
                    👨‍👧 كلمات الأسبوع
                </button>
            </div>
        </header>`;
    }

    function renderHQ() {
        const story = ESCAPE_STORIES[ui.escapeStoryIdx % ESCAPE_STORIES.length];
        const allKeys = ui.escapeKeys.every(Boolean);
        return `
        <section class="wd-hq-card">
            <div class="wd-hq-top">
                <div>
                    <h1 class="wd-hq-title">🕵️‍♀️ وَكالَةُ ميرنا لِفَكِّ الشِّيْفْرات وَكَنْزِ الكَلِمات</h1>
                    <p class="wd-hq-sub">افهمي أَسْئِلَةَ المَدْرَسَةِ في ثَوانٍ، واكْتَشِفي أَقْوى المُفْرَداتِ الفَصيحَةِ بِاللَّعِبِ الهولَندِيّ!</p>
                </div>
                <button type="button" class="wd-ear-btn" data-wd-action="speak" data-wd-val="أَهْلاً بِالمُحَقِّقَةِ ميرنا! اِخْتاري أَداةَ التَّحَرّي أَوِ ابْدَئي قَضِيَّةَ اليَوْمِ لِفَتْحِ الخَزْنَةِ الذَّهَبِيَّة!">🔊</button>
            </div>

            <div class="wd-escape-box">
                <div>
                    <strong style="font-size:1.08rem;color:#78350f;">🔐 قَضِيَّةُ اليَوْمِ السَّريعَة (٣ مَفاتيح لِفَتْحِ الخَزْنَة):</strong>
                    <div style="font-weight:800;color:#1e293b;margin-top:2px;">${story.title}</div>
                    <div class="wd-keys-row">
                        <span class="wd-key-chip ${ui.escapeKeys[0] ? 'got' : ''}">${ui.escapeKeys[0] ? '🗝️ تم' : '🔒'} ١. شيفرة سؤال</span>
                        <span class="wd-key-chip ${ui.escapeKeys[1] ? 'got' : ''}">${ui.escapeKeys[1] ? '🗝️ تم' : '🔒'} ٢. سلم أو عنكبوت</span>
                        <span class="wd-key-chip ${ui.escapeKeys[2] ? 'got' : ''}">${ui.escapeKeys[2] ? '🗝️ تم' : '🔒'} ٣. عدسة السياق</span>
                    </div>
                </div>
                ${allKeys
                    ? `<button type="button" class="wd-btn wd-btn-brass" data-wd-action="new-escape">🏆 ${esc(story.rewardMsg)} — قَضِيَّة جَديدَة!</button>`
                    : `<button type="button" class="wd-btn wd-btn-crimson" data-wd-action="start-escape">▶ اِبْدَئي قَضِيَّةَ اليَوْم!</button>`}
            </div>
        </section>

        <div class="wd-doors-grid">
            <button type="button" class="wd-door" style="--door-color:#b8432e;--door-soft:#fdefeb;" data-wd-action="go-mode" data-wd-val="codes">
                <div class="wd-door-head">
                    <span class="wd-door-icon">🧰</span>
                    <span class="wd-door-count">${toAr(Object.keys(progress.codesSolved).length)} / ${toAr(CODE_CASES.length)}</span>
                </div>
                <h3>١. حَقيبَةُ فَكِّ شِيفْرَةِ الأَسْئِلَة</h3>
                <p>اِسْتَخْرِجْ، صِلْ، عَلِّلْ، تَصاعُدِيّاً، الفَرْق، ضِدّ... افْهَمي ما يَطْلُبُهُ سُؤالُ الامْتِحانِ ثُمَّ طَبِّقيهِ فَوْراً!</p>
            </button>

            <button type="button" class="wd-door" style="--door-color:#c97e14;--door-soft:#fef6df;" data-wd-action="go-mode" data-wd-val="ladder">
                <div class="wd-door-head">
                    <span class="wd-door-icon">🪜</span>
                    <span class="wd-door-count">${toAr(Object.keys(progress.laddersSolved).length)} / ${toAr(WORD_LADDERS.length)}</span>
                </div>
                <h3>٢. سُلَّمُ قُوَّةِ الكَلِمات (Woordtrap)</h3>
                <p>رَتِّبي ٤ كَلِماتٍ فَصيحَةٍ مِنَ الأَهْدَأِ إِلى الأَقْوى: هَمَسَ ← تَكَلَّمَ ← صاحَ ← زَأَرَ!</p>
            </button>

            <button type="button" class="wd-door" style="--door-color:#1d4e89;--door-soft:#e9f2fc;" data-wd-action="go-mode" data-wd-val="spider">
                <div class="wd-door-head">
                    <span class="wd-door-icon">🕸️</span>
                    <span class="wd-door-count">${toAr(Object.keys(progress.spidersSolved).length)} / ${toAr(WORD_SPIDERS.length)}</span>
                </div>
                <h3>٣. عَنْكَبوتُ الكَلِمات وَالجُذور (Woordspin)</h3>
                <p>اِبْني شَبَكَةَ المُرادِفِ وَالضِّدِّ وَجُذورِ العَرَبِيَّةِ (ك-ت-ب، ع-ل-م) وَاطْرُدي الكَلِمَةَ الدَّخيلَة!</p>
            </button>

            <button type="button" class="wd-door" style="--door-color:#0f766e;--door-soft:#e6f6f3;" data-wd-action="go-mode" data-wd-val="lens">
                <div class="wd-door-head">
                    <span class="wd-door-icon">🔍</span>
                    <span class="wd-door-count">${toAr(Object.keys(progress.contextSolved).length)} / ${toAr(allContextItems().length)}</span>
                </div>
                <h3>٤. عَدَسَةُ التَّخْمينِ مِنَ القِصَّة</h3>
                <p>ضَعي العَدَسَةَ فَوْقَ القِصَّةِ لِتُضيءَ دَليلَ الجُمْلَةِ وَتَكْتَشِفي مَعْنى الكَلِمَةِ الفَصيحَةِ وَحْدَكِ!</p>
            </button>
        </div>`;
    }

    function renderCodesMode() {
        const c = CODE_CASES[ui.codeIdx] || CODE_CASES[0];
        const gadgetChoices = [c.correctGadget, ...c.distractors]
            .map(id => GADGETS[id])
            .filter(Boolean)
            .sort((a, b) => a.id.localeCompare(b.id));
        const highlightedQ = esc(c.question).replace(esc(c.verb), `<span class="wd-key-verb">${esc(c.verb)}</span>`);

        return `
        <section class="wd-stage">
            <div class="wd-stage-head">
                <div>
                    <h2 class="wd-stage-title">🧰 حَقيبَةُ فَكِّ شِيفْرَةِ الأَسْئِلَة</h2>
                    <p class="wd-stage-sub">${ui.codeDecoded ? 'المَرْحَلَةُ ٢: الآنَ شَغِّلي الأَداةَ وَحُلّي التَّحَدّي السَّريع!' : 'المَرْحَلَةُ ١: اِخْتاري الأَداةَ الَّتي يَطْلُبُها السُّؤال!'}</p>
                </div>
                <div class="wd-dots">
                    ${CODE_CASES.map((it, idx) => `<button type="button" class="wd-dot ${progress.codesSolved[it.id] ? 'done' : idx === ui.codeIdx ? 'now' : ''}" data-wd-action="code-jump" data-wd-val="${idx}" aria-label="سؤال ${idx + 1}"></button>`).join('')}
                </div>
            </div>

            <div class="wd-exam-slip">
                <div class="wd-exam-meta">
                    <span class="wd-subject-chip">📘 ${esc(c.subject)} • مِفْتاح: ${esc(c.verb)}</span>
                    <div style="display:flex;gap:8px;">
                        <button type="button" class="wd-btn wd-btn-soft" style="min-height:40px;padding:0 12px;font-size:0.86rem;" data-wd-action="code-hint">💡 تَلْميح بالعامية</button>
                        <button type="button" class="wd-ear-btn" data-wd-action="speak" data-wd-val="${esc(c.question)}">🔊</button>
                    </div>
                </div>
                <p class="wd-exam-qtext">${highlightedQ}</p>
                ${ui.codeShowHint ? `<div class="wd-banner hint" style="margin-top:10px;"><span>💡 ${esc(c.colloquialHint)}</span></div>` : ''}
            </div>

            ${!ui.codeDecoded ? `
                <div class="wd-gadget-grid">
                    ${gadgetChoices.map(g => `
                        <button type="button" class="wd-gadget-btn" data-wd-action="code-pick-gadget" data-wd-val="${g.id}">
                            <span class="wd-gadget-ico">${g.icon}</span>
                            <div>
                                <div style="font-weight:900;font-size:1.02rem;">${g.name}</div>
                                <div style="font-size:0.84rem;color:#4b5563;font-weight:700;">${g.short}</div>
                            </div>
                        </button>
                    `).join('')}
                </div>` : `
                <div class="wd-action-box">
                    <div style="font-weight:900;font-size:1.08rem;color:#0f766e;">${GADGETS[c.correctGadget].icon} ${esc(c.actionPrompt)}</div>
                    <div class="wd-action-choices">
                        ${c.actionOptions.map(opt => `
                            <button type="button" class="wd-action-chip" data-wd-action="code-run-action" data-wd-val="${esc(opt)}">${esc(opt)}</button>
                        `).join('')}
                    </div>
                </div>`}

            ${ui.codeFeedback ? `
                <div class="wd-banner ${ui.codeFeedback.ok ? 'ok' : 'warn'}">
                    <span>${ui.codeFeedback.ok ? '🌟 ' + esc(ui.codeFeedback.text) : '💡 ' + esc(ui.codeFeedback.text)}</span>
                    ${ui.codeDoneNow ? `
                        <button type="button" class="wd-btn wd-btn-crimson" data-wd-action="code-next">
                            ${ui.escapeActive && !ui.escapeKeys[1] ? '🗝️ اِنْتَقِلي لِلْمِفْتاحِ ٢ ←' : 'السُّؤالُ التّالي ←'}
                        </button>` : ''}
                </div>` : ''}
        </section>`;
    }

    function renderLadderMode() {
        const lad = WORD_LADDERS[ui.ladderIdx] || WORD_LADDERS[0];
        if (!ui.ladderShuffled.length) prepareLadder(ui.ladderIdx);
        const solved = ui.ladderFeedback?.ok === true;

        return `
        <section class="wd-stage">
            <div class="wd-stage-head">
                <div>
                    <h2 class="wd-stage-title">🪜 سُلَّمُ القُوَّةِ: ${lad.icon} ${lad.title}</h2>
                    <p class="wd-stage-sub">اِلْمَسي الكَلِماتِ بِالتَّرْتيبِ مِنْ <strong>${lad.lowLabel} (١)</strong> إِلى <strong>${lad.highLabel} (٤)</strong>!</p>
                </div>
                <div class="wd-dots">
                    ${WORD_LADDERS.map((l, idx) => `<button type="button" class="wd-dot ${progress.laddersSolved[l.id] ? 'done' : idx === ui.ladderIdx ? 'now' : ''}" data-wd-action="ladder-jump" data-wd-val="${idx}" aria-label="${l.title}"></button>`).join('')}
                </div>
            </div>

            <div class="wd-ladder-layout">
                <div class="wd-ladder-frame">
                    <div style="display:flex;justify-content:space-between;font-size:0.84rem;font-weight:900;color:#8a5207;">
                        <span>⬆️ ٤ = ${lad.highLabel}</span>
                        <span>⬇️ ١ = ${lad.lowLabel}</span>
                    </div>
                    ${[3, 2, 1, 0].map(rungIdx => {
                        const wObj = ui.ladderPlaced[rungIdx] ? lad.words.find(w => w.word === ui.ladderPlaced[rungIdx]) : null;
                        return `
                        <button type="button" class="wd-rung ${wObj ? 'filled' : ''}" data-wd-action="ladder-remove" data-wd-val="${rungIdx}">
                            <span class="wd-rung-num">${toAr(rungIdx + 1)}</span>
                            ${wObj
                                ? `<span style="font-size:1.3rem;">${wObj.icon}</span><div><div style="font-weight:900;font-size:1.08rem;">${wObj.word}</div><div style="font-size:0.8rem;color:#4b5563;">${wObj.meaning}</div></div>`
                                : `<span style="color:#8c7853;font-weight:800;">اِلْمَسي الكَلِمَةَ رَقْمَ ${toAr(rungIdx + 1)} مِنَ القائِمَةِ...</span>`}
                        </button>`;
                    }).join('')}
                </div>

                <div class="wd-word-bank">
                    <strong style="font-size:0.95rem;color:#4b5563;">🃏 بَطاقاتُ الكَلِمات (اِضْغَطي 🔊 لِتَسْمَعي):</strong>
                    ${ui.ladderShuffled.map(w => {
                        const used = ui.ladderPlaced.includes(w.word);
                        return `
                        <div class="wd-bank-card ${used ? 'used' : ''}">
                            <button type="button" class="wd-bank-pick" data-wd-action="ladder-place" data-wd-val="${esc(w.word)}">${w.icon} ${w.word}</button>
                            <button type="button" class="wd-ear-btn" data-wd-action="speak" data-wd-val="${esc(w.word + '. ' + w.meaning)}" aria-label="اسمعي الكلمة">🔊</button>
                        </div>`;
                    }).join('')}

                    <div class="wd-btn-row" style="justify-content:flex-start;">
                        <button type="button" class="wd-btn wd-btn-teal" data-wd-action="ladder-check">✅ تَحَقَّقي مِنَ السُّلَّم</button>
                        <button type="button" class="wd-btn wd-btn-soft" data-wd-action="ladder-reset">🔄 إِعادَة</button>
                    </div>
                </div>
            </div>

            ${ui.ladderFeedback ? `
                <div class="wd-banner ${solved ? 'ok' : 'warn'}">
                    <span>${solved ? '🎉 ' + esc(ui.ladderFeedback.text) : '🤔 ' + esc(ui.ladderFeedback.text)}</span>
                    ${solved ? `
                        <button type="button" class="wd-btn wd-btn-crimson" data-wd-action="ladder-next">
                            ${ui.escapeActive && !ui.escapeKeys[2] ? '🗝️ اِنْتَقِلي لِلْمِفْتاحِ ٣ (العَدَسَة) ←' : 'السُّلَّمُ التّالي ←'}
                        </button>` : ''}
                </div>` : ''}
        </section>`;
    }

    function renderSpiderMode() {
        const sp = WORD_SPIDERS[ui.spiderIdx] || WORD_SPIDERS[0];
        const curSlot = sp.slots[ui.spiderSlotIdx] || sp.slots[0];
        const allDone = sp.slots.every((_, i) => ui.spiderSolvedSlots[sp.id + '_' + i]);

        return `
        <section class="wd-stage">
            <div class="wd-stage-head">
                <div>
                    <h2 class="wd-stage-title">🕸️ عَنْكَبوتُ الكَلِمات وَالجُذور</h2>
                    <p class="wd-stage-sub">${sp.kind === 'root' ? 'ذَكاءُ الجُذورِ العَرَبِيَّةِ: كُلُّ كَلِمَةٍ مِنْ نَفْسِ الحُروفِ الـ ٣ عائِلَةٌ واحِدَة!' : 'اِبْني خُيوطَ الكَلِمَةِ: المُرادِف + الضِّدّ + طَرْدُ الدَّخيل!'}</p>
                </div>
                <div class="wd-dots">
                    ${WORD_SPIDERS.map((s, idx) => `<button type="button" class="wd-dot ${progress.spidersSolved[s.id] ? 'done' : idx === ui.spiderIdx ? 'now' : ''}" data-wd-action="spider-jump" data-wd-val="${idx}" aria-label="${s.center}"></button>`).join('')}
                </div>
            </div>

            <div class="wd-spider-center">
                <div style="font-size:2.4rem;">${sp.icon}</div>
                <div class="wd-spider-word">${sp.center}</div>
                <div style="font-weight:800;color:#4b5563;">${sp.hint}</div>
                <button type="button" class="wd-ear-btn" style="margin-top:8px;" data-wd-action="speak" data-wd-val="${esc(sp.center + '. ' + sp.hint)}">🔊</button>
            </div>

            <div class="wd-slots-grid">
                ${sp.slots.map((sl, i) => {
                    const ok = !!ui.spiderSolvedSlots[sp.id + '_' + i];
                    return `
                    <div class="wd-slot-card ${ok ? 'done' : i === ui.spiderSlotIdx ? 'active' : ''}">
                        <div style="font-size:0.86rem;font-weight:900;color:#4b5563;">${sl.label}</div>
                        <div style="font-size:1.15rem;font-weight:900;margin-top:6px;color:${ok ? '#15803d' : '#1d4e89'};">
                            ${ok ? '✅ ' + sl.answer : (i === ui.spiderSlotIdx ? '👇 اِخْتاري تَحْت' : '🔒')}
                        </div>
                    </div>`;
                }).join('')}
            </div>

            ${!allDone ? `
                <div style="text-align:center;font-weight:900;margin-bottom:10px;color:#1d4e89;font-size:1.05rem;">${curSlot.label}</div>
                <div class="wd-btn-row" style="margin-top:0;">
                    ${curSlot.options.map(opt => `
                        <button type="button" class="wd-action-chip" data-wd-action="spider-pick" data-wd-val="${esc(opt)}">${esc(opt)}</button>
                    `).join('')}
                </div>` : ''}

            ${ui.spiderFeedback ? `
                <div class="wd-banner ${ui.spiderFeedback.ok ? 'ok' : 'warn'}">
                    <span>${ui.spiderFeedback.ok ? '🌟 ' + esc(ui.spiderFeedback.text) : '💡 ' + esc(ui.spiderFeedback.text)}</span>
                    ${allDone ? `<button type="button" class="wd-btn wd-btn-crimson" data-wd-action="spider-next">الشَّبَكَةُ التّالِيَة ←</button>` : ''}
                </div>` : ''}
        </section>`;
    }

    function renderLensMode() {
        const items = allContextItems();
        const item = items[ui.lensIdx] || items[0];
        const choices = [item.meaning, ...item.distractors].sort((a, b) => a.localeCompare(b, 'ar'));
        const solved = ui.lensFeedback?.ok === true;
        const fullVoice = `${item.sentenceBefore}${item.word}${item.sentenceAfter}${item.clue}${item.tail}. ما مَعْنى كَلِمَةِ ${item.word}؟`;

        return `
        <section class="wd-stage">
            <div class="wd-stage-head">
                <div>
                    <h2 class="wd-stage-title">🔍 عَدَسَةُ التَّخْمينِ مِنَ القِصَّة</h2>
                    <p class="wd-stage-sub">خَمِّني مَعْنى الكَلِمَةِ المُلَوَّنَةِ مِنَ القِصَّةِ — أَوِ اضْغَطي «العَدَسَة» لِإِضاءَةِ دَليلِ الجُمْلَة!</p>
                </div>
                <div class="wd-dots">
                    ${items.map((it, idx) => `<button type="button" class="wd-dot ${progress.contextSolved[it.id] ? 'done' : idx === ui.lensIdx ? 'now' : ''}" data-wd-action="lens-jump" data-wd-val="${idx}" aria-label="${it.word}"></button>`).join('')}
                </div>
            </div>

            <div class="wd-story-card">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
                    <span class="wd-subject-chip">${item.isCustom ? '🏫 دَرْسُ هٰذا الأُسْبوعِ (مِنْ بابا)' : '📖 لُغْزُ السِّياقِ الفَصيح'}</span>
                    <button type="button" class="wd-ear-btn" data-wd-action="speak" data-wd-val="${esc(fullVoice)}">🔊</button>
                </div>

                <p class="wd-story-text">
                    ${esc(item.sentenceBefore)}<span class="wd-target-word">${esc(item.word)}</span>${esc(item.sentenceAfter)}<span class="${ui.lensClueLit ? 'wd-clue-lit' : ''}">${esc(item.clue)}</span>${esc(item.tail)}
                </p>

                <button type="button" class="wd-btn wd-btn-brass" style="min-height:42px;font-size:0.9rem;" data-wd-action="lens-toggle">
                    ${ui.lensClueLit ? '✨ دَليلُ الجُمْلَةِ مُضيءٌ بِالذَّهَبِيّ!' : '🔍 ضَعي العَدَسَةَ لِكَشْفِ دَليلِ الجُمْلَة!'}
                </button>
            </div>

            <div class="wd-word-bank">
                ${choices.map(ch => `
                    <div class="wd-bank-card">
                        <button type="button" class="wd-bank-pick" data-wd-action="lens-pick" data-wd-val="${esc(ch)}">💎 ${esc(ch)}</button>
                        <button type="button" class="wd-ear-btn" data-wd-action="speak" data-wd-val="${esc(ch)}" aria-label="اسمعي المعنى">🔊</button>
                    </div>
                `).join('')}
            </div>

            ${ui.lensFeedback ? `
                <div class="wd-banner ${solved ? 'ok' : 'warn'}">
                    <span>${solved ? '💎 ' + esc(ui.lensFeedback.text) : '🔍 ' + esc(ui.lensFeedback.text)}</span>
                    ${solved ? `
                        <button type="button" class="wd-btn wd-btn-crimson" data-wd-action="lens-next">
                            ${ui.escapeActive && ui.escapeKeys.every(Boolean) ? '🏆 اِفْتَحي الخَزْنَةَ الذَّهَبِيَّة! ←' : 'القِصَّةُ التّالِيَة ←'}
                        </button>` : ''}
                </div>` : ''}
        </section>`;
    }

    function renderVaultMode() {
        const cards = [];
        allContextItems().forEach(it => {
            if (progress.contextSolved[it.id] || it.isCustom) {
                cards.push({ word: it.word, meaning: it.meaning, opposite: it.opposite, tag: it.isCustom ? '🏫 درس الأسبوع' : '🔍 عدسة السياق' });
            }
        });
        WORD_LADDERS.forEach(l => {
            if (progress.laddersSolved[l.id]) {
                l.words.forEach(w => cards.push({ word: w.word, meaning: w.meaning, opposite: '—', tag: '🪜 ' + l.title }));
            }
        });

        return `
        <section class="wd-stage">
            <div class="wd-stage-head">
                <div>
                    <h2 class="wd-stage-title">💎 خَزْنَةُ كَنْزِ كَلِماتِ ميرنا</h2>
                    <p class="wd-stage-sub">كُلُّ كَلِمَةٍ تَكْتَشِفينَها تُحْفَظُ هُنا كَبَطاقَةِ كَنْزٍ ناطِقَة! (${toAr(cards.length)} كَلِمَة مَفْتوحَة)</p>
                </div>
                <button type="button" class="wd-btn wd-btn-teal" data-wd-action="go-mode" data-wd-val="lens">🔍 اِجْمَعي كَلِماتٍ أَكْثَر</button>
            </div>

            ${cards.length === 0
                ? `<div class="wd-banner hint"><span>🗝️ خَزْنَتُكِ تَنْتَظِرُ أَوَّلَ كَلِمَةٍ! اِلْعَبي «عَدَسَةَ التَّخْمينِ» أَوْ «سُلَّمَ القُوَّةِ» لِتَمْلَئيها بِالكُنوز!</span></div>`
                : `<div class="wd-vault-grid">
                    ${cards.map(c => `
                        <div class="wd-vault-card">
                            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                                <strong style="font-size:1.2rem;color:#b8432e;">${esc(c.word)}</strong>
                                <button type="button" class="wd-ear-btn" style="width:36px;height:36px;font-size:0.95rem;" data-wd-action="speak" data-wd-val="${esc(c.word + '. مَعْناها: ' + c.meaning)}">🔊</button>
                            </div>
                            <div style="font-size:0.9rem;font-weight:700;color:#1e293b;margin-top:6px;">المعنى: ${esc(c.meaning)}</div>
                            ${c.opposite && c.opposite !== '—' ? `<div style="font-size:0.82rem;color:#4b5563;margin-top:2px;">الضد: ${esc(c.opposite)}</div>` : ''}
                            <div style="font-size:0.75rem;color:#8a5207;font-weight:800;margin-top:6px;">${esc(c.tag)}</div>
                        </div>
                    `).join('')}
                   </div>`}
        </section>`;
    }

    function renderParentModal() {
        if (!ui.showParentModal) return '';
        return `
        <div class="wd-modal-backdrop" data-wd-action="close-parent-bg">
            <div class="wd-modal-card">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
                    <h3 style="margin:0;color:#1d4e89;">👨‍👧 لوحة الأهل — أضف كلمات درس هذا الأسبوع</h3>
                    <button type="button" class="wd-hud-btn" data-wd-action="close-parent">✕</button>
                </div>

                <p style="font-size:0.9rem;color:#4b5563;margin:0 0 12px;line-height:1.6;">
                    أضف أي كلمة جديدة من دروس ميرنا المدرسية هذا الأسبوع — ستظهر فوراً في <strong>«🔍 عدسة التخمين»</strong> و<strong>«💎 كنز الكلمات»</strong> بصوت ناطق!
                </p>

                <form id="wd-custom-form">
                    <div class="wd-form-grid">
                        <input type="text" id="wd-cw-word" class="wd-input" placeholder="الكلمة الفصيحة (مثلاً: مُثابِر)" required>
                        <input type="text" id="wd-cw-meaning" class="wd-input" placeholder="معناها السهل (مثلاً: لا يستسلم)" required>
                        <input type="text" id="wd-cw-sentence" class="wd-input" placeholder="جملة قصيرة (اختياري)">
                        <input type="text" id="wd-cw-opposite" class="wd-input" placeholder="الضد / العكس (اختياري)">
                    </div>
                    <button type="submit" class="wd-btn wd-btn-teal" style="width:100%;">➕ أضف الكلمة فوراً للعبة ميرنا</button>
                </form>

                ${ui.parentMsg ? `<div class="wd-banner ok" style="margin-top:10px;"><span>${esc(ui.parentMsg)}</span></div>` : ''}

                <div style="margin-top:16px;">
                    <strong style="display:block;margin-bottom:8px;color:#1e293b;">🏫 كلمات الأسبوع المضافة (${toAr(progress.customWords.length)}):</strong>
                    ${progress.customWords.length === 0
                        ? `<p style="font-size:0.86rem;color:#6b7280;margin:0;">لا توجد كلمات مخصصة بعد — يمكنك إضافة كلمات درس اليوم من الأعلى.</p>`
                        : progress.customWords.map(w => `
                            <div class="wd-custom-row">
                                <span><strong>${esc(w.word)}</strong> — ${esc(w.meaning)}</span>
                                <button type="button" class="wd-hud-btn" style="min-height:36px;padding:0 10px;color:#b91c1c;" data-wd-action="delete-custom" data-wd-val="${esc(w.id)}">🗑️</button>
                            </div>
                        `).join('')}
                </div>

                <div style="margin-top:16px;padding-top:12px;border-top:1px dashed #e3d5ba;font-size:0.88rem;color:#4b5563;">
                    <strong>📊 ملخص تقدم ميرنا:</strong>
                    شيفرات الأسئلة (${toAr(Object.keys(progress.codesSolved).length)}/${toAr(CODE_CASES.length)}) •
                    سلالم القوة (${toAr(Object.keys(progress.laddersSolved).length)}/${toAr(WORD_LADDERS.length)}) •
                    شبكات الجذور (${toAr(Object.keys(progress.spidersSolved).length)}/${toAr(WORD_SPIDERS.length)}) •
                    قضايا الخزنة (${toAr(progress.escapesWon)})
                </div>
            </div>
        </div>`;
    }

    function render() {
        if (!containerEl) return;
        let body = '';
        if (ui.mode === 'hq') body = renderHQ();
        else if (ui.mode === 'codes') body = renderCodesMode();
        else if (ui.mode === 'ladder') body = renderLadderMode();
        else if (ui.mode === 'spider') body = renderSpiderMode();
        else if (ui.mode === 'lens') body = renderLensMode();
        else if (ui.mode === 'vault') body = renderVaultMode();

        containerEl.innerHTML = `<div class="wd-shell">${renderHUD()}${body}${renderParentModal()}</div>`;
    }

    // ── 5. EVENT HANDLERS ───────────────────────────────────────────────────

    function enterMode(mode) {
        const valid = ['hq', 'codes', 'ladder', 'spider', 'lens', 'vault'];
        ui.mode = valid.includes(mode) ? mode : 'hq';
        ui.showParentModal = false;
        playTone('tap');
        if (ui.mode === 'ladder' && !ui.ladderShuffled.length) prepareLadder(ui.ladderIdx);
        render();
        if (ui.mode === 'codes') speakArabic((CODE_CASES[ui.codeIdx] || CODE_CASES[0]).question);
        else if (ui.mode === 'lens') {
            const it = allContextItems()[ui.lensIdx] || CONTEXT_STORIES[0];
            speakArabic(`${it.sentenceBefore}${it.word}${it.sentenceAfter}${it.clue}${it.tail}`);
        }
    }

    function handleClick(e) {
        const btn = e.target.closest('[data-wd-action]');
        if (!btn) return;
        const action = btn.dataset.wdAction;
        const val = btn.dataset.wdVal;

        if (action === 'exit-app') {
            if (typeof app !== 'undefined' && typeof app.exitWordDetective === 'function') app.exitWordDetective();
            return;
        }
        if (action === 'go-mode') { ui.escapeActive = false; enterMode(val); return; }
        if (action === 'toggle-voice') {
            ui.autoVoice = !ui.autoVoice;
            if (!ui.autoVoice && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                try { window.speechSynthesis.cancel(); } catch (err) {}
            }
            playTone('tap'); render(); return;
        }
        if (action === 'speak') { speakArabic(val, true); return; }
        if (action === 'open-parent') { ui.showParentModal = true; ui.parentMsg = ''; playTone('tap'); render(); return; }
        if (action === 'close-parent') { ui.showParentModal = false; render(); return; }
        if (action === 'close-parent-bg' && e.target === btn) { ui.showParentModal = false; render(); return; }
        if (action === 'delete-custom') {
            progress.customWords = progress.customWords.filter(w => w.id !== val);
            saveProgress();
            ui.lensIdx = 0;
            ui.parentMsg = 'تم حذف الكلمة.';
            render(); return;
        }

        // Daily 3-Key Escape Mission
        if (action === 'start-escape') {
            ui.escapeActive = true;
            if (!ui.escapeKeys[0]) enterMode('codes');
            else if (!ui.escapeKeys[1]) enterMode('ladder');
            else enterMode('lens');
            return;
        }
        if (action === 'new-escape') {
            ui.escapeStoryIdx += 1;
            ui.escapeKeys = [false, false, false];
            ui.escapeActive = true;
            enterMode('codes');
            return;
        }

        // Gadget 1: Codes
        if (action === 'code-jump') {
            ui.codeIdx = Number(val) || 0;
            ui.codeShowHint = false; ui.codeDecoded = false; ui.codeDoneNow = false; ui.codeFeedback = null;
            playTone('tap'); render();
            speakArabic((CODE_CASES[ui.codeIdx] || CODE_CASES[0]).question);
            return;
        }
        if (action === 'code-hint') { ui.codeShowHint = !ui.codeShowHint; playTone('tap'); render(); return; }
        if (action === 'code-pick-gadget') {
            const c = CODE_CASES[ui.codeIdx] || CODE_CASES[0];
            if (validateGadgetPick(c.id, val).ok) {
                ui.codeDecoded = true;
                ui.codeFeedback = { ok: true, text: `بَطَلَة! فَكَكْتِ شِيفْرَةَ «${c.verb}»! الآنَ شَغِّلي الأَداةَ تَحْت!` };
                playTone('success');
                speakArabic(ui.codeFeedback.text);
            } else {
                ui.codeFeedback = { ok: false, text: 'جَرِّبي أَداةً أُخْرى! يُمْكِنُكِ الضَّغْطُ عَلى «تَلْميح بالعامية».' };
                playTone('nudge');
                speakArabic(ui.codeFeedback.text);
            }
            render(); return;
        }
        if (action === 'code-run-action') {
            const c = CODE_CASES[ui.codeIdx] || CODE_CASES[0];
            if (val === c.actionAnswer) {
                ui.codeDoneNow = true;
                progress.codesSolved[c.id] = true;
                saveProgress();
                recordEscapeKey(0);
                if (Object.keys(progress.codesSolved).length >= 5) awardOnce('codes_5', 5);
                ui.codeFeedback = { ok: true, text: `رائِعَة يا ميرنا! أَتْقَنْتِ مِفْتاحَ «${c.verb}» فَهْماً وَتَطْبيقاً!` };
                playTone('celebrate');
                speakArabic(ui.codeFeedback.text);
            } else {
                ui.codeFeedback = { ok: false, text: 'قَريبَةٌ جِدّاً! جَرِّبي خِياراً آخَرَ يا مُحَقِّقَة!' };
                playTone('nudge');
            }
            render(); return;
        }
        if (action === 'code-next') {
            ui.codeIdx = (ui.codeIdx + 1) % CODE_CASES.length;
            ui.codeShowHint = false; ui.codeDecoded = false; ui.codeDoneNow = false; ui.codeFeedback = null;
            if (ui.escapeActive && !ui.escapeKeys[1]) { enterMode('ladder'); return; }
            playTone('tap'); render();
            speakArabic(CODE_CASES[ui.codeIdx].question);
            return;
        }

        // Gadget 2: Ladder
        if (action === 'ladder-jump') { prepareLadder(Number(val) || 0); playTone('tap'); render(); return; }
        if (action === 'ladder-place') {
            if (ui.ladderPlaced.length < 4 && !ui.ladderPlaced.includes(val)) {
                ui.ladderPlaced.push(val);
                ui.ladderFeedback = null;
                playTone('tap');
                render();
            }
            return;
        }
        if (action === 'ladder-remove') {
            const idx = Number(val);
            if (ui.ladderPlaced[idx]) {
                ui.ladderPlaced.splice(idx, 1);
                ui.ladderFeedback = null;
                playTone('tap'); render();
            }
            return;
        }
        if (action === 'ladder-reset') { ui.ladderPlaced = []; ui.ladderFeedback = null; playTone('tap'); render(); return; }
        if (action === 'ladder-check') {
            const lad = WORD_LADDERS[ui.ladderIdx] || WORD_LADDERS[0];
            if (ui.ladderPlaced.length < 4) {
                ui.ladderFeedback = { ok: false, text: 'ضَعي الكَلِماتِ الأَرْبَعَ كُلَّها عَلى دَرَجاتِ السُّلَّمِ أَوَّلاً!' };
                playTone('nudge'); render(); return;
            }
            const res = validateLadderOrder(lad.id, ui.ladderPlaced);
            if (res.ok) {
                progress.laddersSolved[lad.id] = true;
                saveProgress();
                recordEscapeKey(1);
                if (Object.keys(progress.laddersSolved).length >= 3) awardOnce('ladders_3', 5);
                ui.ladderFeedback = { ok: true, text: `عَبْقَرِيَّة! أُضيفَتْ ٤ كَلِماتٍ جَديدَةٍ إِلى كَنْزِكِ في «${lad.title}»!` };
                playTone('celebrate');
                speakArabic(ui.ladderFeedback.text);
            } else {
                ui.ladderFeedback = { ok: false, text: `الدَّرَجَةُ رَقْمُ ${toAr(res.firstWrongIdx + 1)} تَحْتاجُ تَبْديلاً! اِلْمَسيها لِتُغَيِّريها.` };
                playTone('nudge');
                speakArabic(ui.ladderFeedback.text);
            }
            render(); return;
        }
        if (action === 'ladder-next') {
            prepareLadder((ui.ladderIdx + 1) % WORD_LADDERS.length);
            if (ui.escapeActive && !ui.escapeKeys[2]) { enterMode('lens'); return; }
            playTone('tap'); render(); return;
        }

        // Gadget 3: Spider
        if (action === 'spider-jump') {
            ui.spiderIdx = Number(val) || 0; ui.spiderSlotIdx = 0; ui.spiderFeedback = null;
            playTone('tap'); render(); return;
        }
        if (action === 'spider-pick') {
            const sp = WORD_SPIDERS[ui.spiderIdx] || WORD_SPIDERS[0];
            if (validateWebSlot(sp.id, ui.spiderSlotIdx, val).ok) {
                ui.spiderSolvedSlots[sp.id + '_' + ui.spiderSlotIdx] = true;
                playTone('success');
                if (ui.spiderSlotIdx < sp.slots.length - 1) {
                    ui.spiderSlotIdx += 1;
                    ui.spiderFeedback = { ok: true, text: 'مُمْتازَة! خَيْطٌ مُضيءٌ جَديدٌ — أَكْمِلي الشَّبَكَة!' };
                } else {
                    progress.spidersSolved[sp.id] = true;
                    saveProgress();
                    recordEscapeKey(1);
                    if (Object.keys(progress.spidersSolved).length >= 3) awardOnce('spiders_3', 5);
                    ui.spiderFeedback = { ok: true, text: `رائِعَة! أَتْمَمْتِ شَبَكَةَ «${sp.center}» بِالْكامِل!` };
                    playTone('celebrate');
                    speakArabic(ui.spiderFeedback.text);
                }
            } else {
                ui.spiderFeedback = { ok: false, text: 'حاوِلي مَرَّةً أُخْرى يا مُحَقِّقَة!' };
                playTone('nudge');
            }
            render(); return;
        }
        if (action === 'spider-next') {
            ui.spiderIdx = (ui.spiderIdx + 1) % WORD_SPIDERS.length;
            ui.spiderSlotIdx = 0; ui.spiderFeedback = null;
            playTone('tap'); render(); return;
        }

        // Gadget 4: Lens
        if (action === 'lens-jump') {
            ui.lensIdx = Number(val) || 0; ui.lensClueLit = false; ui.lensFeedback = null;
            playTone('tap'); render(); return;
        }
        if (action === 'lens-toggle') { ui.lensClueLit = true; playTone('tap'); render(); return; }
        if (action === 'lens-pick') {
            const items = allContextItems();
            const item = items[ui.lensIdx] || items[0];
            if (val === item.meaning) {
                progress.contextSolved[item.id] = true;
                saveProgress();
                recordEscapeKey(2);
                if (Object.keys(progress.contextSolved).length >= 5) awardOnce('context_5', 5);
                ui.lensFeedback = { ok: true, text: `بَطَلَة! «${item.word}» تَعْني «${item.meaning}» — حُفِظَتْ في كَنْزِكِ!` };
                playTone('celebrate');
                speakArabic(ui.lensFeedback.text);
            } else {
                ui.lensClueLit = true;
                ui.lensFeedback = { ok: false, text: 'أَضاءَتِ العَدَسَةُ دَليلَ الجُمْلَةِ بِاللَّوْنِ الذَّهَبِيِّ! اِقْرَئيهِ وَحاوِلي ثانِيَةً.' };
                playTone('nudge');
                speakArabic(ui.lensFeedback.text);
            }
            render(); return;
        }
        if (action === 'lens-next') {
            const items = allContextItems();
            ui.lensIdx = (ui.lensIdx + 1) % items.length;
            ui.lensClueLit = false; ui.lensFeedback = null;
            if (ui.escapeActive && ui.escapeKeys.every(Boolean)) { enterMode('hq'); return; }
            playTone('tap'); render(); return;
        }
    }

    function handleSubmit(e) {
        if (!e.target || e.target.id !== 'wd-custom-form') return;
        e.preventDefault();
        const word = containerEl.querySelector('#wd-cw-word')?.value || '';
        const meaning = containerEl.querySelector('#wd-cw-meaning')?.value || '';
        const sentence = containerEl.querySelector('#wd-cw-sentence')?.value || '';
        const opposite = containerEl.querySelector('#wd-cw-opposite')?.value || '';
        const built = buildCustomWordCase({ word, meaning, sentence, opposite });
        if (!built) return;
        progress.customWords.unshift(built);
        if (progress.customWords.length > 30) progress.customWords = progress.customWords.slice(0, 30);
        saveProgress();
        ui.lensIdx = 0;
        ui.parentMsg = `✅ تمت إضافة «${built.word}» بنجاح! أصبحت جاهزة في عدسة التخمين وكنز الكلمات.`;
        playTone('success');
        render();
    }

    // ── 6. LIFECYCLE ────────────────────────────────────────────────────────

    function init(container, initialMode) {
        cleanup();
        containerEl = container;
        loadProgress();
        ui.mode = ['hq', 'codes', 'ladder', 'spider', 'lens', 'vault'].includes(initialMode) ? initialMode : 'hq';
        ui.showParentModal = false;
        ui.parentMsg = '';
        prepareLadder(0);
        if (!containerEl) return;
        containerEl.addEventListener('click', handleClick);
        containerEl.addEventListener('submit', handleSubmit);
        render();
    }

    function cleanup() {
        if (containerEl) {
            containerEl.removeEventListener('click', handleClick);
            containerEl.removeEventListener('submit', handleSubmit);
        }
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            try { window.speechSynthesis.cancel(); } catch (e) {}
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
        GADGETS,
        CODE_CASES,
        WORD_LADDERS,
        WORD_SPIDERS,
        CONTEXT_STORIES,
        validateGadgetPick,
        validateLadderOrder,
        validateWebSlot,
        buildCustomWordCase,
        getDetectiveRank,
        cleanProgress
    };

    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    if (globalScope) globalScope.WordDetective = api;
})(typeof window !== 'undefined' ? window : globalThis);
