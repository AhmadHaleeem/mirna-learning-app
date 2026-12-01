/**
 * Science Oasis: How Animals Care for Their Young (مادة العلوم)
 * Educational Interactive Web App for Grade 3 Primary - Specially designed for Mirna (9 yrs)
 * Fully Diacritized Arabic Speech (تشكيل كامل لغوي دقيق 100%) + Optimized Voice Settings
 */

const AnimalCareGame = (() => {
    // 1. Precise Scientific Lesson Data with Full Tashkeel (تشكيل تام للنطق الفصيح)
    const ANIMALS = [
        {
            id: 'sparrow',
            name: 'العصفور',
            emoji: '🐦',
            category: 'both',
            categoryLabel: 'تعاون الوالدين 🤝',
            durationDays: 30,
            durationLabel: 'شهر واحد (30 يوماً)',
            milestoneIndex: 2, // 1 month
            fact: 'الأم ترقد ١٨ يوماً على البيض، والأب يجلب الطعام، وتستمر الرعاية شهراً كاملاً حتى يطير الصغار.',
            speech: 'اَلْعُصْفُورُ: اَلْأُمُّ تَرْقُدُ ثَمَانِيَةَ عَشَرَ يَوْمًا عَلَى الْبَيْضِ، وَالْأَبُ يَجْلِبُ الطَّعَامَ، وَالرِّعَايَةُ تَسْتَمِرُّ شَهْرًا كَامِلًا حَتَّى يَطِيرَ الصِّغَارُ. رِعَايَةُ كِلَا الْوَالِدَيْنِ.',
            lessonRule: 'رعاية كلا الوالدين'
        },
        {
            id: 'turtle',
            name: 'السلحفاة البحرية',
            emoji: '🐢',
            category: 'self',
            categoryLabel: 'الأبطال المستقلون ⚡',
            durationDays: 0,
            durationLabel: 'اللحظة الأولى (فوراً)',
            milestoneIndex: 0, // instant
            fact: 'تدفن الأم البيض في رمال الشاطئ الدافئة وتعود للبحر، يزحف الصغار فور الفقس نحو البحر بأنفسهم.',
            speech: 'اَلسُّلَحْفَاةُ الْبَحْرِيَّةُ: تَدْفِنُ الْأُمُّ الْبَيْضَ فِي الرَّمْلِ وَتَعُودُ لِلْبَحْرِ، يَزْحَفُ الصِّغَارُ فَوْرَ الْفَقْسِ نَحْوَ الْبَحْرِ بِأَنْفُسِهِمْ. يَعْتَمِدُ عَلَى نَفْسِهِ.',
            lessonRule: 'يعتمد على نفسه'
        },
        {
            id: 'kangaroo',
            name: 'الكنغر',
            emoji: '🦘',
            category: 'mom',
            categoryLabel: 'حضن الأم 🌸',
            durationDays: 210,
            durationLabel: '٧ أشهر في الجراب',
            milestoneIndex: 4, // 7 months
            fact: 'يعيش الصغير في جراب أمه الدافئ ٧ أشهر كاملة يأكل وينام في أمان تام، ثم يستقل وينطلق.',
            speech: 'اَلْكَنْغَرُ: يَعِيشُ الصَّغِيرُ فِي جِرَابِ أُمِّهِ سَبْعَةَ أَشْهُرٍ كَامِلَةً يَأْكُلُ وَيَنَامُ، ثُمَّ يَسْتَقِلُّ وَيَنْطَلِقُ. رِعَايَةُ الْأُمِّ.',
            lessonRule: 'رعاية الأم'
        },
        {
            id: 'ostrich',
            name: 'النعام',
            emoji: '🪶',
            category: 'both',
            categoryLabel: 'تعاون الوالدين 🤝',
            durationDays: 730,
            durationLabel: 'عامان كاملان',
            milestoneIndex: 5, // 2 years
            fact: 'يرقد الأب على البيض شهرين، ويتناوب الوالدان على حماية الصغير وإطعامه لعامين كاملين.',
            speech: 'اَلنَّعَامُ: يَرْقُدُ الْأَبُ عَلَى الْبَيْضِ شَهْرَيْنِ، وَيَتَنَاوَبُ الْوَالِدَانِ عَلَى حِمَايَةِ الصَّغِيرِ وَرِعَايَتِهِ لِعَامَيْنِ كَامِلَيْنِ. رِعَايَةُ كِلَا الْوَالِدَيْنِ.',
            lessonRule: 'رعاية كلا الوالدين'
        },
        {
            id: 'penguin',
            name: 'البطريق',
            emoji: '🐧',
            category: 'dad',
            categoryLabel: 'بطولة الأب 👑',
            durationDays: 60,
            durationLabel: 'شهران (حضانة الأب في الصقيع)',
            milestoneIndex: 3, // 2 months
            fact: 'يرقد الأب على البيضة صابراً في صقيع الجليد لحمايتها من التجمد لشهور، ثم يتشارك الأبوان الرعاية.',
            speech: 'اَلْبِطْرِيقُ: يَرْقُدُ الْأَبُ عَلَى الْبَيْضَةِ صَابِرًا فِي صَقِيعِ الْجَلِيدِ لِحِمَايَتِهَا مِنَ التَّجَمُّدِ، ثُمَّ يَتَشَارَكُ الْأَبَوَانِ الرِّعَايَةَ. بُطُولَةُ الْأَبِ أَوَّلًا ثُمَّ تَعَاوُنُ الْوَالِدَيْنِ.',
            lessonRule: 'الأب أولاً ثم الوالدان'
        },
        {
            id: 'frog',
            name: 'الضفدع',
            emoji: '🐸',
            category: 'self',
            categoryLabel: 'الأبطال المستقلون ⚡',
            durationDays: 0,
            durationLabel: 'اللحظة الأولى (فوراً)',
            milestoneIndex: 0, // instant
            fact: 'تضع الأنثى البيض في الماء، ويفقس البيض ليخرج الشرغوف سابحاً ومعتمداً على نفسه فوراً في صيد غذائه.',
            speech: 'اَلضَّفْدَعُ: تَضَعُ الْأُنْثَى الْبَيْضَ فِي الْمَاءِ، وَيَفْقِسُ لِيَخْرُجَ الشَّرْغُوفُ سَابِحًا وَمُعْتَمِدًا عَلَى نَفْسِهِ فَوْرًا. يَعْتَمِدُ عَلَى نَفْسِهِ.',
            lessonRule: 'يعتمد على نفسه'
        },
        {
            id: 'rabbit',
            name: 'الأرنب',
            emoji: '🐰',
            category: 'mom',
            categoryLabel: 'حضن الأم 🌸',
            durationDays: 15,
            durationLabel: '١٥ يوماً (نصف شهر)',
            milestoneIndex: 1, // 15 days
            fact: 'ترعى الأم صغارها الضعاف في الجحر الدافئ لمدة ١٥ يوماً فقط ثم ينطلقون ويعتمدون على أنفسهم.',
            speech: 'اَلْأَرْنَبُ: تَرْعَى الْأُمُّ صِغَارَهَا الضِّعَافَ خَمْسَةَ عَشَرَ يَوْمًا فَقَطْ ثُمَّ يَنْطَلِقُونَ. رِعَايَةُ الْأُمِّ.',
            lessonRule: 'رعاية الأم'
        },
        {
            id: 'tiger',
            name: 'النمر',
            emoji: '🐯',
            category: 'mom',
            categoryLabel: 'حضن الأم 🌸',
            durationDays: 730,
            durationLabel: 'عامان كاملان',
            milestoneIndex: 5, // 2 years
            fact: 'ترعى الأم شبلها الصغير عامين كاملين لتعليمه مهارات الصيد والمطاردة والبقاء في الغابة.',
            speech: 'اَلنَّمِرُ: تَرْعَى الْأُمُّ شِبْلَهَا عَامَيْنِ كَامِلَيْنِ لِتَعْلِيمِهِ مَهَارَاتِ الصَّيْدِ وَالْبَقَاءِ فِي الْغَابَةِ. رِعَايَةُ الْأُمِّ.',
            lessonRule: 'رعاية الأم'
        }
    ];

    // 4 Categories Specification
    const CATEGORIES = {
        mom: {
            id: 'mom',
            title: 'حضن الأم 🌸',
            desc: 'الأم هي الحامية والراعية الأساسية للصغار.',
            boxClass: 'sci-box-mom',
            icon: '🌸',
            correctIds: ['kangaroo', 'rabbit', 'tiger']
        },
        dad: {
            id: 'dad',
            title: 'بطولة الأب 👑',
            desc: 'الأب هو البطل الذي يضحي ويرقد لحماية البيضة في الصقيع.',
            boxClass: 'sci-box-dad',
            icon: '👑',
            correctIds: ['penguin']
        },
        both: {
            id: 'both',
            title: 'تعاون الوالدين 🤝',
            desc: 'يتشارك الأب والأم معاً الحضانة، جلب الطعام، والحماية.',
            boxClass: 'sci-box-both',
            icon: '🤝',
            correctIds: ['sparrow', 'ostrich']
        },
        self: {
            id: 'self',
            title: 'الأبطال المستقلون ⚡',
            desc: 'يعتمد الصغير على نفسه فوراً منذ اللحظة الأولى دون رعاية.',
            boxClass: 'sci-box-self',
            icon: '⚡',
            correctIds: ['turtle', 'frog']
        }
    };

    // Time Milestones for Ruler with Full Tashkeel
    const MILESTONES = [
        {
            index: 0,
            label: 'اللحظة الأولى',
            sub: 'فوراً (٠ أيام)',
            days: 0,
            title: 'محطة: اللحظة الأولى (استقلال فوري) ⚡',
            speechTitle: 'مَحَطَّةُ: اَللَّحْظَةُ الْأُولَى، اِسْتِقْلَالٌ فَوْرِيٌّ.',
            speechWhy: 'لِمَاذَا يَسْتَقِلُّ الصِّغَارُ فَوْرًا؟ اَلسُّلَحْفَاةُ الْبَحْرِيَّةُ وَالشَّرْغُوفُ يَمْتَلِكَانِ غَرِيزَةً فِطْرِيَّةً قَوِيَّةً تَدْفَعُهُمَا لِلسِّبَاحَةِ وَالْبَحْثِ عَنِ الطَّعَامِ دُونَ حَاجَةٍ لِتَعْلِيمٍ!',
            why: '<strong>لماذا يستقل الصغار فوراً؟</strong><br>السلحفاة البحرية والشرغوف يمتلكان غريزة فطرية قوية جداً تدفعهما للسباحة والبحث عن الطعام والاختباء من المفترسين منذ ثانية خروجهما من البيضة دون حاجة لتعليم!',
            animals: ['turtle', 'frog']
        },
        {
            index: 1,
            label: '١٥ يوماً',
            sub: 'نصف شهر',
            days: 15,
            title: 'محطة: ١٥ يوماً (رعاية سريعة ومكثفة) 🐰',
            speechTitle: 'مَحَطَّةُ: خَمْسَةَ عَشَرَ يَوْمًا، رِعَايَةٌ سَرِيعَةٌ وَمُكَثَّفَةٌ.',
            speechWhy: 'لِمَاذَا يَكْتَفِي الْأَرْنَبُ بِخَمْسَةَ عَشَرَ يَوْمًا؟ لِأَنَّ حَلِيبَ الْأُمِّ الْغَنِيَّ يُسَاعِدُ الصِّغَارَ عَلَى فَتْحِ عُيُونِهَا وَالرَّكْضِ سَرِيعًا هَرَبًا مِنَ الْأَخْطَارِ.',
            why: '<strong>لماذا يكتفي الأرنب بـ ١٥ يوماً؟</strong><br>لأن صغار الأرانب تولد عمياء وضعيفة، لكن حليب الأم الغني جداً يساعدها على فتح عيونها والركض والقفز لتعتمد على نفسها سريعاً هرباً من الأخطار.',
            animals: ['rabbit']
        },
        {
            index: 2,
            label: 'شهر واحد',
            sub: '٣٠ يوماً',
            days: 30,
            title: 'محطة: شهر واحد (تعاون متكامل حتى الطيران) 🐦',
            speechTitle: 'مَحَطَّةُ: شَهْرٌ وَاحِدٌ، تَعَاوُنٌ مُتَكَامِلٌ حَتَّى الطَّيَرَانِ.',
            speechWhy: 'لِمَاذَا يَسْتَغْرِقُ الْعُصْفُورُ شَهْرًا كَامِلًا؟ تَحْتَاجُ أَفْرَاخُ الْعُصْفُورِ إِلَى ثَمَانِيَةَ عَشَرَ يَوْمًا لِفَقْسِ الْبَيْضِ، ثُمَّ يَنْمُو الرِّيشُ لِتَقْوَى عَلَى الطَّيَرَانِ بِمُسَاعَدَةِ طَعَامِ الْأَبِ.',
            why: '<strong>لماذا يستغرق العصفور شهراً كاملاً؟</strong><br>تحتاج أفراخ العصفور إلى ١٨ يوماً لفقس البيض تحت دفء الأم، ثم يحتاج الريش وعضلات الأجنحة أسبوعين إضافيين لتنمو بمساعدة طعام الأب حتى تقوى على الطيران.',
            animals: ['sparrow']
        },
        {
            index: 3,
            label: 'شهران',
            sub: '٦٠ يوماً',
            days: 60,
            title: 'محطة: شهران (بطولة في صقيع الجليد) 🐧',
            speechTitle: 'مَحَطَّةُ: شَهْرَانِ، بُطُولَةٌ فِي صَقِيعِ الْجَلِيدِ.',
            speechWhy: 'لِمَاذَا يَرْقُدُ أَبُو الْبِطْرِيقِ شَهْرَيْنِ فِي الْجَلِيدِ؟ يَضَعُ الْأَبُ الْبَيْضَةَ عَلَى قَدَمَيْهِ وَيُغَطِّيهَا بِجِلْدِهِ الدَّافِئِ صَائِمًا لِشَهْرَيْنِ حَتَّى لَا تَتَجَمَّدَ الْبَيْضَةُ.',
            why: '<strong>لماذا يرقد أب البطريق شهرين في الجليد؟</strong><br>درجة حرارة القطب تصل إلى ٥٠ تحت الصفر! يضع الأب البيضة على قدميه ويغطيها بجلده الدافئ صائماً دون طعام لشهرين حتى لا تتجمد البيضة.',
            animals: ['penguin']
        },
        {
            index: 4,
            label: '٧ أشهر',
            sub: '٢١٠ أيام',
            days: 210,
            title: 'محطة: ٧ أشهر (جراب الأمان الدافئ) 🦘',
            speechTitle: 'مَحَطَّةُ: سَبْعَةُ أَشْهُرٍ، جِرَابُ الْأَمَانِ الدَّافِئُ.',
            speechWhy: 'لِمَاذَا يَعِيشُ صَغِيرُ الْكَنْغَرِ سَبْعَةَ أَشْهُرٍ فِي الْجِرَابِ؟ يُولَدُ صَغِيرُ الْكَنْغَرِ بِحَجْمِ حَبَّةِ الْفُولِ، فَيَكُونُ جِرَابُ الْأُمِّ هُوَ الْحَاضِنَةَ الَّتِي تُرْضِعُهُ وَتَحْمِيهِ حَتَّى يَقْوَى عَلَى الْقَفْزِ.',
            why: '<strong>لماذا يعيش صغير الكنغر ٧ أشهر في الجراب؟</strong><br>يولد صغير الكنغر بحجم حبة الفول وردياً بدون فراء وغير قادر على المشي! جراب الأم هو الحاضنة الطبيعية التي ترضعه وتحميه حتى ينمو فراؤه ويقوى على القفز.',
            animals: ['kangaroo']
        },
        {
            index: 5,
            label: 'عامان',
            sub: '٧٣٠ يوماً',
            days: 730,
            title: 'محطة: عامان (مدرسة المهارات والبقاء) 🐯 🪶',
            speechTitle: 'مَحَطَّةُ: عَامَانِ، مَدْرَسَةُ الْمَهَارَاتِ وَالْبَقَاءِ.',
            speechWhy: 'لِمَاذَا تَسْتَمِرُّ رِعَايَةُ النَّمِرِ وَالنَّعَامِ عَامَيْنِ كَامِلَيْنِ؟ مَهَارَاتُ الصَّيْدِ وَالْمُطَارَدَةِ عِنْدَ النَّمِرِ مُعَقَّدَةٌ وَتَتَطَلَّبُ تَدْرِيبًا طَوِيلًا مِنَ الْأُمِّ، وَكَذَلِكَ صِغَارُ النَّعَامِ تَحْتَاجُ حِمَايَةَ الْوَالِدَيْنِ مِنَ الْمُفْتَرِسَاتِ.',
            why: '<strong>لماذا تستمر رعاية النمر والنعام عامين كاملين؟</strong><br>مهارات الصيد والتخفي والمطاردة عند النمر معقدة جداً وتتطلب تدريباً عملياً طويلاً من الأم. وكذلك صغار النعام تحتاج حماية الوالدين المتناوبة من الحيوانات المفترسة في السافانا حتى تكبر وتصبح قادرة على الركض بسرعة فائقة.',
            animals: ['tiger', 'ostrich']
        }
    ];

    // ============================================================
    // Challenge 3: Interactive Smart Quiz Data (اختبار المستكشفة الذكية)
    // Fully Diacritized Questions, Hints, and Explanations (تشكيل تام 100%)
    // ============================================================
    const QUIZ_QUESTIONS = [
        {
            id: 'q1',
            type: 'riddle',
            emoji: '🐢',
            badge: 'لغز من أنا؟ 🔍',
            question: 'أَضَعُ بَيْضِي فِي رِمَالِ الشَّاطِئِ الدَّافِئَةِ وَأَعُودُ لِلْبَحْرِ فَوْرًا، وَصِغَارِي يَزْحَفُونَ نَحْوَ الْمَاءِ بِأَنْفُسِهِمْ دُونَ حَاجَةٍ لِمُسَاعَدَةٍ! مَنْ أَنَا؟',
            speechQuestion: 'أَضَعُ بَيْضِي فِي رِمَالِ الشَّاطِئِ الدَّافِئَةِ وَأَعُودُ لِلْبَحْرِ فَوْرًا، وَصِغَارِي يَزْحَفُونَ نَحْوَ الْمَاءِ بِأَنْفُسِهِمْ دُونَ حَاجَةٍ لِمُسَاعَدَةٍ! مَنْ أَنَا؟',
            hint: 'تَذَكَّرِي كَائِنَاتِ الشَّوَاطِئِ الَّتِي تَدْفِنُ بَيْضَهَا فِي الرِّمَالِ ثُمَّ تَنْطَلِقُ لِلْأَمْوَاجِ! 🌊',
            speechHint: 'تَذَكَّرِي كَائِنَاتِ الشَّوَاطِئِ الَّتِي تَدْفِنُ بَيْضَهَا فِي الرِّمَالِ ثُمَّ تَنْطَلِقُ لِلْأَمْوَاجِ!',
            options: [
                { text: 'السلحفاة البحرية 🐢', isCorrect: true },
                { text: 'الكنغر 🦘', isCorrect: false },
                { text: 'البطريق 🐧', isCorrect: false },
                { text: 'النمر 🐯', isCorrect: false }
            ],
            explanation: 'أَحْسَنْتِ يَا مِيرْنَا! اَلسُّلَحْفَاةُ الْبَحْرِيَّةُ بَطَلٌ مُسْتَقِلٌّ يَعْتَمِدُ عَلَى نَفْسِهِ فَوْرًا دُونَ رِعَايَةٍ مِنَ الْوَالِدَيْنِ.',
            speechExplanation: 'أَحْسَنْتِ يَا مِيرْنَا! اَلسُّلَحْفَاةُ الْبَحْرِيَّةُ بَطَلٌ مُسْتَقِلٌّ يَعْتَمِدُ عَلَى نَفْسِهِ فَوْرًا دُونَ رِعَايَةٍ مِنَ الْوَالِدَيْنِ.'
        },
        {
            id: 'q2',
            type: 'hero',
            emoji: '🐧',
            badge: 'بطولة وتضحية 👑',
            question: 'فِي صَقِيعِ الْقُطْبِ الْمُتَجَمِّدِ، مَنْ هُوَ الْأَبُ الصَّابِرُ الَّذِي يَحْمِلُ الْبَيْضَةَ عَلَى قَدَمَيْهِ شَهْرَيْنِ كَامِلَيْنِ صَائِمًا حَتَّى لَا تَتَجَمَّدَ؟',
            speechQuestion: 'فِي صَقِيعِ الْقُطْبِ الْمُتَجَمِّدِ، مَنْ هُوَ الْأَبُ الصَّابِرُ الَّذِي يَحْمِلُ الْبَيْضَةَ عَلَى قَدَمَيْهِ شَهْرَيْنِ كَامِلَيْنِ صَائِمًا حَتَّى لَا تَتَجَمَّدَ؟',
            hint: 'طَائِرٌ لَا يَطِيرُ يَعِيشُ بَيْنَ الثُّلُوجِ وَيَبْدُو كَأَنَّهُ يَرْتَدِي بَدْلَةً أَنِيقَةً بَيْضَاءَ وَسَوْدَاءَ! ❄️',
            speechHint: 'طَائِرٌ لَا يَطِيرُ يَعِيشُ بَيْنَ الثُّلُوجِ وَيَبْدُو كَأَنَّهُ يَرْتَدِي بَدْلَةً أَنِيقَةً!',
            options: [
                { text: 'أبو العصفور 🐦', isCorrect: false },
                { text: 'أبو البطريق 🐧', isCorrect: true },
                { text: 'أبو النعام 🪶', isCorrect: false },
                { text: 'أبو الضفدع 🐸', isCorrect: false }
            ],
            explanation: 'رَائِعٌ جِدًّا! أَبُو الْبِطْرِيقِ يَتَحَمَّلُ دَرَجَةَ حَرَارَةٍ تَصِلُ لِخَمْسِينَ تَحْتَ الصِّفْرِ لِحِمَايَةِ بَيْضَتِهِ حَتَّى تَفْقِسَ.',
            speechExplanation: 'رَائِعٌ جِدًّا! أَبُو الْبِطْرِيقِ يَتَحَمَّلُ دَرَجَةَ حَرَارَةٍ تَصِلُ لِخَمْسِينَ تَحْتَ الصِّفْرِ لِحِمَايَةِ بَيْضَتِهِ حَتَّى تَفْقِسَ.'
        },
        {
            id: 'q3',
            type: 'why',
            emoji: '🦘',
            badge: 'سؤال الذكاء والتعليل 🧠',
            question: 'لِمَاذَا يَعِيشُ صَغِيرُ الْكَنْغَرِ ٧ أَشْهُرٍ كَامِلَةً دَاخِلَ جِرَابِ أُمِّهِ قَبْلَ أَنْ يَنْطَلِقَ؟',
            speechQuestion: 'لِمَاذَا يَعِيشُ صَغِيرُ الْكَنْغَرِ سَبْعَةَ أَشْهُرٍ كَامِلَةً دَاخِلَ جِرَابِ أُمِّهِ قَبْلَ أَنْ يَنْطَلِقَ؟',
            hint: 'فَكِّرِي فِي حَجْمِ الصَّغِيرِ عِنْدَ وِلَادَتِهِ، كَيْفَ يَكُونُ حَجْمُهُ وَقُوَّتُهُ؟ 🌱',
            speechHint: 'فَكِّرِي فِي حَجْمِ الصَّغِيرِ عِنْدَ وِلَادَتِهِ، كَيْفَ يَكُونُ حَجْمُهُ وَقُوَّتُهُ؟',
            options: [
                { text: 'لأنه يولد صغيراً جداً كحبة الفول ويحتاج دفء الحاضنة وحليب أمه 🌸', isCorrect: true },
                { text: 'لأنه يفضل النوم والكسل ولا يحب القفز 😴', isCorrect: false },
                { text: 'لأن الجو في أستراليا حار في الصيف فقط ☀️', isCorrect: false }
            ],
            explanation: 'إِجَابَةٌ ذَكِيَّةٌ! جِرَابُ أُمِّ الْكَنْغَرِ هُوَ الْحَاضِنَةُ الطَّبِيعِيَّةُ الَّتِي تُرْضِعُ الصَّغِيرَ وَتَحْمِيهِ حَتَّى يَقْوَى عَلَى الْقَفْزِ.',
            speechExplanation: 'إِجَابَةٌ ذَكِيَّةٌ! جِرَابُ أُمِّ الْكَنْغَرِ هُوَ الْحَاضِنَةُ الطَّبِيعِيَّةُ الَّتِي تُرْضِعُ الصَّغِيرَ وَتَحْمِيهِ حَتَّى يَقْوَى عَلَى الْقَفْزِ.'
        },
        {
            id: 'q4',
            type: 'speed',
            emoji: '🐰',
            badge: 'أبطال السرعة ⚡',
            question: 'أَيُّ هَذِهِ الْحَيَوَانَاتِ يَكْتَفِي بِفَتْرَةِ رِعَايَةٍ سَرِيعَةٍ جِدًّا مُدَّتُهَا ١٥ يَوْمًا (نِصْفُ شَهْرٍ) فَقَطْ؟',
            speechQuestion: 'أَيُّ هَذِهِ الْحَيَوَانَاتِ يَكْتَفِي بِفَتْرَةِ رِعَايَةٍ سَرِيعَةٍ جِدًّا مُدَّتُهَا خَمْسَةَ عَشَرَ يَوْمًا فَقَطْ؟',
            hint: 'حَيَوَانٌ لَطِيفٌ لَهُ أُذُنَانِ طَوِيلَتَانِ وَيَقْفِزُ بِرَشَاقَةٍ وَيَسْكُنُ فِي جُحُورٍ دَافِئَةٍ! 🥕',
            speechHint: 'حَيَوَانٌ لَطِيفٌ لَهُ أُذُنَانِ طَوِيلَتَانِ وَيَقْفِزُ بِرَشَاقَةٍ!',
            options: [
                { text: 'النمر 🐯', isCorrect: false },
                { text: 'الأرنب 🐰', isCorrect: true },
                { text: 'النعام 🪶', isCorrect: false },
                { text: 'البطريق 🐧', isCorrect: false }
            ],
            explanation: 'مُمْتَازٌ يَا مِيرْنَا! صِغَارُ الْأَرْنَبِ تَنْمُو سَرِيعًا بِمُسَاعَدَةِ حَلِيبِ أُمِّهَا الْغَنِيِّ ثُمَّ تَنْطَلِقُ لِتَعْتَمِدَ عَلَى نَفْسِهَا.',
            speechExplanation: 'مُمْتَازٌ يَا مِيرْنَا! صِغَارُ الْأَرْنَبِ تَنْمُو سَرِيعًا بِمُسَاعَدَةِ حَلِيبِ أُمِّهَا الْغَنِيِّ ثُمَّ تَنْطَلِقُ لِتَعْتَمِدَ عَلَى نَفْسِهَا.'
        },
        {
            id: 'q5',
            type: 'teamwork',
            emoji: '🐦',
            badge: 'تعاون الوالدين 🤝',
            question: 'فِي عَائِلَةِ الْعُصْفُورِ، كَيْفَ يَتَعَاوَنُ الْأَبَوَانِ مَعًا فِي رِعَايَةِ الصِّغَارِ؟',
            speechQuestion: 'فِي عَائِلَةِ الْعُصْفُورِ، كَيْفَ يَتَعَاوَنُ الْأَبَوَانِ مَعًا فِي رِعَايَةِ الصِّغَارِ؟',
            hint: 'اَلْأُمُّ تُدَفِّئُ الْبَيْضَ فِي الْعُشِّ، فَمَاذَا يَفْعَلُ الْأَبُ لِمُسَاعَدَتِهَا؟ 🪺',
            speechHint: 'اَلْأُمُّ تُدَفِّئُ الْبَيْضَ فِي الْعُشِّ، فَمَاذَا يَفْعَلُ الْأَبُ لِمُسَاعَدَتِهَا؟',
            options: [
                { text: 'الأم ترقد ١٨ يوماً على البيض، والأب يجلب الطعام 🤝', isCorrect: true },
                { text: 'الأب يطير بعيداً ويترك الأم بمفردها ❌', isCorrect: false },
                { text: 'الفراخ الصغيرة تطير فور الفقس وتبحث عن طعام ❌', isCorrect: false }
            ],
            explanation: 'عَظِيمٌ جِدًّا! هَذَا مِثَالٌ رَائِعٌ لِتَعَاوُنِ الْوَالِدَيْنِ، فَالرِّعَايَةُ تَسْتَمِرُّ شَهْرًا حَتَّى تَقْوَى أَجْنِحَةُ الصِّغَارِ عَلَى الطَّيَرَانِ.',
            speechExplanation: 'عَظِيمٌ جِدًّا! هَذَا مِثَالٌ رَائِعٌ لِتَعَاوُنِ الْوَالِدَيْنِ، فَالرِّعَايَةُ تَسْتَمِرُّ شَهْرًا حَتَّى تَقْوَى أَجْنِحَةُ الصِّغَارِ عَلَى الطَّيَرَانِ.'
        },
        {
            id: 'q6',
            type: 'school',
            emoji: '🐯',
            badge: 'مدرسة المهارات 🏕️',
            question: 'تَسْتَمِرُّ رِعَايَةُ أُمِّ النَّمِرِ لِشِبْلِهَا عَامَيْنِ كَامِلَيْنِ (٧٣٠ يَوْمًا)؛ مَا السَّبَبُ فِي هَذِهِ الْمُدَّةِ الطَّوِيلَةِ؟',
            speechQuestion: 'تَسْتَمِرُّ رِعَايَةُ أُمِّ النَّمِرِ لِشِبْلِهَا عَامَيْنِ كَامِلَيْنِ؛ مَا السَّبَبُ فِي هَذِهِ الْمُدَّةِ الطَّوِيلَةِ؟',
            hint: 'الصَّيْدُ وَالْمُطَارَدَةُ فِي الْغَابَةِ لَيْسَتْ لُعْبَةً سَهْلَةً، بَلْ تَحْتَاجُ تَدْرِيبًا شَاقًّا! 🐾',
            speechHint: 'الصَّيْدُ وَالْمُطَارَدَةُ فِي الْغَابَةِ تَحْتَاجُ تَدْرِيبًا شَاقًّا!',
            options: [
                { text: 'لتعليمه مهارات الصيد، المطاردة، والتخفي للبقاء في الغابة 🐯', isCorrect: true },
                { text: 'لأن الشبل يخاف من السير في الليل 🌙', isCorrect: false },
                { text: 'لأنه ينتظر نمو أسنانه فقط 🦷', isCorrect: false }
            ],
            explanation: 'إِبْدَاعٌ عِلْمِيٌّ! مَهَارَاتُ الصَّيْدِ وَالْمُطَارَدَةِ عِنْدَ النُّمُورِ مُعَقَّدَةٌ وَتَتَطَلَّبُ تَدْرِيبًا مَيْدَانِيًّا طَوِيلًا مِنَ الْأُمِّ.',
            speechExplanation: 'إِبْدَاعٌ عِلْمِيٌّ! مَهَارَاتُ الصَّيْدِ وَالْمُطَارَدَةِ عِنْدَ النُّمُورِ مُعَقَّدَةٌ وَتَتَطَلَّبُ تَدْرِيبًا مَيْدَانِيًّا طَوِيلًا مِنَ الْأُمِّ.'
        },
        {
            id: 'q7',
            type: 'true_false',
            emoji: '🐸',
            badge: 'تحدي صح أم خطأ؟ ✔️❌',
            question: 'هَلْ تَحْتَاجُ صِغَارُ الضَّفْدَعِ (الشَّرَاغِيفُ) أُمَّهَا لِتُعَلِّمَهَا السِّبَاحَةَ وَصَيْدَ الْغِذَاءِ فِي الْمَاءِ؟',
            speechQuestion: 'هَلْ تَحْتَاجُ صِغَارُ الضَّفْدَعِ أُمَّهَا لِتُعَلِّمَهَا السِّبَاحَةَ وَصَيْدَ الْغِذَاءِ فِي الْمَاءِ؟',
            hint: 'تَذَكَّرِي هَلْ يَنْتَمِي الضَّفْدَعُ إِلَى قَائِمَةِ (الْأَبْطَالِ الْمُسْتَقِلِّينَ) أَمْ رِعَايَةِ الْأُمِّ؟ ⚡',
            speechHint: 'تَذَكَّرِي هَلْ يَنْتَمِي الضَّفْدَعُ إِلَى قَائِمَةِ الْأَبْطَالِ الْمُسْتَقِلِّينَ؟',
            options: [
                { text: 'خَطَأ ❌ (يسبح الشرغوف فوراً بغريزته ويعتمد على نفسه كبطل مستقل)', isCorrect: true },
                { text: 'صَح ✔️ (تحتاج الأم شهراً لتدريبه على السباحة في المستنقع)', isCorrect: false }
            ],
            explanation: 'عَبْقَرِيَّةٌ يَا مِيرْنَا! صِغَارُ الضَّفْدَعِ تَمْتَلِكُ غَرِيزَةً فِطْرِيَّةً مَذْهَلَةً تُمَكِّنُهَا مِنَ السِّبَاحَةِ وَالْبَقَاءِ بِمُفْرَدِهَا.',
            speechExplanation: 'عَبْقَرِيَّةٌ يَا مِيرْنَا! صِغَارُ الضَّفْدَعِ تَمْتَلِكُ غَرِيزَةً فِطْرِيَّةً مَذْهَلَةً تُمَكِّنُهَا مِنَ السِّبَاحَةِ وَالْبَقَاءِ بِمُفْرَدِهَا.'
        }
    ];

    // State
    let state = {
        studentName: 'ميرنا',
        currentTab: 'classify', // classify, ruler, quiz, encyclopedia, certificate
        placements: {}, // { animalId: categoryKey }
        selectedAnimalId: null,
        activeMilestoneIndex: 0,
        soundEnabled: true,
        confettiActive: false,
        totalScore: 0
    };

    let quizState = {
        currentIndex: 0,
        score: 0,
        streak: 0,
        selectedOption: null,
        isAnswered: false,
        hintShown: false
    };

    // Internal Audio Synthesizer (Zero External Dependencies)
    let audioCtx = null;
    function getAudioContext() {
        if (!audioCtx) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (AudioContextClass) audioCtx = new AudioContextClass();
        }
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        return audioCtx;
    }

    function playTone(freq, type, duration, gainLevel = 0.25, delay = 0) {
        if (!state.soundEnabled) return;
        try {
            const ctx = getAudioContext();
            if (!ctx) return;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const start = ctx.currentTime + delay;
            osc.type = type;
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(gainLevel, start);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + duration);
        } catch(e) {}
    }

    function playCorrectChime() {
        playTone(523.25, 'triangle', 0.2, 0.22, 0);       // C5
        playTone(659.25, 'triangle', 0.25, 0.25, 0.08);   // E5
        playTone(783.99, 'triangle', 0.3, 0.28, 0.16);    // G5
        playTone(1046.50, 'triangle', 0.45, 0.35, 0.24);  // C6
    }

    function playGentleHint() {
        playTone(392.00, 'sine', 0.2, 0.18, 0); // G4
        playTone(329.63, 'sine', 0.3, 0.16, 0.12); // E4
    }

    function playCelebrationFanfare() {
        const notes = [
            { f: 523.25, d: 0.12, t: 0 },
            { f: 659.25, d: 0.12, t: 0.12 },
            { f: 783.99, d: 0.12, t: 0.24 },
            { f: 1046.50, d: 0.35, t: 0.36 },
            { f: 880.00, d: 0.15, t: 0.72 },
            { f: 1046.50, d: 0.60, t: 0.88 }
        ];
        notes.forEach(n => playTone(n.f, 'triangle', n.d, 0.3, n.t));
    }

    // ============================================================
    // High-Quality Arabic Text-To-Speech Engine (Google / Natural)
    // Rate = 0.85, Pitch = 1.1 for 9-year-old child friendliness
    // ============================================================
    let bestArabicVoice = null;

    function findBestArabicVoice() {
        if (!('speechSynthesis' in window)) return null;
        const voices = window.speechSynthesis.getVoices();
        if (!voices || voices.length === 0) return null;

        // 1. Gather all Arabic voices
        const arVoices = voices.filter(v => {
            const lang = (v.lang || '').toLowerCase();
            return lang.startsWith('ar') || lang.includes('ar-') || lang.includes('ar_');
        });

        if (arVoices.length === 0) {
            // Check by name
            const byName = voices.find(v => (v.name || '').toLowerCase().includes('arabic'));
            if (byName) return byName;
            return null;
        }

        // 2. Rank voices by naturalness & clarity
        // Priority 1: Google Arabic / Natural online voices
        const googleOrNatural = arVoices.find(v => {
            const n = (v.name || '').toLowerCase();
            return n.includes('google') || n.includes('natural') || n.includes('online');
        });
        if (googleOrNatural) return googleOrNatural;

        // Priority 2: Renowned Apple/Microsoft Arabic voices (Laila, Maged, Tarik, Salma, Shakir)
        const premiumNamed = arVoices.find(v => {
            const n = (v.name || '').toLowerCase();
            return n.includes('laila') || n.includes('maged') || n.includes('tarik') || 
                   n.includes('salma') || n.includes('shakir') || n.includes('mariam') || n.includes('naayf');
        });
        if (premiumNamed) return premiumNamed;

        // Priority 3: Saudi Arabia / Standard Arabic
        const saudi = arVoices.find(v => v.lang.toLowerCase().includes('sa'));
        if (saudi) return saudi;

        return arVoices[0];
    }

    // Initialize voice listener
    if ('speechSynthesis' in window) {
        if (typeof window.speechSynthesis.addEventListener === 'function') {
            window.speechSynthesis.addEventListener('voiceschanged', () => {
                bestArabicVoice = findBestArabicVoice();
            });
        }
        bestArabicVoice = findBestArabicVoice();
    }

    // ============================================================
    // OpenAI Voice Studio & Multi-Tier Audio Engine (OpenAI.fm)
    // Tier 1: Local High-Fidelity Pre-rendered MP3 (audio/science/*.mp3)
    // Tier 2: Real-time OpenAI Voice API (gpt-4o-mini-tts / marin with prompt instructions)
    // Tier 3: Browser SpeechSynthesis (100% Arabic Diacritics Fallback)
    // ============================================================

    const AUDIO_INSTRUCTIONS = {
        welcome: {
            text: 'أَهْلًا بِالْمُسْتَكْشِفَةِ مِيرْنَا فِي وَاحَةِ الطَّبِيعَةِ! دَرْسُ الْيَوْمِ فِي مَادَّةِ الْعُلُومِ: كَيْفَ تَعْتَنِي الْحَيَوَانَاتُ بِصِغَارِهَا. صَنِّفِي أَبْطَالَ الرِّعَايَةِ، وَاكْتَشِفِي مِسْطَرَةَ الزَّمَنِ الذَّكِيَّةَ!',
            instructions: 'Delivery: Warm, lively, inspiring, and engaging for a 9-year-old girl named Mirna exploring nature.\nTone: Enthusiastic, friendly, clear Arabic pronunciation with proper diacritics.'
        },
        animal_sparrow: {
            text: 'اَلْعُصْفُورُ: اَلْأُمُّ تَرْقُدُ ثَمَانِيَةَ عَشَرَ يَوْمًا عَلَى الْبَيْضِ، وَالْأَبُ يَجْلِبُ الطَّعَامَ، وَالرِّعَايَةُ تَسْتَمِرُّ شَهْرًا كَامِلًا حَتَّى يَطِيرَ الصِّغَارُ. رِعَايَةُ كِلَا الْوَالِدَيْنِ.',
            instructions: 'Delivery: Gentle, educational, storyteller cadence highlighting teamwork between mother and father sparrow.'
        },
        animal_turtle: {
            text: 'اَلسُّلَحْفَاةُ الْبَحْرِيَّةُ: تَدْفِنُ الْأُمُّ الْبَيْضَ فِي الرَّمْلِ وَتَعُودُ لِلْبَحْرِ، يَزْحَفُ الصِّغَارُ فَوْرَ الْفَقْسِ نَحْوَ الْبَحْرِ بِأَنْفُسِهِمْ. يَعْتَمِدُ عَلَى نَفْسِهِ.',
            instructions: 'Delivery: Adventurous, brisk, celebrating the brave little sea turtles crawling to the ocean waves.'
        },
        animal_kangaroo: {
            text: 'اَلْكَنْغَرُ: يَعِيشُ الصَّغِيرُ فِي جِرَابِ أُمِّهِ سَبْعَةَ أَشْهُرٍ كَامِلَةً يَأْكُلُ وَيَنَامُ، ثُمَّ يَسْتَقِلُّ وَيَنْطَلِقُ. رِعَايَةُ الْأُمِّ.',
            instructions: 'Delivery: Sweet, nurturing, tender, evoking the cozy warmth of the mother kangaroo pouch.'
        },
        animal_ostrich: {
            text: 'اَلنَّعَامُ: يَرْقُدُ الْأَبُ عَلَى الْبَيْضِ شَهْرَيْنِ، وَيَتَنَاوَبُ الْوَالِدَانِ عَلَى حِمَايَةِ الصَّغِيرِ وَرِعَايَتِهِ لِعَامَيْنِ كَامِلَيْنِ. رِعَايَةُ كِلَا الْوَالِدَيْنِ.',
            instructions: 'Delivery: Grand, inspiring, emphasizing the two-year dedication of ostrich parents in the savannah.'
        },
        animal_penguin: {
            text: 'اَلْبِطْرِيقُ: يَرْقُدُ الْأَبُ عَلَى الْبَيْضَةِ صَابِرًا فِي صَقِيعِ الْجَلِيدِ لِحِمَايَتِهَا مِنَ التَّجَمُّدِ، ثُمَّ يَتَشَارَكُ الْأَبَوَانِ الرِّعَايَةَ. بُطُولَةُ الْأَبِ أَوَّلًا ثُمَّ تَعَاوُنُ الْوَالِدَيْنِ.',
            instructions: 'Delivery: Heroic, emotional, honoring the brave father penguin standing in freezing ice for two months.'
        },
        animal_frog: {
            text: 'اَلضَّفْدَعُ: تَضَعُ الْأُنْثَى الْبَيْضَ فِي الْمَاءِ، وَيَفْقِسُ لِيَخْرُجَ الشَّرْغُوفُ سَابِحًا وَمُعْتَمِدًا عَلَى نَفْسِهِ فَوْرًا. يَعْتَمِدُ عَلَى نَفْسِهِ.',
            instructions: 'Delivery: Playful, fast-paced, spirited depiction of the tadpole swimming independently.'
        },
        animal_rabbit: {
            text: 'اَلْأَرْنَبُ: تَرْعَى الْأُمُّ صِغَارَهَا الضِّعَافَ خَمْسَةَ عَشَرَ يَوْمًا فَقَطْ ثُمَّ يَنْطَلِقُونَ. رِعَايَةُ الْأُمِّ.',
            instructions: 'Delivery: Quick, lively, hopping rhythm describing the short 15-day intensive rabbit care.'
        },
        animal_tiger: {
            text: 'اَلنَّمِرُ: تَرْعَى الْأُمُّ شِبْلَهَا عَامَيْنِ كَامِلَيْنِ لِتَعْلِيمِهِ مَهَارَاتِ الصَّيْدِ وَالْبَقَاءِ فِي الْغَابَةِ. رِعَايَةُ الْأُمِّ.',
            instructions: 'Delivery: Majestic, strong, adventurous school-of-survival tone.'
        },
        milestone_0: {
            text: 'مَحَطَّةُ: اَللَّحْظَةُ الْأُولَى، اِسْتِقْلَالٌ فَوْرِيٌّ. لِمَاذَا يَسْتَقِلُّ الصِّغَارُ فَوْرًا؟ اَلسُّلَحْفَاةُ الْبَحْرِيَّةُ وَالشَّرْغُوفُ يَمْتَلِكَانِ غَرِيزَةً فِطْرِيَّةً قَوِيَّةً تَدْفَعُهُمَا لِلسِّبَاحَةِ وَالْبَحْثِ عَنِ الطَّعَامِ دُونَ حَاجَةٍ لِتَعْلِيمٍ!',
            instructions: 'Delivery: Curious, scientific discovery tone explaining immediate independence.'
        },
        milestone_1: {
            text: 'مَحَطَّةُ: خَمْسَةَ عَشَرَ يَوْمًا، رِعَايَةٌ سَرِيعَةٌ وَمُكَثَّفَةٌ. لِمَاذَا يَكْتَفِي الْأَرْنَبُ بِخَمْسَةَ عَشَرَ يَوْمًا؟ لِأَنَّ حَلِيبَ الْأُمِّ الْغَنِيَّ يُسَاعِدُ الصِّغَارَ عَلَى فَتْحِ عُيُونِهَا وَالرَّكْضِ سَرِيعًا هَرَبًا مِنَ الْأَخْطَارِ.',
            instructions: 'Delivery: Enthusiastic, explanatory, clear for children.'
        },
        milestone_2: {
            text: 'مَحَطَّةُ: شَهْرٌ وَاحِدٌ، تَعَاوُنٌ مُتَكَامِلٌ حَتَّى الطَّيَرَانِ. لِمَاذَا يَسْتَغْرِقُ الْعُصْفُورُ شَهْرًا كَامِلًا؟ تَحْتَاجُ أَفْرَاخُ الْعُصْفُورِ إِلَى ثَمَانِيَةَ عَشَرَ يَوْمًا لِفَقْسِ الْبَيْضِ، ثُمَّ يَنْمُو الرِّيشُ لِتَقْوَى عَلَى الطَّيَرَانِ بِمُسَاعَدَةِ طَعَامِ الْأَبِ.',
            instructions: 'Delivery: Friendly, educational, narrative style.'
        },
        milestone_3: {
            text: 'مَحَطَّةُ: شَهْرَانِ، بُطُولَةٌ فِي صَقِيعِ الْجَلِيدِ. لِمَاذَا يَرْقُدُ أَبُو الْبِطْرِيقِ شَهْرَيْنِ فِي الْجَلِيدِ؟ يَضَعُ الْأَبُ الْبَيْضَةَ عَلَى قَدَمَيْهِ وَيُغَطِّيهَا بِجِلْدِهِ الدَّافِئِ صَائِمًا لِشَهْرَيْنِ حَتَّى لَا تَتَجَمَّدَ الْبَيْضَةُ.',
            instructions: 'Delivery: Dramatic, awe-inspiring, chilly winter atmosphere.'
        },
        milestone_4: {
            text: 'مَحَطَّةُ: سَبْعَةُ أَشْهُرٍ، جِرَابُ الْأَمَانِ الدَّافِئُ. لِمَاذَا يَعِيشُ صَغِيرُ الْكَنْغَرِ سَبْعَةَ أَشْهُرٍ فِي الْجِرَابِ؟ يُولَدُ صَغِيرُ الْكَنْغَرِ بِحَجْمِ حَبَّةِ الْفُولِ، فَيَكُونُ جِرَابُ الْأُمِّ هُوَ الْحَاضِنَةَ الَّتِي تُرْضِعُهُ وَتَحْمِيهِ حَتَّى يَقْوَى عَلَى الْقَفْزِ.',
            instructions: 'Delivery: Warm, cuddly, amazed by nature’s wonders.'
        },
        milestone_5: {
            text: 'مَحَطَّةُ: عَامَانِ، مَدْرَسَةُ الْمَهَارَاتِ وَالْبَقَاءِ. لِمَاذَا تَسْتَمِرُّ رِعَايَةُ النَّمِرِ وَالنَّعَامِ عَامَيْنِ كَامِلَيْنِ؟ مَهَارَاتُ الصَّيْدِ وَالْمُطَارَدَةِ عِنْدَ النَّمِرِ مُعَقَّدَةٌ وَتَتَطَلَّبُ تَدْرِيبًا طَوِيلًا مِنَ الْأُمِّ، وَكَذَلِكَ صِغَارُ النَّعَامِ تَحْتَاجُ حِمَايَةَ الْوَالِدَيْنِ مِنَ الْمُفْتَرِسَاتِ.',
            instructions: 'Delivery: Powerful, exciting wildlife safari tone.'
        },
        quiz_q1: {
            text: 'أَضَعُ بَيْضِي فِي رِمَالِ الشَّاطِئِ الدَّافِئَةِ وَأَعُودُ لِلْبَحْرِ فَوْرًا، وَصِغَارِي يَزْحَفُونَ نَحْوَ الْمَاءِ بِأَنْفُسِهِمْ دُونَ حَاجَةٍ لِمُسَاعَدَةٍ! مَنْ أَنَا؟',
            instructions: 'Delivery: Mysterious riddle master, playful pause before "من أنا؟".'
        },
        quiz_q2: {
            text: 'فِي صَقِيعِ الْقُطْبِ الْمُتَجَمِّدِ، مَنْ هُوَ الْأَبُ الصَّابِرُ الَّذِي يَحْمِلُ الْبَيْضَةَ عَلَى قَدَمَيْهِ شَهْرَيْنِ كَامِلَيْنِ صَائِمًا حَتَّى لَا تَتَجَمَّدَ؟',
            instructions: 'Delivery: Thought-provoking quizmaster with theatrical excitement.'
        },
        quiz_q3: {
            text: 'لِمَاذَا يَعِيشُ صَغِيرُ الْكَنْغَرِ سَبْعَةَ أَشْهُرٍ كَامِلَةً دَاخِلَ جِرَابِ أُمِّهِ قَبْلَ أَنْ يَنْطَلِقَ؟',
            instructions: 'Delivery: Curious and engaging inquiry, inviting smart deduction.'
        },
        quiz_q4: {
            text: 'أَيُّ هَذِهِ الْحَيَوَانَاتِ يَكْتَفِي بِفَتْرَةِ رِعَايَةٍ سَرِيعَةٍ جِدًّا مُدَّتُهَا خَمْسَةَ عَشَرَ يَوْمًا فَقَطْ؟',
            instructions: 'Delivery: Speedy and lively quiz tone.'
        },
        quiz_q5: {
            text: 'فِي عَائِلَةِ الْعُصْفُورِ، كَيْفَ يَتَعَاوَنُ الْأَبَوَانِ مَعًا فِي رِعَايَةِ الصِّغَارِ؟',
            instructions: 'Delivery: Warm, friendly pedagogical question.'
        },
        quiz_q6: {
            text: 'تَسْتَمِرُّ رِعَايَةُ أُمِّ النَّمِرِ لِشِبْلِهَا عَامَيْنِ كَامِلَيْنِ؛ مَا السَّبَبُ فِي هَذِهِ الْمُدَّةِ الطَّوِيلَةِ؟',
            instructions: 'Delivery: Thrilling wildlife riddle.'
        },
        quiz_q7: {
            text: 'هَلْ تَحْتَاجُ صِغَارُ الضَّفْدَعِ (الشَّرَاغِيفُ) أُمَّهَا لِتُعَلِّمَهَا السِّبَاحَةَ وَصَيْدَ الْغِذَاءِ فِي الْمَاءِ؟',
            instructions: 'Delivery: Exaggerated and theatrical, with dramatic pauses, sudden outbursts, and gleeful cackling.\n\nVoice: High-energy, eccentric, and slightly unhinged, with a manic enthusiasm that rises and falls unpredictably.\n\nTone: Excited, chaotic, and grandiose, as if reveling in the brilliance of a mad experiment.\n\nPronunciation: Sharp and expressive, with elongated vowels, sudden inflections, and an emphasis on big words to sound more diabolical.'
        }
    };

    const DEFAULT_OPENAI_KEY = '';

    function safeReadStorage(key, fallback) {
        try {
            const v = localStorage.getItem(key);
            return v !== null ? v : fallback;
        } catch (e) {
            return fallback;
        }
    }

    let openAISettings = {
        apiKey: safeReadStorage('mirna_openai_api_key', DEFAULT_OPENAI_KEY),
        model: safeReadStorage('mirna_openai_model', 'gpt-4o-mini-tts'),
        voice: safeReadStorage('mirna_openai_voice', 'marin'),
        enabled: safeReadStorage('mirna_openai_enabled', 'true') !== 'false'
    };

    const audioBlobCache = new Map();
    let activeAudioObj = null;
    let audioSessionToken = 0;
    let confettiRafId = null;

    function stopAllAudio() {
        audioSessionToken++;
        if (activeAudioObj) {
            try {
                activeAudioObj.pause();
                activeAudioObj.currentTime = 0;
            } catch (e) {}
            activeAudioObj = null;
        }
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        setAudioStatusUI(null);
    }

    function setAudioStatusUI(status) {
        const badge = document.getElementById('sci-voice-live-badge');
        if (!badge) return;
        if (!status) {
            badge.style.display = 'none';
            return;
        }
        badge.style.display = 'inline-flex';
        if (status === 'loading') {
            badge.innerHTML = '⏳ <span>جاري توليد صوت OpenAI...</span>';
            badge.className = 'sci-voice-live-badge loading';
        } else if (status === 'playing-ai') {
            badge.innerHTML = `🎙️ <span>صوت OpenAI حي (${openAISettings.voice})</span>`;
            badge.className = 'sci-voice-live-badge ai';
        } else if (status === 'playing-local') {
            badge.innerHTML = '💎 <span>صوت ستوديو مسجل</span>';
            badge.className = 'sci-voice-live-badge studio';
        } else if (status === 'playing-tts') {
            badge.innerHTML = '🔊 <span>صوت المتصفح المشكول</span>';
            badge.className = 'sci-voice-live-badge tts';
        }
    }

    async function getOrCreateOpenAIAudio(text, audioId) {
        const cacheKey = `${audioId || text}_${openAISettings.voice}_${openAISettings.model}`;
        if (audioBlobCache.has(cacheKey)) {
            return audioBlobCache.get(cacheKey);
        }

        const itemConfig = audioId && AUDIO_INSTRUCTIONS[audioId] ? AUDIO_INSTRUCTIONS[audioId] : null;
        const instructions = itemConfig ? itemConfig.instructions : 'Delivery: Clear, warm, enthusiastic Arabic pronunciation for a 9-year-old child.';

        const payload = {
            model: openAISettings.model,
            voice: openAISettings.voice,
            input: text
        };
        if (openAISettings.model === 'gpt-4o-mini-tts' && instructions) {
            payload.instructions = instructions;
        }

        const response = await fetch('https://api.openai.com/v1/audio/speech', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${openAISettings.apiKey.trim()}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errText = await response.text();
            throw new Error(`OpenAI API error ${response.status}: ${errText}`);
        }

        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        audioBlobCache.set(cacheKey, blobUrl);
        return blobUrl;
    }

    function playBrowserTTS(text) {
        if (!('speechSynthesis' in window)) return;
        setAudioStatusUI('playing-tts');
        const myToken = audioSessionToken;
        setTimeout(() => {
            if (myToken !== audioSessionToken) return;
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'ar-SA';
            utterance.rate = 0.85;
            utterance.pitch = 1.1;
            const v = bestArabicVoice || findBestArabicVoice();
            if (v) utterance.voice = v;
            utterance.onend = () => setAudioStatusUI(null);
            utterance.onerror = () => setAudioStatusUI(null);
            window.speechSynthesis.speak(utterance);
        }, 50);
    }

    async function speakText(text, audioId = null) {
        if (!state.soundEnabled) return;
        stopAllAudio();
        await speakTextAfterLocalFail(text, audioId);
    }

    async function speakTextAfterLocalFail(text, audioId) {
        const myToken = audioSessionToken;
        // Try OpenAI live voice if enabled and key exists
        if (openAISettings.enabled && openAISettings.apiKey && openAISettings.apiKey.trim()) {
            try {
                setAudioStatusUI('loading');
                const blobUrl = await getOrCreateOpenAIAudio(text, audioId);
                if (myToken !== audioSessionToken) return;
                if (blobUrl) {
                    const aud = new Audio(blobUrl);
                    activeAudioObj = aud;
                    setAudioStatusUI('playing-ai');
                    aud.onended = () => setAudioStatusUI(null);
                    aud.onerror = () => {
                        if (myToken !== audioSessionToken) return;
                        playBrowserTTS(text);
                    };
                    await aud.play();
                    return;
                }
            } catch (err) {
                if (myToken !== audioSessionToken) return;
                console.warn('OpenAI voice generation error:', err);
                showToast('⚠️ تعذر تشغيل صوت OpenAI، تم التحويل للنطق المشكول', 'hint');
            }
        }

        // Fallback to Browser SpeechSynthesis (100% Arabic Tashkeel)
        if (myToken !== audioSessionToken) return;
        playBrowserTTS(text);
    }

    // OpenAI Modal Methods
    function openOpenAISettings() {
        const modal = document.getElementById('sci-openai-modal');
        if (!modal) return;
        const keyInput = document.getElementById('sci-openai-key-input');
        const voiceSelect = document.getElementById('sci-openai-voice-select');
        const modelSelect = document.getElementById('sci-openai-model-select');
        const enableToggle = document.getElementById('sci-openai-enable-toggle');

        if (keyInput) keyInput.value = openAISettings.apiKey;
        if (voiceSelect) voiceSelect.value = openAISettings.voice;
        if (modelSelect) modelSelect.value = openAISettings.model;
        if (enableToggle) enableToggle.checked = openAISettings.enabled;

        modal.classList.add('open');
    }

    function closeOpenAISettings() {
        const modal = document.getElementById('sci-openai-modal');
        if (modal) modal.classList.remove('open');
    }

    function saveOpenAISettings() {
        const keyInput = document.getElementById('sci-openai-key-input');
        const voiceSelect = document.getElementById('sci-openai-voice-select');
        const modelSelect = document.getElementById('sci-openai-model-select');
        const enableToggle = document.getElementById('sci-openai-enable-toggle');

        openAISettings.apiKey = keyInput ? keyInput.value.trim() : '';
        openAISettings.voice = voiceSelect ? voiceSelect.value : 'marin';
        openAISettings.model = modelSelect ? modelSelect.value : 'gpt-4o-mini-tts';
        openAISettings.enabled = enableToggle ? enableToggle.checked : false;

        localStorage.setItem('mirna_openai_api_key', openAISettings.apiKey);
        localStorage.setItem('mirna_openai_voice', openAISettings.voice);
        localStorage.setItem('mirna_openai_model', openAISettings.model);
        localStorage.setItem('mirna_openai_enabled', openAISettings.enabled ? 'true' : 'false');

        updateStudioStatusUI();
        showToast('✅ تم حفظ إعدادات استوديو الأصوات بنجاح!', 'correct');
        closeOpenAISettings();
    }

    function clearOpenAIKey() {
        openAISettings.apiKey = '';
        openAISettings.enabled = false;
        localStorage.removeItem('mirna_openai_api_key');
        localStorage.setItem('mirna_openai_enabled', 'false');

        const keyInput = document.getElementById('sci-openai-key-input');
        const enableToggle = document.getElementById('sci-openai-enable-toggle');
        if (keyInput) keyInput.value = '';
        if (enableToggle) enableToggle.checked = false;

        updateStudioStatusUI();
        showToast('🗑️ تم مسح مفتاح OpenAI وتعطيل التوليد الحي');
    }

    async function testOpenAIVoice() {
        const keyInput = document.getElementById('sci-openai-key-input');
        const voiceSelect = document.getElementById('sci-openai-voice-select');
        const modelSelect = document.getElementById('sci-openai-model-select');
        const testBtn = document.getElementById('sci-btn-test-voice');

        const testKey = keyInput ? keyInput.value.trim() : openAISettings.apiKey;
        const testVoice = voiceSelect ? voiceSelect.value : openAISettings.voice;
        const testModel = modelSelect ? modelSelect.value : openAISettings.model;

        if (!testKey) {
            showToast('⚠️ يرجى إدخال مفتاح OpenAI API Key أولاً لتجربة الصوت الحقيقي');
            return;
        }

        const originalText = testBtn ? testBtn.innerHTML : '';
        if (testBtn) {
            testBtn.disabled = true;
            testBtn.innerHTML = '⏳ جاري التوليد...';
        }

        try {
            const testItem = AUDIO_INSTRUCTIONS['quiz_q7'];
            const payload = {
                model: testModel,
                voice: testVoice,
                input: testItem.text
            };
            if (testModel === 'gpt-4o-mini-tts') {
                payload.instructions = testItem.instructions;
            }

            const response = await fetch('https://api.openai.com/v1/audio/speech', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${testKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errTxt = await response.text();
                throw new Error(`خطأ ${response.status}: ${errTxt}`);
            }

            const blob = await response.blob();
            const blobUrl = URL.createObjectURL(blob);
            stopAllAudio();
            const aud = new Audio(blobUrl);
            activeAudioObj = aud;
            setAudioStatusUI('playing-ai');
            aud.onended = () => setAudioStatusUI(null);
            await aud.play();
            showToast('🎉 تم توليد وتشغيل الصوت المسرحي بنجاح!');
        } catch (err) {
            console.error('Test voice error:', err);
            showToast(`❌ تعذر تشغيل الصوت: ${err.message}`, 'wrong');
        } finally {
            if (testBtn) {
                testBtn.disabled = false;
                testBtn.innerHTML = originalText;
            }
        }
    }

    function updateStudioStatusUI() {
        const pill = document.getElementById('sci-voice-status-pill');
        const btn = document.getElementById('sci-voice-studio-btn');
        if (!pill || !btn) return;

        if (openAISettings.enabled && openAISettings.apiKey) {
            pill.textContent = `AI مفعّل (${openAISettings.voice})`;
            btn.classList.add('active-ai');
        } else {
            pill.textContent = 'استوديو الذكاء';
            btn.classList.remove('active-ai');
        }
    }

    // Toast Notification
    function showToast(msg, type = 'hint') {
        const toast = document.getElementById('sci-toast');
        if (!toast) return;
        toast.textContent = msg;
        toast.className = `sci-toast show toast-${type}`;
        setTimeout(() => {
            toast.className = 'sci-toast';
        }, 2800);
    }

    // Confetti Engine
    let confettiTimer = null;
    function launchConfetti() {
        const canvas = document.getElementById('sci-confetti-canvas');
        if (!canvas) return;
        canvas.style.display = 'block';
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        const ctx = canvas.getContext('2d');
        const pieces = [];
        const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6', '#f43f5e'];

        for (let i = 0; i < 110; i++) {
            pieces.push({
                x: Math.random() * canvas.width,
                y: Math.random() * -canvas.height,
                size: Math.random() * 9 + 5,
                color: colors[Math.floor(Math.random() * colors.length)],
                speedY: Math.random() * 4 + 2,
                speedX: (Math.random() - 0.5) * 3,
                rotation: Math.random() * 360,
                rotSpeed: (Math.random() - 0.5) * 8
            });
        }

        let frameCount = 0;
        function render() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            pieces.forEach(p => {
                p.y += p.speedY;
                p.x += p.speedX;
                p.rotation += p.rotSpeed;
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
                ctx.restore();
            });

            frameCount++;
            if (frameCount < 190) {
                confettiRafId = requestAnimationFrame(render);
            } else {
                confettiRafId = null;
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                canvas.style.display = 'none';
            }
        }
        if (confettiRafId) {
            cancelAnimationFrame(confettiRafId);
            confettiRafId = null;
        }
        render();
    }

    // Core Logic: Categorization with fully diacritized speech
    function handleAssignAnimal(animalId, targetCategoryKey) {
        const animal = ANIMALS.find(a => a.id === animalId);
        if (!animal) return;

        if (animal.category === targetCategoryKey) {
            // Correct placement!
            state.placements[animalId] = targetCategoryKey;
            state.selectedAnimalId = null;
            playCorrectChime();

            const cat = CATEGORIES[targetCategoryKey];
            showToast(`أحسنتِ يا ${state.studentName}! ${animal.name} مكانه الصحيح في "${cat.title}" 🌟`, 'success');
            
            // Fully diacritized praise + animal details
            const praiseText = `أَحْسَنْتِ يَا مِيرْنَا! إِجَابَةٌ عِلْمِيَّةٌ صَحِيحَةٌ. ${animal.speech}`;
            speakText(praiseText);

            renderClassifyView();
            checkAllClassified();
        } else {
            // Incorrect placement with encouraging diacritized hint
            playGentleHint();
            const targetCat = CATEGORIES[targetCategoryKey];
            
            let hintDisplay = `فكري يا ${state.studentName}: ${animal.name} ليس في ${targetCat.title}. `;
            let hintSpeech = `فَكِّرِي يَا مِيرْنَا: `;

            if (animal.category === 'self') {
                hintDisplay += 'صغار هذا الحيوان يعتمدون على أنفسهم منذ اللحظة الأولى!';
                hintSpeech += `صِغَارُ هَذَا الْحَيَوَانِ يَعْتَمِدُونَ عَلَى أَنْفُسِهِمْ مُنْذُ اللَّحْظَةِ الْأُولَى!`;
            } else if (animal.category === 'dad') {
                hintDisplay += 'الأب هو البطل الذي يضحي ويرقد لحماية البيضة في الصقيع!';
                hintSpeech += `اَلْأَبُ هُوَ الْبَطَلُ الَّذِي يَصْبِرُ وَيَرْقُدُ لِحِمَايَةِ الْبَيْضَةِ فِي الصَّقِيعِ!`;
            } else if (animal.category === 'both') {
                hintDisplay += 'يتعاون الأب والأم معاً في جلب الطعام والحضانة!';
                hintSpeech += `يَتَعَاوَنُ الْأَبُ وَالْأُمُّ مَعًا فِي الْحِضَانَةِ وَجَلْبِ الطَّعَامِ!`;
            } else {
                hintDisplay += 'الأم هي التي ترعى صغارها وتحميهم في حضنها!';
                hintSpeech += `اَلْأُمُّ هِيَ الَّتِي تَرْعَى صِغَارَهَا وَتَحْمِيهِمْ فِي حِضْنِهَا الدَّافِئِ!`;
            }
            
            showToast(hintDisplay, 'hint');
            speakText(hintSpeech);
        }
    }

    function removePlacedAnimal(animalId) {
        delete state.placements[animalId];
        renderClassifyView();
    }

    function checkAllClassified() {
        const placedCount = Object.keys(state.placements).length;
        if (placedCount === ANIMALS.length) {
            setTimeout(() => {
                playCelebrationFanfare();
                launchConfetti();
                showToast(`🎉 مذهل يا ${state.studentName}! صَنّفتِ جميع الحيوانات بنجاح تام! شهادة المستكشفة في انتظارك!`, 'success');
                speakText(`مُبَارَكٌ يَا مِيرْنَا! لَقَدْ أَتْمَمْتِ تَصْنِيفَ جَمِيعِ الْحَيَوَانَاتِ بِبَرَاعَةٍ وَامْتِيَازٍ! اسْتَلِمِي شَهَادَتَكِ الْفَخْرِيَّةَ الْآنَ.`);
                switchTab('certificate');
            }, 1000);
        }
    }

    // Drag and Drop handlers
    function setupDragAndDrop() {
        const cards = document.querySelectorAll('.sci-animal-card');
        cards.forEach(card => {
            card.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', card.dataset.id);
                card.classList.add('dragging');
            });
            card.addEventListener('dragend', () => {
                card.classList.remove('dragging');
            });
        });

        const boxes = document.querySelectorAll('.sci-category-box');
        boxes.forEach(box => {
            box.addEventListener('dragover', (e) => {
                e.preventDefault();
                box.classList.add('drag-over');
            });
            box.addEventListener('dragleave', () => {
                box.classList.remove('drag-over');
            });
            box.addEventListener('drop', (e) => {
                e.preventDefault();
                box.classList.remove('drag-over');
                const animalId = e.dataTransfer.getData('text/plain');
                const targetKey = box.dataset.category;
                if (animalId && targetKey) {
                    handleAssignAnimal(animalId, targetKey);
                }
            });
        });
    }

    // Render Views
    function renderClassifyView() {
        const container = document.getElementById('sci-classify-panel');
        if (!container) return;

        const unplacedAnimals = ANIMALS.filter(a => !state.placements[a.id]);
        const placedCount = Object.keys(state.placements).length;

        container.innerHTML = `
            <div class="sci-section-heading">
                <div class="sci-heading-info">
                    <h2><span>🧩</span> التحدي الأول: لعبة تصنيف أبطال الرعاية</h2>
                    <p>انقلي كل حيوان إلى الصندوق المناسب (بالسحب أو بالنقر على الأزرار) واكتشفي طريقة رعايته لصغاره!</p>
                </div>
                <div class="sci-progress-badge">
                    تم تصنيف: ${placedCount} من ${ANIMALS.length} 🐾
                </div>
            </div>

            <!-- 4 Categories Grid -->
            <div class="sci-categories-grid">
                ${Object.values(CATEGORIES).map(cat => {
                    const placedInCat = ANIMALS.filter(a => state.placements[a.id] === cat.id);
                    return `
                        <div class="sci-category-box ${cat.boxClass}" data-category="${cat.id}">
                            <div class="sci-cat-header">
                                <span class="sci-cat-icon">${cat.icon}</span>
                                <h3 class="sci-cat-title">${cat.title}</h3>
                            </div>
                            <p class="sci-cat-desc">${cat.desc}</p>
                            <div class="sci-cat-items">
                                ${placedInCat.length === 0 ? `
                                    <div class="sci-cat-placeholder">
                                        اسحبي الحيوان إلى هنا<br>أو اضغطي زر الصندوق من بطاقته ⬇️
                                    </div>
                                ` : placedInCat.map(a => `
                                    <div class="sci-placed-card">
                                        <div class="sci-placed-info">
                                            <span class="sci-placed-emoji">${a.emoji}</span>
                                            <div class="sci-placed-text">
                                                <span class="sci-placed-name">${a.name}</span>
                                                <span class="sci-placed-detail">${a.durationLabel}</span>
                                            </div>
                                        </div>
                                        <button class="sci-undo-btn" onclick="AnimalCareGame.undoPlacement('${a.id}')" title="إعادة للبطاقات">✕</button>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>

            <!-- Animals Deck -->
            <div class="sci-cards-deck-wrapper">
                <div class="sci-deck-header">
                    <h3 class="sci-deck-title">
                        <span>🐾</span> بطاقات الحيوانات بانتظار الاستكشاف (${unplacedAnimals.length} متبقية):
                    </h3>
                    <span class="sci-deck-hint">💡 يمكنكِ النقر على أيقونة 🔊 لسماع نطق وشرح الحيوان المشكول</span>
                </div>

                ${unplacedAnimals.length === 0 ? `
                    <div style="text-align: center; padding: 28px; background: #ecfdf5; border-radius: 18px; border: 2px solid #86efac;">
                        <span style="font-size: 2.5rem;">🎉</span>
                        <h4 style="margin: 8px 0; color: #065f46; font-size: 1.3rem;">أحسنتِ يا ${state.studentName}! أتممتِ تصنيف جميع البطاقات!</h4>
                        <p style="color: #047857; margin-bottom: 14px;">انتقلي إلى التحدي الثاني (مسطرة الزمن) أو استلمي شهادتكِ الفخرية الآن 🌟</p>
                        <button class="sci-tab-btn active" style="margin: 0 auto;" onclick="AnimalCareGame.switchTab('ruler')">
                            الانتقال لمسطرة الزمن الذكية ←
                        </button>
                    </div>
                ` : `
                    <div class="sci-cards-grid">
                        ${unplacedAnimals.map(a => `
                            <div class="sci-animal-card ${state.selectedAnimalId === a.id ? 'selected-for-move' : ''}" 
                                 draggable="true" 
                                 data-id="${a.id}">
                                <div class="sci-animal-top">
                                    <span class="sci-animal-avatar">${a.emoji}</span>
                                    <button type="button" class="sci-speak-btn" onclick="AnimalCareGame.speakAnimal('${a.id}')" title="استمع للشرح المشكول">
                                        🔊
                                    </button>
                                </div>
                                <h4 class="sci-animal-name">${a.name}</h4>
                                <p class="sci-animal-fact">${a.fact}</p>
                                <span class="sci-animal-period">⏳ ${a.durationLabel}</span>

                                <!-- Quick Assign Buttons for touch/clicks -->
                                <div class="sci-card-assign-row">
                                    <button type="button" class="sci-assign-btn sci-assign-mom" onclick="AnimalCareGame.assign('${a.id}', 'mom')" title="حضن الأم">🌸 أم</button>
                                    <button type="button" class="sci-assign-btn sci-assign-dad" onclick="AnimalCareGame.assign('${a.id}', 'dad')" title="بطولة الأب">👑 أب</button>
                                    <button type="button" class="sci-assign-btn sci-assign-both" onclick="AnimalCareGame.assign('${a.id}', 'both')" title="تعاون الوالدين">🤝 كلاهما</button>
                                    <button type="button" class="sci-assign-btn sci-assign-self" onclick="AnimalCareGame.assign('${a.id}', 'self')" title="الأبطال المستقلون">⚡ نفسه</button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                `}
            </div>
        `;

        setupDragAndDrop();
    }

    // Render Ruler View
    function renderRulerView() {
        const container = document.getElementById('sci-ruler-panel');
        if (!container) return;

        const currentMs = MILESTONES[state.activeMilestoneIndex] || MILESTONES[0];
        const msAnimals = ANIMALS.filter(a => currentMs.animals.includes(a.id));

        container.innerHTML = `
            <div class="sci-section-heading">
                <div class="sci-heading-info">
                    <h2><span>⏳</span> التحدي الثاني: مسطرة الزمن الذكية</h2>
                    <p>حركي مؤشر الزمن من (اللحظة الأولى) إلى (عامين) واكتشفي متى تنتهي رعاية صغار كل حيوان ولماذا!</p>
                </div>
                <div class="sci-progress-badge">
                    المحطة الحالية: ${currentMs.label}
                </div>
            </div>

            <div class="sci-ruler-container">
                <div class="sci-ruler-intro">
                    <h3>مسطرة فترات الرعاية في الطبيعة 🌿</h3>
                    <p>اضغطي على أي نقطة زمنية في الأسفل أو حركي شريط التمرير لرؤية الحيوانات المقابلة:</p>
                </div>

                <!-- Slider -->
                <div class="sci-slider-wrapper">
                    <input type="range" class="sci-timeline-slider" id="sci-time-slider" 
                           min="0" max="5" step="1" value="${state.activeMilestoneIndex}"
                           oninput="AnimalCareGame.onSliderChange(this.value)">

                    <!-- Milestone Dots -->
                    <div class="sci-ruler-milestones">
                        ${MILESTONES.map((ms, idx) => `
                            <div class="sci-milestone-point ${state.activeMilestoneIndex === idx ? 'active' : ''}" 
                                 onclick="AnimalCareGame.selectMilestone(${idx})">
                                <div class="ms-dot"></div>
                                <span class="ms-label">${ms.label}</span>
                                <span class="ms-sub">${ms.sub}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- Active Milestone Card -->
                <div class="sci-milestone-display-card">
                    <div class="sci-ms-card-header">
                        <div class="sci-ms-title-group">
                            <span class="sci-ms-badge">${currentMs.label}</span>
                            <h4 class="sci-ms-subtitle">${currentMs.title}</h4>
                        </div>
                        <button type="button" class="sci-btn-listen-welcome" onclick="AnimalCareGame.speakMilestone(${currentMs.index})">
                            <span>🔊</span> استمعي لشرح المحطة المشكول
                        </button>
                    </div>

                    <div class="sci-ms-animals-grid">
                        ${msAnimals.map(a => `
                            <div class="sci-ms-animal-item">
                                <span class="sci-ms-animal-emoji">${a.emoji}</span>
                                <div class="sci-ms-animal-content">
                                    <div class="sci-ms-animal-name">
                                        <span>${a.name}</span>
                                        <span class="sci-ms-animal-rule" style="background:#e0f2fe; color:#0369a1;">${a.categoryLabel}</span>
                                    </div>
                                    <p class="sci-ms-animal-text">${a.fact}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>

                    <div class="sci-ms-why-box">
                        ${currentMs.why}
                    </div>
                </div>
            </div>
        `;
    }

    // Render Encyclopedia View
    function renderEncyclopediaView() {
        const container = document.getElementById('sci-encyclopedia-panel');
        if (!container) return;

        container.innerHTML = `
            <div class="sci-section-heading">
                <div class="sci-heading-info">
                    <h2><span>📖</span> موسوعة المستكشفة: كيف تعتني الحيوانات بصغارها</h2>
                    <p>الملخص العلمي الشامل لكتاب العلوم للصف الثالث الابتدائي بنقرة زر ناطقة لكل كائن:</p>
                </div>
                <div class="sci-progress-badge">
                    ٨ كائنات مدروسة 🐾
                </div>
            </div>

            <div class="sci-encyclopedia-grid">
                ${ANIMALS.map(a => `
                    <div class="sci-enc-card">
                        <div class="sci-enc-top">
                            <span class="sci-enc-emoji">${a.emoji}</span>
                            <div class="sci-enc-tag-row">
                                <span class="sci-enc-tag" style="background:#f1f5f9; color:#334155;">${a.categoryLabel}</span>
                            </div>
                        </div>
                        <h3 class="sci-enc-name">${a.name}</h3>
                        <p class="sci-enc-desc">${a.fact}</p>
                        <div style="font-weight:800; font-size:0.85rem; color:#047857; margin-bottom:4px;">
                            ⏳ فترة الرعاية: ${a.durationLabel}
                        </div>
                        <button type="button" class="sci-enc-speak-btn" onclick="AnimalCareGame.speakAnimal('${a.id}')">
                            <span>🔊</span> استمع للشرح المشكول
                        </button>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // ============================================================
    // Render Smart Quiz View (اختبار المستكشفة الذكية)
    // ============================================================
    function renderQuizView() {
        const container = document.getElementById('sci-quiz-panel');
        if (!container) return;

        // If finished all questions
        if (quizState.currentIndex >= QUIZ_QUESTIONS.length) {
            const pct = Math.round((quizState.score / QUIZ_QUESTIONS.length) * 100);
            let ratingStars = '⭐⭐⭐';
            let titleHonor = 'عَبْقَرِيَّةُ وَاحَةِ الْعُلُومِ 🌟';
            let message = `مَا شَاءَ اللَّهُ يَا مِيرْنَا! لَقَدْ حَقَّقْتِ نَتِيجَةً مُبْهِرَةً (${quizState.score} مِنْ ${QUIZ_QUESTIONS.length})! أَنْتِ حَقًّا مُسْتَكْشِفَةٌ بَارِعَةٌ تَعْرِفُ كُلَّ أَسْرَارِ رِعَايَةِ صِغَارِ الطَّبِيعَةِ!`;

            if (pct < 70) {
                ratingStars = '⭐⭐';
                titleHonor = 'مُسْتَكْشِفَةٌ نَابِهَةٌ وَمُجْتَهِدَةٌ 🌿';
                message = `أَحْسَنْتِ يَا مِيرْنَا! حَصَلْتِ عَلَى (${quizState.score} مِنْ ${QUIZ_QUESTIONS.length}). رَاجِعِي مِسْطَرَةَ الزَّمَنِ أَوِ الْمَوْسُوعَةَ لِتُحَقِّقِي الْعَلَامَةَ الْكَامِلَةَ فِي الْمَرَّةِ الْقَادِمَةِ!`;
            }

            container.innerHTML = `
                <div class="sci-quiz-container">
                    <div class="sci-quiz-results-card">
                        <div class="sci-quiz-trophy">🏆</div>
                        <div style="font-size: 1.8rem; margin-bottom: 8px;">${ratingStars}</div>
                        <h2 class="sci-quiz-results-title">${titleHonor}</h2>
                        <div class="sci-quiz-score-circle">
                            <span class="sci-quiz-score-num">${quizState.score}/${QUIZ_QUESTIONS.length}</span>
                            <span class="sci-quiz-score-label">${pct}% إتقان علمي</span>
                        </div>
                        <p class="sci-quiz-results-desc">${message}</p>
                        <div class="sci-quiz-results-actions">
                            <button type="button" class="sci-quiz-btn-action sci-quiz-btn-primary" onclick="AnimalCareGame.switchTab('certificate')">
                                <span>🏆</span> استلمي شهادتكِ الفخرية
                            </button>
                            <button type="button" class="sci-quiz-btn-action sci-quiz-btn-secondary" onclick="AnimalCareGame.restartQuiz()">
                                <span>🔄</span> إعادة خوض الاختبار
                            </button>
                            <button type="button" class="sci-quiz-btn-action sci-quiz-btn-secondary" onclick="AnimalCareGame.switchTab('encyclopedia')">
                                <span>📖</span> تصفح الموسوعة
                            </button>
                        </div>
                    </div>
                </div>
            `;
            return;
        }

        const q = QUIZ_QUESTIONS[quizState.currentIndex];
        const progressPct = ((quizState.currentIndex) / QUIZ_QUESTIONS.length) * 100;

        container.innerHTML = `
            <div class="sci-quiz-container">
                <div class="sci-section-heading">
                    <div class="sci-heading-info">
                        <h2><span>🎯</span> التحدي الثالث: اختبار المستكشفة الذكية</h2>
                        <p>اختبري معلوماتكِ العلمية الشيقة حول أبطال الرعاية وفتراتها ومسطرة الزمن!</p>
                    </div>
                    <div class="sci-progress-badge">
                        السؤال ${quizState.currentIndex + 1} من ${QUIZ_QUESTIONS.length} 🐾
                    </div>
                </div>

                <!-- Stats Bar -->
                <div class="sci-quiz-stats-bar">
                    <div class="sci-quiz-stat-item">
                        <span>⭐ النقاط:</span>
                        <span class="sci-quiz-stat-badge">${quizState.score} إجابات صحيحة</span>
                    </div>
                    <div class="sci-quiz-stat-item">
                        <span>🔥 السلسلة الذكية:</span>
                        <span class="sci-quiz-streak-badge">${quizState.streak} متتالية</span>
                    </div>
                    <div class="sci-quiz-stat-item">
                        <span>المستكشفة:</span>
                        <span style="color:#065f46; font-weight:900;">${state.studentName} 🌸</span>
                    </div>
                </div>

                <!-- Progress Track -->
                <div class="sci-quiz-progress-track">
                    <div class="sci-quiz-progress-fill" style="width: ${progressPct}%;"></div>
                </div>

                <!-- Question Card -->
                <div class="sci-quiz-card">
                    <div class="sci-quiz-card-header">
                        <span class="sci-quiz-type-badge">${q.emoji} ${q.badge}</span>
                        <div class="sci-quiz-actions-top">
                            <button type="button" class="sci-quiz-btn-audio" onclick="AnimalCareGame.speakQuizQuestion()">
                                <span>🔊</span> اسمعي السؤال
                            </button>
                            ${!quizState.hintShown && !quizState.isAnswered ? `
                                <button type="button" class="sci-quiz-btn-hint" onclick="AnimalCareGame.toggleQuizHint()">
                                    <span>💡</span> مصباح المساعدة
                                </button>
                            ` : ''}
                        </div>
                    </div>

                    ${quizState.hintShown ? `
                        <div class="sci-quiz-hint-box">
                            <span class="sci-quiz-hint-icon">💡</span>
                            <div class="sci-quiz-hint-text">
                                <strong>تلميح المستكشفة:</strong> ${q.hint}
                            </div>
                        </div>
                    ` : ''}

                    <div class="sci-quiz-question-box">
                        <h3 class="sci-quiz-question-title">${q.question}</h3>
                    </div>

                    <!-- Options Grid -->
                    <div class="sci-quiz-options-grid">
                        ${q.options.map((opt, idx) => {
                            let btnClass = 'sci-quiz-option-btn';
                            let iconMark = '';
                            if (quizState.isAnswered) {
                                if (opt.isCorrect) {
                                    btnClass += ' correct';
                                    iconMark = '<span>✔️</span>';
                                } else if (quizState.selectedOption === idx) {
                                    btnClass += ' incorrect';
                                    iconMark = '<span>❌</span>';
                                }
                            }
                            const disabledAttr = quizState.isAnswered ? 'disabled' : '';
                            return `
                                <button type="button" class="${btnClass}" ${disabledAttr} onclick="AnimalCareGame.answerQuiz(${idx})">
                                    <span>${opt.text}</span>
                                    ${iconMark}
                                </button>
                            `;
                        }).join('')}
                    </div>

                    <!-- Explanation Card (After Answer) -->
                    ${quizState.isAnswered ? `
                        <div class="sci-quiz-explanation-card ${q.options[quizState.selectedOption].isCorrect ? 'correct-exp' : 'incorrect-exp'}">
                            <span class="sci-quiz-exp-icon">${q.options[quizState.selectedOption].isCorrect ? '🌟' : '💡'}</span>
                            <div class="sci-quiz-exp-text">
                                <h4>${q.options[quizState.selectedOption].isCorrect ? 'إجابة صحيحة وممتازة!' : 'معلومة علمية هامة:'}</h4>
                                <p>${q.explanation}</p>
                            </div>
                        </div>

                        <div class="sci-quiz-footer-actions">
                            <button type="button" class="sci-quiz-btn-next" onclick="AnimalCareGame.nextQuizQuestion()">
                                ${quizState.currentIndex + 1 < QUIZ_QUESTIONS.length ? 'السؤال التالي ←' : 'عرض نتيجتي النهائية 🏆'}
                            </button>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    function handleQuizAnswer(optionIndex) {
        if (quizState.isAnswered) return;
        const q = QUIZ_QUESTIONS[quizState.currentIndex];
        if (!q) return;

        quizState.isAnswered = true;
        quizState.selectedOption = optionIndex;
        const isCorrect = q.options[optionIndex].isCorrect;

        if (isCorrect) {
            quizState.score++;
            quizState.streak++;
            playCorrectChime();
            launchConfetti();
            const speechFeedback = `أَحْسَنْتِ يَا مِيرْنَا! إِجَابَةٌ صَحِيحَةٌ. ${q.speechExplanation}`;
            speakText(speechFeedback);
        } else {
            quizState.streak = 0;
            playGentleHint();
            const speechFeedback = `حَاوَلْتِ جَيِّدًا يَا مِيرْنَا! تَعَلَّمِي مَعَنَا: ${q.speechExplanation}`;
            speakText(speechFeedback);
        }

        renderQuizView();
    }

    function nextQuizQuestion() {
        quizState.currentIndex++;
        quizState.isAnswered = false;
        quizState.selectedOption = null;
        quizState.hintShown = false;

        if (quizState.currentIndex < QUIZ_QUESTIONS.length) {
            renderQuizView();
            const nextQ = QUIZ_QUESTIONS[quizState.currentIndex];
            if (nextQ) {
                speakText(nextQ.speechQuestion, 'quiz_' + nextQ.id);
            }
        } else {
            playCelebrationFanfare();
            launchConfetti();
            speakText(`مَا شَاءَ اللَّهُ يَا مِيرْنَا! لَقَدْ أَتْمَمْتِ اخْتِبَارَ وَاحَةِ الْعُلُومِ بِامْتِيَازٍ وَتَأَلُّقٍ! أَنْتِ حَقًّا عَبْقَرِيَّةُ الطَّبِيعَةِ.`);
            renderQuizView();
        }
    }

    function toggleQuizHint() {
        quizState.hintShown = true;
        playTone(587.33, 'sine', 0.2, 0.2); // D5
        const q = QUIZ_QUESTIONS[quizState.currentIndex];
        if (q) {
            speakText(q.speechHint);
        }
        renderQuizView();
    }

    function speakQuizQuestion() {
        const q = QUIZ_QUESTIONS[quizState.currentIndex];
        if (!q) return;
        speakText(q.speechQuestion, 'quiz_' + q.id);
    }

    function restartQuiz() {
        quizState.currentIndex = 0;
        quizState.score = 0;
        quizState.streak = 0;
        quizState.selectedOption = null;
        quizState.isAnswered = false;
        quizState.hintShown = false;
        renderQuizView();
        const firstQ = QUIZ_QUESTIONS[0];
        if (firstQ) {
            speakText(firstQ.speechQuestion, 'quiz_' + firstQ.id);
        }
    }

    // Render Certificate View
    function renderCertificateView() {
        const container = document.getElementById('sci-certificate-panel');
        if (!container) return;

        const todayStr = new Date().toLocaleDateString('ar-SA', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        container.innerHTML = `
            <div class="sci-cert-container">
                <div class="sci-cert-frame">
                    <div class="sci-cert-badge-top">🏅</div>
                    <div class="sci-cert-ministry">واحة العلوم الطبيعية • الصف الثالث الابتدائي</div>
                    <h2 class="sci-cert-title">شهادة تميز وبطولة استكشافية</h2>
                    <p class="sci-cert-text-intro">تُمنح هذه الشهادة بكل فخر للمستكشفة الذكية والنابهة:</p>
                    <h1 class="sci-cert-name">${state.studentName}</h1>
                    <div class="sci-cert-title-honor">✨ حامية صغار الطبيعة ✨</div>
                    <p class="sci-cert-desc">
                        تقديراً لبراعتها وتفوقها في استكشاف درس: <strong>"كيف تعتني الحيوانات بصغارها"</strong>،
                        حيث أتقنت تصنيف أنواع الرعاية الأربعة (حضن الأم، بطولة الأب، تعاون الوالدين، الأبطال المستقلون)
                        وربطت فترات الرعاية على مسطرة الزمن الذكية بامتياز تام وعلامة كاملة (١٠٠٪).
                    </p>

                    <div class="sci-cert-footer">
                        <div>
                            <div style="font-size:0.88rem; color:#78350f; font-weight:800;">تاريخ التكريم</div>
                            <div style="font-size:0.95rem; font-weight:900; color:#1e293b;">${todayStr}</div>
                        </div>
                        <div class="sci-cert-stamp">
                            <span>⭐ معتمد ⭐</span>
                            <span>واحة العلوم</span>
                        </div>
                        <div>
                            <div style="font-size:0.88rem; color:#78350f; font-weight:800;">توقيع معلم العلوم</div>
                            <div style="font-size:1.1rem; font-weight:900; color:#065f46; font-family:'Cairo';">فريق ميرنا التعليمي 🌿</div>
                        </div>
                    </div>
                </div>

                <div class="sci-cert-actions">
                    <button type="button" class="sci-cert-btn sci-btn-print" onclick="window.print()">
                        <span>🖨️</span> طباعة الشهادة أو حفظها كـ PDF
                    </button>
                    <button type="button" class="sci-cert-btn sci-btn-restart" onclick="AnimalCareGame.restartGame()">
                        <span>🔄</span> إعادة خوض التحديات
                    </button>
                    <button type="button" class="sci-cert-btn sci-btn-restart" onclick="AnimalCareGame.exitGame()">
                        <span>🏠</span> العودة للرئيسية
                    </button>
                </div>
            </div>
        `;
    }

    // Tab Switching
    function switchTab(tabKey) {
        state.currentTab = tabKey;
        const tabs = document.querySelectorAll('.sci-tab-btn');
        tabs.forEach(t => {
            t.classList.toggle('active', t.dataset.tab === tabKey);
        });

        const panels = document.querySelectorAll('.sci-view-panel');
        panels.forEach(p => {
            p.classList.toggle('active', p.id === `sci-${tabKey}-panel`);
        });

        if (tabKey === 'classify') renderClassifyView();
        else if (tabKey === 'ruler') renderRulerView();
        else if (tabKey === 'quiz') renderQuizView();
        else if (tabKey === 'encyclopedia') renderEncyclopediaView();
        else if (tabKey === 'certificate') {
            renderCertificateView();
            playCelebrationFanfare();
            launchConfetti();
        }
    }

    // Milestone change
    function onSliderChange(val) {
        state.activeMilestoneIndex = parseInt(val, 10);
        renderRulerView();
        playTone(440 + state.activeMilestoneIndex * 60, 'sine', 0.1, 0.15);
    }

    function selectMilestone(idx) {
        state.activeMilestoneIndex = idx;
        renderRulerView();
        playTone(440 + idx * 60, 'sine', 0.1, 0.15);
    }

    function speakMilestone(idx) {
        const ms = MILESTONES[idx];
        if (!ms) return;
        const speech = `${ms.speechTitle} ${ms.speechWhy}`;
        speakText(speech, 'milestone_' + ms.index);
    }

    function speakWelcome() {
        const welcomeText = `أَهْلًا بِالْمُسْتَكْشِفَةِ مِيرْنَا فِي وَاحَةِ الطَّبِيعَةِ! دَرْسُ الْيَوْمِ فِي مَادَّةِ الْعُلُومِ: كَيْفَ تَعْتَنِي الْحَيَوَانَاتُ بِصِغَارِهَا. صَنِّفِي أَبْطَالَ الرِّعَايَةِ، وَاكْتَشِفِي مِسْطَرَةَ الزَّمَنِ الذَّكِيَّةَ!`;
        speakText(welcomeText, 'welcome');
    }

    function speakAnimal(animalId) {
        const animal = ANIMALS.find(a => a.id === animalId);
        if (!animal) return;
        speakText(animal.speech, 'animal_' + animal.id);
    }

    function toggleSound() {
        state.soundEnabled = !state.soundEnabled;
        const btn = document.getElementById('sci-sound-btn');
        if (btn) {
            btn.innerHTML = state.soundEnabled ? '<span>🔊</span> الصوت مفعّل' : '<span>🔇</span> الصوت مكتوم';
        }
        showToast(state.soundEnabled ? 'تم تفعيل الصوت 🔊' : 'تم كتم الصوت 🔇');
        if (!state.soundEnabled) {
            stopAllAudio();
        }
    }

    function restartGame() {
        state.placements = {};
        state.selectedAnimalId = null;
        state.activeMilestoneIndex = 0;
        switchTab('classify');
        showToast(`بدأت جولة استكشافية جديدة! بالتوفيق يا ${state.studentName} 🌿`, 'success');
    }

    function exitGame() {
        if (typeof app !== 'undefined' && app.exitAnimalCare) {
            app.exitAnimalCare();
        } else if (typeof app !== 'undefined' && app.goHome) {
            app.goHome();
        }
    }

    // Public Init
    function init() {
        if (typeof app !== 'undefined' && app.state && app.state.userName) {
            state.studentName = app.state.userName;
        }

        const container = document.getElementById('view-animal-care');
        if (!container) return;

        container.innerHTML = `
            <div class="science-oasis-wrapper">
                <!-- Top Bar -->
                <div class="sci-top-bar">
                    <div class="sci-top-right">
                        <button type="button" class="sci-back-btn" onclick="AnimalCareGame.exitGame()">
                            <span>🏠</span> العودة للرئيسية
                        </button>
                        <div class="sci-title-group">
                            <h2 class="sci-main-title">
                                <span>🌿🐾</span> واحة العلوم: كيف تعتني الحيوانات بصغارها
                            </h2>
                            <span class="sci-sub-badge">مادة العلوم • الصف الثالث الابتدائي</span>
                        </div>
                    </div>
                    <div class="sci-top-left">
                        <div class="sci-star-badge">
                            <span>⭐ المستكشفة:</span>
                            <span id="sci-student-name">${state.studentName}</span>
                        </div>
                        <button type="button" class="sci-voice-studio-btn" id="sci-voice-studio-btn" onclick="AnimalCareGame.openOpenAISettings()" title="استوديو الأصوات الحقيقية (OpenAI / openai.fm)">
                            <span>🎙️</span> استوديو الأصوات
                            <span class="sci-voice-status-pill" id="sci-voice-status-pill">تجريبي</span>
                        </button>
                        <button type="button" class="sci-sound-btn" id="sci-sound-btn" onclick="AnimalCareGame.toggleSound()">
                            <span>🔊</span> الصوت مفعّل
                        </button>
                    </div>
                </div>

                <!-- Hero Welcome Banner -->
                <div class="sci-hero-banner">
                    <div class="sci-hero-glow"></div>
                    <div class="sci-hero-content">
                        <div class="sci-hero-text">
                            <h1>أهلاً بالمستكشفة ${state.studentName} في واحة الطبيعة 🌿🐾</h1>
                            <p>
                                هل تعلمين أن الحيوانات تختلف في طرق حماية صغارها؟ بعضها يرعاه الوالدان معاً، وبعضها يضحي الأب في الجليد لحمايته، وبعضها ينطلق معتمداً على نفسه فوراً! هيا نكتشف هذه الأسرار العجيبة معاً.
                            </p>
                        </div>
                        <div class="sci-hero-actions">
                            <button type="button" class="sci-btn-listen-welcome" onclick="AnimalCareGame.speakWelcome()">
                                <span>🔊</span> استمعي للترحيب المشكول
                            </button>
                            <span class="sci-voice-live-badge" id="sci-voice-live-badge" style="display:none;"></span>
                        </div>
                    </div>
                </div>

                <!-- Navigation Tabs -->
                <div class="sci-nav-tabs">
                    <button type="button" class="sci-tab-btn active" data-tab="classify" onclick="AnimalCareGame.switchTab('classify')">
                        <span>🌸</span> التحدي الأول: تصنيف أبطال الرعاية
                    </button>
                    <button type="button" class="sci-tab-btn" data-tab="ruler" onclick="AnimalCareGame.switchTab('ruler')">
                        <span>⏳</span> التحدي الثاني: مسطرة الزمن الذكية
                    </button>
                    <button type="button" class="sci-tab-btn" data-tab="quiz" onclick="AnimalCareGame.switchTab('quiz')">
                        <span>🎯</span> التحدي الثالث: اختبار المستكشفة الذكية
                    </button>
                    <button type="button" class="sci-tab-btn" data-tab="encyclopedia" onclick="AnimalCareGame.switchTab('encyclopedia')">
                        <span>📖</span> موسوعة المستكشفة المصورة
                    </button>
                    <button type="button" class="sci-tab-btn" data-tab="certificate" onclick="AnimalCareGame.switchTab('certificate')">
                        <span>🏆</span> شهادة حامية صغار الطبيعة
                    </button>
                </div>

                <!-- View Panels -->
                <div id="sci-classify-panel" class="sci-view-panel active"></div>
                <div id="sci-ruler-panel" class="sci-view-panel"></div>
                <div id="sci-quiz-panel" class="sci-view-panel"></div>
                <div id="sci-encyclopedia-panel" class="sci-view-panel"></div>
                <div id="sci-certificate-panel" class="sci-view-panel"></div>

                <!-- Canvas Confetti & Toast -->
                <canvas id="sci-confetti-canvas"></canvas>
                <div id="sci-toast" class="sci-toast"></div>

                <!-- OpenAI Voice Studio Modal -->
                <div class="sci-modal-overlay" id="sci-openai-modal" onclick="if(event.target === this) AnimalCareGame.closeOpenAISettings()">
                    <div class="sci-modal-content">
                        <div class="sci-modal-header">
                            <h3 class="sci-modal-title">
                                <span>🎙️</span> استوديو الأصوات الحقيقية (OpenAI Voice Studio)
                            </h3>
                            <button type="button" class="sci-modal-close" onclick="AnimalCareGame.closeOpenAISettings()" aria-label="إغلاق">&times;</button>
                        </div>

                        <div class="sci-studio-badge-row">
                            <span class="sci-studio-badge tier-ai">⚡ gpt-4o-mini-tts (OpenAI.fm)</span>
                            <span class="sci-studio-badge tier-local">💎 أصوات استوديو مسجلة</span>
                            <span class="sci-studio-badge tier-tts">🔊 نطق المتصفح المشكول 100%</span>
                        </div>

                        <div class="sci-studio-desc">
                            <p><strong>عن التقنية:</strong> يتيح هذا الاستوديو استخدام أصوات بشرية ذكية وطبيعية تحاكي منصة <code>openai.fm</code> باستخدام نموذج <code>gpt-4o-mini-tts</code> ونبرة <code>marin</code> المسرحية والتعليمية للأطفال.</p>
                            <p>💡 <em>يعمل التطبيق بثلاثة مستويات ذكية:</em> إذا وُجد ملف صوتي مسجل محلياً يتم تشغيله فوراً، وإذا تم تفعيل مفتاح OpenAI يتم توليد الصوت حياً في المتصفح، وإلا ينتقل تلقائياً لنطق المتصفح المشكول بالحركات الكاملة.</p>
                        </div>

                        <div class="sci-form-group">
                            <label class="sci-form-label" for="sci-openai-key-input">مفتاح OpenAI API Key الخاص بك:</label>
                            <input type="password" id="sci-openai-key-input" class="sci-form-input" placeholder="sk-proj-..." autocomplete="off" />
                            <div class="sci-form-hint">🔒 يُحفظ المفتاح محلياً فقط في متصفحك (LocalStorage) ولا يُشارك مع أي طرف آخر.</div>
                        </div>

                        <div class="sci-form-row">
                            <div class="sci-form-group">
                                <label class="sci-form-label" for="sci-openai-voice-select">الصوت (Voice):</label>
                                <select id="sci-openai-voice-select" class="sci-form-select">
                                    <option value="marin">marin (الموصى به - حيوي ومسرحي للأطفال)</option>
                                    <option value="coral">coral (دافئ وودود)</option>
                                    <option value="nova">nova (حيوي ومشجع)</option>
                                    <option value="alloy">alloy (متوازن ومعتدل)</option>
                                    <option value="echo">echo (هادئ وواضح)</option>
                                    <option value="fable">fable (راوي قصص)</option>
                                    <option value="onyx">onyx (فخم وعميق)</option>
                                    <option value="shimmer">shimmer (مشرق ومعبر)</option>
                                </select>
                            </div>
                            <div class="sci-form-group">
                                <label class="sci-form-label" for="sci-openai-model-select">النموذج (Model):</label>
                                <select id="sci-openai-model-select" class="sci-form-select">
                                    <option value="gpt-4o-mini-tts">gpt-4o-mini-tts (يدعم التوجيه المسرحي)</option>
                                    <option value="tts-1">tts-1 (النموذج القياسي السريع)</option>
                                </select>
                            </div>
                        </div>

                        <div class="sci-form-group">
                            <label class="sci-form-label">
                                <input type="checkbox" id="sci-openai-enable-toggle" style="margin-left: 8px; vertical-align: middle;" />
                                تفعيل توليد أصوات OpenAI الحية أثناء الاستكشاف
                            </label>
                        </div>

                        <div class="sci-form-group">
                            <label class="sci-form-label">🚀 توليد كل الأصوات محلياً بضغطة زر (Zero Cost Offline):</label>
                            <div class="sci-form-hint">يمكنك توليد جميع ملفات الدرس الـ 22 بصيغة MP3 وحفظها في مجلد التطبيق لتشغيلها دائماً مجاناً ودون أي انتظار:</div>
                            <div class="sci-code-box" id="sci-terminal-command">node scripts/generate_science_audio.js</div>
                        </div>

                        <div class="sci-modal-actions">
                            <button type="button" class="sci-btn-modal-test" id="sci-btn-test-voice" onclick="AnimalCareGame.testOpenAIVoice()">
                                <span>▶️</span> تجربة نطق سؤال الضفدع (المسرحي)
                            </button>
                            <button type="button" class="sci-btn-modal-clear" onclick="AnimalCareGame.clearOpenAIKey()">
                                حذف المفتاح
                            </button>
                            <button type="button" class="sci-btn-modal-cancel" onclick="AnimalCareGame.closeOpenAISettings()">
                                إلغاء
                            </button>
                            <button type="button" class="sci-btn-modal-save" onclick="AnimalCareGame.saveOpenAISettings()">
                                <span>💾</span> حفظ وتفعيل
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        updateStudioStatusUI();
        renderClassifyView();
    }

    function cleanup() {
        stopAllAudio();
        if (confettiRafId) {
            cancelAnimationFrame(confettiRafId);
            confettiRafId = null;
        }
        audioBlobCache.forEach(url => {
            try { URL.revokeObjectURL(url); } catch (e) {}
        });
        audioBlobCache.clear();
    }

    // Public API
    return {
        init,
        cleanup,
        switchTab,
        assign: handleAssignAnimal,
        undoPlacement: removePlacedAnimal,
        onSliderChange,
        selectMilestone,
        speakMilestone,
        speakWelcome,
        speakAnimal,
        toggleSound,
        restartGame,
        exitGame,
        answerQuiz: handleQuizAnswer,
        nextQuizQuestion,
        toggleQuizHint,
        speakQuizQuestion,
        restartQuiz,
        openOpenAISettings,
        closeOpenAISettings,
        saveOpenAISettings,
        clearOpenAIKey,
        testOpenAIVoice
    };
})();
