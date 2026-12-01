(function initQuranContent(root, factory) {
  const content = factory();

  if (typeof module === 'object' && module.exports) {
    module.exports = content;
  }

  if (root) {
    root.KaramQuran = content;
    root.QuranData = content;
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function createQuranContent() {
  'use strict';

  const BASMALA = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
  const AUDIO_PROVIDERS = {
    verse: {
      apiBase: 'https://api.quran.com/api/v4/quran/recitations/7',
      fallbackBase: 'https://everyayah.com/data/Alafasy_128kbps/',
      reciter: 'مشاري راشد العفاسي',
      style: 'مرتل',
    },
    fullSurah: {
      base: 'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/',
      reciter: 'مشاري راشد العفاسي',
      source: 'MP3Quran',
    },
  };

  const SURAHS = [
    {
      id: 'al-ikhlas',
      number: 112,
      name: 'سُورَةُ الإِخْلَاص',
      shortName: 'الإِخْلَاص',
      emoji: '☝️',
      theme: 'اللَّهُ وَاحِدٌ نَعْبُدُهُ وَنَسْتَعِينُ بِهِ.',
      verses: [
        'قُلْ هُوَ اللَّهُ أَحَدٌ',
        'اللَّهُ الصَّمَدُ',
        'لَمْ يَلِدْ وَلَمْ يُولَدْ',
        'وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',
      ],
    },
    {
      id: 'al-kawthar',
      number: 108,
      name: 'سُورَةُ الكَوْثَر',
      shortName: 'الكَوْثَر',
      emoji: '💧',
      theme: 'نَشْكُرُ اللَّهَ عَلَى نِعَمِهِ وَنُصَلِّي لَهُ.',
      verses: [
        'إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ',
        'فَصَلِّ لِرَبِّكَ وَانْحَرْ',
        'إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ',
      ],
    },
    {
      id: 'al-asr',
      number: 103,
      name: 'سُورَةُ العَصْر',
      shortName: 'العَصْر',
      emoji: '⏳',
      theme: 'نَحْفَظُ وَقْتَنَا، وَنَعْمَلُ الخَيْرَ، وَنَصْبِرُ.',
      verses: [
        'وَالْعَصْرِ',
        'إِنَّ الْإِنْسَانَ لَفِي خُسْرٍ',
        'إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ',
      ],
    },
    {
      id: 'al-falaq',
      number: 113,
      name: 'سُورَةُ الفَلَق',
      shortName: 'الفَلَق',
      emoji: '🌅',
      theme: 'نَلْجَأُ إِلَى اللَّهِ وَنَطْلُبُ حِفْظَهُ.',
      verses: [
        'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ',
        'مِنْ شَرِّ مَا خَلَقَ',
        'وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ',
        'وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ',
        'وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ',
      ],
    },
    {
      id: 'an-nas',
      number: 114,
      name: 'سُورَةُ النَّاس',
      shortName: 'النَّاس',
      emoji: '🫶',
      theme: 'نَسْتَعِيذُ بِاللَّهِ وَنَطْلُبُ مِنْهُ الحِمَايَة.',
      verses: [
        'قُلْ أَعُوذُ بِرَبِّ النَّاسِ',
        'مَلِكِ النَّاسِ',
        'إِلَٰهِ النَّاسِ',
        'مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ',
        'الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ',
        'مِنَ الْجِنَّةِ وَالنَّاسِ',
      ],
    },
    {
      id: 'al-fatiha',
      number: 1,
      name: 'سُورَةُ الفَاتِحَة',
      shortName: 'الفَاتِحَة',
      emoji: '🤲',
      theme: 'نَحْمَدُ اللَّهَ، وَنَعْبُدُهُ، وَنَسْأَلُهُ الهِدَايَة.',
      includesBasmala: true,
      verses: [
        'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
        'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
        'الرَّحْمَٰنِ الرَّحِيمِ',
        'مَالِكِ يَوْمِ الدِّينِ',
        'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ',
        'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ',
        'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
      ],
    },
    {
      id: 'al-alaq',
      number: 96,
      name: 'سُورَةُ العَلَق',
      shortName: 'العَلَق',
      emoji: '🖋️',
      theme: 'اللَّهُ خَلَقَنَا وَعَلَّمَنَا، وَنَقْتَرِبُ مِنْهُ بِالسُّجُود.',
      sajdahVerse: 19,
      verses: [
        'ٱقْرَأْ بِٱسْمِ رَبِّكَ ٱلَّذِى خَلَقَ',
        'خَلَقَ ٱلْإِنسَـٰنَ مِنْ عَلَقٍ',
        'ٱقْرَأْ وَرَبُّكَ ٱلْأَكْرَمُ',
        'ٱلَّذِى عَلَّمَ بِٱلْقَلَمِ',
        'عَلَّمَ ٱلْإِنسَـٰنَ مَا لَمْ يَعْلَمْ',
        'كَلَّآ إِنَّ ٱلْإِنسَـٰنَ لَيَطْغَىٰٓ',
        'أَن رَّءَاهُ ٱسْتَغْنَىٰٓ',
        'إِنَّ إِلَىٰ رَبِّكَ ٱلرُّجْعَىٰٓ',
        'أَرَءَيْتَ ٱلَّذِى يَنْهَىٰ',
        'عَبْدًا إِذَا صَلَّىٰٓ',
        'أَرَءَيْتَ إِن كَانَ عَلَى ٱلْهُدَىٰٓ',
        'أَوْ أَمَرَ بِٱلتَّقْوَىٰٓ',
        'أَرَءَيْتَ إِن كَذَّبَ وَتَوَلَّىٰٓ',
        'أَلَمْ يَعْلَم بِأَنَّ ٱللَّهَ يَرَىٰ',
        'كَلَّا لَئِن لَّمْ يَنتَهِ لَنَسْفَعًۢا بِٱلنَّاصِيَةِ',
        'نَاصِيَةٍ كَـٰذِبَةٍ خَاطِئَةٍ',
        'فَلْيَدْعُ نَادِيَهُۥ',
        'سَنَدْعُ ٱلزَّبَانِيَةَ',
        'كَلَّا لَا تُطِعْهُ وَٱسْجُدْ وَٱقْتَرِب ۩',
      ],
    },
    {
      id: 'al-fil',
      number: 105,
      name: 'سُورَةُ الفِيل',
      shortName: 'الفِيل',
      emoji: '🐘',
      theme: 'اللَّهُ يَحْمِي بَيْتَهُ وَيَنْصُرُ مَنْ يَشَاء.',
      verses: [
        'أَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِأَصْحَابِ الْفِيلِ',
        'أَلَمْ يَجْعَلْ كَيْدَهُمْ فِي تَضْلِيلٍ',
        'وَأَرْسَلَ عَلَيْهِمْ طَيْرًا أَبَابِيلَ',
        'تَرْمِيهِم بِحِجَارَةٍ مِّن سِجِّيلٍ',
        'فَجَعَلَهُمْ كَعَصْفٍ مَّأْكُولٍ',
      ],
    },
    {
      id: 'quraysh',
      number: 106,
      name: 'سُورَةُ قُرَيْش',
      shortName: 'قُرَيْش',
      emoji: '🕋',
      theme: 'نَشْكُرُ اللَّهَ عَلَى رِزْقِهِ وَأَمَانِهِ.',
      verses: [
        'لِإِيلَافِ قُرَيْشٍ',
        'إِيلَافِهِمْ رِحْلَةَ الشِّتَاءِ وَالصَّيْفِ',
        'فَلْيَعْبُدُوا رَبَّ هَٰذَا الْبَيْتِ',
        'الَّذِي أَطْعَمَهُم مِّن جُوعٍ وَآمَنَهُم مِّنْ خَوْفٍ',
      ],
    },
    {
      id: 'al-maun',
      number: 107,
      name: 'سُورَةُ المَاعُون',
      shortName: 'المَاعُون',
      emoji: '🤝',
      theme: 'نَرْحَمُ المِسْكِينَ وَنُقِيمُ الصَّلَاةَ بِإِخْلَاص.',
      verses: [
        'أَرَأَيْتَ الَّذِي يُكَذِّبُ بِالدِّينِ',
        'فَذَٰلِكَ الَّذِي يَدُعُّ الْيَتِيمَ',
        'وَلَا يَحُضُّ عَلَىٰ طَعَامِ الْمِسْكِينِ',
        'فَوَيْلٌ لِّلْمُصَلِّينَ',
        'الَّذِينَ هُمْ عَن صَلَاتِهِمْ سَاهُونَ',
        'الَّذِينَ هُمْ يُرَاءُونَ',
        'وَيَمْنَعُونَ الْمَاعُونَ',
      ],
    },
    {
      id: 'ad-duha',
      number: 93,
      name: 'سُورَةُ الضُّحَى',
      shortName: 'الضُّحَى',
      emoji: '☀️',
      theme: 'اللَّهُ يُحِبُّنَا وَلَا يَتْرُكُنَا، وَنِعَمُهُ عَلَيْنَا كَثِيرَة.',
      verses: [
        'وَالضُّحَىٰ',
        'وَاللَّيْلِ إِذَا سَجَىٰ',
        'مَا وَدَّعَكَ رَبُّكَ وَمَا قَلَىٰ',
        'وَلَلْآخِرَةُ خَيْرٌ لَّكَ مِنَ الْأُولَىٰ',
        'وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ',
        'أَلَمْ يَجِدْكَ يَتِيمًا فَآوَىٰ',
        'وَوَجَدَكَ ضَالًّا فَهَدَىٰ',
        'وَوَجَدَكَ عَائِلًا فَأَغْنَىٰ',
        'فَأَمَّا الْيَتِيمَ فَلَا تَقْهَرْ',
        'وَأَمَّا السَّائِلَ فَلَا تَنْهَرْ',
        'وَأَمَّا بِنِعْمَةِ رَبِّكَ فَحَدِّثْ',
      ],
    },
    {
      id: 'ash-sharh',
      number: 94,
      name: 'سُورَةُ الشَّرْح',
      shortName: 'الشَّرْح',
      emoji: '💛',
      theme: 'اللَّهُ يُيَسِّرُ أُمُورَنَا وَيُخَفِّفُ هُمُومَنَا.',
      verses: [
        'أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ',
        'وَوَضَعْنَا عَنكَ وِزْرَكَ',
        'الَّذِي أَنقَضَ ظَهْرَكَ',
        'وَرَفَعْنَا لَكَ ذِكْرَكَ',
        'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا',
        'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
        'فَإِذَا فَرَغْتَ فَانصَبْ',
        'وَإِلَىٰ رَبِّكَ فَارْغَب',
      ],
    },
    {
      id: 'az-zalzalah',
      number: 99,
      name: 'سُورَةُ الزَّلْزَلَة',
      shortName: 'الزَّلْزَلَة',
      emoji: '🌍',
      theme: 'كُلُّ عَمَلٍ مَهْمَا صَغُرَ سَيُرَى يَوْمَ القِيَامَة.',
      verses: [
        'إِذَا زُلْزِلَتِ الْأَرْضُ زِلْزَالَهَا',
        'وَأَخْرَجَتِ الْأَرْضُ أَثْقَالَهَا',
        'وَقَالَ الْإِنسَانُ مَا لَهَا',
        'يَوْمَئِذٍ تُحَدِّثُ أَخْبَارَهَا',
        'بِأَنَّ رَبَّكَ أَوْحَىٰ لَهَا',
        'يَوْمَئِذٍ يَصْدُرُ النَّاسُ أَشْتَاتًا لِّيُرَوْا أَعْمَالَهُمْ',
        'فَمَن يَعْمَلْ مِثْقَالَ ذَرَّةٍ خَيْرًا يَرَهُ',
        'وَمَن يَعْمَلْ مِثْقَالَ ذَرَّةٍ شَرًّا يَرَهُ',
      ],
    },
    {
      id: 'al-adiyat',
      number: 100,
      name: 'سُورَةُ العَادِيَات',
      shortName: 'العَادِيَات',
      emoji: '🐎',
      theme: 'الإِنْسَانُ يَحْتَاجُ إِلَى شُكْرِ اللَّهِ وَالإِخْلَاصِ لَه.',
      verses: [
        'وَالْعَادِيَاتِ ضَبْحًا',
        'فَالْمُورِيَاتِ قَدْحًا',
        'فَالْمُغِيرَاتِ صُبْحًا',
        'فَأَثَرْنَ بِهِ نَقْعًا',
        'فَوَسَطْنَ بِهِ جَمْعًا',
        'إِنَّ الْإِنسَانَ لِرَبِّهِ لَكَنُودٌ',
        'وَإِنَّهُ عَلَىٰ ذَٰلِكَ لَشَهِيدٌ',
        'وَإِنَّهُ لِحُبِّ الْخَيْرِ لَشَدِيدٌ',
        'أَفَلَا يَعْلَمُ إِذَا بُعْثِرَ مَا فِي الْقُبُورِ',
        'وَحُصِّلَ مَا فِي الصُّدُورِ',
        'إِنَّ رَبَّهُم بِهِمْ يَوْمَئِذٍ لَّخَبِيرٌ',
      ],
    },
    {
      id: 'al-qariah',
      number: 101,
      name: 'سُورَةُ القَارِعَة',
      shortName: 'القَارِعَة',
      emoji: '⚖️',
      theme: 'أَعْمَالُنَا تُوزَنُ يَوْمَ القِيَامَةِ فَلْنُكْثِرْ مِنَ الخَيْر.',
      verses: [
        'الْقَارِعَةُ',
        'مَا الْقَارِعَةُ',
        'وَمَا أَدْرَاكَ مَا الْقَارِعَةُ',
        'يَوْمَ يَكُونُ النَّاسُ كَالْفَرَاشِ الْمَبْثُوثِ',
        'وَتَكُونُ الْجِبَالُ كَالْعِهْنِ الْمَنفُوشِ',
        'فَأَمَّا مَن ثَقُلَتْ مَوَازِينُهُ',
        'فَهُوَ فِي عِيشَةٍ رَّاضِيَةٍ',
        'وَأَمَّا مَنْ خَفَّتْ مَوَازِينُهُ',
        'فَأُمُّهُ هَاوِيَةٌ',
        'وَمَا أَدْرَاكَ مَا هِيَهْ',
        'نَارٌ حَامِيَةٌ',
      ],
    },
    {
      id: 'at-takathur',
      number: 102,
      name: 'سُورَةُ التَّكَاثُر',
      shortName: 'التَّكَاثُر',
      emoji: '🏠',
      theme: 'لَا تَشْغَلَنَّكَ الدُّنْيَا عَنِ اللَّهِ وَعَنِ الآخِرَة.',
      verses: [
        'أَلْهَاكُمُ التَّكَاثُرُ',
        'حَتَّىٰ زُرْتُمُ الْمَقَابِرَ',
        'كَلَّا سَوْفَ تَعْلَمُونَ',
        'ثُمَّ كَلَّا سَوْفَ تَعْلَمُونَ',
        'كَلَّا لَوْ تَعْلَمُونَ عِلْمَ الْيَقِينِ',
        'لَتَرَوُنَّ الْجَحِيمَ',
        'ثُمَّ لَتَرَوُنَّهَا عَيْنَ الْيَقِينِ',
        'ثُمَّ لَتُسْأَلُنَّ يَوْمَئِذٍ عَنِ النَّعِيمِ',
      ],
    },
    {
      id: 'al-humazah',
      number: 104,
      name: 'سُورَةُ الهُمَزَة',
      shortName: 'الهُمَزَة',
      emoji: '🚫',
      theme: 'نَبْتَعِدُ عَنِ الغِيبَةِ وَالاسْتِهْزَاءِ بِالنَّاس.',
      verses: [
        'وَيْلٌ لِّكُلِّ هُمَزَةٍ لُّمَزَةٍ',
        'الَّذِي جَمَعَ مَالًا وَعَدَّدَهُ',
        'يَحْسَبُ أَنَّ مَالَهُ أَخْلَدَهُ',
        'كَلَّا ۖ لَيُنبَذَنَّ فِي الْحُطَمَةِ',
        'وَمَا أَدْرَاكَ مَا الْحُطَمَةُ',
        'نَارُ اللَّهِ الْمُوقَدَةُ',
        'الَّتِي تَطَّلِعُ عَلَى الْأَفْئِدَةِ',
        'إِنَّهَا عَلَيْهِم مُّؤْصَدَةٌ',
        'فِي عَمَدٍ مُّمَدَّدَةٍ',
      ],
    },
    {
      id: 'an-nasr',
      number: 110,
      name: 'سُورَةُ النَّصْر',
      shortName: 'النَّصْر',
      emoji: '🕊️',
      theme: 'نَشْكُرُ اللَّهَ عَلَى نِعَمِهِ وَنَسْتَغْفِرُهُ دَائِمًا.',
      verses: [
        'إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ',
        'وَرَأَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللَّهِ أَفْوَاجًا',
        'فَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُ ۚ إِنَّهُ كَانَ تَوَّابًا',
      ],
    },
    {
      id: 'al-mulk',
      number: 67,
      name: 'سُورَةُ المُلْك',
      shortName: 'المُلْك',
      emoji: '👑',
      theme: 'تَعْظِيمُ قُدْرَةِ اللَّهِ تَعَالَى الَّذِي خَلَقَ الحَيَاةَ وَكُلَّ شَيْءٍ بِإِتْقَان.',
      hasMilestones: true,
      milestones: [
        { stage: 1, label: 'الآيَات (١ - ١٠)', endVerseIndex: 9, count: 10 },
        { stage: 2, label: 'الآيَات (١١ - ٢٠)', endVerseIndex: 19, count: 20 },
      ],
      verses: [
        'تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
        'الَّذِي خَلَقَ الْمَوْتَ وَالْحَيَاةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا ۚ وَهُوَ الْعَزِيزُ الْغَفُورُ',
        'الَّذِي خَلَقَ سَبْعَ سَمَاوَاتٍ طِبَاقًا ۖ مَّا تَرَىٰ فِي خَلْقِ الرَّحْمَٰنِ مِن تَفَاوُتٍ ۖ فَارْجِعِ الْبَصَرَ هَلْ تَرَىٰ مِن فُطُورٍ',
        'ثُمَّ ارْجِعِ الْبَصَرَ كَرَّتَيْنِ يَنقَلِبْ إِلَيْكَ الْبَصَرُ خَاسِئًا وَهُوَ حَسِيرٌ',
        'وَلَقَدْ زَيَّنَّا السَّمَاءَ الدُّنْيَا بِمَصَابِيحَ وَجَعَلْنَاهَا رُجُومًا لِّلشَّيَاطِينِ ۖ وَأَعْتَدْنَا لَهُمْ عَذَابَ السَّعِيرِ',
        'وَلِلَّذِينَ كَفَرُوا بِرَبِّهِمْ عَذَابُ جَهَنَّمَ ۖ وَبِئْسَ الْمَصِيرُ',
        'إِذَا أُلْقُوا فِيهَا سَمِعُوا لَهَا شَهِيقًا وَهِيَ تَفُورُ',
        'تَكَادُ تَمَيَّزُ مِنَ الْغَيْظِ ۖ كُلَّمَا أُلْقِيَ فِيهَا فَوْجٌ سَأَلَهُمْ خَزَنَتُهَا أَلَمْ يَأْتِكُمْ نَذِيرٌ',
        'قَالُوا بَلَىٰ قَدْ جَاءَنَا نَذِيرٌ فَكَذَّبْنَا وَقُلْنَا مَا نَزَّلَ اللَّهُ مِن شَيْءٍ إِنْ أَنتُمْ إِلَّا فِي ضَلَالٍ كَبِيرٍ',
        'وَقَالُوا لَوْ كُنَّا نَسْمَعُ أَوْ نَعْقِلُ مَا كُنَّا فِي أَصْحَابِ السَّعِيرِ',
        'فَاعْتَرَفُوا بِذَنبِهِمْ فَسُحْقًا لِّأَصْحَابِ السَّعِيرِ',
        'إِنَّ الَّذِينَ يَخْشَوْنَ رَبَّهُم بِالْغَيْبِ لَهُم مَّغْفِرَةٌ وَأَجْرٌ كَبِيرٌ',
        'وَأَسِرُّوا قَوْلَكُمْ أَوِ اجْهَرُوا بِهِ ۖ إِنَّهُ عَلِيمٌ بِذَاتِ الصُّدُورِ',
        'أَلَا يَعْلَمُ مَنْ خَلَقَ وَهُوَ اللَّطِيفُ الْخَبِيرُ',
        'هُوَ الَّذِي جَعَلَ لَكُمُ الْأَرْضَ ذَلُولًا فَامْشُوا فِي مَنَاكِبِهَا وَكُلُوا مِن رِّزْقِهِ ۖ وَإِلَيْهِ النُّشُورُ',
        'أَأَمِنتُم مَّن فِي السَّمَاءِ أَن يَخْسِفَ بِكُمُ الْأَرْضَ فَإِذَا هِيَ تَمُورُ',
        'أَمْ أَمِنتُم مَّن فِي السَّمَاءِ أَن يُرْسِلَ عَلَيْكُمْ حَاصِبًا ۖ فَسَتَعْلَمُونَ كَيْفَ نَذِيرِ',
        'وَلَقَدْ كَذَّبَ الَّذِينَ مِن قَبْلِهِمْ فَكَيْفَ كَانَ نَكِيرِ',
        'أَوَلَمْ يَرَوْا إِلَى الطَّيْرِ فَوْقَهُمْ صَافَّاتٍ وَيَقْبِضْنَ ۚ مَا يُمْسِكُهُنَّ إِلَّا الرَّحْمَٰنُ ۚ إِنَّهُ بِكُلِّ شَيْءٍ بَصِيرٌ',
        'أَمَّنْ هَٰذَا الَّذِي هُوَ جُندٌ لَّكُمْ يَنصُرُكُم مِّن دُونِ الرَّحْمَٰنِ ۚ إِنِ الْكَافِرُونَ إِلَّا فِي غُرُورٍ',
      ],
    },
  ];

  function getSurah(surahId) {
    return SURAHS.find(function findSurah(surah) {
      return surah.id === surahId;
    }) || null;
  }

  function totalVerseCount() {
    return SURAHS.reduce(function countVerses(total, surah) {
      return total + surah.verses.length;
    }, 0);
  }

  function padNumber(value) {
    return String(value).padStart(3, '0');
  }

  function normalizeAudioUrl(url) {
    if (typeof url !== 'string' || url.trim() === '') {
      return '';
    }

    try {
      const secureUrl = url.startsWith('//') ? 'https:' + url : url.replace(/^http:/, 'https:');
      const base = secureUrl.includes('://') ? undefined : 'https://verses.quran.com';
      const parsed = new URL(secureUrl, base);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'blob:') {
        return '';
      }
      return parsed.href;
    } catch (error) {
      return '';
    }
  }

  function fallbackVerseAudioUrl(surahNumber, verseNumber) {
    return AUDIO_PROVIDERS.verse.fallbackBase + padNumber(surahNumber) + padNumber(verseNumber) + '.mp3';
  }

  function fullSurahAudioUrl(surahNumber) {
    return AUDIO_PROVIDERS.fullSurah.base + padNumber(surahNumber) + '.mp3';
  }

  async function fetchVerseAudioUrls(surahId, fetchImplementation, signal) {
    const surah = getSurah(surahId);
    if (!surah) {
      throw new Error('Unknown surah: ' + surahId);
    }

    const fetcher = fetchImplementation || (typeof fetch === 'function' ? fetch : null);
    if (!fetcher) {
      throw new Error('Fetch is unavailable');
    }

    const response = await fetcher(AUDIO_PROVIDERS.verse.apiBase + '?chapter_number=' + surah.number, { signal: signal });
    if (!response.ok) {
      throw new Error('Recitation API returned HTTP ' + response.status);
    }

    const payload = await response.json();
    const audioFiles = Array.isArray(payload.audio_files) ? payload.audio_files : [];
    return surah.verses.map(function mapVerseAudio(unused, index) {
      const verseKey = surah.number + ':' + (index + 1);
      const match = audioFiles.find(function findAudio(file) { return file.verse_key === verseKey; });
      const url = normalizeAudioUrl(match && match.url);
      if (!url) {
        throw new Error('Missing recitation audio for ' + verseKey);
      }
      return url;
    });
  }

  function normalizedMastery(progress, surah) {
    const saved = progress && Array.isArray(progress[surah.id]) ? progress[surah.id] : [];
    return surah.verses.map(function normalizeVerse(unused, index) {
      const value = Number(saved[index]);
      return Number.isFinite(value) ? Math.min(3, Math.max(0, Math.floor(value))) : 0;
    });
  }

  function surahProgress(progress, surahId) {
    const surah = getSurah(surahId);
    if (!surah) {
      return { mastered: 0, total: 0, percent: 0, complete: false };
    }

    const mastery = normalizedMastery(progress, surah);
    const mastered = mastery.filter(function isMastered(value) { return value > 0; }).length;
    return {
      mastered: mastered,
      total: surah.verses.length,
      percent: Math.round((mastered / surah.verses.length) * 100),
      complete: mastered === surah.verses.length,
    };
  }

  function overallProgress(progress) {
    const mastered = SURAHS.reduce(function countMastered(total, surah) {
      return total + surahProgress(progress, surah.id).mastered;
    }, 0);
    const total = totalVerseCount();
    return {
      mastered: mastered,
      total: total,
      percent: Math.round((mastered / total) * 100),
      completedSurahs: SURAHS.filter(function completed(surah) {
        return surahProgress(progress, surah.id).complete;
      }).length,
    };
  }

  function firstVerseToPractice(progress, surahId) {
    const surah = getSurah(surahId);
    if (!surah) {
      return 0;
    }
    const mastery = normalizedMastery(progress, surah);
    const firstIncomplete = mastery.findIndex(function needsPractice(value) { return value === 0; });
    return firstIncomplete === -1 ? 0 : firstIncomplete;
  }

  function validateContent() {
    const errors = [];
    const ids = SURAHS.map(function id(surah) { return surah.id; });
    const numbers = SURAHS.map(function number(surah) { return surah.number; });

    if (new Set(ids).size !== ids.length) errors.push('Surah IDs must be unique');
    if (new Set(numbers).size !== numbers.length) errors.push('Surah numbers must be unique');
    SURAHS.forEach(function validateSurah(surah) {
      if (!surah.name || !surah.theme || !surah.emoji || surah.verses.length < 2) {
        errors.push(surah.id + ': incomplete surah metadata');
      }
      if (surah.verses.some(function emptyVerse(verse) { return typeof verse !== 'string' || verse.trim().length === 0; })) {
        errors.push(surah.id + ': every verse must contain text');
      }
      if (surah.sajdahVerse && (!Number.isInteger(surah.sajdahVerse) || surah.sajdahVerse < 1 || surah.sajdahVerse > surah.verses.length)) {
        errors.push(surah.id + ': sajdah verse must be within the surah');
      }
    });
    return errors;
  }

  return {
    BASMALA: BASMALA,
    AUDIO_PROVIDERS: AUDIO_PROVIDERS,
    SURAHS: SURAHS,
    getSurah: getSurah,
    totalVerseCount: totalVerseCount,
    normalizeAudioUrl: normalizeAudioUrl,
    fallbackVerseAudioUrl: fallbackVerseAudioUrl,
    fullSurahAudioUrl: fullSurahAudioUrl,
    fetchVerseAudioUrls: fetchVerseAudioUrls,
    normalizedMastery: normalizedMastery,
    surahProgress: surahProgress,
    overallProgress: overallProgress,
    firstVerseToPractice: firstVerseToPractice,
    validateContent: validateContent,
  };
}));


