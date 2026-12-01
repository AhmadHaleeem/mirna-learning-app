// ============================================================
// مملكة الفعل الماضي الساحرة — Past Verb Master
// Comprehensive Interactive Learning Module for Mirna:
// 1. ⏳🎯 آلة الزمن وصائدة الأفعال الماضية
// 2. 🪄👧 مختبر التحويل السحري مع ميرنا (+تْ)
// 3. 🎡👑 مسرح تصريف الضمائر التفاعلي
// 4. ⚡🏆 تحدي بطلة الماضي (20 سؤالاً تكتيكياً)
// 5. 📖💡 الموسوعة المصورة لأسرار الماضي
// ============================================================

const PastVerbMaster = (() => {

    // ── 1. DATA: PAST VERBS COLLECTION ───────────────────────────
    const PAST_VERBS_COLLECTION = [
        // أفعال ماضية محببة نموذجية
        { word: 'كَتَبَ', isPast: true, feminine: 'كَتَبَتْ', boySentence: 'كَتَبَ أَحْمَدُ الدَّرْسَ', girlSentence: 'كَتَبَتْ مِيرْنَا قِصَّةً جَمِيلَةً 📝', typeName: 'فعل ماضٍ', reason: 'حدث وانتهى في الماضي، ويقبل تاء التأنيث (كَتَبَتْ ميرنا) ومبني على الفتح!' },
        { word: 'قَرَأَ', isPast: true, feminine: 'قَرَأَتْ', boySentence: 'قَرَأَ الطَّالِبُ الكِتَابَ', girlSentence: 'قَرَأَتْ مِيرْنَا سُورَةَ الإِخْلَاصِ 📖', typeName: 'فعل ماضٍ', reason: 'حدث وتم وانتهى، ويقبل تاء التأنيث في آخره: قَرَأَتْ ميرنا!' },
        { word: 'لَعِبَ', isPast: true, feminine: 'لَعِبَتْ', boySentence: 'لَعِبَ سَعِيدٌ بِالكُرَةِ', girlSentence: 'لَعِبَتْ مِيرْنَا بِاللُّعْبَةِ مَعَ صَدِيقَاتِهَا 🎈', typeName: 'فعل ماضٍ', reason: 'عمل انتهى في الماضي، ومبني على الفتح ( َ ) ويقبل تاء التأنيث: لَعِبَتْ!' },
        { word: 'شَرِبَ', isPast: true, feminine: 'شَرِبَتْ', boySentence: 'شَرِبَ الصَّغِيرُ المَاءَ', girlSentence: 'شَرِبَتْ مِيرْنَا الحَلِيبَ الطَّازَجَ 🥛', typeName: 'فعل ماضٍ', reason: 'حدث الشرب تم وانتهى، ويقبل تاء التأنيث: شَرِبَتْ ميرنا!' },
        { word: 'رَسَمَ', isPast: true, feminine: 'رَسَمَتْ', boySentence: 'رَسَمَ الفَنَّانُ لَوْحَةً', girlSentence: 'رَسَمَتْ مِيرْنَا وَرْدَةً حَمْرَاءَ فَاتِنَةً 🎨', typeName: 'فعل ماضٍ', reason: 'الرسم حدث وانتهى في الماضي ويقبل تاء التأنيث: رَسَمَتْ!' },
        { word: 'سَافَرَ', isPast: true, feminine: 'سَافَرَتْ', boySentence: 'سَافَرَ أَبِي إِلَى مِصْرَ', girlSentence: 'سَافَرَتْ مِيرْنَا إِلَى مَكَّةَ المُكَرَّمَةِ ✈️', typeName: 'فعل ماضٍ', reason: 'السفر حدث وتم، ويقبل تاء التأنيث: سَافَرَتْ ميرنا!' },
        { word: 'نَجَحَ', isPast: true, feminine: 'نَجَحَتْ', boySentence: 'نَجَحَ المُجْتَهِدُ فِي الاِمْتِحَانِ', girlSentence: 'نَجَحَتْ مِيرْنَا بِتَفَوُّقٍ وَحَصَلَتْ عَلَى الدَّرَجَةِ الكَامِلَةِ 🌟', typeName: 'فعل ماضٍ', reason: 'النجاح حدث وتحقق في الماضي، ويقبل تاء التأنيث: نَجَحَتْ!' },
        { word: 'صَلَّى', isPast: true, feminine: 'صَلَّتْ', boySentence: 'صَلَّى عُمَرُ فِي المَسْجِدِ', girlSentence: 'صَلَّتْ مِيرْنَا صَلَاةَ الفَجْرِ فِي وَقْتِهَا 🕌', typeName: 'فعل ماضٍ', reason: 'الصلاة تمت وانتهت، ويقبل تاء التأنيث: صَلَّتْ ميرنا!' },
        { word: 'فَرِحَ', isPast: true, feminine: 'فَرِحَتْ', boySentence: 'فَرِحَ الجَمِيعُ بِالفَوْزِ', girlSentence: 'فَرِحَتْ مِيرْنَا بِالهَدِيَّةِ الجَمِيلَةِ 🎁', typeName: 'فعل ماضٍ', reason: 'الفرح وقع في الماضي، ويقبل تاء التأنيث: فَرِحَتْ!' },
        { word: 'حَفِظَ', isPast: true, feminine: 'حَفِظَتْ', boySentence: 'حَفِظَ التِّلْمِيذُ النَّشِيدَ', girlSentence: 'حَفِظَتْ مِيرْنَا سُورَةَ العَلَقِ بِإِتْقَانٍ 👑', typeName: 'فعل ماضٍ', reason: 'الحفظ تم وانتهى، ويقبل تاء التأنيث: حَفِظَتْ!' },
        { word: 'أَكَلَ', isPast: true, feminine: 'أَكَلَتْ', boySentence: 'أَكَلَ عَلِيٌّ طَعَامَهُ', girlSentence: 'أَكَلَتْ مِيرْنَا التُّفَّاحَ اللَّذِيذَ 🍎', typeName: 'فعل ماضٍ', reason: 'الأكل حدث وانتهى، ومبني على الفتح: أَكَلَ / أَكَلَتْ!' },
        { word: 'نَامَ', isPast: true, feminine: 'نَامَتْ', boySentence: 'نَامَ الطِّفْلُ الصَّغِيرُ', girlSentence: 'نَامَتْ مِيرْنَا مُبَكِّرَةً لِتَسْتَيْقِظَ نَشِيطَةً 🌙', typeName: 'فعل ماضٍ', reason: 'النوم حدث وانتهى في الماضي: نَامَتْ ميرنا!' },
        { word: 'سَمِعَ', isPast: true, feminine: 'سَمِعَتْ', boySentence: 'سَمِعَ الرَّجُلُ النِّدَاءَ', girlSentence: 'سَمِعَتْ مِيرْنَا صَوْتَ الأَذَانِ فَقَامَتْ تَتَوَضَّأُ 🕊️', typeName: 'فعل ماضٍ', reason: 'السمع حدث وانتهى، ويقبل تاء التأنيث: سَمِعَتْ!' },
        { word: 'وَصَلَ', isPast: true, feminine: 'وَصَلَتْ', boySentence: 'وَصَلَ القِطَارُ إِلَى المَحَطَّةِ', girlSentence: 'وَصَلَتْ مِيرْنَا إِلَى المَدْرَسَةِ مُبَكِّرَةً 🏫', typeName: 'فعل ماضٍ', reason: 'الوصول تم في الماضي: وَصَلَتْ ميرنا!' },
        { word: 'فَازَ', isPast: true, feminine: 'فَازَتْ', boySentence: 'فَازَ الفَرِيقُ بِالمُبَارَاةِ', girlSentence: 'فَازَتْ مِيرْنَا بِالمَرْكَزِ الأَوَّلِ فِي القِرَاءَةِ 🏆', typeName: 'فعل ماضٍ', reason: 'الفوز حدث في الماضي: فَازَتْ ميرنا!' },
        { word: 'طَبَخَ', isPast: true, feminine: 'طَبَخَتْ', boySentence: 'طَبَخَ الطَّاهِي حَسَاءً', girlSentence: 'طَبَخَتْ مِيرْنَا كَعْكَةً شَهِيَّةً مَعَ أُمِّهَا 🎂', typeName: 'فعل ماضٍ', reason: 'فعل ماضٍ يقبل تاء التأنيث: طَبَخَتْ!' },
        { word: 'غَسَلَ', isPast: true, feminine: 'غَسَلَتْ', boySentence: 'غَسَلَ زَيْدٌ وَجْهَهُ', girlSentence: 'غَسَلَتْ مِيرْنَا يَدَيْهَا بِالمَاءِ وَالصَّابُونِ 🧼', typeName: 'فعل ماضٍ', reason: 'الغسل تم وانتهى: غَسَلَتْ ميرنا!' },
        { word: 'دَخَلَ', isPast: true, feminine: 'دَخَلَتْ', boySentence: 'دَخَلَ الزَّائِرُ المَنْزِلَ', girlSentence: 'دَخَلَتْ مِيرْنَا الفَصْلَ بِابْتِسَامَةٍ رَائِعَةٍ 🌸', typeName: 'فعل ماضٍ', reason: 'الدخول تم في الماضي: دَخَلَتْ ميرنا!' },

        // كلمات مموهة (ليست فعلاً ماضياً: مضارع، اسم، حرف)
        { word: 'يَكْتُبُ', isPast: false, feminine: null, boySentence: 'يَكْتُبُ الآن', girlSentence: 'تَكْتُبُ الآن', typeName: 'فعل مضارع', reason: 'يحدث الآن ويبدأ بحرف المضارعة (الياء)، ولا يقبل تاء التأنيث في آخره (لا نقول: يَكْتُبَتْ ❌)!' },
        { word: 'تَلْعَبُ', isPast: false, feminine: null, boySentence: 'تَلْعَبُ الآن', girlSentence: 'تَلْعَبُ ميرنا الآن', typeName: 'فعل مضارع', reason: 'فعل مضارع يحدث في الوقت الحاضر وليس ماضياً!' },
        { word: 'نَشْرَبُ', isPast: false, feminine: null, boySentence: 'نَشْرَبُ الحليب', girlSentence: 'نَشْرَبُ معاً', typeName: 'فعل مضارع', reason: 'فعل مضارع يبدأ بالنون ويدل على الحاضر!' },
        { word: 'يَرْسُمُ', isPast: false, feminine: null, boySentence: 'يَرْسُمُ الفنان', girlSentence: 'يَرْسُمُ اللوحة', typeName: 'فعل مضارع', reason: 'فعل مضارع يحدث الآن!' },
        { word: 'يَنْجَحُ', isPast: false, feminine: null, boySentence: 'يَنْجَحُ المجتهد', girlSentence: 'يَنْجَحُ دائماً', typeName: 'فعل مضارع', reason: 'يدل على الحاضر والمستقبل وليس ماضياً تم وانتهى!' },
        { word: 'أَقْرَأُ', isPast: false, feminine: null, boySentence: 'أَقْرَأُ الكتاب', girlSentence: 'أَقْرَأُ بصوت جميل', typeName: 'فعل مضارع', reason: 'فعل مضارع يبدأ بهمزة المتكلم!' },
        { word: 'كِتَابٌ', isPast: false, feminine: null, boySentence: 'كِتَابٌ مفيد', girlSentence: 'كِتَابٌ رائع', typeName: 'اسم جماد', reason: 'اسم يقبل التنوين والـ، وليس فعلاً أصلاً!' },
        { word: 'مَدْرَسَةٌ', isPast: false, feminine: null, boySentence: 'مَدْرَسَةٌ كبيرة', girlSentence: 'مَدْرَسَةُ ميرنا', typeName: 'اسم مكان', reason: 'اسم ينتهي بتاء مربوطة، وليس فعلاً!' },
        { word: 'قَلَمٌ', isPast: false, feminine: null, boySentence: 'قَلَمٌ أزرق', girlSentence: 'قَلَمُ ميرنا', typeName: 'اسم جماد', reason: 'اسم جماد يقبل التنوين، لا يدل على حدث أو زمن!' },
        { word: 'عَصِيرٌ', isPast: false, feminine: null, boySentence: 'عَصِيرٌ لذيذ', girlSentence: 'عَصِيرُ الفراولة', typeName: 'اسم طعام', reason: 'اسم وليس فعلاً!' },
        { word: 'فِي', isPast: false, feminine: null, boySentence: 'في البيت', girlSentence: 'في الحديقة', typeName: 'حرف جر', reason: 'حرف من حروف الجر وليس فعلاً ماضياً!' },
        { word: 'إِلَى', isPast: false, feminine: null, boySentence: 'إلى المسجد', girlSentence: 'إلى المدرسة', typeName: 'حرف جر', reason: 'حرف جر لا يقبل علامات الأفعال!' }
    ];

    // ── 2. DATA: CONJUGATION LIBRARY ─────────────────────────────
    const CONJUGATION_LIBRARY = [
        {
            root: 'كَتَبَ',
            meaning: 'الكتابة والتدوين ✍️',
            forms: [
                { pronoun: 'هو (الغائب)', verb: 'كَتَبَ', note: 'مبني على الفتح ( َ )' },
                { pronoun: 'هي (الغائبة - ميرنا 👧)', verb: 'كَتَبَتْ', note: 'تاء التأنيث الساكنة' },
                { pronoun: 'أنا (المتكلمة 🙋‍♀️)', verb: 'كَتَبْتُ', note: 'تاء الفاعل المتحركة بالضم' },
                { pronoun: 'نحن (المتكلمون 👨‍👩‍👧‍👦)', verb: 'كَتَبْنَا', note: 'نا الفاعلين' },
                { pronoun: 'هما (المثنى 👫)', verb: 'كَتَبَا', note: 'ألف الاثنين' },
                { pronoun: 'هم (الجمع 👥)', verb: 'كَتَبُوا', note: 'واو الجماعة' },
            ],
            blankGame: {
                sentence: 'أنا _______ قِصَّةً جَمِيلَةً عَنِ الوَفَاءِ.',
                correct: 'كَتَبْتُ',
                choices: ['كَتَبْتُ', 'كَتَبَتْ', 'كَتَبْنَا']
            }
        },
        {
            root: 'قَرَأَ',
            meaning: 'القراءة والاطلاع 📖',
            forms: [
                { pronoun: 'هو (الغائب)', verb: 'قَرَأَ', note: 'مبني على الفتح ( َ )' },
                { pronoun: 'هي (الغائبة - ميرنا 👧)', verb: 'قَرَأَتْ', note: 'تاء التأنيث الساكنة' },
                { pronoun: 'أنا (المتكلمة 🙋‍♀️)', verb: 'قَرَأْتُ', note: 'تاء الفاعل المتحركة بالضم' },
                { pronoun: 'نحن (المتكلمون 👨‍👩‍👧‍👦)', verb: 'قَرَأْنَا', note: 'نا الفاعلين' },
                { pronoun: 'هما (المثنى 👫)', verb: 'قَرَأَا', note: 'ألف الاثنين' },
                { pronoun: 'هم (الجمع 👥)', verb: 'قَرَؤُوا', note: 'واو الجماعة' },
            ],
            blankGame: {
                sentence: 'مِيرْنَا _______ سُورَةَ الإِخْلَاصِ بِتَرْتِيلٍ عَذْبٍ.',
                correct: 'قَرَأَتْ',
                choices: ['قَرَأَ', 'قَرَأَتْ', 'قَرَأْتُ']
            }
        },
        {
            root: 'لَعِبَ',
            meaning: 'اللعب والمرح 🎈',
            forms: [
                { pronoun: 'هو (الغائب)', verb: 'لَعِبَ', note: 'مبني على الفتح ( َ )' },
                { pronoun: 'هي (الغائبة - ميرنا 👧)', verb: 'لَعِبَتْ', note: 'تاء التأنيث الساكنة' },
                { pronoun: 'أنا (المتكلمة 🙋‍♀️)', verb: 'لَعِبْتُ', note: 'تاء الفاعل المتحركة بالضم' },
                { pronoun: 'نحن (المتكلمون 👨‍👩‍👧‍👦)', verb: 'لَعِبْنَا', note: 'نا الفاعلين' },
                { pronoun: 'هما (المثنى 👫)', verb: 'لَعِبَا', note: 'ألف الاثنين' },
                { pronoun: 'هم (الجمع 👥)', verb: 'لَعِبُوا', note: 'واو الجماعة' },
            ],
            blankGame: {
                sentence: 'نَحْنُ _______ فِي حَدِيقَةِ الأَلْعَابِ فَرِحِينَ.',
                correct: 'لَعِبْنَا',
                choices: ['لَعِبْنَا', 'لَعِبْتُ', 'لَعِبَتْ']
            }
        },
        {
            root: 'شَرِبَ',
            meaning: 'الشرب والارتواء 🥛',
            forms: [
                { pronoun: 'هو (الغائب)', verb: 'شَرِبَ', note: 'مبني على الفتح ( َ )' },
                { pronoun: 'هي (الغائبة - ميرنا 👧)', verb: 'شَرِبَتْ', note: 'تاء التأنيث الساكنة' },
                { pronoun: 'أنا (المتكلمة 🙋‍♀️)', verb: 'شَرِبْتُ', note: 'تاء الفاعل المتحركة بالضم' },
                { pronoun: 'نحن (المتكلمون 👨‍👩‍👧‍👦)', verb: 'شَرِبْنَا', note: 'نا الفاعلين' },
                { pronoun: 'هما (المثنى 👫)', verb: 'شَرِبَا', note: 'ألف الاثنين' },
                { pronoun: 'هم (الجمع 👥)', verb: 'شَرِبُوا', note: 'واو الجماعة' },
            ],
            blankGame: {
                sentence: 'مِيرْنَا _______ العَصِيرَ الطَّازَجَ كُلَّ صَبَاحٍ.',
                correct: 'شَرِبَتْ',
                choices: ['شَرِبَ', 'شَرِبَتْ', 'شَرِبُوا']
            }
        },
        {
            root: 'فَرِحَ',
            meaning: 'الفرح والسرور 🌟',
            forms: [
                { pronoun: 'هو (الغائب)', verb: 'فَرِحَ', note: 'مبني على الفتح ( َ )' },
                { pronoun: 'هي (الغائبة - ميرنا 👧)', verb: 'فَرِحَتْ', note: 'تاء التأنيث الساكنة' },
                { pronoun: 'أنا (المتكلمة 🙋‍♀️)', verb: 'فَرِحْتُ', note: 'تاء الفاعل المتحركة بالضم' },
                { pronoun: 'نحن (المتكلمون 👨‍👩‍👧‍👦)', verb: 'فَرِحْنَا', note: 'نا الفاعلين' },
                { pronoun: 'هما (المثنى 👫)', verb: 'فَرِحَا', note: 'ألف الاثنين' },
                { pronoun: 'هم (الجمع 👥)', verb: 'فَرِحُوا', note: 'واو الجماعة' },
            ],
            blankGame: {
                sentence: 'أَنَا _______ كَثِيراً عِنْدَمَا كَافَأَتْنِي مُعَلِّمَتِي.',
                correct: 'فَرِحْتُ',
                choices: ['فَرِحْتُ', 'فَرِحَتْ', 'فَرِحْنَا']
            }
        },
        {
            root: 'نَجَحَ',
            meaning: 'النجاح والتفوق 🏆',
            forms: [
                { pronoun: 'هو (الغائب)', verb: 'نَجَحَ', note: 'مبني على الفتح ( َ )' },
                { pronoun: 'هي (الغائبة - ميرنا 👧)', verb: 'نَجَحَتْ', note: 'تاء التأنيث الساكنة' },
                { pronoun: 'أنا (المتكلمة 🙋‍♀️)', verb: 'نَجَحْتُ', note: 'تاء الفاعل المتحركة بالضم' },
                { pronoun: 'نحن (المتكلمون 👨‍👩‍👧‍👦)', verb: 'نَجَحْنَا', note: 'نا الفاعلين' },
                { pronoun: 'هما (المثنى 👫)', verb: 'نَجَحَا', note: 'ألف الاثنين' },
                { pronoun: 'هم (الجمع 👥)', verb: 'نَجَحُوا', note: 'واو الجماعة' },
            ],
            blankGame: {
                sentence: 'مِيرْنَا وَأَخُوهَا _______ فِي الاِمْتِحَانِ المَدْرَسِيِّ.',
                correct: 'نَجَحَا',
                choices: ['نَجَحَا', 'نَجَحُوا', 'نَجَحَتْ']
            }
        },
        {
            root: 'حَفِظَ',
            meaning: 'الحفظ والصيانة 👑',
            forms: [
                { pronoun: 'هو (الغائب)', verb: 'حَفِظَ', note: 'مبني على الفتح ( َ )' },
                { pronoun: 'هي (الغائبة - ميرنا 👧)', verb: 'حَفِظَتْ', note: 'تاء التأنيث الساكنة' },
                { pronoun: 'أنا (المتكلمة 🙋‍♀️)', verb: 'حَفِظْتُ', note: 'تاء الفاعل المتحركة بالضم' },
                { pronoun: 'نحن (المتكلمون 👨‍👩‍👧‍👦)', verb: 'حَفِظْنَا', note: 'نا الفاعلين' },
                { pronoun: 'هما (المثنى 👫)', verb: 'حَفِظَا', note: 'ألف الاثنين' },
                { pronoun: 'هم (الجمع 👥)', verb: 'حَفِظُوا', note: 'واو الجماعة' },
            ],
            blankGame: {
                sentence: 'نَحْنُ _______ القُرْآنَ الكَرِيمَ فِي المَسْجِدِ.',
                correct: 'حَفِظْنَا',
                choices: ['حَفِظْنَا', 'حَفِظْتُ', 'حَفِظَتْ']
            }
        },
        {
            root: 'رَسَمَ',
            meaning: 'الرسم والإبداع 🎨',
            forms: [
                { pronoun: 'هو (الغائب)', verb: 'رَسَمَ', note: 'مبني على الفتح ( َ )' },
                { pronoun: 'هي (الغائبة - ميرنا 👧)', verb: 'رَسَمَتْ', note: 'تاء التأنيث الساكنة' },
                { pronoun: 'أنا (المتكلمة 🙋‍♀️)', verb: 'رَسَمْتُ', note: 'تاء الفاعل المتحركة بالضم' },
                { pronoun: 'نحن (المتكلمون 👨‍👩‍👧‍👦)', verb: 'رَسَمْنَا', note: 'نا الفاعلين' },
                { pronoun: 'هما (المثنى 👫)', verb: 'رَسَمَا', note: 'ألف الاثنين' },
                { pronoun: 'هم (الجمع 👥)', verb: 'رَسَمُوا', note: 'واو الجماعة' },
            ],
            blankGame: {
                sentence: 'مِيرْنَا _______ شَمْساً ذَهَبِيَّةً سَاطِعَةً.',
                correct: 'رَسَمَتْ',
                choices: ['رَسَمَ', 'رَسَمَتْ', 'رَسَمْنَا']
            }
        }
    ];

    // ── 3. DATA: 20 PRO CHALLENGE QUESTIONS ───────────────────────
    const PRO_CHALLENGE_QUESTIONS = [
        {
            prompt: 'في جملة «قَرَأَتْ مِيرْنَا قِصَّةً مُفِيدَةً»، أين الفعل الماضي؟',
            target: 'صائدة الأفعال 🔍',
            choices: ['قَرَأَتْ', 'مِيرْنَا', 'قِصَّةً', 'مُفِيدَةً'],
            correct: 0,
            explanation: '«قَرَأَتْ» هو الفعل الماضي، والتاء في آخره هي تاء التأنيث الساكنة الدالة على ميرنا!'
        },
        {
            prompt: 'أيّ من الكلمات التالية هو «فعل ماضٍ» حدث وانتهى؟',
            target: 'تمييز الفعل الماضي ⏳',
            choices: ['يَكْتُبُ', 'كَتَبَ', 'كِتَابٌ', 'مَكْتَبَةٌ'],
            correct: 1,
            explanation: '«كَتَبَ» حدث وانتهى ومبني على الفتح، بينما «يكتب» مضارع، و«كتاب» اسم!'
        },
        {
            prompt: 'ما هي العلامة السحرية التي تكشف لنا الفعل الماضي دون أي شك؟',
            target: 'سر كاشف الماضي 🪄',
            choices: ['يقبل التنوين في آخره', 'يقبل تاء التأنيث الساكنة (تْ) في آخره', 'يبدأ بحرف النون دائماً', 'يقبل أل التعريف'],
            correct: 1,
            explanation: 'الفعل الماضي يقبل دائماً تاء التأنيث الساكنة (شَرِبَ ⬅️ شَرِبَتْ ميرنا ✅)!'
        },
        {
            prompt: 'كيف نحول الفعل الماضي «لَعِبَ أَحْمَدُ» ليناسب ميرنا؟',
            target: 'تحويل المؤنث 👧',
            choices: ['تَلْعَبُ مِيرْنَا', 'لَعِبَتْ مِيرْنَا', 'لَعِبْتُ مِيرْنَا', 'اللاعبة مِيرْنَا'],
            correct: 1,
            explanation: 'نضيف تاء التأنيث الساكنة في آخر الفعل الماضي: «لَعِبَتْ مِيرْنَا»!'
        },
        {
            prompt: 'الفعل الماضي في أصله مع المفرد المذكر يكون مبنياً على:',
            target: 'حركة البناء ⚖️',
            choices: ['الفتح ( َ )', 'الكسر ( ِ )', 'السكون ( ْ )', 'التنوين ( ً )'],
            correct: 0,
            explanation: 'الفعل الماضي مبني على الفتح في أصله مثل: شَرِبَ، دَرَسَ، لَعِبَ!'
        },
        {
            prompt: 'في جملة «صَلَّتْ مِيرْنَا صَلَاةَ الفَجْرِ»، ما نوع كلمة «صَلَّتْ»؟',
            target: 'تصنيف الكلمة 🌟',
            choices: ['اسم إنسان', 'فعل ماضٍ', 'فعل مضارع', 'حرف جر'],
            correct: 1,
            explanation: '«صَلَّتْ» فعل ماضٍ لأن الصلاة تمت وانتهت، واتصلت به تاء التأنيث الساكنة!'
        },
        {
            prompt: 'أيّ جملة من الجمل الآتية تحتوي على «فعل ماضٍ»؟',
            target: 'البحث عن الجملة 🧐',
            choices: ['تَرْسُمُ مِيرْنَا وَرْدَةً', 'رَسَمَتْ مِيرْنَا وَرْدَةً', 'الرَّسْمُ جَمِيلٌ', 'ارْسُمِي يَا مِيرْنَا'],
            correct: 1,
            explanation: '«رَسَمَتْ مِيرْنَا وَرْدَةً» تحتوي على الفعل الماضي «رَسَمَتْ» الذي حدث وانتهى!'
        },
        {
            prompt: 'أكملي الفراغ بالماضي الصحيح: «أَنَا _______ دَرْسِي بِنَشَاطٍ».',
            target: 'تصريف المتكلمة 🙋‍♀️',
            choices: ['كَتَبْتُ', 'كَتَبَتْ', 'كَتَبْنَا', 'كَتَبَ'],
            correct: 0,
            explanation: 'مع ضمير المتكلم (أنا) نضع تاء الفاعل بالضم: «أنا كَتَبْتُ»!'
        },
        {
            prompt: 'أكملي الفراغ: «نَحْنُ _______ فِي سِبَاقِ الجَرْيِ».',
            target: 'تصريف المتكلمين 👨‍👩‍👧‍👦',
            choices: ['فُزْتُ', 'فَازَتْ', 'فُزْنَا', 'فَازُوا'],
            correct: 2,
            explanation: 'مع ضمير الجمع المتكلم (نحن) نضيف نا الفاعلين: «نحن فُزْنَا»!'
        },
        {
            prompt: 'لماذا كلمة «يَشْرَبُ» ليست فعلاً ماضياً؟',
            target: 'سبب التمييز 💡',
            choices: ['لأنها اسم جماد', 'لأنها تدل على الحاضر الآن وتبدأ بالياء ولا تقبل (تْ)', 'لأنها حرف جر', 'لأنها منونة'],
            correct: 1,
            explanation: '«يَشْرَبُ» فعل مضارع يحدث الآن ويبدأ بالياء، ولا يصح أن نقول: يَشْرَبَتْ ❌!'
        },
        {
            prompt: 'في قوله تعالى «إِذَا جَاءَ نَصْرُ اللَّهِ وَالفَتْحُ»، أين الفعل الماضي؟',
            target: 'القرآن الكريم 🕌',
            choices: ['جَاءَ', 'نَصْرُ', 'اللَّهِ', 'الفَتْحُ'],
            correct: 0,
            explanation: '«جَاءَ» فعل ماضٍ مبني على الفتح، ودل على المجيء والتحقق!'
        },
        {
            prompt: 'أكملي الفراغ: «الطَّالِبَاتُ _______ بِالنَّجَاحِ البَاهِرِ».',
            target: 'تصريف الجمع 👥',
            choices: ['فَرِحَ', 'فَرِحْنَ', 'فَرِحْتُ', 'فَرِحَا'],
            correct: 1,
            explanation: 'مع جمع الإناث تتصل نون النسوة: «الطالبات فَرِحْنَ»!'
        },
        {
            prompt: 'ما هي حركة تاء التأنيث الساكنة التي تتصل بآخر الفعل الماضي؟',
            target: 'حركة التاء 🏷️',
            choices: ['السكون ( ْ )', 'الضمة ( ُ )', 'الكسرة ( ِ )', 'الفتحة ( َ )'],
            correct: 0,
            explanation: 'تاء التأنيث ساكنة دائماً (عليها سكون ْ): كَتَبَتْ، قَرَأَتْ، شَرِبَتْ!'
        },
        {
            prompt: 'أيّ من الكلمات التالية «فعل ماضٍ» ينتهي بتاء التأنيث؟',
            target: 'تاء التأنيث 👧',
            choices: ['بِنْتٌ', 'سَافَرَتْ', 'بَيْتٌ', 'وَقْتٌ'],
            correct: 1,
            explanation: '«سَافَرَتْ» فعل ماضٍ وتاؤه تاء تأنيث زائدة، بينما بنت وبيت ووقت أسماء تاؤها أصلية!'
        },
        {
            prompt: 'كيف نحول الفعل الماضي «حَفِظَ أَحْمَدُ» للمتكلمة مع ميرنا (أنا)؟',
            target: 'أنا ميرنا 🙋‍♀️',
            choices: ['حَفِظْتُ السُّورَةَ', 'حَفِظَتْ السُّورَةَ', 'يَحْفَظُ السُّورَةَ', 'حَفِظْنَا السُّورَةَ'],
            correct: 0,
            explanation: 'عندما تتكلم ميرنا عن نفسها تقول: «أنا حَفِظْتُ السُّورَةَ»!'
        },
        {
            prompt: 'في جملة «شَكَرَتْ مِيرْنَا مُعَلِّمَتَهَا المُخْلِصَةَ»، الفاعل الذي قام بالفعل هو:',
            target: 'فهم المعنى 👑',
            choices: ['مِيرْنَا', 'مُعَلِّمَتَهَا', 'المُخْلِصَةَ', 'الشكر'],
            correct: 0,
            explanation: 'مِيرْنَا هي الفاعلة البطلة التي قامت بفعل الشكر الماضي (شَكَرَتْ)!'
        },
        {
            prompt: 'أيّ من الكلمات التالية «اسم» وليس فعلاً ماضياً؟',
            target: 'كشف الأسماء 📦',
            choices: ['نَجَحَ', 'فَرِحَ', 'مَدْرَسَةٌ', 'سَمِعَ'],
            correct: 2,
            explanation: '«مَدْرَسَةٌ» اسم يقبل التنوين والتاء المربوطة، بينما البقية أفعال ماضية!'
        },
        {
            prompt: 'الفرق بين «شَرِبَتْ» و «شَرِبْتُ» هو:',
            target: 'دقة الضمائر 🔍',
            choices: ['شَرِبَتْ للغائبة (هي)، وشَرِبْتُ للمتكلم (أنا)', 'كلاهما للمذكر', 'الأول مضارع والثاني ماضٍ', 'لا يوجد فرق'],
            correct: 0,
            explanation: '«شَرِبَتْ» لـ (هي ميرنا)، و«شَرِبْتُ» لـ (أنا ميرنا المتكلمة)!'
        },
        {
            prompt: 'أكملي الفراغ: «الوَلَدَانِ _______ فِي السَّاحَةِ».',
            target: 'المثنى 👫',
            choices: ['لَعِبَا', 'لَعِبُوا', 'لَعِبَتْ', 'لَعِبْتُ'],
            correct: 0,
            explanation: 'مع المثنى المذكر نصل ألف الاثنين: «الولدان لَعِبَا»!'
        },
        {
            prompt: 'ما هو الزمن الذي يدل عليه الفعل الماضي؟',
            target: 'مفهوم الزمن ⏳',
            choices: ['الزمن الذي حدث وانتهى قبل وقت الكلام', 'الزمن الحالي الآن فقط', 'المستقبل غداً فقط', 'لا يدل على أي زمن'],
            correct: 0,
            explanation: 'الفعل الماضي يدل دائماً على عمل حدث وانتهى وتم قبل وقت التكلم!'
        }
    ];

    // ── 4. DATA: ILLUSTRATED ENCYCLOPEDIA ─────────────────────────
    const ENCYCLOPEDIA_CARDS = [
        {
            id: 'card-what',
            icon: '⏳',
            title: 'ما هو الفعل الماضي؟',
            color: '#7c3aed',
            summary: 'كلمة تدل على عمل حدث في الزمن الماضي وانتهى تماماً قبل وقت الكلام (شيء تم وخلص بنجاح!).',
            points: [
                '<strong>المعنى والزمن:</strong> يدل على حدث وقع وانتهى (مثل: دَرَسَ، لَعِبَ، قَرَأَ).',
                '<strong>الفرق عن الاسم:</strong> الفعل يدل على حركة وعمل وزمن، أما الاسم فيدل على شيء ثابت (قلم، مدرسة).',
                '<strong>الفرق عن المضارع:</strong> المضارع يحدث الآن ومستمر (يَكْتُبُ)، أما الماضي فخلص وانتهى (كَتَبَ).'
            ],
            example: 'دَرَسَتْ مِيرْنَا بِنَشَاطٍ · حَفِظَتْ سُورَةَ العَلَقِ · فَازَتْ بِالجَائِزَةِ 🏆'
        },
        {
            id: 'card-magic-ta',
            icon: '🪄',
            title: 'السر الخارق: تاء التأنيث الساكنة (تْ)',
            color: '#ec4899',
            summary: 'العلامة السحرية التي لا تخطئ أبداً لكشف أي فعل ماضٍ في ثانية واحدة!',
            points: [
                '<strong>كيف نختبره؟</strong> ضعي في آخره تاء التأنيث الساكنة (تْ). إذا قبلها فهو ماضٍ فوراً!',
                '<strong>أمثلة ميرنا:</strong> كَتَبَ ⬅️ كَتَبَتْ ميرنا ✅ · شَرِبَ ⬅️ شَرِبَتْ ميرنا ✅.',
                '<strong>لماذا تفشل الكلمات الأخرى؟</strong> يَكْتُبُ (مضارع) ⬅️ يَكْتُبَتْ ❌ لا تصح! · قَلَمٌ (اسم) ⬅️ قَلَمَتْ ❌ لا تصح!'
            ],
            example: 'سَافَرَ الأَبُ 👦 ⬅️ سَافَرَتْ مِيرْنَا 👧 (قبلت التاء الساكنة بكل سهولة!)'
        },
        {
            id: 'card-fatha',
            icon: '⚖️',
            title: 'حركة البناء الأصلية: الفتحة ( َ )',
            color: '#f59e0b',
            summary: 'الفعل الماضي في أصل حالته مبني على الفتح الظاهر دائماً.',
            points: [
                '<strong>الحركة الأصلية:</strong> آخر حرف في الفعل الماضي المذكر يكون عليه فتحة (كَتَبَ، لَعِبَ، قَرَأَ، نَجَحَ).',
                '<strong>حتى مع تاء التأنيث:</strong> يبقى آخر الفعل مفتوحاً والتاء ساكنة: كَتَبَ + تْ = كَتَبَتْ (الباء مفتوحة والتاء ساكنة!).',
                '<strong>لماذا سمي مبنياً؟</strong> لأن حركته الأصلية ثابتة لا تتغير مثل أحجار البناء القوية.'
            ],
            example: 'شَرِبَ الطِّفْلُ الحَلِيبَ (الباء مفتوحة بالفتحة الظاهرة َ)'
        },
        {
            id: 'card-pronouns',
            icon: '👑',
            title: 'تصريف الماضي مع ميرنا والضمائر',
            color: '#2563eb',
            summary: 'يتغير شكل الماضي قليلاً بحسب الشخص الذي قام بالعمل ليسهل فهمه.',
            points: [
                '<strong>هو (المفرد المذكر):</strong> كَتَبَ · لَعِبَ · قَرَأَ (الحركة الأصلية).',
                '<strong>هي (ميرنا الغائبة 👧):</strong> كَتَبَتْ · لَعِبَتْ · قَرَأَتْ (تاء التأنيث الساكنة تْ).',
                '<strong>أنا (ميرنا المتكلمة 🙋‍♀️):</strong> كَتَبْتُ · لَعِبْتُ · قَرَأْتُ (تاء الفاعل بالضم تُ).',
                '<strong>نحن (العائلة والأصدقاء 👨‍👩‍👧‍👦):</strong> كَتَبْنَا · لَعِبْنَا · قَرَأْنَا (نا الفاعلين).'
            ],
            example: 'أَنَا حَفِظْتُ دَرْسِي · وَمِيرْنَا رَسَمَتْ لَوْحَتَهَا · وَنَحْنُ نَجَحْنَا جَمِيعاً! 🌟'
        }
    ];

    // ── APPLICATION STATE ─────────────────────────────────────────
    let state = {
        currentMode: 'hunter', // 'hunter' | 'transform' | 'conjugation' | 'quiz' | 'rules'
        score: 0,
        stars: 0,

        // 1. Time Machine Hunter state
        hunter: {
            wordIndex: 0,
            shuffledWords: [],
            answered: false,
            score: 0
        },

        // 2. Transformation Lab state
        transform: {
            verbIndex: 0,
            transformed: false
        },

        // 3. Conjugation Theater state
        conjugation: {
            activeVerbIndex: 0,
            blankAnswered: false,
            blankCorrect: null
        },

        // 4. Pro Quiz state (20 questions)
        quiz: {
            roundIndex: 0,
            totalRounds: 20,
            questions: [],
            currentQuestion: null,
            answered: false,
            score: 0,
            correctCount: 0,
            wrongCount: 0
        }
    };

    function getContainer() {
        return document.getElementById('past-verb-container');
    }

    // TTS Arabic Helper
    function speakArabic(text) {
        if (!('speechSynthesis' in window)) return;
        try {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'ar-SA';
            utterance.rate = 0.92;
            utterance.pitch = 1.05;

            const voices = window.speechSynthesis.getVoices();
            const arVoice = voices.find(v => v.lang.startsWith('ar') || v.lang.includes('Arabic'));
            if (arVoice) utterance.voice = arVoice;

            window.speechSynthesis.speak(utterance);
        } catch (e) {
            console.warn('Speech synthesis error:', e);
        }
    }

    // Initialize Module
    function init() {
        try {
            state.stars = parseInt(localStorage.getItem('mirna_pv_stars') || '0', 10) || 0;
            state.score = parseInt(localStorage.getItem('mirna_pv_score') || '0', 10) || 0;
        } catch (e) {
            state.stars = 0;
            state.score = 0;
        }
        state.currentMode = 'hunter';

        // Shuffle Hunter words
        state.hunter.shuffledWords = [...PAST_VERBS_COLLECTION].sort(() => Math.random() - 0.5);
        state.hunter.wordIndex = 0;
        state.hunter.answered = false;

        state.transform.verbIndex = 0;
        state.transform.transformed = false;

        state.conjugation.activeVerbIndex = 0;
        state.conjugation.blankAnswered = false;
        state.conjugation.blankCorrect = null;

        render();
    }

    function cleanup() {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
    }

    function switchMode(newMode) {
        state.currentMode = newMode;
        if (newMode === 'quiz') {
            startProQuiz();
        } else {
            render();
        }
    }

    function saveStats() {
        try {
            localStorage.setItem('mirna_pv_stars', state.stars);
            localStorage.setItem('mirna_pv_score', state.score);
        } catch (e) {}

        const starsEl = document.getElementById('pv-total-stars');
        const scoreEl = document.getElementById('pv-total-score');
        if (starsEl) starsEl.textContent = state.stars;
        if (scoreEl) scoreEl.textContent = state.score;

        if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
            app.addReward(1, 5);
        }
    }

    // ── MAIN RENDER ───────────────────────────────────────────────
    function render() {
        const container = getContainer();
        if (!container) return;

        container.innerHTML = `
            <div class="pv-container">
                <!-- Top Navigation Bar -->
                <div class="pv-top-bar">
                    <button class="pv-back-btn" onclick="app.exitPastVerb()">
                        <span>🔙</span> العودة للأقسام الرئيسية
                    </button>
                    <div class="pv-stats-pill">
                        <div class="pv-stat-item" title="النجوم الذهبية">
                            <span>⭐</span>
                            <span class="pv-stat-num" id="pv-total-stars">${state.stars}</span>
                        </div>
                        <div class="pv-stat-item" title="الإجابات الصحيحة">
                            <span>🎯</span>
                            <span class="pv-stat-num" id="pv-total-score">${state.score}</span>
                        </div>
                    </div>
                </div>

                <!-- Hero Header Card -->
                <div class="pv-hero-card">
                    <h2 class="pv-hero-title">
                        <span>⏳✨</span> مملكة الفعل الماضي الساحرة
                        <span class="pv-hero-badge">أكاديمية الاحتراف لميرنا 👑</span>
                    </h2>
                    <p class="pv-hero-desc">
                        تعلّمي بذكاء وتفوق: <strong>ما هو الفعل الماضي؟</strong> وكيف تكشفينه بختم <strong>تاء التأنيث السحرية</strong>، وتصرفينه مع نفسكِ والضمائر في ألعاب شيقة لتصبحي محترفة!
                    </p>
                </div>

                <!-- Mode Switcher Tabs (5 Tabs) -->
                <div class="pv-modes-bar" role="tablist">
                    <button class="pv-mode-tab ${state.currentMode === 'hunter' ? 'active' : ''}" onclick="PastVerbMaster.switchMode('hunter')">
                        <span class="pv-mode-tab-icon">⏳🎯</span>
                        <span class="pv-mode-tab-title">صائدة الأفعال</span>
                    </button>
                    <button class="pv-mode-tab ${state.currentMode === 'transform' ? 'active' : ''}" onclick="PastVerbMaster.switchMode('transform')">
                        <span class="pv-mode-tab-icon">🪄👧</span>
                        <span class="pv-mode-tab-title">مختبر تاء التأنيث</span>
                    </button>
                    <button class="pv-mode-tab ${state.currentMode === 'conjugation' ? 'active' : ''}" onclick="PastVerbMaster.switchMode('conjugation')">
                        <span class="pv-mode-tab-icon">🎡👑</span>
                        <span class="pv-mode-tab-title">مسرح الضمائر</span>
                    </button>
                    <button class="pv-mode-tab ${state.currentMode === 'quiz' ? 'active' : ''}" onclick="PastVerbMaster.switchMode('quiz')">
                        <span class="pv-mode-tab-icon">⚡🏆</span>
                        <span class="pv-mode-tab-title">تحدي الـ 20 سؤالاً</span>
                    </button>
                    <button class="pv-mode-tab ${state.currentMode === 'rules' ? 'active' : ''}" onclick="PastVerbMaster.switchMode('rules')">
                        <span class="pv-mode-tab-icon">📖💡</span>
                        <span class="pv-mode-tab-title">الموسوعة المصورة</span>
                    </button>
                </div>

                <!-- Workspace Container -->
                <div class="pv-main-card" id="pv-workspace">
                    ${renderActiveMode()}
                </div>
            </div>
        `;
    }

    function renderActiveMode() {
        switch (state.currentMode) {
            case 'hunter':
                return renderHunterMode();
            case 'transform':
                return renderTransformMode();
            case 'conjugation':
                return renderConjugationMode();
            case 'quiz':
                return renderQuizMode();
            case 'rules':
                return renderRulesMode();
            default:
                return renderHunterMode();
        }
    }

    // ============================================================
    // 1. TIME MACHINE HUNTER ARENA (صائدة الأفعال وآلة الزمن)
    // ============================================================
    function renderHunterMode() {
        const words = state.hunter.shuffledWords;
        const currentItem = words[state.hunter.wordIndex % words.length];

        return `
            <div class="pv-hunter-shell">
                <div class="pv-hunter-header">
                    <div>
                        <h3 class="pv-hunter-title"><span>⏳🎯</span> آلة الزمن: اصطادي الأفعال الماضية!</h3>
                        <p class="pv-hunter-desc">
                            افحصي الكلمة داخل آلة الزمن: هل هي <strong>فعل ماضٍ (حدث وخلص)</strong> أم <strong>ليست ماضياً</strong>؟
                        </p>
                    </div>
                    <div style="font-weight:800; color:#6b21a8; font-size:0.95rem;">
                        الكلمة رقم <strong>${(state.hunter.wordIndex % words.length) + 1}</strong> من ${words.length}
                    </div>
                </div>

                <!-- Time Machine Pod Showcase -->
                <div class="pv-time-machine-pod">
                    <div class="pv-time-machine-badge">
                        <span>⚡</span> رادار فحص الكلمات الملكي
                    </div>
                    <div class="pv-machine-target-word">${currentItem.word}</div>
                    <div>
                        <button class="pv-machine-audio-btn" onclick="PastVerbMaster.speakArabic('${currentItem.word}')" title="استمعي للكلمة">
                            🔊 استمعي لنطق الكلمة
                        </button>
                    </div>
                </div>

                <!-- 2 Big Decision Buttons -->
                <div class="pv-hunter-actions">
                    <button class="pv-decision-btn btn-is-past" id="pv-btn-past" onclick="PastVerbMaster.handleHunterChoice(true)">
                        <span class="pv-decision-emoji">⏳</span>
                        <span class="pv-decision-title">فعل ماضٍ (حدث وخلص)</span>
                        <span class="pv-decision-hint">يقبل تاء التأنيث الساكنة (تْ) في آخره</span>
                    </button>
                    <button class="pv-decision-btn btn-not-past" id="pv-btn-not-past" onclick="PastVerbMaster.handleHunterChoice(false)">
                        <span class="pv-decision-emoji">❌</span>
                        <span class="pv-decision-title">ليس فعلاً ماضياً</span>
                        <span class="pv-decision-hint">فعل مضارع (يحدث الآن) أو اسم شيء</span>
                    </button>
                </div>

                <!-- Live Feedback Box -->
                <div id="pv-hunter-feedback" class="pv-feedback-box"></div>

                <!-- Next Word Button -->
                <div style="text-align:center; margin-top:8px;">
                    <button id="pv-hunter-next-btn" class="ar-next-btn" style="display:none;" onclick="PastVerbMaster.nextHunterWord()">
                        الكلمة التالية في آلة الزمن ⬅️
                    </button>
                </div>
            </div>
        `;
    }

    function handleHunterChoice(chosenIsPast) {
        if (state.hunter.answered) return;
        state.hunter.answered = true;

        const words = state.hunter.shuffledWords;
        const currentItem = words[state.hunter.wordIndex % words.length];
        const isCorrect = (chosenIsPast === currentItem.isPast);

        const btnPast = document.getElementById('pv-btn-past');
        const btnNotPast = document.getElementById('pv-btn-not-past');
        const feedback = document.getElementById('pv-hunter-feedback');
        const nextBtn = document.getElementById('pv-hunter-next-btn');

        if (btnPast) btnPast.disabled = true;
        if (btnNotPast) btnNotPast.disabled = true;

        if (isCorrect) {
            if (chosenIsPast && btnPast) btnPast.classList.add('correct');
            if (!chosenIsPast && btnNotPast) btnNotPast.classList.add('correct');

            state.hunter.score += 10;
            state.score += 1;
            state.stars += 1;
            saveStats();

            Utils.playSound('correct-sound');
            Utils.triggerConfetti();

            if (feedback) {
                feedback.className = 'pv-feedback-box correct show';
                const successMsg = currentItem.isPast
                    ? `🎉 رائع يا ميرنا! كلمة «${currentItem.word}» فعل ماضٍ حقيقي، لأنها تدل على حدث انتهى، وتقبل تاء التأنيث: (${currentItem.feminine} ميرنا)!`
                    : `🎉 ذكية جداً! كلمة «${currentItem.word}» ليست فعلاً ماضياً، بل هي ${currentItem.typeName}! (${currentItem.reason})`;
                feedback.innerHTML = `<span>🏆</span> <div>${successMsg}</div>`;
            }
        } else {
            if (chosenIsPast && btnPast) btnPast.classList.add('wrong');
            if (!chosenIsPast && btnNotPast) btnNotPast.classList.add('wrong');

            if (currentItem.isPast && btnPast) btnPast.classList.add('correct');
            if (!currentItem.isPast && btnNotPast) btnNotPast.classList.add('correct');

            Utils.playSound('wrong-sound');

            if (feedback) {
                feedback.className = 'pv-feedback-box wrong show';
                const wrongMsg = currentItem.isPast
                    ? `💡 انتبهي يا بطلة: كلمة «${currentItem.word}» هي فعل ماضٍ لأنها حدثت وانتهت، وتقبل ختم التاء السحرية: (${currentItem.feminine})!`
                    : `💡 انتبهي يا ميرنا: كلمة «${currentItem.word}» ليست ماضياً! إنها ${currentItem.typeName}! (${currentItem.reason})`;
                feedback.innerHTML = `<span>💡</span> <div>${wrongMsg}</div>`;
            }
        }

        if (nextBtn) nextBtn.style.display = 'inline-flex';
    }

    function nextHunterWord() {
        state.hunter.wordIndex++;
        state.hunter.answered = false;
        const workspace = document.getElementById('pv-workspace');
        if (workspace && state.currentMode === 'hunter') {
            workspace.innerHTML = renderHunterMode();
        }
    }

    // ============================================================
    // 2. TRANSFORMATION LAB (مختبر التحويل السحري مع ميرنا +تْ)
    // ============================================================
    function renderTransformMode() {
        // Filter only pure past verbs
        const pastVerbs = PAST_VERBS_COLLECTION.filter(w => w.isPast);
        const currentItem = pastVerbs[state.transform.verbIndex % pastVerbs.length];

        return `
            <div class="pv-lab-shell">
                <div class="pv-lab-header">
                    <h3 class="pv-lab-title"><span>🪄👧</span> عصا تاء التأنيث السحرية (+ تْ)</h3>
                    <p class="pv-lab-desc">
                        السر الخارق للفعل الماضي: <strong>يقبل دائماً تاء التأنيث الساكنة (تْ) في آخره</strong> ليتحول من صيغة الأولاد إلى صيغة ميرنا وأميرات اللغة!
                    </p>
                </div>

                <div class="pv-workbench-stage">
                    <div style="font-size:0.95rem; font-weight:800; color:#6b21a8; margin-bottom:12px;">
                        الفعل رقم ${(state.transform.verbIndex % pastVerbs.length) + 1} من ${pastVerbs.length}
                    </div>

                    <div class="pv-transformation-flow">
                        <!-- Boy Card -->
                        <div class="pv-stage-card boy-card">
                            <span style="font-size:2.4rem;">👦</span>
                            <div class="pv-stage-role">للمذكر (الأولاد)</div>
                            <div class="pv-stage-word">${currentItem.word}</div>
                            <small style="color:#64748b; font-weight:700;">${currentItem.boySentence}</small>
                        </div>

                        <!-- Plus Sign & Wand Button -->
                        <div style="display:flex; flex-direction:column; align-items:center; gap:8px;">
                            <span style="font-size:2.5rem; font-weight:900; color:#c084fc;">+</span>
                            <button class="pv-magic-wand-btn" onclick="PastVerbMaster.applyMagicTa()">
                                <span>🪄</span> ضعي ختم (تاء التأنيث تْ)
                            </button>
                        </div>

                        <!-- Girl Card -->
                        <div class="pv-stage-card girl-card">
                            <span style="font-size:2.4rem;">👧</span>
                            <div class="pv-stage-role">لميرنا (المؤنث)</div>
                            <div class="pv-stage-word" style="color:#9d174d;">
                                ${state.transform.transformed ? currentItem.feminine : '_______'}
                            </div>
                            <small style="color:#ec4899; font-weight:800;">
                                ${state.transform.transformed ? 'جاهزة لميرنا! ✨' : 'بانتظار العصا السحرية!'}
                            </small>
                        </div>
                    </div>

                    <!-- Result Panel with Sentence & Audio -->
                    ${state.transform.transformed ? `
                        <div class="pv-magic-result-panel">
                            <div style="font-weight:900; color:#86198f; font-size:1.15rem; margin-bottom:4px;">
                                🎉 أصبحت الجملة كاملة لميرنا:
                            </div>
                            <div class="pv-sentence-quote">«${currentItem.girlSentence}»</div>
                            <div>
                                <button class="ar-castle-audio-btn" onclick="PastVerbMaster.speakArabic('${currentItem.girlSentence}')" title="استمعي للجملة">
                                    🔊 استمعي للجملة بصوت ميرنا
                                </button>
                            </div>
                            <div class="pv-rule-highlight-pill">
                                سر القاعدة: حركة آخر الفعل الأصلية فتحة (${currentItem.word}) والتاء ساكنة (تْ) = «${currentItem.feminine}»!
                            </div>
                        </div>
                    ` : ''}

                    <!-- Navigation Next/Prev -->
                    <div style="display:flex; justify-content:center; gap:14px; margin-top:22px; flex-wrap:wrap;">
                        <button class="ar-next-btn" onclick="PastVerbMaster.nextTransformVerb()" style="padding:12px 28px; font-size:1rem;">
                            فعل جديد للتحويل السحري ⬅️
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    function applyMagicTa() {
        state.transform.transformed = true;
        state.score += 1;
        state.stars += 1;
        saveStats();

        Utils.playSound('correct-sound');
        Utils.triggerConfetti();

        const pastVerbs = PAST_VERBS_COLLECTION.filter(w => w.isPast);
        const currentItem = pastVerbs[state.transform.verbIndex % pastVerbs.length];
        speakArabic(`أحسنتِ يا ميرنا! ${currentItem.girlSentence}`);

        const workspace = document.getElementById('pv-workspace');
        if (workspace && state.currentMode === 'transform') {
            workspace.innerHTML = renderTransformMode();
        }
    }

    function nextTransformVerb() {
        state.transform.verbIndex++;
        state.transform.transformed = false;
        const workspace = document.getElementById('pv-workspace');
        if (workspace && state.currentMode === 'transform') {
            workspace.innerHTML = renderTransformMode();
        }
    }

    // ============================================================
    // 3. CONJUGATION THEATER (مسرح تصريف الضمائر التفاعلي)
    // ============================================================
    function renderConjugationMode() {
        const item = CONJUGATION_LIBRARY[state.conjugation.activeVerbIndex];
        const blank = item.blankGame;

        return `
            <div class="pv-conj-shell">
                <div class="pv-conj-header-bar">
                    <div>
                        <h3 style="margin:0 0 4px; font-size:1.3rem; font-weight:900; color:#4c1d95; display:flex; align-items:center; gap:8px;">
                            <span>🎡👑</span> مسرح تصريف الفعل الماضي مع الضمائر
                        </h3>
                        <p style="margin:0; font-size:0.92rem; color:#64748b;">
                            شاهدي كيف يتغير الفعل الماضي مع كل ضمير، ثم اختبري ذكاءكِ في إكمال الفراغ!
                        </p>
                    </div>
                    <div>
                        <select class="pv-verb-select" onchange="PastVerbMaster.changeConjugationVerb(this.value)">
                            ${CONJUGATION_LIBRARY.map((v, idx) => `
                                <option value="${idx}" ${idx === state.conjugation.activeVerbIndex ? 'selected' : ''}>فعل: ${v.root} (${v.meaning})</option>
                            `).join('')}
                        </select>
                    </div>
                </div>

                <!-- 6 Pronoun Cards Grid -->
                <div class="pv-conj-grid">
                    ${item.forms.map(f => `
                        <div class="pv-conj-card" onclick="PastVerbMaster.speakArabic('${f.pronoun} ${f.verb}')" title="انقري للاستماع لنطق ${f.verb}">
                            <div class="pv-conj-pronoun">${f.pronoun}</div>
                            <div class="pv-conj-verb-text">${f.verb}</div>
                            <div class="pv-conj-note-pill">${f.note}</div>
                            <div style="font-size:0.75rem; color:#8b5cf6; margin-top:4px; font-weight:bold;">🔊 انقري للاستماع</div>
                        </div>
                    `).join('')}
                </div>

                <!-- Fill in the Blank Play Area -->
                <div class="pv-fill-blank-arena">
                    <div class="pv-blank-prompt">🎯 تحدي الإتقان: أكملي الفراغ بالصيغة الماضية المناسبة:</div>
                    <div class="pv-blank-sentence">
                        ${blank.sentence.replace('_______', `<span class="pv-blank-slot">${state.conjugation.blankAnswered ? state.conjugation.blankAnswered : '_______'}</span>`)}
                    </div>

                    <div class="pv-blank-choices">
                        ${blank.choices.map(c => `
                            <button class="pv-blank-choice-btn" onclick="PastVerbMaster.handleBlankChoice('${c}')" ${state.conjugation.blankCorrect ? 'disabled' : ''}>
                                ${c}
                            </button>
                        `).join('')}
                    </div>

                    ${state.conjugation.blankCorrect !== null ? `
                        <div style="margin-top:14px; font-weight:800; font-size:1.05rem; color:${state.conjugation.blankCorrect ? '#065f46' : '#9f1239'};">
                            ${state.conjugation.blankCorrect 
                                ? '🎉 إجابة رائعة وصحيحة يا أميرة اللغة العربية ميرنا! أحسنتِ!' 
                                : `💡 انتبهي يا بطلة، الإجابة الصحيحة هي: «${blank.correct}»`}
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    function changeConjugationVerb(val) {
        state.conjugation.activeVerbIndex = parseInt(val, 10);
        state.conjugation.blankAnswered = false;
        state.conjugation.blankCorrect = null;
        const workspace = document.getElementById('pv-workspace');
        if (workspace && state.currentMode === 'conjugation') {
            workspace.innerHTML = renderConjugationMode();
        }
    }

    function handleBlankChoice(choice) {
        const item = CONJUGATION_LIBRARY[state.conjugation.activeVerbIndex];
        const isCorrect = (choice === item.blankGame.correct);

        state.conjugation.blankAnswered = choice;
        state.conjugation.blankCorrect = isCorrect;

        if (isCorrect) {
            state.score += 1;
            state.stars += 2;
            saveStats();
            Utils.playSound('correct-sound');
            Utils.triggerConfetti();
            speakArabic(`ممتاز يا ميرنا! ${choice}`);
        } else {
            Utils.playSound('wrong-sound');
        }

        const workspace = document.getElementById('pv-workspace');
        if (workspace && state.currentMode === 'conjugation') {
            workspace.innerHTML = renderConjugationMode();
        }
    }

    // ============================================================
    // 4. 20-QUESTION PRO CHALLENGE (تحدي بطلة الماضي الـ 20 سؤالاً)
    // ============================================================
    function startProQuiz() {
        state.quiz.roundIndex = 0;
        state.quiz.totalRounds = 20;
        state.quiz.score = 0;
        state.quiz.correctCount = 0;
        state.quiz.wrongCount = 0;
        state.quiz.answered = false;

        // Shuffle 20 questions
        state.quiz.questions = [...PRO_CHALLENGE_QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 20);
        nextProQuizQuestion();
    }

    function nextProQuizQuestion() {
        if (state.quiz.roundIndex >= state.quiz.totalRounds) {
            renderProQuizCompletion();
            return;
        }

        state.quiz.answered = false;
        state.quiz.currentQuestion = state.quiz.questions[state.quiz.roundIndex];
        const workspace = document.getElementById('pv-workspace');
        if (workspace && state.currentMode === 'quiz') {
            workspace.innerHTML = renderQuizMode();
        } else {
            render();
        }
    }

    function renderQuizMode() {
        const q = state.quiz.currentQuestion;
        if (!q) return '';

        const progressPercent = Math.round((state.quiz.roundIndex / state.quiz.totalRounds) * 100);

        return `
            <div class="pv-quiz-shell">
                <div class="pv-quiz-progress">
                    <span>السؤال <strong>${state.quiz.roundIndex + 1}</strong> من <strong>${state.quiz.totalRounds}</strong></span>
                    <span>النقاط: <strong>${state.quiz.score}</strong> ⭐</span>
                    <span>✅ الصحيحة: <strong>${state.quiz.correctCount}</strong> / ${state.quiz.roundIndex}</span>
                </div>
                <div class="pv-quiz-progress-bar">
                    <div class="pv-quiz-progress-fill" style="width:${progressPercent}%;"></div>
                </div>

                <!-- Target Question Box -->
                <div class="pv-question-box">
                    <div style="font-size:1rem; color:#6b21a8; font-weight:800; margin-bottom:4px;">${q.target}</div>
                    <div style="font-size:1.35rem; color:#1e1b4b; font-weight:900; margin-bottom:8px;">${q.prompt}</div>
                    <div>
                        <button class="pv-machine-audio-btn" style="background:#8b5cf6; border:none;" onclick="PastVerbMaster.speakArabic('${q.prompt}')">
                            🔊 استمعي للسؤال
                        </button>
                    </div>
                </div>

                <!-- Choices Grid -->
                <div class="pv-quiz-choices-grid">
                    ${q.choices.map((c, i) => `
                        <button class="pv-quiz-choice-btn" id="pv-choice-${i}" onclick="PastVerbMaster.handleQuizChoice(${i})">
                            ${c}
                        </button>
                    `).join('')}
                </div>

                <!-- Instant Feedback -->
                <div id="pv-quiz-feedback" class="pv-feedback-box"></div>

                <div style="margin-top:20px;">
                    <button id="pv-quiz-next-btn" class="ar-next-btn" style="display:none;" onclick="PastVerbMaster.onQuizNext()">
                        السؤال التالي (${state.quiz.roundIndex + 2 <= state.quiz.totalRounds ? state.quiz.roundIndex + 2 : 'النتيجة'} من ${state.quiz.totalRounds}) ⬅️
                    </button>
                </div>
            </div>
        `;
    }

    function handleQuizChoice(choiceIdx) {
        if (state.quiz.answered) return;
        state.quiz.answered = true;

        const q = state.quiz.currentQuestion;
        const isCorrect = (choiceIdx === q.correct);
        const btn = document.getElementById(`pv-choice-${choiceIdx}`);
        const feedback = document.getElementById('pv-quiz-feedback');
        const nextBtn = document.getElementById('pv-quiz-next-btn');

        // Disable all choices
        q.choices.forEach((_, i) => {
            const b = document.getElementById(`pv-choice-${i}`);
            if (b) b.disabled = true;
        });

        if (isCorrect) {
            if (btn) btn.classList.add('correct');
            state.quiz.score += 10;
            state.quiz.correctCount++;
            state.score += 1;
            state.stars += 1;
            saveStats();

            Utils.playSound('correct-sound');
            Utils.triggerConfetti();

            if (feedback) {
                feedback.className = 'pv-feedback-box correct show';
                feedback.innerHTML = `<span>🎉</span> <div><strong>إجابة عبقرية يا ميرنا!</strong><br><small style="font-size:0.95rem;">${q.explanation}</small></div>`;
            }
        } else {
            if (btn) btn.classList.add('wrong');
            const correctBtn = document.getElementById(`pv-choice-${q.correct}`);
            if (correctBtn) correctBtn.classList.add('correct');

            state.quiz.wrongCount++;
            Utils.playSound('wrong-sound');

            if (feedback) {
                feedback.className = 'pv-feedback-box wrong show';
                feedback.innerHTML = `<span>💡</span> <div><strong>محاولة قريبة يا ذكية!</strong><br><small style="font-size:0.95rem;">${q.explanation}</small></div>`;
            }
        }

        if (nextBtn) nextBtn.style.display = 'inline-flex';
    }

    function onQuizNext() {
        state.quiz.roundIndex++;
        nextQuizQuestion();
    }

    function nextQuizQuestion() {
        nextProQuizQuestion();
    }

    function renderProQuizCompletion() {
        const workspace = document.getElementById('pv-workspace');
        if (!workspace) return;

        const score = state.quiz.score;
        const maxScore = state.quiz.totalRounds * 10;
        const correctCount = state.quiz.correctCount;
        const isMaster = correctCount >= 16;

        Utils.triggerConfetti();

        workspace.innerHTML = `
            <div style="text-align:center; padding:36px 16px;">
                <div style="font-size:4.5rem; margin-bottom:12px; animation:bounce 1s infinite;">${isMaster ? '👑' : '⭐'}</div>
                <h3 style="font-size:2rem; font-weight:900; color:#4c1d95; margin:0 0 10px;">
                    ${isMaster ? 'مبارك يا بطلة النحو ومحترفة الفعل الماضي ميرنا! 🏆' : 'أحسنتِ خوض التحدي الكبير يا ميرنا! ⭐'}
                </h3>
                <p style="font-size:1.15rem; color:#475569; max-width:540px; margin:0 auto 22px; line-height:1.7;">
                    لقد أجبتِ عن <strong>${correctCount} من أصل 20 سؤالاً</strong> بشكل صحيح، وحققتِ <strong>${score} من ${maxScore} نقطة</strong> في أسرار وقواعد الفعل الماضي!
                </p>
                <div style="display:flex; justify-content:center; gap:14px; flex-wrap:wrap;">
                    <button class="ar-next-btn" onclick="PastVerbMaster.startProQuiz()" style="padding:14px 28px; font-size:1.1rem;">
                        🔄 جولة جديدة بـ 20 سؤالاً
                    </button>
                    <button class="pv-back-btn" onclick="PastVerbMaster.switchMode('rules')" style="border-radius:18px; padding:14px 28px; font-size:1.1rem;">
                        📖 قراءة الموسوعة المصورة
                    </button>
                </div>
            </div>
        `;
    }

    // ============================================================
    // 5. ILLUSTRATED ENCYCLOPEDIA (الموسوعة المصورة لأسرار الماضي)
    // ============================================================
    function renderRulesMode() {
        return `
            <div style="margin-bottom:20px;">
                <h3 style="margin:0 0 6px; font-size:1.4rem; font-weight:900; color:#4c1d95; display:flex; align-items:center; gap:8px;">
                    <span>📜💡</span> الموسوعة المصورة لشرح الفعل الماضي
                </h3>
                <p style="margin:0; color:#64748b; font-size:0.95rem;">
                    دليلكِ الشامل والذكي لفهم الفعل الماضي، وتصريفه، وسر تاء التأنيث، وحركة الفتحة!
                </p>
            </div>

            <div class="pv-encyclopedia-grid">
                ${ENCYCLOPEDIA_CARDS.map(card => `
                    <div class="pv-rule-card">
                        <div class="pv-rule-header">
                            <h4 class="pv-rule-title">
                                <span>${card.icon}</span> ${card.title}
                            </h4>
                            <button class="ar-audio-btn-inline" onclick="PastVerbMaster.speakCard('${card.id}')" title="استمعي للشرح">🔊</button>
                        </div>
                        <p style="margin:0 0 10px; font-weight:800; color:#4c1d95; font-size:0.95rem;">
                            ${card.summary}
                        </p>
                        <ul class="pv-rule-points">
                            ${card.points.map(pt => `<li>${pt}</li>`).join('')}
                        </ul>
                        <div class="pv-rule-example-pill">
                            ${card.example}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    function speakCard(cardId) {
        const card = ENCYCLOPEDIA_CARDS.find(c => c.id === cardId);
        if (!card) return;
        speakArabic(`${card.title}. ${card.summary}`);
    }

    // Public API
    return {
        init,
        cleanup,
        switchMode,
        handleHunterChoice,
        nextHunterWord,
        applyMagicTa,
        nextTransformVerb,
        changeConjugationVerb,
        handleBlankChoice,
        startProQuiz,
        handleQuizChoice,
        onQuizNext,
        speakCard,
        speakArabic
    };

})();

window.PastVerbMaster = PastVerbMaster;
