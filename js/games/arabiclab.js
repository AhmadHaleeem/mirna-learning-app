// ==========================================================================
// مُخْتَبَرُ أَسْرَارِ العَرَبِيَّةِ الذَّكِيّ — ARABIC INTERACTIVE LAB
// Interactive Arabic Learning System for Mirna:
// 1. همزة الوصل وهمزة القطع (مع اختبار الواو بالتصوير البطيء)
// 2. عالم المرادفات والتوائم (اندماج الكلمات المترادفة)
// 3. مرآة العكوس والأضداد (انعكاس ثلاثي الأبعاد للأضداد)
// 4. مفاعل أدوات النصب (تحويل الضمة إلى فتحة بالتصوير البطيء)
// 5. مُجَمِّدُ أَدَوَاتِ الجَزْمِ (لَمْ وَ لا) (تسكين وتجميد الحركة بالسكون ❄️)
// ==========================================================================

const ArabicLab = (() => {
  'use strict';

  // ── 1. DATA REPOSITORY ────────────────────────────────────────

  // 1. Hamzat Al-Wasl & Al-Qat' (30 Words with Phonetic Guide)
  const HAMZA_WORDS = [
    // قطع (Qat') - تنطق دائماً وتُرسم عليها/تحتها همزة
    { word: 'أَكَلَ', type: 'qat', withWaw: 'وَأَكَلَ', soundWaw: 'وَ-أَكَلَ', meaning: 'تناول طعامه', rule: 'همزة قطع (أ) تقطع الصوت وتُنطق دائماً' },
    { word: 'أَحْمَدُ', type: 'qat', withWaw: 'وَأَحْمَدُ', soundWaw: 'وَ-أَحْمَد', meaning: 'اسم علم مذكر', rule: 'همزة قطع في أول الأسماء' },
    { word: 'إِبْرَاهِيمُ', type: 'qat', withWaw: 'وَإِبْرَاهِيمُ', soundWaw: 'وَ-إِبْرَاهِيم', meaning: 'نبي الله عليه السلام', rule: 'همزة قطع مكسورة تحت الألف (إ)' },
    { word: 'أَرْسَلَ', type: 'qat', withWaw: 'وَأَرْسَلَ', soundWaw: 'وَ-أَرْسَلَ', meaning: 'بعث بالشيء', rule: 'همزة قطع مفتوحة في الفعل الرباعي' },
    { word: 'أُمِّي', type: 'qat', withWaw: 'وَأُمِّي', soundWaw: 'وَ-أُمِّي', meaning: 'نبع الحنان', rule: 'همزة قطع مضمومة (أُ)' },
    { word: 'أُسْرَةٌ', type: 'qat', withWaw: 'وَأُسْرَةٌ', soundWaw: 'وَ-أُسْرَة', meaning: 'عائلة متماسكة', rule: 'همزة قطع مضمومة (أُ)' },
    { word: 'إِمْلَاءٌ', type: 'qat', withWaw: 'وَإِمْلَاءٌ', soundWaw: 'وَ-إِمْلَاء', meaning: 'كتابة الكلمات بإتقان', rule: 'همزة قطع مكسورة (إِ)' },
    { word: 'أَزْهَارٌ', type: 'qat', withWaw: 'وَأَزْهَارٌ', soundWaw: 'وَ-أَزْهَار', meaning: 'ورود جميلة', rule: 'همزة قطع في جمع التكسير' },
    { word: 'أَقْلَامٌ', type: 'qat', withWaw: 'وَأَقْلَامٌ', soundWaw: 'وَ-أَقْلَام', meaning: 'أدوات الكتابة', rule: 'همزة قطع في جمع التكسير' },
    { word: 'إِبْرِيقٌ', type: 'qat', withWaw: 'وَإِبْرِيقٌ', soundWaw: 'وَ-إِبْرِيق', meaning: 'وعاء الماء والعصير', rule: 'همزة قطع مكسورة (إِ)' },
    { word: 'أَمَلٌ', type: 'qat', withWaw: 'وَأَمَلٌ', soundWaw: 'وَ-أَمَل', meaning: 'تفاؤل بالخير', rule: 'همزة قطع ثلاثية' },
    { word: 'أُذُنٌ', type: 'qat', withWaw: 'وَأُذُنٌ', soundWaw: 'وَ-أُذُن', meaning: 'حاسة السمع', rule: 'همزة قطع مضمومة (أُ)' },
    { word: 'إِسْلَامٌ', type: 'qat', withWaw: 'وَإِسْلَامٌ', soundWaw: 'وَ-إِسْلَام', meaning: 'دين السلام والرحمة', rule: 'همزة قطع مكسورة (إِ)' },
    { word: 'أُخْتِي', type: 'qat', withWaw: 'وَأُخْتِي', soundWaw: 'وَ-أُخْتِي', meaning: 'رفيقة البيت', rule: 'همزة قطع مضمومة (أُ)' },
    { word: 'أَخَذَ', type: 'qat', withWaw: 'وَأَخَذَ', soundWaw: 'وَ-أَخَذَ', meaning: 'تناول باليد', rule: 'همزة قطع في أول الفعل الماضي الثلاثي' },

    // وصل (Wasl) - تثبت في البداية وتسقط عند الوصل بـ (وَ / فَ)
    { word: 'اِسْتَمَعَ', type: 'wasl', withWaw: 'وَاسْتَمَعَ', soundWaw: 'وَسْتَمَعَ', meaning: 'أنصت باهتمام', rule: 'همزة وصل تسقط في النطق بعد الواو: (وَسْتَمَعَ)' },
    { word: 'اِنْطَلَقَ', type: 'wasl', withWaw: 'وَانْطَلَقَ', soundWaw: 'وَنْطَلَقَ', meaning: 'أسرع وذهب', rule: 'همزة وصل في الفعل الخماسي: (وَنْطَلَقَ)' },
    { word: 'اِبْتَسَمَ', type: 'wasl', withWaw: 'وَابْتَسَمَ', soundWaw: 'وَبْتَسَمَ', meaning: 'أظهر الفرح بوجهه', rule: 'همزة وصل في الفعل الخماسي: (وَبْتَسَمَ)' },
    { word: 'اِكْتُبْ', type: 'wasl', withWaw: 'وَاكْتُبْ', soundWaw: 'وَكْتُبْ', meaning: 'فعل أمر بالكتابة', rule: 'همزة وصل في أمر الفعل الثلاثي: (وَكْتُبْ)' },
    { word: 'اِقْرَأْ', type: 'wasl', withWaw: 'وَاقْرَأْ', soundWaw: 'وَقْرَأْ', meaning: 'فعل أمر بالقراءة', rule: 'همزة وصل في أمر الفعل الثلاثي: (وَقْرَأْ)' },
    { word: 'اِنْتَبَهَ', type: 'wasl', withWaw: 'وَانْتَبَهَ', soundWaw: 'وَنْتَبَهَ', meaning: 'ركز بحذر وفطنة', rule: 'همزة وصل خماسية: (وَنْتَبَهَ)' },
    { word: 'اِعْلَمْ', type: 'wasl', withWaw: 'وَاعْلَمْ', soundWaw: 'وَعْلَمْ', meaning: 'فعل أمر بالمعرفة', rule: 'همزة وصل في أمر الثلاثي: (وَعْلَمْ)' },
    { word: 'اِسْمٌ', type: 'wasl', withWaw: 'وَاسْمٌ', soundWaw: 'وَسْمٌ', meaning: 'ما يُعرف به الشيء', rule: 'من الأسماء العشرة المسموعة بوصل: (وَسْمٌ)' },
    { word: 'اِبْنٌ', type: 'wasl', withWaw: 'وَابْنٌ', soundWaw: 'وَبْنٌ', meaning: 'الولد البار', rule: 'من الأسماء المسموعة بوصل: (وَبْنٌ)' },
    { word: 'اِبْنَةٌ', type: 'wasl', withWaw: 'وَابْنَةٌ', soundWaw: 'وَبْنَةٌ', meaning: 'البنت اللطيفة', rule: 'همزة وصل سماعية: (وَبْنَةٌ)' },
    { word: 'اِثْنَانِ', type: 'wasl', withWaw: 'وَاثْنَانِ', soundWaw: 'وَثْنَانِ', meaning: 'رقم اثنين', rule: 'همزة وصل سماعية في الأعداد: (وَثْنَانِ)' },
    { word: 'البَابُ', type: 'wasl', withWaw: 'وَالبَابُ', soundWaw: 'وَالْبَابُ', meaning: 'مدخل الغرفة', rule: 'همزة (ال) التعريف همزة وصل دائماً' },
    { word: 'المَدْرَسَةُ', type: 'wasl', withWaw: 'وَالمَدْرَسَةُ', soundWaw: 'وَالْمَدْرَسَةُ', meaning: 'بيت العلم', rule: 'همزة (ال) التعريف تسقط همزتها عند الوصل' },
    { word: 'الشَّمْسُ', type: 'wasl', withWaw: 'وَالشَّمْسُ', soundWaw: 'وَشَّمْسُ', meaning: 'نجم النهار المضيء', rule: 'همزة (ال) التعريف تسقط في درج الكلام' },
    { word: 'انْظُرْ', type: 'wasl', withWaw: 'وَانْظُرْ', soundWaw: 'وَنْظُرْ', meaning: 'فعل أمر بالتأمل', rule: 'همزة وصل في أمر الثلاثي: (وَنْظُرْ)' }
  ];

  // 2. Synonyms (25 Popular, Elementary-Friendly Pairs for 3rd Grade)
  const SYNONYMS_DATA = [
    { word: 'سَعِيدٌ', match: 'فَرِحٌ', distractors: ['حَزِينٌ', 'غَاضِبٌ', 'خَائِفٌ'], sentence: 'عَادَتْ مِيرْنَا {WORD} مِنَ المَدْرَسَةِ.', originalWord: 'سَعِيدَةً', swappable: 'فَرِحَةً' },
    { word: 'بَيْتٌ', match: 'مَنْزِلٌ', distractors: ['شَارِعٌ', 'حَدِيقَةٌ', 'مَلْعَبٌ'], sentence: 'دَخَلَتِ العَائِلَةُ إِلَى {WORD}.', originalWord: 'البَيْتِ', swappable: 'المَنْزِلِ' },
    { word: 'جَمِيلٌ', match: 'رَائِعٌ', distractors: ['قَبِيحٌ', 'مُظْلِمٌ', 'مُتَّسِخٌ'], sentence: 'رَسَمَتْ مِيرْنَا لَوْحَةً {WORD} جِدًّا.', originalWord: 'جَمِيلَةً', swappable: 'رَائِعَةً' },
    { word: 'جَرَى', match: 'رَكَضَ', distractors: ['وَقَفَ', 'جَلَسَ', 'نَامَ'], sentence: '{WORD} الأَرْنَبُ سَرِيعًا فِي الحَدِيقَةِ.', originalWord: 'جَرَى', swappable: 'رَكَضَ' },
    { word: 'شَاهَدَ', match: 'رَأَى', distractors: ['سَمِعَ', 'كَتَبَ', 'لَمَسَ'], sentence: '{WORD} عُصْفُورًا يُغَرِّدُ فَوْقَ الشَّجَرَةِ.', originalWord: 'شَاهَدَتْ مِيرْنَا', swappable: 'رَأَتْ مِيرْنَا' },
    { word: 'اسْتَيْقَظَ', match: 'صَحَا', distractors: ['نَامَ', 'تَعِبَ', 'بَكَى'], sentence: '{WORD} الطِّفْلُ فِي الصَّبَاحِ البَاكِرِ نَشِيطًا.', originalWord: 'اسْتَيْقَظَ', swappable: 'صَحَا' },
    { word: 'ذَكِيٌّ', match: 'مَاهِرٌ', distractors: ['كَسُولٌ', 'بَطِيءٌ', 'ضَعِيفٌ'], sentence: 'مِيرْنَا تِلْمِيذَةٌ {WORD} فِي حَلِّ التَّمَارِينِ.', originalWord: 'ذَكِيَّةٌ', swappable: 'مَاهِرَةٌ' },
    { word: 'نَظِيفٌ', match: 'مُرَتَّبٌ', distractors: ['مُتَّسِخٌ', 'قَدِيمٌ', 'مُبَعْثَرٌ'], sentence: 'دَفْتَرُ وَاجِبَاتِي دَائِمًا {WORD}.', originalWord: 'نَظِيفٌ', swappable: 'مُرَتَّبٌ' },
    { word: 'صَدِيقٌ', match: 'صَاحِبٌ', distractors: ['عَدُوٌّ', 'غَرِيبٌ', 'خَصْمٌ'], sentence: 'الكِتَابُ هُوَ أَفْضَلُ {WORD} لِلتِّلْمِيذِ.', originalWord: 'صَدِيقٍ', swappable: 'صَاحِبٍ' },
    { word: 'شُجَاعٌ', match: 'بَطَلٌ', distractors: ['جَبَانٌ', 'خَائِفٌ', 'هَارِبٌ'], sentence: 'وَقَفَ الجُنْدِيُّ {WORD} يُدَافِعُ عَنْ وَطَنِهِ.', originalWord: 'الشُّجَاعُ', swappable: 'البَطَلُ' },
    { word: 'أَكَلَ', match: 'تَنَاوَلَ', distractors: ['شَرِبَ', 'طَبَخَ', 'رَمَى'], sentence: '{WORD} الطِّفْلُ تُفَّاحَةً لَذِيذَةً فِي الصَّبَاحِ.', originalWord: 'أَكَلَ', swappable: 'تَنَاوَلَ' },
    { word: 'عَادَ', match: 'رَجَعَ', distractors: ['ذَهَبَ', 'سَافَرَ', 'تَأَخَّرَ'], sentence: '{WORD} أَبِي مِنَ العَمَلِ بِوَجْهٍ مُبْتَسِمٍ.', originalWord: 'عَادَ', swappable: 'رَجَعَ' },
    { word: 'أَعْطَى', match: 'مَنَحَ', distractors: ['أَخَذَ', 'مَنَعَ', 'أَمْسَكَ'], sentence: '{WORD} المُعَلِّمُ جَائِزَةً لِمِيرْنَا لِتَفَوُّقِهَا.', originalWord: 'أَعْطَى', swappable: 'مَنَحَ' },
    { word: 'كَثِيرٌ', match: 'وَفِيرٌ', distractors: ['قَلِيلٌ', 'ضَئِيلٌ', 'نَادِرٌ'], sentence: 'نَزَلَ فِي الشِّتَاءِ مَطَرٌ {WORD} سَقَى الزَّرْعَ.', originalWord: 'كَثِيرٌ', swappable: 'وَفِيرٌ' },
    { word: 'نُورٌ', match: 'ضِيَاءٌ', distractors: ['ظَلَامٌ', 'عَتْمَةٌ', 'سَوَادٌ'], sentence: 'أَشْرَقَ {WORD} الشَّمْسِ لِيَمْلَأَ الكَوْنَ دِفْئًا.', originalWord: 'نُورُ', swappable: 'ضِيَاءُ' },
    { word: 'سَهْلٌ', match: 'بَسِيطٌ', distractors: ['صَعْبٌ', 'مُعَقَّدٌ', 'مُسْتَحِيلٌ'], sentence: 'كَانَ هَذَا السُّؤَالُ {WORD} جِدًّا لِمِيرْنَا.', originalWord: 'سَهْلًا', swappable: 'بَسِيطًا' },
    { word: 'فَرِحَ', match: 'ابْتَهَجَ', distractors: ['حَزِنَ', 'بَكَى', 'تَأَلَّمَ'], sentence: '{WORD} الأَوْلَادُ بِقُدُومِ يَوْمِ العِيدِ.', originalWord: 'فَرِحَ', swappable: 'ابْتَهَجَ' },
    { word: 'سَاعَدَ', match: 'عَاوَنَ', distractors: ['تَرَكَ', 'أَهْمَلَ', 'مَنَعَ'], sentence: '{WORD} الأَخُ أُخْتَهُ فِي تَرْتِيبِ الأَلْعَابِ.', originalWord: 'سَاعَدَ', swappable: 'عَاوَنَ' },
    { word: 'حَدِيقَةٌ', match: 'بُسْتَانٌ', distractors: ['صَحْرَاءُ', 'مَبْنَى', 'شَارِعٌ'], sentence: 'لَعِبَتِ البَنَاتُ فِي {WORD} الأَزْهَارِ الجَمِيلَةِ.', originalWord: 'حَدِيقَةِ', swappable: 'بُسْتَانِ' },
    { word: 'مُمْتِعٌ', match: 'مُسَلٍّ', distractors: ['مُمِلٌّ', 'مُحْزِنٌ', 'مُتْعِبٌ'], sentence: 'قَرَأْنَا فِي الفَصْلِ كِتَابًا {WORD}.', originalWord: 'مُمْتِعًا', swappable: 'مُسَلِّيًا' },
    { word: 'كَبِيرٌ', match: 'ضَخْمٌ', distractors: ['صَغِيرٌ', 'قَصِيرٌ', 'ضَعِيفٌ'], sentence: 'شَاهَدْنَا فِي الغَابَةِ فِيلًا {WORD}.', originalWord: 'كَبِيرًا', swappable: 'ضَخْمًا' },
    { word: 'نَقِيٌّ', match: 'صَافٍ', distractors: ['عَكِرٌ', 'مُلَوَّثٌ', 'مُتَّسِخٌ'], sentence: 'شَرِبَتْ مِيرْنَا مَاءً {WORD} لَذِيذَ الطَّعْمِ.', originalWord: 'نَقِيًّا', swappable: 'صَافِيًا' },
    { word: 'دَوْمًا', match: 'دَائِمًا', distractors: ['أَبَدًا', 'نَادِرًا', 'أَحْيَانًا'], sentence: 'مِيرْنَا تَبْتَسِمُ {WORD} فِي وَجْهِ أُمِّهَا.', originalWord: 'دَوْمًا', swappable: 'دَائِمًا' },
    { word: 'سُرُورٌ', match: 'فَرَحٌ', distractors: ['حُزْنٌ', 'كَآبَةٌ', 'خَوْفٌ'], sentence: 'دَخَلَ {WORD} إِلَى بَيْتِنَا عِنْدَ النَّجَاحِ.', originalWord: 'السُّرُورُ', swappable: 'الفَرَحُ' },
    { word: 'طَرِيقٌ', match: 'دَرْبٌ', distractors: ['جِدَارٌ', 'نَهْرٌ', 'جَبَلٌ'], sentence: 'سَارَتِ الحَافِلَةُ فِي {WORD} المَدْرَسَةِ.', originalWord: 'طَرِيقِ', swappable: 'دَرْبِ' }
  ];

  // 3. Antonyms / Opposites (20 Rich Pairs with Visual Cues)
  const ANTONYMS_DATA = [
    { word: 'حَارٌّ', opposite: 'بَارِدٌ', icon1: '🔥', icon2: '❄️', distractors: ['دَافِئٌ', 'شَدِيدٌ', 'لَذِيذٌ'] },
    { word: 'كَبِيرٌ', opposite: 'صَغِيرٌ', icon1: '🐘', icon2: '🐜', distractors: ['ضَخْمٌ', 'طَوِيلٌ', 'قَوِيٌّ'] },
    { word: 'سَرِيعٌ', opposite: 'بَطِيءٌ', icon1: '🐆', icon2: '🐢', distractors: ['خَفِيفٌ', 'نَشِيطٌ', 'هَادِئٌ'] },
    { word: 'نَشِيطٌ', opposite: 'كَسُولٌ', icon1: '🏃', icon2: '🦥', distractors: ['مُتْعَبٌ', 'نَائِمٌ', 'ضَعِيفٌ'] },
    { word: 'نُورٌ', opposite: 'ظَلَامٌ', icon1: '💡', icon2: '🌑', distractors: ['ضِيَاءٌ', 'شَمْسٌ', 'قَمَرٌ'] },
    { word: 'فَرِحَانُ', opposite: 'حَزِينٌ', icon1: '😊', icon2: '😢', distractors: ['خَائِفٌ', 'غَاضِبٌ', 'قَلِقٌ'] },
    { word: 'قَرِيبٌ', opposite: 'بَعِيدٌ', icon1: '📍', icon2: '🚀', distractors: ['وَاضِحٌ', 'مُجَاوِرٌ', 'صَغِيرٌ'] },
    { word: 'قَوِيٌّ', opposite: 'ضَعِيفٌ', icon1: '💪', icon2: '🥀', distractors: ['شُجَاعٌ', 'شَدِيدٌ', 'عَظِيمٌ'] },
    { word: 'نَظِيفٌ', opposite: 'مُتَّسِخٌ', icon1: '✨', icon2: '🐾', distractors: ['مُرَتَّبٌ', 'جَمِيلٌ', 'جَدِيدٌ'] },
    { word: 'صَادِقٌ', opposite: 'كَاذِبٌ', icon1: '💎', icon2: '🎭', distractors: ['مُخْلِصٌ', 'طَيِّبٌ', 'أَمِينٌ'] },
    { word: 'ثَقِيلٌ', opposite: 'خَفِيفٌ', icon1: '🪨', icon2: '🪶', distractors: ['كَبِيرٌ', 'صُلْبٌ', 'قَاسٍ'] },
    { word: 'يَابِسٌ', opposite: 'رَطْبٌ', icon1: '🍂', icon2: '💧', distractors: ['حَارٌّ', 'مَكْسُورٌ', 'قَدِيمٌ'] },
    { word: 'شَبْعَانُ', opposite: 'جَوْعَانُ', icon1: '🍲', icon2: '🥣', distractors: ['عَطْشَانُ', 'تَعْبَانُ', 'مَمْلُوءٌ'] },
    { word: 'صَبَاحٌ', opposite: 'مَسَاءٌ', icon1: '☀️', icon2: '🌙', distractors: ['ظُهْرٌ', 'فَجْرٌ', 'نَهَارٌ'] },
    { word: 'صَعَدَ', opposite: 'هَبَطَ', icon1: '🧗', icon2: '🪂', distractors: ['وَقَفَ', 'جَرَى', 'طَارَ'] },
    { word: 'فَتَحَ', opposite: 'أَغْلَقَ', icon1: '🚪', icon2: '🔒', distractors: ['كَسَرَ', 'دَخَلَ', 'نَظَرَ'] },
    { word: 'سَهْلٌ', opposite: 'صَعْبٌ', icon1: '🟢', icon2: '🔴', distractors: ['يَسِيرٌ', 'بَسِيطٌ', 'قَصِيرٌ'] },
    { word: 'كَثِيرٌ', opposite: 'قَلِيلٌ', icon1: '🍇🍇', icon2: '🍇', distractors: ['غَزِيرٌ', 'وَفِيرٌ', 'عَظِيمٌ'] },
    { word: 'مَمْلُوءٌ', opposite: 'فَارِغٌ', icon1: '🥛', icon2: '🫙', distractors: ['نَاقِصٌ', 'مَكْسُورٌ', 'صَافٍ'] },
    { word: 'شُجَاعٌ', opposite: 'جَبَانٌ', icon1: '🦁', icon2: '🐭', distractors: ['ضَعِيفٌ', 'هَارِبٌ', 'خَائِفٌ'] }
  ];

  // 4. Subjunctive Particles (أدوات النصب وتغيير حركة الفعل المضارع - أَنْ، لَنْ، كَيْ)
  const NASB_PARTICLES = [
    { letter: 'أَنْ', title: 'أَنْ المَصْدَرِيَّة', color: '#10b981', desc: 'تَدْخُلُ عَلَى الفِعْلِ المُضَارِعِ فَتَنْصِبُهُ بِالفَتْحَةِ' },
    { letter: 'لَنْ', title: 'لَنْ النَّافِيَة', color: '#059669', desc: 'تَنْفِي الفِعْلَ فِي المُسْتَقْبَلِ وَتَنْصِبُهُ بِالفَتْحَةِ' },
    { letter: 'كَيْ', title: 'كَيْ التَّعْلِيلِيَّة', color: '#047857', desc: 'تُبَيِّنُ السَّبَبَ وَتَنْصِبُ الفِعْلَ المُضَارِعَ بِالفَتْحَةِ' }
  ];

  const NASB_VERB_MUTATIONS = [
    { particle: 'لَنْ', stem: 'يَكْتُ', lastLetter: 'ب', before: 'يَكْتُبُ', after: 'لَنْ يَكْتُبَ', sentence: 'لَنْ يَكْتُبَ الطَّالِبُ عَلَى الجِدَارِ.', meaning: 'نفي الكتابة في المستقبل مع نصب الفعل بالفتحة' },
    { particle: 'أَنْ', stem: 'يَلْعَ', lastLetter: 'ب', before: 'يَلْعَبُ', after: 'أَنْ يَلْعَبَ', sentence: 'يَسُرُّنِي أَنْ يَلْعَبَ أَخِي مَعِي.', meaning: 'نصب الفعل بالفتحة لوجود أداة النصب (أَنْ)' },
    { particle: 'كَيْ', stem: 'يَنْجَ', lastLetter: 'ح', before: 'يَنْجَحُ', after: 'كَيْ يَنْجَحَ', sentence: 'يَجْتَهِدُ كَيْ يَنْجَحَ بِتَفَوُّقٍ.', meaning: 'بيان سبب الاجتهاد مع نصب الفعل بالفتحة' },
    { particle: 'كَيْ', stem: 'يَفُو', lastLetter: 'ز', before: 'يَفُوزُ', after: 'كَيْ يَفُوزَ', sentence: 'تَدَرَّبَ البَطَلُ كَيْ يَفُوزَ بِالمَرْكَزِ الأَوَّلِ.', meaning: 'بيان سبب التدريب مع نصب الفعل بالفتحة' },
    { particle: 'أَنْ', stem: 'يَتَعَلَّ', lastLetter: 'م', before: 'يَتَعَلَّمُ', after: 'أَنْ يَتَعَلَّمَ', sentence: 'يَسْعَى التِّلْمِيذُ أَنْ يَتَعَلَّمَ اللُّغَةَ العَرَبِيَّةَ.', meaning: 'نصب الفعل المضارع بالفتحة بعد (أَنْ)' },
    { particle: 'لَنْ', stem: 'يَكْذِ', lastLetter: 'ب', before: 'يَكْذِبُ', after: 'لَنْ يَكْذِبَ', sentence: 'المُؤْمِنُ الصَّادِقُ لَنْ يَكْذِبَ أَبَدًا.', meaning: 'نفي الكذب مع نصب الفعل المضارع بالفتحة' },
    { particle: 'أَنْ', stem: 'أَحْفَ', lastLetter: 'ظ', before: 'أَحْفَظُ', after: 'أَنْ أَحْفَظَ', sentence: 'أُحِبُّ أَنْ أَحْفَظَ القُرْآنَ الكَرِيمَ.', meaning: 'نصب الفعل بالفتحة بعد أداة النصب (أَنْ)' },
    { particle: 'كَيْ', stem: 'يُسَافِ', lastLetter: 'ر', before: 'يُسَافِرُ', after: 'كَيْ يُسَافِرَ', sentence: 'اسْتَعَدَّ كَيْ يُسَافِرَ صَبَاحًا.', meaning: 'نصب الفعل بالفتحة بعد (كَيْ)' },
    { particle: 'أَنْ', stem: 'تَصِ', lastLetter: 'ل', before: 'تَصِلُ', after: 'أَنْ تَصِلَ', sentence: 'تَتَمَنَّى مِيرْنَا أَنْ تَصِلَ إِلَى القِمَّةِ بِالاجْتِهَادِ.', meaning: 'نصب الفعل بالفتحة بعد (أَنْ)' }
  ];

  const NASB_PARTICLE_SENTENCES = {
    0: {
      'لَنْ': { phrase: 'لَنْ يَكْتُبَ', sentence: 'لَنْ يَكْتُبَ الطَّالِبُ عَلَى الجِدَارِ.' },
      'أَنْ': { phrase: 'أَنْ يَكْتُبَ', sentence: 'يَجِبُ أَنْ يَكْتُبَ التِّلْمِيذُ بِخَطٍّ جَمِيلٍ.' },
      'كَيْ': { phrase: 'كَيْ يَكْتُبَ', sentence: 'أَمْسَكَ القَلَمَ كَيْ يَكْتُبَ دَرْسَهُ.' }
    },
    1: {
      'أَنْ': { phrase: 'أَنْ يَلْعَبَ', sentence: 'يَسُرُّنِي أَنْ يَلْعَبَ أَخِي مَعِي.' },
      'لَنْ': { phrase: 'لَنْ يَلْعَبَ', sentence: 'لَنْ يَلْعَبَ الطِّفْلُ فِي الشَّارِعِ.' },
      'كَيْ': { phrase: 'كَيْ يَلْعَبَ', sentence: 'خَرَجَ إِلَى الفِنَاءِ كَيْ يَلْعَبَ بِالكُرَةِ.' }
    },
    2: {
      'كَيْ': { phrase: 'كَيْ يَنْجَحَ', sentence: 'يَجْتَهِدُ كَيْ يَنْجَحَ بِتَفَوُّقٍ.' },
      'أَنْ': { phrase: 'أَنْ يَنْجَحَ', sentence: 'يَتَمَنَّى الطَّالِبُ أَنْ يَنْجَحَ فِي الاخْتِبَارِ.' },
      'لَنْ': { phrase: 'لَنْ يَنْجَحَ', sentence: 'لَنْ يَنْجَحَ الكَسُولُ دُونَ عَمَلٍ.' }
    },
    3: {
      'كَيْ': { phrase: 'كَيْ يَفُوزَ', sentence: 'تَدَرَّبَ البَطَلُ كَيْ يَفُوزَ بِالمَرْكَزِ الأَوَّلِ.' },
      'أَنْ': { phrase: 'أَنْ يَفُوزَ', sentence: 'يُرِيدُ الفَرِيقُ أَنْ يَفُوزَ بِالكَأْسِ.' },
      'لَنْ': { phrase: 'لَنْ يَفُوزَ', sentence: 'لَنْ يَفُوزَ مَنْ يَتَكَاسَلُ عَنِ التَّدْرِيبِ.' }
    },
    4: {
      'أَنْ': { phrase: 'أَنْ يَتَعَلَّمَ', sentence: 'يَسْعَى التِّلْمِيذُ أَنْ يَتَعَلَّمَ اللُّغَةَ العَرَبِيَّةَ.' },
      'لَنْ': { phrase: 'لَنْ يَتَعَلَّمَ', sentence: 'لَنْ يَتَعَلَّمَ مَنْ يَسْتَحْيِي مِنَ السُّؤَالِ.' },
      'كَيْ': { phrase: 'كَيْ يَتَعَلَّمَ', sentence: 'قَرَأَ الكُتُبَ كَيْ يَتَعَلَّمَ أَشْيَاءَ جَدِيدَةً.' }
    },
    5: {
      'لَنْ': { phrase: 'لَنْ يَكْذِبَ', sentence: 'المُؤْمِنُ الصَّادِقُ لَنْ يَكْذِبَ أَبَدًا.' },
      'أَنْ': { phrase: 'أَنْ يَكْذِبَ', sentence: 'المُسْلِمُ يَحْذَرُ أَنْ يَكْذِبَ فِي كَلَامِهِ.' },
      'كَيْ': { phrase: 'كَيْ لَا يَكْذِبَ', sentence: 'تَعَوَّدَ الصِّدْقَ كَيْ لَا يَكْذِبَ أَبَدًا.' }
    },
    6: {
      'أَنْ': { phrase: 'أَنْ أَحْفَظَ', sentence: 'أُحِبُّ أَنْ أَحْفَظَ القُرْآنَ الكَرِيمَ.' },
      'لَنْ': { phrase: 'لَنْ أَحْفَظَ', sentence: 'لَنْ أَحْفَظَ الدَّرْسَ دُونَ تَرْكِيزٍ وَمُرَاجَعَةٍ.' },
      'كَيْ': { phrase: 'كَيْ أَحْفَظَ', sentence: 'أُرَدِّدُ الآيَاتِ كَيْ أَحْفَظَهَا جَيِّدًا.' }
    },
    7: {
      'كَيْ': { phrase: 'كَيْ يُسَافِرَ', sentence: 'اسْتَعَدَّ كَيْ يُسَافِرَ صَبَاحًا.' },
      'أَنْ': { phrase: 'أَنْ يُسَافِرَ', sentence: 'نَوَى أَبِي أَنْ يُسَافِرَ غَدًا.' },
      'لَنْ': { phrase: 'لَنْ يُسَافِرَ', sentence: 'لَنْ يُسَافِرَ القِطَارُ قَبْلَ مَوْعِدِهِ.' }
    },
    8: {
      'أَنْ': { phrase: 'أَنْ تَصِلَ', sentence: 'تَتَمَنَّى مِيرْنَا أَنْ تَصِلَ إِلَى القِمَّةِ بِالاجْتِهَادِ.' },
      'لَنْ': { phrase: 'لَنْ تَصِلَ', sentence: 'لَنْ تَصِلَ الرِّسَالَةُ دُونَ عُنْوَانٍ.' },
      'كَيْ': { phrase: 'كَيْ تَصِلَ', sentence: 'اسْتَيْقَظَتْ بَاكِرًا كَيْ تَصِلَ فِي المَوْعِدِ.' }
    }
  };

  function getNasbVerbData(verbIndex, particle) {
    const table = NASB_PARTICLE_SENTENCES[verbIndex % NASB_VERB_MUTATIONS.length];
    if (table && table[particle]) return table[particle];
    const item = NASB_VERB_MUTATIONS[verbIndex % NASB_VERB_MUTATIONS.length];
    return {
      phrase: `${particle} ${item.stem}${item.lastLetter}َ`,
      sentence: item.sentence
    };
  }

  // 5. Jussive Particles (أدوات الجزم: لَمْ وَ لا الناهية وتسكين آخر الفعل المضارع)
  const JAZM_PARTICLES = [
    { letter: 'لَمْ', title: 'لَمْ النَّافِيَةُ الجَازِمَة', color: '#0284c7', desc: 'تَنْفِي الفِعْلَ فِي المَاضِي وَتَجْزِمُهُ بِالسُّكُونِ ( ْ ) ❄️' },
    { letter: 'لا', title: 'لا النَّاهِيَةُ الجَازِمَة', color: '#e11d48', desc: 'تَفِيدُ طَلَبَ الامْتِنَاعِ عَنِ الفِعْلِ وَتَجْزِمُهُ بِالسُّكُونِ ( ْ ) 🛑' }
  ];

  const JAZM_VERB_MUTATIONS = [
    { particle: 'لَمْ', stem: 'يَكْذِ', lastLetter: 'ب', before: 'يَكْذِبُ', after: 'لَمْ يَكْذِبْ', sentence: 'المُؤْمِنُ الصَّادِقُ لَمْ يَكْذِبْ أَبَدًا.', meaning: 'نفي الكذب مع جزم الفعل المضارع بالسكون' },
    { particle: 'لا', stem: 'تُهْمِ', lastLetter: 'ل', before: 'تُهْمِلُ', after: 'لا تُهْمِلْ', sentence: 'يَا بَطَلُ، لا تُهْمِلْ وَاجِبَاتِكَ المَدْرَسِيَّةَ!', meaning: 'طلب النهي والامتناع عن الإهمال مع الجزم بالسكون' },
    { particle: 'لَمْ', stem: 'يَلْعَ', lastLetter: 'ب', before: 'يَلْعَبُ', after: 'لَمْ يَلْعَبْ', sentence: 'لَمْ يَلْعَبْ أَحْمَدُ فِي الشَّارِعِ أَثْنَاءَ المَطَرِ.', meaning: 'نفي اللعب مع جزم الفعل بالسكون' },
    { particle: 'لا', stem: 'تَتَأَخَّ', lastLetter: 'ر', before: 'تَتَأَخَّرُ', after: 'لا تَتَأَخَّرْ', sentence: 'لا تَتَأَخَّرْ عَنْ مَوْعِدِ حَافِلَةِ المَدْرَسَةِ.', meaning: 'طلب النهي عن التأخر مع الجزم بالسكون' },
    { particle: 'لَمْ', stem: 'يَقْطِ', lastLetter: 'ف', before: 'يَقْطِفُ', after: 'لَمْ يَقْطِفْ', sentence: 'الوَلَدُ المُهَذَّبُ لَمْ يَقْطِفْ أَزْهَارَ الحَدِيقَةِ.', meaning: 'نفي قطف الأزهار مع جزم الفعل المضارع بالسكون' },
    { particle: 'لا', stem: 'تَسْهَ', lastLetter: 'ر', before: 'تَسْهَرُ', after: 'لا تَسْهَرْ', sentence: 'لا تَسْهَرْ أَمَامَ الشَّاشَاتِ لِتَسْتَيْقِظَ نَشِيطًا.', meaning: 'طلب عدم السهر مع جزم الفعل المضارع بالسكون' },
    { particle: 'لا', stem: 'تُسْرِ', lastLetter: 'ف', before: 'تُسْرِفُ', after: 'لا تُسْرِفْ', sentence: '«وَكُلُوا وَاشْرَبُوا وَلا تُسْرِفُوا» — لا تُسْرِفْ فِي المَاءِ.', meaning: 'طلب عدم الإسراف مع الجزم بالسكون' },
    { particle: 'لَمْ', stem: 'يَغْضَ', lastLetter: 'ب', before: 'يَغْضَبُ', after: 'لَمْ يَغْضَبْ', sentence: 'الإِنْسَانُ الصَّبُورُ لَمْ يَغْضَبْ مِنْ زَمِيلِهِ.', meaning: 'نفي الغضب مع جزم الفعل بالسكون' },
    { particle: 'لا', stem: 'تَتْرُ', lastLetter: 'ك', before: 'تَتْرُكُ', after: 'لا تَتْرُكْ', sentence: 'لا تَتْرُكْ كِتَابَكَ مَفْتُوحًا عَلَى الطَّاوِلَةِ.', meaning: 'طلب الامتناع عن الترك مع جزم الفعل بالسكون' },
    { particle: 'لَمْ', stem: 'يَفْشَ', lastLetter: 'ل', before: 'يَفْشَلُ', after: 'لَمْ يَفْشَلْ', sentence: 'مَنِ اجْتَهَدَ وَثَابَرَ لَمْ يَفْشَلْ فِي تَحْقِيقِ هَدَفِهِ.', meaning: 'نفي الفشل مع الجزم بالسكون' },
    { particle: 'لا', stem: 'تَكْسِ', lastLetter: 'ر', before: 'تَكْسِرُ', after: 'لا تَكْسِرْ', sentence: 'احْذَرْ يَا صَدِيقِي وَلا تَكْسِرْ أَغْصَانَ الشَّجَرَةِ.', meaning: 'نهي وجزم بالسكون' },
    { particle: 'لَمْ', stem: 'تَصْرُ', lastLetter: 'خ', before: 'تَصْرُخُ', after: 'لَمْ تَصْرُخْ', sentence: 'الفَتَاةُ الرَّائِعَةُ لَمْ تَصْرُخْ فِي المَكْتَبَةِ الهَادِئَةِ.', meaning: 'نفي الصراخ مع الجزم بالسكون' }
  ];

  const JAZM_PARTICLE_SENTENCES = {
    0: {
      'لَمْ': { stem: 'يَكْذِ', phrase: 'لَمْ يَكْذِبْ', sentence: 'المُؤْمِنُ الصَّادِقُ لَمْ يَكْذِبْ أَبَدًا.' },
      'لا': { stem: 'تَكْذِ', phrase: 'لا تَكْذِبْ', sentence: 'يَا صَدِيقِي الصَّادِقَ، لا تَكْذِبْ فِي حَدِيثِكَ!' }
    },
    1: {
      'لا': { stem: 'تُهْمِ', phrase: 'لا تُهْمِلْ', sentence: 'يَا بَطَلُ، لا تُهْمِلْ وَاجِبَاتِكَ المَدْرَسِيَّةَ!' },
      'لَمْ': { stem: 'يُهْمِ', phrase: 'لَمْ يُهْمِلْ', sentence: 'التِّلْمِيذُ النَّشِيطُ لَمْ يُهْمِلْ مُرَاجَعَةَ دُرُوسِهِ.' }
    },
    2: {
      'لَمْ': { stem: 'يَلْعَ', phrase: 'لَمْ يَلْعَبْ', sentence: 'لَمْ يَلْعَبْ أَحْمَدُ فِي الشَّارِعِ أَثْنَاءَ المَطَرِ.' },
      'لا': { stem: 'تَلْعَ', phrase: 'لا تَلْعَبْ', sentence: 'لا تَلْعَبْ بِأَدَوَاتٍ خَطِيرَةٍ أَبَدًا.' }
    },
    3: {
      'لا': { stem: 'تَتَأَخَّ', phrase: 'لا تَتَأَخَّرْ', sentence: 'لا تَتَأَخَّرْ عَنْ مَوْعِدِ حَافِلَةِ المَدْرَسَةِ.' },
      'لَمْ': { stem: 'يَتَأَخَّ', phrase: 'لَمْ يَتَأَخَّرْ', sentence: 'القِطَارُ السَّرِيعُ لَمْ يَتَأَخَّرْ عَنْ مَوْعِدِهِ المَضْبُوطِ.' }
    },
    4: {
      'لَمْ': { stem: 'يَقْطِ', phrase: 'لَمْ يَقْطِفْ', sentence: 'الوَلَدُ المُهَذَّبُ لَمْ يَقْطِفْ أَزْهَارَ الحَدِيقَةِ.' },
      'لا': { stem: 'تَقْطِ', phrase: 'لا تَقْطِفْ', sentence: 'يَا طِفْلِي الجَمِيلَ، لا تَقْطِفْ أَوْرَاقَ الشَّجَرِ!' }
    },
    5: {
      'لا': { stem: 'تَسْهَ', phrase: 'لا تَسْهَرْ', sentence: 'لا تَسْهَرْ أَمَامَ الشَّاشَاتِ لِتَسْتَيْقِظَ نَشِيطًا.' },
      'لَمْ': { stem: 'يَسْهَ', phrase: 'لَمْ يَسْهَرْ', sentence: 'المُتَفَوِّقُ لَمْ يَسْهَرْ لَيْلَةَ الامْتِحَانِ.' }
    },
    6: {
      'لا': { stem: 'تُسْرِ', phrase: 'لا تُسْرِفْ', sentence: '«وَكُلُوا وَاشْرَبُوا وَلا تُسْرِفُوا» — لا تُسْرِفْ فِي المَاءِ.' },
      'لَمْ': { stem: 'يُسْرِ', phrase: 'لَمْ يُسْرِفْ', sentence: 'الرَّجُلُ الحَكِيمُ لَمْ يُسْرِفْ فِي الإِنْفَاقِ.' }
    },
    7: {
      'لَمْ': { stem: 'يَغْضَ', phrase: 'لَمْ يَغْضَبْ', sentence: 'الإِنْسَانُ الصَّبُورُ لَمْ يَغْضَبْ مِنْ زَمِيلِهِ.' },
      'لا': { stem: 'تَغْضَ', phrase: 'لا تَغْضَبْ', sentence: 'قَالَ النَّبِيُّ ﷺ لِلرَّجُلِ: «لا تَغْضَبْ».' }
    },
    8: {
      'لا': { stem: 'تَتْرُ', phrase: 'لا تَتْرُكْ', sentence: 'لا تَتْرُكْ كِتَابَكَ مَفْتُوحًا عَلَى الطَّاوِلَةِ.' },
      'لَمْ': { stem: 'يَتْرُ', phrase: 'لَمْ يَتْرُكْ', sentence: 'المُجْتَهِدُ لَمْ يَتْرُكْ سُؤَالًا دُونَ إِجَابَةٍ.' }
    },
    9: {
      'لَمْ': { stem: 'يَفْشَ', phrase: 'لَمْ يَفْشَلْ', sentence: 'مَنِ اجْتَهَدَ وَثَابَرَ لَمْ يَفْشَلْ فِي تَحْقِيقِ هَدَفِهِ.' },
      'لا': { stem: 'تَفْشَ', phrase: 'لا تَفْشَلْ', sentence: 'تَحَلَّ بِالصَّبْرِ وَالشَّجَاعَةِ وَلا تَفْشَلْ فِي المُحَاوَلَةِ!' }
    },
    10: {
      'لا': { stem: 'تَكْسِ', phrase: 'لا تَكْسِرْ', sentence: 'احْذَرْ يَا صَدِيقِي وَلا تَكْسِرْ أَغْصَانَ الشَّجَرَةِ.' },
      'لَمْ': { stem: 'يَكْسِ', phrase: 'لَمْ يَكْسِرْ', sentence: 'الوَلَدُ الحَرِيصُ لَمْ يَكْسِرْ زُجَاجَ النَّافِذَةِ.' }
    },
    11: {
      'لَمْ': { stem: 'تَصْرُ', phrase: 'لَمْ تَصْرُخْ', sentence: 'الفَتَاةُ الرَّائِعَةُ لَمْ تَصْرُخْ فِي المَكْتَبَةِ الهَادِئَةِ.' },
      'لا': { stem: 'تَصْرُ', phrase: 'لا تَصْرُخْ', sentence: 'لا تَصْرُخْ فِي وَجْهِ زُمَلَائِكَ وَتَكَلَّمْ بِأَدَبٍ.' }
    }
  };

  function getJazmVerbData(verbIndex, particle) {
    const table = JAZM_PARTICLE_SENTENCES[verbIndex % JAZM_VERB_MUTATIONS.length];
    const item = JAZM_VERB_MUTATIONS[verbIndex % JAZM_VERB_MUTATIONS.length];
    if (table && table[particle]) {
      return {
        stem: table[particle].stem || item.stem,
        lastLetter: item.lastLetter,
        phrase: table[particle].phrase,
        sentence: table[particle].sentence
      };
    }
    return {
      stem: item.stem,
      lastLetter: item.lastLetter,
      phrase: `${particle} ${item.stem}${item.lastLetter}ْ`,
      sentence: item.sentence
    };
  }

  function toArabicDigits(num) {
    return String(num).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  }

  // Seeded deterministic shuffle that cycles the correct answer slot (0, 1, 2, 3...)
  // so the correct option is NEVER stuck at the first button, yet remains stable during re-renders of the same question!
  function getShuffledChoices(correctItem, distractors, itemIndex) {
    const options = [correctItem, ...distractors];
    let seed = (itemIndex + 1) * 314159 + 271828;
    for (let i = options.length - 1; i > 0; i--) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const j = seed % (i + 1);
      [options[i], options[j]] = [options[j], options[i]];
    }
    // Mathematically distribute the correct answer's slot: 1, 2, 3, 0, 1, 2, 3...
    const targetSlot = (itemIndex + 1) % options.length;
    const currentSlot = options.indexOf(correctItem);
    if (currentSlot !== targetSlot) {
      [options[currentSlot], options[targetSlot]] = [options[targetSlot], options[currentSlot]];
    }
    return options;
  }


  // ── 2. STATE ──────────────────────────────────────────────────
  const state = {
    activeTab: 'hamza',     // 'hamza' | 'synonyms' | 'antonyms' | 'nasb' | 'jazm'
    isSlowMotion: true,     // true: 0.25x/slow, false: 1x/normal
    stars: 0,
    score: 0,

    // Hamza Sub-state
    hamza: {
      index: 0,
      launched: false,
      answered: false
    },

    // Synonyms Sub-state
    synonyms: {
      index: 0,
      fused: false,
      answered: false
    },

    // Antonyms Sub-state
    antonyms: {
      index: 0,
      flipped: false,
      answered: false
    },

    // Nasb Transformer Sub-state
    nasb: {
      index: 0,
      selectedParticle: 'لَنْ',
      transformed: false,
      answered: false
    },

    // Jazm Transformer Sub-state
    jazm: {
      index: 0,
      selectedParticle: 'لَمْ',
      transformed: false,
      answered: false
    },

    // Completed Stations Tracking
    completedStations: {
      hamza: false,
      synonyms: false,
      antonyms: false,
      nasb: false,
      jazm: false
    }
  };

  // ── 3. AUDIO & TTS ENGINE ─────────────────────────────────────
  let audioCtx = null;
  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) audioCtx = new AudioContextClass();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, type = 'sine', duration = 0.2, volume = 0.2) {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // Audio fallback silent
    }
  }

  function playSoundEffect(name) {
    if (name === 'chime') {
      playTone(523.25, 'sine', 0.2, 0.25);
      setTimeout(() => playTone(659.25, 'sine', 0.3, 0.25), 90);
      setTimeout(() => playTone(783.99, 'sine', 0.4, 0.3), 180);
    } else if (name === 'laser') {
      try {
        const ctx = getAudioContext();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } catch (e) {}
    } else if (name === 'strike') {
      playTone(220, 'triangle', 0.15, 0.35);
      setTimeout(() => playTone(110, 'sine', 0.25, 0.4), 40);
    } else if (name === 'whoosh') {
      playTone(330, 'sine', 0.4, 0.18);
    } else if (name === 'buzz') {
      playTone(180, 'sawtooth', 0.25, 0.25);
    } else if (name === 'freeze') {
      try {
        playTone(659.25, 'sine', 0.25, 0.2);
        setTimeout(() => playTone(987.77, 'sine', 0.3, 0.25), 80);
        setTimeout(() => playTone(1318.51, 'triangle', 0.35, 0.35), 160);
      } catch (e) {}
    } else if (name === 'fanfare') {
      [440, 554, 659, 880].forEach((f, idx) => {
        setTimeout(() => playTone(f, 'triangle', 0.35, 0.3), idx * 110);
      });
    }
  }

  function speakArabic(text) {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ar-SA';
      utterance.rate = state.isSlowMotion ? 0.72 : 0.95;
      utterance.pitch = 1.05;

      const voices = window.speechSynthesis.getVoices();
      const arVoice = voices.find(v => v.lang.startsWith('ar') || v.lang.includes('Arabic'));
      if (arVoice) utterance.voice = arVoice;

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis unavailable:', e);
    }
  }

  // ── 4. INITIALIZATION & STORAGE ───────────────────────────────
  function init(initialTab = 'hamza', initialIndex = null) {
    state.stars = parseInt(localStorage.getItem('mirna_alab_stars') || '0', 10);
    state.score = parseInt(localStorage.getItem('mirna_alab_score') || '0', 10);
    try {
      const stored = localStorage.getItem('mirna_alab_completed_stations');
      if (stored) {
        state.completedStations = Object.assign(state.completedStations, JSON.parse(stored));
      }
    } catch (e) {}
    if (['hamza', 'synonyms', 'antonyms', 'nasb', 'jazm'].includes(initialTab)) {
      state.activeTab = initialTab;
    }
    if (typeof initialIndex === 'number' && !isNaN(initialIndex)) {
      if (state[state.activeTab]) {
        state[state.activeTab].index = initialIndex;
      }
    }
    render();
  }

  function addReward(starsCount, scoreCount) {
    state.stars += starsCount;
    state.score += scoreCount;
    try {
      localStorage.setItem('mirna_alab_stars', String(state.stars));
      localStorage.setItem('mirna_alab_score', String(state.score));
    } catch (e) {}

    // Global App reward sync
    const appObj = (typeof window !== 'undefined' && window.app) || (typeof app !== 'undefined' ? app : null);
    if (appObj && typeof appObj.addReward === 'function') {
      appObj.addReward(starsCount, scoreCount);
    }
    playSoundEffect('chime');
  }

  function triggerCelebration(message) {
    if (typeof confetti === 'function') {
      confetti({
        particleCount: 55,
        spread: 75,
        origin: { y: 0.65 },
        colors: ['#f59e0b', '#ec4899', '#8b5cf6', '#10b981', '#06b6d4', '#f43f5e']
      });
    }
    const badge = document.createElement('div');
    badge.className = 'alab-float-reward';
    badge.innerHTML = message || '✨ رَائِعَةٌ يَا مِيرْنَا! +2 ⭐';
    document.body.appendChild(badge);
    setTimeout(() => badge.remove(), 1400);
  }

  function setSlowMotion(isSlow) {
    state.isSlowMotion = Boolean(isSlow);
    render();
  }

  function switchTab(tabKey) {
    if (!['hamza', 'synonyms', 'antonyms', 'nasb', 'jazm'].includes(tabKey)) return;
    state.activeTab = tabKey;
    playSoundEffect('whoosh');
    render();
  }

  // ── 5. RENDER CHIEF ───────────────────────────────────────────
  function getContainer() {
    return document.getElementById('arabic-lab-container');
  }

  function render() {
    const container = getContainer();
    if (!container) return;

    container.innerHTML = `
      <div class="alab-screen">
        <!-- Top Toolbar -->
        <div class="alab-topbar">
          <button class="alab-back-btn" onclick="ArabicLab.exit()" aria-label="العودة">
            <span>←</span>
            <span>العودة للأقسام</span>
          </button>

          <div class="alab-stats-pill">
            <span>⭐</span>
            <span>النجوم: <strong>${state.stars}</strong></span>
            <span>•</span>
            <span>النقاط: <strong>${state.score}</strong></span>
          </div>
        </div>

        <!-- Hero Banner -->
        <header class="alab-hero">
          <div class="alab-hero__kicker">🔬 تَعَلُّمٌ حَرَكِيٌّ سَرِيعٌ بِالتَّصْوِيرِ البَطِيء 🐢✨</div>
          <h1>مُخْتَبَرُ <span>أَسْرَارِ اللُّغَةِ العَرَبِيَّة</span></h1>
          <p>
            تعلَّمي القواعد بذكاء وبدون كلام كثير! شاهدي تحوّلات الحروف والحركات بالتصوير البطيء، وتفاعلي فورياً مع الألعاب والتحديات الشيّقة!
          </p>
        </header>

        <!-- 5 Stations Navigation Tabs -->
        <nav class="alab-stations-nav" aria-label="أقسام المختبر">
          <button class="alab-station-tab tab-hamza ${state.activeTab === 'hamza' ? 'is-active' : ''} ${state.completedStations.hamza ? 'is-completed' : ''}" onclick="ArabicLab.switchTab('hamza')">
            <span class="alab-tab-icon">${state.completedStations.hamza ? '👑' : '⚡'}</span>
            <span class="alab-tab-title">هَمْزَةُ الوَصْلِ وَالقَطْع ${state.completedStations.hamza ? '✓' : ''}</span>
            <span class="alab-tab-subtitle">${state.completedStations.hamza ? `<span class="alab-tab-completed-badge">مُتْقَنَةٌ (${toArabicDigits(HAMZA_WORDS.length)}/${toArabicDigits(HAMZA_WORDS.length)}) 🌟</span>` : 'اختبار الواو السحري'}</span>
          </button>

          <button class="alab-station-tab tab-synonyms ${state.activeTab === 'synonyms' ? 'is-active' : ''} ${state.completedStations.synonyms ? 'is-completed' : ''}" onclick="ArabicLab.switchTab('synonyms')">
            <span class="alab-tab-icon">${state.completedStations.synonyms ? '💎' : '🌟'}</span>
            <span class="alab-tab-title">المُرَادَفَاتُ وَالتَّوَائِم ${state.completedStations.synonyms ? '✓' : ''}</span>
            <span class="alab-tab-subtitle">${state.completedStations.synonyms ? `<span class="alab-tab-completed-badge">مُتْقَنَةٌ (${toArabicDigits(SYNONYMS_DATA.length)}/${toArabicDigits(SYNONYMS_DATA.length)}) 🌟</span>` : 'اندماج الكلمات'}</span>
          </button>

          <button class="alab-station-tab tab-antonyms ${state.activeTab === 'antonyms' ? 'is-active' : ''} ${state.completedStations.antonyms ? 'is-completed' : ''}" onclick="ArabicLab.switchTab('antonyms')">
            <span class="alab-tab-icon">${state.completedStations.antonyms ? '🪞' : '❄️'}</span>
            <span class="alab-tab-title">العُكُوسُ وَالأَضْدَاد ${state.completedStations.antonyms ? '✓' : ''}</span>
            <span class="alab-tab-subtitle">${state.completedStations.antonyms ? `<span class="alab-tab-completed-badge">مُتْقَنَةٌ (${toArabicDigits(ANTONYMS_DATA.length)}/${toArabicDigits(ANTONYMS_DATA.length)}) 🌟</span>` : 'انعكاس المرآة ثلاثي الأبعاد'}</span>
          </button>

          <button class="alab-station-tab tab-nasb ${state.activeTab === 'nasb' ? 'is-active' : ''} ${state.completedStations.nasb ? 'is-completed' : ''}" onclick="ArabicLab.switchTab('nasb')">
            <span class="alab-tab-icon">${state.completedStations.nasb ? '⚡' : '🧪'}</span>
            <span class="alab-tab-title">مُفَاعِلُ أَدَوَاتِ النَّصْب ${state.completedStations.nasb ? '✓' : ''}</span>
            <span class="alab-tab-subtitle">${state.completedStations.nasb ? `<span class="alab-tab-completed-badge">مُتْقَنَةٌ (${toArabicDigits(NASB_VERB_MUTATIONS.length)}/${toArabicDigits(NASB_VERB_MUTATIONS.length)}) 🌟</span>` : 'تحويل الضمة إلى فتحة'}</span>
          </button>

          <button class="alab-station-tab tab-jazm ${state.activeTab === 'jazm' ? 'is-active' : ''} ${state.completedStations.jazm ? 'is-completed' : ''}" onclick="ArabicLab.switchTab('jazm')">
            <span class="alab-tab-icon">${state.completedStations.jazm ? '👑' : '❄️'}</span>
            <span class="alab-tab-title">أَدَوَاتُ الجَزْم (لَمْ / لا) ${state.completedStations.jazm ? '✓' : ''}</span>
            <span class="alab-tab-subtitle">${state.completedStations.jazm ? `<span class="alab-tab-completed-badge">مُتْقَنَةٌ (${toArabicDigits(JAZM_VERB_MUTATIONS.length)}/${toArabicDigits(JAZM_VERB_MUTATIONS.length)}) 🌟</span>` : 'تجميد الحركة بالسكون'}</span>
          </button>
        </nav>

        <!-- Speed / Slow-Motion Toggle Bar -->
        <div class="alab-speed-bar">
          <div class="alab-speed-bar__label">
            <span>⏱️</span>
            <span>سرعة العرض والحركة:</span>
          </div>
          <div class="alab-speed-controls">
            <button class="alab-speed-btn ${state.isSlowMotion ? 'is-active' : ''}" onclick="ArabicLab.setSlowMotion(true)">
              <span>🐢</span>
              <span>تصوير بطيء (Slow-Mo)</span>
            </button>
            <button class="alab-speed-btn ${!state.isSlowMotion ? 'is-active' : ''}" onclick="ArabicLab.setSlowMotion(false)">
              <span>⚡</span>
              <span>سرعة عادية (1x)</span>
            </button>
          </div>
        </div>

        <!-- Active Station Content -->
        <main class="alab-station-card">
          ${renderActiveStation()}
        </main>
      </div>
    `;
  }

  function renderActiveStation() {
    switch (state.activeTab) {
      case 'hamza':
        return renderHamzaStation();
      case 'synonyms':
        return renderSynonymsStation();
      case 'antonyms':
        return renderAntonymsStation();
      case 'nasb':
        return renderNasbStation();
      case 'jazm':
        return renderJazmStation();
      default:
        return renderHamzaStation();
    }
  }

  // ── Station Completion Celebrations ───────────────────────────
  let confettiRafId = null;
  const pendingTimers = new Set();
  function scheduleTimer(fn, ms) {
    const id = setTimeout(() => {
      pendingTimers.delete(id);
      fn();
    }, ms);
    pendingTimers.add(id);
    return id;
  }

  function triggerStationCompletionConfetti() {
    if (typeof confetti !== 'function') return;
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (confettiRafId) { cancelAnimationFrame(confettiRafId); confettiRafId = null; }
    const duration = 2.2 * 1000;
    const end = Date.now() + duration;
    (function frame() {
      confetti({
        particleCount: 6,
        angle: 60,
        spread: 65,
        origin: { x: 0, y: 0.7 },
        colors: ['#f59e0b', '#ec4899', '#8b5cf6', '#10b981', '#06b6d4']
      });
      confetti({
        particleCount: 6,
        angle: 120,
        spread: 65,
        origin: { x: 1, y: 0.7 },
        colors: ['#f59e0b', '#ec4899', '#8b5cf6', '#10b981', '#06b6d4']
      });
      if (Date.now() < end) {
        confettiRafId = requestAnimationFrame(frame);
      } else {
        confettiRafId = null;
      }
    })();
  }

  function renderStationCompletion(stationKey) {
    const isNewCompletion = !state.completedStations[stationKey];
    if (isNewCompletion) {
      state.completedStations[stationKey] = true;
      try {
        localStorage.setItem('mirna_alab_completed_stations', JSON.stringify(state.completedStations));
      } catch (e) {}
      addReward(5, 25);
      playSoundEffect('fanfare');
      triggerStationCompletionConfetti();
    }

    const configs = {
      hamza: {
        total: HAMZA_WORDS.length,
        badge: '⚡ وِسَامُ الإِتْقَانِ لِهَمْزَةِ الوَصْلِ وَالقَطْع',
        title: 'مَا شَاءَ اللَّهُ يَا مِيرْنَا البَطَلَة! 👑🌟',
        subtitle: `أَتْمَمْتِ اخْتِبَارَ الوَاوِ السِّحْرِيِّ كَامِلاً (${HAMZA_WORDS.length} كَلِمَة) بِإِتْقَانٍ تَامّ!`,
        summary: 'أصبحتِ تميّزين بذكاء وفطنة بين همزة الوصل التي تسقط وتَعْبُر كالجسر في درج الكلام، وهمزة القطع الثابتة القوية التي تثبت وتُنطق دائماً! 🚀✨',
        avatar: 'images/arabiclab/hamza_rocket.jpg',
        speech: 'ما شاء الله تبارك الرحمن يا ميرنا! أتممتِ ثلاثين كلمة كاملة في اختبار همزة الوصل والقطع بنجاح وتفوق!',
        nextTab: 'synonyms',
        nextLabel: 'المَحَطَّةُ ٢: عَالَمُ المُرَادِفَات 💎'
      },
      synonyms: {
        total: SYNONYMS_DATA.length,
        badge: '💎 وِسَامُ أَمِيرَةِ المُرَادِفَاتِ وَالتَّوَائِم',
        title: 'أَلْفُ مَبْرُوك يَا بَطَلَةَ العَرَبِيَّةِ مِيرْنَا! 🌟💎',
        subtitle: `أَتْقَنْتِ جَمِيعَ مَرَادِفَاتِ وَتَوَائِمِ الكَلِمَاتِ (${SYNONYMS_DATA.length} كَلِمَة) بِامْتِيَاز!`,
        summary: 'اندماجٌ كريستالي رائع! لقد أثريتِ حصيلتك اللغوية بأجمل الكلمات المتطابقة في المعنى التي تجعل تعبيرك وقراءتك مدهشة ومميزة!',
        avatar: 'images/arabiclab/synonym_twins.jpg',
        speech: 'مبارك يا أميرة المرادفات ميرنا! أتقنتِ جميع توائم الكلمات بامتياز باهر!',
        nextTab: 'antonyms',
        nextLabel: 'المَحَطَّةُ ٣: مِرْآةُ الأَضْدَاد 🪞'
      },
      antonyms: {
        total: ANTONYMS_DATA.length,
        badge: '🪞 وِسَامُ مَلِكَةِ الأَضْدَادِ وَالعُكُوس',
        title: 'إِبْدَاعٌ لَا نَظِيرَ لَهُ يَا مِيرْنَا! ❄️☀️',
        subtitle: `عَكَسْتِ جَمِيعَ كَلِمَاتِ مِرْآةِ الأَضْدَادِ (${ANTONYMS_DATA.length} كَلِمَة) بِنَجَاح!`,
        summary: 'المرآة السحرية ثلاثية الأبعاد تبتسم لإنجازك! استطعتِ تمييز الضد المعاكس لكل كلمة بكل سرعة وبراعة!',
        avatar: 'images/arabiclab/antonym_mirror.jpg',
        speech: 'إبداع رائع يا ميرنا! عكستِ جميع الأضداد في المرآة السحرية بنجاح!',
        nextTab: 'nasb',
        nextLabel: 'المَحَطَّةُ ٤: مُفَاعِلُ أَدَوَاتِ النَّصْب ⚡'
      },
      nasb: {
        total: NASB_VERB_MUTATIONS.length,
        badge: '⚡ وِسَامُ عَبْقَرِيَّةِ قَوَاعِدِ النَّصْب',
        title: 'تَهَانِينَا يَا نَجْمَةَ النَّحْوِ مِيرْنَا! 👑⚡',
        subtitle: `أَتْقَنْتِ جَمِيعَ تَحْوِيلَاتِ أَدَوَاتِ النَّصْبِ (${NASB_VERB_MUTATIONS.length} أَفْعَال) وَنَصْبِهَا بِالفَتْحَة!`,
        summary: 'صواريخ النصب (أَنْ، لَنْ، كَيْ) حققت هدفها! أصبحتِ تعرفين كيف تطير الضمة وتستقر الفتحة على آخر الفعل المضارع كالقذيفة السريعة!',
        avatar: 'images/arabiclab/nasb_cannon.jpg',
        speech: 'تهانينا الحارة يا عبقرية النحو ميرنا! أتقنتِ مفاعل أدوات النصب بالكامل!',
        nextTab: 'jazm',
        nextLabel: 'المَحَطَّةُ ٥: أَدَوَاتُ الجَزْم (لَمْ وَ لا) ❄️'
      },
      jazm: {
        total: JAZM_VERB_MUTATIONS.length,
        badge: '❄️ وِسَامُ مَلِكَةِ الصَّقِيعِ وَأَدَوَاتِ الجَزْم',
        title: 'أَلْفُ مَبْرُوك يَا بَطَلَةَ النَّحْوِ مِيرْنَا! 👑❄️',
        subtitle: `أَتْقَنْتِ جَمِيعَ تَحْوِيلَاتِ أَدَوَاتِ الجَزْمِ (لَمْ وَ لا النَّاهِيَة) بِالسُّكُونِ (${JAZM_VERB_MUTATIONS.length} أَفْعَال) بِامْتِيَاز!`,
        summary: 'شعاع التجميد السحري حقق هدفه! أصبحتِ تعرفين أن أداتي الجزم (لَمْ، لا) تجزمان الفعل المضارع وتثبتان السكون ( ْ ) الهادئ في آخره بدلاً من الضمة! ❄️🧊',
        avatar: 'images/arabiclab/jazm_freeze.jpg',
        speech: 'ألف مبارك يا بطلة النحو ميرنا! أتقنتِ أدوات الجزم لم ولا الناهية وجزمتِ الأفعال بالسكون ببراعة فائقة!',
        nextTab: 'hamza',
        nextLabel: '🔄 جَوْلَةٌ جَدِيدَةٌ فِي المَعْمَل ⚡'
      }
    };

    const cfg = configs[stationKey] || configs.hamza;

    if (isNewCompletion) {
      scheduleTimer(() => speakArabic(cfg.speech), 400);
    }

    const allDone = Boolean(
      state.completedStations.hamza &&
      state.completedStations.synonyms &&
      state.completedStations.antonyms &&
      state.completedStations.nasb &&
      state.completedStations.jazm
    );

    return `
      <div class="alab-completion-card">
        <div class="alab-completion-badge">
          <span>🏅</span>
          <span>${cfg.badge}</span>
        </div>

        <div class="alab-completion-crown">👑🏆🎉</div>

        <h2 class="alab-completion-title">${cfg.title}</h2>
        <p class="alab-completion-subtitle">${cfg.subtitle}</p>

        ${allDone ? `
          <div style="background: linear-gradient(135deg, #fef3c7, #fde68a); border: 2px solid #f59e0b; border-radius: 20px; padding: 14px 22px; margin: 16px auto; max-width: 680px; color: #92400e; font-weight: 900; font-size: 1.15rem; box-shadow: 0 8px 24px rgba(245, 158, 11, 0.25);">
            🌟🌟 إِكْمَالٌ شَامِلٌ لِمُخْتَبَرِ اللُّغَةِ العَرَبِيَّةِ بِمَحَطَّاتِهِ الأَرْبَع! أَنْتِ الآنَ سَفِيرَةُ اللُّغَةِ العَرَبِيَّةِ الصَّغِيرَة 🌟🌟
          </div>
        ` : ''}

        <!-- 3D Hero avatar celebration banner -->
        <div class="alab-3d-hero-banner" style="background:#ffffff; max-width:680px; margin:16px auto; border:2px solid #e2e8f0; border-radius:24px; box-shadow:0 8px 24px rgba(0,0,0,0.04);">
          <div class="alab-3d-avatar-wrap">
            <img src="${cfg.avatar}" alt="البطل ثلاثي الأبعاد" class="alab-3d-avatar" />
            <span class="alab-3d-badge-pulse">🎉 تم بنجاح</span>
          </div>
          <div class="alab-3d-dialog-bubble">
            <div class="alab-3d-dialog-speaker">شَهَادَةُ الإِتْقَانِ وَالتَّفَوُّق 📜</div>
            <p class="alab-3d-dialog-text">
              «أحسنتِ صنعاً يا ميرنا! نفخر بذكائكِ وسرعة تعلّمكِ وتفاعلكِ الرائع مع الحركات والتصوير البطيء!»
            </p>
          </div>
        </div>

        <div class="alab-completion-metrics">
          <div class="alab-completion-metric">
            <span class="metric-val" style="color:#10b981;">${cfg.total} / ${cfg.total}</span>
            <span class="metric-lbl">الكلمات المُتقنة ✨</span>
          </div>
          <div class="alab-completion-metric">
            <span class="metric-val" style="color:#f59e0b;">⭐ ${state.stars}</span>
            <span class="metric-lbl">نجوم المختبر</span>
          </div>
          <div class="alab-completion-metric">
            <span class="metric-val" style="color:#8b5cf6;">💎 ${state.score}</span>
            <span class="metric-lbl">مجموع النقاط</span>
          </div>
        </div>

        <div class="alab-completion-summary-box">
          ${cfg.summary}
        </div>

        <div class="alab-completion-actions">
          <button class="alab-btn-action alab-btn-complete-next" onclick="ArabicLab.switchTab('${cfg.nextTab}')">
            <span>${cfg.nextLabel}</span>
            <span>←</span>
          </button>

          <button class="alab-btn-action alab-btn-complete-restart" onclick="ArabicLab.restartStation('${stationKey}')">
            <span>🔄</span>
            <span>إِعَادَةُ المَحَطَّةِ مِنَ البِدَايَة</span>
          </button>

          <button class="alab-btn-action alab-btn-complete-home" onclick="ArabicLab.exit()">
            <span>🔙</span>
            <span>العَوْدَةُ لِلْأَقْسَامِ الرَّئِيسِيَّة</span>
          </button>
        </div>
      </div>
    `;
  }

  // ══════════════════════════════════════════════════════════════
  // 1. HAMZA STATION (همزة الوصل والقطع مع اختبار الواو)
  // ══════════════════════════════════════════════════════════════
  function renderHamzaStation() {
    if (state.hamza.index >= HAMZA_WORDS.length) {
      return renderStationCompletion('hamza');
    }
    const item = HAMZA_WORDS[state.hamza.index % HAMZA_WORDS.length];
    const isSlow = state.isSlowMotion;
    const launched = state.hamza.launched;
    const isLast = (state.hamza.index === HAMZA_WORDS.length - 1);

    return `
      <div class="alab-station-card__header">
        <div class="alab-station-card__title-group">
          <span class="alab-station-badge badge-hamza">⚡ المحطة الأولى</span>
          <h2 class="alab-station-card__title">اختبار الواو السحري للهمزة</h2>
        </div>
        <div style="font-size: 0.85rem; font-weight: 800; color: #64748b;">
          الكلمة ${(state.hamza.index % HAMZA_WORDS.length) + 1} مِنْ ${HAMZA_WORDS.length}
        </div>
      </div>

      <!-- 3D Hero Character Banner -->
      <div class="alab-3d-hero-banner banner-hamza">
        <div class="alab-3d-avatar-wrap">
          <img src="images/arabiclab/hamza_rocket.jpg" alt="صاروخ الواو ثلاثي الأبعاد" class="alab-3d-avatar" />
          <span class="alab-3d-badge-pulse">🚀 3D</span>
        </div>
        <div class="alab-3d-dialog-bubble">
          <div class="alab-3d-dialog-speaker">مغامرة الصاروخ (وَ) الفضائي 🌟</div>
          <p class="alab-3d-dialog-text">
            «أهلاً يا ميرنا! أنا الصاروخ (وَ) الفضائي! أطلقي الصاروخ نحو الكلمة بالتصوير البطيء لنكتشف: هل تسقط الهمزة ونعبر فوقها كالجسر (وَصْل)، أم تصدمنا بقوة وننطقها (قَطْع)!»
          </p>
        </div>
      </div>

      <!-- Slow-Motion Test Stage -->
      <div class="alab-hamza-stage">
        <div class="alab-bridge-arch ${launched && item.type === 'wasl' ? 'show' : ''}"></div>

        <div class="alab-hamza-track">
          <!-- The Waw Rocket -->
          <div class="alab-waw-rocket ${isSlow ? 'is-slow' : ''} ${launched ? 'launching' : ''}" id="alab-waw-rocket" title="واو الاختبار السحرية">
            وَ
          </div>

          <!-- The Tested Word -->
          <div class="alab-hamza-word-box ${isSlow ? 'is-slow' : ''}">
            <span class="alab-hamza-letter ${isSlow ? 'is-slow' : ''} ${launched ? (item.type === 'wasl' ? 'wasl-fade' : 'qat-strike') : ''}">
              ${item.word.charAt(0)}
            </span>
            <span>${item.word.slice(1)}</span>
          </div>
        </div>

        <!-- Result / Slow-Mo Explanation -->
        <div class="alab-hamza-verdict">
          ${launched ? `
            <div class="${item.type === 'wasl' ? 'verdict-wasl' : 'verdict-qat'}">
              ${item.type === 'wasl' 
                ? `<span>🟢 همزة وصل: سقطت في درج الكلام! ننطق: <strong>«${item.soundWaw}»</strong></span>`
                : `<span>🔴 همزة قطع: قُطعت ونُطقت بقوة وثبات! ننطق: <strong>«${item.soundWaw}»</strong></span>`
              }
            </div>
          ` : `
            <span style="color: #64748b; font-size: 0.95rem;">
              اضغطي على زر <strong>«اختبار الواو السحري 🪄»</strong> لرؤية ما يحدث للهمزة بالتصوير البطيء!
            </span>
          `}
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="alab-hamza-actions">
        <button class="alab-btn-action alab-btn-waw" onclick="ArabicLab.launchWawTest()">
          <span>🪄</span>
          <span>اختبار الواو السحري (${isSlow ? 'تصوير بطيء 🐢' : 'عادي ⚡'})</span>
        </button>

        <button class="alab-btn-action" style="background:#ffffff; color:#334155; border:1.5px solid #cbd5e1;" onclick="ArabicLab.speakCurrentHamza()">
          <span>🔊</span>
          <span>استمعي للنطق</span>
        </button>

        <button class="alab-btn-action alab-btn-next ${isLast ? 'alab-btn-pulse-gold' : ''}" onclick="ArabicLab.nextHamzaWord()">
          <span>${isLast ? 'النتيجة والتتويج 🏆' : 'الكلمة التالية'}</span>
          <span>←</span>
        </button>
      </div>

      <!-- Quick Classification Challenge -->
      <div style="margin-top: 20px; border-top: 1.5px solid #f1f5f9; padding-top: 20px; text-align: center;">
        <p style="margin: 0 0 14px; font-weight: 900; color: #1e293b; font-size: 1.05rem;">
          🤔 هل كلمة <strong>«${item.word}»</strong> همزة وصل أم همزة قطع؟
        </p>

        <div class="alab-sorter-choices">
          <button class="alab-sorter-btn sorter-btn-wasl" onclick="ArabicLab.checkHamzaChoice('wasl')">
            <span>🟢</span>
            <span>هَمْزَةُ وَصْل (ا)</span>
          </button>
          <button class="alab-sorter-btn sorter-btn-qat" onclick="ArabicLab.checkHamzaChoice('qat')">
            <span>🔴</span>
            <span>هَمْزَةُ قَطْع (أ / إ / أُ)</span>
          </button>
        </div>
      </div>
    `;
  }

  function launchWawTest() {
    const item = HAMZA_WORDS[state.hamza.index % HAMZA_WORDS.length];
    state.hamza.launched = true;
    playSoundEffect(item.type === 'wasl' ? 'whoosh' : 'strike');
    render();

    // Pronounce the word preceded by Waw
    scheduleTimer(() => {
      speakArabic(item.soundWaw);
    }, state.isSlowMotion ? 700 : 250);
  }

  function speakCurrentHamza() {
    const item = HAMZA_WORDS[state.hamza.index % HAMZA_WORDS.length];
    speakArabic(item.word);
  }

  function checkHamzaChoice(choice) {
    const item = HAMZA_WORDS[state.hamza.index % HAMZA_WORDS.length];
    if (choice === item.type) {
      addReward(2, 5);
      triggerCelebration(item.type === 'wasl' ? '🟢 أَحْسَنْتِ! هَمْزَةُ وَصْلٍ سَقَطَتْ! +2 ⭐' : '🔴 مُمْتَازَةٌ! هَمْزَةُ قَطْعٍ ثَبَتَتْ! +2 ⭐');
      launchWawTest();
    } else {
      playSoundEffect('buzz');
      speakArabic('فكري جيداً، وجربي الواو أولاً');
    }
  }

  function nextHamzaWord() {
    state.hamza.index += 1;
    state.hamza.launched = false;
    playSoundEffect('whoosh');
    render();
  }

  // ══════════════════════════════════════════════════════════════
  // 2. SYNONYMS STATION (المرادفات والتوائم واندماج الكلمات)
  // ══════════════════════════════════════════════════════════════
  function renderSynonymsStation() {
    if (state.synonyms.index >= SYNONYMS_DATA.length) {
      return renderStationCompletion('synonyms');
    }
    const item = SYNONYMS_DATA[state.synonyms.index % SYNONYMS_DATA.length];
    const isSlow = state.isSlowMotion;
    const fused = state.synonyms.fused;
    const isLast = (state.synonyms.index === SYNONYMS_DATA.length - 1);

    // Shuffle options evenly across positions per word
    const choices = getShuffledChoices(item.match, item.distractors, state.synonyms.index);

    return `
      <div class="alab-station-card__header">
        <div class="alab-station-card__title-group">
          <span class="alab-station-badge badge-synonyms">🌟 المحطة الثانية</span>
          <h2 class="alab-station-card__title">عالم المرادفات والتوائم السحرية</h2>
        </div>
        <div style="font-size: 0.85rem; font-weight: 800; color: #64748b;">
          الكلمة ${(state.synonyms.index % SYNONYMS_DATA.length) + 1} مِنْ ${SYNONYMS_DATA.length}
        </div>
      </div>

      <!-- 3D Hero Character Banner -->
      <div class="alab-3d-hero-banner banner-synonyms">
        <div class="alab-3d-avatar-wrap">
          <img src="images/arabiclab/synonym_twins.jpg" alt="توأم المرادفات الكريستالي" class="alab-3d-avatar" />
          <span class="alab-3d-badge-pulse">💎 3D</span>
        </div>
        <div class="alab-3d-dialog-bubble">
          <div class="alab-3d-dialog-speaker">أميرتا الكريستال التوأم 🌟</div>
          <p class="alab-3d-dialog-text">
            «مرحباً يا بطلة الصف الثالث! نحن توأم المرادفات، قلوبنا واحدة ومعنانا واحد! اختاري الكلمة المطابقة لمعنى <strong>«${item.word}»</strong> لتشاهدي اندماجنا السحري!»
          </p>
        </div>
      </div>

      <!-- Fusion Stage -->
      <div class="alab-fusion-stage">
        <div class="alab-fusion-arena">
          <div class="alab-fusion-card ${isSlow ? 'is-slow' : ''} ${fused ? 'fusing-left' : ''}">
            ${item.word}
          </div>

          <div class="alab-fusion-spark">
            <span>✨</span>
          </div>

          <div class="alab-fusion-card ${isSlow ? 'is-slow' : ''} ${fused ? 'fusing-right' : ''}" style="color: #7c3aed; border-color: #c084fc;">
            ${fused ? item.match : '؟ ؟ ؟'}
          </div>
        </div>

        <div class="alab-fusion-result">
          ${fused ? `
            <span>🎉 انْدَمَجَتِ الكَلِمَتَانِ بِنَفْسِ المَعْنَى: <strong>«${item.word}»</strong> = <strong>«${item.match}»</strong></span>
          ` : `
            <span>اِخْتَارِي المُرَادِفَ التَّوْأَمَ لِكَلِمَةِ: <strong>«${item.word}»</strong></span>
          `}
        </div>
      </div>

      <!-- Live Sentence Swapper -->
      <div style="background: #fdf4ff; border: 1.5px solid #f0abfc; border-radius: 14px; padding: 14px 18px; margin-bottom: 22px; text-align: center;">
        <span style="font-size: 0.82rem; font-weight: 800; color: #86198f; display: block; margin-bottom: 4px;">جُمْلَةُ التَّطْبِيقِ فِي السِّيَاق:</span>
        <p style="margin: 0; font-family: 'Amiri', serif; font-size: 1.6rem; color: #4a044e; font-weight: 900;">
          ${fused 
            ? item.sentence.replace('{WORD}', `<span style="color:#d946ef; text-decoration: underline; font-weight:900;">${item.swappable}</span>`)
            : item.sentence.replace('{WORD}', `<span style="color:#7c3aed; font-weight:900;">${item.originalWord || item.word}</span>`)
          }
        </p>
      </div>

      <!-- Choices Chips -->
      <div class="alab-choices-grid">
        ${choices.map(choice => `
          <button class="alab-choice-chip ${fused && choice === item.match ? 'correct' : ''}" onclick="ArabicLab.checkSynonymChoice('${choice}')">
            ${choice}
          </button>
        `).join('')}
      </div>

      <div style="margin-top: 24px; text-align: center;">
        <button class="alab-btn-action alab-btn-next ${isLast ? 'alab-btn-pulse-gold' : ''}" onclick="ArabicLab.nextSynonymWord()">
          <span>${isLast ? 'النتيجة والتتويج 🏆' : 'الكلمة التالية'}</span>
          <span>←</span>
        </button>
      </div>
    `;
  }

  function checkSynonymChoice(choice) {
    const item = SYNONYMS_DATA[state.synonyms.index % SYNONYMS_DATA.length];
    if (choice === item.match) {
      state.synonyms.fused = true;
      playSoundEffect('chime');
      addReward(2, 5);
      triggerCelebration('💎 تَوْأَمٌ مِثَالِيٌّ يَا بَطَلَة! +2 ⭐');
      render();
      speakArabic(`${item.word} تُرَادِفُ ${item.match}`);
    } else {
      playSoundEffect('buzz');
    }
  }

  function nextSynonymWord() {
    state.synonyms.index += 1;
    state.synonyms.fused = false;
    playSoundEffect('whoosh');
    render();
  }

  // ══════════════════════════════════════════════════════════════
  // 3. ANTONYMS STATION (مرآة العكوس والأضداد ثلاثية الأبعاد)
  // ══════════════════════════════════════════════════════════════
  function renderAntonymsStation() {
    if (state.antonyms.index >= ANTONYMS_DATA.length) {
      return renderStationCompletion('antonyms');
    }
    const item = ANTONYMS_DATA[state.antonyms.index % ANTONYMS_DATA.length];
    const isSlow = state.isSlowMotion;
    const flipped = state.antonyms.flipped;
    const isLast = (state.antonyms.index === ANTONYMS_DATA.length - 1);
    // Shuffle options evenly across positions per word so correct answer is never stuck at index 0
    const choices = getShuffledChoices(item.opposite, item.distractors, state.antonyms.index);

    return `
      <div class="alab-station-card__header">
        <div class="alab-station-card__title-group">
          <span class="alab-station-badge badge-antonyms">🪞 المحطة الثالثة</span>
          <h2 class="alab-station-card__title">مرآة الأضداد ثلاثية الأبعاد</h2>
        </div>
        <div style="font-size: 0.85rem; font-weight: 800; color: #64748b;">
          الكلمة ${(state.antonyms.index % ANTONYMS_DATA.length) + 1} مِنْ ${ANTONYMS_DATA.length}
        </div>
      </div>

      <!-- 3D Hero Character Banner -->
      <div class="alab-3d-hero-banner banner-antonyms">
        <div class="alab-3d-avatar-wrap">
          <img src="images/arabiclab/antonym_mirror.jpg" alt="مرآة الأضداد السحرية" class="alab-3d-avatar" />
          <span class="alab-3d-badge-pulse">🪞 3D</span>
        </div>
        <div class="alab-3d-dialog-bubble">
          <div class="alab-3d-dialog-speaker">بوابة المرآة السحرية ❄️☀️</div>
          <p class="alab-3d-dialog-text">
            «أهلاً ميرنا! هذه المرآة السحرية تعكس كل شيء لعكسه تماماً! اقلبي البطاقة وشاهدي الضد المعاكس لكلمة <strong>«${item.word}»</strong> في الفضاء ثلاثي الأبعاد!»
          </p>
        </div>
      </div>

      <!-- 3D Flip Mirror Stage -->
      <div class="alab-mirror-stage">
        <div class="alab-flip-perspective">
          <div class="alab-flip-card ${isSlow ? 'is-slow' : ''} ${flipped ? 'is-flipped' : ''}">
            <!-- Front Face -->
            <div class="alab-flip-face alab-flip-front">
              <span class="alab-flip-emoji">${item.icon1}</span>
              <h3 class="alab-flip-word">${item.word}</h3>
              <span style="font-size:0.75rem; font-weight:800; color:#b45309;">(الكلمة الأصلية)</span>
            </div>

            <!-- Back Face (The Antonym) -->
            <div class="alab-flip-face alab-flip-back">
              <span class="alab-flip-emoji">${item.icon2}</span>
              <h3 class="alab-flip-word">${item.opposite}</h3>
              <span style="font-size:0.75rem; font-weight:800; color:#e0f2fe;">(الضد المعاكس ⚡)</span>
            </div>
          </div>
        </div>

        <p style="margin: 0; font-size: 1.05rem; font-weight: 900; color: #0369a1;">
          ${flipped 
            ? `✨ عَكَسَتِ المِرْآةُ الكَلِمَة: <strong>«${item.word}»</strong> ⚡ ضِدُّهَا: <strong>«${item.opposite}»</strong>` 
            : `مَا هُوَ عَكْسُ / ضِدُّ كَلِمَةِ <strong>«${item.word}»</strong>؟`
          }
        </p>
      </div>

      <!-- Antonym Choices Grid -->
      <div class="alab-choices-grid">
        ${choices.map(choice => `
          <button class="alab-choice-chip ${flipped && choice === item.opposite ? 'correct' : ''}" onclick="ArabicLab.checkAntonymChoice('${choice}')">
            ${choice}
          </button>
        `).join('')}
      </div>

      <div style="margin-top: 24px; text-align: center; display:flex; justify-content:center; gap:12px; flex-wrap:wrap;">
        <button class="alab-btn-action" style="background:#0284c7; color:#ffffff;" onclick="ArabicLab.flipMirrorToggle()">
          <span>🪞</span>
          <span>اقلبي المرآة (${isSlow ? 'تصوير بطيء 🐢' : 'عادي ⚡'})</span>
        </button>

        <button class="alab-btn-action alab-btn-next ${isLast ? 'alab-btn-pulse-gold' : ''}" onclick="ArabicLab.nextAntonymWord()">
          <span>${isLast ? 'النتيجة والتتويج 🏆' : 'الكلمة التالية'}</span>
          <span>←</span>
        </button>
      </div>
    `;
  }

  function flipMirrorToggle() {
    state.antonyms.flipped = !state.antonyms.flipped;
    playSoundEffect('whoosh');
    render();
    const item = ANTONYMS_DATA[state.antonyms.index % ANTONYMS_DATA.length];
    if (state.antonyms.flipped) {
      scheduleTimer(() => speakArabic(`${item.word}، عكسها ${item.opposite}`), state.isSlowMotion ? 800 : 300);
    }
  }

  function checkAntonymChoice(choice) {
    const item = ANTONYMS_DATA[state.antonyms.index % ANTONYMS_DATA.length];
    if (choice === item.opposite) {
      state.antonyms.flipped = true;
      playSoundEffect('chime');
      addReward(2, 5);
      triggerCelebration('🪞 انْعِكَاسٌ ذَكِيٌّ وَصَحِيحٌ! +2 ⭐');
      render();
      speakArabic(`أحسنتِ! ضد ${item.word} هو ${item.opposite}`);
    } else {
      playSoundEffect('buzz');
    }
  }

  function nextAntonymWord() {
    state.antonyms.index += 1;
    state.antonyms.flipped = false;
    playSoundEffect('whoosh');
    render();
  }

  // ══════════════════════════════════════════════════════════════
  // 4. SUBJUNCTIVE PARTICLES & VERB REACTOR (أدوات النصب وتغيير الحركات)
  // ══════════════════════════════════════════════════════════════
  function renderNasbStation() {
    if (state.nasb.index >= NASB_VERB_MUTATIONS.length) {
      return renderStationCompletion('nasb');
    }
    const verbIdx = state.nasb.index % NASB_VERB_MUTATIONS.length;
    const item = NASB_VERB_MUTATIONS[verbIdx];
    const isSlow = state.isSlowMotion;
    const transformed = state.nasb.transformed;
    const isLast = (state.nasb.index === NASB_VERB_MUTATIONS.length - 1);

    // Ensure selectedParticle is valid; defaults to item's default particle
    if (!state.nasb.selectedParticle) {
      state.nasb.selectedParticle = item.particle;
    }
    const activeParticle = state.nasb.selectedParticle;
    const verbData = getNasbVerbData(verbIdx, activeParticle);

    return `
      <div class="alab-station-card__header">
        <div class="alab-station-card__title-group">
          <span class="alab-station-badge badge-nasb">🧪 المحطة الرابعة</span>
          <h2 class="alab-station-card__title">مُفَاعِلُ أَدَوَاتِ النَّصْبِ (تَحْوِيلُ الضَّمَّةِ لِفَتْحَة)</h2>
        </div>
        <div style="font-size: 0.85rem; font-weight: 800; color: #64748b;">
          الفعل ${verbIdx + 1} مِنْ ${NASB_VERB_MUTATIONS.length}
        </div>
      </div>

      <!-- 3D Hero Character Banner -->
      <div class="alab-3d-hero-banner banner-nasb">
        <div class="alab-3d-avatar-wrap">
          <img src="images/arabiclab/nasb_cannon.jpg" alt="مدفع النصب الخارق ثلاثي الأبعاد" class="alab-3d-avatar" />
          <span class="alab-3d-badge-pulse">⚡ 3D</span>
        </div>
        <div class="alab-3d-dialog-bubble">
          <div class="alab-3d-dialog-speaker">مدفع النصب والنجوم الخارق 🟢💥</div>
          <p class="alab-3d-dialog-text">
            «أنا صديقكِ مدفع الحركات الذكي! اختاري قذيفة نصب من الأدوات الثلاثة (أَنْ، لَنْ، كَيْ)، ثم اضغطي زر الإطلاق لتشاهدي الضمة ( ُ ) وهي تطير وتهبط الفتحة المنصوبة ( َ ) مكانها بالبطء الساحر!»
          </p>
        </div>
      </div>

      <!-- Particle Energy Stones Rack -->
      <div style="text-align: center; margin-bottom: 12px;">
        <span style="font-size: 0.88rem; font-weight: 800; color: #065f46;">أَدَوَاتُ النَّصْبِ الثَّلَاثَة (اخْتَارِي قَذِيفَةَ النَّصْب ⚡):</span>
      </div>

      <div class="alab-particle-rack">
        ${NASB_PARTICLES.map(p => `
          <button class="alab-particle-stone ${activeParticle === p.letter ? 'is-selected' : ''}" 
                  onclick="ArabicLab.selectNasbParticle('${p.letter}')"
                  title="${p.title}: ${p.desc}">
            ${p.letter}
          </button>
        `).join('')}
      </div>

      <!-- Reactor Stage -->
      <div class="alab-nasb-stage">
        <div class="alab-reactor-arena" style="position:relative;">
          <!-- Cannon Pod (Right) -->
          <div class="alab-cannon-dock">
            <span class="alab-cannon-badge">⚡ قذيفة النصب المجهزة</span>
            <div class="alab-incoming-particle ${isSlow ? 'is-slow' : ''} ${transformed ? 'docked' : ''}" id="nasb-projectile">
              ${activeParticle}
            </div>
          </div>

          <!-- Energy Beam Track -->
          <div class="alab-energy-track ${transformed ? 'active' : ''}" id="nasb-track" title="مسار إطلاق قذيفة النصب">
            <span>◀◀◀ ⚡ ◀◀◀</span>
          </div>

          <!-- Target Verb Box -->
          <div class="alab-target-verb ${transformed ? 'verb-impact' : ''}" id="nasb-target-verb">
            <span class="alab-verb-stem">${item.stem}&zwj;</span><span class="alab-verb-last-letter">&zwj;${item.lastLetter}<span class="alab-haraka-slot"><span class="alab-damma-glyph ${isSlow ? 'is-slow' : ''} ${transformed ? 'is-gone' : ''}" id="nasb-damma">ُ</span><span class="alab-fatha-glyph ${transformed ? 'is-stamped' : ''}" id="nasb-fatha">َ</span></span></span>
          </div>
        </div>

        <!-- Visual Grammar Output -->
        <div class="alab-nasb-explanation" id="nasb-explanation">
          ${transformed ? `
            <span>⚡ انْطَلَقَتْ <strong>[ ${activeParticle} ]</strong> ⬅ طَارَتِ الضَّمَّةُ ( ُ ) وَثَبَتَتِ الفَتْحَةُ المَنْصُوبَةُ: <strong style="color:#059669;">«${verbData.phrase}»</strong>!</span>
          ` : `
            <span style="color:#047857;">
              الفعل في الأصل مرفوع بالضمة: <strong>«${item.before}»</strong>. اضغطي زر الإطلاق لتشاهدي كيف تحوله أداة النصب [ <strong>${activeParticle}</strong> ] لفتحة!
            </span>
          `}
        </div>
      </div>

      <!-- Action Button -->
      <div style="text-align: center; margin-bottom: 20px;">
        <button class="alab-btn-action" style="background: linear-gradient(135deg, #059669, #10b981); color:#ffffff; font-size:1.08rem; padding: 12px 28px;" onclick="ArabicLab.launchNasbTransformer()">
          <span>⚡</span>
          <span>إطلاق قذيفة النصب (${isSlow ? 'تصوير بطيء 🐢' : 'عادي ⚡'})</span>
        </button>
      </div>

      <!-- Sentence Context Card -->
      <div id="nasb-sentence-card" style="background: #ffffff; border: 1.5px solid #a7f3d0; border-radius: 14px; padding: 16px 20px; text-align: center; margin-bottom: 20px; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.08); transition: all 0.3s ease;">
        <span style="font-size: 0.82rem; font-weight: 800; color: #047857; display: block; margin-bottom: 6px;">
          الجملة بعد دخول أداة النصب ( ${activeParticle} ):
        </span>
        <p style="margin: 0; font-family: 'Amiri', serif; font-size: 1.7rem; color: #064e3b; font-weight: 900;">
          ${verbData.sentence}
        </p>
      </div>

      <!-- Quick Vowel Hunter Practice -->
      <div style="text-align: center; border-top: 1.5px solid #e2e8f0; padding-top: 20px;">
        <p style="margin: 0 0 12px; font-weight: 900; color: #0f172a;">
          🎯 ما هي حركة آخر الفعل المضارع بعد دخول أداة النصب <strong>( ${activeParticle} )</strong>؟
        </p>

        <div style="display: flex; justify-content: center; gap: 14px; flex-wrap: wrap;">
          <button class="alab-choice-chip" style="min-width: 140px; color:#059669; border-color:#34d399; font-size:1.8rem;" onclick="ArabicLab.checkVowelAnswer('fatha')">
            الفَتْحَةُ ( َ ) ✨
          </button>
          <button class="alab-choice-chip" style="min-width: 140px; color:#3b82f6; font-size:1.8rem;" onclick="ArabicLab.checkVowelAnswer('damma')">
            الضَّمَّةُ ( ُ )
          </button>
          <button class="alab-choice-chip" style="min-width: 140px; color:#ef4444; font-size:1.8rem;" onclick="ArabicLab.checkVowelAnswer('kasra')">
            الكَسْرَةُ ( ِ )
          </button>
        </div>
      </div>

      <div style="margin-top: 24px; text-align: center;">
        <button class="alab-btn-action alab-btn-next ${isLast ? 'alab-btn-pulse-gold' : ''}" onclick="ArabicLab.nextNasbVerb()">
          <span>${isLast ? 'النتيجة والتتويج 🏆' : 'الفعل التالي'}</span>
          <span>←</span>
        </button>
      </div>
    `;
  }

  function selectNasbParticle(particle) {
    state.nasb.selectedParticle = particle;
    state.nasb.transformed = false;
    playSoundEffect('whoosh');
    render();
  }

  function launchNasbTransformer() {
    const verbIdx = state.nasb.index % NASB_VERB_MUTATIONS.length;
    const item = NASB_VERB_MUTATIONS[verbIdx];
    const isSlow = state.isSlowMotion;
    const activeParticle = state.nasb.selectedParticle || item.particle;
    const verbData = getNasbVerbData(verbIdx, activeParticle);

    const projectile = document.getElementById('nasb-projectile');
    const damma = document.getElementById('nasb-damma');
    const fatha = document.getElementById('nasb-fatha');
    const targetVerb = document.getElementById('nasb-target-verb');
    const track = document.getElementById('nasb-track');
    const explanation = document.getElementById('nasb-explanation');
    const sentenceCard = document.getElementById('nasb-sentence-card');

    if (projectile && damma && fatha) {
      // 1. Reset first if re-launching so the animation fires every time
      projectile.classList.remove('docked', 'is-slow');
      damma.classList.remove('damma-flying', 'is-gone', 'is-slow');
      fatha.classList.remove('fatha-stamped', 'is-stamped');
      if (targetVerb) targetVerb.classList.remove('verb-impact');
      if (track) track.classList.remove('active');

      // Trigger browser reflow to reset transitions
      void projectile.offsetWidth;
      void damma.offsetWidth;

      if (isSlow) {
        projectile.classList.add('is-slow');
        damma.classList.add('is-slow');
      }

      // 2. Play laser launch sound and trigger projectile glide
      playSoundEffect('laser');
      if (track) track.classList.add('active');

      requestAnimationFrame(() => {
        projectile.classList.add('docked');
      });

      const impactDelay = isSlow ? 950 : 350;

      scheduleTimer(() => {
        // 3. Projectile hits verb: Damma flies off!
        playSoundEffect('pop');
        damma.classList.add('damma-flying');
        if (targetVerb) targetVerb.classList.add('verb-impact');

        scheduleTimer(() => {
          // 4. Fatha stamps down squarely on top of the last letter!
          playSoundEffect('chime');
          fatha.classList.add('fatha-stamped');
          state.nasb.transformed = true;

          if (explanation) {
            explanation.innerHTML = `<span>⚡ انْطَلَقَتْ <strong>[ ${activeParticle} ]</strong> ⬅ طَارَتِ الضَّمَّةُ ( ُ ) وَثَبَتَتِ الفَتْحَةُ المَنْصُوبَةُ: <strong style="color:#059669;">«${verbData.phrase}»</strong>!</span>`;
          }
          if (sentenceCard) {
            sentenceCard.style.borderColor = '#10b981';
            sentenceCard.style.boxShadow = '0 0 20px rgba(16, 185, 129, 0.25)';
          }

          speakArabic(`${verbData.phrase}. فعل مضارع منصوب بالفتحة`);
        }, isSlow ? 450 : 150);
      }, impactDelay);
    } else {
      state.nasb.transformed = true;
      render();
    }
  }

  function checkVowelAnswer(choice) {
    if (choice === 'fatha') {
      launchNasbTransformer();
      addReward(2, 5);
      triggerCelebration('⚡ مَلِكَةُ النَّصْبِ الذَّكِيَّة! +2 ⭐');
    } else {
      playSoundEffect('buzz');
      speakArabic('لا! أدوات النصب تنصب الفعل بالفتحة دائماً');
    }
  }

  function nextNasbVerb() {
    state.nasb.index += 1;
    const nextItem = NASB_VERB_MUTATIONS[state.nasb.index % NASB_VERB_MUTATIONS.length];
    state.nasb.selectedParticle = nextItem.particle;
    state.nasb.transformed = false;
    playSoundEffect('whoosh');
    render();
  }

  // ══════════════════════════════════════════════════════════════
  // 5. JUSSIVE PARTICLES & VERB FREEZER (أدوات الجزم: لَمْ وَ لا)
  // ══════════════════════════════════════════════════════════════
  function renderJazmStation() {
    if (state.jazm.index >= JAZM_VERB_MUTATIONS.length) {
      return renderStationCompletion('jazm');
    }
    const verbIdx = state.jazm.index % JAZM_VERB_MUTATIONS.length;
    const item = JAZM_VERB_MUTATIONS[verbIdx];
    const isSlow = state.isSlowMotion;
    const transformed = state.jazm.transformed;
    const isLast = (state.jazm.index === JAZM_VERB_MUTATIONS.length - 1);

    // Ensure selectedParticle is valid; defaults to item's default particle
    if (!state.jazm.selectedParticle) {
      state.jazm.selectedParticle = item.particle || 'لَمْ';
    }
    const activeParticle = state.jazm.selectedParticle;
    const verbData = getJazmVerbData(verbIdx, activeParticle);

    return `
      <div class="alab-station-card__header">
        <div class="alab-station-card__title-group">
          <span class="alab-station-badge badge-jazm">❄️ المحطة الخامسة</span>
          <h2 class="alab-station-card__title">مُجَمِّدُ أَدَوَاتِ الجَزْمِ (لَمْ وَ لا النَّاهِيَة)</h2>
        </div>
        <div style="font-size: 0.85rem; font-weight: 800; color: #0284c7;">
          الفعل ${verbIdx + 1} مِنْ ${JAZM_VERB_MUTATIONS.length}
        </div>
      </div>

      <!-- 3D Hero Character Banner -->
      <div class="alab-3d-hero-banner banner-jazm">
        <div class="alab-3d-avatar-wrap">
          <img src="images/arabiclab/jazm_freeze.jpg" alt="روبوت الصقيع وأدوات الجزم ثلاثي الأبعاد" class="alab-3d-avatar" />
          <span class="alab-3d-badge-pulse" style="background:#0ea5e9;">❄️ 3D</span>
        </div>
        <div class="alab-3d-dialog-bubble">
          <div class="alab-3d-dialog-speaker">روبوت الصَّقِيعِ وَالجَزْمِ الذَّكِيّ ❄️🤖</div>
          <p class="alab-3d-dialog-text">
            «أَهْلًا يَا مِيرْنَا فِي مُخْتَبَرِ الصَّقِيعِ! أَدَاتَا الجَزْمِ <strong>(لَمْ، لا النَّاهِيَة)</strong> تَدْخُلَانِ عَلَى الفِعْلِ المُضَارِعِ فَتُجَمِّدَانِ حَرَكَتَهُ وَتَجْزِمَانِهِ بِالسُّكُونِ ( ْ ) بَدَلًا مِنَ الضَّمَّةِ! اخْتَارِي الأَدَاةَ ثُمَّ اضْغَطِي زِرَّ التَّجْمِيدِ لِتُشَاهِدِي السُّكُونَ الكِرِيسْتَالِيَّ يَثْبُتُ فَوْقَ الحَرْف!»
          </p>
        </div>
      </div>

      <!-- Particle Energy Stones Rack -->
      <div style="text-align: center; margin-bottom: 12px;">
        <span style="font-size: 0.88rem; font-weight: 800; color: #0369a1;">أَدَاتَا الجَزْمِ (اخْتَارِي أَدَاةَ الجَزْمِ وَالصَّقِيعِ ❄️):</span>
      </div>

      <div class="alab-particle-rack">
        ${JAZM_PARTICLES.map(p => `
          <button class="alab-particle-stone stone-jazm ${activeParticle === p.letter ? 'is-selected' : ''}" 
                  onclick="ArabicLab.selectJazmParticle('${p.letter}')"
                  title="${p.title}: ${p.desc}">
            ${p.letter}
          </button>
        `).join('')}
      </div>

      <!-- Freezer Reactor Stage -->
      <div class="alab-jazm-stage">
        <div class="alab-reactor-arena alab-freeze-arena" style="position:relative;">
          <!-- Freezer Dock (Right) -->
          <div class="alab-cannon-dock alab-freeze-dock">
            <span class="alab-cannon-badge alab-freeze-badge">❄️ أداة الجزم المجهزة</span>
            <div class="alab-incoming-particle alab-freeze-particle ${isSlow ? 'is-slow' : ''} ${transformed ? 'docked' : ''}" id="jazm-projectile">
              ${activeParticle}
            </div>
          </div>

          <!-- Ice Energy Beam Track -->
          <div class="alab-energy-track alab-ice-track ${transformed ? 'active' : ''}" id="jazm-track" title="مسار شعاع التجميد">
            <span>❄️ ❄️ ❄️ صَقِيعُ الجَزْم ❄️ ❄️ ❄️</span>
          </div>

          <!-- Target Verb Box -->
          <div class="alab-target-verb alab-freeze-target-verb ${transformed ? 'verb-frozen' : ''}" id="jazm-target-verb">
            <span class="alab-verb-stem">${verbData.stem}&zwj;</span><span class="alab-verb-last-letter">&zwj;${verbData.lastLetter}<span class="alab-haraka-slot"><span class="alab-damma-glyph ${isSlow ? 'is-slow' : ''} ${transformed ? 'is-gone' : ''}" id="jazm-damma">ُ</span><span class="alab-sukun-glyph ${transformed ? 'is-stamped' : ''}" id="jazm-sukun">ْ</span></span></span>
          </div>
        </div>

        <!-- Visual Grammar Output -->
        <div class="alab-jazm-explanation" id="jazm-explanation">
          ${transformed ? `
            <span>❄️ انْطَلَقَتْ <strong>[ ${activeParticle} ]</strong> ⬅ طَارَتِ الضَّمَّةُ ( ُ ) وَتَجَمَّدَ السُّكُونُ المَجْزُومُ: <strong style="color:#0284c7;">«${verbData.phrase}»</strong>!</span>
          ` : `
            <span style="color:#0369a1;">
              الفعل في الأصل مرفوع بالضمة: <strong>«${item.before}»</strong>. اضغطي زر التجميد لتشاهدي كيف تجزمه أداة الجزم [ <strong>${activeParticle}</strong> ] بالسكون!
            </span>
          `}
        </div>
      </div>

      <!-- Action Button -->
      <div style="text-align: center; margin-bottom: 20px;">
        <button class="alab-btn-action alab-btn-freeze" onclick="ArabicLab.launchJazmTransformer()">
          <span>❄️</span>
          <span>إطلاق شعاع التجميد والجزم (${isSlow ? 'تصوير بطيء 🐢' : 'عادي ⚡'})</span>
        </button>
      </div>

      <!-- Sentence Context Card -->
      <div id="jazm-sentence-card" style="background: #ffffff; border: 1.5px solid #7dd3fc; border-radius: 14px; padding: 16px 20px; text-align: center; margin-bottom: 20px; box-shadow: 0 4px 12px rgba(2, 132, 199, 0.08); transition: all 0.3s ease;">
        <span style="font-size: 0.82rem; font-weight: 800; color: #0284c7; display: block; margin-bottom: 6px;">
          الجملة بعد دخول أداة الجزم ( ${activeParticle} ):
        </span>
        <p style="margin: 0; font-family: 'Amiri', serif; font-size: 1.7rem; color: #0c4a6e; font-weight: 900;">
          ${verbData.sentence}
        </p>
      </div>

      <!-- Quick Vowel Hunter Practice -->
      <div style="text-align: center; border-top: 1.5px solid #e2e8f0; padding-top: 20px;">
        <p style="margin: 0 0 12px; font-weight: 900; color: #0f172a;">
          🎯 ما هي حركة آخر الفعل المضارع بعد دخول أداة الجزم <strong>( ${activeParticle} )</strong>؟
        </p>

        <div style="display: flex; justify-content: center; gap: 14px; flex-wrap: wrap;">
          <button class="alab-choice-chip" style="min-width: 140px; color:#0284c7; border-color:#38bdf8; font-size:1.8rem;" onclick="ArabicLab.checkJazmVowelAnswer('sukun')">
            السُّكُونُ ( ْ ) ❄️
          </button>
          <button class="alab-choice-chip" style="min-width: 140px; color:#3b82f6; font-size:1.8rem;" onclick="ArabicLab.checkJazmVowelAnswer('damma')">
            الضَّمَّةُ ( ُ )
          </button>
          <button class="alab-choice-chip" style="min-width: 140px; color:#ef4444; font-size:1.8rem;" onclick="ArabicLab.checkJazmVowelAnswer('fatha')">
            الفَتْحَةُ ( َ )
          </button>
        </div>
      </div>

      <div style="margin-top: 24px; text-align: center;">
        <button class="alab-btn-action alab-btn-next ${isLast ? 'alab-btn-pulse-gold' : ''}" onclick="ArabicLab.nextJazmVerb()">
          <span>${isLast ? 'النتيجة والتتويج 🏆' : 'الفعل التالي'}</span>
          <span>←</span>
        </button>
      </div>
    `;
  }

  function selectJazmParticle(particle) {
    state.jazm.selectedParticle = particle;
    state.jazm.transformed = false;
    playSoundEffect('whoosh');
    render();
  }

  function launchJazmTransformer() {
    const verbIdx = state.jazm.index % JAZM_VERB_MUTATIONS.length;
    const item = JAZM_VERB_MUTATIONS[verbIdx];
    const isSlow = state.isSlowMotion;
    const activeParticle = state.jazm.selectedParticle || item.particle || 'لَمْ';
    const verbData = getJazmVerbData(verbIdx, activeParticle);

    const projectile = document.getElementById('jazm-projectile');
    const damma = document.getElementById('jazm-damma');
    const sukun = document.getElementById('jazm-sukun');
    const targetVerb = document.getElementById('jazm-target-verb');
    const track = document.getElementById('jazm-track');
    const explanation = document.getElementById('jazm-explanation');
    const sentenceCard = document.getElementById('jazm-sentence-card');

    if (projectile && damma && sukun) {
      // 1. Reset first if re-launching so the animation fires every time
      projectile.classList.remove('docked', 'is-slow');
      damma.classList.remove('damma-flying', 'is-gone', 'is-slow');
      sukun.classList.remove('sukun-stamped', 'is-stamped');
      if (targetVerb) targetVerb.classList.remove('verb-frozen');
      if (track) track.classList.remove('active');

      // Trigger browser reflow to reset transitions
      void projectile.offsetWidth;
      void damma.offsetWidth;

      if (isSlow) {
        projectile.classList.add('is-slow');
        damma.classList.add('is-slow');
      }

      // 2. Play freeze launch sound and trigger projectile glide
      playSoundEffect('freeze');
      if (track) track.classList.add('active');

      requestAnimationFrame(() => {
        projectile.classList.add('docked');
      });

      const impactDelay = isSlow ? 950 : 350;

      scheduleTimer(() => {
        // 3. Projectile hits verb: Damma flies off!
        playSoundEffect('strike');
        damma.classList.add('damma-flying');
        if (targetVerb) targetVerb.classList.add('verb-frozen');

        scheduleTimer(() => {
          // 4. Sukun stamps down squarely on top of the last letter!
          playSoundEffect('chime');
          sukun.classList.add('sukun-stamped');
          state.jazm.transformed = true;

          if (explanation) {
            explanation.innerHTML = `<span>❄️ انْطَلَقَتْ <strong>[ ${activeParticle} ]</strong> ⬅ طَارَتِ الضَّمَّةُ ( ُ ) وَتَجَمَّدَ السُّكُونُ المَجْزُومُ: <strong style="color:#0284c7;">«${verbData.phrase}»</strong>!</span>`;
          }
          if (sentenceCard) {
            sentenceCard.style.borderColor = '#0ea5e9';
            sentenceCard.style.boxShadow = '0 0 20px rgba(14, 165, 233, 0.35)';
          }

          speakArabic(`${verbData.phrase}. فعل مضارع مجزوم بالسكون`);
        }, isSlow ? 450 : 150);
      }, impactDelay);
    } else {
      state.jazm.transformed = true;
      render();
    }
  }

  function checkJazmVowelAnswer(choice) {
    if (choice === 'sukun') {
      launchJazmTransformer();
      addReward(2, 5);
      triggerCelebration('❄️ مَلِكَةُ الجَزْمِ وَالصَّقِيع! +2 ⭐');
    } else {
      playSoundEffect('buzz');
      speakArabic('لا! أدوات الجزم تجزم الفعل المضارع بالسكون دائماً');
    }
  }

  function nextJazmVerb() {
    state.jazm.index += 1;
    const nextItem = JAZM_VERB_MUTATIONS[state.jazm.index % JAZM_VERB_MUTATIONS.length];
    state.jazm.selectedParticle = nextItem.particle;
    state.jazm.transformed = false;
    playSoundEffect('whoosh');
    render();
  }

  // ── 6. NAVIGATION & STATION CONTROL ───────────────────────────
  function restartStation(stationKey) {
    if (stationKey === 'hamza') {
      state.hamza.index = 0;
      state.hamza.launched = false;
      state.hamza.answered = false;
    } else if (stationKey === 'synonyms') {
      state.synonyms.index = 0;
      state.synonyms.fused = false;
      state.synonyms.answered = false;
    } else if (stationKey === 'antonyms') {
      state.antonyms.index = 0;
      state.antonyms.flipped = false;
      state.antonyms.answered = false;
    } else if (stationKey === 'nasb') {
      state.nasb.index = 0;
      state.nasb.transformed = false;
      state.nasb.answered = false;
      const first = NASB_VERB_MUTATIONS[0];
      state.nasb.selectedParticle = first ? first.particle : 'لَنْ';
    } else if (stationKey === 'jazm') {
      state.jazm.index = 0;
      state.jazm.transformed = false;
      state.jazm.answered = false;
      const first = JAZM_VERB_MUTATIONS[0];
      state.jazm.selectedParticle = first ? first.particle : 'لَمْ';
    }
    playSoundEffect('whoosh');
    render();
  }

  function exit() {
    cleanup();
    if (window.history && window.history.replaceState && window.location.search) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.delete('game');
        url.searchParams.delete('tab');
        window.history.replaceState({}, document.title, url.pathname + (url.search ? url.search : ''));
      } catch (e) {}
    }
    const appObj = (typeof window !== 'undefined' && window.app) || (typeof app !== 'undefined' ? app : null);
    if (appObj && typeof appObj.exitArabicLab === 'function') {
      appObj.exitArabicLab();
    } else if (appObj && typeof appObj.goHome === 'function') {
      appObj.goHome();
    } else {
      window.location.href = 'index.html';
    }
  }

  function cleanup() {
    pendingTimers.forEach(id => clearTimeout(id));
    pendingTimers.clear();
    if (confettiRafId) {
      cancelAnimationFrame(confettiRafId);
      confettiRafId = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  // ── 7. PUBLIC API ─────────────────────────────────────────────
  return {
    init: init,
    render: render,
    cleanup: cleanup,
    switchTab: switchTab,
    setSlowMotion: setSlowMotion,
    launchWawTest: launchWawTest,
    speakCurrentHamza: speakCurrentHamza,
    checkHamzaChoice: checkHamzaChoice,
    nextHamzaWord: nextHamzaWord,
    checkSynonymChoice: checkSynonymChoice,
    nextSynonymWord: nextSynonymWord,
    flipMirrorToggle: flipMirrorToggle,
    checkAntonymChoice: checkAntonymChoice,
    nextAntonymWord: nextAntonymWord,
    selectNasbParticle: selectNasbParticle,
    launchNasbTransformer: launchNasbTransformer,
    checkVowelAnswer: checkVowelAnswer,
    nextNasbVerb: nextNasbVerb,
    selectJazmParticle: selectJazmParticle,
    launchJazmTransformer: launchJazmTransformer,
    checkJazmVowelAnswer: checkJazmVowelAnswer,
    nextJazmVerb: nextJazmVerb,
    restartStation: restartStation,
    exit: exit
  };
})();

// Attach globally
if (typeof window !== 'undefined') {
  window.ArabicLab = ArabicLab;
}

