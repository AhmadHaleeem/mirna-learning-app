// رحلة الماضي والمضارع — Comprehensive Tense Mastery Module for Mirna:
// 1. 🗺️ رحلة المحطات الست (مع رادار حركة الحركات والمفتاح السحري في كل سؤال)
// 2. 🪄 مختبر المفاتيح السحرية (فحص أي فعل فوراً بالسين سَـ وتاء التأنيث ـتْ ولَمْ)
// 3. 🦊 صائدة الفخاخ اللغوية (كشف أفعال الماضي الخادعة: أَكَلَ، تَعَلَّمَ، نَامَ)
// 4. 📖 محققة القصص والنصوص (تلوين الأفعال في قصص ميرنا التفاعلية)

const ArabicTenseJourney = (() => {
    const STORAGE_KEY = 'arabicTensesProgressV3';
    const FINAL_STAGE = 5;

    const DEMOS = [
        { icon: '✉️', past: 'كَتَبَتْ', present: 'تَكْتُبُ', object: 'رِسَالَةً' },
        { icon: '⚽', past: 'لَعِبَتْ', present: 'تَلْعَبُ', object: 'بِالكُرَةِ' },
        { icon: '📖', past: 'قَرَأَتْ', present: 'تَقْرَأُ', object: 'قِصَّةً' }
    ];

    // ── 1. QUESTION GENERATORS FOR STAGES ──────────────────────────
    const classify = (id, word, example, isPast, explain) => ({
        id, kind: 'sort', prompt: 'إلى أي زمن ينتمي هذا الفعل؟', word, scene: example,
        options: ['⏳ ماضٍ · حدث وانتهى', '🌱 مضارع · يحدث الآن أو يتكرر'],
        correct: isPast ? 0 : 1,
        isPast,
        testVerb: word,
        hint: 'انظري إلى زمن الحدث في الجملة: هل انتهى، أم يحدث الآن أو يتكرر؟',
        explain, sound: example
    });
    const transform = (id, before, scene, options, correct, explain) => ({
        id, kind: 'change', prompt: 'انقلي الفعل إلى الزمن الجديد مع بقاء الفاعل مِيرْنَا.',
        before, scene, options, correct,
        isPast: options[correct].endsWith('تْ') || !options[correct].startsWith('تَ'),
        testVerb: options[correct],
        hint: 'اقرئي أَمْسِ والآنَ، ثم تأكدي أن الفعل يُناسب مِيرْنَا (هي).',
        explain, sound: before
    });
    const context = (id, scene, options, correct, explain) => ({
        id, kind: 'context', prompt: 'أيُّ فعل يُكمل الجملة ويوافق الزمن والفاعل؟',
        scene, options, correct,
        testVerb: options[correct],
        isPast: options[correct].endsWith('تْ') || options[correct].endsWith('تُ') || options[correct].endsWith('نَا') || (!options[correct].startsWith('يَ') && !options[correct].startsWith('تَ') && !options[correct].startsWith('نَ') && !options[correct].startsWith('أَ')),
        hint: 'ابحثي عن كلمة الزمن، ثم تحققي من الفاعل: أنا، نحن، هي أم هو؟',
        explain, sound: scene.replace('___', '...')
    });
    const bareClassify = (id, word, scene, isPast, explain) => ({
        ...classify(id, word, scene, isPast, explain), free: true,
        options: ['⏳ فعل ماضٍ · تمّ', '🌱 فعل مضارع · جارٍ أو متكرر'],
        hint: 'ركّزي على صيغة الفعل مع الفاعل، أو استعيني بالمفتاح السحري (سَـ و ـتْ)!'
    });
    const bareTransform = (id, before, scene, options, correct, explain) => ({
        ...transform(id, before, scene, options, correct, explain), free: true,
        prompt: 'غيّري زمن الفعل، وأبقي الفاعل كما هو.',
        hint: 'ما صيغة الفعل في الجملة الأولى؟ اختاري الصيغة الأخرى للفاعل نفسه.'
    });
    const compare = (id, prompt, options, correct, explain) => ({
        id, kind: 'contrast', free: true, prompt, scene: 'قارني الأفعال، ثم اختاري الجملة المطلوبة.',
        options, correct, hint: 'قارني زمن الأفعال، ثم انتبهي إلى الفاعل المطلوب في السؤال.',
        explain, sound: options.join('، ')
    });

    // ── 2. THE 6 STAGES DATA ──────────────────────────────────────
    const STAGES = [
        {
            name: 'رادار الزمن', icon: '🔎', label: 'اكتشفي', subtitle: 'اسمعي الفعل وضعيه في زمنه الصحيح.',
            questions: [
                classify('w1', 'كَتَبَتْ', 'أَمْسِ كَتَبَتْ مِيرْنَا رِسَالَةً.', true, 'كَتَبَتْ ماضٍ؛ حدثت الكتابة أَمْسِ وانتهت، وتقبل تاء التأنيث الساكنة.'),
                classify('w2', 'تَكْتُبُ', 'الآنَ تَكْتُبُ مِيرْنَا رِسَالَةً.', false, 'تَكْتُبُ مضارع؛ الكتابة تحدث الآن، وتقبل السين: سَتَكْتُبُ.'),
                classify('w3', 'لَعِبْتُ', 'أَمْسِ لَعِبْتُ فِي الحَدِيقَةِ.', true, 'لَعِبْتُ ماضٍ حتى مع ضمير أنا؛ اللعب انتهى أَمْسِ.'),
                classify('w4', 'نَلْعَبُ', 'نَلْعَبُ فِي الحَدِيقَةِ كُلَّ يَوْمٍ.', false, 'نَلْعَبُ مضارع؛ اللعب يتكرر كُلَّ يَوْمٍ، وتقبل: سَنَلْعَبُ.'),
                classify('w5', 'رَسَمَتْ', 'أَمْسِ رَسَمَتْ مِيرْنَا شَجَرَةً.', true, 'رَسَمَتْ ماضٍ؛ الرسم حدث وانتهى في الماضي.'),
                classify('w6', 'أَرْسُمُ', 'أَرْسُمُ الآنَ شَجَرَةً.', false, 'أَرْسُمُ مضارع؛ أنا أرسم الآن، وتقبل السين: سَأَرْسُمُ.'),
                classify('w7', 'قَرَأَ', 'أَمْسِ قَرَأَ أَخِي قِصَّةً.', true, 'قَرَأَ ماضٍ؛ القراءة تمت أَمْسِ، ويقبل: قَرَأَتْ.'),
                classify('w8', 'يَقْرَأُ', 'يَقْرَأُ أَخِي قِصَّةً الآنَ.', false, 'يَقْرَأُ مضارع؛ القراءة تحدث الآن، ويقبل السين: سَيَقْرَأُ.')
            ]
        },
        {
            name: 'بوابة التحويل', icon: '🪄', label: 'حوّلي', subtitle: 'بدّلي الزمن، ولا تبدّلي مِيرْنَا.',
            questions: [
                transform('t1', 'أَمْسِ كَتَبَتْ مِيرْنَا رِسَالَةً.', 'الآنَ ___ مِيرْنَا رِسَالَةً.', ['تَكْتُبُ', 'كَتَبَتْ', 'يَكْتُبُ'], 0, 'أَمْسِ كَتَبَتْ ← الآنَ تَكْتُبُ؛ كلا الفعلين لمِيرْنَا.'),
                transform('t2', 'الآنَ تَلْعَبُ مِيرْنَا بِالكُرَةِ.', 'أَمْسِ ___ مِيرْنَا بِالكُرَةِ.', ['لَعِبَ', 'تَلْعَبُ', 'لَعِبَتْ'], 2, 'الآنَ تَلْعَبُ ← أَمْسِ لَعِبَتْ؛ الحدث انتهى والفاعل هي.'),
                transform('t3', 'أَمْسِ شَرِبَتْ مِيرْنَا الحَلِيبَ.', 'الآنَ ___ مِيرْنَا الحَلِيبَ.', ['شَرِبَتْ', 'تَشْرَبُ', 'يَشْرَبُ'], 1, 'الآنَ تَشْرَبُ مِيرْنَا؛ تَشْرَبُ مضارع للمؤنث.'),
                transform('t4', 'الآنَ تَقْرَأُ مِيرْنَا قِصَّةً.', 'أَمْسِ ___ مِيرْنَا قِصَّةً.', ['تَقْرَأُ', 'قَرَأَتْ', 'قَرَأَ'], 1, 'أَمْسِ قَرَأَتْ مِيرْنَا؛ القراءة تمت في الماضي.'),
                transform('t5', 'أَمْسِ فَتَحَتْ مِيرْنَا البَابَ.', 'الآنَ ___ مِيرْنَا البَابَ.', ['يَفْتَحُ', 'فَتَحَتْ', 'تَفْتَحُ'], 2, 'الآنَ تَفْتَحُ مِيرْنَا؛ الفعل مضارع لهي.'),
                transform('t6', 'الآنَ تَرْسُمُ مِيرْنَا زَهْرَةً.', 'أَمْسِ ___ مِيرْنَا زَهْرَةً.', ['رَسَمَتْ', 'تَرْسُمُ', 'رَسَمَ'], 0, 'أَمْسِ رَسَمَتْ مِيرْنَا؛ الفعل الماضي مناسب لهي.'),
                transform('t7', 'أَمْسِ زَرَعَتْ مِيرْنَا شَجَرَةً.', 'الآنَ ___ مِيرْنَا شَجَرَةً.', ['زَرَعَتْ', 'يَزْرَعُ', 'تَزْرَعُ'], 2, 'الآنَ تَزْرَعُ مِيرْنَا؛ غيّرنا زمن الفعل مع بقاء الفاعل.'),
                transform('t8', 'الآنَ تَجْمَعُ مِيرْنَا الأَوْرَاقَ.', 'أَمْسِ ___ مِيرْنَا الأَوْرَاقَ.', ['جَمَعَتْ', 'جَمَعَ', 'تَجْمَعُ'], 0, 'أَمْسِ جَمَعَتْ مِيرْنَا؛ فعل ماضٍ للمؤنث.')
            ]
        },
        {
            name: 'مسرح الجمل', icon: '🎭', label: 'اختاري', subtitle: 'استعملي كلمة الزمن والفاعل معًا.',
            questions: [
                context('s1', 'أَمْسِ ___ مِيرْنَا البَابَ.', ['تَفْتَحُ', 'فَتَحَتْ', 'فَتَحَ'], 1, 'أَمْسِ فَتَحَتْ مِيرْنَا البَابَ؛ أَمْسِ للماضي وتاء التأنيث لهي.'),
                context('s2', 'الآنَ ___ مِيرْنَا القِصَّةَ.', ['تَقْرَأُ', 'قَرَأَتْ', 'يَقْرَأُ'], 0, 'الآنَ تَقْرَأُ مِيرْنَا؛ مضارع يناسب الفاعل هي.'),
                context('s3', 'نَحْنُ ___ دُرُوسَنَا كُلَّ يَوْمٍ.', ['كَتَبْنَا', 'نَكْتُبُ', 'يَكْتُبُ'], 1, 'نَحْنُ نَكْتُبُ كُلَّ يَوْمٍ؛ فعل يتكرر، والنون تناسب نحن.'),
                context('s4', 'أَنَا ___ بِالكُرَةِ أَمْسِ.', ['أَلْعَبُ', 'لَعِبَتْ', 'لَعِبْتُ'], 2, 'أَنَا لَعِبْتُ أَمْسِ؛ الماضي مع أنا يأخذ تاء الفاعل (تُ).'),
                context('s5', 'الآنَ ___ أَخِي لَوْحَةً.', ['رَسَمَ', 'تَرْسُمُ', 'يَرْسُمُ'], 2, 'يَرْسُمُ أَخِي الآنَ؛ مضارع مناسب لهو.'),
                context('s6', 'أَمْسِ ___ نَحْنُ لَوْحَةً.', ['رَسَمْنَا', 'نَرْسُمُ', 'رَسَمَتْ'], 0, 'أَمْسِ رَسَمْنَا نَحْنُ لَوْحَةً؛ الماضي مع نحن ينتهي بنا.'),
                context('s7', 'مِيرْنَا ___ الزَّهْرَةَ كُلَّ يَوْمٍ.', ['سَقَتْ', 'تَسْقِي', 'يَسْقِي'], 1, 'تَسْقِي مِيرْنَا الزَّهْرَةَ كُلَّ يَوْمٍ؛ فعل مضارع يتكرر.'),
                context('s8', 'أَمْسِ ___ أُمِّي الطَّعَامَ.', ['طَبَخَ', 'تَطْبُخُ', 'طَبَخَتْ'], 2, 'أَمْسِ طَبَخَتْ أُمِّي؛ الحدث تم، والفعل يناسب هي.')
            ]
        },
        {
            name: 'محققة الأفعال', icon: '🕵️‍♀️', label: 'حلّلي', required: 8,
            subtitle: 'لا تلميحات زمنية! ميّزي الفعل من صيغته وحدها (٨ من ١٠ للعبور).',
            questions: [
                bareClassify('a1', 'كَتَبَتْ', 'كَتَبَتْ مِيرْنَا رِسَالَةً.', true, 'كَتَبَتْ فعل ماضٍ؛ تاء التأنيث الساكنة تلائم هي.'),
                bareClassify('a2', 'تَكْتُبُ', 'تَكْتُبُ مِيرْنَا رِسَالَةً.', false, 'تَكْتُبُ فعل مضارع؛ صيغته مع هي تَكْتُبُ، وتقبل: سَتَكْتُبُ.'),
                bareClassify('a3', 'أَكَلَ', 'أَكَلَ أَخِي تُفَّاحَةً.', true, 'أَكَلَ ماضٍ! بدء الفعل بالألف لا يجعله مضارعاً؛ اختباره: أَكَلَتْ ✅ وسَأَكَلَ ❌.'),
                bareClassify('a4', 'أَكْتُبُ', 'أَكْتُبُ رِسَالَةً.', false, 'أَكْتُبُ مضارع مع أنا؛ يقبل السين: سَأَكْتُبُ.'),
                bareClassify('a5', 'نِمْتُ', 'نِمْتُ مُبَكِّرَةً.', true, 'نِمْتُ ماضٍ مع أنا؛ أصله نَامَ، وله صيغة خاصة.'),
                bareClassify('a6', 'نَرْسُمُ', 'نَرْسُمُ زَهْرَةً.', false, 'نَرْسُمُ مضارع مع نحن؛ يقبل السين: سَنَرْسُمُ.'),
                bareClassify('a7', 'قَرَأْنَا', 'قَرَأْنَا قِصَّةً.', true, 'قَرَأْنَا ماضٍ مع نحن، وتنتهي صيغته بنا الفاعلين.'),
                bareClassify('a8', 'يَتَعَلَّمُ', 'يَتَعَلَّمُ أَخِي القِرَاءَةَ.', false, 'يَتَعَلَّمُ مضارع مع هو؛ يقبل السين: سَيَتَعَلَّمُ.'),
                bareClassify('a9', 'سَقَتْ', 'سَقَتْ مِيرْنَا الزَّهْرَةَ.', true, 'سَقَتْ فعل ماضٍ لهي؛ ينتهي بتاء التأنيث الساكنة.'),
                bareClassify('a10', 'تَسْقِي', 'تَسْقِي مِيرْنَا الزَّهْرَةَ.', false, 'تَسْقِي فعل مضارع لهي؛ يقبل السين: سَتَسْقِي.')
            ]
        },
        {
            name: 'غرفة بلا إشارات', icon: '🔮', label: 'غيّري', required: 8,
            subtitle: 'حوّلي الأفعال وقارني الجمل بلا كلمات وقت (٨ من ١٠ للعبور).',
            questions: [
                bareTransform('b1', 'كَتَبَتْ مِيرْنَا رِسَالَةً.', '___ مِيرْنَا رِسَالَةً.', ['يَكْتُبُ', 'تَكْتُبُ', 'كَتَبَتْ'], 1, 'كَتَبَتْ ← تَكْتُبُ؛ كلاهما يناسب هي.'),
                bareTransform('b2', 'تَلْعَبُ مِيرْنَا بِالكُرَةِ.', '___ مِيرْنَا بِالكُرَةِ.', ['لَعِبَ', 'لَعِبَتْ', 'تَلْعَبُ'], 1, 'تَلْعَبُ ← لَعِبَتْ؛ نقلنا الفعل إلى الماضي.'),
                bareTransform('b3', 'صَلَّتْ مِيرْنَا.', '___ مِيرْنَا.', ['صَلَّتْ', 'يُصَلِّي', 'تُصَلِّي'], 2, 'صَلَّتْ ← تُصَلِّي؛ هذا الفعل لا يتحوّل بإضافة تاء إلى النهاية.'),
                bareTransform('b4', 'تَرْسُمُ مِيرْنَا زَهْرَةً.', '___ مِيرْنَا زَهْرَةً.', ['رَسَمَتْ', 'رَسَمَ', 'تَرْسُمُ'], 0, 'تَرْسُمُ ← رَسَمَتْ؛ حافظنا على الفاعل هي.'),
                bareTransform('b5', 'شَرِبْتُ أَنَا المَاءَ.', '___ أَنَا المَاءَ.', ['شَرِبْتُ', 'أَشْرَبُ', 'تَشْرَبُ'], 1, 'شَرِبْتُ ← أَشْرَبُ؛ كلاهما للمتكلم أنا.'),
                bareTransform('b6', 'نَحْنُ نَكْتُبُ رِسَالَةً.', 'نَحْنُ ___ رِسَالَةً.', ['كَتَبْنَا', 'كَتَبَ', 'نَكْتُبُ'], 0, 'نَكْتُبُ ← كَتَبْنَا؛ كلاهما مع نحن.'),
                compare('b7', 'أيُّ جملة فعلُها ماضٍ؟', ['تَفْتَحُ مِيرْنَا البَابَ.', 'فَتَحَتْ مِيرْنَا البَابَ.', 'يَفْتَحُ أَخِي البَابَ.'], 1, 'فَتَحَتْ ماضٍ؛ الجملتان الأخريان فعلُهما مضارع.'),
                compare('b8', 'أيُّ جملة فعلُها مضارع؟', ['قَرَأَتْ مِيرْنَا قِصَّةً.', 'قَرَأْتُ قِصَّةً.', 'تَقْرَأُ مِيرْنَا قِصَّةً.'], 2, 'تَقْرَأُ مضارع؛ قَرَأَتْ وقَرَأْتُ ماضيان.'),
                compare('b9', 'أين الفعل الماضي مع نحن؟', ['نَرْسُمُ لَوْحَةً.', 'رَسَمْنَا لَوْحَةً.', 'يَرْسُمُ أَخِي لَوْحَةً.'], 1, 'رَسَمْنَا ماضٍ مع نحن، وليس نَرْسُمُ.'),
                compare('b10', 'أين الفعل المضارع مع أنا؟', ['أَكْتُبُ رِسَالَةً.', 'كَتَبْتُ رِسَالَةً.', 'تَكْتُبُ مِيرْنَا رِسَالَةً.'], 0, 'أَكْتُبُ مضارع مع أنا؛ كَتَبْتُ ماضٍ.')
            ]
        },
        {
            name: 'تحدي الإتقان بلا تلميحات', icon: '👑', label: 'أتقني',
            subtitle: '١٢ سؤالًا جديدًا بلا كلمات وقت؛ الوسام عند ١٢ صحيحة من أول محاولة.',
            questions: [
                bareClassify('e1', 'تَعَلَّمَتْ', 'تَعَلَّمَتْ مِيرْنَا الرَّسْمَ.', true, 'تَعَلَّمَتْ ماضٍ، رغم أنها تبدأ بالتاء! اختباره: تَعَلَّمَتْ ✅.'),
                bareClassify('e2', 'تَتَعَلَّمُ', 'تَتَعَلَّمُ مِيرْنَا الرَّسْمَ.', false, 'تَتَعَلَّمُ مضارع لهي؛ تقبل: سَتَتَعَلَّمُ.'),
                bareClassify('e3', 'سَأَلْنَا', 'سَأَلْنَا المُعَلِّمَةَ.', true, 'سَأَلْنَا ماضٍ مع نحن؛ الحرف الأول جزء من الفعل سَأَلَ.'),
                bareClassify('e4', 'نَسْأَلُ', 'نَسْأَلُ المُعَلِّمَةَ.', false, 'نَسْأَلُ مضارع مع نحن؛ يقبل: سَنَسْأَلُ.'),
                bareClassify('e5', 'أَجَابَ', 'أَجَابَ المُعَلِّمُ بِوُضُوحٍ.', true, 'أَجَابَ ماضٍ؛ الألف في أوله من أصل صيغته، ويقبل: أَجَابَتْ.'),
                bareClassify('e6', 'أُجِيبُ', 'أُجِيبُ عَنِ السُّؤَالِ.', false, 'أُجِيبُ مضارع مع أنا؛ يقبل: سَأُجِيبُ.'),
                bareTransform('e7', 'نَظَّفَتْ مِيرْنَا غُرْفَتَهَا.', '___ مِيرْنَا غُرْفَتَهَا.', ['تُنَظِّفُ', 'يُنَظِّفُ', 'نَظَّفَتْ'], 0, 'نَظَّفَتْ ← تُنَظِّفُ؛ كلاهما لهي.'),
                bareTransform('e8', 'تَرْكُضُ مِيرْنَا فِي الحَدِيقَةِ.', '___ مِيرْنَا فِي الحَدِيقَةِ.', ['رَكَضَ', 'رَكَضَتْ', 'تَرْكُضُ'], 1, 'تَرْكُضُ ← رَكَضَتْ؛ ماضٍ لهي.'),
                bareTransform('e9', 'سَقَتْ مِيرْنَا الزَّهْرَةَ.', '___ مِيرْنَا الزَّهْرَةَ.', ['يَسْقِي', 'سَقَتْ', 'تَسْقِي'], 2, 'سَقَتْ ← تَسْقِي؛ كلاهما لهي، والفعل معتلّ الآخر.'),
                bareTransform('e10', 'أَنَا أَرْسُمُ لَوْحَةً.', 'أَنَا ___ لَوْحَةً.', ['رَسَمَتْ', 'رَسَمْتُ', 'أَرْسُمُ'], 1, 'أَرْسُمُ ← رَسَمْتُ؛ كلاهما مع أنا.'),
                bareTransform('e11', 'نَحْنُ زَرَعْنَا شَجَرَةً.', 'نَحْنُ ___ شَجَرَةً.', ['يَزْرَعُ', 'نَزْرَعُ', 'زَرَعْنَا'], 1, 'زَرَعْنَا ← نَزْرَعُ؛ كلاهما مع نحن.'),
                bareTransform('e12', 'تَأْكُلُ أُمِّي تُفَّاحَةً.', '___ أُمِّي تُفَّاحَةً.', ['أَكَلَتْ', 'أَكَلَ', 'تَأْكُلُ'], 0, 'تَأْكُلُ ← أَكَلَتْ؛ كلاهما لهي.')
            ]
        }
    ];

    // ── 3. DATA: MAGIC KEYS TEST PRESETS ──────────────────────────
    const LAB_PRESET_VERBS = [
        { verb: 'كَتَبَ', isPast: true, tricky: false, tag: 'ماضٍ قياسي' },
        { verb: 'يَكْتُبُ', isPast: false, tricky: false, tag: 'مضارع قياسي' },
        { verb: 'أَكَلَ', isPast: true, tricky: true, tag: 'فخ همزة الألف!' },
        { verb: 'أَقْرَأُ', isPast: false, tricky: true, tag: 'مضارع بالألف' },
        { verb: 'تَعَلَّمَ', isPast: true, tricky: true, tag: 'فخ التاء الأولى!' },
        { verb: 'تَتَعَلَّمُ', isPast: false, tricky: true, tag: 'مضارع بالتاء' },
        { verb: 'نَامَ', isPast: true, tricky: true, tag: 'فخ النون الأولى!' },
        { verb: 'نَلْعَبُ', isPast: false, tricky: false, tag: 'مضارع بالنون' },
        { verb: 'رَسَمَ', isPast: true, tricky: false, tag: 'ماضٍ' },
        { verb: 'يَرْسُمُ', isPast: false, tricky: false, tag: 'مضارع' },
        { verb: 'سَقَى', isPast: true, tricky: false, tag: 'ماضٍ معتل' },
        { verb: 'تَسْقِي', isPast: false, tricky: false, tag: 'مضارع معتل' }
    ];

    // ── 4. DATA: TRICKY VERBS QUESTIONS (صائدة الفخاخ) ───────────
    const TRICKY_VERBS_QUESTIONS = [
        {
            word: 'أَكَلَ',
            trapType: 'همزة الألف',
            prompt: 'فخ الألف! إلى أي زمن ينتمي الفعل: أَكَلَ؟',
            sentence: 'أَكَلَ عُمَرُ التُّفَّاحَةَ اللَّذِيذَةَ.',
            options: ['⏳ فعل ماضٍ', '🌱 فعل مضارع'],
            correct: 0,
            explain: '🌟 أَكَلَ فعل ماضٍ! يبدأ بالألف الأصلية، ومفتاح كشفه: يقبل تاء التأنيث (أَكَلَتْ ✅) ويرفض السين (سَأَكَلَ ❌)!'
        },
        {
            word: 'أَكْتُبُ',
            trapType: 'همزة الألف',
            prompt: 'إلى أي زمن ينتمي الفعل: أَكْتُبُ؟',
            sentence: 'أَنَا أَكْتُبُ وَاجِبِي المَدْرَسِيَّ.',
            options: ['⏳ فعل ماضٍ', '🌱 فعل مضارع'],
            correct: 1,
            explain: '🌟 أَكْتُبُ فعل مضارع! يبدأ بهمزة المضارعة للمتكلم، ومفتاح كشفه: يقبل السين (سَأَكْتُبُ ✅)!'
        },
        {
            word: 'تَعَلَّمَ',
            trapType: 'التاء الأولى',
            prompt: 'فخ التاء! ما زمن الفعل: تَعَلَّمَ؟',
            sentence: 'تَعَلَّمَ سَعِيدٌ السِّبَاحَةَ فِي الصَّيْفِ.',
            options: ['⏳ فعل ماضٍ', '🌱 فعل مضارع'],
            correct: 0,
            explain: '🌟 تَعَلَّمَ فعل ماضٍ! تاءه أصلية وليست للمضارعة، ومفتاح كشفه: يقبل تاء التأنيث (تَعَلَّمَتْ مِيرْنَا ✅)!'
        },
        {
            word: 'تَتَعَلَّمُ',
            trapType: 'التاء الأولى',
            prompt: 'ما زمن الفعل: تَتَعَلَّمُ؟',
            sentence: 'مِيرْنَا تَتَعَلَّمُ الرَّسْمَ بِمَهَارَةٍ.',
            options: ['⏳ فعل ماضٍ', '🌱 فعل مضارع'],
            correct: 1,
            explain: '🌟 تَتَعَلَّمُ فعل مضارع! حدث مستمر يبدأ بتاء المضارعة، ومفتاح كشفه: يقبل السين (سَتَتَعَلَّمُ ✅)!'
        },
        {
            word: 'نَامَ',
            trapType: 'النون الأولى',
            prompt: 'فخ النون! ما زمن الفعل: نَامَ؟',
            sentence: 'نَامَ الطِّفْلُ فِي سَرِيرِهِ الهَادِئِ.',
            options: ['⏳ فعل ماضٍ', '🌱 فعل مضارع'],
            correct: 0,
            explain: '🌟 نَامَ فعل ماضٍ! النون من أصل الفعل والحدث انتهى، ومفتاح كشفه: يقبل التاء (نَامَتْ ✅) ويرفض السين (سَنَامَ ❌)!'
        },
        {
            word: 'نَنَامُ',
            trapType: 'النون الأولى',
            prompt: 'ما زمن الفعل: نَنَامُ؟',
            sentence: 'نَحْنُ نَنَامُ مُبَكِّرِينَ لِنَسْتَيْقِظَ بِنَشَاطٍ.',
            options: ['⏳ فعل ماضٍ', '🌱 فعل مضارع'],
            correct: 1,
            explain: '🌟 نَنَامُ فعل مضارع! النون تدل على نحن والحدث يتكرر، ومفتاح كشفه: يقبل السين (سَنَنَامُ ✅)!'
        },
        {
            word: 'أَخَذَ',
            trapType: 'همزة الألف',
            prompt: 'فخ الألف! ما زمن الفعل: أَخَذَ؟',
            sentence: 'أَخَذَ زَيْدٌ الجَائِزَةَ مِنْ مُعَلِّمِهِ.',
            options: ['⏳ فعل ماضٍ', '🌱 فعل مضارع'],
            correct: 0,
            explain: '🌟 أَخَذَ فعل ماضٍ! حدث وانتهى ومبني على الفتح، واختباره: أَخَذَتْ ✅!'
        },
        {
            word: 'أَرْسُمُ',
            trapType: 'همزة الألف',
            prompt: 'ما زمن الفعل: أَرْسُمُ؟',
            sentence: 'أَنَا أَرْسُمُ لَوْحَةً لِلْوَطَنِ.',
            options: ['⏳ فعل ماضٍ', '🌱 فعل مضارع'],
            correct: 1,
            explain: '🌟 أَرْسُمُ فعل مضارع للمتكلم! يقبل السين: سَأَرْسُمُ ✅، ومرفوع بالضمة ( ُ )!'
        },
        {
            word: 'تَكَلَّمَ',
            trapType: 'التاء الأولى',
            prompt: 'فخ التاء! ما زمن الفعل: تَكَلَّمَ؟',
            sentence: 'تَكَلَّمَ الطَّالِبُ بِثِقَةٍ وَفَصَاحَةٍ.',
            options: ['⏳ فعل ماضٍ', '🌱 فعل مضارع'],
            correct: 0,
            explain: '🌟 تَكَلَّمَ فعل ماضٍ! حدث وانتهى، ومفتاح كشفه: تَكَلَّمَتْ مِيرْنَا ✅!'
        },
        {
            word: 'تَتَكَلَّمُ',
            trapType: 'التاء الأولى',
            prompt: 'ما زمن الفعل: تَتَكَلَّمُ؟',
            sentence: 'مِيرْنَا تَتَكَلَّمُ اللُّغَةَ العَرَبِيَّةَ بِإِتْقَانٍ.',
            options: ['⏳ فعل ماضٍ', '🌱 فعل مضارع'],
            correct: 1,
            explain: '🌟 تَتَكَلَّمُ فعل مضارع! يقبل السين: سَتَتَكَلَّمُ ✅، ومرفوع بالضمة ( ُ )!'
        },
        {
            word: 'نَزَلَ',
            trapType: 'النون الأولى',
            prompt: 'فخ النون! ما زمن الفعل: نَزَلَ؟',
            sentence: 'نَزَلَ المَطَرُ مِنْ السَّمَاءِ أَمْسِ.',
            options: ['⏳ فعل ماضٍ', '🌱 فعل مضارع'],
            correct: 0,
            explain: '🌟 نَزَلَ فعل ماضٍ! النون أصلية، ومفتاح كشفه: نَزَلَتْ ✅ وسَنَزَلَ ❌!'
        },
        {
            word: 'نَنْزِلُ',
            trapType: 'النون الأولى',
            prompt: 'ما زمن الفعل: نَنْزِلُ؟',
            sentence: 'نَحْنُ نَنْزِلُ الدَّرَجَ بِهُدُوءٍ.',
            options: ['⏳ فعل ماضٍ', '🌱 فعل مضارع'],
            correct: 1,
            explain: '🌟 نَنْزِلُ فعل مضارع! يدل على نحن، ويقبل السين: سَنَنْزِلُ ✅!'
        }
    ];

    // ── 5. DATA: STORY DETECTIVE (محققة القصص) ───────────────────
    const STORIES = [
        {
            id: 0,
            title: 'مغامرة ميرنا في حديقة الزهور 🌸',
            description: 'اقرئي القصة بتمعّن، ثم اختاري القلم المناسب والوني كل فعل!',
            words: [
                { text: 'أَمْسِ', type: 'other', note: 'ظرف زمان' },
                { text: 'زَارَتْ', type: 'past', note: 'فعل ماضٍ تم وانتهى (تاء التأنيث الساكنة)' },
                { text: 'مِيرْنَا', type: 'noun', note: 'اسم إنسان' },
                { text: 'حَدِيقَةَ', type: 'noun', note: 'اسم مكان' },
                { text: 'الزُّهُورِ', type: 'noun', note: 'اسم نبات' },
                { text: '،', type: 'punct' },
                { text: 'وَشَاهَدَتْ', type: 'past', note: 'فعل ماضٍ (شَاهَدَتْ)' },
                { text: 'فَرَاشَةً', type: 'noun', note: 'اسم حشرة' },
                { text: 'مُلَوَّنَةً', type: 'noun', note: 'اسم صفة' },
                { text: '،', type: 'punct' },
                { text: 'وَقَطَفَتْ', type: 'past', note: 'فعل ماضٍ (قَطَفَتْ)' },
                { text: 'وَرْدَةً', type: 'noun', note: 'اسم نبات' },
                { text: 'حَمْرَاءَ', type: 'noun', note: 'اسم صفة' },
                { text: '.', type: 'punct' },
                { text: 'وَاليَوْمَ', type: 'other', note: 'ظرف زمان' },
                { text: 'تَرْسُمُ', type: 'present', note: 'فعل مضارع يحدث الآن (تَرْسُمُ)' },
                { text: 'مِيرْنَا', type: 'noun', note: 'اسم' },
                { text: 'تِلْكَ', type: 'other', note: 'اسم إشارة' },
                { text: 'الوَرْدَةَ', type: 'noun', note: 'اسم' },
                { text: 'فِي', type: 'other', note: 'حرف جر' },
                { text: 'دَفْتَرِهَا', type: 'noun', note: 'اسم جماد' },
                { text: '،', type: 'punct' },
                { text: 'وَتَسْقِي', type: 'present', note: 'فعل مضارع يحدث الآن (تَسْقِي)' },
                { text: 'شَجَرَةَ', type: 'noun', note: 'اسم' },
                { text: 'اليَاسَمِينِ', type: 'noun', note: 'اسم' },
                { text: '،', type: 'punct' },
                { text: 'وَتَبْتَسِمُ', type: 'present', note: 'فعل مضارع يحدث الآن (تَبْتَسِمُ)' },
                { text: 'بِفَرَحٍ', type: 'noun', note: 'حرف واسم' },
                { text: '.', type: 'punct' }
            ]
        },
        {
            id: 1,
            title: 'ميرنا ومكتبة المدرسة الهادئة 📚',
            description: 'ساعدي المحققة ميرنا في استخراج الأفعال الماضية والمضارعة!',
            words: [
                { text: 'فَتَحَتْ', type: 'past', note: 'فعل ماضٍ تم في الماضي' },
                { text: 'مِيرْنَا', type: 'noun', note: 'اسم إنسان' },
                { text: 'بَابَ', type: 'noun', note: 'اسم جماد' },
                { text: 'المَكْتَبَةِ', type: 'noun', note: 'اسم مكان' },
                { text: '،', type: 'punct' },
                { text: 'وَاخْتَارَتْ', type: 'past', note: 'فعل ماضٍ (اخْتَارَتْ)' },
                { text: 'قِصَّةً', type: 'noun', note: 'اسم جماد' },
                { text: 'مُمْتِعَةً', type: 'noun', note: 'اسم صفة' },
                { text: '،', type: 'punct' },
                { text: 'وَجَلَسَتْ', type: 'past', note: 'فعل ماضٍ (جَلَسَتْ)' },
                { text: 'عَلَى', type: 'other', note: 'حرف جر' },
                { text: 'المَقْعَدِ', type: 'noun', note: 'اسم مكان' },
                { text: '.', type: 'punct' },
                { text: 'وَالآنَ', type: 'other', note: 'ظرف زمان' },
                { text: 'تَقْرَأُ', type: 'present', note: 'فعل مضارع يحدث الآن (تَقْرَأُ)' },
                { text: 'مِيرْنَا', type: 'noun', note: 'اسم' },
                { text: 'بِشَغَفٍ', type: 'noun', note: 'حرف واسم' },
                { text: '،', type: 'punct' },
                { text: 'وَتَكْتُبُ', type: 'present', note: 'فعل مضارع يحدث الآن (تَكْتُبُ)' },
                { text: 'المَعْلُومَاتِ', type: 'noun', note: 'اسم' },
                { text: '،', type: 'punct' },
                { text: 'وَتَفْهَمُ', type: 'present', note: 'فعل مضارع مستمر (تَفْهَمُ)' },
                { text: 'دَرْسَهَا', type: 'noun', note: 'اسم' },
                { text: 'جَيِّدًا', type: 'noun', note: 'حال / صفة' },
                { text: '.', type: 'punct' }
            ]
        },
        {
            id: 2,
            title: 'ميرنا والصباح المشرق الجميل ☀️',
            description: 'نص ختامي لاختبار براعة ميرنا في تمييز الأفعال بدقة!',
            words: [
                { text: 'اسْتَيْقَظَتْ', type: 'past', note: 'فعل ماضٍ تم في الصباح الباكر' },
                { text: 'مِيرْنَا', type: 'noun', note: 'اسم' },
                { text: 'مُبَكِّرَةً', type: 'noun', note: 'صفة / حال' },
                { text: '،', type: 'punct' },
                { text: 'وَصَلَّتْ', type: 'past', note: 'فعل ماضٍ (صَلَّتْ)' },
                { text: 'صَلَاةَ', type: 'noun', note: 'اسم' },
                { text: 'الفَجْرِ', type: 'noun', note: 'اسم' },
                { text: '،', type: 'punct' },
                { text: 'وَتَنَاوَلَتْ', type: 'past', note: 'فعل ماضٍ (تَنَاوَلَتْ)' },
                { text: 'فَطُورَهَا', type: 'noun', note: 'اسم' },
                { text: 'اللَّذِيذَ', type: 'noun', note: 'اسم صفة' },
                { text: '.', type: 'punct' },
                { text: 'وَالآنَ', type: 'other', note: 'ظرف زمان' },
                { text: 'تَمْشِي', type: 'present', note: 'فعل مضارع يحدث الآن (تَمْشِي)' },
                { text: 'مِيرْنَا', type: 'noun', note: 'اسم' },
                { text: 'إِلَى', type: 'other', note: 'حرف جر' },
                { text: 'المَدْرَسَةِ', type: 'noun', note: 'اسم مكان' },
                { text: '،', type: 'punct' },
                { text: 'وَتُحَيِّي', type: 'present', note: 'فعل مضارع مستمر (تُحَيِّي)' },
                { text: 'مُعَلِّمَتَهَا', type: 'noun', note: 'اسم إنسان' },
                { text: '،', type: 'punct' },
                { text: 'وَتَتَعَلَّمُ', type: 'present', note: 'فعل مضارع مستمر (تَتَعَلَّمُ)' },
                { text: 'لُغَتَهَا', type: 'noun', note: 'اسم' },
                { text: 'الجَمِيلَةَ', type: 'noun', note: 'اسم صفة' },
                { text: '.', type: 'punct' }
            ]
        }
    ];

    // ── 6. STATE & PERSISTENCE ────────────────────────────────────
    const emptyProgress = () => ({
        unlocked: 0,
        completed: [],
        mastered: false,
        previousMastery: false,
        bestExam: 0,
        rewarded: [],
        bonuses: [],
        trapsCompleted: false,
        storiesCompleted: []
    });

    let progress = emptyProgress();
    let state = null;
    let container = null;

    const num = value => String(value).replace(/\d/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);

    function shuffle(items) {
        const copy = [...items];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    function loadProgress() {
        let stored = Utils.storage.get(STORAGE_KEY, null);
        if (!stored) {
            const old = Utils.storage.get('arabicTensesProgressV2', null) || Utils.storage.get('arabicTensesProgressV1', null);
            if (old && typeof old === 'object' && !Array.isArray(old)) {
                stored = {
                    ...old,
                    mastered: old.mastered === true,
                    trapsCompleted: false,
                    storiesCompleted: []
                };
                Utils.storage.set(STORAGE_KEY, stored);
            }
        }
        if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return emptyProgress();
        const completed = Array.isArray(stored.completed)
            ? [...new Set(stored.completed.filter(i => Number.isInteger(i) && i >= 0 && i < FINAL_STAGE))] : [];
        return {
            unlocked: Math.min(FINAL_STAGE, completed.reduce((level, i) => Math.max(level, i + 1), 0)),
            completed,
            mastered: stored.mastered === true,
            previousMastery: stored.previousMastery === true,
            bestExam: Number.isInteger(stored.bestExam) ? Math.min(12, Math.max(0, stored.bestExam)) : 0,
            rewarded: Array.isArray(stored.rewarded) ? stored.rewarded.filter(v => typeof v === 'string') : [],
            bonuses: Array.isArray(stored.bonuses) ? stored.bonuses.filter(Number.isInteger) : [],
            trapsCompleted: stored.trapsCompleted === true,
            storiesCompleted: Array.isArray(stored.storiesCompleted) ? stored.storiesCompleted.filter(Number.isInteger) : []
        };
    }

    function save() {
        Utils.storage.set(STORAGE_KEY, progress);
    }

    function init() {
        container = document.getElementById('arabic-tenses-container');
        if (!container) return;
        container.removeEventListener('click', onClick);
        container.addEventListener('click', onClick);
        container.removeEventListener('input', onInput);
        container.addEventListener('input', onInput);
        container.removeEventListener('submit', onSubmit);
        container.addEventListener('submit', onSubmit);
        progress = loadProgress();

        state = {
            mode: 'journey', // 'journey' | 'keys' | 'traps' | 'story'
            // Journey state:
            stage: null,
            demo: 0,
            index: 0,
            questions: [],
            choices: [],
            wrong: [],
            hadMistake: false,
            firstTry: 0,
            streak: 0,
            answered: false,
            result: false,
            feedback: null,
            magicHelperOpen: false,

            // Keys Lab state:
            labVerb: LAB_PRESET_VERBS[0].verb,
            labKey: 'seen', // 'seen' | 'taa' | 'lam'
            labResult: null,
            customInput: '',

            // Tricky Verbs Trap state:
            trapIndex: 0,
            trapScore: 0,
            trapChoices: [],
            trapWrong: [],
            trapAnswered: false,
            trapFeedback: null,
            trapDone: false,

            // Story Detective state:
            storyId: 0,
            storyPen: 'past', // 'past' | 'present'
            foundPast: [],
            foundPresent: [],
            storyToast: null,
            storyCompleted: false
        };

        // Initialize first lab result
        evaluateLabTest();
        prepareTrapQuestion();

        render();
    }

    function cleanup() {
        if (container) {
            container.removeEventListener('click', onClick);
            container.removeEventListener('input', onInput);
            container.removeEventListener('submit', onSubmit);
        }
        if (typeof AudioCoordinator !== 'undefined') AudioCoordinator.stopAllForNavigation();
        container = null;
        state = null;
    }

    function speak(text) {
        if (text && typeof AudioCoordinator !== 'undefined') {
            AudioCoordinator.speak(text, { lang: 'ar-SA', rate: 0.82 });
        }
    }

    function focusContent(selector) {
        requestAnimationFrame(() => {
            const target = container?.querySelector(selector);
            if (!target) return;
            target.focus({ preventScroll: true });
            target.scrollIntoView({
                behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
                block: 'start'
            });
        });
    }

    // ── 7. MAGIC KEYS TEST EVALUATOR ──────────────────────────────
    function testVerbLogic(rawVerb, key) {
        const verb = (rawVerb || '').trim();
        if (!verb) return null;

        // Check against curated preset library
        const match = LAB_PRESET_VERBS.find(p => p.verb === verb);
        let isPast = null;
        if (match) {
            isPast = match.isPast;
        } else {
            // Intelligent heuristic for custom verbs
            const clean = verb.replace(/[\u064B-\u065F\u0670]/g, ''); // strip diacritics
            if (clean.endsWith('ت') || clean.endsWith('نا') || clean.endsWith('تم') || clean.endsWith('وا')) {
                isPast = true;
            } else if (clean.startsWith('ي') || clean.startsWith('ت') || clean.startsWith('ن') || (clean.startsWith('أ') && clean.length > 3)) {
                isPast = false;
            } else {
                isPast = true;
            }
        }

        if (key === 'seen') {
            if (!isPast) {
                const combined = 'سَـ' + verb;
                return {
                    fit: true,
                    combined,
                    keyLabel: 'مفتاح السين (سَـ)',
                    spoken: `سَيَـ${verb}`,
                    badge: '✅ يقبل السين بكل سهولة!',
                    verdict: 'فعل مضارع 🌱',
                    explanation: `أحسنتِ! الفعل قبل السين السحرية: (${combined}). السين تدل على المستقبل ولا تدخل إلا على الفعل المضارع!`
                };
            } else {
                const combined = 'سَـ' + verb;
                return {
                    fit: false,
                    combined,
                    keyLabel: 'مفتاح السين (سَـ)',
                    spoken: combined,
                    badge: '❌ يرفض السين بشدة!',
                    verdict: 'فعل ماضٍ ⏳',
                    explanation: `انتبهي! لا يمكننا أبداً أن نقول في لغتنا الجميلة: (${combined})! رفض الفعل مفتاح السين لأنه فِعْلٌ مَاضٍ حَدَثَ وَانْتَهَى!`
                };
            }
        } else if (key === 'taa') {
            if (isPast) {
                const combined = verb.endsWith('تْ') ? verb : (verb + 'ـتْ');
                return {
                    fit: true,
                    combined,
                    keyLabel: 'مفتاح تاء التأنيث (ـتْ)',
                    spoken: combined,
                    badge: '✅ يقبل تاء التأنيث الساكنة!',
                    verdict: 'فعل ماضٍ ⏳',
                    explanation: `رائع! قبل تاء التأنيث الساكنة بكل سلاسة: (${combined} مِيرْنَا). تاء التأنيث هي حارسة الفعل الماضي فقط!`
                };
            } else {
                const combined = verb + 'ـتْ';
                return {
                    fit: false,
                    combined,
                    keyLabel: 'مفتاح تاء التأنيث (ـتْ)',
                    spoken: combined,
                    badge: '❌ يرفض تاء التأنيث!',
                    verdict: 'فعل مضارع 🌱',
                    explanation: `لا يمكن في العربية أن نقول: (${combined})! المضارع لا يقبل تاء التأنيث الساكنة في آخره، إذن هو فِعْلٌ مُضَارِعٌ!`
                };
            }
        } else if (key === 'lam') {
            if (!isPast) {
                const combined = 'لَمْ ' + verb;
                return {
                    fit: true,
                    combined,
                    keyLabel: 'مفتاح الجزم (لَمْ)',
                    spoken: combined,
                    badge: '✅ يقبل أداة الجزم لَمْ!',
                    verdict: 'فعل مضارع 🌱',
                    explanation: `ممتاز! أداة الجزم (لَمْ) لا تدخل إلا على الفعل المضارع وتجزمه بالسكون، كما تعلمنا في مختبر الأسرار!`
                };
            } else {
                const combined = 'لَمْ ' + verb;
                return {
                    fit: false,
                    combined,
                    keyLabel: 'مفتاح الجزم (لَمْ)',
                    spoken: combined,
                    badge: '❌ لا يدخل على الماضي!',
                    verdict: 'فعل ماضٍ ⏳',
                    explanation: `أداة الجزم (لَمْ) لا تدخل على الفعل الماضي أبداً! (لا يصح لَمْ كَتَبَ). لذلك فهو فِعْلٌ مَاضٍ!`
                };
            }
        }
        return null;
    }

    function evaluateLabTest() {
        if (!state) return;
        state.labResult = testVerbLogic(state.labVerb, state.labKey);
    }

    // ── 8. HARAKAT RADAR HELPER ───────────────────────────────────
    function getHarakatBadge(word, isPast) {
        if (!word) return '';
        if (isPast) {
            if (word.endsWith('تْ')) {
                return `<div class="tt-haraka-radar is-past"><span>⏳ ماضٍ للمؤنث · ينتهي بتاء التأنيث الساكنة (ـتْ)</span></div>`;
            }
            return `<div class="tt-haraka-radar is-past"><span>⏳ ماضٍ · مبني على الفتح ( َ ) في آخره</span></div>`;
        } else {
            return `<div class="tt-haraka-radar is-present"><span>🌱 مضارع · مرفوع بالضمة ( ُ ) في آخره</span></div>`;
        }
    }

    // ── 9. JOURNEY MECHANICS ──────────────────────────────────────
    function startStage(stage) {
        if (!state || !Number.isInteger(stage) || stage < 0 || stage > progress.unlocked) return;
        state.mode = 'journey';
        state.stage = stage;
        state.index = 0;
        state.firstTry = 0;
        state.streak = 0;
        state.result = false;
        state.magicHelperOpen = false;
        state.questions = stage === FINAL_STAGE
            ? shuffle(['sort', 'change', 'contrast'].flatMap(kind =>
                shuffle(STAGES[stage].questions.filter(q => q.kind === kind)).slice(0, 4)))
            : STAGES[stage].questions;
        prepareQuestion();
        render();
        focusContent('.tt-question');
    }

    function prepareQuestion() {
        const q = state.questions[state.index];
        state.choices = shuffle(q.options.map((label, index) => ({ label, correct: index === q.correct })));
        state.wrong = [];
        state.hadMistake = false;
        state.answered = false;
        state.feedback = null;
        state.magicHelperOpen = false;
    }

    function answer(index) {
        if (!state || state.stage === null || state.result || state.answered ||
            !Number.isInteger(index) || state.wrong.includes(index)) return;
        const choice = state.choices[index];
        if (!choice) return;
        const q = state.questions[state.index];
        if (!choice.correct) {
            state.hadMistake = true;
            state.streak = 0;
            state.wrong.push(index);
            state.feedback = { correct: false, text: q.hint };
            Utils.playSound('wrong-sound');
            render();
            container.querySelector('.tt-choice:not(:disabled)')?.focus();
            return;
        }
        state.answered = true;
        if (!state.hadMistake) {
            state.firstTry++;
            state.streak++;
        }
        state.feedback = { correct: true, text: q.explain };
        Utils.playSound('correct-sound');
        const rewardId = `${state.stage}-${q.id}`;
        if (!progress.rewarded.includes(rewardId)) {
            progress.rewarded.push(rewardId);
            save();
            app.addReward(1, 3);
        }
        render();
        container.querySelector('.tt-next')?.focus();
    }

    function finishStage() {
        const stage = state.stage;
        const passed = stage < 3 || state.firstTry >= (STAGES[stage].required || state.questions.length);
        if (stage === FINAL_STAGE) {
            progress.bestExam = Math.max(progress.bestExam, state.firstTry);
            if (passed) {
                progress.mastered = true;
                app.completeDailyChallengeFor('arabicTenses');
                if (typeof Utils.triggerConfetti === 'function') Utils.triggerConfetti();
            }
        } else if (passed && !progress.completed.includes(stage)) {
            progress.completed.push(stage);
            progress.unlocked = Math.max(progress.unlocked, stage + 1);
            if (typeof Utils.triggerConfetti === 'function') Utils.triggerConfetti();
        }
        if (passed && !progress.bonuses.includes(stage)) {
            progress.bonuses.push(stage);
            app.addReward([3, 5, 6, 7, 9, 15][stage], [10, 15, 20, 25, 30, 50][stage]);
        }
        save();
        state.result = true;
        render();
        focusContent('.tt-result h2');
    }

    function next() {
        if (!state || !state.answered || state.result) return;
        if (++state.index === state.questions.length) finishStage();
        else { prepareQuestion(); render(); focusContent('.tt-question'); }
    }

    // ── 10. TRICKY VERBS TRAP MECHANICS ───────────────────────────
    function prepareTrapQuestion() {
        if (!state) return;
        const t = TRICKY_VERBS_QUESTIONS[state.trapIndex];
        state.trapChoices = t.options.map((label, i) => ({ label, correct: i === t.correct }));
        state.trapWrong = [];
        state.trapAnswered = false;
        state.trapFeedback = null;
    }

    function answerTrap(choiceIndex) {
        if (!state || state.trapAnswered || state.trapWrong.includes(choiceIndex)) return;
        const current = TRICKY_VERBS_QUESTIONS[state.trapIndex];
        const isCorrect = state.trapChoices[choiceIndex].correct;

        if (!isCorrect) {
            state.trapWrong.push(choiceIndex);
            state.trapFeedback = {
                correct: false,
                text: `احذري! هذا ${current.trapType}. جربي تطبيق المفتاح السحري في ذهنكِ أولاً!`
            };
            Utils.playSound('wrong-sound');
            render();
            return;
        }

        state.trapAnswered = true;
        if (state.trapWrong.length === 0) {
            state.trapScore++;
        }
        state.trapFeedback = {
            correct: true,
            text: current.explain
        };
        Utils.playSound('correct-sound');
        render();
    }

    function nextTrap() {
        if (!state || !state.trapAnswered) return;
        if (state.trapIndex + 1 < TRICKY_VERBS_QUESTIONS.length) {
            state.trapIndex++;
            prepareTrapQuestion();
            render();
        } else {
            state.trapDone = true;
            if (!progress.trapsCompleted) {
                progress.trapsCompleted = true;
                save();
                app.addReward(5, 20);
                if (typeof Utils.triggerConfetti === 'function') Utils.triggerConfetti();
            }
            render();
        }
    }

    // ── 11. STORY DETECTIVE MECHANICS ─────────────────────────────
    function onStoryWordClick(wordIndex) {
        if (!state || state.storyCompleted) return;
        const story = STORIES[state.storyId];
        const wordObj = story.words[wordIndex];
        if (!wordObj || wordObj.type === 'punct') return;

        // Check if already found
        if (state.foundPast.includes(wordIndex) || state.foundPresent.includes(wordIndex)) {
            state.storyToast = { text: '✨ أحسنتِ! لقد اكتشفتِ هذه الكلمة سابقاً!', type: 'info' };
            render();
            return;
        }

        const activePen = state.storyPen; // 'past' or 'present'

        if (activePen === 'past') {
            if (wordObj.type === 'past') {
                state.foundPast.push(wordIndex);
                state.storyToast = { text: `🌟 رائع! (${wordObj.text}) فعل ماضٍ: ${wordObj.note}`, type: 'info' };
                Utils.playSound('correct-sound');
                checkStoryCompletion();
                render();
            } else if (wordObj.type === 'present') {
                state.storyToast = { text: `🌱 انتبهي! (${wordObj.text}) فعل مضارع يحدث الآن؛ استخدمي قلم المضارع الأخضر!`, type: 'wrong' };
                Utils.playSound('wrong-sound');
                render();
            } else {
                state.storyToast = { text: `💡 كلمة (${wordObj.text}) ليست فعلاً؛ هي ${wordObj.note}!`, type: 'wrong' };
                Utils.playSound('wrong-sound');
                render();
            }
        } else { // activePen === 'present'
            if (wordObj.type === 'present') {
                state.foundPresent.push(wordIndex);
                state.storyToast = { text: `🌱 ممتاز! (${wordObj.text}) فعل مضارع: ${wordObj.note}`, type: 'info' };
                Utils.playSound('correct-sound');
                checkStoryCompletion();
                render();
            } else if (wordObj.type === 'past') {
                state.storyToast = { text: `⏳ انتبهي! (${wordObj.text}) فعل ماضٍ تم وانتهى؛ استخدمي قلم الماضي الذهبي!`, type: 'wrong' };
                Utils.playSound('wrong-sound');
                render();
            } else {
                state.storyToast = { text: `💡 كلمة (${wordObj.text}) ليست فعلاً؛ هي ${wordObj.note}!`, type: 'wrong' };
                Utils.playSound('wrong-sound');
                render();
            }
        }
    }

    function checkStoryCompletion() {
        const story = STORIES[state.storyId];
        const totalPast = story.words.filter(w => w.type === 'past').length;
        const totalPresent = story.words.filter(w => w.type === 'present').length;

        if (state.foundPast.length >= totalPast && state.foundPresent.length >= totalPresent) {
            state.storyCompleted = true;
            if (!progress.storiesCompleted.includes(state.storyId)) {
                progress.storiesCompleted.push(state.storyId);
                save();
                app.addReward(3, 15);
                if (typeof Utils.triggerConfetti === 'function') Utils.triggerConfetti();
            }
        }
    }

    function switchStory(id) {
        if (!state) return;
        state.storyId = id;
        state.foundPast = [];
        state.foundPresent = [];
        state.storyToast = null;
        state.storyCompleted = false;
        render();
    }

    // ── 12. EVENT HANDLERS ────────────────────────────────────────
    function onClick(event) {
        const button = event.target.closest('button[data-action]');
        if (!button || !container || !container.contains(button) || !state) return;
        const { action } = button.dataset;
        const index = Number(button.dataset.index);

        if (action === 'exit') app.exitArabicTenses();
        else if (action === 'switch-mode') {
            state.mode = button.dataset.mode;
            render();
        }
        else if (action === 'map') { state.stage = null; state.mode = 'journey'; render(); }
        else if (action === 'demo') { state.demo = (state.demo + 1) % DEMOS.length; render(); }
        else if (action === 'demo-speak') {
            const d = DEMOS[state.demo];
            speak(index === 0 ? `أَمْسِ ${d.past} مِيرْنَا ${d.object}` : `الآنَ ${d.present} مِيرْنَا ${d.object}`);
        }
        else if (action === 'start' || action === 'restart') startStage(index);
        else if (action === 'answer') answer(index);
        else if (action === 'speak' && state.stage !== null && !state.result) speak(state.questions[state.index].sound);
        else if (action === 'next') next();
        else if (action === 'toggle-magic-drawer') {
            state.magicHelperOpen = !state.magicHelperOpen;
            render();
            if (state.magicHelperOpen) {
                const q = state.questions[state.index];
                const verb = q.word || q.testVerb || 'كَتَبَ';
                const test = testVerbLogic(verb, 'seen');
                if (test) speak(test.spoken);
            }
        }
        else if (action === 'speak-magic-test') {
            const verb = button.dataset.verb;
            const key = button.dataset.key;
            const test = testVerbLogic(verb, key);
            if (test) speak(test.spoken + '... ' + test.explanation);
        }
        // Lab Actions
        else if (action === 'select-lab-verb') {
            state.labVerb = button.dataset.verb;
            evaluateLabTest();
            render();
            if (state.labResult) speak(state.labResult.spoken);
        }
        else if (action === 'select-lab-key') {
            state.labKey = button.dataset.key;
            evaluateLabTest();
            render();
            if (state.labResult) speak(state.labResult.spoken);
        }
        else if (action === 'speak-lab-result') {
            if (state.labResult) speak(state.labResult.spoken + '... ' + state.labResult.explanation);
        }
        // Trap Actions
        else if (action === 'answer-trap') answerTrap(index);
        else if (action === 'next-trap') nextTrap();
        else if (action === 'restart-traps') {
            state.trapIndex = 0;
            state.trapScore = 0;
            state.trapDone = false;
            prepareTrapQuestion();
            render();
        }
        // Story Actions
        else if (action === 'select-story') switchStory(index);
        else if (action === 'select-pen') {
            state.storyPen = button.dataset.pen;
            render();
        }
        else if (action === 'story-word') {
            onStoryWordClick(Number(button.dataset.wordIdx));
        }
    }

    function onInput(event) {
        if (!state) return;
        if (event.target.classList.contains('tt-custom-verb-input')) {
            state.customInput = event.target.value;
        }
    }

    function onSubmit(event) {
        if (!state) return;
        event.preventDefault();
        const custom = (state.customInput || '').trim();
        if (custom) {
            state.labVerb = custom;
            evaluateLabTest();
            render();
            if (state.labResult) speak(state.labResult.spoken);
        }
    }

    // ── 13. RENDERERS ─────────────────────────────────────────────
    function render() {
        if (!container || !state) return;
        container.innerHTML = `
            <div class="tt-journey" dir="rtl">
                <header class="tt-top">
                    <button class="tt-plain-btn" data-action="exit">↩ العودة ${app.state.openedFromArabicKingdom ? 'إلى المملكة' : 'للأقسام'}</button>
                    <span class="tt-top-tag">أكاديمية ميرنا · اللغة العربية ✨</span>
                </header>

                <div class="tt-hero">
                    <div class="tt-orbit" aria-hidden="true"><span>✦</span><span>✧</span><span>✦</span></div>
                    <div class="tt-hero-stars" aria-hidden="true">✦ ✧ ✦</div>
                    <div class="tt-hero-icon" aria-hidden="true"><span>⏳</span><span>🌱</span></div>
                    <div>
                        <p class="tt-eyebrow">مغامرة تفاعلية متكاملة في عالم الأفعال</p>
                        <h1>رحلة الماضي والمضارع</h1>
                        <p>تعلّمي التمييز بثقة 100% مع المفاتيح السحرية وصائدة الفخاخ وقصص ميرنا الممتعة!</p>
                    </div>
                    <div class="tt-hero-status">
                        ${progress.mastered ? '👑 وسام الإتقان المستقل' : `🗺️ ${num(progress.completed.length)} من ${num(FINAL_STAGE)} محطات تدريبية`}
                    </div>
                </div>

                ${renderModeNav()}

                ${state.mode === 'keys' ? renderKeysLab() :
                  state.mode === 'traps' ? renderTraps() :
                  state.mode === 'story' ? renderStoryDetective() :
                  (state.stage === null ? renderIntro() : state.result ? renderResult() : renderQuestion())}
            </div>`;
    }

    function renderModeNav() {
        return `
            <nav class="tt-mode-nav" aria-label="أقسام رحلة الأفعال">
                <button class="tt-mode-tab ${state.mode === 'journey' ? 'is-active' : ''}" data-action="switch-mode" data-mode="journey">
                    <span>🗺️</span>
                    <strong>رحلة المحطات الست</strong>
                </button>
                <button class="tt-mode-tab ${state.mode === 'keys' ? 'is-active' : ''}" data-action="switch-mode" data-mode="keys">
                    <span>🪄</span>
                    <strong>مختبر المفاتيح السحرية</strong>
                </button>
                <button class="tt-mode-tab ${state.mode === 'traps' ? 'is-active' : ''}" data-action="switch-mode" data-mode="traps">
                    <span>🦊</span>
                    <strong>صائدة الفخاخ الخادعة</strong>
                    ${progress.trapsCompleted ? '<span style="color:#facc15">★</span>' : ''}
                </button>
                <button class="tt-mode-tab ${state.mode === 'story' ? 'is-active' : ''}" data-action="switch-mode" data-mode="story">
                    <span>📖</span>
                    <strong>محققة القصص والنصوص</strong>
                    ${progress.storiesCompleted.length > 0 ? `<small>(${num(progress.storiesCompleted.length)}/3)</small>` : ''}
                </button>
            </nav>`;
    }

    function renderPath() {
        return `<nav class="tt-path" aria-label="محطات رحلة الزمن">${STAGES.map((stage, i) => `
            <button class="tt-path-step ${i === state.stage ? 'is-current' : ''} ${progress.completed.includes(i) || (i === FINAL_STAGE && progress.mastered) ? 'is-done' : ''} ${i >= 3 ? 'is-expert' : ''}"
                data-action="start" data-index="${i}" ${i > progress.unlocked ? 'disabled' : ''}
                ${i === state.stage ? 'aria-current="step"' : ''}>
                <span class="tt-path-icon">${i > progress.unlocked ? '🔒' : stage.icon}</span>
                <span>${stage.label}</span>
                <small>${i === FINAL_STAGE && progress.mastered ? 'مُتقَن' : progress.completed.includes(i) ? 'أُنجزت' : i > progress.unlocked ? 'مغلقة' : i >= 3 ? 'بلا تلميحات' : `المحطة ${num(i + 1)}`}</small>
            </button>`).join('')}</nav>`;
    }

    function renderIntro() {
        const d = DEMOS[state.demo];
        return `
            <section class="tt-board tt-lesson" aria-label="درس الزمن المصوّر">
                <div class="tt-section-head">
                    <span class="tt-kicker">01 / اكتشفي الفكرة</span>
                    <h2>آلة الزمن: الفعل نفسه، زمنان مختلفان!</h2>
                    <p>راقبي ما فعلته مِيرْنَا أَمْسِ وما تفعله الآنَ. اضغطي لتغيير المثال واستمعي إليه.</p>
                </div>
                <div class="tt-time-cards">
                    <div class="tt-time-card tt-yesterday">
                        <span class="tt-time-label">🌙 أَمْسِ · حَدَثَ وانتهى</span>
                        <span class="tt-time-picture" aria-hidden="true">${d.icon}</span>
                        <strong><em>${d.past}</em> مِيرْنَا ${d.object}</strong>
                        <span class="tt-time-type">فعل ماضٍ (مبني على الفتح أو تاء التأنيث)</span>
                        <button class="tt-audio" data-action="demo-speak" data-index="0" aria-label="استمعي إلى مثال الماضي">🔊 استمعي</button>
                    </div>
                    <div class="tt-time-bridge" aria-hidden="true">⇠</div>
                    <div class="tt-time-card tt-today">
                        <span class="tt-time-label">☀️ الآنَ · يحدث الآن</span>
                        <span class="tt-time-picture" aria-hidden="true">${d.icon}</span>
                        <strong><em>${d.present}</em> مِيرْنَا ${d.object}</strong>
                        <span class="tt-time-type">فعل مضارع (مرفوع بالضمة، يقبل سَـ)</span>
                        <button class="tt-audio" data-action="demo-speak" data-index="1" aria-label="استمعي إلى مثال المضارع">🔊 استمعي</button>
                    </div>
                </div>

                <div class="tt-teach-tip">
                    💡 <span><strong>قاعدة المفاتيح الذهبية:</strong> إذا شككتِ في أي فعل، جربي مفتاح السين (سَـ)؛ فإن قبله فهو مضارع (سَيَكْتُبُ ✅). أو جربي تاء التأنيث (ـتْ)؛ فإن قبلها فهو ماضٍ (كَتَبَتْ ✅)!</span>
                </div>

                <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:12px;">
                    <button class="tt-secondary" data-action="demo">🔄 مثال جديد <span>${num(state.demo + 1)} / ${num(DEMOS.length)}</span></button>
                    <button class="tt-secondary" data-action="switch-mode" data-mode="keys">🪄 افتحي مختبر المفاتيح السحرية</button>
                    <button class="tt-secondary" data-action="switch-mode" data-mode="traps">🦊 صائدة الفخاخ اللغوية</button>
                </div>
            </section>

            <section class="tt-board tt-map">
                <div class="tt-section-head">
                    <span class="tt-kicker">02 / خطّة المغامرة</span>
                    <h2>ست محطات نحو الإتقان الحقيقي 👑</h2>
                    <p>تبدأ الرحلة بمساعدة، ثم تختفي كلمات الوقت. أجيبي من صيغة الفعل وحدها!</p>
                </div>
                ${renderPath()}
                <button class="tt-primary" data-action="start" data-index="${progress.mastered ? FINAL_STAGE : progress.unlocked}">
                    ${progress.mastered ? '👑 أعيدي تحدي الإتقان' : progress.unlocked ? '✨ أكملي الرحلة' : '🚀 هيا نبدأ الرحلة'}
                </button>
                ${progress.mastered ? `<p class="tt-mastered">🏆 وسام الخبيرة: ${num(12)} / ${num(12)} بلا تلميحات ومن أول محاولة!</p>` : ''}
            </section>`;
    }

    function renderQuestion() {
        const stage = STAGES[state.stage];
        const q = state.questions[state.index];
        const percent = (state.index / state.questions.length) * 100;
        const targetVerb = q.word || q.testVerb || 'كَتَبَ';
        const isPastGuess = q.isPast !== undefined ? q.isPast : (q.correct === 0);

        return `<div class="tt-board tt-workshop ${state.stage >= 3 ? 'is-expert' : ''}">
            ${renderPath()}
            <div class="tt-round-head">
                <div>
                    <span class="tt-kicker">${stage.icon} ${stage.name}</span>
                    <h2>${stage.subtitle}</h2>
                </div>
                <span class="tt-count">${num(state.index + 1)} / ${num(state.questions.length)}</span>
            </div>
            <div class="tt-progress" role="progressbar" aria-label="تقدم المحطة" aria-valuenow="${state.index}" aria-valuemin="0" aria-valuemax="${state.questions.length}">
                <span style="width:${percent}%"></span>
            </div>

            ${state.stage < 3 ? '<div class="tt-memory">💡 أَمْسِ: ماضٍ انتهى · الآنَ / كُلَّ يَوْمٍ: مضارع يحدث أو يتكرر. لاحظي مَن قام بالفعل أيضًا!</div>' : ''}
            ${state.stage >= 3 ? `<div class="tt-expert-note">🧠 بدون كلمات وقت · اعتمدي على صيغة الفعل أو استعيني بالمفتاح السحري!</div>` : ''}
            ${state.streak >= 3 ? `<div class="tt-streak" aria-live="polite">🔥 ${num(state.streak)} إجابات متتالية من أول محاولة!</div>` : ''}

            <div class="tt-question" data-kind="${q.kind}" data-question-id="${q.id}" tabindex="-1">
                <p class="tt-question-label">${q.prompt}</p>
                ${q.before ? `<div class="tt-before"><span>من هذا الزمن</span><strong>${q.before}</strong></div>` : ''}

                <div class="tt-word-box">
                    ${q.word ? `<div class="tt-word">${q.word}</div>` : ''}
                    ${q.word ? getHarakatBadge(q.word, isPastGuess) : ''}
                </div>

                <div class="tt-scene">${q.scene.replace('___', '<span class="tt-blank">؟</span>')}</div>

                <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap; justify-content:center;">
                    <button class="tt-audio" data-action="speak" aria-label="استمعي إلى المثال">🔊 استمعي للمثال</button>
                    <button class="tt-magic-trigger-btn" data-action="toggle-magic-drawer">
                        <span>🪄</span>
                        <span>${state.magicHelperOpen ? 'إخفاء المفتاح السحري' : 'استعيني بالمفتاح السحري (سَـ و ـتْ)'}</span>
                    </button>
                </div>

                ${state.magicHelperOpen ? renderInQuestionMagicDrawer(targetVerb) : ''}
            </div>

            <div class="tt-options" aria-label="الاختيارات">${state.choices.map((choice, i) => `
                <button class="tt-choice ${state.answered && choice.correct ? 'is-correct' : ''} ${state.wrong.includes(i) ? 'is-wrong' : ''}"
                    data-action="answer" data-index="${i}" ${state.answered || state.wrong.includes(i) ? 'disabled' : ''}>
                    <span>${choice.label}</span>
                    <span aria-hidden="true">${state.answered && choice.correct ? '✓' : state.wrong.includes(i) ? '↻' : '←'}</span>
                </button>`).join('')}</div>

            <div class="tt-feedback ${state.feedback ? (state.feedback.correct ? 'tt-good' : 'tt-try') : ''}" role="status" aria-live="polite">
                ${state.feedback ? `${state.feedback.correct ? '🌟 أحسنتِ! ' : '💡 جربي من جديد: '}${state.feedback.text}` : 'اقرئي بتمعّن، ثم اختاري إجابتكِ. يمكنكِ إعادة المحاولة بلا عقوبة.'}
                ${state.answered && !state.hadMistake ? '<span class="tt-sparkles" aria-hidden="true">✦ ✧ ✦</span>' : ''}
            </div>

            <div class="tt-workshop-actions">
                <button class="tt-plain-btn" data-action="map">🗺️ خريطة الرحلة</button>
                ${state.answered ? `<button class="tt-primary tt-next" data-action="next">${state.index === state.questions.length - 1 ? '🏁 نتيجة المحطة' : 'السؤال التالي ←'}</button>` : ''}
            </div>
        </div>`;
    }

    function renderInQuestionMagicDrawer(verb) {
        const testSeen = testVerbLogic(verb, 'seen');
        const testTaa = testVerbLogic(verb, 'taa');

        return `
            <div class="tt-magic-drawer" role="region" aria-label="فحص المفتاح السحري">
                <div class="tt-magic-drawer-head">
                    <h4><span>🪄</span> كشف زمن الفعل (${verb}) بالمفتاحين:</h4>
                    <button class="tt-magic-close-btn" data-action="toggle-magic-drawer" aria-label="إغلاق">✕</button>
                </div>
                <div class="tt-magic-tests-grid">
                    <div class="tt-magic-test-card ${testSeen?.fit ? 'is-fit' : 'is-reject'}">
                        <span class="tt-magic-test-key">🔮 مفتاح السين (سَـ)</span>
                        <span class="tt-magic-test-result">${testSeen?.combined}</span>
                        <span class="tt-magic-test-verdict">${testSeen?.badge}</span>
                        <button class="tt-plain-btn" style="padding:4px 8px; font-size:0.8rem; min-height:30px;"
                            data-action="speak-magic-test" data-verb="${verb}" data-key="seen">🔊 اسمعي</button>
                    </div>
                    <div class="tt-magic-test-card ${testTaa?.fit ? 'is-fit' : 'is-reject'}">
                        <span class="tt-magic-test-key">👑 مفتاح التاء (ـتْ)</span>
                        <span class="tt-magic-test-result">${testTaa?.combined}</span>
                        <span class="tt-magic-test-verdict">${testTaa?.badge}</span>
                        <button class="tt-plain-btn" style="padding:4px 8px; font-size:0.8rem; min-height:30px;"
                            data-action="speak-magic-test" data-verb="${verb}" data-key="taa">🔊 اسمعي</button>
                    </div>
                </div>
                <div class="tt-magic-drawer-summary">
                    💡 <strong>النتيجة الأكيدة:</strong> ${testSeen?.fit ? 'يقبل السين ← إذن هو فِعْلٌ مُضَارِعٌ 🌱' : 'يقبل تاء التأنيث ويرفض السين ← إذن هو فِعْلٌ مَاضٍ ⏳'}
                </div>
            </div>`;
    }

    function renderResult() {
        const stage = STAGES[state.stage];
        const total = state.questions.length;
        const perfect = state.firstTry === total;
        const exam = state.stage === FINAL_STAGE;
        const passed = state.stage < 3 || state.firstTry >= (stage.required || total);

        return `<section class="tt-board tt-result">
            <div class="tt-result-icon" aria-hidden="true">${exam ? perfect ? '👑' : '💪' : passed ? '🎉' : '🔍'}</div>
            <span class="tt-kicker">${stage.icon} ${stage.name}</span>
            <h2 tabindex="-1">${exam ? perfect ? 'وسام الخبيرة لكِ يا ميرنا!' : 'قريبة جدًا من وسام الخبيرة!' : passed ? 'رائع! فتحتِ المحطة التالية' : 'بقي تدريب صغير ونفتح المحطة!'}</h2>
            <p class="tt-result-score">${num(state.firstTry)} / ${num(total)} <small>صحيحة من أول محاولة</small></p>
            <p>${exam ? perfect ? 'تعرّفتِ على الأفعال وحوّلتِها دون كلمات وقت، وأجبتِ من أول مرة! واصلي المراجعة لتبقى مهارتكِ قوية.' : 'حللتِ جميع الأسئلة! أعيدي التحدي لتحصلي على ١٢ من ١٢ من أول مرة.' : passed ? 'عمل ممتاز! يمكنكِ إعادة التدريب أو متابعة الرحلة.' : `تحتاجين ${num(stage.required)} من ${num(total)} من أول محاولة للعبور. راجعي الفعل بالمفاتيح السحرية ثم أعيدي المحاولة!`}</p>
            <div class="tt-result-actions">
                <button class="tt-primary" data-action="${passed && !exam ? 'start' : 'restart'}" data-index="${passed && !exam ? state.stage + 1 : state.stage}">
                    ${exam ? perfect ? '🔄 أتدرّب مرة أخرى' : '🔄 أعيدي تحدي الإتقان' : passed ? '🚀 المحطة التالية' : '🔄 أتدرّب من جديد'}
                </button>
                <button class="tt-secondary" data-action="map">🗺️ خريطة الرحلة</button>
                <button class="tt-secondary" data-action="switch-mode" data-mode="traps">🦊 صائدة الفخاخ</button>
            </div>
        </section>`;
    }

    // ── 14. KEYS LAB RENDERER ─────────────────────────────────────
    function renderKeysLab() {
        const r = state.labResult;
        return `
            <section class="tt-board tt-lab" aria-label="مختبر المفاتيح السحرية">
                <div class="tt-section-head">
                    <span class="tt-kicker">🪄 معمل القواعد السريّة</span>
                    <h2>مختبر المفاتيح السحرية: كشف زمن أي فعل في ثانية!</h2>
                    <p>لا تحتاري بعد اليوم في أي فعل! استخدمي المفاتيح السحرية الثلاثة لتختبري الفعل فوراً:</p>
                </div>

                <div class="tt-lab-intro-cards">
                    <div class="tt-key-card key-seen">
                        <span class="tt-key-card-badge">🔮 المفتاح الأول</span>
                        <strong>السين السحرية (سَـ / سَوْفَ)</strong>
                        <p>مفتاح المستقبل؛ يدخل على <strong>الفعل المضارع</strong> فقط!</p>
                        <span class="tt-key-rule">سَيَكْتُبُ ✅ · سَكَتَبَ ❌</span>
                    </div>

                    <div class="tt-key-card key-taa">
                        <span class="tt-key-card-badge">👑 المفتاح الثاني</span>
                        <strong>تاء التأنيث الساكنة (ـتْ)</strong>
                        <p>مفتاح الغائبة المؤنثة؛ يدخل على <strong>الفعل الماضي</strong> فقط!</p>
                        <span class="tt-key-rule">كَتَبَتْ ✅ · يَكْتُبَتْ ❌</span>
                    </div>

                    <div class="tt-key-card key-lam">
                        <span class="tt-key-card-badge">🛡️ المفتاح الثالث</span>
                        <strong>حارس الجزم (لَمْ)</strong>
                        <p>أداة النفي والجزم؛ لا تدخل إلا على <strong>المضارع</strong> وتجزمه بالسكون!</p>
                        <span class="tt-key-rule">لَمْ يَكْتُبْ ✅ · لَمْ كَتَبَ ❌</span>
                    </div>
                </div>

                <div class="tt-lab-bench">
                    <div class="tt-lab-bench-head">
                        <h3>🔬 منصة الفحص والاختبار المباشر:</h3>
                        <span style="font-weight:800; color:#0f766e;">اختاري فعلاً من القائمة أو اكتبي أي فعل:</span>
                    </div>

                    <div class="tt-preset-verbs" aria-label="أفعال للاختبار">${LAB_PRESET_VERBS.map(p => `
                        <button class="tt-verb-chip ${state.labVerb === p.verb ? 'is-selected' : ''}"
                            data-action="select-lab-verb" data-verb="${p.verb}">
                            ${p.verb} ${p.tricky ? '⚡' : ''}
                        </button>`).join('')}
                    </div>

                    <form class="tt-custom-verb-row">
                        <label for="tt-custom-input" style="font-weight:900; color:#1e293b;">أو اكتبي فعلاً بنفسكِ:</label>
                        <input id="tt-custom-input" type="text" class="tt-custom-verb-input"
                            placeholder="مثال: يَرْكُضُ، سَمِعَ، أَنْشَدَ..." value="${state.customInput}" />
                        <button type="submit" class="tt-primary" style="min-height:44px; padding:8px 18px;">فحص 🔍</button>
                    </form>

                    <div style="font-weight:900; color:#0f766e; margin-bottom:8px;">اختاري المفتاح السحري للتجربة:</div>
                    <div class="tt-keys-buttons">
                        <button class="tt-key-test-btn ${state.labKey === 'seen' ? 'is-active' : ''}"
                            data-action="select-lab-key" data-key="seen">
                            <span>🔮 جربي السين (سَـ)</span>
                            <small>مفتاح المضارع</small>
                        </button>
                        <button class="tt-key-test-btn ${state.labKey === 'taa' ? 'is-active' : ''}"
                            data-action="select-lab-key" data-key="taa">
                            <span>👑 جربي التاء (ـتْ)</span>
                            <small>مفتاح الماضي</small>
                        </button>
                        <button class="tt-key-test-btn ${state.labKey === 'lam' ? 'is-active' : ''}"
                            data-action="select-lab-key" data-key="lam">
                            <span>🛡️ جربي لَمْ الجازمة</span>
                            <small>حارسة المضارع</small>
                        </button>
                    </div>

                    ${r ? `
                    <div class="tt-lab-result-card ${r.fit ? 'is-fit' : 'is-reject'}">
                        <span class="tt-lab-result-pill">${r.badge}</span>
                        <div class="tt-lab-big-word">${r.combined}</div>
                        <div style="font-size:1.15rem; font-weight:900; color:#1e293b;">نوع الفعل: <mark style="background:#fef08a; padding:2px 10px; border-radius:8px;">${r.verdict}</mark></div>
                        <p>${r.explanation}</p>
                        <button class="tt-audio" data-action="speak-lab-result">🔊 اسمعي الشرح الصوتي</button>
                    </div>` : ''}
                </div>
            </section>`;
    }

    // ── 15. TRAPS RENDERER ────────────────────────────────────────
    function renderTraps() {
        if (state.trapDone) {
            return `
                <section class="tt-board tt-result">
                    <div class="tt-result-icon" aria-hidden="true">🦊</div>
                    <span class="tt-kicker">صائدة الفخاخ اللغوية</span>
                    <h2>مبارك يا بطلة صيد الفخاخ! 🏆</h2>
                    <p class="tt-result-score">${num(state.trapScore)} / ${num(TRICKY_VERBS_QUESTIONS.length)} <small>فخاخ تم كشفها بنجاح</small></p>
                    <p>أصبحتِ الآن قادرة على كشف الأفعال الماضية التي تبدأ بالألف (أَكَلَ) والتاء (تَعَلَّمَ) والنون (نَامَ) دون أن يخدعكِ حرفها الأول أبداً!</p>
                    <div class="tt-result-actions">
                        <button class="tt-primary" data-action="restart-traps">🔄 إعادة تدريب الفخاخ</button>
                        <button class="tt-secondary" data-action="switch-mode" data-mode="story">📖 انتقلي لمحققة القصص</button>
                        <button class="tt-secondary" data-action="switch-mode" data-mode="journey">🗺️ خريطة المحطات</button>
                    </div>
                </section>`;
        }

        const current = TRICKY_VERBS_QUESTIONS[state.trapIndex];
        const percent = (state.trapIndex / TRICKY_VERBS_QUESTIONS.length) * 100;

        return `
            <section class="tt-board tt-traps" aria-label="صائدة الفخاخ اللغوية">
                <div class="tt-traps-banner">
                    <div class="tt-traps-banner-icon" aria-hidden="true">🦊</div>
                    <div class="tt-traps-banner-info">
                        <h3>صائدة الفخاخ اللغوية: احذري الحرف الأول الخادع!</h3>
                        <p>بعض الأفعال الماضية تبدأ بحروف (أ / ت / ن) فتظنها عقولنا مضارعة، لكنها ماضية تماماً!</p>
                    </div>
                </div>

                <div class="tt-traps-types">
                    <div class="tt-trap-type-pill">
                        <strong>⚡ فخ همزة الألف (أ)</strong>
                        <span>أَكَلَ (ماضٍ) vs أَكْتُبُ (مضارع)</span>
                    </div>
                    <div class="tt-trap-type-pill">
                        <strong>⚡ فخ التاء الأولى (ت)</strong>
                        <span>تَعَلَّمَ (ماضٍ) vs تَتَعَلَّمُ (مضارع)</span>
                    </div>
                    <div class="tt-trap-type-pill">
                        <strong>⚡ فخ النون الأولى (ن)</strong>
                        <span>نَامَ (ماضٍ) vs نَنَامُ (مضارع)</span>
                    </div>
                </div>

                <div class="tt-round-head">
                    <div>
                        <span class="tt-kicker">فخ رقم ${num(state.trapIndex + 1)} · فخ ${current.trapType}</span>
                        <h2>${current.prompt}</h2>
                    </div>
                    <span class="tt-count">${num(state.trapIndex + 1)} / ${num(TRICKY_VERBS_QUESTIONS.length)}</span>
                </div>

                <div class="tt-progress" role="progressbar" aria-valuenow="${state.trapIndex}" aria-valuemax="${TRICKY_VERBS_QUESTIONS.length}">
                    <span style="width:${percent}%"></span>
                </div>

                <div class="tt-question">
                    <div class="tt-word">${current.word}</div>
                    <div class="tt-scene">${current.sentence}</div>
                    <button class="tt-audio" data-action="speak-magic-test" data-verb="${current.word}" data-key="seen">
                        🔊 اسمعي اختبار المفتاح السحري (سَـ)
                    </button>
                </div>

                <div class="tt-options" style="grid-template-columns: 1fr 1fr;">${state.trapChoices.map((choice, i) => `
                    <button class="tt-choice ${state.trapAnswered && choice.correct ? 'is-correct' : ''} ${state.trapWrong.includes(i) ? 'is-wrong' : ''}"
                        data-action="answer-trap" data-index="${i}" ${state.trapAnswered || state.trapWrong.includes(i) ? 'disabled' : ''}>
                        <span>${choice.label}</span>
                        <span aria-hidden="true">${state.trapAnswered && choice.correct ? '✓' : state.trapWrong.includes(i) ? '↻' : '←'}</span>
                    </button>`).join('')}
                </div>

                <div class="tt-feedback ${state.trapFeedback ? (state.trapFeedback.correct ? 'tt-good' : 'tt-try') : ''}">
                    ${state.trapFeedback ? state.trapFeedback.text : 'فكري بالمفتاح السحري: هل يقبل (سَـ) أم (ـتْ)؟ ثم اختاري!'}
                </div>

                <div class="tt-workshop-actions">
                    <button class="tt-plain-btn" data-action="switch-mode" data-mode="journey">🗺️ العودة للرحلة</button>
                    ${state.trapAnswered ? `<button class="tt-primary" data-action="next-trap">${state.trapIndex === TRICKY_VERBS_QUESTIONS.length - 1 ? '🏁 إنهاء التحدي' : 'الفخ التالي ←'}</button>` : ''}
                </div>
            </section>`;
    }

    // ── 16. STORY DETECTIVE RENDERER ──────────────────────────────
    function renderStoryDetective() {
        const story = STORIES[state.storyId];
        const totalPast = story.words.filter(w => w.type === 'past').length;
        const totalPresent = story.words.filter(w => w.type === 'present').length;

        return `
            <section class="tt-board tt-story-detective" aria-label="محققة القصص والنصوص">
                <div class="tt-section-head">
                    <span class="tt-kicker">📖 استخراج الأفعال من النصوص</span>
                    <h2>محققة القصص والنصوص: اكتشفي الأفعال في القصة!</h2>
                    <p>اختاري قلم التلوين المناسب، ثم اضغطي على أي فعل في القصة لتلونيه وتكشفي زمنه!</p>
                </div>

                <div class="tt-story-selector" role="tablist">${STORIES.map(s => `
                    <button class="tt-story-tab ${state.storyId === s.id ? 'is-active' : ''}"
                        data-action="select-story" data-index="${s.id}">
                        ${s.title} ${progress.storiesCompleted.includes(s.id) ? '⭐' : ''}
                    </button>`).join('')}
                </div>

                <div class="tt-story-tools">
                    <div class="tt-pen-group">
                        <span class="tt-pen-label">قلم التلوين الفعّال:</span>
                        <button class="tt-pen-btn tt-pen-past ${state.storyPen === 'past' ? 'is-selected' : ''}"
                            data-action="select-pen" data-pen="past">
                            <span>⏳</span> قلم الماضي الذهبي
                        </button>
                        <button class="tt-pen-btn tt-pen-present ${state.storyPen === 'present' ? 'is-selected' : ''}"
                            data-action="select-pen" data-pen="present">
                            <span>🌱</span> قلم المضارع الأخضر
                        </button>
                    </div>

                    <div class="tt-story-score">
                        <span class="tt-score-pill-past">⏳ الماضي: ${num(state.foundPast.length)} من ${num(totalPast)}</span>
                        <span class="tt-score-pill-present">🌱 المضارع: ${num(state.foundPresent.length)} من ${num(totalPresent)}</span>
                    </div>
                </div>

                <div class="tt-story-paper">
                    ${story.words.map((w, idx) => {
                        if (w.type === 'punct') {
                            return `<span style="margin: 0 4px; font-weight:900;">${w.text}</span>`;
                        }
                        const isPastFound = state.foundPast.includes(idx);
                        const isPresentFound = state.foundPresent.includes(idx);
                        return `
                            <span class="tt-story-word ${isPastFound ? 'is-past-found' : isPresentFound ? 'is-present-found' : ''}"
                                data-action="story-word" data-word-idx="${idx}" tabindex="0" role="button"
                                aria-label="${w.text}">
                                ${w.text}${isPastFound ? ' ⏳✓' : isPresentFound ? ' 🌱✓' : ''}
                            </span>`;
                    }).join(' ')}
                </div>

                ${state.storyToast ? `
                    <div class="tt-story-toast ${state.storyToast.type === 'info' ? 'is-info' : 'is-wrong'}" role="alert">
                        ${state.storyToast.text}
                    </div>` : ''}

                ${state.storyCompleted ? `
                    <div class="tt-story-complete-banner">
                        <h3>🎉 عبقرية يا محققة النصوص!</h3>
                        <p>اكتشفتِ جميع الأفعال الماضية والمضارعة في هذه القصة بدقة تامة وبلا أي خطأ!</p>
                        ${state.storyId + 1 < STORIES.length ? `
                            <button class="tt-primary" data-action="select-story" data-index="${state.storyId + 1}">
                                📖 الانتقال إلى القصة التالية ←
                            </button>` : `
                            <button class="tt-primary" data-action="switch-mode" data-mode="journey">
                                👑 العودة إلى رحلة المحطات
                            </button>`}
                    </div>` : ''}
            </section>`;
    }

    return { init, cleanup };
})();
