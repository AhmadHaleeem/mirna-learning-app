// ==========================================================================
// WORD PROBLEMS 3D LAB — مُخْتَبَرُ حَلِّ المَسائِل الرِّياضِيَّة التَّفاعُلِيّ (3D)
// Designed for 8-9 year old Mirna (Syrian Grade 3 Math Curriculum)
// Student-Driven Equation Builder:
// - Mirna identifies known quantities, the unknown, and their relationship.
// - Mirna writes down the first number, the operation, the second number, and the answer!
// - Intelligent pedagogical feedback guiding her on operations, number placement, and calculations.
// ==========================================================================

const WordProblemsLab = (() => {
    const STORAGE_KEY = 'mirnaWordProblemsProgressV3';

    // ── 1. TEXTBOOK DATA (الدرس ٨: حل المسائل - صفحة ٥٥ و ٥٦) ────────
    const TEXTBOOK_PROBLEMS = [
        {
            id: 'tb_carousel',
            title: 'مدينة الملاهي في العيد',
            pageRef: 'الكتاب ص ٥٥ • المسألة ١',
            icon: '🎠',
            text: 'زارَ مَدينَةَ المَلاهي في أَوَّلِ أَيّامِ العيد ١٢١٢ طِفْلاً، وفي اليَوْمِ الثّاني ١٣٤٥ طِفْلاً. كَمْ طِفْلاً زارَ مَدينَةَ المَلاهي في اليَوْمَيْن؟',
            highlightedHtml: 'زارَ مَدينَةَ المَلاهي في <span class="wpl-hl-given">أَوَّلِ أَيّامِ العيد ١٢١٢ طِفْلاً</span>، وفي <span class="wpl-hl-given">اليَوْمِ الثّاني ١٣٤٥ طِفْلاً</span>. <span class="wpl-hl-question">كَمْ طِفْلاً زارَ مَدينَةَ المَلاهي <span class="wpl-hl-keyword">في اليَوْمَيْن مَعاً</span>؟</span>',
            given: ['اليوم الأول: ١٢١٢ طفلاً 🎟️', 'اليوم الثاني: ١٣٤٥ طفلاً 🎟️'],
            question: 'عدد جميع الأطفال الذين زاروا الملاهي في اليومين معاً؟',
            keyword: 'في اليومين معاً',
            op: '+',
            opName: 'جمع (ضم اليومين معاً)',
            num1: 1212,
            num2: 1345,
            answer: 2557,
            unit: 'طفلاً',
            explanation: 'المطلوب هو المجموع الكلي لزوار اليومين معاً، لذلك نضم العددين ونجمعهما: ١٢١٢ + ١٣٤٥ = ٢٥٥٧ طفلاً.',
            checkStep: 'التحقق بالطرح: ٢٥٥٧ - ١٣٤٥ = ١٢١٢ طفلاً (إجابة دقيقة وصحيحة ١٠٠٪) ✅',
            diorama: 'carousel'
        },
        {
            id: 'tb_race',
            title: 'سباق سرعة الحصان والغزال',
            pageRef: 'الكتاب ص ٥٥ • المسألة ٢',
            icon: '🐎🦌',
            text: 'تَبْلُغُ سُرْعَةُ الحِصانِ ٧٠٠٠ م في السّاعَةِ، وسُرْعَةُ الغَزالِ ٩٠٠٠ م في السّاعَةِ. أَيُّهُما أَبْطَأ؟ وكَمْ تَزيدُ سُرْعَةُ الغَزالِ عَلى سُرْعَةِ الحِصان؟',
            highlightedHtml: 'تَبْلُغُ <span class="wpl-hl-given">سُرْعَةُ الحِصانِ ٧٠٠٠ م/س</span>، و<span class="wpl-hl-given">سُرْعَةُ الغَزالِ ٩٠٠٠ م/س</span>. <span class="wpl-hl-question">أَيُّهُما أَبْطَأ؟ و<span class="wpl-hl-keyword">كَمْ تَزيدُ</span> سُرْعَةُ الغَزالِ عَلى سُرْعَةِ الحِصان؟</span>',
            given: ['سرعة الحصان = ٧٠٠٠ م/ساعة 🐎', 'سرعة الغزال = ٩٠٠٠ م/ساعة 🦌'],
            question: 'أيهما أبطأ؟ وكم تزيد سرعة الغزال على سرعة الحصان؟',
            keyword: 'كم تزيد... على... (الفرق)',
            op: '-',
            opName: 'طرح (إيجاد الفرق في السرعة)',
            num1: 9000,
            num2: 7000,
            answer: 2000,
            unit: 'م في الساعة',
            extraInfo: '🐎 الحصان أبطأ لأن ٧٠٠٠ < ٩٠٠٠',
            explanation: 'السؤال الأول: الحصان أبطأ لأن ٧٠٠٠ أصغر من ٩٠٠٠. السؤال الثاني: لمعرفة "كم تزيد"، نطرح السرعتين لإيجاد الفرق: ٩٠٠٠ - ٧٠٠٠ = ٢٠٠٠ م في الساعة.',
            checkStep: 'التحقق بالجمع: ٧٠٠٠ + ٢٠٠٠ = ٩٠٠٠ م في الساعة ✅',
            diorama: 'racetrack'
        },
        {
            id: 'tb_plane',
            title: 'تذاكر طائرة دمشق - اللاذقية',
            pageRef: 'الكتاب ص ٥٥ • المسألة ٣',
            icon: '✈️',
            text: 'اشْتَرى الأَبُ تَذْكِرَةَ طائِرَةٍ لَهُ مِنْ دِمَشْقَ إِلى اللّاذِقِيَّةِ بِسِعْرِ ٦٧٤٠ ل.س، وتَذْكِرَةً لِطِفْلِهِ الرَّضيعِ بِسِعْرِ ١٨١٠ ل.س. كَمْ ليرَةً دَفَعَ الأَبُ ثَمَنَ التَّذْكِرَتَيْن؟',
            highlightedHtml: 'اشْتَرى الأَبُ <span class="wpl-hl-given">تَذْكِرَةً لَهُ بِسِعْرِ ٦٧٤٠ ل.س</span>، و<span class="wpl-hl-given">تَذْكِرَةً لِرَضيعِهِ بِسِعْرِ ١٨١٠ ل.س</span>. <span class="wpl-hl-question">كَمْ ليرَةً دَفَعَ الأَبُ <span class="wpl-hl-keyword">ثَمَنَ التَّذْكِرَتَيْن مَعاً</span>؟</span>',
            given: ['تذكرة الأب = ٦٧٤٠ ل.س 👨', 'تذكرة الرضيع = ١٨١٠ ل.س 👶'],
            question: 'المبلغ الإجمالي الذي دفعه الأب ثمناً للتذكرتين معاً؟',
            keyword: 'ثمن التذكرتين معاً',
            op: '+',
            opName: 'جمع (حساب الإجمالي)',
            num1: 6740,
            num2: 1810,
            answer: 8550,
            unit: 'ل.س',
            explanation: 'نريد معرفة ثمن التذكرتين معاً، فنجمع ثمن تذكرة الأب مع ثمن تذكرة الرضيع: ٦٧٤٠ + ١٨١٠ = ٨٥٥٠ ليرة سورية.',
            checkStep: 'التحقق بالطرح: ٨٥٥٠ - ١٨١٠ = ٦٧٤٠ ل.س ✅',
            diorama: 'airplane'
        },
        {
            id: 'tb_truck',
            title: 'وزن شاحنة البضائع وميزان القبان',
            pageRef: 'الكتاب ص ٥٦ • المسألة ٤',
            icon: '🚚📦',
            text: 'وَزْنُ شاحِنَةٍ وَهِيَ فارِغَةٌ ٤٩٠٠ كغ تَقْريباً، ووَزْنُها وَهِيَ مُمْتَلِئَةٌ بِالبَضائِعِ ٥٦٤٠ كغ تَقْريباً. احْسُبْ وَزْنَ البَضائِعِ؟',
            highlightedHtml: 'وَزْنُ شاحِنَةٍ وهي <span class="wpl-hl-given">فارِغَةٌ ٤٩٠٠ كغ</span>، ووَزْنُها وهي <span class="wpl-hl-given">مُمْتَلِئَةٌ بِالبَضائِعِ ٥٦٤٠ كغ</span>. <span class="wpl-hl-question">احْسُبْ <span class="wpl-hl-keyword">وَزْنَ البَضائِعِ فَقَط</span>؟</span>',
            given: ['وزن الشاحنة فارغة = ٤٩٠٠ كغ 🚚', 'وزن الشاحنة ممتلئة = ٥٦٤٠ كغ 🚚📦'],
            question: 'وزن البضائع المحمولة داخل الشاحنة بمفردها؟',
            keyword: 'وزن البضائع الصافي',
            op: '-',
            opName: 'طرح (الوزن الكلي - الفارغة)',
            num1: 5640,
            num2: 4900,
            answer: 740,
            unit: 'كغ',
            explanation: 'وزن البضائع يساوي الوزن الكلي والشاحنة ممتلئة مطروحاً منه وزن الشاحنة وهي فارغة: ٥٦٤٠ - ٤٩٠٠ = ٧٤٠ كغ.',
            checkStep: 'التحقق بالجمع: ٤٩٠٠ + ٧٤٠ = ٥٦٤٠ كغ ✅',
            diorama: 'truck'
        },
        {
            id: 'tb_diver',
            title: 'مغامرة الغواص في أعماق البحر',
            pageRef: 'الكتاب ص ٥٦ • المسألة ٥',
            icon: '🤿🐠',
            text: 'الْتَقَطَ الغَوّاصُ صورَةً لِلشُّعَبِ المَرْجانِيَّةِ بِعُمْقِ ١٩٠٠ م تَحْتَ سَطْحِ البَحْرِ، ثُمَّ انْخَفَضَ أَكْثَرَ بِـ ٧٠٠ م فَحَصَلَ عَلى صورَةٍ أَوْضَح. احْسُبْ كَمْ مِتْراً انْخَفَضَ الغَوّاصُ عَنْ سَطْحِ البَحْرِ لِيَحْصُلَ عَلى صورَةٍ أَوْضَح؟',
            highlightedHtml: 'الْتَقَطَ الغَوّاصُ صورَةً <span class="wpl-hl-given">بِعُمْقِ ١٩٠٠ م</span> تَحْتَ سَطْحِ البَحْرِ، ثُمَّ <span class="wpl-hl-keyword">انْخَفَضَ أَكْثَرَ بِـ</span> <span class="wpl-hl-given">٧٠٠ م</span>. <span class="wpl-hl-question">احْسُبْ كَمْ مِتْراً انْخَفَضَ الغَوّاصُ إِجْمالاً؟</span>',
            given: ['العمق الأول = ١٩٠٠ م تحت الماء 🌊', 'الهبوط الإضافي = ٧٠٠ م 🤿'],
            question: 'العمق الإجمالي الجديد للغواص تحت سطح البحر؟',
            keyword: 'انخفض أكثر بـ... (زيادة العمق)',
            op: '+',
            opName: 'جمع (العمق الأول + الإضافي)',
            num1: 1900,
            num2: 700,
            answer: 2600,
            unit: 'م تحت سطح البحر',
            explanation: 'الغواص كان عند عمق ١٩٠٠ م، ونزل ٧٠٠ م أخرى إلى الأسفل، فنجمع المسافتين: ١٩٠٠ + ٧٠٠ = ٢٦٠٠ م تحت سطح البحر.',
            checkStep: 'التحقق بالطرح: ٢٦٠٠ - ٧٠٠ = ١٩٠٠ م ✅',
            diorama: 'diver'
        },
        {
            id: 'tb_gazelles',
            title: 'محمية الغزلان الطبيعية في الرقة',
            pageRef: 'الكتاب ص ٥٦ • المسألة ٦',
            icon: '🦌🌿',
            text: 'في المَحْمِيَّةِ الطَّبيعِيَّةِ في مَدينَةِ الرَّقَّةِ يَنْقُصُ عَدَدُ الغِزْلانِ المُرَقَّطَةِ بِـ ١٣٠٠ عَنْ عَدَدِ الغِزْلانِ غَيْرِ المُرَقَّطَةِ. فَإِذا عَلِمْتَ أَنَّ عَدَدَ الغِزْلانِ غَيْرِ المُرَقَّطَةِ في المَحْمِيَّةِ هُوَ ٧١١٥ غَزالاً. كَمْ غَزالاً مُرَقَّطاً يَعيشُ في هذِهِ المَحْمِيَّة؟',
            highlightedHtml: 'في المَحْمِيَّةِ <span class="wpl-hl-keyword">يَنْقُصُ عَدَدُ</span> الغِزْلانِ المُرَقَّطَةِ <span class="wpl-hl-given">بِـ ١٣٠٠</span> عَنْ غَيْرِ المُرَقَّطَةِ. وعَدَدُ <span class="wpl-hl-given">غَيْرِ المُرَقَّطَةِ هو ٧١١٥ غَزالاً</span>. <span class="wpl-hl-question">كَمْ غَزالاً مُرَقَّطاً يَعيشُ في المَحْمِيَّة؟</span>',
            given: ['عدد الغزلان غير المرقطة = ٧١١٥ غزالاً 🦌', 'المرقطة تنقص بـ ١٣٠٠ عن غير المرقطة 🌿'],
            question: 'كم غزالاً مرقطاً يعيش في هذه المحمية؟',
            keyword: 'ينقص بـ... عن... (طرح النقص)',
            op: '-',
            opName: 'طرح (الأكبر - النقص)',
            num1: 7115,
            num2: 1300,
            answer: 5815,
            unit: 'غزالاً مرقطاً',
            explanation: 'المرقطة أقل من ٧١١٥ بمقدار ١٣٠٠، فنطرح النقص من عدد الغزلان غير المرقطة: ٧١١٥ - ١٣٠٠ = ٥٨١٥ غزالاً مرقطاً.',
            checkStep: 'التحقق بالجمع: ٥٨١٥ + ١٣٠٠ = ٧١١٥ غزالاً ✅',
            diorama: 'reserve'
        }
    ];

    // ── 2. NEW REAL-LIFE STORY SCENARIOS (١٠ سيناريوهات كلامية جديدة) ─
    const EXTRA_STORY_PROBLEMS = [
        {
            id: 'extra_orchard',
            title: 'أشجار بستان الزيتون المبارك',
            icon: '🌳🫒',
            category: 'قصص جديدة',
            text: 'في بستان العم أبي سامر ٣٤٥٠ شجرة زيتون، وغرس هذا الربيع ٥٥٠ شجرة زيتون جديدة. كم شجرة زيتون أصبحت في البستان؟',
            highlightedHtml: 'في البستان <span class="wpl-hl-given">٣٤٥٠ شجرة</span>، و<span class="wpl-hl-keyword">غرس إضافة إليها</span> <span class="wpl-hl-given">٥٥٠ شجرة جديدة</span>. <span class="wpl-hl-question">كم شجرة زيتون <span class="wpl-hl-keyword">أصبحت في البستان كلياً</span>؟</span>',
            given: ['الأشجار القديمة = ٣٤٥٠ شجرة 🌳', 'الأشجار الجديدة المغروسة = ٥٥٠ شجرة 🌱'],
            question: 'ما مجموع أشجار الزيتون في البستان كلياً؟',
            keyword: 'غرس إضافة إليها... أصبحت كلياً',
            op: '+',
            opName: 'جمع (إضافة الأشجار الجديدة)',
            num1: 3450,
            num2: 550,
            answer: 4000,
            unit: 'شجرة زيتون',
            explanation: 'نجمع الأشجار التي كانت موجودة مع الأشجار الجديدة المغروسة: ٣٤٥٠ + ٥٥٠ = ٤٠٠٠ شجرة زيتون.',
            checkStep: 'التحقق بالطرح: ٤٠٠٠ - ٥٥٠ = ٣٤٥٠ شجرة ✅',
            diorama: 'orchard'
        },
        {
            id: 'extra_honey',
            title: 'خلايا النحل وإنتاج العسل الصافي',
            icon: '🐝🍯',
            category: 'قصص جديدة',
            text: 'أنتجت الخلية الأولى ٨٥٠٠ غرام من العسل الصافي، وأنتجت الخلية الثانية ٦٢٠٠ غرام. كم يزيد إنتاج الخلية الأولى على الخلية الثانية؟',
            highlightedHtml: 'أنتجت الخلية الأولى <span class="wpl-hl-given">٨٥٠٠ غرام</span>، والثانية <span class="wpl-hl-given">٦٢٠٠ غرام</span>. <span class="wpl-hl-question"><span class="wpl-hl-keyword">كم يزيد إنتاج</span> الخلية الأولى على الثانية؟</span>',
            given: ['إنتاج الخلية الأولى = ٨٥٠٠ غرام 🍯', 'إنتاج الخلية الثانية = ٦٢٠٠ غرام 🍯'],
            question: 'كم يزيد إنتاج الخلية الأولى على إنتاج الخلية الثانية؟',
            keyword: 'كم يزيد... على... (الفرق)',
            op: '-',
            opName: 'طرح (إيجاد الفرق في الإنتاج)',
            num1: 8500,
            num2: 6200,
            answer: 2300,
            unit: 'غراماً من العسل',
            explanation: 'لمعرفة "كم يزيد"، نطرح إنتاج الخلية الأصغر من الخلية الأكبر: ٨٥٠٠ - ٦٢٠٠ = ٢٣٠٠ غرام عسل.',
            checkStep: 'التحقق بالجمع: ٦٢٠٠ + ٢٣٠٠ = ٨٥٠٠ غرام ✅',
            diorama: 'honey'
        },
        {
            id: 'extra_marathon',
            title: 'مضمار سباق الدراجات الهوائية',
            icon: '🚴‍♀️🏁',
            category: 'قصص جديدة',
            text: 'طول مضمار السباق ٥٠٠٠ متر. قطعت ميرنا بدراجتها ٣٢٠٠ متر بحماس. كم متراً بقي لها لتصل إلى خط النهاية؟',
            highlightedHtml: 'طول المضمار <span class="wpl-hl-given">٥٠٠٠ متر</span>، قطعت ميرنا <span class="wpl-hl-given">٣٢٠٠ متر</span>. <span class="wpl-hl-question">كم متراً <span class="wpl-hl-keyword">بقي لها</span> لتصل إلى النهاية؟</span>',
            given: ['طول المضمار الكلي = ٥٠٠٠ متر 🏁', 'المسافة المقطوعة = ٣٢٠٠ متر 🚴‍♀️'],
            question: 'كم متراً بقي لميرنا لتصل إلى خط النهاية؟',
            keyword: 'كم بقي لها (المسافة المتبقية)',
            op: '-',
            opName: 'طرح (المسافة الكلية - المقطوعة)',
            num1: 5000,
            num2: 3200,
            answer: 1800,
            unit: 'متراً',
            explanation: 'نطرح المسافة التي قطعتها ميرنا من طول المضمار الكلي: ٥٠٠٠ - ٣٢٠٠ = ١٨٠٠ متر متبقية.',
            checkStep: 'التحقق بالجمع: ٣٢٠٠ + ١٨٠٠ = ٥٠٠٠ متر كلياً ✅',
            diorama: 'marathon'
        },
        {
            id: 'extra_reading',
            title: 'تحدي قراءة القصص في الإجازة',
            icon: '📖🌟',
            category: 'قصص جديدة',
            text: 'قرأت ميرنا في عطلة الصيف ١٢٥٠ صفحة من القصص المفيدة، وقرأت في عطلة الشتاء ١٤٥٠ صفحة. كم صفحة قرأت ميرنا في العطلتين معاً؟',
            highlightedHtml: 'قرأت ميرنا <span class="wpl-hl-given">في الصيف ١٢٥٠ صفحة</span>، و<span class="wpl-hl-given">في الشتاء ١٤٥٠ صفحة</span>. <span class="wpl-hl-question">كم صفحة قرأت <span class="wpl-hl-keyword">في العطلتين معاً</span>؟</span>',
            given: ['صفحات عطلة الصيف = ١٢٥٠ صفحة ☀️', 'صفحات عطلة الشتاء = ١٤٥٠ صفحة ❄️'],
            question: 'مجموع الصفحات التي قرأتها ميرنا في العطلتين معاً؟',
            keyword: 'في العطلتين معاً (المجموع الكلي)',
            op: '+',
            opName: 'جمع (ضم صفحات العطلتين)',
            num1: 1250,
            num2: 1450,
            answer: 2700,
            unit: 'صفحة',
            explanation: 'المطلوب هو مجموع ما قرأته في العطلتين معاً، فنجمع العددين: ١٢٥٠ + ١٤٥٠ = ٢٧٠٠ صفحة.',
            checkStep: 'التحقق بالطرح: ٢٧٠٠ - ١٤٥٠ = ١٢٥٠ صفحة ✅',
            diorama: 'reading'
        },
        {
            id: 'extra_charity',
            title: 'حقائب الإحسان المدرسية للأطفال',
            icon: '🎒🤝',
            category: 'قصص جديدة',
            text: 'جمعت الجمعية الخيرية ٩٥٠٠ حقيبة مدرسية، ووزعت منها ٧١٠٠ حقيبة على الطلاب المحتاجين. كم حقيبة بقيت في مستودع الجمعية؟',
            highlightedHtml: 'جمعت الجمعية <span class="wpl-hl-given">٩٥٠٠ حقيبة</span>، و<span class="wpl-hl-keyword">وزعت منها</span> <span class="wpl-hl-given">٧١٠٠ حقيبة</span>. <span class="wpl-hl-question">كم حقيبة <span class="wpl-hl-keyword">بقيت في المستودع</span>؟</span>',
            given: ['العدد الكلي للحقائب = ٩٥٠٠ حقيبة 🎒', 'الحقائب الموزعة = ٧١٠٠ حقيبة 🎁'],
            question: 'كم حقيبة مدرسية بقيت في المستودع؟',
            keyword: 'وزعت منها... كم بقيت',
            op: '-',
            opName: 'طرح (العدد الكلي - الموزع)',
            num1: 9500,
            num2: 7100,
            answer: 2400,
            unit: 'حقيبة مدرسية',
            explanation: 'لمعرفة الحقائب المتبقية في المستودع، نطرح ما تم توزيعه من المجموع الكلي: ٩٥٠٠ - ٧١٠٠ = ٢٤٠٠ حقيبة.',
            checkStep: 'التحقق بالجمع: ٧١٠٠ + ٢٤٠٠ = ٩٥٠٠ حقيبة ✅',
            diorama: 'charity'
        },
        {
            id: 'extra_dairy',
            title: 'حليب مزارع الريف اللذيذ',
            icon: '🥛🐄',
            category: 'قصص جديدة',
            text: 'استقبل مصنع الألبان في الصباح ٤٣٠٠ لتر من الحليب، وفي المساء استقبل ٣٩٠٠ لتر. ما مجموع اللترات التي استقبلها المصنع في ذلك اليوم؟',
            highlightedHtml: 'استقبل المصنع <span class="wpl-hl-given">صباحاً ٤٣٠٠ لتر</span>، و<span class="wpl-hl-given">مساءً ٣٩٠٠ لتر</span>. <span class="wpl-hl-question">ما <span class="wpl-hl-keyword">مجموع اللترات</span> التي استقبلها المصنع؟</span>',
            given: ['كمية الصباح = ٤٣٠٠ لتر 🌅', 'كمية المساء = ٣٩٠٠ لتر 🌇'],
            question: 'ما مجموع لترات الحليب التي استقبلها المصنع في اليوم كاملاً؟',
            keyword: 'مجموع اللترات كلياً',
            op: '+',
            opName: 'جمع (حليب الصباح + حليب المساء)',
            num1: 4300,
            num2: 3900,
            answer: 8200,
            unit: 'لتر حليب',
            explanation: 'نجمع كميتي الحليب للصباح والمساء: ٤٣٠٠ + ٣٩٠٠ = ٨٢٠٠ لتر حليب طازج.',
            checkStep: 'التحقق بالطرح: ٨٢٠٠ - ٣٩٠٠ = ٤٣٠٠ لتر ✅',
            diorama: 'dairy'
        }
    ];

    // ── 3. EXPANDED DIVISION & FAIR SHARING SCENARIOS (١٦ مسألة قسمة) ─
    const DIVISION_PROBLEMS = [
        {
            id: 'div_cupcakes_4',
            title: 'قطع كب كيك الحفلة وصحون الضيوف',
            icon: '🧁🍽️',
            groupFilter: '3-4',
            text: 'لدى ميرنا ٢٠ قطعة كب كيك ملونة ولذيذة، تريد توزيعها على ٤ صحون بالتساوي لضيوفها. كم قطعة حلوى تضع في كل صحن؟',
            highlightedHtml: 'لدى ميرنا <span class="wpl-hl-given">٢٠ قطعة كب كيك</span>، تريد <span class="wpl-hl-keyword">توزيعها بالتساوي</span> على <span class="wpl-hl-given">٤ صحون</span>. <span class="wpl-hl-question">كم قطعة <span class="wpl-hl-keyword">نصيب كل صحن</span>؟</span>',
            given: ['عدد قطع الكب كيك = ٢٠ قطعة 🧁', 'عدد الصحون = ٤ صحون 🍽️'],
            question: 'كم قطعة كب كيك في كل صحن بالتساوي؟',
            keyword: 'توزيعها بالتساوي على ٤ صحون',
            op: '÷',
            num1: 20,
            num2: 4,
            total: 20,
            groups: 4,
            each: 5,
            remainder: 0,
            answer: 5,
            unit: 'قطع كب كيك',
            itemIcon: '🧁',
            groupIcon: '🍽️',
            groupName: 'صحون',
            explanation: '٢٠ قطعة كب كيك نوزعها بالتساوي على ٤ صحون، فيحصل كل صحن على ٥ قطع لأن: ٢٠ ÷ ٤ = ٥.',
            checkStep: 'التحقق بالضرب: ٥ قطع × ٤ صحون = ٢٠ قطعة كب كيك كلياً ✅'
        },
        {
            id: 'div_backpacks_6',
            title: 'توزيع الدفاتر المدرسية على الحقائب',
            icon: '🎒📚',
            groupFilter: '3-4',
            text: 'وزّعت المعلمة ٢٤ دفتراً مدرسياً ملوناً على ٤ طالبات متفوقات بالتساوي. كم دفتراً نصيب كل طالبة؟',
            highlightedHtml: '<span class="wpl-hl-keyword">وزّعت</span> المعلمة <span class="wpl-hl-given">٢٤ دفتراً</span> على <span class="wpl-hl-given">٤ طالبات</span> <span class="wpl-hl-keyword">بالتساوي</span>. <span class="wpl-hl-question">كم دفتراً <span class="wpl-hl-keyword">نصيب كل طالبة</span>؟</span>',
            given: ['العدد الكلي للدفاتر = ٢٤ دفتراً 📚', 'عدد الطالبات / الحقائب = ٤ 🎒'],
            question: 'كم دفتراً نصيب كل طالبة بالتساوي؟',
            keyword: 'وزّعت... بالتساوي... نصيب كل واحدة',
            op: '÷',
            num1: 24,
            num2: 4,
            total: 24,
            groups: 4,
            each: 6,
            remainder: 0,
            answer: 6,
            unit: 'دفاتر',
            itemIcon: '📚',
            groupIcon: '🎒',
            groupName: 'حقائب',
            explanation: 'القسمة تعني التوزيع العادل بالتساوي! وزعنا ٢٤ دفتراً في ٤ حقائب بالتساوي = ٦ دفاتر لكل حقيبة لأن: ٢٤ ÷ ٤ = ٦.',
            checkStep: 'التحقق بالضرب: ٦ دفاتر × ٤ حقائب = ٢٤ دفتراً كلياً ✅'
        },
        {
            id: 'div_apples_5',
            title: 'تفاحات البستان وسلال الفاكهة',
            icon: '🍎🧺',
            groupFilter: '5-6',
            text: 'قطف ماهر ٣٠ تفاحة حمراء ناضجة، وقسمها بالتساوي في ٥ سلال جميلة. كم تفاحة وضع في كل سلة؟',
            highlightedHtml: 'قطف ماهر <span class="wpl-hl-given">٣٠ تفاحة</span>، و<span class="wpl-hl-keyword">قسمها بالتساوي</span> في <span class="wpl-hl-given">٥ سلال</span>. <span class="wpl-hl-question">كم تفاحة <span class="wpl-hl-keyword">في كل سلة</span>؟</span>',
            given: ['إجمالي التفاح = ٣٠ تفاحة 🍎', 'عدد السلال = ٥ سلال 🧺'],
            question: 'كم تفاحة في كل سلة بالتساوي؟',
            keyword: 'قسمها بالتساوي في ٥ سلال',
            op: '÷',
            num1: 30,
            num2: 5,
            total: 30,
            groups: 5,
            each: 6,
            remainder: 0,
            answer: 6,
            unit: 'تفاحات',
            itemIcon: '🍎',
            groupIcon: '🧺',
            groupName: 'سلال',
            explanation: '٣٠ تفاحة موزعة بالتساوي على ٥ سلال تعطي ٦ تفاحات في كل سلة لأن: ٣٠ ÷ ٥ = ٦.',
            checkStep: 'التحقق بالضرب: ٦ تفاحات × ٥ سلال = ٣٠ تفاحة كلياً ✅'
        },
        {
            id: 'div_roses_7',
            title: 'مزهريات الورد الجوري العطر',
            icon: '🌸🏺',
            groupFilter: '7-9',
            text: 'قطفت ميرنا ٣٥ وردة جورِيّة من الحديقة، ووزعتها بالتساوي في ٧ مزهريات لتزيين المنزل. كم وردة في كل مزهرية؟',
            highlightedHtml: 'قطفت ميرنا <span class="wpl-hl-given">٣٥ وردة</span>، و<span class="wpl-hl-keyword">وزعتها بالتساوي</span> في <span class="wpl-hl-given">٧ مزهريات</span>. <span class="wpl-hl-question">كم وردة في كل مزهرية؟</span>',
            given: ['إجمالي الورد = ٣٥ وردة 🌸', 'عدد المزهريات = ٧ مزهريات 🏺'],
            question: 'كم وردة تتزين بها كل مزهرية؟',
            keyword: 'وزعتها بالتساوي في ٧ مزهريات',
            op: '÷',
            num1: 35,
            num2: 7,
            total: 35,
            groups: 7,
            each: 5,
            remainder: 0,
            answer: 5,
            unit: 'وردات',
            itemIcon: '🌸',
            groupIcon: '🏺',
            groupName: 'مزهريات',
            explanation: '٣٥ وردة مقسمة على ٧ مزهريات بالتساوي = ٥ وردات في كل مزهرية لأن: ٣٥ ÷ ٧ = ٥.',
            checkStep: 'التحقق بالضرب: ٥ وردات × ٧ مزهريات = ٣٥ وردة ✅'
        },
        {
            id: 'div_pencils_9',
            title: 'أقلام التلوين الخشبية المبهجة',
            icon: '✏️📦',
            groupFilter: '7-9',
            text: 'اشترت المعلمة ٤٥ قلماً خشبياً ملوناً، وقسمتها بالتساوي على ٩ علب ألوان. كم قلماً نصيب كل علبة؟',
            highlightedHtml: 'اشترت المعلمة <span class="wpl-hl-given">٤٥ قلماً</span>، و<span class="wpl-hl-keyword">قسمتها بالتساوي</span> على <span class="wpl-hl-given">٩ علب</span>. <span class="wpl-hl-question">كم قلماً <span class="wpl-hl-keyword">نصيب كل علبة</span>؟</span>',
            given: ['إجمالي الأقلام = ٤٥ قلماً ✏️', 'عدد العلب = ٩ علب 📦'],
            question: 'كم قلماً ملوناً في كل علبة بالتساوي؟',
            keyword: 'قسمتها بالتساوي على ٩ علب',
            op: '÷',
            num1: 45,
            num2: 9,
            total: 45,
            groups: 9,
            each: 5,
            remainder: 0,
            answer: 5,
            unit: 'أقلام',
            itemIcon: '✏️',
            groupIcon: '📦',
            groupName: 'علب',
            explanation: '٤٥ قلماً مقسمة على ٩ علب بالتساوي = ٥ أقلام في كل علبة لأن: ٤٥ ÷ ٩ = ٥.',
            checkStep: 'التحقق بالضرب: ٥ أقلام × ٩ علب = ٤٥ قلماً ✅'
        },
        {
            id: 'div_balloons_3',
            title: 'بالونات العيد المضيئة للأطفال',
            icon: '🎈👶',
            groupFilter: '3-4',
            text: 'اشترى الأب ١٨ بالوناً ملوناً ليوزعها بالتساوي على أطفاله الـ ٣. كم بالوناً نصيب كل طفل؟',
            highlightedHtml: 'اشترى الأب <span class="wpl-hl-given">١٨ بالوناً</span>، <span class="wpl-hl-keyword">ليوزعها بالتساوي</span> على <span class="wpl-hl-given">٣ أطفال</span>. <span class="wpl-hl-question">كم بالوناً <span class="wpl-hl-keyword">نصيب كل طفل</span>؟</span>',
            given: ['عدد البالونات = ١٨ بالوناً 🎈', 'عدد الأطفال = ٣ أطفال 👶'],
            question: 'كم بالوناً نصيب كل طفل بالتساوي؟',
            keyword: 'يوزعها بالتساوي على ٣ أطفال',
            op: '÷',
            num1: 18,
            num2: 3,
            total: 18,
            groups: 3,
            each: 6,
            remainder: 0,
            answer: 6,
            unit: 'بالونات',
            itemIcon: '🎈',
            groupIcon: '👶',
            groupName: 'أطفال',
            explanation: '١٨ بالوناً موزعة على ٣ أطفال بالتساوي = ٦ بالونات لكل طفل لأن: ١٨ ÷ ٣ = ٦.',
            checkStep: 'التحقق بالضرب: ٦ بالونات × ٣ أطفال = ١٨ بالوناً ✅'
        },
        {
            id: 'div_cookies_4',
            title: 'قطع بسكويت الشوكولاتة اللذيذة',
            icon: '🍪🥛',
            groupFilter: '3-4',
            text: 'خبزت ميرنا مع والدتها ١٦ قطعة بسكويت بالشوكولاتة، ووزعتها بالتساوي على ٤ أكواب حليب. كم بسكويتة لكل كوب؟',
            highlightedHtml: 'خبزت ميرنا <span class="wpl-hl-given">١٦ قطعة بسكويت</span>، و<span class="wpl-hl-keyword">وزعتها بالتساوي</span> على <span class="wpl-hl-given">٤ أكواب</span>. <span class="wpl-hl-question">كم قطعة لكل كوب؟</span>',
            given: ['إجمالي البسكويت = ١٦ قطعة 🍪', 'عدد الأكواب = ٤ أكواب 🥛'],
            question: 'كم قطعة بسكويت نصيب كل كوب بالتساوي؟',
            keyword: 'وزعتها بالتساوي على ٤ أكواب',
            op: '÷',
            num1: 16,
            num2: 4,
            total: 16,
            groups: 4,
            each: 4,
            remainder: 0,
            answer: 4,
            unit: 'قطع بسكويت',
            itemIcon: '🍪',
            groupIcon: '🥛',
            groupName: 'أكواب',
            explanation: '١٦ قطعة بسكويت مقسمة على ٤ بالتساوي = ٤ قطع لكل كوب لأن: ١٦ ÷ ٤ = ٤.',
            checkStep: 'التحقق بالضرب: ٤ قطع × ٤ أكواب = ١٦ قطعة بسكويت ✅'
        },
        {
            id: 'div_toys_6',
            title: 'رفوف الدببة في متجر الألعاب',
            icon: '🧸🏬',
            groupFilter: '5-6',
            text: 'في متجر الألعاب ٤٨ دباً قطنياً لطيفاً، يريد البائع ترتيبها بالتساوي على ٦ رفوف زجاجية. كم دباً في كل رف؟',
            highlightedHtml: 'في المتجر <span class="wpl-hl-given">٤٨ دباً</span>، يريد ترتيبها <span class="wpl-hl-keyword">بالتساوي على</span> <span class="wpl-hl-given">٦ رفوف</span>. <span class="wpl-hl-question">كم دباً في كل رف؟</span>',
            given: ['عدد الدببة = ٤٨ دباً 🧸', 'عدد الرفوف = ٦ رفوف 🏬'],
            question: 'كم دباً قطنياً في كل رف بالتساوي؟',
            keyword: 'ترتيبها بالتساوي على ٦ رفوف',
            op: '÷',
            num1: 48,
            num2: 6,
            total: 48,
            groups: 6,
            each: 8,
            remainder: 0,
            answer: 8,
            unit: 'دببة قطنية',
            itemIcon: '🧸',
            groupIcon: '🏬',
            groupName: 'رفوف',
            explanation: '٤٨ لعبة مقسمة على ٦ رفوف بالتساوي = ٨ دببة على كل رف لأن: ٤٨ ÷ ٦ = ٨.',
            checkStep: 'التحقق بالضرب: ٨ دببة × ٦ رفوف = ٤٨ دباً كلياً ✅'
        },
        {
            id: 'div_oranges_6',
            title: 'برتقال المزرعة وسلال الفلاح',
            icon: '🍊🧺',
            groupFilter: '5-6',
            text: 'جمع الفلاح ٥٤ برتقالة ذهبية من الأشجار، ووزعها بالتساوي في ٦ سلال خشبية. كم برتقالة في كل سلة؟',
            highlightedHtml: 'جمع الفلاح <span class="wpl-hl-given">٥٤ برتقالة</span>، و<span class="wpl-hl-keyword">وزعها بالتساوي</span> في <span class="wpl-hl-given">٦ سلال</span>. <span class="wpl-hl-question">كم برتقالة في كل سلة؟</span>',
            given: ['إجمالي البرتقال = ٥٤ برتقالة 🍊', 'عدد السلال = ٦ سلال 🧺'],
            question: 'كم برتقالة في كل سلة بالتساوي؟',
            keyword: 'وزعها بالتساوي في ٦ سلال',
            op: '÷',
            num1: 54,
            num2: 6,
            total: 54,
            groups: 6,
            each: 9,
            remainder: 0,
            answer: 9,
            unit: 'برتقالات',
            itemIcon: '🍊',
            groupIcon: '🧺',
            groupName: 'سلال',
            explanation: '٥٤ برتقالة مقسمة على ٦ سلال بالتساوي = ٩ برتقالات في كل سلة لأن: ٥٤ ÷ ٦ = ٩.',
            checkStep: 'التحقق بالضرب: ٩ برتقالات × ٦ سلال = ٥٤ برتقالة ✅'
        },
        {
            id: 'div_strawberries_7',
            title: 'حبات الفراولة لتزيين قوالب الكيك',
            icon: '🍓🎂',
            groupFilter: '7-9',
            text: 'لدى صانع الحلوى ٢٨ حبة فراولة طازجة، يريد تزيين ٧ قوالب كيك بها بالتساوي. كم حبة فراولة يضع على كل كيكة؟',
            highlightedHtml: 'لدى صانع الحلوى <span class="wpl-hl-given">٢٨ حبة فراولة</span>، يريد <span class="wpl-hl-keyword">تزيين ٧ قوالب</span> بها <span class="wpl-hl-keyword">بالتساوي</span>. <span class="wpl-hl-question">كم حبة على كل كيكة؟</span>',
            given: ['عدد حبات الفراولة = ٢٨ حبة 🍓', 'عدد قوالب الكيك = ٧ قوالب 🎂'],
            question: 'كم حبة فراولة تتزين بها كل كيكة بالتساوي؟',
            keyword: 'تزيين ٧ قوالب بالتساوي',
            op: '÷',
            num1: 28,
            num2: 7,
            total: 28,
            groups: 7,
            each: 4,
            remainder: 0,
            answer: 4,
            unit: 'حبات فراولة',
            itemIcon: '🍓',
            groupIcon: '🎂',
            groupName: 'قوالب كيك',
            explanation: '٢٨ حبة فراولة مقسمة على ٧ قوالب بالتساوي = ٤ حبات على كل كيكة لأن: ٢٨ ÷ ٧ = ٤.',
            checkStep: 'التحقق بالضرب: ٤ حبات × ٧ قوالب = ٢٨ حبة فراولة ✅'
        },
        {
            id: 'div_fish_3',
            title: 'أسماك الزينة الذهبية في الأحواض',
            icon: '🐟🫧',
            groupFilter: '3-4',
            text: 'اشترت ميرنا ٢٧ سمكة زينة ملونة، ووزعتها بالتساوي في ٣ أحواض زجاجية. كم سمكة في كل حوض؟',
            highlightedHtml: 'اشترت ميرنا <span class="wpl-hl-given">٢٧ سمكة زينة</span>، و<span class="wpl-hl-keyword">وزعتها بالتساوي</span> في <span class="wpl-hl-given">٣ أحواض</span>. <span class="wpl-hl-question">كم سمكة في كل حوض؟</span>',
            given: ['عدد الأسماك = ٢٧ سمكة 🐟', 'عدد الأحواض = ٣ أحواض 🫧'],
            question: 'كم سمكة تسبح في كل حوض بالتساوي؟',
            keyword: 'وزعتها بالتساوي في ٣ أحواض',
            op: '÷',
            num1: 27,
            num2: 3,
            total: 27,
            groups: 3,
            each: 9,
            remainder: 0,
            answer: 9,
            unit: 'أسماك',
            itemIcon: '🐟',
            groupIcon: '🫧',
            groupName: 'أحواض',
            explanation: '٢٧ سمكة مقسمة على ٣ أحواض بالتساوي = ٩ أسماك في كل حوض لأن: ٢٧ ÷ ٣ = ٩.',
            checkStep: 'التحقق بالضرب: ٩ أسماك × ٣ أحواض = ٢٧ سمكة ✅'
        },
        {
            id: 'div_candies_8',
            title: 'حبات الحلوى اللذيذة وأكياس الهدايا',
            icon: '🍬🎁',
            groupFilter: '7-9',
            text: 'في عيد ميلاد ميرنا، تم تجهيز ٤٠ قطعة حلوى لتوزيعها بالتساوي على ٨ أكياس هدايا للصديقات. كم قطعة في كل كيس؟',
            highlightedHtml: 'تم تجهيز <span class="wpl-hl-given">٤٠ قطعة حلوى</span> <span class="wpl-hl-keyword">لتوزيعها بالتساوي</span> على <span class="wpl-hl-given">٨ أكياس</span>. <span class="wpl-hl-question">كم قطعة في كل كيس؟</span>',
            given: ['عدد قطع الحلوى = ٤٠ قطعة 🍬', 'عدد أكياس الهدايا = ٨ أكياس 🎁'],
            question: 'كم قطعة حلوى في كل كيس بالتساوي؟',
            keyword: 'توزيعها بالتساوي على ٨ أكياس',
            op: '÷',
            num1: 40,
            num2: 8,
            total: 40,
            groups: 8,
            each: 5,
            remainder: 0,
            answer: 5,
            unit: 'قطع حلوى',
            itemIcon: '🍬',
            groupIcon: '🎁',
            groupName: 'أكياس',
            explanation: '٤٠ قطعة حلوى مقسمة على ٨ بالتساوي = ٥ قطع في كل كيس لأن: ٤٠ ÷ ٨ = ٥.',
            checkStep: 'التحقق بالضرب: ٥ قطع × ٨ أكياس = ٤٠ قطعة حلوى ✅'
        },

        // ── SPECIAL SUB-CATEGORY: DIVISION WITH REMAINDER (مسائل القسمة مع باقٍ) ──
        {
            id: 'div_rem_cupcakes_3',
            title: 'كعكات العيد والباقي في الصندوق (مع باقٍ)',
            icon: '🧁⚠️',
            groupFilter: 'remainder',
            text: 'لدى ميرنا ١٤ قطعة كب كيك، تريد توزيعها بالتساوي على ٣ صحون. كم قطعة تضع في كل صحن؟ وكم قطعة تبقى في الصندوق لأنها لا تكفي للتوزيع العادل؟',
            highlightedHtml: 'لدى ميرنا <span class="wpl-hl-given">١٤ قطعة كب كيك</span>، توزعها <span class="wpl-hl-keyword">بالتساوي</span> على <span class="wpl-hl-given">٣ صحون</span>. <span class="wpl-hl-question">كم قطعة في كل صحن بالتساوي؟ (وما هو الباقي؟)</span>',
            given: ['العدد الكلي = ١٤ قطعة 🧁', 'عدد الصحون = ٣ صحون 🍽️'],
            question: 'كم قطعة في كل صحن بالتساوي وما هو الباقي؟',
            keyword: 'توزيع عادل بالتساوي + معرفة الباقي',
            op: '÷',
            num1: 14,
            num2: 3,
            total: 14,
            groups: 3,
            each: 4,
            remainder: 2,
            answer: 4,
            unit: 'قطع في كل صحن',
            itemIcon: '🧁',
            groupIcon: '🍽️',
            groupName: 'صحون',
            explanation: 'نوزع ١٤ على ٣: كل صحن يأخذ ٤ قطع بالتساوي (٤ × ٣ = ١٢)، ويتبقى ٢ في الصندوق لا نستطيع توزيعهما بالتساوي! الناتج: ٤ والباقي ٢.',
            checkStep: 'التحقق: (٤ قطع × ٣ صحون) + الباقي ٢ = ١٢ + ٢ = ١٤ قطعة كلياً ✅'
        },
        {
            id: 'div_rem_balloons_5',
            title: 'بالونات الحفلة والباقي المتبقي (مع باقٍ)',
            icon: '🎈⚠️',
            groupFilter: 'remainder',
            text: 'مع المعلمة ٢٨ بالوناً ملوناً، وزعتها بالتساوي على ٥ أطفال. كم بالوناً أخذ كل طفل؟ وكم بالوناً بقي مع المعلمة؟',
            highlightedHtml: 'مع المعلمة <span class="wpl-hl-given">٢٨ بالوناً</span>، توزعها بالتساوي على <span class="wpl-hl-given">٥ أطفال</span>. <span class="wpl-hl-question">كم بالوناً لكل طفل، وكم بالوناً يبقى؟</span>',
            given: ['إجمالي البالونات = ٢٨ بالوناً 🎈', 'عدد الأطفال = ٥ أطفال 👶'],
            question: 'كم بالوناً لكل طفل، وكم بالوناً يبقى؟',
            keyword: 'وزعتها بالتساوي على ٥ أطفال',
            op: '÷',
            num1: 28,
            num2: 5,
            total: 28,
            groups: 5,
            each: 5,
            remainder: 3,
            answer: 5,
            unit: 'بالونات لكل طفل',
            itemIcon: '🎈',
            groupIcon: '👶',
            groupName: 'أطفال',
            explanation: 'لكل طفل ٥ بالونات والباقي ٣؛ لأن ٥ × ٥ + ٣ = ٢٨. الباقي أصغر من عدد الأطفال.',
            checkStep: 'التحقق: (٥ × ٥) + ٣ = ٢٨ بالوناً ✅'
        },
        {
            id: 'div_rem_apples_4',
            title: 'تفاح المزرعة وسلال الفاكهة (مع باقٍ)',
            icon: '🍎⚠️',
            groupFilter: 'remainder',
            text: 'قطف الجد ٢٥ تفاحة، ووزعها بالتساوي في ٤ سلال. كم تفاحة في كل سلة؟ وكم تفاحة بقيت؟',
            highlightedHtml: 'قطف الجد <span class="wpl-hl-given">٢٥ تفاحة</span>، ووزعها بالتساوي في <span class="wpl-hl-given">٤ سلال</span>. <span class="wpl-hl-question">كم تفاحة في كل سلة، وكم تفاحة تبقى؟</span>',
            given: ['إجمالي التفاح = ٢٥ تفاحة 🍎', 'عدد السلال = ٤ سلال 🧺'],
            question: 'كم تفاحة في كل سلة، وكم تفاحة تبقى؟',
            keyword: 'وزعها بالتساوي في ٤ سلال',
            op: '÷',
            num1: 25,
            num2: 4,
            total: 25,
            groups: 4,
            each: 6,
            remainder: 1,
            answer: 6,
            unit: 'تفاحات لكل سلة',
            itemIcon: '🍎',
            groupIcon: '🧺',
            groupName: 'سلال',
            explanation: 'لكل سلة ٦ تفاحات والباقي ١؛ لأن ٤ × ٦ + ١ = ٢٥.',
            checkStep: 'التحقق: (٤ × ٦) + ١ = ٢٥ تفاحة ✅'
        },
        {
            id: 'div_rem_stickers_6',
            title: 'ملصقات النجوم اللامعة للبنات (مع باقٍ)',
            icon: '⭐⚠️',
            groupFilter: 'remainder',
            text: 'لدى ميرنا ٢٩ ملصق نجمة ذهبية، وزعتها بالتساوي على ٦ من صديقاتها. كم ملصقاً أخذت كل صديقة؟ وكم ملصقاً بقي في دفتر ميرنا؟',
            highlightedHtml: 'لدى ميرنا <span class="wpl-hl-given">٢٩ ملصقاً</span>، وزعتها <span class="wpl-hl-keyword">بالتساوي</span> على <span class="wpl-hl-given">٦ صديقات</span>. <span class="wpl-hl-question">كم ملصقاً نصيب كل صديقة؟</span>',
            given: ['إجمالي الملصقات = ٢٩ ملصقاً ⭐', 'عدد الصديقات = ٦ بنات 👧'],
            question: 'كم ملصقاً أخذت كل صديقة بالتساوي؟',
            keyword: 'وزعتها بالتساوي على ٦ صديقات',
            op: '÷',
            num1: 29,
            num2: 6,
            total: 29,
            groups: 6,
            each: 4,
            remainder: 5,
            answer: 4,
            unit: 'ملصقات لكل بنت',
            itemIcon: '⭐',
            groupIcon: '👧',
            groupName: 'صديقات',
            explanation: '٢٩ مقسمة على ٦: كل صديقة تأخذ ٤ ملصقات (٤ × ٦ = ٢٤)، ويبقى في دفتر ميرنا ٥ ملصقات لأنها لا تكفي لمنح كل واحدة ملصقاً آخر! الناتج: ٤ والباقي ٥.',
            checkStep: 'التحقق: (٤ ملصقات × ٦ صديقات) + الباقي ٥ = ٢٤ + ٥ = ٢٩ ملصقاً ✅'
        }
    ];

    // ── 4. MENTAL MATH EXERCISES (تمرين ص ٥٦ من الكتاب) ───────────────
    const MENTAL_MATH = [
        { q: '3000 + 2000', a: 5000, hint: '٣ آلاف + ٢ ألف = ٥ آلاف (٥٠٠٠)' },
        { q: '220 + 7080', a: 7300, hint: '٢٢٠ + ٨٠ = ٣٠٠، ثم ٧٠٠٠ + ٣٠٠ = ٧٣٠٠' },
        { q: '5900 - 500', a: 5400, hint: '٩٠٠ - ٥٠٠ = ٤٠٠، إذن الناتج ٥٤٠٠' },
        { q: '9999 + 1', a: 10000, hint: 'تسعة آلاف وتسعمئة وتسعة وتسعون + واحد = عشرة آلاف (١٠٠٠٠)' },
        { q: '875 + 25', a: 900, hint: '٧٥ + ٢٥ = ١٠٠، و ٨٠٠ + ١٠٠ = ٩٠٠' },
        { q: '7152 + 5 - 7', a: 7150, hint: '+ ٥ ثم - ٧ تعني طرح ٢ ذهنياً: ٧١٥٢ - ٢ = ٧١٥٠' },
        { q: '7403 - 1193', a: 6210, hint: 'طرح رأسي سريع: ٧٤٠٣ - ١١٩٣ = ٦٢١٠' },
        { q: '8765 - 4444', a: 4321, hint: 'طرح سهل بدون استلاف: ٨-٤=٤، ٧-٤=٣، ٦-٤=٢، ٥-٤=١ ➔ ٤٣٢١' }
    ];

    // ── 5. OPERATION DETECTIVE QUESTIONS (محققة العمليات) ─────────────
    const DETECTIVE_QUESTIONS = [
        {
            story: 'اشترت ميرنا علبة ألوان بـ ١٥٠٠ ليرة ودفتر رسم بـ ٨٠٠ ليرة. كم دفعت ثمناً للمشتريات معاً؟',
            correctOp: '+',
            keyword: 'معاً (ثمن المشتريات كلياً)',
            explain: 'عند شراء غرضين ومعرفة الثمن الكلي لهما معاً، نستخدم عملية الجمع (+)'
        },
        {
            story: 'كان مع أحمد ٥٠٠٠ ليرة، اشترى وجبة بـ ٢٥٠٠ ليرة. كم ليرة بقيت معه؟',
            correctOp: '-',
            keyword: 'كم بقيت معه (الباقي)',
            explain: 'نعرف المبلغ الأصلي وما أُنفق منه؛ نبحث عن الجزء الباقي، فنطرح. لو سألنا عن المبلغ الأصلي لتغيّرت العملية.'
        },
        {
            story: 'وزع الأب ٢٤ قطعة شوكولاتة على أبنائه الـ ٦ بالتساوي. كم قطعة نصيب كل ابن؟',
            correctOp: '÷',
            keyword: 'وزّع بالتساوي / نصيب كل واحد',
            explain: 'نعرف العدد الكلي وعدد الأبناء؛ المجهول نصيب الابن الواحد، فنقسم. لا تكفي كلمة «بالتساوي» وحدها لتحديد العملية.'
        },
        {
            story: 'تقرأ ميرنا ٥ صفحات من كتاب القصص كل يوم. كم صفحة تقرأ في ٧ أيام؟',
            correctOp: '×',
            keyword: 'في كل يوم (جمع متكرر)',
            explain: 'عندما يتكرر نفس العدد كل يوم لعدة أيام، نستخدم عملية الضرب (×)'
        },
        {
            story: 'في الحديقة ٤٠ شجرة، غرس البستاني ١٥ شجرة إضافية. كم أصبح عدد الأشجار؟',
            correctOp: '+',
            keyword: 'إضافية / كم أصبح',
            explain: 'نعرف عدد الأشجار القديمة والجديدة ونبحث عن العدد النهائي؛ نجمع الجزأين. إذا كان المجهول عدد الأشجار الجديدة فسنبحث عن الفرق.'
        },
        {
            story: 'قسمت المعلمة ٣٦ طالباً إلى ٤ مجموعات متساوية لمشروع العلوم. كم طالباً في كل مجموعة؟',
            correctOp: '÷',
            keyword: 'قسمت / مجموعات متساوية',
            explain: 'نعرف عدد الطلاب وعدد المجموعات ونبحث عن نصيب المجموعة؛ لذلك نقسم.'
        },
        { story: 'بقي مع ميرنا ٢٠٠ ليرة بعد أن أنفقت ٣٠٠ ليرة. كم ليرة كان معها في البداية؟', correctOp: '+', explain: 'المبلغ الأصلي يتكون من الباقي والمنفق؛ نجمع ٢٠٠ و٣٠٠ رغم وجود «بقي».' },
        { story: 'في ٤ صحون ٥ قطع في كل صحن بالتساوي. كم قطعة حلوى في الصحون كلها؟', correctOp: '×', explain: 'نعرف عدد الصحون ونصيب كل صحن؛ نضرب لإيجاد الكل رغم وجود «بالتساوي».' },
        { story: 'أضيفت ١٥ قصة إلى المكتبة فأصبح فيها ٤٠ قصة. كم قصة كانت فيها قبل الإضافة؟', correctOp: '-', explain: 'العدد النهائي يشمل القديم والمضاف؛ نطرح المضاف لمعرفة البداية.' },
        { story: 'مع سارة ٤٠ ملصقاً، وهو أقل مما مع ميرنا بـ١٠ ملصقات. كم ملصقاً مع ميرنا؟', correctOp: '+', explain: 'ميرنا معها العدد الأكبر؛ نضيف الفرق إلى عدد سارة، رغم وجود «أقل».' }
    ];

    // Future division/studio content stays dormant under the shared curriculum.
    const operationEnabled = op => WordProblemsCoach.isOperationEnabled(op);
    const AVAILABLE_MODES = ['journey', 'textbook', 'extra', 'mental', 'detective'];
    if (operationEnabled('÷')) AVAILABLE_MODES.push('division', 'studio');
    // Saved detective progress uses original indices, not filtered positions.
    const DETECTIVE_INDICES = DETECTIVE_QUESTIONS.map((q, i) => operationEnabled(q.correctOp) ? i : -1).filter(i => i >= 0);
    const currentDetectiveScore = () => progress.detectiveSolved.filter(i => DETECTIVE_INDICES.includes(i)).length;

    // Module state
    let container = null;
    let state = {
        mode: 'textbook', // 'textbook' | 'extra' | 'division' | 'studio' | 'mental' | 'detective'
        currentTbIndex: 0,
        currentExtraIndex: 0,
        currentDivIndex: 0,
        divFilter: 'all',
        currentMentalIndex: 0,
        currentDetIndex: 0,
        activeStep: 1, // 1: Understand, 2: Plan, 3: Solve, 4: Check
        feedback: null,
        showCheatsheet: false,

        // Student Equation Builder Slots
        eqSlot: 'num1', // 'num1' | 'op' | 'num2' | 'res'
        eqNum1: '',
        eqOp: '',
        eqNum2: '',
        eqRes: '',

        // Step-by-step division distribution engine state
        distributedRounds: 0,
        autoDistributeTimer: null,

        // Custom Studio State
        studioItem: '🧁',
        studioItemName: 'كب كيك',
        studioTotal: 24,
        studioGroups: 4,
        studioRemainderAllowed: false
    };

    let progress = {
        solvedTextbook: [],
        solvedExtra: [],
        solvedDivision: [],
        solvedMental: [],
        detectiveScore: 0,
        detectiveSolved: []
    };
    let detAnswered = false;
    let mentalFeedback = '';
    let mentalHint = false;
    let mentalDraft = '';
    let mentalAnswered = false;
    let guideSolved = false;
    let eqRemainder = '';
    let comparisonAnswer = '';
    let animationsPaused = false;

    // ── INIT & STORAGE ─────────────────────────────────────────────
    function loadProgress() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const p = JSON.parse(raw);
                const ids = (value, bank) => Array.isArray(value) ? [...new Set(value)].filter(id => bank.some(item => item.id === id)) : [];
                progress.solvedTextbook = ids(p.solvedTextbook, TEXTBOOK_PROBLEMS);
                progress.solvedExtra = ids(p.solvedExtra, EXTRA_STORY_PROBLEMS);
                progress.solvedDivision = ids(p.solvedDivision, DIVISION_PROBLEMS);
                progress.viewedMental = Array.isArray(p.viewedMental) ? p.viewedMental : (Array.isArray(p.solvedMental) ? p.solvedMental : []);
                progress.solvedMental = p.mentalAssessmentVersion === 2 && Array.isArray(p.solvedMental) ? [...new Set(p.solvedMental)].filter(i => Number.isInteger(i) && i >= 0 && i < MENTAL_MATH.length) : [];
                progress.detectiveSolved = Array.isArray(p.detectiveSolved) ? [...new Set(p.detectiveSolved)].filter(i => Number.isInteger(i) && i >= 0 && i < DETECTIVE_QUESTIONS.length) : [];
                progress.detectiveScore = progress.detectiveSolved.length;
            }
        } catch (e) {
            console.warn('Could not load Word Problems progress', e);
        }
    }

    function saveProgress() {
        try {
            progress.mentalAssessmentVersion = 2;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
        } catch (e) {
            console.warn('Could not save Word Problems progress', e);
        }
    }

    function speak(text) {
        if (typeof AudioCoordinator !== 'undefined' && AudioCoordinator.speak) {
            AudioCoordinator.speak(text, { lang: 'ar-SA', rate: 0.88, pitch: 1.05 });
        } else if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(text);
            utter.lang = 'ar-SA';
            utter.rate = 0.88;
            window.speechSynthesis.speak(utter);
        }
    }

    function celebrate() {
        if (!animationsPaused && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && typeof Utils.triggerConfetti === 'function') Utils.triggerConfetti();
    }

    function resetEquationState() {
        state.eqSlot = 'num1';
        state.eqNum1 = '';
        state.eqOp = '';
        state.eqNum2 = '';
        state.eqRes = '';
        state.feedback = null;
        state.activeStep = 1;
        guideSolved = false;
        eqRemainder = '';
        comparisonAnswer = '';
    }

    // ── RENDER ROOT ────────────────────────────────────────────────
    function render() {
        if (!container) return;
        const focused = document.activeElement;
        const focusAction = container.contains(focused) ? focused.dataset.wplAction : null;
        const focusValue = focused?.dataset.wplVal;
        const examActive = WordProblemsCoach.isExamActive();

        const totalStars = progress.solvedTextbook.length * 3 +
                           progress.solvedExtra.length * 3 +
                           (operationEnabled('÷') ? progress.solvedDivision.length * 3 : 0) +
                           progress.solvedMental.length +
                           currentDetectiveScore();

        container.innerHTML = `
            <div class="wpl-container ${animationsPaused ? 'wpl-paused' : ''}" dir="rtl">
                <!-- Top Bar -->
                <div class="wpl-top-bar">
                    <button class="wpl-back-btn" data-wpl-action="exit">
                        <span>← العودة للرئيسية</span>
                    </button>
                    <div class="wpl-stats-bar">
                        <span class="wpl-pill stars-pill">⭐ ${totalStars} نقطة تدريب (ليست درجة إتقان)</span>
                        <span class="wpl-pill">🎪 ${progress.solvedTextbook.length}/٦ مسائل الكتاب</span>
                        <span class="wpl-pill">🌟 ${progress.solvedExtra.length}/٦ قصص جديدة</span>
                        ${operationEnabled('÷') ? `<span class="wpl-pill">➗ ${progress.solvedDivision.length}/${DIVISION_PROBLEMS.length} مسائل القسمة</span>` : ''}
                        <button class="wpl-cheatsheet-btn" data-wpl-action="toggle-cheatsheet" ${examActive ? 'disabled' : ''}>
                            <span>🧭 أفهم العلاقات بين الكميات</span>
                        </button>
                    </div>
                </div>

                <!-- Hero Section -->
                <div class="wpl-hero">
                    <h2 class="wpl-hero-title">
                        <span>🧮 مُخْتَبَرُ حَلِّ المَسائِل الذَّكِيّ (3D)</span>
                    </h2>
                    <p class="wpl-hero-subtitle">
                        نركّز الآن على الجمع والطرح. ما المعلوم؟ ما المجهول؟ وما العلاقة بينهما؟ تعلّمي بالنماذج ثم حلّي مسائل جديدة وحدكِ.
                    </p>
                </div>

                <!-- Tabs -->
                <div class="wpl-tabs" aria-label="أنشطة مختبر المسائل" ${examActive ? 'inert' : ''}>
                    <button class="wpl-tab-btn ${state.mode === 'journey' ? 'is-active' : ''}" data-wpl-action="set-mode" data-wpl-val="journey"><span>🦉 خريطة الفهم وتحدّي الامتحان</span></button>
                    <button class="wpl-tab-btn ${state.mode === 'textbook' ? 'is-active' : ''}" data-wpl-action="set-mode" data-wpl-val="textbook">
                        <span>🎪 مسائل الكتاب ص ٥٥ و ٥٦</span>
                        <span class="wpl-tab-badge">${progress.solvedTextbook.length}/٦</span>
                    </button>
                    <button class="wpl-tab-btn ${state.mode === 'extra' ? 'is-active' : ''}" data-wpl-action="set-mode" data-wpl-val="extra">
                        <span>🌟 سيناريوهات كلامية جديدة</span>
                        <span class="wpl-tab-badge">${progress.solvedExtra.length}/٦</span>
                    </button>
                    ${operationEnabled('÷') ? `<button class="wpl-tab-btn ${state.mode === 'division' ? 'is-active' : ''}" data-wpl-action="set-mode" data-wpl-val="division">
                        <span>➗ مختبر القسمة والتوزيع العادل 3D</span>
                        <span class="wpl-tab-badge">${progress.solvedDivision.length}/${DIVISION_PROBLEMS.length}</span>
                    </button>
                    <button class="wpl-tab-btn ${state.mode === 'studio' ? 'is-active' : ''}" data-wpl-action="set-mode" data-wpl-val="studio">
                        <span>🎨 اصنعي مسألتكِ (مختبر لانهائي)</span>
                        <span class="wpl-tab-badge">🚀 ابتكار</span>
                    </button>` : ''}
                    <button class="wpl-tab-btn ${state.mode === 'mental' ? 'is-active' : ''}" data-wpl-action="set-mode" data-wpl-val="mental">
                        <span>🧠 محطة الحساب الذهني</span>
                        <span class="wpl-tab-badge">${progress.solvedMental.length}/٨</span>
                    </button>
                    <button class="wpl-tab-btn ${state.mode === 'detective' ? 'is-active' : ''}" data-wpl-action="set-mode" data-wpl-val="detective">
                        <span>🕵️‍♀️ مُحققة العمليات</span>
                        <span class="wpl-tab-badge">${currentDetectiveScore()}/${DETECTIVE_INDICES.length} ⭐</span>
                    </button>
                </div>

                <!-- Active Mode View -->
                ${renderActiveMode()}

                <!-- Cheatsheet Modal (if open) -->
                ${state.showCheatsheet && !examActive ? renderCheatsheetModal() : ''}
            </div>
        `;
        if (focusAction) {
            const replacement = [...container.querySelectorAll('[data-wpl-action]')].find(el => el.dataset.wplAction === focusAction && el.dataset.wplVal === focusValue);
            replacement?.focus({ preventScroll: true });
        }
    }

    function renderActiveMode() {
        if (!AVAILABLE_MODES.includes(state.mode)) state.mode = 'journey';
        if (state.mode === 'journey') return WordProblemsCoach.render();
        if (state.mode === 'textbook') return renderTextbookMode();
        if (state.mode === 'extra') return renderExtraStoryMode();
        if (state.mode === 'division') return renderDivisionMode();
        if (state.mode === 'studio') return renderStudioMode();
        if (state.mode === 'mental') return renderMentalMode();
        if (state.mode === 'detective') return renderDetectiveMode();
        return '';
    }

    // ── MODE 1: TEXTBOOK PROBLEMS ──────────────────────────────────
    function renderTextbookMode() {
        const p = TEXTBOOK_PROBLEMS[state.currentTbIndex];
        const isSolved = progress.solvedTextbook.includes(p.id);

        return `
            <div class="wpl-problem-selector">
                ${TEXTBOOK_PROBLEMS.map((item, idx) => `
                    <button class="wpl-p-chip ${idx === state.currentTbIndex ? 'is-active' : ''} ${progress.solvedTextbook.includes(item.id) ? 'is-solved' : ''}"
                        data-wpl-action="select-tb" data-wpl-val="${idx}">
                        <span>${item.icon} ${item.title}</span>
                    </button>
                `).join('')}
            </div>

            <div class="wpl-main-card">
                <!-- Left: Story & 4 Steps -->
                <div class="wpl-story-panel">
                    <div class="wpl-story-header">
                        <span class="wpl-story-tag">${p.pageRef}</span>
                        <button class="wpl-audio-btn" data-wpl-action="speak-problem">
                            <span>🔊 استمعي للمسألة يا ميرنا</span>
                        </button>
                    </div>

                    <h3 class="wpl-story-title">${p.icon} ${p.title}</h3>

                    <div class="wpl-story-box">
                        ${p.highlightedHtml}
                    </div>

                    <div class="wpl-steps-tracker">
                        <button class="wpl-step-pill ${state.activeStep === 1 ? 'is-active' : ''}" data-wpl-action="set-step" data-wpl-val="1">
                            <span>١. أَفْهَمُ (المعطيات والمطلوب)</span>
                        </button>
                        <button class="wpl-step-pill ${state.activeStep === 2 ? 'is-active' : ''}" data-wpl-action="set-step" data-wpl-val="2">
                            <span>٢. أُخَطِّطُ (استنتاج العملية)</span>
                        </button>
                        <button class="wpl-step-pill ${state.activeStep === 3 ? 'is-active' : ''}" data-wpl-action="set-step" data-wpl-val="3">
                            <span>٣. أَحُلُّ (كتابة الجملة والحل)</span>
                        </button>
                        <button class="wpl-step-pill ${state.activeStep === 4 ? 'is-active' : ''}" data-wpl-action="set-step" data-wpl-val="4">
                            <span>٤. أَتَحَقَّقُ (بالعملية العكسية)</span>
                        </button>
                    </div>

                    <div class="wpl-step-content-card">
                        ${renderStepDetails(p)}
                    </div>
                </div>

                <!-- Right: 3D Visual Diorama & Full Equation Builder -->
                <div class="wpl-sim-panel">
                    <div class="wpl-stage-3d-wrapper">
                        <div class="wpl-stage-header">
                            <span class="wpl-stage-badge">🎪 مجسم المسألة 3D التفاعلي</span>
                            <div class="wpl-stage-controls">
                                <button class="wpl-sim-btn" data-wpl-action="toggle-diorama-anim">⏯️ حركة ثلاثية الأبعاد</button>
                            </div>
                        </div>

                        ${renderDiorama(p)}
                    </div>

                    ${renderEquationBuilderBox(p)}
                </div>
            </div>
        `;
    }

    // ── MODE 2: NEW REAL-LIFE SCENARIOS ────────────────────────────
    function renderExtraStoryMode() {
        const p = EXTRA_STORY_PROBLEMS[state.currentExtraIndex];
        const isSolved = progress.solvedExtra.includes(p.id);

        return `
            <div class="wpl-problem-selector">
                ${EXTRA_STORY_PROBLEMS.map((item, idx) => `
                    <button class="wpl-p-chip ${idx === state.currentExtraIndex ? 'is-active' : ''} ${progress.solvedExtra.includes(item.id) ? 'is-solved' : ''}"
                        data-wpl-action="select-extra" data-wpl-val="${idx}">
                        <span>${item.icon} ${item.title}</span>
                    </button>
                `).join('')}
            </div>

            <div class="wpl-main-card">
                <div class="wpl-story-panel">
                    <div class="wpl-story-header">
                        <span class="wpl-story-tag" style="background:rgba(16,185,129,0.15); border-color:#10b981; color:#34d399;">
                            🌟 سيناريو جديد لميرنا
                        </span>
                        <button class="wpl-audio-btn" data-wpl-action="speak-problem">
                            <span>🔊 استمعي للمسألة يا ميرنا</span>
                        </button>
                    </div>

                    <h3 class="wpl-story-title">${p.icon} ${p.title}</h3>

                    <div class="wpl-story-box">
                        ${p.highlightedHtml}
                    </div>

                    <div class="wpl-steps-tracker">
                        <button class="wpl-step-pill ${state.activeStep === 1 ? 'is-active' : ''}" data-wpl-action="set-step" data-wpl-val="1">
                            <span>١. أَفْهَمُ (المعطيات والمطلوب)</span>
                        </button>
                        <button class="wpl-step-pill ${state.activeStep === 2 ? 'is-active' : ''}" data-wpl-action="set-step" data-wpl-val="2">
                            <span>٢. أُخَطِّطُ (استنتاج العملية)</span>
                        </button>
                        <button class="wpl-step-pill ${state.activeStep === 3 ? 'is-active' : ''}" data-wpl-action="set-step" data-wpl-val="3">
                            <span>٣. أَحُلُّ (كتابة الجملة والحل)</span>
                        </button>
                        <button class="wpl-step-pill ${state.activeStep === 4 ? 'is-active' : ''}" data-wpl-action="set-step" data-wpl-val="4">
                            <span>٤. أَتَحَقَّقُ (العكس)</span>
                        </button>
                    </div>

                    <div class="wpl-step-content-card">
                        ${renderStepDetails(p)}
                    </div>
                </div>

                <div class="wpl-sim-panel">
                    <div class="wpl-stage-3d-wrapper">
                        <div class="wpl-stage-header">
                            <span class="wpl-stage-badge">🌟 مشهد ثلاثي الأبعاد</span>
                        </div>

                        ${renderExtraDiorama(p)}
                    </div>

                    ${renderEquationBuilderBox(p)}
                </div>
            </div>
        `;
    }

    function renderStepDetails(p) {
        if (state.activeStep === 1) {
            return `
                <div style="font-weight:900; color:#38bdf8; margin-bottom:6px;">١. الخطوة الأولى: ماذا أعطتنا المسألة وماذا تطلب؟</div>
                <div style="margin-bottom:8px;"><strong>المعطيات:</strong></div>
                <ul style="margin:0 0 10px 0; padding-right:20px;">
                    ${p.given.map(g => `<li style="margin-bottom:4px; color:#cbd5e1;">${g}</li>`).join('')}
                </ul>
                <div><strong>المطلوب:</strong> <span style="color:#fef08a; font-weight:800;">${p.question}</span></div>
            `;
        }
        if (state.activeStep === 2) {
            return `
                <div style="font-weight:900; color:#a855f7; margin-bottom:6px;">٢. الخطوة الثانية: أُخَطِّطُ وأستنتج العملية الحسابية بنفسي</div>
                <div style="color:#e2e8f0; line-height:1.8;">
                    حددي الكميات المعلومة والمجهول: <strong>كل من جزأين</strong>، أم <strong>جزء مفقود</strong>، أم <strong>فرق</strong>؟
                    <br>«بقي» قد تأتي في سؤال عن المبلغ الأصلي، فنضيف ما بقي إلى ما أُنفق. الكلمة وحدها لا تحدد العملية!
                    <br><strong style="color:#fef08a;">استنتجي العملية واضغطي رمزها بالأسفل لتكتبي جملتكِ العددية!</strong>
                </div>
            `;
        }
        if (state.activeStep === 3) {
            return `
                <div style="font-weight:900; color:#4ade80; margin-bottom:6px;">٣. الخطوة الثالثة: كتابة الجملة العددية الكاملة وحساب الناتج</div>
                <div style="color:#cbd5e1; font-size:0.95rem; line-height:1.7;">
                    استخدمي لوحة التحكم بالأسفل:
                    <br>١. اكتبي العدد الأول.
                    <br>٢. اختاري العملية (${WordProblemsCoach.CURRICULUM.operations.join(' أو ')}).
                    <br>٣. اكتبي العدد الثاني.
                    <br>٤. احسبي الناتج واضغطي زر التحقق!
                </div>
            `;
        }
        if (state.activeStep === 4) {
            if (!guideSolved) return '<p>احسبي الجواب أولاً. ثم تحققي بنفسكِ: هل ضم الجزء إلى الجزء الآخر يعيد الكل؟ هل الناتج مناسب للقصة والوحدة؟ تُعرض جملة التحقق بعد الحل الصحيح.</p>';
            return `
                <div style="font-weight:900; color:#f59e0b; margin-bottom:6px;">٤. الخطوة الرابعة: أتحقق بالعملية العكسية</div>
                <div style="background:rgba(245,158,11,0.15); border:1.5px solid #f59e0b; border-radius:12px; padding:10px 14px; color:#fef08a; font-weight:800;">
                    ${p.checkStep}
                </div>
            `;
        }
        return '';
    }

    // ── MODE 3: DIVISION & FAIR SHARING 3D LAB ──────────────────────
    function renderDivisionMode() {
        const filteredList = state.divFilter === 'all' ?
                             DIVISION_PROBLEMS :
                             DIVISION_PROBLEMS.filter(item => item.groupFilter === state.divFilter);

        const d = filteredList[state.currentDivIndex] || filteredList[0] || DIVISION_PROBLEMS[0];
        const isSolved = progress.solvedDivision.includes(d.id);

        const currentRound = state.distributedRounds;
        const totalRounds = d.each;
        const distributedCount = currentRound * d.groups;
        const remainingInPool = d.total - distributedCount;

        return `
            <!-- Sub-Filter Bar -->
            <div class="wpl-filter-bar">
                <span style="font-weight:900; color:#fef08a; font-size:0.92rem; margin-left:6px;">تصنيف مسائل القسمة:</span>
                <button class="wpl-filter-chip ${state.divFilter === 'all' ? 'is-active' : ''}" data-wpl-action="set-div-filter" data-wpl-val="all">
                    الكل (${DIVISION_PROBLEMS.length} مسألة)
                </button>
                <button class="wpl-filter-chip ${state.divFilter === '3-4' ? 'is-active' : ''}" data-wpl-action="set-div-filter" data-wpl-val="3-4">
                    توزيع على ٣ و ٤ مجموعات
                </button>
                <button class="wpl-filter-chip ${state.divFilter === '5-6' ? 'is-active' : ''}" data-wpl-action="set-div-filter" data-wpl-val="5-6">
                    توزيع على ٥ و ٦ مجموعات
                </button>
                <button class="wpl-filter-chip ${state.divFilter === '7-9' ? 'is-active' : ''}" data-wpl-action="set-div-filter" data-wpl-val="7-9">
                    توزيع على ٧ و ٨ و ٩ مجموعات
                </button>
                <button class="wpl-filter-chip ${state.divFilter === 'remainder' ? 'is-active' : ''}" data-wpl-action="set-div-filter" data-wpl-val="remainder" style="border-color:#fb7185; color:#fca5a5;">
                    ⚠️ مسائل القسمة مع باقٍ (مميزة!)
                </button>
            </div>

            <!-- Problem Selector Chips -->
            <div class="wpl-problem-selector">
                ${filteredList.map((item, idx) => `
                    <button class="wpl-p-chip ${idx === state.currentDivIndex ? 'is-active' : ''} ${progress.solvedDivision.includes(item.id) ? 'is-solved' : ''}"
                        data-wpl-action="select-div" data-wpl-val="${idx}">
                        <span>${item.icon} ${item.title}</span>
                    </button>
                `).join('')}
            </div>

            <!-- Main Split Card -->
            <div class="wpl-main-card">
                <!-- Left: Story & Explanation -->
                <div class="wpl-story-panel">
                    <div class="wpl-story-header">
                        <span class="wpl-story-tag" style="background:rgba(236,72,153,0.15); border-color:rgba(236,72,153,0.4); color:#f472b6;">
                            ➗ مفهوم القسمة: التوزيع العادل بالتساوي
                        </span>
                        <button class="wpl-audio-btn" data-wpl-action="speak-problem">
                            <span>🔊 استمعي للمسألة يا ميرنا</span>
                        </button>
                    </div>

                    <h3 class="wpl-story-title">${d.icon} ${d.title}</h3>

                    <div class="wpl-story-box">
                        ${d.highlightedHtml}
                    </div>

                    <!-- Crystal Clear Rule Box -->
                    <div style="background:linear-gradient(135deg, rgba(99,102,241,0.2), rgba(168,85,247,0.2)); border:1.5px solid #818cf8; border-radius:16px; padding:14px 18px;">
                        <div style="color:#fef08a; font-weight:900; margin-bottom:6px; display:flex; align-items:center; gap:8px;">
                            <span>💡 سر استنتاج القسمة يا ميرنا:</span>
                        </div>
                        <div style="color:#e0e7ff; font-size:0.95rem; line-height:1.7;">
                            نعرف هنا العدد الكلي وعدد المجموعات المتساوية، ونبحث عن نصيب المجموعة؛ لذلك نقسم. إذا عرفنا نصيب المجموعة وعدد المجموعات وأردنا الكل فسنضرب. فكّري في المجهول لا في كلمة واحدة!
                        </div>
                    </div>

                    <!-- Given & Question -->
                    <div style="background:rgba(15,23,42,0.6); border-radius:14px; padding:12px 16px; font-size:0.95rem;">
                        <ul style="margin:0 0 6px 0; padding-right:18px;">
                            ${d.given.map(g => `<li>${g}</li>`).join('')}
                        </ul>
                        <div><strong>المطلوب:</strong> <span style="color:#fef08a; font-weight:800;">${d.question}</span></div>
                    </div>

                    <!-- Check Equation Preview -->
                    <div style="background:rgba(16,185,129,0.15); border:1.5px solid #10b981; border-radius:14px; padding:12px 16px; color:#6ee7b7; font-weight:800; font-size:0.95rem;">
                        ${guideSolved ? d.checkStep : 'جرّبي الحل أولاً؛ ثم اختبري: المقسوم عليه × الناتج + الباقي = المقسوم. يجب أن يكون الباقي أصغر من المقسوم عليه.'}
                    </div>
                </div>

                <!-- Right: 3D Interactive Division Stage -->
                <div class="wpl-sim-panel">
                    <div class="wpl-stage-3d-wrapper">
                        <!-- Step Distribution Banner -->
                        <div class="wpl-dist-step-banner">
                            <div class="wpl-dist-header-row">
                                <span class="wpl-dist-round-pill">
                                    <span>الجولة الحالية: ${currentRound} من ${totalRounds}</span>
                                </span>
                                <span style="font-size:0.88rem; color:#94a3b8;">
                                    تم توزيع: <strong style="color:#4ade80;">${distributedCount}</strong> / المتبقي بالصندوق: <strong style="color:#f59e0b;">${remainingInPool}</strong>
                                </span>
                            </div>

                            <div class="wpl-dist-status-text">
                                ${currentRound === 0 ?
                                    `📦 الصندوق يحتوي على ${d.total} ${d.unit}. الأطباق فارغة تماماً. يمكنكِ التوزيع حبة بحبة بالزر أدناه، واستنتاج الجملة الحسابية في الأسفل!` :
                                  currentRound < totalRounds ?
                                    `🖐️ الجولة ${currentRound}: وضعنا حبة واحدة في كل ${d.groupName}. أصبح في كل واحدة ${currentRound} ${d.unit}. وبقي بالصندوق ${remainingInPool}!` :
                                    `🎉 رائع يا ميرنا! اكتمل التوزيع العادل بالتساوي! كل ${d.groupName} حصل على ${d.each} ${d.unit}!`
                                }
                            </div>

                            <!-- Live Distribution Buttons -->
                            <div class="wpl-dist-controls-row">
                                <button class="wpl-dist-btn wpl-dist-btn-step" data-wpl-action="dist-step" ${currentRound >= totalRounds ? 'disabled' : ''}>
                                    <span>🖐️ وزّعي جولة واحدة (+١ لكل مجموعة)</span>
                                </button>
                                <button class="wpl-dist-btn wpl-dist-btn-auto" data-wpl-action="dist-auto">
                                    <span>⚡ توزيع تلقائي سلس</span>
                                </button>
                                <button class="wpl-dist-btn wpl-dist-btn-reset" data-wpl-action="dist-reset">
                                    <span>🔄 إرجاع للصندوق</span>
                                </button>
                            </div>
                        </div>

                        <!-- 3D Division Trays -->
                        <div class="wpl-division-lab">
                            <!-- Source Pool -->
                            <div class="wpl-div-tray-pool">
                                <div style="font-size:0.88rem; color:#fde047; font-weight:800; display:flex; justify-content:space-between; width:100%;">
                                    <span>📦 الصندوق الرئيسي (المقسوم الكلي)</span>
                                    <span>${remainingInPool} متبقية</span>
                                </div>
                                <div class="wpl-pool-items">
                                    ${remainingInPool === 0 ?
                                        '<span style="color:#94a3b8; font-size:0.95rem;">فارغ تماماً! تم التوزيع بالكامل بنجاح 🌟</span>' :
                                        Array.from({ length: Math.min(remainingInPool, 36) }).map(() => d.itemIcon).join(' ')
                                    }
                                </div>
                            </div>

                            <!-- Destination groups / baskets -->
                            <div class="wpl-div-groups-grid" style="grid-template-columns: repeat(${Math.min(d.groups, 5)}, 1fr);">
                                ${Array.from({ length: d.groups }).map((_, idx) => `
                                    <div class="wpl-group-basket">
                                        <div class="wpl-basket-slot">${d.groupIcon}</div>
                                        <div class="wpl-basket-items">
                                            ${currentRound === 0 ?
                                                '<span style="color:#64748b; font-size:0.8rem;">(فارغ)</span>' :
                                                Array.from({ length: currentRound }).map(() => d.itemIcon).join('')
                                            }
                                        </div>
                                        <div class="wpl-basket-count">${currentRound} ${d.unit}</div>
                                    </div>
                                `).join('')}
                            </div>

                            <!-- Remainder Box -->
                            ${d.remainder > 0 && currentRound === totalRounds ? `
                                <div class="wpl-remainder-box">
                                    <div style="display:flex; align-items:center; gap:8px;">
                                        <span class="wpl-remainder-badge">⚠️ مفهوم الباقي (الريمندر)</span>
                                        <span style="font-size:0.9rem; color:#fecdd3; font-weight:700;">
                                            بقي في الصندوق ${d.remainder} ${d.itemIcon} لأنها لا تكفي لتوزيع عادل!
                                        </span>
                                    </div>
                                    <div class="wpl-remainder-items">
                                        ${Array.from({ length: d.remainder }).map(() => d.itemIcon).join(' ')}
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                    </div>

                    ${renderEquationBuilderBox(d)}
                </div>
            </div>
        `;
    }

    // ── COMMON EQUATION BUILDER BOX ────────────────────────────────
    function renderEquationBuilderBox(p) {
        return `
            <div class="wpl-solver-box">
                ${p.id === 'tb_race' ? `<label class="wpc-field">أولاً: أيهما أبطأ؟<select data-wpl-input="comparison" aria-label="أيهما أبطأ؟"><option value="">اختاري</option><option value="horse" ${comparisonAnswer === 'horse' ? 'selected' : ''}>الحصان</option><option value="gazelle" ${comparisonAnswer === 'gazelle' ? 'selected' : ''}>الغزال</option></select></label>` : ''}
                <div class="wpl-equation-builder-container">
                    <div class="wpl-equation-builder-title">
                        <span>✍️ استنتجي العملية واكتبي الجملة العددية بنفسكِ:</span>
                    </div>

                    <div class="wpl-equation-builder-row">
                        <!-- Slot 1: Number 1 -->
                        <button class="wpl-eq-slot ${state.eqSlot === 'num1' ? 'is-active' : ''} ${state.eqNum1 ? 'has-val' : ''}"
                            data-wpl-action="focus-eq-slot" data-wpl-val="num1">
                            <span class="wpl-eq-slot-label">العدد الأول</span>
                            <span class="wpl-eq-slot-val">${state.eqNum1 || '؟'}</span>
                        </button>

                        <!-- Slot 2: Operation -->
                        <button class="wpl-eq-slot slot-op ${state.eqSlot === 'op' ? 'is-active' : ''} ${state.eqOp ? 'has-val' : ''}"
                            data-wpl-action="focus-eq-slot" data-wpl-val="op">
                            <span class="wpl-eq-slot-label">العملية</span>
                            <span class="wpl-eq-slot-val">${state.eqOp || '؟'}</span>
                        </button>

                        <!-- Slot 3: Number 2 -->
                        <button class="wpl-eq-slot ${state.eqSlot === 'num2' ? 'is-active' : ''} ${state.eqNum2 ? 'has-val' : ''}"
                            data-wpl-action="focus-eq-slot" data-wpl-val="num2">
                            <span class="wpl-eq-slot-label">العدد الثاني</span>
                            <span class="wpl-eq-slot-val">${state.eqNum2 || '؟'}</span>
                        </button>

                        <div class="wpl-eq-equals">=</div>

                        <!-- Slot 4: Result -->
                        <button class="wpl-eq-slot ${state.eqSlot === 'res' ? 'is-active' : ''} ${state.eqRes ? 'has-val' : ''}"
                            data-wpl-action="focus-eq-slot" data-wpl-val="res">
                            <span class="wpl-eq-slot-label">الناتج</span>
                            <span class="wpl-eq-slot-val">${state.eqRes || '؟'}</span>
                        </button>
                    </div>
                </div>
                ${p.op === '÷' ? `<button class="wpl-eq-slot ${state.eqSlot === 'remainder' ? 'is-active' : ''}" data-wpl-action="focus-eq-slot" data-wpl-val="remainder"><span class="wpl-eq-slot-label">الباقي — اكتبي ٠ إذا لم يبقَ شيء</span><span class="wpl-eq-slot-val">${eqRemainder || '؟'}</span></button>` : ''}

                <!-- Dedicated Operation Keys Row -->
                <div class="wpl-op-keys-row">
                    <button class="wpl-op-key op-add ${state.eqOp === '+' ? 'is-selected' : ''}" data-wpl-action="set-eq-op" data-wpl-val="+">
                        <span class="op-sym">➕</span>
                        <span class="op-txt">جمع (+)</span>
                    </button>
                    <button class="wpl-op-key op-sub ${state.eqOp === '-' ? 'is-selected' : ''}" data-wpl-action="set-eq-op" data-wpl-val="-">
                        <span class="op-sym">➖</span>
                        <span class="op-txt">طرح (-)</span>
                    </button>
                    ${operationEnabled('×') ? `<button class="wpl-op-key op-mul ${state.eqOp === '×' ? 'is-selected' : ''}" data-wpl-action="set-eq-op" data-wpl-val="×">
                        <span class="op-sym">✖️</span>
                        <span class="op-txt">ضرب (×)</span>
                    </button>` : ''}
                    ${operationEnabled('÷') ? `<button class="wpl-op-key op-div ${state.eqOp === '÷' ? 'is-selected' : ''}" data-wpl-action="set-eq-op" data-wpl-val="÷">
                        <span class="op-sym">➗</span>
                        <span class="op-txt">قسمة (÷)</span>
                    </button>` : ''}
                </div>

                <!-- Feedback Banner -->
                ${state.feedback ? `
                    <div class="wpl-feedback ${state.feedback.type}" role="status" aria-live="polite">
                        <span>${state.feedback.text}</span>
                    </div>
                ` : ''}

                <!-- Keypad -->
                <div class="wpl-keypad">
                    <button class="wpl-key" data-wpl-action="key" data-wpl-val="1">1</button>
                    <button class="wpl-key" data-wpl-action="key" data-wpl-val="2">2</button>
                    <button class="wpl-key" data-wpl-action="key" data-wpl-val="3">3</button>
                    <button class="wpl-key" data-wpl-action="key" data-wpl-val="4">4</button>
                    <button class="wpl-key" data-wpl-action="key" data-wpl-val="5">5</button>
                    <button class="wpl-key" data-wpl-action="key" data-wpl-val="6">6</button>
                    <button class="wpl-key" data-wpl-action="key" data-wpl-val="7">7</button>
                    <button class="wpl-key" data-wpl-action="key" data-wpl-val="8">8</button>
                    <button class="wpl-key" data-wpl-action="key" data-wpl-val="9">9</button>
                    <button class="wpl-key" data-wpl-action="key" data-wpl-val="0">0</button>
                    <button class="wpl-key key-clear" data-wpl-action="key-clear">⌫ مسح</button>
                    <button class="wpl-key key-clear" data-wpl-action="key-reset-all" style="background:rgba(239,68,68,0.25); font-size:0.8rem;">🔄 مسح الكل</button>
                    <button class="wpl-key key-next" data-wpl-action="key-next-slot" style="grid-column: span 3;">الخانة التالية ➔</button>
                    <button class="wpl-key key-submit" data-wpl-action="submit-full-equation">
                        <span>🚀 تحققي من جملتكِ العددية والناتج</span>
                    </button>
                </div>
            </div>
        `;
    }

    // ── MODE 4: INFINITE SCENARIO STUDIO ───────────────────────────
    function renderStudioMode() {
        const each = Math.floor(state.studioTotal / state.studioGroups);
        const rem = state.studioTotal % state.studioGroups;

        const itemsList = [
            { icon: '🧁', name: 'كب كيك' },
            { icon: '🍎', name: 'تفاح' },
            { icon: '📚', name: 'كتب' },
            { icon: '🎈', name: 'بالونات' },
            { icon: '🌸', name: 'ورود' },
            { icon: '🍪', name: 'بسكويت' },
            { icon: '🚗', name: 'سيارات' },
            { icon: '⭐', name: 'نجوم' }
        ];

        const presetTotals = [12, 15, 16, 18, 20, 24, 28, 30, 32, 35, 36, 40, 42, 45, 48, 54];

        return `
            <div class="wpl-studio-box">
                <div class="wpl-studio-title-row">
                    <div>
                        <h3 style="margin:0 0 6px 0; color:#f472b6; font-size:1.4rem; font-weight:900;">
                            🎨 مُخْتَبَرُ ابْتِكارِ المَسائِل اللّانِهائِيّ
                        </h3>
                        <p style="margin:0; color:#cbd5e1; font-size:0.95rem;">
                            يا ميرنا! اختاري نوع الشيء المفضل لديكِ، وحددي العدد الكلي وعدد المجموعات، وسيقوم المختبر بصنع مسألة كلامية جديدة لكِ مع المحاكاة ثلاثية الأبعاد!
                        </p>
                    </div>
                </div>

                <div class="wpl-studio-grid">
                    <div class="wpl-studio-card">
                        <div class="wpl-studio-card-title">
                            <span>١. اختاري ما تريدين توزيعه:</span>
                        </div>
                        <div class="wpl-studio-item-grid">
                            ${itemsList.map(item => `
                                <button class="wpl-item-choice-btn ${state.studioItem === item.icon ? 'is-active' : ''}"
                                    data-wpl-action="studio-set-item" data-wpl-val="${item.icon}" data-wpl-name="${item.name}">
                                    <span>${item.icon}</span>
                                    <span class="label">${item.name}</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>

                    <div class="wpl-studio-card">
                        <div class="wpl-studio-card-title">
                            <span>٢. العدد الكلي المراد توزيعه:</span>
                        </div>
                        <div class="wpl-stepper-control">
                            <button class="wpl-stepper-btn" data-wpl-action="studio-step-total" data-wpl-val="-1">-</button>
                            <span class="wpl-stepper-val">${state.studioTotal}</span>
                            <button class="wpl-stepper-btn" data-wpl-action="studio-step-total" data-wpl-val="1">+</button>
                        </div>
                        <div style="font-size:0.8rem; color:#94a3b8; text-align:center;">اختيارات سريعة جاهزة:</div>
                        <div class="wpl-studio-presets-row">
                            ${presetTotals.map(t => `
                                <button class="wpl-preset-chip ${state.studioTotal === t ? 'is-active' : ''}"
                                    data-wpl-action="studio-set-total" data-wpl-val="${t}">
                                    ${t}
                                </button>
                            `).join('')}
                        </div>
                    </div>

                    <div class="wpl-studio-card">
                        <div class="wpl-studio-card-title">
                            <span>٣. عدد المجموعات أو الأطفال:</span>
                        </div>
                        <div class="wpl-stepper-control">
                            <button class="wpl-stepper-btn" data-wpl-action="studio-step-groups" data-wpl-val="-1">-</button>
                            <span class="wpl-stepper-val">${state.studioGroups}</span>
                            <button class="wpl-stepper-btn" data-wpl-action="studio-step-groups" data-wpl-val="1">+</button>
                        </div>
                        <div style="font-size:0.85rem; color:#cbd5e1; text-align:center; margin-top:8px;">
                            ${state.studioGroups} مجموعات متساوية
                        </div>
                    </div>
                </div>

                <div style="background:rgba(15,23,42,0.8); border:2px solid #818cf8; border-radius:18px; padding:18px; margin-bottom:18px;">
                    <div style="color:#fef08a; font-weight:900; margin-bottom:6px; font-size:1.1rem;">
                        📜 نص المسألة التي ابتكرتها ميرنا:
                    </div>
                    <div style="color:#f8fafc; font-size:1.05rem; line-height:1.8;">
                        «اشترت البطلة ميرنا <strong style="color:#38bdf8;">${state.studioTotal} ${state.studioItemName} ${state.studioItem}</strong>، وأرادت توزيعها <strong style="color:#f472b6;">بالتساوي على ${state.studioGroups} من صديقاتها</strong>. كم ${state.studioItemName} سيكون نصيب كل صديقة؟»
                    </div>
                    <div style="margin-top:10px; color:#4ade80; font-weight:800; font-size:1rem;">
                        معادلة القسمة: ${state.studioTotal} ÷ ${state.studioGroups} = ${each} ${rem > 0 ? `(ويتبقى ${rem})` : ''}
                    </div>
                </div>

                <button class="wpl-studio-generate-btn" data-wpl-action="studio-launch">
                    <span>🚀 انقلي هذه المسألة إلى مختبر التوزيع 3D الآن!</span>
                </button>
            </div>
        `;
    }

    // ── MODE 5: MENTAL MATH ────────────────────────────────────────
    function renderMentalMode() {
        const m = MENTAL_MATH[state.currentMentalIndex];
        return `<section class="wpc-question"><h3>🧠 أحسب أولاً ثم أتحقق</h3><p>مشاهدة الحل ليست حلّاً مستقلاً. تبقى هذه محطة تدريب، والإتقان يُقاس في خريطة الفهم.</p><div class="wpl-problem-selector">${MENTAL_MATH.map((item, i) => `<button class="wpl-p-chip ${i === state.currentMentalIndex ? 'is-active' : ''}" data-wpl-action="select-mental" data-wpl-val="${i}">${i + 1}${progress.solvedMental.includes(i) ? ' ✓' : ''}</button>`).join('')}</div><p class="wpl-mental-eq">${m.q}</p><label class="wpc-field">إجابتي<input data-wpl-input="mental" inputmode="numeric" maxlength="6" value="${mentalDraft}" ${mentalAnswered ? 'disabled' : ''}></label><div class="wpc-tools"><button class="wpl-action-btn" data-wpl-action="solve-mental" data-wpl-val="${state.currentMentalIndex}" ${mentalAnswered ? 'disabled' : ''}>تحققي من إجابتي</button><button data-wpl-action="mental-hint">أحتاج شرحاً (تدريب بمساعدة)</button></div>${mentalHint ? `<p class="wpc-note">${m.hint}</p>` : ''}<p role="status" aria-live="polite">${mentalFeedback}</p></section>`;
    }

    // ── MODE 6: OPERATION DETECTIVE ────────────────────────────────
    function renderDetectiveMode() {
        if (!DETECTIVE_INDICES.includes(state.currentDetIndex)) state.currentDetIndex = DETECTIVE_INDICES[0];
        const q = DETECTIVE_QUESTIONS[state.currentDetIndex];

        return `
            <div style="max-width:850px; margin:0 auto; background:linear-gradient(135deg, rgba(30,27,75,0.95), rgba(15,23,42,0.95)); border:2px solid #ec4899; border-radius:24px; padding:24px; box-shadow:0 12px 30px rgba(236,72,153,0.25);">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; flex-wrap:wrap; gap:8px;">
                    <span style="background:rgba(236,72,153,0.2); border:1px solid #ec4899; border-radius:999px; padding:4px 14px; color:#f472b6; font-weight:900;">
                        🕵️‍♀️ مُحققة العمليات الحسابية
                    </span>
                    <span style="color:#fef08a; font-weight:900;">
                        قصص الجمع والطرح: ${currentDetectiveScore()} / ${DETECTIVE_INDICES.length} ⭐
                    </span>
                </div>

                <div style="background:rgba(15,23,42,0.7); border-radius:18px; padding:18px; margin-bottom:18px; font-size:1.15rem; line-height:1.8; color:#f8fafc; border:1px solid rgba(255,255,255,0.12);">
                    ${q.story}
                </div>

                <div style="text-align:center; font-weight:900; color:#cbd5e1; margin-bottom:14px; font-size:1.05rem;">
                    ما هي العملية الحسابية الصحيحة لحل هذه المسألة؟
                </div>

                <div class="wpl-detective-choices" ${detAnswered ? 'inert' : ''}>
                    <button class="wpl-key" data-wpl-action="choose-op" data-wpl-val="+" style="font-size:1.4rem; padding:16px; background:#0284c7;">➕ جمع</button>
                    <button class="wpl-key" data-wpl-action="choose-op" data-wpl-val="-" style="font-size:1.4rem; padding:16px; background:#e11d48;">➖ طرح</button>
                    ${operationEnabled('×') ? '<button class="wpl-key" data-wpl-action="choose-op" data-wpl-val="×" style="font-size:1.4rem; padding:16px; background:#d97706;">✖️ ضرب</button>' : ''}
                    ${operationEnabled('÷') ? '<button class="wpl-key" data-wpl-action="choose-op" data-wpl-val="÷" style="font-size:1.4rem; padding:16px; background:#9333ea;">➗ قسمة</button>' : ''}
                </div>

                ${state.feedback ? `
                    <div class="wpl-feedback ${state.feedback.type}" role="status" aria-live="polite" style="margin-top:14px;">
                        <span>${state.feedback.text}</span>
                    </div>
                ` : ''}
                ${detAnswered ? '<button class="wpl-action-btn" data-wpl-action="next-detective">القصة التالية ←</button>' : ''}
            </div>
        `;
    }

    // ── 3D DIORAMA RENDERERS ───────────────────────────────────────
    function renderDiorama(p) {
        if (p.diorama === 'carousel') {
            return `
                <div class="wpl-carousel-3d" id="wpl-active-diorama">
                    <div class="wpl-carousel-top">🎠✨</div>
                    <div class="wpl-carousel-center-pole"></div>
                    <div class="wpl-carousel-horse wpl-horse-1">🐎</div>
                    <div class="wpl-carousel-horse wpl-horse-2">🎠</div>
                    <div class="wpl-carousel-horse wpl-horse-3">🦄</div>
                    <div class="wpl-carousel-horse wpl-horse-4">🐎</div>
                    <div class="wpl-carousel-horse wpl-horse-5">🎠</div>
                    <div class="wpl-carousel-base"></div>
                </div>
            `;
        }

        if (p.diorama === 'racetrack') {
            return `
                <div class="wpl-track-3d">
                    <div class="wpl-runner-lane">
                        <div class="wpl-lane-header">
                            <span style="color:#34d399;">🦌 سرعة الغزال</span>
                            <span style="color:#34d399;">٩٠٠٠ م / ساعة</span>
                        </div>
                        <div class="wpl-lane-track">
                            <div class="wpl-lane-bar wpl-bar-gazelle">
                                <span class="wpl-runner-avatar">🦌💨</span>
                            </div>
                        </div>
                    </div>

                    <div class="wpl-runner-lane">
                        <div class="wpl-lane-header">
                            <span style="color:#fbbf24;">🐎 سرعة الحصان</span>
                            <span style="color:#fbbf24;">٧٠٠٠ م / ساعة</span>
                        </div>
                        <div class="wpl-lane-track">
                            <div class="wpl-lane-bar wpl-bar-horse">
                                <span class="wpl-runner-avatar">🐎💨</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        if (p.diorama === 'airplane') {
            return `
                <div class="wpl-plane-3d-scene">
                    <div class="wpl-plane-flight">✈️</div>
                    <div class="wpl-tickets-row">
                        <div class="wpl-ticket-card">
                            <div class="wpl-ticket-label">تذكرة الأب 👨</div>
                            <div class="wpl-ticket-price">٦٧٤٠ ل.س</div>
                        </div>
                        <div class="wpl-ticket-card">
                            <div class="wpl-ticket-label">تذكرة الرضيع 👶</div>
                            <div class="wpl-ticket-price">١٨١٠ ل.س</div>
                        </div>
                    </div>
                </div>
            `;
        }

        if (p.diorama === 'truck') {
            return `
                <div class="wpl-truck-scene">
                    <div class="wpl-weighbridge-display">
                        <span>⚖️</span>
                        <span>٥٦٤٠ كغ</span>
                    </div>
                    <div class="wpl-truck-graphic">
                        🚚
                        <span class="wpl-crates-stack">📦📦</span>
                    </div>
                </div>
            `;
        }

        if (p.diorama === 'diver') {
            return `
                <div class="wpl-underwater-scene">
                    <div class="wpl-depth-badge">العمق الجديد: ${guideSolved ? '٢٦٠٠ م' : '؟'}</div>
                    <div class="wpl-diver-icon" style="top:35%;">🤿📸</div>
                    <div class="wpl-coral-bed">
                        <span>🪸</span>
                        <span>🐠</span>
                        <span>🪸</span>
                        <span>🐡</span>
                        <span>🪸</span>
                    </div>
                </div>
            `;
        }

        if (p.diorama === 'reserve') {
            return `
                <div class="wpl-reserve-scene">
                    <div class="wpl-reserve-animals">
                        <span>🌳</span>
                        <span>🦌</span>
                        <span>🦌</span>
                        <span>🦌</span>
                        <span>🌳</span>
                    </div>
                </div>
            `;
        }

        return '';
    }

    function renderExtraDiorama(p) {
        if (p.diorama === 'orchard') {
            return `
                <div class="wpl-orchard-scene">
                    <div class="wpl-scene-visual">🌳🫒🌳</div>
                    <div class="wpl-scene-banner">
                        الأشجار القديمة: ٣٤٥٠ • الأشجار الجديدة: ٥٥٠
                    </div>
                </div>
            `;
        }
        if (p.diorama === 'honey') {
            return `
                <div class="wpl-honey-scene">
                    <div class="wpl-scene-visual">🐝🍯🐝</div>
                    <div class="wpl-scene-banner">
                        الخلية الأولى: ٨٥٠٠ غ • الخلية الثانية: ٦٢٠٠ غ
                    </div>
                </div>
            `;
        }
        if (p.diorama === 'marathon') {
            return `
                <div class="wpl-marathon-scene">
                    <div class="wpl-scene-visual">🚴‍♀️💨🏁</div>
                    <div class="wpl-scene-banner">
                        المضمار الكلي: ٥٠٠٠ م • المقطوع: ٣٢٠٠ م
                    </div>
                </div>
            `;
        }
        if (p.diorama === 'reading') {
            return `
                <div class="wpl-reading-scene">
                    <div class="wpl-scene-visual">📖✨📚</div>
                    <div class="wpl-scene-banner">
                        الصيف: ١٢٥٠ صفحة • الشتاء: ١٤٥٠ صفحة
                    </div>
                </div>
            `;
        }
        if (p.diorama === 'charity') {
            return `
                <div class="wpl-charity-scene">
                    <div class="wpl-scene-visual">🎒🤝🎁</div>
                    <div class="wpl-scene-banner">
                        الكلي: ٩٥٠٠ حقيبة • الموزع: ٧١٠٠ حقيبة
                    </div>
                </div>
            `;
        }
        if (p.diorama === 'dairy') {
            return `
                <div class="wpl-dairy-scene">
                    <div class="wpl-scene-visual">🥛🐄🌾</div>
                    <div class="wpl-scene-banner">
                        الصباح: ٤٣٠٠ لتر • المساء: ٣٩٠٠ لتر
                    </div>
                </div>
            `;
        }
        return '';
    }

    // ── CHEATSHEET MODAL ───────────────────────────────────────────
    function renderCheatsheetModal() {
        return `
            <div class="wpl-modal-backdrop" data-wpl-action="close-cheatsheet">
                <div class="wpl-modal-content" role="dialog" aria-modal="true" aria-labelledby="wpl-guide-title">
                    <div class="wpl-modal-header">
                        <h3 class="wpl-modal-title" id="wpl-guide-title">
                            <span>🧭 أفهم العلاقة والمجهول</span>
                        </h3>
                        <button class="wpl-close-btn" data-wpl-action="close-cheatsheet">✕</button>
                    </div>

                    <p class="wpc-note">
                        حددي المعلوم والمجهول، لا كلمة واحدة!
                        بقي ٢٠٠ بعد إنفاق ٣٠٠: المبلغ الأصلي ٢٠٠ + ٣٠٠.
                        معها ٥٠٠ وأنفقت ٣٠٠: الباقي ٥٠٠ − ٣٠٠.
                    </p>
                    <div class="wpl-rules-table">
                        <!-- الجمع -->
                        <div class="wpl-rule-row" style="border-right: 4px solid #38bdf8;">
                            <div class="wpl-rule-header" style="color:#38bdf8;">
                                <span>➕ متى نجمع؟ (عملية الجمع)</span>
                            </div>
                            <div style="color:#e2e8f0; font-size:0.95rem; margin-bottom:8px;">
                                نجمع عندما نريد <strong>ضم الأشياء ومعرفة المجموع الكلي</strong>!
                            </div>
                            <div class="wpl-rule-keywords">
                                <span class="wpl-kw-chip">جزء + جزء = كل</span>
                                <span class="wpl-kw-chip">أصغر + فرق = أكبر</span>
                                <span class="wpl-kw-chip">باقٍ + منفق = مبلغ أصلي</span>
                            </div>
                        </div>

                        <!-- الطرح -->
                        <div class="wpl-rule-row" style="border-right: 4px solid #f43f5e;">
                            <div class="wpl-rule-header" style="color:#f43f5e;">
                                <span>➖ متى نطرح؟ (عملية الطرح)</span>
                            </div>
                            <div style="color:#e2e8f0; font-size:0.95rem; margin-bottom:8px;">
                                نطرح للمقارنة ومعرفة <strong>الفارق أو ما تبقى</strong>!
                            </div>
                            <div class="wpl-rule-keywords">
                                <span class="wpl-kw-chip">كل − جزء معلوم = جزء مجهول</span>
                                <span class="wpl-kw-chip">أكبر − أصغر = فرق</span>
                                <span class="wpl-kw-chip">أكبر − فرق = أصغر</span>
                            </div>
                        </div>

                        <!-- القسمة -->
                        ${operationEnabled('÷') ? `<div class="wpl-rule-row" style="border-right: 4px solid #ec4899;">
                            <div class="wpl-rule-header" style="color:#ec4899;">
                                <span>➗ متى نقسم؟ (عملية القسمة)</span>
                            </div>
                            <div style="color:#e2e8f0; font-size:0.95rem; margin-bottom:8px;">
                                نقسم عندما نعرف <strong>الكل</strong> ونبحث عن <strong>نصيب المجموعة أو عدد المجموعات المتساوية</strong>.
                            </div>
                            <div class="wpl-rule-keywords">
                                <span class="wpl-kw-chip">كل ÷ عدد المجموعات = نصيب المجموعة</span>
                                <span class="wpl-kw-chip">كل ÷ نصيب المجموعة = عدد المجموعات</span>
                                <span class="wpl-kw-chip">الباقي أصغر من المقسوم عليه</span>
                            </div>
                        </div>` : ''}

                        <!-- الضرب -->
                        ${operationEnabled('×') ? `<div class="wpl-rule-row" style="border-right: 4px solid #f59e0b;">
                            <div class="wpl-rule-header" style="color:#f59e0b;">
                                <span>✖️ متى نضرب؟ (عملية الضرب)</span>
                            </div>
                            <div style="color:#e2e8f0; font-size:0.95rem; margin-bottom:8px;">
                                نضرب عندما يتكرر <strong>نفس العدد عدة مرات (جمع متكرر)</strong>!
                            </div>
                            <div class="wpl-rule-keywords">
                                <span class="wpl-kw-chip">عدد المجموعات × نصيب المجموعة = الكل</span>
                            </div>
                        </div>` : ''}
                    </div>

                    <div style="text-align:center; margin-top:20px;">
                        <button class="wpl-action-btn" data-wpl-action="close-cheatsheet" style="padding:10px 28px;">
                            فهمتُ القواعد تماماً يا أستاذ! 👍
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // ── CLICK HANDLER & LOGIC ──────────────────────────────────────
    function onClick(event) {
        if (WordProblemsCoach.handleClick(event, render)) return;
        const btn = event.target.closest('[data-wpl-action]');
        if (!btn || !container || !container.contains(btn)) return;

        const action = btn.dataset.wplAction;
        const val = btn.dataset.wplVal;
        if (WordProblemsCoach.isExamActive() && action !== 'exit') return;
        if (btn.classList.contains('wpl-modal-backdrop') && event.target !== btn) return;
        if (!operationEnabled('÷') && (['select-div', 'set-div-filter'].includes(action) || action.startsWith('dist-') || action.startsWith('studio-'))) return;

        if (action === 'exit') {
            app.exitWordProblems();
        } else if (action === 'set-mode') {
            if (!AVAILABLE_MODES.includes(val)) return;
            if (state.mode === 'journey' && val !== 'journey') WordProblemsCoach.cleanup();
            state.mode = val;
            detAnswered = false;
            resetEquationState();
            state.distributedRounds = 0;
            if (state.autoDistributeTimer) clearInterval(state.autoDistributeTimer);
            render();
        } else if (action === 'select-tb') {
            state.currentTbIndex = Number(val);
            resetEquationState();
            render();
            speak(TEXTBOOK_PROBLEMS[state.currentTbIndex].title);
        } else if (action === 'select-extra') {
            state.currentExtraIndex = Number(val);
            resetEquationState();
            render();
            speak(EXTRA_STORY_PROBLEMS[state.currentExtraIndex].title);
        } else if (action === 'select-div') {
            state.currentDivIndex = Number(val);
            resetEquationState();
            state.distributedRounds = 0;
            if (state.autoDistributeTimer) clearInterval(state.autoDistributeTimer);
            render();
            const filteredList = state.divFilter === 'all' ?
                                 DIVISION_PROBLEMS :
                                 DIVISION_PROBLEMS.filter(item => item.groupFilter === state.divFilter);
            const currentItem = filteredList[state.currentDivIndex] || DIVISION_PROBLEMS[0];
            speak(currentItem.title);
        } else if (action === 'set-div-filter') {
            state.divFilter = val;
            state.currentDivIndex = 0;
            resetEquationState();
            state.distributedRounds = 0;
            if (state.autoDistributeTimer) clearInterval(state.autoDistributeTimer);
            render();
        } else if (action === 'set-step') {
            state.activeStep = Number(val);
            render();
        } else if (action === 'speak-problem') {
            let currentItem;
            if (state.mode === 'textbook') currentItem = TEXTBOOK_PROBLEMS[state.currentTbIndex];
            else if (state.mode === 'extra') currentItem = EXTRA_STORY_PROBLEMS[state.currentExtraIndex];
            else if (state.mode === 'division') {
                const filteredList = state.divFilter === 'all' ?
                                     DIVISION_PROBLEMS :
                                     DIVISION_PROBLEMS.filter(item => item.groupFilter === state.divFilter);
                currentItem = filteredList[state.currentDivIndex] || DIVISION_PROBLEMS[0];
            }
            if (currentItem) speak(currentItem.text);
        } else if (action === 'dist-step') {
            handleDistributionStep();
        } else if (action === 'dist-auto') {
            handleDistributionAuto();
        } else if (action === 'dist-reset') {
            if (state.autoDistributeTimer) clearInterval(state.autoDistributeTimer);
            state.distributedRounds = 0;
            state.feedback = null;
            render();
        }

        // Equation Builder Actions
        else if (action === 'focus-eq-slot') {
            state.eqSlot = val;
            render();
        } else if (action === 'set-eq-op') {
            if (!operationEnabled(val)) return;
            state.eqOp = val;
            // Auto advance from num1 or op to num2
            if (state.eqSlot === 'num1' || state.eqSlot === 'op') {
                state.eqSlot = 'num2';
            }
            const opNames = { '+': 'الجمع', '-': 'الطرح', '×': 'الضرب', '÷': 'القسمة' };
            speak(`اخترتِ عملية ${opNames[val] || val}`);
            render();
        } else if (action === 'key') {
            handleDigitKey(val);
        } else if (action === 'key-clear') {
            handleClearKey();
        } else if (action === 'key-reset-all') {
            resetEquationState();
            render();
        } else if (action === 'key-next-slot') {
            handleNextSlot();
        } else if (action === 'submit-full-equation') {
            checkFullEquation();
        }

        // Mental Math & Detective
        else if (action === 'solve-mental') {
            handleMentalCheck(Number(val));
        } else if (action === 'select-mental') {
            state.currentMentalIndex = Number(val);
            mentalDraft = ''; mentalFeedback = ''; mentalHint = false; mentalAnswered = false;
            render();
        } else if (action === 'mental-hint') {
            mentalHint = true;
            render();
        } else if (action === 'choose-op') {
            handleDetectiveChoice(val);
        } else if (action === 'next-detective' && detAnswered) {
            const position = DETECTIVE_INDICES.indexOf(state.currentDetIndex);
            state.currentDetIndex = DETECTIVE_INDICES[(position + 1) % DETECTIVE_INDICES.length];
            detAnswered = false;
            state.feedback = null;
            render();
        } else if (action === 'toggle-diorama-anim') {
            animationsPaused = !animationsPaused;
            render();
        } else if (action === 'toggle-cheatsheet') {
            state.showCheatsheet = !state.showCheatsheet;
            if (state.showCheatsheet) WordProblemsCoach.useHelp();
            render();
            container.querySelector('.wpl-close-btn')?.focus();
        } else if (action === 'close-cheatsheet') {
            state.showCheatsheet = false;
            render();
            container.querySelector('.wpl-cheatsheet-btn')?.focus();
        }

        // Studio actions
        else if (action === 'studio-set-item') {
            state.studioItem = val;
            state.studioItemName = btn.dataset.wplName || 'عنصر';
            render();
        } else if (action === 'studio-set-total') {
            state.studioTotal = Number(val);
            render();
        } else if (action === 'studio-step-total') {
            const step = Number(val);
            state.studioTotal = Math.max(2, Math.min(72, state.studioTotal + step));
            render();
        } else if (action === 'studio-step-groups') {
            const step = Number(val);
            state.studioGroups = Math.max(2, Math.min(9, state.studioGroups + step));
            render();
        } else if (action === 'studio-launch') {
            launchStudioProblem();
        }
    }

    function onInput(event) {
        WordProblemsCoach.capture(container);
        if (event.target.dataset.wplInput === 'comparison') comparisonAnswer = event.target.value;
        if (event.target.dataset.wplInput === 'mental') mentalDraft = WordProblemsCoach.normalize(event.target.value).replace(/\D/g, '').slice(0, 6);
    }

    function onKeydown(event) {
        if (state.showCheatsheet && !WordProblemsCoach.isExamActive()) {
            if (event.key === 'Escape') {
                state.showCheatsheet = false; render();
                container.querySelector('.wpl-cheatsheet-btn')?.focus();
            } else if (event.key === 'Tab') {
                const buttons = [...container.querySelectorAll('.wpl-modal-content button')];
                const first = buttons[0], last = buttons.at(-1);
                if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
            }
            return;
        }
        if (event.target.matches('input, select, textarea') || state.mode === 'journey') return;
        if (!['textbook', 'extra', 'division'].includes(state.mode)) return;
        const digit = WordProblemsCoach.normalize(event.key);
        if (/^\d$/.test(digit)) { event.preventDefault(); handleDigitKey(digit); }
        else if (event.key === 'Backspace') { event.preventDefault(); handleClearKey(); }
        else if (event.key === 'ArrowRight') { event.preventDefault(); handleNextSlot(); }
    }

    function handleDigitKey(digit) {
        if (state.eqSlot === 'op') {
            state.eqSlot = 'num2';
        }

        if (state.eqSlot === 'num1') {
            if (state.eqNum1.length < 6) state.eqNum1 += digit;
        } else if (state.eqSlot === 'num2') {
            if (state.eqNum2.length < 6) state.eqNum2 += digit;
        } else if (state.eqSlot === 'res') {
            if (state.eqRes.length < 6) state.eqRes += digit;
        } else if (state.eqSlot === 'remainder') {
            if (eqRemainder.length < 6) eqRemainder += digit;
        }
        render();
    }

    function handleClearKey() {
        if (state.eqSlot === 'num1') {
            state.eqNum1 = state.eqNum1.slice(0, -1);
        } else if (state.eqSlot === 'op') {
            state.eqOp = '';
        } else if (state.eqSlot === 'num2') {
            state.eqNum2 = state.eqNum2.slice(0, -1);
        } else if (state.eqSlot === 'res') {
            state.eqRes = state.eqRes.slice(0, -1);
        } else if (state.eqSlot === 'remainder') {
            eqRemainder = eqRemainder.slice(0, -1);
        }
        render();
    }

    function handleNextSlot() {
        const order = ['num1', 'op', 'num2', 'res'];
        if (state.mode === 'division') order.push('remainder');
        const curIdx = order.indexOf(state.eqSlot);
        state.eqSlot = order[(curIdx + 1) % order.length];
        render();
    }

    function checkFullEquation() {
        let currentItem;
        if (state.mode === 'textbook') currentItem = TEXTBOOK_PROBLEMS[state.currentTbIndex];
        else if (state.mode === 'extra') currentItem = EXTRA_STORY_PROBLEMS[state.currentExtraIndex];
        else if (state.mode === 'division') {
            const filteredList = state.divFilter === 'all' ?
                                 DIVISION_PROBLEMS :
                                 DIVISION_PROBLEMS.filter(item => item.groupFilter === state.divFilter);
            currentItem = filteredList[state.currentDivIndex] || DIVISION_PROBLEMS[0];
        }
        if (!currentItem) return;
        if (currentItem.op === '÷' && eqRemainder === '') {
            state.feedback = { type: 'error', text: 'اكتبي الباقي أيضاً. إذا اكتمل التوزيع دون باقٍ فاكتبي ٠.' };
            state.eqSlot = 'remainder'; render(); return;
        }
        if (currentItem.id === 'tb_race' && comparisonAnswer !== 'horse') {
            state.feedback = { type: 'error', text: 'أجيبي عن السؤال الأول أيضاً: أيهما أبطأ؟ قارني السرعتين.' };
            render(); return;
        }

        const n1 = state.eqNum1 !== '' ? Number(state.eqNum1) : null;
        const op = state.eqOp;
        const n2 = state.eqNum2 !== '' ? Number(state.eqNum2) : null;
        const res = state.eqRes !== '' ? Number(state.eqRes) : null;

        // 1. Missing fields check
        if (n1 === null || !op || n2 === null || res === null) {
            state.feedback = {
                type: 'error',
                text: '💡 يا ميرنا: املئي الخانات الأربعة كلها (العدد الأول، العملية، العدد الثاني، والناتج)!'
            };
            Utils.playSound('wrong-sound');
            if (n1 === null) state.eqSlot = 'num1';
            else if (!op) state.eqSlot = 'op';
            else if (n2 === null) state.eqSlot = 'num2';
            else if (res === null) state.eqSlot = 'res';
            render();
            return;
        }

        const expectedOp = currentItem.op;
        const expectedNum1 = currentItem.num1 !== undefined ? currentItem.num1 : currentItem.total;
        const expectedNum2 = currentItem.num2 !== undefined ? currentItem.num2 : currentItem.groups;
        const expectedAns = currentItem.answer;

        // 2. Check operation
        if (op !== expectedOp) {
            state.feedback = {
                type: 'error',
                text: '💡 هل نبحث عن الكل، أم جزء منه، أم الفرق؟ حددي المجهول قبل اختيار الجمع أو الطرح.'
            };
            Utils.playSound('wrong-sound');
            state.eqSlot = 'op';
            render();
            speak('حددي المعلوم والمجهول والعلاقة بين الكميات يا ميرنا');
            return;
        }

        // 3. Check numbers
        let numbersCorrect = false;
        if (expectedOp === '+' || expectedOp === '×') {
            // Addition & Multiplication are commutative
            numbersCorrect = (n1 === expectedNum1 && n2 === expectedNum2) || (n1 === expectedNum2 && n2 === expectedNum1);
        } else {
            // Subtraction & Division order matters
            if (n1 === expectedNum2 && n2 === expectedNum1) {
                state.feedback = {
                    type: 'error',
                    text: expectedOp === '-' ?
                        '💡 في هذه المسألة نطرح الجزء من الكل، أو الأصغر من الأكبر لإيجاد الفرق. راجعي وظيفة كل عدد.' :
                        '💡 في هذه المسألة نقسم العدد الكلي على عدد المجموعات لإيجاد نصيب المجموعة.'
                };
                Utils.playSound('wrong-sound');
                state.eqSlot = 'num1';
                render();
                return;
            }
            numbersCorrect = (n1 === expectedNum1 && n2 === expectedNum2);
        }

        if (!numbersCorrect) {
            state.feedback = {
                type: 'error',
                text: `💡 استنتاجكِ للعملية (${op}) صحيح ١٠٠٪! لكن راجعي الأعداد في نص المسألة: (${expectedNum1}) و (${expectedNum2}).`
            };
            Utils.playSound('wrong-sound');
            state.eqSlot = 'num1';
            render();
            return;
        }

        // 4. Check result
        if (res !== expectedAns) {
            state.feedback = {
                type: 'error',
                text: `🌟 ممتاز يا ميرنا! استنتجتِ الجملة العددية (${n1} ${op} ${n2}) ببراعة! والآن ركزي في حساب الناتج وحاولي ثانية!`
            };
            Utils.playSound('wrong-sound');
            state.eqSlot = 'res';
            render();
            return;
        }

        if (currentItem.op === '÷' && (Number(eqRemainder) !== (currentItem.remainder || 0) || Number(eqRemainder) >= expectedNum2)) {
            state.feedback = { type: 'error', text: 'راجعي الباقي: المقسوم عليه × الناتج + الباقي = المقسوم، والباقي أصغر من المقسوم عليه.' };
            state.eqSlot = 'remainder'; render(); return;
        }
        guideSolved = true;
        // 5. SUCCESS! ALL RIGHT!
        state.feedback = {
            type: 'success',
            text: `🎉 عبقرية حقيقية يا ميرنا! استنتجتِ العملية (${op}) بنفسكِ، وكتبتِ الجملة العددية كاملة (${n1} ${op} ${n2} = ${res}) وحسبتِ الناتج بدقة فائقة! ${currentItem.explanation}`
        };
        Utils.playSound('correct-sound');
        celebrate();

        if (state.mode === 'textbook' && !progress.solvedTextbook.includes(currentItem.id)) {
            progress.solvedTextbook.push(currentItem.id);
            saveProgress();
            app.addReward(3, 10);
        } else if (state.mode === 'extra' && !progress.solvedExtra.includes(currentItem.id)) {
            progress.solvedExtra.push(currentItem.id);
            saveProgress();
            app.addReward(3, 10);
        } else if (state.mode === 'division' && !currentItem.id.startsWith('custom_') && !progress.solvedDivision.includes(currentItem.id)) {
            progress.solvedDivision.push(currentItem.id);
            saveProgress();
            app.addReward(3, 10);
        }

        state.activeStep = 4;
        if (state.mode === 'division') {
            state.distributedRounds = currentItem.each;
        }
        render();
        speak(`رائعة يا ميرنا! استنتجتِ الجملة العددية كاملة وحسبتِ الناتج بنجاح!`);
    }

    function handleDistributionStep() {
        if (!operationEnabled('÷')) return;
        const filteredList = state.divFilter === 'all' ?
                             DIVISION_PROBLEMS :
                             DIVISION_PROBLEMS.filter(item => item.groupFilter === state.divFilter);
        const d = filteredList[state.currentDivIndex] || DIVISION_PROBLEMS[0];

        if (state.distributedRounds < d.each) {
            state.distributedRounds++;
            Utils.playSound('correct-sound');
            if (state.distributedRounds === d.each) {
                speak(`اكتمل التوزيع العادل! كل واحد حصل على ${d.each}!`);
                celebrate();
            } else {
                speak(`الجولة ${state.distributedRounds}: وزعنا حبة واحدة في كل مجموعة!`);
            }
            render();
        }
    }

    function handleDistributionAuto() {
        if (!operationEnabled('÷')) return;
        const filteredList = state.divFilter === 'all' ?
                             DIVISION_PROBLEMS :
                             DIVISION_PROBLEMS.filter(item => item.groupFilter === state.divFilter);
        const d = filteredList[state.currentDivIndex] || DIVISION_PROBLEMS[0];

        if (state.autoDistributeTimer) clearInterval(state.autoDistributeTimer);

        state.distributedRounds = 0;
        render();

        state.autoDistributeTimer = setInterval(() => {
            if (state.distributedRounds < d.each) {
                state.distributedRounds++;
                Utils.playSound('correct-sound');
                render();
            } else {
                clearInterval(state.autoDistributeTimer);
                state.autoDistributeTimer = null;
                speak(`اكتمل التوزيع العادل بالتساوي! ${d.total} تقسيم ${d.groups} يساوي ${d.each}!`);
                celebrate();
            }
        }, 650);
    }

    function launchStudioProblem() {
        if (!operationEnabled('÷')) return;
        const each = Math.floor(state.studioTotal / state.studioGroups);
        const rem = state.studioTotal % state.studioGroups;

        const customProb = {
            id: 'custom_' + Date.now(),
            title: `مسألة ميرنا المبتكرة (${state.studioItemName})`,
            icon: state.studioItem,
            groupFilter: rem > 0 ? 'remainder' : 'all',
            text: `مع ميرنا ${state.studioTotal} ${state.studioItemName} ${state.studioItem}، وزعتها بالتساوي على ${state.studioGroups} من صديقاتها. كم نصيب كل واحدة؟`,
            highlightedHtml: `مع ميرنا <span class="wpl-hl-given">${state.studioTotal} ${state.studioItemName}</span>، وزعتها <span class="wpl-hl-keyword">بالتساوي</span> على <span class="wpl-hl-given">${state.studioGroups} صديقات</span>. <span class="wpl-hl-question">كم نصيب كل واحدة؟</span>`,
            given: [`العدد الكلي = ${state.studioTotal} ${state.studioItemName} ${state.studioItem}`, `عدد الصديقات = ${state.studioGroups} 👧`],
            question: `كم ${state.studioItemName} تأخذ كل صديقة بالتساوي؟`,
            keyword: 'وزعتها بالتساوي',
            op: '÷',
            num1: state.studioTotal,
            num2: state.studioGroups,
            total: state.studioTotal,
            groups: state.studioGroups,
            each: each,
            remainder: rem,
            answer: each,
            unit: `${state.studioItemName} لكل واحدة`,
            itemIcon: state.studioItem,
            groupIcon: '👧',
            groupName: 'صديقات',
            explanation: `${state.studioTotal} مقسمة على ${state.studioGroups} بالتساوي = ${each} لكل واحدة ${rem > 0 ? `(ويتبقى ${rem})` : ''} لأن: ${state.studioTotal} ÷ ${state.studioGroups} = ${each}.`,
            checkStep: `التحقق بالضرب: (${each} × ${state.studioGroups}) ${rem > 0 ? `+ ${rem}` : ''} = ${state.studioTotal} ✅`
        };

        // Replace previous custom problem instead of infinitely growing DIVISION_PROBLEMS
        if (DIVISION_PROBLEMS[0] && String(DIVISION_PROBLEMS[0].id).startsWith('custom_')) {
            DIVISION_PROBLEMS[0] = customProb;
        } else {
            DIVISION_PROBLEMS.unshift(customProb);
        }
        state.divFilter = 'all';
        state.currentDivIndex = 0;
        state.mode = 'division';
        state.distributedRounds = 0;
        resetEquationState();
        render();
        speak(`أهلاً بكِ في مسألتكِ المبتكرة يا ميرنا! استنتجي العملية واكتبي جملتكِ العددية!`);
    }

    function handleMentalCheck(idx) {
        const m = MENTAL_MATH[idx];
        if (!m || mentalAnswered) return;
        if (!/^\d+$/.test(mentalDraft) || Number(mentalDraft) !== m.a) {
            mentalFeedback = 'راجعي الحساب وحاولي مرة أخرى. يمكنكِ طلب شرح عند الحاجة.';
            render(); return;
        }
        mentalAnswered = true;
        mentalFeedback = mentalHint ? 'صحيحة بعد الاستعانة بالشرح — تدريب جيد!' : 'إجابة صحيحة! جرّبي المسألة التالية.';
        if (!progress.solvedMental.includes(idx)) {
            progress.solvedMental.push(idx);
            saveProgress();
            if (typeof app !== 'undefined' && typeof app.addReward === 'function') app.addReward(1, 5);
        }
        Utils.playSound('correct-sound');
        speak(`${m.q} يساوي ${m.a}`);
        render();
    }

    function handleDetectiveChoice(chosenOp) {
        if (detAnswered || !operationEnabled(chosenOp) || !DETECTIVE_INDICES.includes(state.currentDetIndex)) return;
        const q = DETECTIVE_QUESTIONS[state.currentDetIndex];
        if (chosenOp === q.correctOp) {
            detAnswered = true;
            if (!progress.detectiveSolved.includes(state.currentDetIndex)) {
                progress.detectiveSolved.push(state.currentDetIndex);
                progress.detectiveScore = progress.detectiveSolved.length;
                saveProgress();
                if (typeof app !== 'undefined' && typeof app.addReward === 'function') app.addReward(2, 5);
            }
            Utils.playSound('correct-sound');
            celebrate();

            state.feedback = {
                type: 'success',
                text: `🌟 أحسنتِ فهم العلاقة! ${q.explain}`
            };
            render();
            speak(`إجابة صحيحة يا محققة! ${q.explain}`);

        } else {
            state.feedback = {
                type: 'error',
                text: '💡 حددي الكميات المعلومة والمجهول والعلاقة بينها، ثم حاولي مجدداً. كلمة واحدة لا تكفي!'
            };
            Utils.playSound('wrong-sound');
            render();
        }
    }

    // ── PUBLIC INTERFACE ───────────────────────────────────────────
    function init(targetContainer, initialTab) {
        cleanup();
        container = targetContainer;
        progress = { solvedTextbook: [], solvedExtra: [], solvedDivision: [], solvedMental: [], detectiveScore: 0, detectiveSolved: [] };
        loadProgress();
        WordProblemsCoach.init();
        detAnswered = false;
        mentalFeedback = ''; mentalDraft = ''; mentalHint = false; mentalAnswered = false;
        guideSolved = false; eqRemainder = ''; comparisonAnswer = '';

        state = {
            mode: AVAILABLE_MODES.includes(initialTab) ? initialTab : 'journey',
            currentTbIndex: 0,
            currentExtraIndex: 0,
            currentDivIndex: 0,
            divFilter: 'all',
            currentMentalIndex: 0,
            currentDetIndex: DETECTIVE_INDICES[0],
            activeStep: 1,
            feedback: null,
            showCheatsheet: false,
            eqSlot: 'num1',
            eqNum1: '',
            eqOp: '',
            eqNum2: '',
            eqRes: '',
            distributedRounds: 0,
            autoDistributeTimer: null,
            studioItem: '🧁',
            studioItemName: 'كب كيك',
            studioTotal: 24,
            studioGroups: 4,
            studioRemainderAllowed: false
        };

        container.removeEventListener('click', onClick);
        container.addEventListener('click', onClick);
        container.addEventListener('input', onInput);
        container.addEventListener('change', onInput);
        container.addEventListener('keydown', onKeydown);
        render();
    }

    function cleanup() {
        WordProblemsCoach.cleanup();
        if (state.autoDistributeTimer) {
            clearInterval(state.autoDistributeTimer);
            state.autoDistributeTimer = null;
        }
        if (container) {
            container.removeEventListener('click', onClick);
            container.removeEventListener('input', onInput);
            container.removeEventListener('change', onInput);
            container.removeEventListener('keydown', onKeydown);
        }
        if (typeof AudioCoordinator !== 'undefined' && AudioCoordinator.stopAllForNavigation) {
            AudioCoordinator.stopAllForNavigation();
        }
        container = null;
    }

    return {
        init,
        cleanup,
        TEXTBOOK_PROBLEMS,
        EXTRA_STORY_PROBLEMS,
        DIVISION_PROBLEMS
    };
})();

// Explicitly attach to window and global scopes
if (typeof window !== 'undefined') {
    window.WordProblemsLab = WordProblemsLab;
}
if (typeof global !== 'undefined') {
    global.WordProblemsLab = WordProblemsLab;
}
