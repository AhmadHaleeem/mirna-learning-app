// ============================================================
// واحة قواعد لغتي الجميلة — Arabic Rules Master
// Interactive Learning Module for Mirna:
// 1. اللام الشمسية واللام القمرية (Sun & Moon Lam)
// 2. الفعل الماضي (Past Tense Verb)
// ============================================================

const ArabicRulesMaster = (() => {

    // ── 1. DATA: SUN & MOON LAM ─────────────────────────────────
    const SUN_LETTERS = ['ت', 'ث', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ل', 'ن'];
    const MOON_LETTERS = ['أ', 'ب', 'غ', 'ح', 'ج', 'ك', 'و', 'خ', 'ف', 'ع', 'ق', 'ي', 'م', 'هـ'];

    const LAM_WORDS = [
        // ============================================================
        // ── ☀️ حروف اللام الشمسية الـ 14 (84 كلمة مشكولة نموذجية) ──
        // ============================================================

        // 1. حرف التاء (ت) - 6 كلمات
        { word: 'التِّلْمِيذُ', letter: 'ت', type: 'sun', cat: 'مدرسة وتعلم', phonetic: 'أَتْ-تِلْمِيذ', desc: 'تُكتب ولا تُنطق، والتاء مشددة بالكسر (تِّ)' },
        { word: 'التُّفَّاحُ', letter: 'ت', type: 'sun', cat: 'أطعمة وفواكه', phonetic: 'أَتْ-تُفَّاح', desc: 'تُكتب ولا تُنطق، والتاء مشددة بالضم (تُّ)' },
        { word: 'التَّمْرُ', letter: 'ت', type: 'sun', cat: 'أطعمة وفواكه', phonetic: 'أَتْ-تَمْر', desc: 'تُكتب ولا تُنطق، والتاء مشددة بالفتح (تَّ)' },
        { word: 'التِّينُ', letter: 'ت', type: 'sun', cat: 'أطعمة وفواكه', phonetic: 'أَتْ-تِين', desc: 'تُكتب ولا تُنطق، والتاء مشددة بالكسر (تِّ)' },
        { word: 'التَّاجُ', letter: 'ت', type: 'sun', cat: 'في البيت وحولنا', phonetic: 'أَتْ-تَاج', desc: 'تُكتب ولا تُنطق، والتاء مشددة بالفتح (تَّ)' },
        { word: 'التِّمْسَاحُ', letter: 'ت', type: 'sun', cat: 'حيوانات وطيور', phonetic: 'أَتْ-تِمْسَاح', desc: 'تُكتب ولا تُنطق، والتاء مشددة بالكسر (تِّ)' },

        // 2. حرف الثاء (ث) - 6 كلمات
        { word: 'الثَّعْلَبُ', letter: 'ث', type: 'sun', cat: 'حيوانات وطيور', phonetic: 'أَثْ-ثَعْلَب', desc: 'تُكتب ولا تُنطق، والثاء مشددة بالفتح (ثَّ)' },
        { word: 'الثَّوْبُ', letter: 'ث', type: 'sun', cat: 'في البيت وحولنا', phonetic: 'أَثْ-ثَوْب', desc: 'تُكتب ولا تُنطق، والثاء مشددة بالفتح (ثَّ)' },
        { word: 'الثِّمَارُ', letter: 'ث', type: 'sun', cat: 'أطعمة وفواكه', phonetic: 'أَثْ-ثِمَار', desc: 'تُكتب ولا تُنطق، والثاء مشددة بالكسر (ثِّ)' },
        { word: 'الثَّلْجُ', letter: 'ث', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَثْ-ثَلْج', desc: 'تُكتب ولا تُنطق، والثاء مشددة بالفتح (ثَّ)' },
        { word: 'الثُّعْبَانُ', letter: 'ث', type: 'sun', cat: 'حيوانات وطيور', phonetic: 'أَثْ-ثُعْبَان', desc: 'تُكتب ولا تُنطق، والثاء مشددة بالضم (ثُّ)' },
        { word: 'الثَّرْوَةُ', letter: 'ث', type: 'sun', cat: 'في البيت وحولنا', phonetic: 'أَثْ-ثَرْوَة', desc: 'تُكتب ولا تُنطق، والثاء مشددة بالفتح (ثَّ)' },

        // 3. حرف الدال (د) - 6 كلمات
        { word: 'الدَّرْسُ', letter: 'د', type: 'sun', cat: 'مدرسة وتعلم', phonetic: 'أَدْ-دَرْس', desc: 'تُكتب ولا تُنطق، والدال مشددة بالفتح (دَّ)' },
        { word: 'الدَّفْتَرُ', letter: 'د', type: 'sun', cat: 'مدرسة وتعلم', phonetic: 'أَدْ-دَفْتَر', desc: 'تُكتب ولا تُنطق، والدال مشددة بالفتح (دَّ)' },
        { word: 'الدُّبُّ', letter: 'د', type: 'sun', cat: 'حيوانات وطيور', phonetic: 'أَدْ-دُبّ', desc: 'تُكتب ولا تُنطق، والدال مشددة بالضم (دُّ)' },
        { word: 'الدَّارُ', letter: 'د', type: 'sun', cat: 'في البيت وحولنا', phonetic: 'أَدْ-دَار', desc: 'تُكتب ولا تُنطق، والدال مشددة بالفتح (دَّ)' },
        { word: 'الدَّجَاجَةُ', letter: 'د', type: 'sun', cat: 'حيوانات وطيور', phonetic: 'أَدْ-دَجَاجَة', desc: 'تُكتب ولا تُنطق، والدال مشددة بالفتح (دَّ)' },
        { word: 'الدُّرُوسُ', letter: 'د', type: 'sun', cat: 'مدرسة وتعلم', phonetic: 'أَدْ-دُرُوس', desc: 'تُكتب ولا تُنطق، والدال مشددة بالضم (دُّ)' },

        // 4. حرف الذال (ذ) - 6 كلمات
        { word: 'الذَّهَبُ', letter: 'ذ', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَذْ-ذَهَب', desc: 'تُكتب ولا تُنطق، والذال مشددة بالفتح (ذَّ)' },
        { word: 'الذِّئْبُ', letter: 'ذ', type: 'sun', cat: 'حيوانات وطيور', phonetic: 'أَذْ-ذِئْب', desc: 'تُكتب ولا تُنطق، والذال مشددة بالكسر (ذِّ)' },
        { word: 'الذُّرَةُ', letter: 'ذ', type: 'sun', cat: 'أطعمة وفواكه', phonetic: 'أَذْ-ذُرَة', desc: 'تُكتب ولا تُنطق، والذال مشددة بالضم (ذُّ)' },
        { word: 'الذَّكِيُّ', letter: 'ذ', type: 'sun', cat: 'صفات وأشخاص', phonetic: 'أَذْ-ذَكِيّ', desc: 'تُكتب ولا تُنطق، والذال مشددة بالفتح (ذَّ)' },
        { word: 'الذِّكْرَى', letter: 'ذ', type: 'sun', cat: 'في البيت وحولنا', phonetic: 'أَذْ-ذِكْرَى', desc: 'تُكتب ولا تُنطق، والذال مشددة بالكسر (ذِّ)' },
        { word: 'الذُّبَابَةُ', letter: 'ذ', type: 'sun', cat: 'حيوانات وطيور', phonetic: 'أَذْ-ذُبَابَة', desc: 'تُكتب ولا تُنطق، والذال مشددة بالضم (ذُّ)' },

        // 5. حرف الراء (ر) - 6 كلمات
        { word: 'الرَّجُلُ', letter: 'ر', type: 'sun', cat: 'صفات وأشخاص', phonetic: 'أَرْ-رَجُل', desc: 'تُكتب ولا تُنطق، والراء مشددة بالفتح (رَّ)' },
        { word: 'الرَّبِيعُ', letter: 'ر', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَرْ-رَبِيع', desc: 'تُكتب ولا تُنطق، والراء مشددة بالفتح (رَّ)' },
        { word: 'الرِّيشَةُ', letter: 'ر', type: 'sun', cat: 'مدرسة وتعلم', phonetic: 'أَرْ-رِيشَة', desc: 'تُكتب ولا تُنطق، والراء مشددة بالكسر (رِّ)' },
        { word: 'الرَّمْلُ', letter: 'ر', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَرْ-رَمْل', desc: 'تُكتب ولا تُنطق، والراء مشددة بالفتح (رَّ)' },
        { word: 'الرَّسْمُ', letter: 'ر', type: 'sun', cat: 'مدرسة وتعلم', phonetic: 'أَرْ-رَسْم', desc: 'تُكتب ولا تُنطق، والراء مشددة بالفتح (رَّ)' },
        { word: 'الرُّمَّانُ', letter: 'ر', type: 'sun', cat: 'أطعمة وفواكه', phonetic: 'أَرْ-رُمَّان', desc: 'تُكتب ولا تُنطق، والراء مشددة بالضم (رُّ)' },

        // 6. حرف الزاي (ز) - 6 كلمات
        { word: 'الزَّهْرَةُ', letter: 'ز', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَزْ-زَهْرَة', desc: 'تُكتب ولا تُنطق، والزاي مشددة بالفتح (زَّ)' },
        { word: 'الزَّرَافَةُ', letter: 'ز', type: 'sun', cat: 'حيوانات وطيور', phonetic: 'أَزْ-زَرَافَة', desc: 'تُكتب ولا تُنطق، والزاي مشددة بالفتح (زَّ)' },
        { word: 'الزَّيْتُونُ', letter: 'ز', type: 'sun', cat: 'أطعمة وفواكه', phonetic: 'أَزْ-زَيْتُون', desc: 'تُكتب ولا تُنطق، والزاي مشددة بالفتح (زَّ)' },
        { word: 'الزُّجَاجُ', letter: 'ز', type: 'sun', cat: 'في البيت وحولنا', phonetic: 'أَزْ-زُجَاج', desc: 'تُكتب ولا تُنطق، والزاي مشددة بالضم (زُّ)' },
        { word: 'الزَّوْرَقُ', letter: 'ز', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَزْ-زَوْرَق', desc: 'تُكتب ولا تُنطق، والزاي مشددة بالفتح (زَّ)' },
        { word: 'الزَّنْبَقُ', letter: 'ز', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَزْ-زَنْبَق', desc: 'تُكتب ولا تُنطق، والزاي مشددة بالفتح (زَّ)' },

        // 7. حرف السين (س) - 6 كلمات
        { word: 'السَّمَاءُ', letter: 'س', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَسْ-سَمَاء', desc: 'تُكتب ولا تُنطق، والسين مشددة بالفتح (سَّ)' },
        { word: 'السَّيَّارَةُ', letter: 'س', type: 'sun', cat: 'في البيت وحولنا', phonetic: 'أَسْ-سَيَّارَة', desc: 'تُكتب ولا تُنطق، والسين مشددة بالفتح (سَّ)' },
        { word: 'السَّاعَةُ', letter: 'س', type: 'sun', cat: 'في البيت وحولنا', phonetic: 'أَسْ-سَاعَة', desc: 'تُكتب ولا تُنطق، والسين مشددة بالفتح (سَّ)' },
        { word: 'السَّمَكُ', letter: 'س', type: 'sun', cat: 'حيوانات وطيور', phonetic: 'أَسْ-سَمَك', desc: 'تُكتب ولا تُنطق، والسين مشددة بالفتح (سَّ)' },
        { word: 'السَّرِيرُ', letter: 'س', type: 'sun', cat: 'في البيت وحولنا', phonetic: 'أَسْ-سَرِير', desc: 'تُكتب ولا تُنطق، والسين مشددة بالفتح (سَّ)' },
        { word: 'السُّلَحْفَاةُ', letter: 'س', type: 'sun', cat: 'حيوانات وطيور', phonetic: 'أَسْ-سُلَحْفَاة', desc: 'تُكتب ولا تُنطق، والسين مشددة بالضم (سُّ)' },

        // 8. حرف الشين (ش) - 6 كلمات
        { word: 'الشَّمْسُ', letter: 'ش', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَشْ-شَمْس', desc: 'تُكتب ولا تُنطق، والشين مشددة بالفتح (شَّ)' },
        { word: 'الشَّجَرَةُ', letter: 'ش', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَشْ-شَجَرَة', desc: 'تُكتب ولا تُنطق، والشين مشددة بالفتح (شَّ)' },
        { word: 'الشَّارِعُ', letter: 'ش', type: 'sun', cat: 'في البيت وحولنا', phonetic: 'أَشْ-شَارِع', desc: 'تُكتب ولا تُنطق، والشين مشددة بالفتح (شَّ)' },
        { word: 'الشَّاطِئُ', letter: 'ش', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَشْ-شَاطِئ', desc: 'تُكتب ولا تُنطق، والشين مشددة بالفتح (شَّ)' },
        { word: 'الشُّبَّاكُ', letter: 'ش', type: 'sun', cat: 'في البيت وحولنا', phonetic: 'أَشْ-شُبَّاك', desc: 'تُكتب ولا تُنطق، والشين مشددة بالضم (شُّ)' },
        { word: 'الشَّهْدُ', letter: 'ش', type: 'sun', cat: 'أطعمة وفواكه', phonetic: 'أَشْ-شَهْد', desc: 'تُكتب ولا تُنطق، والشين مشددة بالفتح (شَّ)' },

        // 9. حرف الصاد (ص) - 6 كلمات
        { word: 'الصَّدِيقُ', letter: 'ص', type: 'sun', cat: 'صفات وأشخاص', phonetic: 'أَصْ-صَدِيق', desc: 'تُكتب ولا تُنطق، والصاد مشددة بالفتح (صَّ)' },
        { word: 'الصَّبَاحُ', letter: 'ص', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَصْ-صَبَاح', desc: 'تُكتب ولا تُنطق، والصاد مشددة بالفتح (صَّ)' },
        { word: 'الصُّنْدُوقُ', letter: 'ص', type: 'sun', cat: 'في البيت وحولنا', phonetic: 'أَصْ-صُنْدُوق', desc: 'تُكتب ولا تُنطق، والصاد مشددة بالضم (صُّ)' },
        { word: 'الصَّقْرُ', letter: 'ص', type: 'sun', cat: 'حيوانات وطيور', phonetic: 'أَصْ-صَقْر', desc: 'تُكتب ولا تُنطق، والصاد مشددة بالفتح (صَّ)' },
        { word: 'الصَّحْرَاءُ', letter: 'ص', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَصْ-صَحْرَاء', desc: 'تُكتب ولا تُنطق، والصاد مشددة بالفتح (صَّ)' },
        { word: 'الصَّابُونُ', letter: 'ص', type: 'sun', cat: 'في البيت وحولنا', phonetic: 'أَصْ-صَابُون', desc: 'تُكتب ولا تُنطق، والصاد مشددة بالفتح (صَّ)' },

        // 10. حرف الضاد (ض) - 6 كلمات
        { word: 'الضَّوْءُ', letter: 'ض', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَضْ-ضَوْء', desc: 'تُكتب ولا تُنطق، والضاد مشددة بالفتح (ضَّ)' },
        { word: 'الضِّفْدَعُ', letter: 'ض', type: 'sun', cat: 'حيوانات وطيور', phonetic: 'أَضْ-ضِفْدَع', desc: 'تُكتب ولا تُنطق، والضاد مشددة بالكسر (ضِّ)' },
        { word: 'الضَّيْفُ', letter: 'ض', type: 'sun', cat: 'صفات وأشخاص', phonetic: 'أَضْ-ضَيْف', desc: 'تُكتب ولا تُنطق، والضاد مشددة بالفتح (ضَّ)' },
        { word: 'الضَّبَابُ', letter: 'ض', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَضْ-ضَبَاب', desc: 'تُكتب ولا تُنطق، والضاد مشددة بالفتح (ضَّ)' },
        { word: 'الضِّرْسُ', letter: 'ض', type: 'sun', cat: 'في البيت وحولنا', phonetic: 'أَضْ-ضِرْس', desc: 'تُكتب ولا تُنطق، والضاد مشددة بالكسر (ضِّ)' },
        { word: 'الضَّمِيرُ', letter: 'ض', type: 'sun', cat: 'مدرسة وتعلم', phonetic: 'أَضْ-ضَمِير', desc: 'تُكتب ولا تُنطق، والضاد مشددة بالفتح (ضَّ)' },

        // 11. حرف الطاء (ط) - 6 كلمات
        { word: 'الطَّائِرُ', letter: 'ط', type: 'sun', cat: 'حيوانات وطيور', phonetic: 'أَطْ-طَائِر', desc: 'تُكتب ولا تُنطق، والطاء مشددة بالفتح (طَّ)' },
        { word: 'الطَّالِبُ', letter: 'ط', type: 'sun', cat: 'مدرسة وتعلم', phonetic: 'أَطْ-طَالِب', desc: 'تُكتب ولا تُنطق، والطاء مشددة بالفتح (طَّ)' },
        { word: 'الطَّرِيقُ', letter: 'ط', type: 'sun', cat: 'في البيت وحولنا', phonetic: 'أَطْ-طَرِيق', desc: 'تُكتب ولا تُنطق، والطاء مشددة بالفتح (طَّ)' },
        { word: 'الطَّاوُوسُ', letter: 'ط', type: 'sun', cat: 'حيوانات وطيور', phonetic: 'أَطْ-طَاوُوس', desc: 'تُكتب ولا تُنطق، والطاء مشددة بالفتح (طَّ)' },
        { word: 'الطَّبِيبُ', letter: 'ط', type: 'sun', cat: 'صفات وأشخاص', phonetic: 'أَطْ-طَبِيب', desc: 'تُكتب ولا تُنطق، والطاء مشددة بالفتح (طَّ)' },
        { word: 'الطَّاوِلَةُ', letter: 'ط', type: 'sun', cat: 'في البيت وحولنا', phonetic: 'أَطْ-طَاوِلَة', desc: 'تُكتب ولا تُنطق، والطاء مشددة بالفتح (طَّ)' },

        // 12. حرف الظاء (ظ) - 6 كلمات
        { word: 'الظِّلُّ', letter: 'ظ', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَظْ-ظِلّ', desc: 'تُكتب ولا تُنطق، والظاء مشددة بالكسر (ظِّ)' },
        { word: 'الظَّبْيُ', letter: 'ظ', type: 'sun', cat: 'حيوانات وطيور', phonetic: 'أَظْ-ظَبْي', desc: 'تُكتب ولا تُنطق، والظاء مشددة بالفتح (ظَّ)' },
        { word: 'الظَّرْفُ', letter: 'ظ', type: 'sun', cat: 'مدرسة وتعلم', phonetic: 'أَظْ-ظَرْف', desc: 'تُكتب ولا تُنطق، والظاء مشددة بالفتح (ظَّ)' },
        { word: 'الظَّهِيرَةُ', letter: 'ظ', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَظْ-ظَهِيرَة', desc: 'تُكتب ولا تُنطق، والظاء مشددة بالفتح (ظَّ)' },
        { word: 'الظُّفْرُ', letter: 'ظ', type: 'sun', cat: 'في البيت وحولنا', phonetic: 'أَظْ-ظُفْر', desc: 'تُكتب ولا تُنطق، والظاء مشددة بالضم (ظُّ)' },
        { word: 'الظَّلَامُ', letter: 'ظ', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَظْ-ظَلَام', desc: 'تُكتب ولا تُنطق، والظاء مشددة بالفتح (ظَّ)' },

        // 13. حرف اللام (ل) - 6 كلمات
        { word: 'اللَّيْلُ', letter: 'ل', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَلْ-لَيْل', desc: 'تُكتب اللام الأولى ولا تُنطق، وتُدغم في اللام المشددة (لَّ)' },
        { word: 'اللَّبَنُ', letter: 'ل', type: 'sun', cat: 'أطعمة وفواكه', phonetic: 'أَلْ-لَبَن', desc: 'تُكتب ولا تُنطق، وتُدغم في اللام المشددة (لَّ)' },
        { word: 'اللِّسَانُ', letter: 'ل', type: 'sun', cat: 'في البيت وحولنا', phonetic: 'أَلْ-لِسَان', desc: 'تُكتب ولا تُنطق، وتُدغم في اللام المشددة بالكسر (لِّ)' },
        { word: 'اللَّوْنُ', letter: 'ل', type: 'sun', cat: 'مدرسة وتعلم', phonetic: 'أَلْ-لَوْن', desc: 'تُكتب ولا تُنطق، وتُدغم في اللام المشددة (لَّ)' },
        { word: 'اللُّؤْلُؤُ', letter: 'ل', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَلْ-لُؤْلُؤ', desc: 'تُكتب ولا تُنطق، وتُدغم في اللام المشددة بالضم (لُّ)' },
        { word: 'اللَّعِبُ', letter: 'ل', type: 'sun', cat: 'مدرسة وتعلم', phonetic: 'أَلْ-لَعِب', desc: 'تُكتب ولا تُنطق، وتُدغم في اللام المشددة (لَّ)' },

        // 14. حرف النون (ن) - 6 كلمات
        { word: 'النُّورُ', letter: 'ن', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَنْ-نُور', desc: 'تُكتب ولا تُنطق، والنون مشددة بالضم (نُّ)' },
        { word: 'النَّحْلَةُ', letter: 'ن', type: 'sun', cat: 'حيوانات وطيور', phonetic: 'أَنْ-نَحْلَة', desc: 'تُكتب ولا تُنطق، والنون مشددة بالفتح (نَّ)' },
        { word: 'النَّجْمُ', letter: 'ن', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَنْ-نَجْم', desc: 'تُكتب ولا تُنطق، والنون مشددة بالفتح (نَّ)' },
        { word: 'النَّمِرُ', letter: 'ن', type: 'sun', cat: 'حيوانات وطيور', phonetic: 'أَنْ-نَمِر', desc: 'تُكتب ولا تُنطق، والنون مشددة بالفتح (نَّ)' },
        { word: 'النَّافِذَةُ', letter: 'ن', type: 'sun', cat: 'في البيت وحولنا', phonetic: 'أَنْ-نَافِذَة', desc: 'تُكتب ولا تُنطق، والنون مشددة بالفتح (نَّ)' },
        { word: 'النَّهْرُ', letter: 'ن', type: 'sun', cat: 'طبيعة وكون', phonetic: 'أَنْ-نَهْر', desc: 'تُكتب ولا تُنطق، والنون مشددة بالفتح (نَّ)' },

        // ============================================================
        // ── 🌙 حروف اللام القمرية الـ 14 (84 كلمة مشكولة نموذجية) ──
        // ── مجموعة في جملة: «ابْغِ حَجَّكَ وَخَفْ عَقِيمَهُ» ──────────
        // ============================================================

        // 1. حرف الألف / الهمزة (أ) - 6 كلمات
        { word: 'الأَرْنَبُ', letter: 'أ', type: 'moon', cat: 'حيوانات وطيور', phonetic: 'أَلْ-أَرْنَب', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الأُمُّ', letter: 'أ', type: 'moon', cat: 'صفات وأشخاص', phonetic: 'أَلْ-أُمّ', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الأَسَدُ', letter: 'أ', type: 'moon', cat: 'حيوانات وطيور', phonetic: 'أَلْ-أَسَد', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الأَرْضُ', letter: 'أ', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-أَرْض', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الأُسْرَةُ', letter: 'أ', type: 'moon', cat: 'في البيت وحولنا', phonetic: 'أَلْ-أُسْرَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الأَلْوَانُ', letter: 'أ', type: 'moon', cat: 'مدرسة وتعلم', phonetic: 'أَلْ-أَلْوَان', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },

        // 2. حرف الباء (ب) - 6 كلمات
        { word: 'البَابُ', letter: 'ب', type: 'moon', cat: 'في البيت وحولنا', phonetic: 'أَلْ-بَاب', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'البَحْرُ', letter: 'ب', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-بَحْر', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'البَيْتُ', letter: 'ب', type: 'moon', cat: 'في البيت وحولنا', phonetic: 'أَلْ-بَيْت', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'البُرْتُقَالُ', letter: 'ب', type: 'moon', cat: 'أطعمة وفواكه', phonetic: 'أَلْ-بُرْتُقَال', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'البِنْتُ', letter: 'ب', type: 'moon', cat: 'صفات وأشخاص', phonetic: 'أَلْ-بِنْت', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'البُسْتَانُ', letter: 'ب', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-بُسْتَان', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },

        // 3. حرف الغين (غ) - 6 كلمات
        { word: 'الغَابَةُ', letter: 'غ', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-غَابَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الغَزَالُ', letter: 'غ', type: 'moon', cat: 'حيوانات وطيور', phonetic: 'أَلْ-غَزَال', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الغَيْمَةُ', letter: 'غ', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-غَيْمَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الغُرَابُ', letter: 'غ', type: 'moon', cat: 'حيوانات وطيور', phonetic: 'أَلْ-غُرَاب', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الغِطَاءُ', letter: 'غ', type: 'moon', cat: 'في البيت وحولنا', phonetic: 'أَلْ-غِطَاء', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الغُرْفَةُ', letter: 'غ', type: 'moon', cat: 'في البيت وحولنا', phonetic: 'أَلْ-غُرْفَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },

        // 4. حرف الحاء (ح) - 6 كلمات
        { word: 'الحَدِيقَةُ', letter: 'ح', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-حَدِيقَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الحِصَانُ', letter: 'ح', type: 'moon', cat: 'حيوانات وطيور', phonetic: 'أَلْ-حِصَان', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الحَلِيبُ', letter: 'ح', type: 'moon', cat: 'أطعمة وفواكه', phonetic: 'أَلْ-حَلِيب', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الحَقِيبَةُ', letter: 'ح', type: 'moon', cat: 'مدرسة وتعلم', phonetic: 'أَلْ-حَقِيبَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الحَمَامَةُ', letter: 'ح', type: 'moon', cat: 'حيوانات وطيور', phonetic: 'أَلْ-حَمَامَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الحَلْوَى', letter: 'ح', type: 'moon', cat: 'أطعمة وفواكه', phonetic: 'أَلْ-حَلْوَى', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },

        // 5. حرف الجيم (ج) - 6 كلمات
        { word: 'الجَمَلُ', letter: 'ج', type: 'moon', cat: 'حيوانات وطيور', phonetic: 'أَلْ-جَمَل', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الجَبَلُ', letter: 'ج', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-جَبَل', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الجَزَرُ', letter: 'ج', type: 'moon', cat: 'أطعمة وفواكه', phonetic: 'أَلْ-جَزَر', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الجِسْرُ', letter: 'ج', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-جِسْر', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الجَوْهَرَةُ', letter: 'ج', type: 'moon', cat: 'في البيت وحولنا', phonetic: 'أَلْ-جَوْهَرَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الجَدَّةُ', letter: 'ج', type: 'moon', cat: 'صفات وأشخاص', phonetic: 'أَلْ-جَدَّة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },

        // 6. حرف الكاف (ك) - 6 كلمات
        { word: 'الكِتَابُ', letter: 'ك', type: 'moon', cat: 'مدرسة وتعلم', phonetic: 'أَلْ-كِتَاب', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الكَلْبُ', letter: 'ك', type: 'moon', cat: 'حيوانات وطيور', phonetic: 'أَلْ-كَلْب', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الكُرَةُ', letter: 'ك', type: 'moon', cat: 'مدرسة وتعلم', phonetic: 'أَلْ-كُرَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الكُوبُ', letter: 'ك', type: 'moon', cat: 'في البيت وحولنا', phonetic: 'أَلْ-كُوب', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الكُرْسِيُّ', letter: 'ك', type: 'moon', cat: 'في البيت وحولنا', phonetic: 'أَلْ-كُرْسِيّ', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الكَنْزُ', letter: 'ك', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-كَنْز', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },

        // 7. حرف الواو (و) - 6 كلمات
        { word: 'الوَلَدُ', letter: 'و', type: 'moon', cat: 'صفات وأشخاص', phonetic: 'أَلْ-وَلَد', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الوَرْدَةُ', letter: 'و', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-وَرْدَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الوَجْهُ', letter: 'و', type: 'moon', cat: 'صفات وأشخاص', phonetic: 'أَلْ-وَجْه', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الوَطَنُ', letter: 'و', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-وَطَن', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الوَرَقَةُ', letter: 'و', type: 'moon', cat: 'مدرسة وتعلم', phonetic: 'أَلْ-وَرَقَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الوِسَادَةُ', letter: 'و', type: 'moon', cat: 'في البيت وحولنا', phonetic: 'أَلْ-وِسَادَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },

        // 8. حرف الخاء (خ) - 6 كلمات
        { word: 'الخُبْزُ', letter: 'خ', type: 'moon', cat: 'أطعمة وفواكه', phonetic: 'أَلْ-خُبْز', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الخَرُوفُ', letter: 'خ', type: 'moon', cat: 'حيوانات وطيور', phonetic: 'أَلْ-خَرُوف', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الخَاتَمُ', letter: 'خ', type: 'moon', cat: 'في البيت وحولنا', phonetic: 'أَلْ-خَاتَم', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الخِيَارُ', letter: 'خ', type: 'moon', cat: 'أطعمة وفواكه', phonetic: 'أَلْ-خِيَار', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الخَيْمَةُ', letter: 'خ', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-خَيْمَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الخَرِيطَةُ', letter: 'خ', type: 'moon', cat: 'مدرسة وتعلم', phonetic: 'أَلْ-خَرِيطَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },

        // 9. حرف الفاء (ف) - 6 كلمات
        { word: 'الفَرَاشَةُ', letter: 'ف', type: 'moon', cat: 'حيوانات وطيور', phonetic: 'أَلْ-فَرَاشَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الفِيلُ', letter: 'ف', type: 'moon', cat: 'حيوانات وطيور', phonetic: 'أَلْ-فِيل', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الفَصْلُ', letter: 'ف', type: 'moon', cat: 'مدرسة وتعلم', phonetic: 'أَلْ-فَصْل', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الفَاكِهَةُ', letter: 'ف', type: 'moon', cat: 'أطعمة وفواكه', phonetic: 'أَلْ-فَاكِهَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الفَنَّانُ', letter: 'ف', type: 'moon', cat: 'صفات وأشخاص', phonetic: 'أَلْ-فَنَّان', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الفُرْشَاةُ', letter: 'ف', type: 'moon', cat: 'مدرسة وتعلم', phonetic: 'أَلْ-فُرْشَاة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },

        // 10. حرف العين (ع) - 6 كلمات
        { word: 'العِلْمُ', letter: 'ع', type: 'moon', cat: 'مدرسة وتعلم', phonetic: 'أَلْ-عِلْم', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'العَصِيرُ', letter: 'ع', type: 'moon', cat: 'أطعمة وفواكه', phonetic: 'أَلْ-عَصِير', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'العُصْفُورُ', letter: 'ع', type: 'moon', cat: 'حيوانات وطيور', phonetic: 'أَلْ-عُصْفُور', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'العَيْنُ', letter: 'ع', type: 'moon', cat: 'صفات وأشخاص', phonetic: 'أَلْ-عَيْن', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'العَسَلُ', letter: 'ع', type: 'moon', cat: 'أطعمة وفواكه', phonetic: 'أَلْ-عَسَل', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'العِمَارَةُ', letter: 'ع', type: 'moon', cat: 'في البيت وحولنا', phonetic: 'أَلْ-عِمَارَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },

        // 11. حرف القاف (ق) - 6 كلمات
        { word: 'القَمَرُ', letter: 'ق', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-قَمَر', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'القَلَمُ', letter: 'ق', type: 'moon', cat: 'مدرسة وتعلم', phonetic: 'أَلْ-قَلَم', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'القِصَّةُ', letter: 'ق', type: 'moon', cat: 'مدرسة وتعلم', phonetic: 'أَلْ-قِصَّة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'القِطُّ', letter: 'ق', type: 'moon', cat: 'حيوانات وطيور', phonetic: 'أَلْ-قِطّ', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'القُبَّعَةُ', letter: 'ق', type: 'moon', cat: 'في البيت وحولنا', phonetic: 'أَلْ-قُبَّعَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'القَلْعَةُ', letter: 'ق', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-قَلْعَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },

        // 12. حرف الياء (ي) - 6 كلمات
        { word: 'اليَوْمُ', letter: 'ي', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-يَوْم', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'اليَدُ', letter: 'ي', type: 'moon', cat: 'صفات وأشخاص', phonetic: 'أَلْ-يَد', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'اليَاسَمِينُ', letter: 'ي', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-يَاسَمِين', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'اليَمَامَةُ', letter: 'ي', type: 'moon', cat: 'حيوانات وطيور', phonetic: 'أَلْ-يَمَامَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'اليَقْطِينُ', letter: 'ي', type: 'moon', cat: 'أطعمة وفواكه', phonetic: 'أَلْ-يَقْطِين', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'اليَابِسَةُ', letter: 'ي', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-يَابِسَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },

        // 13. حرف الميم (م) - 6 كلمات
        { word: 'المَدْرَسَةُ', letter: 'م', type: 'moon', cat: 'مدرسة وتعلم', phonetic: 'أَلْ-مَدْرَسَة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'المَسْجِدُ', letter: 'م', type: 'moon', cat: 'في البيت وحولنا', phonetic: 'أَلْ-مَسْجِد', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'المَوْزُ', letter: 'م', type: 'moon', cat: 'أطعمة وفواكه', phonetic: 'أَلْ-مَوْز', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'المِفْتَاحُ', letter: 'م', type: 'moon', cat: 'في البيت وحولنا', phonetic: 'أَلْ-مِفْتَاح', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'المَطَرُ', letter: 'م', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-مَطَر', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'المِرْآةُ', letter: 'م', type: 'moon', cat: 'في البيت وحولنا', phonetic: 'أَلْ-مِرْآة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },

        // 14. حرف الهاء (هـ) - 6 كلمات
        { word: 'الهُدْهُدُ', letter: 'هـ', type: 'moon', cat: 'حيوانات وطيور', phonetic: 'أَلْ-هُدْهُد', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الهِلَالُ', letter: 'هـ', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-هِلَال', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الهَرَمُ', letter: 'هـ', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-هَرَم', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الهَدِيَّةُ', letter: 'هـ', type: 'moon', cat: 'في البيت وحولنا', phonetic: 'أَلْ-هَدِيَّة', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الهَوَاءُ', letter: 'هـ', type: 'moon', cat: 'طبيعة وكون', phonetic: 'أَلْ-هَوَاء', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' },
        { word: 'الهَاتِفُ', letter: 'هـ', type: 'moon', cat: 'في البيت وحولنا', phonetic: 'أَلْ-هَاتِف', desc: 'تُكتب وتُنطق بوضوح، واللام ساكنة (الْ)' }
    ];

    // ── 2. DATA: PAST TENSE VERBS (الفعل الماضي) ───────────────────
    const PAST_VERBS_TEST_LIST = [
        { word: 'كَتَبَ', isPast: true, feminine: 'كَتَبَتْ', typeName: 'فعل ماضٍ', reason: 'يقبل تاء التأنيث الساكنة (كَتَبَتْ ميرنا) ودل على حدث انتهى' },
        { word: 'شَرِبَ', isPast: true, feminine: 'شَرِبَتْ', typeName: 'فعل ماضٍ', reason: 'يقبل تاء التأنيث الساكنة (شَرِبَتْ ميرنا) ودل على حدث تم' },
        { word: 'رَسَمَ', isPast: true, feminine: 'رَسَمَتْ', typeName: 'فعل ماضٍ', reason: 'يقبل تاء التأنيث الساكنة (رَسَمَتْ ميرنا)' },
        { word: 'قَرَأَ', isPast: true, feminine: 'قَرَأَتْ', typeName: 'فعل ماضٍ', reason: 'يقبل تاء التأنيث الساكنة (قَرَأَتْ ميرنا)' },
        { word: 'سَافَرَ', isPast: true, feminine: 'سَافَرَتْ', typeName: 'فعل ماضٍ', reason: 'يقبل تاء التأنيث الساكنة (سَافَرَتْ ميرنا)' },
        { word: 'نَجَحَ', isPast: true, feminine: 'نَجَحَتْ', typeName: 'فعل ماضٍ', reason: 'يقبل تاء التأنيث الساكنة (نَجَحَتْ ميرنا بامتياز)' },
        { word: 'صَلَّى', isPast: true, feminine: 'صَلَّتْ', typeName: 'فعل ماضٍ', reason: 'يقبل تاء التأنيث الساكنة (صَلَّتْ ميرنا الفجر)' },
        { word: 'لَعِبَ', isPast: true, feminine: 'لَعِبَتْ', typeName: 'فعل ماضٍ', reason: 'يقبل تاء التأنيث الساكنة (لَعِبَتْ ميرنا)' },
        { word: 'يَكْتُبُ', isPast: false, feminine: null, typeName: 'فعل مضارع', reason: 'لا يقبل تاء التأنيث في آخره (لا نقول: يَكْتُبَتْ ❌) لأنه يحدث الآن' },
        { word: 'تَلْعَبُ', isPast: false, feminine: null, typeName: 'فعل مضارع', reason: 'فعل مضارع يبدأ بحرف المضارعة التاء، ولا يقبل تاء في آخره' },
        { word: 'كِتَابٌ', isPast: false, feminine: null, typeName: 'اسم', reason: 'اسم جماد يقبل التنوين والـ، وليس فعلاً أصلاً' },
        { word: 'مَدْرَسَةٌ', isPast: false, feminine: null, typeName: 'اسم', reason: 'اسم مكان وليس فعلاً' },
    ];

    const CONJUGATION_PRESETS = [
        {
            root: 'كَتَبَ',
            forms: [
                { pronoun: 'هو (الغائب)', verb: 'كَتَبَ', note: 'مبني على الفتح' },
                { pronoun: 'هي (الغائبة - ميرنا)', verb: 'كَتَبَتْ', note: 'تاء التأنيث الساكنة 👧' },
                { pronoun: 'أنا (المتكلمة)', verb: 'كَتَبْتُ', note: 'تاء الفاعل المتحركة 🙋‍♀️' },
                { pronoun: 'نحن (المتكلمون)', verb: 'كَتَبْنَا', note: 'نا الفاعلين 👨‍👩‍👧‍👦' },
                { pronoun: 'هما (المثنى)', verb: 'كَتَبَا', note: 'ألف الاثنين 👫' },
                { pronoun: 'هم (الجمع)', verb: 'كَتَبُوا', note: 'واو الجماعة 👥' },
            ]
        },
        {
            root: 'قَرَأَ',
            forms: [
                { pronoun: 'هو (الغائب)', verb: 'قَرَأَ', note: 'مبني على الفتح' },
                { pronoun: 'هي (الغائبة - ميرنا)', verb: 'قَرَأَتْ', note: 'تاء التأنيث الساكنة 👧' },
                { pronoun: 'أنا (المتكلمة)', verb: 'قَرَأْتُ', note: 'تاء الفاعل المتحركة 🙋‍♀️' },
                { pronoun: 'نحن (المتكلمون)', verb: 'قَرَأْنَا', note: 'نا الفاعلين 👨‍👩‍👧‍👦' },
                { pronoun: 'هما (المثنى)', verb: 'قَرَأَا', note: 'ألف الاثنين 👫' },
                { pronoun: 'هم (الجمع)', verb: 'قَرَؤُوا', note: 'واو الجماعة 👥' },
            ]
        },
        {
            root: 'لَعِبَ',
            forms: [
                { pronoun: 'هو (الغائب)', verb: 'لَعِبَ', note: 'مبني على الفتح' },
                { pronoun: 'هي (الغائبة - ميرنا)', verb: 'لَعِبَتْ', note: 'تاء التأنيث الساكنة 👧' },
                { pronoun: 'أنا (المتكلمة)', verb: 'لَعِبْتُ', note: 'تاء الفاعل المتحركة 🙋‍♀️' },
                { pronoun: 'نحن (المتكلمون)', verb: 'لَعِبْنَا', note: 'نا الفاعلين 👨‍👩‍👧‍👦' },
                { pronoun: 'هما (المثنى)', verb: 'لَعِبَا', note: 'ألف الاثنين 👫' },
                { pronoun: 'هم (الجمع)', verb: 'لَعِبُوا', note: 'واو الجماعة 👥' },
            ]
        }
    ];

    // ── APPLICATION STATE ─────────────────────────────────────────
    let state = {
        currentMode: 'lam', // 'lam' | 'boxes' | 'quiz' | 'past_verb' | 'rules'
        score: 0,
        stars: 0,

        // Lam sorting game state
        lamGame: {
            wordIndex: 0,
            shuffledWords: [],
            answered: false,
            filter: 'all', // 'all' | 'sun' | 'moon'
            selectedLetter: null,
            selectedCat: 'all',
            searchQuery: ''
        },

        // Magic Boxes sorting arena (16 words: 8 sun + 8 moon)
        boxGame: {
            pool: [],
            sunBox: [],
            moonBox: [],
            selectedWordId: null,
            totalTarget: 16,
            mistakes: 0,
            isCompleted: false,
            feedback: null
        },

        // Past verb lab state
        verbLab: {
            testWordIndex: 0,
            tested: false,
            activeConjPreset: 0
        },

        // Pure 25-Question Sun vs Moon Quiz
        quiz: {
            roundIndex: 0,
            totalRounds: 25,
            questions: [],
            currentQuestion: null,
            answered: false,
            score: 0,
            correctCount: 0,
            wrongCount: 0
        }
    };

    const CATEGORIES = [
        { id: 'all', label: 'الكل 🌟' },
        { id: 'حيوانات وطيور', label: '🐾 حيوانات وطيور' },
        { id: 'أطعمة وفواكه', label: '🍎 أطعمة وفواكه' },
        { id: 'مدرسة وتعلم', label: '🏫 مدرسة وتعلم' },
        { id: 'طبيعة وكون', label: '🌍 طبيعة وكون' },
        { id: 'في البيت وحولنا', label: '🏡 في البيت وحولنا' },
        { id: 'صفات وأشخاص', label: '👑 صفات وأشخاص' }
    ];

    function getContainer() {
        return document.getElementById('arabic-rules-container');
    }

    // TTS Speech Helper for Arabic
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

    // Initialize module
    function init() {
        try {
            state.stars = parseInt(localStorage.getItem('mirna_ar_stars') || '0', 10) || 0;
            state.score = parseInt(localStorage.getItem('mirna_ar_score') || '0', 10) || 0;
        } catch (e) {
            state.stars = 0;
            state.score = 0;
        }
        state.currentMode = 'lam';

        // Shuffle Lam words
        state.lamGame.shuffledWords = [...LAM_WORDS].sort(() => Math.random() - 0.5);
        state.lamGame.wordIndex = 0;
        state.lamGame.answered = false;
        state.lamGame.filter = 'all';
        state.lamGame.selectedLetter = null;
        state.lamGame.selectedCat = 'all';
        state.lamGame.searchQuery = '';

        initBoxGame();

        state.verbLab.testWordIndex = 0;
        state.verbLab.tested = false;
        state.verbLab.activeConjPreset = 0;

        render();
    }

    function cleanup() {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
    }

    // Switch Tab Mode
    function switchMode(newMode) {
        state.currentMode = newMode;
        if (newMode === 'quiz') {
            startQuizRound();
        } else if (newMode === 'boxes') {
            if (!state.boxGame.pool.length && !state.boxGame.sunBox.length && !state.boxGame.moonBox.length) {
                initBoxGame();
            }
            render();
        } else {
            render();
        }
    }

    // Main Render
    function render() {
        const container = getContainer();
        if (!container) return;

        container.innerHTML = `
            <div class="ar-container">
                <!-- Top Navigation Bar -->
                <div class="ar-top-bar">
                    <button class="ar-back-btn" onclick="app.exitArabicRules()">
                        <span>🔙</span> العودة للأقسام الرئيسية
                    </button>
                    <div class="ar-stats-pill">
                        <div class="ar-stat-item" title="النجوم الذهبية">
                            <span>⭐</span>
                            <span class="ar-stat-num" id="ar-total-stars">${state.stars}</span>
                        </div>
                        <div class="ar-stat-item" title="الإجابات الصحيحة">
                            <span>🎯</span>
                            <span class="ar-stat-num" id="ar-total-score">${state.score}</span>
                        </div>
                    </div>
                </div>

                <!-- Hero Title Card -->
                <div class="ar-hero-card">
                    <h2 class="ar-hero-title">
                        <span>🌴</span> واحة قواعد لغتي الجميلة
                        <span class="ar-hero-badge">مغامرة النحو واللغة لميرنا ⭐</span>
                    </h2>
                    <p class="ar-hero-desc">
                        تعلّمي بذكاء وتفوق: <strong>اللام الشمسية واللام القمرية</strong> و<strong>الفعل الماضي</strong>، مع أسرار الحركات وصناديق الفرز والتحديات التفاعلية!
                    </p>
                </div>

                <!-- Mode Switcher Tabs (5 Tabs) -->
                <div class="ar-modes-bar" role="tablist">
                    <button class="ar-mode-tab ${state.currentMode === 'lam' ? 'active' : ''}" onclick="ArabicRulesMaster.switchMode('lam')">
                        <span class="ar-mode-tab-icon">☀️🌙</span>
                        <span class="ar-mode-tab-title">واحة اللام وقصورها</span>
                    </button>
                    <button class="ar-mode-tab ${state.currentMode === 'boxes' ? 'active' : ''}" onclick="ArabicRulesMaster.switchMode('boxes')">
                        <span class="ar-mode-tab-icon">📦✨</span>
                        <span class="ar-mode-tab-title">صناديق الفرز (16 كلمة)</span>
                    </button>
                    <button class="ar-mode-tab ${state.currentMode === 'quiz' ? 'active' : ''}" onclick="ArabicRulesMaster.switchMode('quiz')">
                        <span class="ar-mode-tab-icon">🎯⚡</span>
                        <span class="ar-mode-tab-title">تحدي الـ 25 سؤالاً</span>
                    </button>
                    <button class="ar-mode-tab ${state.currentMode === 'past_verb' ? 'active' : ''}" onclick="ArabicRulesMaster.switchMode('past_verb')">
                        <span class="ar-mode-tab-icon">⏳📜</span>
                        <span class="ar-mode-tab-title">مختبر الفعل الماضي</span>
                    </button>
                    <button class="ar-mode-tab ${state.currentMode === 'rules' ? 'active' : ''}" onclick="ArabicRulesMaster.switchMode('rules')">
                        <span class="ar-mode-tab-icon">📖💡</span>
                        <span class="ar-mode-tab-title">الموسوعة الذهبية</span>
                    </button>
                </div>

                <!-- Workspace Container -->
                <div class="ar-main-card" id="ar-workspace">
                    ${renderActiveMode()}
                </div>
            </div>
        `;
    }

    function renderActiveMode() {
        switch (state.currentMode) {
            case 'lam':
                return renderLamMode();
            case 'boxes':
                return renderBoxesMode();
            case 'quiz':
                return renderQuizMode();
            case 'past_verb':
                return renderPastVerbMode();
            case 'rules':
                return renderRulesMode();
            default:
                return renderLamMode();
        }
    }

    // ============================================================
    // 1. SUN & MOON LAM INTERACTIVE ARENA
    // ============================================================
    // ============================================================
    // 1. SUN & MOON LAM INTERACTIVE ARENA
    // ============================================================
    function renderLamMode() {
        const words = state.lamGame.shuffledWords;
        const currentItem = words[state.lamGame.wordIndex % words.length];
        const sunCount = LAM_WORDS.filter(w => w.type === 'sun').length;
        const moonCount = LAM_WORDS.filter(w => w.type === 'moon').length;

        return `
            <!-- Castles Split Header -->
            <div class="ar-lam-split-header">
                <div class="ar-lam-castle-card sun-castle ${state.lamGame.filter === 'sun' ? 'active-castle' : ''}"
                     onclick="ArabicRulesMaster.setGalleryFilter('sun')" title="انقري لاستعراض قصر اللام الشمسية">
                    <div class="ar-castle-icon">☀️</div>
                    <h3 class="ar-castle-title">قصر اللام الشمسية</h3>
                    <p class="ar-castle-rule">تُكتب ولا تُنطق! والحرف الذي بعدها مشدد دائماً ( ّ )</p>
                    <span class="ar-castle-badge">☀️ ${sunCount} كلمة مشكولة عبر 14 حرفاً</span>
                    <div class="ar-castle-actions">
                        <button class="ar-castle-action-btn" onclick="event.stopPropagation(); ArabicRulesMaster.setGalleryFilter('sun')">
                            🏰 معجم قصر الشمس (${sunCount})
                        </button>
                        <button class="ar-castle-audio-btn" onclick="event.stopPropagation(); ArabicRulesMaster.speakPalace('sun')" title="استمعي لصوت قصر الشمس">
                            🔊 نشيد القصر
                        </button>
                    </div>
                </div>
                <div class="ar-lam-castle-card moon-castle ${state.lamGame.filter === 'moon' ? 'active-castle' : ''}"
                     onclick="ArabicRulesMaster.setGalleryFilter('moon')" title="انقري لاستعراض قصر اللام القمرية">
                    <div class="ar-castle-icon">🌙</div>
                    <h3 class="ar-castle-title">قصر اللام القمرية</h3>
                    <p class="ar-castle-rule">تُكتب وتُنطق واضحة! واللام عليها سكون دائماً ( ْ )</p>
                    <span class="ar-castle-badge">🌙 ${moonCount} كلمة مشكولة عبر 14 حرفاً</span>
                    <div class="ar-castle-actions">
                        <button class="ar-castle-action-btn" onclick="event.stopPropagation(); ArabicRulesMaster.setGalleryFilter('moon')">
                            🏰 معجم قصر القمر (${moonCount})
                        </button>
                        <button class="ar-castle-audio-btn" onclick="event.stopPropagation(); ArabicRulesMaster.speakPalace('moon')" title="استمعي لصوت قصر القمر">
                            🔊 نشيد القصر
                        </button>
                    </div>
                </div>
            </div>

            <!-- Sorting Arena -->
            <div class="ar-sorting-arena">
                <div class="ar-arena-instruction">
                    اقرئي الكلمة أو استمعي إليها، ثم اختاري إلى أي قصر تنتمي:
                </div>

                <!-- Word Showcase -->
                <div>
                    <div class="ar-word-showcase">
                        <button class="ar-audio-btn-inline" onclick="ArabicRulesMaster.speakWord('${currentItem.word}')" title="استمعي لنطق الكلمة">
                            🔊
                        </button>
                        <span>${currentItem.word}</span>
                    </div>
                </div>

                <!-- Target Choice Buttons -->
                <div class="ar-sorting-targets">
                    <button class="ar-target-btn btn-sun" onclick="ArabicRulesMaster.handleLamChoice('sun')">
                        <span style="font-size:1.8rem;">☀️</span>
                        <span>شمسية (تُكتب ولا تُنطق)</span>
                    </button>
                    <button class="ar-target-btn btn-moon" onclick="ArabicRulesMaster.handleLamChoice('moon')">
                        <span style="font-size:1.8rem;">🌙</span>
                        <span>قمرية (تُكتب وتُنطق بوضوح)</span>
                    </button>
                </div>

                <!-- Feedback Pill -->
                <div id="ar-lam-feedback" class="ar-feedback-pill"></div>

                <!-- Next Word Button -->
                <div style="margin-top:16px;">
                    <button id="ar-lam-next-btn" class="ar-next-btn" style="display:none;" onclick="ArabicRulesMaster.nextLamWord()">
                        الكلمة التالية ⬅️
                    </button>
                </div>
            </div>

            <!-- Letters Palette (14 Sun vs 14 Moon) -->
            <div class="ar-letters-palette">
                <div class="ar-letters-title">
                    <span>☀️</span> حروف اللام الشمسية الـ 14 (انقري على أي حرف لعرض كلماته الستة):
                </div>
                <div class="ar-letters-grid">
                    ${SUN_LETTERS.map(letter => `
                        <div class="ar-letter-chip chip-sun ${state.lamGame.selectedLetter === letter ? 'active' : ''}"
                             onclick="ArabicRulesMaster.selectLetterAndScroll('${letter}')" title="أمثلة حرف ${letter} الشمسي">
                            ${letter}
                        </div>
                    `).join('')}
                </div>

                <div class="ar-letters-title" style="margin-top:14px;">
                    <span>🌙</span> حروف اللام القمرية الـ 14 (مجموعة في: ابغِ حجّك وخف عقيمه):
                </div>
                <div class="ar-letters-grid">
                    ${MOON_LETTERS.map(letter => `
                        <div class="ar-letter-chip chip-moon ${state.lamGame.selectedLetter === letter ? 'active' : ''}"
                             onclick="ArabicRulesMaster.selectLetterAndScroll('${letter}')" title="أمثلة حرف ${letter} القمري">
                            ${letter}
                        </div>
                    `).join('')}
                </div>

                <!-- Magic Sentence -->
                <div class="ar-magic-phrase-banner">
                    👑 سر الحفظ الذهبي لميرنا: «ابْغِ حَجَّكَ وَخَفْ عَقِيمَهُ»
                    <div style="font-size:0.85rem; font-weight:600; color:#e0e7ff; margin-top:4px;">
                        أي حرف من هذه الجملة يأتي بعد (الـ) تكون اللام قمرية وتُنطق دائماً!
                    </div>
                </div>
            </div>

            <!-- Sun & Moon Palace Word Gallery (معجم أمثلة قصر الشمس وقصر القمر) -->
            ${renderWordGallery()}
        `;
    }

    function handleLamChoice(selectedType) {
        if (state.lamGame.answered) return;
        state.lamGame.answered = true;

        const words = state.lamGame.shuffledWords;
        const currentItem = words[state.lamGame.wordIndex % words.length];
        const feedback = document.getElementById('ar-lam-feedback');
        const nextBtn = document.getElementById('ar-lam-next-btn');

        if (selectedType === currentItem.type) {
            feedback.className = 'ar-feedback-pill correct show';
            const icon = selectedType === 'sun' ? '☀️' : '🌙';
            const title = selectedType === 'sun' ? 'لام شمسية' : 'لام قمرية';
            const phoneticHint = currentItem.phonetic ? ` · النطق: [${currentItem.phonetic}]` : '';
            feedback.innerHTML = `<span>${icon}</span> <strong>أحسنتِ يا ميرنا! «${currentItem.word}» ${title} (${currentItem.desc})${phoneticHint}.</strong>`;
            Utils.playSound('correct-sound');
            Utils.triggerConfetti();
            state.score += 1;
            state.stars += 2;
            saveStats();
        } else {
            feedback.className = 'ar-feedback-pill wrong show';
            const correctTypeTitle = currentItem.type === 'sun' ? 'شمسية (تُكتب ولا تُنطق)' : 'قمرية (تُكتب وتُنطق)';
            const phoneticHint = currentItem.phonetic ? ` · النطق: [${currentItem.phonetic}]` : '';
            feedback.innerHTML = `<span>💡</span> <strong>إجابة قريبة! كلمة «${currentItem.word}» لام ${correctTypeTitle} لأن حرف (${currentItem.letter}) من حروفها${phoneticHint}.</strong>`;
            Utils.playSound('wrong-sound');
        }

        if (nextBtn) nextBtn.style.display = 'inline-flex';
    }

    function nextLamWord() {
        state.lamGame.wordIndex++;
        state.lamGame.answered = false;
        const workspace = document.getElementById('ar-workspace');
        if (workspace && state.currentMode === 'lam') {
            workspace.innerHTML = renderLamMode();
        }
    }

    function speakWord(word) {
        speakArabic(word);
    }

    function speakLetter(letter, type) {
        speakArabic(`حرف ${letter}، من حروف اللام ال${type}`);
    }

    // Strip diacritics for frictionless child search
    function cleanArabic(str) {
        return (str || '').replace(/[\u064B-\u065F\u0670]/g, '').trim().toLowerCase();
    }

    // Word Gallery & Examples Dictionary
    function renderWordGallery() {
        const filter = state.lamGame.filter || 'all';
        const selectedLetter = state.lamGame.selectedLetter;
        const selectedCat = state.lamGame.selectedCat || 'all';
        const rawSearch = state.lamGame.searchQuery || '';
        const searchClean = cleanArabic(rawSearch);

        let filteredWords = LAM_WORDS;

        // 1. Palace filter (all, sun, moon)
        if (filter === 'sun') {
            filteredWords = filteredWords.filter(w => w.type === 'sun');
        } else if (filter === 'moon') {
            filteredWords = filteredWords.filter(w => w.type === 'moon');
        }

        // 2. Letter filter
        if (selectedLetter) {
            filteredWords = filteredWords.filter(w => w.letter === selectedLetter);
        }

        // 3. Category filter
        if (selectedCat && selectedCat !== 'all') {
            filteredWords = filteredWords.filter(w => w.cat === selectedCat);
        }

        // 4. Live Search
        if (searchClean) {
            filteredWords = filteredWords.filter(w => {
                const cw = cleanArabic(w.word);
                const cl = cleanArabic(w.letter);
                const cc = cleanArabic(w.cat);
                const cp = cleanArabic(w.phonetic);
                return cw.includes(searchClean) || cl.includes(searchClean) || cc.includes(searchClean) || cp.includes(searchClean);
            });
        }

        const sunCount = LAM_WORDS.filter(w => w.type === 'sun').length;
        const moonCount = LAM_WORDS.filter(w => w.type === 'moon').length;
        const isLetterActive = !!selectedLetter;

        return `
            <div class="ar-gallery-section" id="ar-gallery-section">
                <div class="ar-gallery-header">
                    <div class="ar-gallery-title-box">
                        <h4><span>🏛️</span> معجم أمثلة قصر الشمس وقصر القمر (${filteredWords.length} من ${LAM_WORDS.length} كلمة مشكولة)</h4>
                        <p>168 مثالاً شاملاً لكل حروف العربية الـ 28 مع النطق الصوتي والتحليل الصوتي!</p>
                    </div>
                    <div class="ar-gallery-filter-tabs">
                        <button class="ar-gallery-filter-btn ${filter === 'all' ? 'active' : ''}" onclick="ArabicRulesMaster.setGalleryFilter('all')">
                            الكل (${LAM_WORDS.length})
                        </button>
                        <button class="ar-gallery-filter-btn ${filter === 'sun' ? 'active' : ''}" onclick="ArabicRulesMaster.setGalleryFilter('sun')">
                            قصر الشمس ☀️ (${sunCount})
                        </button>
                        <button class="ar-gallery-filter-btn ${filter === 'moon' ? 'active' : ''}" onclick="ArabicRulesMaster.setGalleryFilter('moon')">
                            قصر القمر 🌙 (${moonCount})
                        </button>
                    </div>
                </div>

                <!-- Controls Bar: Search & Categories & Letters Ribbon -->
                <div class="ar-gallery-controls-bar">
                    <!-- Search Input Row -->
                    <div class="ar-gallery-search-row">
                        <div class="ar-gallery-search-wrapper">
                            <span class="ar-search-icon">🔍</span>
                            <input type="text"
                                   id="ar-gallery-search-input"
                                   class="ar-gallery-search-input"
                                   placeholder="ابحثي عن أي كلمة، حرف، أو تصنيف (مثال: تفاح، بحر، ط، طيور)..."
                                   value="${rawSearch}"
                                   oninput="ArabicRulesMaster.handleSearch(this.value)">
                        </div>
                        ${(rawSearch || selectedLetter || selectedCat !== 'all' || filter !== 'all') ? `
                            <button class="ar-spotlight-reset-btn" onclick="ArabicRulesMaster.clearFilters()">
                                🔄 إعادة ضبط التصفية
                            </button>
                        ` : ''}
                    </div>

                    <!-- Category Chips -->
                    <div class="ar-cat-filters">
                        ${CATEGORIES.map(cat => `
                            <button class="ar-cat-chip ${selectedCat === cat.id ? 'active' : ''}" onclick="ArabicRulesMaster.setCatFilter('${cat.id}')">
                                ${cat.label}
                            </button>
                        `).join('')}
                    </div>

                    <!-- Letters Ribbon Selector (28 letters) -->
                    <div class="ar-letter-filter-bar">
                        <span class="ar-letter-filter-label">الحروف:</span>
                        <button class="ar-lfilter-btn all-btn ${!selectedLetter ? 'active' : ''}" onclick="ArabicRulesMaster.setLetterFilter(null)" title="عرض كل الحروف">
                            الكل
                        </button>
                        ${SUN_LETTERS.map(letter => `
                            <button class="ar-lfilter-btn sun-btn ${selectedLetter === letter ? 'active' : ''}"
                                    onclick="ArabicRulesMaster.setLetterFilter('${letter}')" title="حرف ${letter} شمسي">
                                ${letter}
                            </button>
                        `).join('')}
                        ${MOON_LETTERS.map(letter => `
                            <button class="ar-lfilter-btn moon-btn ${selectedLetter === letter ? 'active' : ''}"
                                    onclick="ArabicRulesMaster.setLetterFilter('${letter}')" title="حرف ${letter} قمري">
                                ${letter}
                            </button>
                        `).join('')}
                    </div>
                </div>

                <!-- Letter Spotlight Banner (if a letter is selected) -->
                ${isLetterActive ? `
                    <div class="ar-letter-spotlight-banner">
                        <div class="ar-spotlight-text">
                            <span>⭐</span>
                            <span>أمثلة حرف (<strong>${selectedLetter}</strong>) ${SUN_LETTERS.includes(selectedLetter) ? 'الشمسي ☀️' : 'القمري 🌙'}: (${filteredWords.length} كلمات مشكولة)</span>
                        </div>
                        <div style="display:flex; gap:8px;">
                            <button class="ar-castle-audio-btn" onclick="ArabicRulesMaster.speakLetterWords('${selectedLetter}')">
                                🔊 استمعي لكل كلمات الحرف
                            </button>
                            <button class="ar-spotlight-reset-btn" onclick="ArabicRulesMaster.setLetterFilter(null)">
                                ✖ عرض جميع الحروف
                            </button>
                        </div>
                    </div>
                ` : ''}

                <!-- Empty State -->
                ${filteredWords.length === 0 ? `
                    <div style="text-align:center; padding:36px 16px; color:#64748b;">
                        <div style="font-size:2.8rem; margin-bottom:8px;">🔍</div>
                        <h4 style="font-size:1.15rem; color:#1e293b; margin:0 0 6px;">لم يتم العثور على كلمات مطابقة للبحث</h4>
                        <p style="font-size:0.9rem; margin:0 0 14px;">جرّبي البحث بحرف آخر أو كلمة أخرى، أو انقري لإعادة الضبط.</p>
                        <button class="ar-next-btn" onclick="ArabicRulesMaster.clearFilters()" style="padding:8px 20px; font-size:0.9rem;">
                            عرض كل الكلمات (168)
                        </button>
                    </div>
                ` : `
                    <div class="ar-gallery-grid">
                        ${filteredWords.map(item => `
                            <div class="ar-gallery-card ${item.type === 'sun' ? 'card-sun' : 'card-moon'}"
                                 onclick="ArabicRulesMaster.speakWord('${item.word}')" style="cursor:pointer;" title="انقري للاستماع لنطق ${item.word}">
                                <div class="ar-gcard-top">
                                    <div class="ar-gcard-tags">
                                        <span class="ar-gcard-badge">${item.type === 'sun' ? 'شمسية ☀️' : 'قمرية 🌙'}</span>
                                        ${item.cat ? `<span class="ar-gcard-cat">${item.cat}</span>` : ''}
                                    </div>
                                    <span class="ar-gcard-letter" title="حرف ${item.letter}">${item.letter}</span>
                                </div>
                                <div class="ar-gcard-word-row">
                                    <span class="ar-gcard-word">${item.word}</span>
                                    <button class="ar-audio-btn-inline" style="width:30px; height:30px; font-size:0.9rem;"
                                            onclick="event.stopPropagation(); ArabicRulesMaster.speakWord('${item.word}')">🔊</button>
                                </div>
                                <div class="ar-gcard-phonetic">
                                    نطقها: [${item.phonetic || item.word}]
                                </div>
                                <div class="ar-gcard-tip">${item.desc}</div>
                            </div>
                        `).join('')}
                    </div>
                `}
            </div>
        `;
    }

    function setGalleryFilter(filter) {
        state.lamGame.filter = filter;
        updateGalleryOnly();
    }

    function setLetterFilter(letter) {
        state.lamGame.selectedLetter = letter;
        if (letter) {
            if (SUN_LETTERS.includes(letter)) {
                state.lamGame.filter = 'sun';
            } else if (MOON_LETTERS.includes(letter)) {
                state.lamGame.filter = 'moon';
            }
        }
        updateGalleryOnly();
        if (letter) {
            speakLetter(letter, SUN_LETTERS.includes(letter) ? 'شمسية' : 'قمرية');
        }
    }

    function setCatFilter(cat) {
        state.lamGame.selectedCat = cat;
        updateGalleryOnly();
    }

    function handleSearch(query) {
        state.lamGame.searchQuery = query;
        updateGalleryOnly(true);
    }

    function clearFilters() {
        state.lamGame.filter = 'all';
        state.lamGame.selectedLetter = null;
        state.lamGame.selectedCat = 'all';
        state.lamGame.searchQuery = '';
        updateGalleryOnly();
    }

    function selectLetterAndScroll(letter) {
        setLetterFilter(letter);
        const galleryEl = document.getElementById('ar-gallery-section');
        if (galleryEl) {
            galleryEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    function updateGalleryOnly(preserveSearchFocus = false) {
        const galleryEl = document.querySelector('.ar-gallery-section');
        if (galleryEl) {
            const focusedId = document.activeElement ? document.activeElement.id : null;
            const selectionStart = preserveSearchFocus && document.activeElement ? document.activeElement.selectionStart : null;
            const selectionEnd = preserveSearchFocus && document.activeElement ? document.activeElement.selectionEnd : null;

            galleryEl.outerHTML = renderWordGallery();

            if (preserveSearchFocus && focusedId) {
                const searchInput = document.getElementById(focusedId);
                if (searchInput) {
                    searchInput.focus();
                    if (selectionStart !== null && selectionEnd !== null) {
                        searchInput.setSelectionRange(selectionStart, selectionEnd);
                    }
                }
            }
        } else {
            const workspace = document.getElementById('ar-workspace');
            if (workspace && state.currentMode === 'lam') {
                workspace.innerHTML = renderLamMode();
            }
        }
    }

    function speakPalace(type) {
        if (type === 'sun') {
            speakArabic('مرحباً بكِ في قصر اللام الشمسية! هنا أربعة عشر حرفاً تجعل اللام تُكتب ولا تُنطق، والحرف الذي بعدها مشدد دائماً!');
        } else if (type === 'moon') {
            speakArabic('مرحباً بكِ في قصر اللام القمرية! هنا أربعة عشر حرفاً مجموعة في ابغِ حجك وخف عقيمه، اللام ساكنة وتُنطق واضحة كالجرس!');
        }
    }

    function speakLetterWords(letter) {
        const wordsForLetter = LAM_WORDS.filter(w => w.letter === letter);
        if (!wordsForLetter.length) return;
        const isSun = SUN_LETTERS.includes(letter);
        const palace = isSun ? 'اللام الشمسية' : 'اللام القمرية';
        const wordsList = wordsForLetter.map(w => w.word).join('، ');
        speakArabic(`حرف ${letter} من حروف ${palace}. كلماته هي: ${wordsList}`);
    }

    // ============================================================
    // 2. PAST TENSE VERB LAB (مختبر الفعل الماضي)
    // ============================================================
    function renderPastVerbMode() {
        const item = PAST_VERBS_TEST_LIST[state.verbLab.testWordIndex % PAST_VERBS_TEST_LIST.length];
        const conjPreset = CONJUGATION_PRESETS[state.verbLab.activeConjPreset];

        return `
            <!-- Dedicated Past Verb Kingdom Banner -->
            <div style="background:linear-gradient(135deg, #ede9fe, #fae8ff); border:2.5px solid #8b5cf6; border-radius:20px; padding:16px 20px; margin-bottom:20px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; box-shadow:0 6px 18px rgba(139,92,246,0.15);">
                <div>
                    <h4 style="margin:0 0 4px; font-size:1.2rem; font-weight:900; color:#4c1d95;">👑 تم إطلاق «مملكة الفعل الماضي الساحرة» كقسم مخصص جديد!</h4>
                    <p style="margin:0; font-size:0.9rem; color:#64748b;">آلة الزمن وصائدة الأفعال، عصا تاء التأنيث، مسرح الضمائر وتحدي الـ 20 سؤالاً التكتيكي!</p>
                </div>
                <button onclick="app.startPastVerb()" class="ar-next-btn" style="padding:10px 22px; font-size:0.95rem;">
                    🚀 دخول قسم الفعل الماضي المخصص
                </button>
            </div>

            <div class="ar-verb-lab-intro">
                <h3 class="ar-verb-lab-title"><span>⏳📜</span> ما هو الفعل الماضي؟ وكيف نكتشفه بذكاء؟</h3>
                <p class="ar-verb-lab-desc">
                    الفعل الماضي هو ما دل على عمل حدث وانتهى في الماضي قبل وقت التكلم (شيء حدث وخلص!).
                    <strong>السر الذكي لميرنا:</strong> الفعل الماضي يقبل دائماً <strong>تاء التأنيث الساكنة (تْ)</strong> في آخره!
                    إذا قبلها فهو فعل ماضٍ، وإذا لم يقبلها فليس فعلاً ماضياً!
                </p>
            </div>

            <!-- The Magic Ta' Detector Arena -->
            <div class="ar-ta-detector-box">
                <div class="ar-detector-heading">
                    🔬 معمل اختبار تاء التأنيث السحرية (+ تْ):
                </div>
                <p style="color:#64748b; font-weight:700; margin:0 0 14px;">
                    اختبري الكلمة أدناه لمعرفة هل هي فعل ماضٍ أم لا:
                </p>

                <div class="ar-detector-workbench">
                    <div class="ar-test-word-card">
                        ${item.word}
                    </div>
                    <span style="font-size:2rem; font-weight:900; color:#8b5cf6;">+</span>
                    <button class="ar-stamp-btn" onclick="ArabicRulesMaster.testWordWithTa()">
                        <span>🏷️</span> ضعي ختم (تاء التأنيث تْ)
                    </button>
                </div>

                <div id="ar-detector-result">
                    ${state.verbLab.tested ? renderDetectorResult(item) : `
                        <div style="color:#94a3b8; font-weight:700; font-size:0.95rem;">
                            انقري على زر الختم أعلاه ليفحص الكاشف الذكي الكلمة!
                        </div>
                    `}
                </div>

                <div style="margin-top:16px;">
                    <button class="ar-next-btn" onclick="ArabicRulesMaster.nextTestWord()" style="padding:10px 24px; font-size:0.95rem;">
                        🔄 كلمة أخرى للاختبار
                    </button>
                </div>
            </div>

            <!-- Conjugation with Mirna & Family -->
            <div style="margin-top:28px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
                    <h3 style="margin:0; font-size:1.25rem; font-weight:900; color:#1e1b4b; display:flex; align-items:center; gap:8px;">
                        <span>👧👑</span> تصريف الفعل الماضي مع ميرنا والضمائر:
                    </h3>
                    <select onchange="ArabicRulesMaster.changeConjPreset(this.value)" style="padding:8px 14px; border-radius:12px; border:2px solid #c4b5fd; font-family:inherit; font-weight:800; color:#4c1d95; cursor:pointer;">
                        ${CONJUGATION_PRESETS.map((p, idx) => `
                            <option value="${idx}" ${idx === state.verbLab.activeConjPreset ? 'selected' : ''}>فعل: ${p.root}</option>
                        `).join('')}
                    </select>
                </div>

                <div class="ar-conjugation-grid">
                    ${conjPreset.forms.map(f => `
                        <div class="ar-conj-card" onclick="ArabicRulesMaster.speakArabic('${f.pronoun} ${f.verb}')" style="cursor:pointer;" title="انقري للاستماع">
                            <div class="ar-conj-pronoun">${f.pronoun}</div>
                            <div class="ar-conj-verb">${f.verb}</div>
                            <div class="ar-conj-note">${f.note}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    function renderDetectorResult(item) {
        if (item.isPast) {
            return `
                <div class="ar-detector-light past-pass">
                    <span>✅</span> <strong>نعم! أصبحت: «${item.feminine}»</strong>
                    <div style="margin-top:4px; font-size:0.92rem;">
                        الكلمة قبلت تاء التأنيث بكل سهولة، إذن هي <strong>${item.typeName}</strong>! (${item.reason})
                    </div>
                </div>
            `;
        } else {
            return `
                <div class="ar-detector-light past-fail">
                    <span>❌</span> <strong>لا تقبل! لا يمكن أن نقول: «${item.word}تْ»</strong>
                    <div style="margin-top:4px; font-size:0.92rem;">
                        هذه الكلمة <strong>${item.typeName}</strong> وليست فعلاً ماضياً! (${item.reason})
                    </div>
                </div>
            `;
        }
    }

    function testWordWithTa() {
        state.verbLab.tested = true;
        const item = PAST_VERBS_TEST_LIST[state.verbLab.testWordIndex % PAST_VERBS_TEST_LIST.length];
        if (item.isPast) {
            Utils.playSound('correct-sound');
            Utils.triggerConfetti();
            state.score += 1;
            state.stars += 1;
            saveStats();
            speakArabic(`نعم، فعل ماضٍ: ${item.feminine}`);
        } else {
            Utils.playSound('wrong-sound');
            speakArabic(`لا تقبل تاء التأنيث، هذه الكلمة ${item.typeName}`);
        }

        const resEl = document.getElementById('ar-detector-result');
        if (resEl) {
            resEl.innerHTML = renderDetectorResult(item);
        }
    }

    function nextTestWord() {
        state.verbLab.testWordIndex++;
        state.verbLab.tested = false;
        const workspace = document.getElementById('ar-workspace');
        if (workspace && state.currentMode === 'past_verb') {
            workspace.innerHTML = renderPastVerbMode();
        }
    }

    function changeConjPreset(idxStr) {
        state.verbLab.activeConjPreset = parseInt(idxStr, 10);
        const workspace = document.getElementById('ar-workspace');
        if (workspace && state.currentMode === 'past_verb') {
            workspace.innerHTML = renderPastVerbMode();
        }
    }

    // ============================================================
    // 2. MAGIC BOXES SORTING ARENA (صناديق الفرز السحرية - 16 كلمة)
    // ============================================================
    function initBoxGame() {
        // Pick 8 unique Sun words and 8 unique Moon words from LAM_WORDS
        const sunPool = [...LAM_WORDS.filter(w => w.type === 'sun')].sort(() => Math.random() - 0.5).slice(0, 8);
        const moonPool = [...LAM_WORDS.filter(w => w.type === 'moon')].sort(() => Math.random() - 0.5).slice(0, 8);
        const pool = [...sunPool, ...moonPool].sort(() => Math.random() - 0.5).map((item, idx) => ({
            ...item,
            id: 'bword_' + idx + '_' + Math.random().toString(36).substr(2, 6)
        }));

        state.boxGame = {
            pool: pool,
            sunBox: [],
            moonBox: [],
            selectedWordId: null,
            totalTarget: 16,
            mistakes: 0,
            isCompleted: false,
            feedback: null
        };
    }

    function resetBoxGame() {
        initBoxGame();
        const workspace = document.getElementById('ar-workspace');
        if (workspace && state.currentMode === 'boxes') {
            workspace.innerHTML = renderBoxesMode();
        } else {
            render();
        }
    }

    function handleBoxWordClick(wordId) {
        if (state.boxGame.selectedWordId === wordId) {
            state.boxGame.selectedWordId = null;
        } else {
            state.boxGame.selectedWordId = wordId;
            const item = state.boxGame.pool.find(w => w.id === wordId);
            if (item) speakArabic(item.word);
        }
        updateBoxGameUI();
    }

    function handleBoxClick(targetType) {
        if (!state.boxGame.selectedWordId) {
            state.boxGame.feedback = {
                type: 'wrong',
                text: '👆 اختاري كلمة أولاً بالنقر عليها من مائدة الكلمات بالأسفل، ثم المسِي هذا الصندوق لفرزها!'
            };
            updateBoxGameUI();
            return;
        }
        placeWordIntoBox(state.boxGame.selectedWordId, targetType);
    }

    function handleBoxDragStart(event, wordId) {
        state.boxGame.selectedWordId = wordId;
        event.dataTransfer.setData('text/plain', wordId);
        event.dataTransfer.effectAllowed = 'move';
        const card = document.getElementById(wordId);
        if (card) card.classList.add('selected');
    }

    function handleBoxDragOver(event) {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        const targetBox = event.currentTarget;
        if (targetBox) targetBox.classList.add('drag-over');
    }

    function handleBoxDragLeave(event, boxType) {
        const targetBox = event.currentTarget;
        if (targetBox) targetBox.classList.remove('drag-over');
    }

    function handleBoxDrop(event, targetType) {
        event.preventDefault();
        const targetBox = event.currentTarget;
        if (targetBox) targetBox.classList.remove('drag-over');

        const wordId = event.dataTransfer.getData('text/plain') || state.boxGame.selectedWordId;
        if (wordId) {
            placeWordIntoBox(wordId, targetType);
        }
    }

    function placeWordIntoBox(wordId, targetType) {
        const item = state.boxGame.pool.find(w => w.id === wordId);
        if (!item) return;

        if (item.type === targetType) {
            // Correct placement!
            state.boxGame.pool = state.boxGame.pool.filter(w => w.id !== wordId);
            if (targetType === 'sun') {
                state.boxGame.sunBox.push(item);
            } else {
                state.boxGame.moonBox.push(item);
            }
            state.boxGame.selectedWordId = null;
            state.score += 1;
            state.stars += 1;
            saveStats();

            Utils.playSound('correct-sound');

            state.boxGame.feedback = {
                type: 'success',
                text: `🎉 بطلة! كلمة «${item.word}» استقرت في ${targetType === 'sun' ? 'صندوق قصر الشمس ☀️' : 'صندوق قصر القمر 🌙'} بنجاح!`
            };

            if (state.boxGame.pool.length === 0) {
                state.boxGame.isCompleted = true;
                state.stars += 10;
                saveStats();
                Utils.triggerConfetti();
            }

            updateBoxGameUI();
        } else {
            // Wrong box!
            state.boxGame.mistakes++;
            Utils.playSound('wrong-sound');

            const boxEl = document.getElementById(targetType === 'sun' ? 'ar-box-sun' : 'ar-box-moon');
            if (boxEl) {
                boxEl.classList.add('shake');
                setTimeout(() => boxEl.classList.remove('shake'), 600);
            }

            state.boxGame.feedback = {
                type: 'wrong',
                text: `💡 انتبهي يا ميرنا! كلمة «${item.word}» ${item.type === 'sun' ? 'شمسية (تُكتب ولا تُنطق) والحرف بعدها مشدد ☀️' : 'قمرية (تُكتب وتُنطق بوضوح وعليها سكون) 🌙'}! ضعيها في الصندوق المقابل.`
            };
            updateBoxGameUI();
        }
    }

    function updateBoxGameUI() {
        const workspace = document.getElementById('ar-workspace');
        if (workspace && state.currentMode === 'boxes') {
            workspace.innerHTML = renderBoxesMode();
        }
    }

    function renderBoxesMode() {
        const { pool, sunBox, moonBox, selectedWordId, isCompleted, feedback } = state.boxGame;
        const selectedWord = selectedWordId ? pool.find(w => w.id === selectedWordId) : null;

        if (isCompleted) {
            return `
                <div class="ar-boxes-arena">
                    <div style="text-align:center; padding:36px 18px; background:linear-gradient(135deg, #fffbeb, #eff6ff); border:3px solid #818cf8; border-radius:26px;">
                        <div style="font-size:4.5rem; margin-bottom:12px; animation:bounce 1s infinite;">👑🏆</div>
                        <h2 style="font-size:2rem; font-weight:900; color:#1e1b4b; margin:0 0 10px;">
                            مبارك يا عبقرية اللغة العربية ميرنا! 🎉
                        </h2>
                        <p style="font-size:1.15rem; color:#475569; max-width:580px; margin:0 auto 22px; line-height:1.7;">
                            لقد أتممتِ فرز جميع الكلمات الـ 16 في <strong>صندوق قصر الشمس ☀️</strong> و<strong>صندوق قصر القمر 🌙</strong> ببراعة فائقة ونلتِ <strong>10 نجوم إضافية ⭐</strong>!
                        </p>
                        
                        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:16px; max-width:750px; margin:0 auto 28px; text-align:right;">
                            <div style="background:white; border:2px solid #f59e0b; border-radius:18px; padding:16px;">
                                <h4 style="margin:0 0 10px; color:#b45309; font-size:1.15rem;">☀️ كلمات قصر الشمس (8 كلمات):</h4>
                                <div style="display:flex; flex-wrap:wrap; gap:6px;">
                                    ${sunBox.map(w => `<span style="background:#fef3c7; color:#92400e; padding:4px 10px; border-radius:10px; font-family:'Amiri', serif; font-size:1.2rem; font-weight:bold;">${w.word}</span>`).join('')}
                                </div>
                            </div>
                            <div style="background:white; border:2px solid #3b82f6; border-radius:18px; padding:16px;">
                                <h4 style="margin:0 0 10px; color:#1d4ed8; font-size:1.15rem;">🌙 كلمات قصر القمر (8 كلمات):</h4>
                                <div style="display:flex; flex-wrap:wrap; gap:6px;">
                                    ${moonBox.map(w => `<span style="background:#eff6ff; color:#1e40af; padding:4px 10px; border-radius:10px; font-family:'Amiri', serif; font-size:1.2rem; font-weight:bold;">${w.word}</span>`).join('')}
                                </div>
                            </div>
                        </div>

                        <div style="display:flex; justify-content:center; gap:14px; flex-wrap:wrap;">
                            <button class="ar-next-btn" onclick="ArabicRulesMaster.resetBoxGame()" style="padding:14px 28px; font-size:1.1rem;">
                                🔄 فرز 16 كلمة جديدة!
                            </button>
                            <button class="ar-target-btn btn-sun" onclick="ArabicRulesMaster.switchMode('quiz')" style="padding:14px 28px; font-size:1.1rem; border-radius:18px;">
                                🎯 خوض تحدي الـ 25 سؤالاً
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }

        const guideText = selectedWord
            ? `✨ حددتِ كلمة: <strong style="font-family:'Amiri',serif; font-size:1.4rem; color:#4338ca;">«${selectedWord.word}»</strong> — الآن المسِي صندوق الشمس ☀️ أو صندوق القمر 🌙 لوضعها!`
            : `👉 انقري على أي كلمة من مائدة الكلمات بالأسفل، أو اسحبيها مباشرة وضعِيها في صندوقها الصحيح!`;

        return `
            <div class="ar-boxes-arena">
                <!-- Header Card -->
                <div class="ar-boxes-header-card">
                    <div class="ar-boxes-header-info">
                        <h3 class="ar-boxes-title"><span>📦✨</span> صناديق الفرز السحرية (16 كلمة)</h3>
                        <p class="ar-boxes-desc">
                            فرّقي بين <strong>اللام الشمسية</strong> و<strong>اللام القمرية</strong>: اسحبي الكلمات أو المسِي الكلمة ثم المسِي صندوقها الملكي!
                        </p>
                    </div>
                    <div class="ar-boxes-stats-pill">
                        <span class="ar-boxes-stat">المتبقي: <strong>${pool.length}</strong> من 16</span>
                        <button class="ar-boxes-reload-btn" onclick="ArabicRulesMaster.resetBoxGame()" title="خلط 16 كلمة جديدة">
                            🔄 كلمات جديدة
                        </button>
                    </div>
                </div>

                <!-- Guide / Instruction Pill -->
                <div class="ar-boxes-guide-pill ${selectedWord ? 'active' : ''}">
                    ${guideText}
                </div>

                <!-- Live Feedback Alert (if any) -->
                ${feedback ? `
                    <div class="ar-feedback-pill ${feedback.type === 'wrong' ? 'wrong' : 'correct'} show" style="margin-bottom:6px;">
                        <span>${feedback.type === 'wrong' ? '💡' : '🎉'}</span>
                        <div>${feedback.text}</div>
                    </div>
                ` : ''}

                <!-- The Two Magic Boxes (Sun & Moon) -->
                <div class="ar-boxes-container">
                    <!-- 1. Sun Box ☀️ -->
                    <div class="ar-magic-box ar-box-sun ${selectedWord ? 'target-ready' : ''}"
                         id="ar-box-sun"
                         ondragover="ArabicRulesMaster.handleBoxDragOver(event)"
                         ondragleave="ArabicRulesMaster.handleBoxDragLeave(event, 'sun')"
                         ondrop="ArabicRulesMaster.handleBoxDrop(event, 'sun')"
                         onclick="ArabicRulesMaster.handleBoxClick('sun')"
                         title="المسِي أو اسحبي إلى صندوق اللام الشمسية">
                        <div class="ar-box-header">
                            <div class="ar-box-title-wrap">
                                <span class="ar-box-icon">☀️</span>
                                <div>
                                    <h4 class="ar-box-name">صندوق قصر الشمس</h4>
                                    <span class="ar-box-subrule">تُكتب ولا تُنطق · الحرف مشدد ( ّ )</span>
                                </div>
                            </div>
                            <span class="ar-box-badge">☀️ ${sunBox.length} / 8</span>
                        </div>
                        <div class="ar-box-dropzone">
                            ${sunBox.length === 0 ? `
                                <div class="ar-box-empty-prompt">
                                    <span style="font-size:2.2rem; opacity:0.6;">📥</span>
                                    <span>اسحبي كلمات اللام الشمسية إلى هنا<br><small style="opacity:0.8;">أو المسِي الكلمة ثم المسِي هذا الصندوق</small></span>
                                </div>
                            ` : `
                                <div class="ar-box-placed-grid">
                                    ${sunBox.map(w => `
                                        <div class="ar-placed-chip" onclick="event.stopPropagation(); ArabicRulesMaster.speakArabic('${w.word}')">
                                            <span>☀️ ${w.word}</span>
                                            <button class="ar-placed-chip-audio" title="استمع">🔊</button>
                                        </div>
                                    `).join('')}
                                </div>
                            `}
                        </div>
                    </div>

                    <!-- 2. Moon Box 🌙 -->
                    <div class="ar-magic-box ar-box-moon ${selectedWord ? 'target-ready' : ''}"
                         id="ar-box-moon"
                         ondragover="ArabicRulesMaster.handleBoxDragOver(event)"
                         ondragleave="ArabicRulesMaster.handleBoxDragLeave(event, 'moon')"
                         ondrop="ArabicRulesMaster.handleBoxDrop(event, 'moon')"
                         onclick="ArabicRulesMaster.handleBoxClick('moon')"
                         title="المسِي أو اسحبي إلى صندوق اللام القمرية">
                        <div class="ar-box-header">
                            <div class="ar-box-title-wrap">
                                <span class="ar-box-icon">🌙</span>
                                <div>
                                    <h4 class="ar-box-name">صندوق قصر القمر</h4>
                                    <span class="ar-box-subrule">تُكتب وتُنطق واضحة · اللام ساكنة ( ْ )</span>
                                </div>
                            </div>
                            <span class="ar-box-badge">🌙 ${moonBox.length} / 8</span>
                        </div>
                        <div class="ar-box-dropzone">
                            ${moonBox.length === 0 ? `
                                <div class="ar-box-empty-prompt">
                                    <span style="font-size:2.2rem; opacity:0.6;">📥</span>
                                    <span>اسحبي كلمات اللام القمرية إلى هنا<br><small style="opacity:0.8;">أو المسِي الكلمة ثم المسِي هذا الصندوق</small></span>
                                </div>
                            ` : `
                                <div class="ar-box-placed-grid">
                                    ${moonBox.map(w => `
                                        <div class="ar-placed-chip" onclick="event.stopPropagation(); ArabicRulesMaster.speakArabic('${w.word}')">
                                            <span>🌙 ${w.word}</span>
                                            <button class="ar-placed-chip-audio" title="استمع">🔊</button>
                                        </div>
                                    `).join('')}
                                </div>
                            `}
                        </div>
                    </div>
                </div>

                <!-- Word Bank (Remaining unplaced words) -->
                ${pool.length > 0 ? `
                    <div class="ar-word-bank-section">
                        <div class="ar-word-bank-header">
                            <h4 class="ar-word-bank-title">
                                <span>🗂️</span> مائدة الكلمات السحرية المطلوبة للفرز (${pool.length} كلمة متبقية)
                            </h4>
                            <span class="ar-bank-tip">💡 انقري لسماع النطق واختيار الكلمة، أو اسحبيها مباشرة!</span>
                        </div>
                        <div class="ar-word-bank-grid">
                            ${pool.map(w => `
                                <div class="ar-drag-card ${selectedWordId === w.id ? 'selected' : ''}"
                                     id="${w.id}"
                                     draggable="true"
                                     ondragstart="ArabicRulesMaster.handleBoxDragStart(event, '${w.id}')"
                                     onclick="ArabicRulesMaster.handleBoxWordClick('${w.id}')"
                                     title="انقري لتحديد وسماع الكلمة، أو اسحبيها">
                                    <div class="ar-drag-card-word">${w.word}</div>
                                    <div class="ar-drag-card-meta">
                                        <span>حرف (${w.letter})</span>
                                        <button class="ar-drag-card-speaker" onclick="event.stopPropagation(); ArabicRulesMaster.speakArabic('${w.word}')" title="استمعي للكلمة">🔊</button>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }

    // ============================================================
    // 3. PURE 25-QUESTION CHALLENGE (شمسية أم قمرية فقط)
    // ============================================================
    function startQuizRound() {
        state.quiz.roundIndex = 0;
        state.quiz.totalRounds = 25;
        state.quiz.score = 0;
        state.quiz.correctCount = 0;
        state.quiz.wrongCount = 0;
        state.quiz.answered = false;

        // Sample 25 unique words from LAM_WORDS:
        // 13 Sun + 12 Moon or 12 Sun + 13 Moon
        const isSunDominant = Math.random() > 0.5;
        const sunTarget = isSunDominant ? 13 : 12;
        const moonTarget = 25 - sunTarget;

        const sunPool = [...LAM_WORDS.filter(w => w.type === 'sun')].sort(() => Math.random() - 0.5).slice(0, sunTarget);
        const moonPool = [...LAM_WORDS.filter(w => w.type === 'moon')].sort(() => Math.random() - 0.5).slice(0, moonTarget);

        state.quiz.questions = [...sunPool, ...moonPool].sort(() => Math.random() - 0.5);
        nextQuizQuestion();
    }

    function nextQuizQuestion() {
        if (state.quiz.roundIndex >= state.quiz.totalRounds) {
            renderQuizCompletion();
            return;
        }

        state.quiz.answered = false;
        state.quiz.currentQuestion = state.quiz.questions[state.quiz.roundIndex];
        const workspace = document.getElementById('ar-workspace');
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
            <div class="ar-quiz-shell">
                <!-- Progress and Stats Header -->
                <div class="ar-quiz-progress">
                    <span>السؤال <strong>${state.quiz.roundIndex + 1}</strong> من <strong>${state.quiz.totalRounds}</strong></span>
                    <span>النقاط: <strong>${state.quiz.score}</strong> ⭐</span>
                    <span>✅ الصحيحة: <strong>${state.quiz.correctCount}</strong> / ${state.quiz.roundIndex}</span>
                </div>
                <div class="ar-quiz-progress-bar">
                    <div class="ar-quiz-progress-fill" style="width:${progressPercent}%;"></div>
                </div>

                <!-- Word Question Card -->
                <div class="ar-question-box">
                    <div style="color:#64748b; font-size:1.05rem; margin-bottom:6px;">ما نوع اللام في هذه الكلمة يا ميرنا؟</div>
                    <div class="ar-question-target-word">${q.word}</div>
                    <div class="ar-quiz-audio-cue">
                        <button class="ar-castle-audio-btn" onclick="ArabicRulesMaster.speakArabic('${q.word}')" title="استمعي لنطق الكلمة">
                            🔊 استمعي لنطق الكلمة
                        </button>
                    </div>
                </div>

                <!-- Exactly 2 Choices: Sun or Moon -->
                <div class="ar-quiz-two-choice-grid">
                    <button class="ar-quiz-two-choice-btn btn-sun" id="ar-quiz-btn-sun" onclick="ArabicRulesMaster.handleQuizChoice('sun')">
                        <span class="ar-choice-emoji">☀️</span>
                        <span class="ar-choice-main">لام شمسية</span>
                        <span class="ar-choice-sub">تُكتب ولا تُنطق · الحرف مشدد ( ّ )</span>
                    </button>
                    <button class="ar-quiz-two-choice-btn btn-moon" id="ar-quiz-btn-moon" onclick="ArabicRulesMaster.handleQuizChoice('moon')">
                        <span class="ar-choice-emoji">🌙</span>
                        <span class="ar-choice-main">لام قمرية</span>
                        <span class="ar-choice-sub">تُكتب وتُنطق بوضوح · اللام ساكنة ( ْ )</span>
                    </button>
                </div>

                <!-- Instant Detailed Feedback -->
                <div id="ar-quiz-feedback" class="ar-feedback-pill"></div>

                <div style="margin-top:20px;">
                    <button id="ar-quiz-next-btn" class="ar-next-btn" style="display:none;" onclick="ArabicRulesMaster.onQuizNext()">
                        السؤال التالي (${state.quiz.roundIndex + 2 <= state.quiz.totalRounds ? state.quiz.roundIndex + 2 : 'النتيجة النهائية'} من ${state.quiz.totalRounds}) ⬅️
                    </button>
                </div>
            </div>
        `;
    }

    function handleQuizChoice(chosenType) {
        if (state.quiz.answered) return;
        state.quiz.answered = true;

        const q = state.quiz.currentQuestion;
        const isCorrect = chosenType === q.type;
        const sunBtn = document.getElementById('ar-quiz-btn-sun');
        const moonBtn = document.getElementById('ar-quiz-btn-moon');
        const feedback = document.getElementById('ar-quiz-feedback');
        const nextBtn = document.getElementById('ar-quiz-next-btn');

        if (sunBtn) sunBtn.disabled = true;
        if (moonBtn) moonBtn.disabled = true;

        if (isCorrect) {
            if (chosenType === 'sun' && sunBtn) sunBtn.classList.add('correct');
            if (chosenType === 'moon' && moonBtn) moonBtn.classList.add('correct');

            state.quiz.score += 10;
            state.quiz.correctCount++;
            state.score += 1;
            state.stars += 1;
            saveStats();

            Utils.playSound('correct-sound');
            Utils.triggerConfetti();

            if (feedback) {
                feedback.className = 'ar-feedback-pill correct show';
                const reason = q.type === 'sun'
                    ? `تُكتب ولا تُنطق، وحرف (${q.letter}) مشدد دائماً! نطقها الصوتي: [${q.phonetic}]`
                    : `تُكتب وتُنطق واضحة، وحرف (${q.letter}) من حروف (ابغِ حجّك وخف عقيمه)! وعليها سكون ( ْ )`;
                feedback.innerHTML = `<span>🎉</span> <div><strong>إجابة صحيحة يا بطلة!</strong><br><small style="font-size:0.95rem; opacity:0.95;">${reason}</small></div>`;
            }
        } else {
            if (chosenType === 'sun' && sunBtn) sunBtn.classList.add('wrong');
            if (chosenType === 'moon' && moonBtn) moonBtn.classList.add('wrong');

            if (q.type === 'sun' && sunBtn) sunBtn.classList.add('correct');
            if (q.type === 'moon' && moonBtn) moonBtn.classList.add('correct');

            state.quiz.wrongCount++;
            Utils.playSound('wrong-sound');

            if (feedback) {
                feedback.className = 'ar-feedback-pill wrong show';
                const reason = q.type === 'sun'
                    ? `كلمة «${q.word}» لامها شمسية لأن اللام لا تُنطق، وحرف (${q.letter}) مشدد! نطقها الصوتي: [${q.phonetic}]`
                    : `كلمة «${q.word}» لامها قمرية لأن اللام تُنطق واضحة وعليها سكون ( ْ )! حرف (${q.letter}) قمري`;
                feedback.innerHTML = `<span>💡</span> <div><strong>محاولة قريبة يا ميرنا!</strong><br><small style="font-size:0.95rem; opacity:0.95;">${reason}</small></div>`;
            }
        }

        if (nextBtn) {
            nextBtn.style.display = 'inline-flex';
        }
    }

    function onQuizNext() {
        state.quiz.roundIndex++;
        nextQuizQuestion();
    }

    function renderQuizCompletion() {
        const workspace = document.getElementById('ar-workspace');
        if (!workspace) return;

        const score = state.quiz.score;
        const maxScore = state.quiz.totalRounds * 10;
        const correctCount = state.quiz.correctCount;
        const isMaster = correctCount >= 20;

        Utils.triggerConfetti();

        workspace.innerHTML = `
            <div style="text-align:center; padding:36px 16px;">
                <div style="font-size:4.5rem; margin-bottom:12px; animation:bounce 1s infinite;">${isMaster ? '👑' : '⭐'}</div>
                <h3 style="font-size:2rem; font-weight:900; color:#312e81; margin:0 0 10px;">
                    ${isMaster ? 'مبارك يا أميرة اللغة العربية ميرنا! 🏆' : 'أحسنتِ إكمال التحدي الكبير يا ميرنا! ⭐'}
                </h3>
                <p style="font-size:1.15rem; color:#475569; max-width:540px; margin:0 auto 22px; line-height:1.7;">
                    لقد أجبتِ عن <strong>${correctCount} من أصل 25 كلمة</strong> بشكل صحيح، وحققتِ <strong>${score} من ${maxScore} نقطة</strong> في تمييز اللام الشمسية واللام القمرية!
                </p>
                <div style="display:flex; justify-content:center; gap:14px; flex-wrap:wrap;">
                    <button class="ar-next-btn" onclick="ArabicRulesMaster.startQuizRound()" style="padding:14px 28px; font-size:1.1rem;">
                        🔄 جولة جديدة بـ 25 كلمة مختلفة
                    </button>
                    <button class="ar-target-btn btn-moon" onclick="ArabicRulesMaster.switchMode('boxes')" style="border-radius:18px; padding:14px 28px; font-size:1.1rem;">
                        📦 تحدي صناديق الفرز السحرية
                    </button>
                </div>
            </div>
        `;
    }

    // ============================================================
    // 4. GOLDEN RULES ENCYCLOPEDIA (الموسوعة الذهبية للقواعد)
    // ============================================================
    function renderRulesMode() {
        return `
            <div style="margin-bottom:22px;">
                <h3 style="margin:0 0 6px; font-size:1.4rem; font-weight:900; color:#1e1b4b; display:flex; align-items:center; gap:8px;">
                    <span>📜💡</span> الموسوعة الذهبية لشرح القواعد
                </h3>
                <p style="margin:0; color:#64748b; font-size:0.95rem;">
                    دليلكِ الكامل والمبسط لفهم اللام الشمسية، واللام القمرية، والفعل الماضي مع أسرار التفوق!
                </p>
            </div>

            <div class="ar-rules-deck">
                <!-- 1. Solar Lam Card -->
                <div class="ar-encyclopedia-card card-sun">
                    <div class="ar-rule-card-header">
                        <h4 class="ar-rule-card-title"><span>☀️</span> اللام الشمسية</h4>
                        <button class="ar-audio-btn-inline" onclick="ArabicRulesMaster.speakRule('sun')" title="استمعي لشرح اللام الشمسية">🔊</button>
                    </div>
                    <ul class="ar-rule-points">
                        <li><strong>التعريف:</strong> هي لام تُكتب في أول الكلمة ولكنها <em>لا تُنطق</em> إطلاقاً.</li>
                        <li><strong>علامتها البصرية:</strong> الحرف الذي بعدها مشدد دائماً (عليه شدة ّ).</li>
                        <li><strong>سر التذكر:</strong> مثل الشمس ☀️، ساطعة وقوية فتُخفي صوت اللام!</li>
                        <li><strong>عدد حروفها:</strong> 14 حرفاً (ت، ث، د، ذ، ر، ز، س، ش، ص، ض، ط، ظ، ل، ن).</li>
                    </ul>
                    <div class="ar-rule-examples-pill" style="color:#b45309;">
                        أمثلة قصر الشمس (84 كلمة): الشَّمْسُ · التِّلْمِيذُ · السَّمَاءُ · الرَّجُلُ · النُّورُ · الطَّائِرُ · الصَّدِيقُ · الزَّهْرَةُ · الذَّهَبُ · الدَّرْسُ
                    </div>
                </div>

                <!-- 2. Lunar Lam Card -->
                <div class="ar-encyclopedia-card card-moon">
                    <div class="ar-rule-card-header">
                        <h4 class="ar-rule-card-title"><span>🌙</span> اللام القمرية</h4>
                        <button class="ar-audio-btn-inline" onclick="ArabicRulesMaster.speakRule('moon')" title="استمعي لشرح اللام القمرية">🔊</button>
                    </div>
                    <ul class="ar-rule-points">
                        <li><strong>التعريف:</strong> هي لام تُكتب في أول الكلمة و<em>تُنطق بوضوح تام</em> وصوت مسموع.</li>
                        <li><strong>علامتها البصرية:</strong> اللام ساكنة دائماً (عليها رأس الخاء / سكون ْ).</li>
                        <li><strong>سر التذكر:</strong> مثل القمر 🌙، هادئ ولطيف وصوته مسموع وظاهر!</li>
                        <li><strong>جملة الحفظ السحرية:</strong> مجموعة في 14 حرفاً بعبارة: «ابْغِ حَجَّكَ وَخَفْ عَقِيمَهُ».</li>
                    </ul>
                    <div class="ar-rule-examples-pill" style="color:#1d4ed8;">
                        أمثلة قصر القمر (84 كلمة): القَمَرُ · الكِتَابُ · البَابُ · المَدْرَسَةُ · العِلْمُ · الأَرْنَبُ · الحَدِيقَةُ · الغَابَةُ · الفَرَاشَةُ · الوَلَدُ
                    </div>
                </div>

                <!-- 3. Past Tense Verb Card -->
                <div class="ar-encyclopedia-card card-verb">
                    <div class="ar-rule-card-header">
                        <h4 class="ar-rule-card-title"><span>⏳📜</span> الفعل الماضي</h4>
                        <button class="ar-audio-btn-inline" onclick="ArabicRulesMaster.speakRule('verb')" title="استمعي لشرح الفعل الماضي">🔊</button>
                    </div>
                    <ul class="ar-rule-points">
                        <li><strong>ما هو؟</strong> كلمة تدل على عمل حدث في الزمن الماضي وانتهى تماماً قبل وقت الكلام (شيء تم وخلص!).</li>
                        <li><strong>حركته الأصلية:</strong> مبني على الفتح ( َ ) في صورته الأصلية مع المفرد المذكر (كَتَبَ، قَرَأَ، لَعِبَ، شَرِبَ).</li>
                        <li><strong>العلامة السحرية لكشفه:</strong> يقبل دائماً <strong>تاء التأنيث الساكنة (تْ)</strong> في آخره (كَتَبَ $\rightarrow$ كَتَبَتْ ميرنا ✅).</li>
                        <li><strong>الفرق بينه وبين المضارع:</strong> المضارع يحدث الآن ويبدأ بحروف (نـ - أ - يـ - تـ) ولا يقبل تاء في آخره (يَكْتُبُ $\rightarrow$ يَكْتُبَتْ ❌ لا تصح).</li>
                    </ul>
                    <div class="ar-rule-examples-pill" style="color:#6d28d9;">
                        أمثلة لميرنا: دَرَسَتْ مِيرْنَا بِجِدٍّ · حَفِظَتْ سُورَةَ العَلَقِ · فَازَتْ بِالجَائِزَةِ 🏆
                    </div>
                </div>
            </div>
        `;
    }

    function speakRule(type) {
        if (type === 'sun') {
            speakArabic('اللام الشمسية تُكتب ولا تُنطق، والحرف الذي بعدها مشدد دائماً. مثل الشمس والتفاح والنور، وتضم أربعة وثمانين مثالاً في معجمنا!');
        } else if (type === 'moon') {
            speakArabic('اللام القمرية تُكتب وتُنطق بوضوح، وعليها سكون دائماً. وحروفها مجموعة في ابغ حجك وخف عقيمه. مثل القمر والكتاب والمدرسة، وتضم أربعة وثمانين مثالاً في معجمنا!');
        } else if (type === 'verb') {
            speakArabic('الفعل الماضي يدل على حدث وقع في الماضي وانتهى، ومبني على الفتح غالباً، ويقبل تاء التأنيث الساكنة في آخره مثل كتبت ميرنا.');
        }
    }

    function saveStats() {
        try {
            localStorage.setItem('mirna_ar_stars', state.stars);
            localStorage.setItem('mirna_ar_score', state.score);
        } catch (e) {}

        const starsEl = document.getElementById('ar-total-stars');
        const scoreEl = document.getElementById('ar-total-score');
        if (starsEl) starsEl.textContent = state.stars;
        if (scoreEl) scoreEl.textContent = state.score;

        if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
            app.addReward(1, 5);
        }
    }

    // Public API
    return {
        init,
        cleanup,
        switchMode,
        handleLamChoice,
        nextLamWord,
        speakWord,
        speakLetter,
        testWordWithTa,
        nextTestWord,
        changeConjPreset,
        // Box sorting game exports
        initBoxGame,
        resetBoxGame,
        handleBoxWordClick,
        handleBoxClick,
        handleBoxDragStart,
        handleBoxDragOver,
        handleBoxDragLeave,
        handleBoxDrop,
        placeWordIntoBox,
        // 25-Question pure quiz exports
        startQuizRound,
        handleQuizChoice,
        onQuizNext,
        speakRule,
        speakArabic,
        setGalleryFilter,
        setLetterFilter,
        setCatFilter,
        handleSearch,
        clearFilters,
        selectLetterAndScroll,
        speakPalace,
        speakLetterWords
    };

})();

window.ArabicRulesMaster = ArabicRulesMaster;
