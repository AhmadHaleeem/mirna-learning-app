// ============================================================
// قارئة الأضواء — Spotlight Reader
// Three-mode interactive reading studio for young Arabic readers
// Modes: 1) Karaoke Read-Along  2) Sentence Scramble  3) Word of the Day
// ============================================================

const SpotlightReader = (() => {

    // --------------------------------------------------------
    // STORY DATA — 5 fully-voweled Arabic stories
    // Each panel: { emoji, text, comprQuestion, comprStatement, comprCorrect }
    // vocab: [{ word, emoji, meaning, options:[{emoji,label}] }]
    // scramble: [{ words:[{text, role}], correct: "correct sentence" }]
    // --------------------------------------------------------
    const STORIES = [
        {
            id: 1,
            emoji: '🌞',
            title: 'يَوْمٌ فِي الْحَدِيقَةِ',
            subtitle: 'قِصَّةٌ عَنِ الطَّبِيعَةِ وَالْحَيَوَانَاتِ',
            level: 'مُبْتَدِئ',
            badgeBg: '#d4f8dc',
            badgeColor: '#27ae60',
            accent: 'linear-gradient(90deg, #55efc4, #00b894)',
            panels: [
                { emoji: '🌅', text: 'فِي الصَّبَاحِ، فَتَحَتْ مِيرْنَا النَّافِذَةَ وَشَعَرَتْ بِهَوَاءٍ نَقِيٍّ جَمِيلٍ.', comprStatement: 'مِيرْنَا فَتَحَتِ الْبَابَ فِي الصَّبَاحِ.', comprCorrect: false },
                { emoji: '🌸', text: 'رَأَتْ فِي الْحَدِيقَةِ وُرُودًا حَمْرَاءَ وَزَهَرَاتٍ صَفْرَاءَ وَأَوْرَاقًا خَضْرَاءَ.', comprStatement: 'الزُّهُورُ فِي الْحَدِيقَةِ أَلْوَانُهَا جَمِيلَةٌ.', comprCorrect: true },
                { emoji: '🐝', text: 'طَارَتْ نَحْلَةٌ صَغِيرَةٌ حَوْلَ الزَّهَرَاتِ وَأَخَذَتْ رَحِيقًا لَذِيذًا.', comprStatement: 'النَّحْلَةُ أَكَلَتِ الزَّهَرَاتِ.', comprCorrect: false },
                { emoji: '🐦', text: 'غَرَّدَ عُصْفُورٌ صَغِيرٌ عَلَى الشَّجَرَةِ فَمَلَأَ الْجَوَّ بِمُوسِيقَى حُلْوَةٍ.', comprStatement: 'الْعُصْفُورُ يُغَرِّدُ عَلَى الشَّجَرَةِ.', comprCorrect: true },
                { emoji: '☀️', text: 'قَالَتْ مِيرْنَا: "مَا أَجْمَلَ الطَّبِيعَةَ! سَأَزُورُ الْحَدِيقَةَ كُلَّ يَوْمٍ."', comprStatement: 'مِيرْنَا لَا تُحِبُّ الْحَدِيقَةَ.', comprCorrect: false },
            ],
            vocab: [
                { word: 'حَدِيقَة', emoji: '🌳', meaning: 'مَكَانٌ فِيهِ أَشْجَارٌ وَزُهُورٌ', options: [{ emoji: '🌳', label: 'حَدِيقَة' }, { emoji: '🏠', label: 'مَنْزِل' }, { emoji: '🚗', label: 'سَيَّارَة' }], correct: 0 },
                { word: 'تُغَرِّد', emoji: '🎵', meaning: 'تُنْتِجُ صَوْتًا مُوسِيقِيًّا', options: [{ emoji: '🎵', label: 'تُغَرِّد' }, { emoji: '🏃', label: 'تَجْرِي' }, { emoji: '🍽️', label: 'تَأْكُل' }], correct: 0 },
                { word: 'رَحِيق', emoji: '🍯', meaning: 'سَائِلٌ حُلْوٌ فِي الزَّهَرَاتِ', options: [{ emoji: '🍯', label: 'رَحِيق' }, { emoji: '💧', label: 'مَاء' }, { emoji: '🧂', label: 'مِلْح' }], correct: 0 },
            ],
            scramble: [
                { words: [{ text: 'فَتَحَتْ', role: 'verb' }, { text: 'مِيرْنَا', role: 'noun' }, { text: 'النَّافِذَةَ', role: 'noun' }], correct: 'فَتَحَتْ مِيرْنَا النَّافِذَةَ' },
                { words: [{ text: 'جَمِيلَةٌ', role: 'adj' }, { text: 'الْوُرُودُ', role: 'noun' }, { text: 'حَمْرَاءُ', role: 'adj' }], correct: 'الْوُرُودُ جَمِيلَةٌ حَمْرَاءُ' },
                { words: [{ text: 'طَارَتْ', role: 'verb' }, { text: 'النَّحْلَةُ', role: 'noun' }, { text: 'الصَّغِيرَةُ', role: 'adj' }, { text: 'حَوْلَ', role: 'particle' }, { text: 'الزَّهَرَاتِ', role: 'noun' }], correct: 'طَارَتِ النَّحْلَةُ الصَّغِيرَةُ حَوْلَ الزَّهَرَاتِ' },
            ]
        },
        {
            id: 2,
            emoji: '🚀',
            title: 'مِيرْنَا وَالنُّجُوم',
            subtitle: 'قِصَّةٌ عَنِ الْفَضَاءِ وَالْفُضُولِ',
            level: 'مُتَوَسِّط',
            badgeBg: '#e8e0ff',
            badgeColor: '#6c5ce7',
            accent: 'linear-gradient(90deg, #a29bfe, #6c5ce7)',
            panels: [
                { emoji: '🌙', text: 'فِي لَيْلَةٍ صَافِيَةٍ، نَظَرَتْ مِيرْنَا إِلَى السَّمَاءِ وَعَدَّتِ النُّجُومَ الْبَرَّاقَةَ.', comprStatement: 'مِيرْنَا نَظَرَتْ إِلَى النُّجُومِ لَيْلًا.', comprCorrect: true },
                { emoji: '🔭', text: 'أَحْضَرَ أَبُوهَا مِنْظَارًا سِحْرِيًّا فَرَأَتْ مِيرْنَا الْقَمَرَ وَجِبَالَهُ عَنْ قُرْبٍ.', comprStatement: 'أُمُّ مِيرْنَا أَحْضَرَتِ الْمِنْظَارَ.', comprCorrect: false },
                { emoji: '⭐', text: 'سَأَلَتْ مِيرْنَا: "يَا أَبِي، مِنْ أَيْنَ تَأْتِي النُّجُومُ؟" فَابْتَسَمَ أَبُوهَا وَقَالَ: "مِنَ الْكَوْنِ الْعَظِيمِ!"', comprStatement: 'مِيرْنَا سَأَلَتْ أَبَاهَا عَنِ النُّجُومِ.', comprCorrect: true },
                { emoji: '🌌', text: 'قَرَّرَتْ مِيرْنَا أَنْ تَدْرُسَ الْفَلَكَ لِتَكْتَشِفَ أَسْرَارَ الْكَوْنِ الْجَمِيلَةِ.', comprStatement: 'مِيرْنَا لَا تُحِبُّ دِرَاسَةَ الْفَلَكِ.', comprCorrect: false },
            ],
            vocab: [
                { word: 'نَجْم', emoji: '⭐', meaning: 'جِسْمٌ مُضِيءٌ فِي السَّمَاءِ', options: [{ emoji: '⭐', label: 'نَجْم' }, { emoji: '🐟', label: 'سَمَكَة' }, { emoji: '🌹', label: 'وَرْدَة' }], correct: 0 },
                { word: 'مِنْظَار', emoji: '🔭', meaning: 'أَدَاةٌ لِرُؤْيَةِ الْبَعِيدِ', options: [{ emoji: '🔭', label: 'مِنْظَار' }, { emoji: '📚', label: 'كُتُب' }, { emoji: '🎨', label: 'أَلْوَان' }], correct: 0 },
                { word: 'فَلَك', emoji: '🌌', meaning: 'عِلْمُ النُّجُومِ وَالْكَوَاكِبِ', options: [{ emoji: '🌌', label: 'فَلَك' }, { emoji: '🍕', label: 'طَعَام' }, { emoji: '⚽', label: 'كُرَة' }], correct: 0 },
            ],
            scramble: [
                { words: [{ text: 'نَظَرَتْ', role: 'verb' }, { text: 'مِيرْنَا', role: 'noun' }, { text: 'إِلَى', role: 'particle' }, { text: 'النُّجُومِ', role: 'noun' }], correct: 'نَظَرَتْ مِيرْنَا إِلَى النُّجُومِ' },
                { words: [{ text: 'سَأَلَتْ', role: 'verb' }, { text: 'الذَّكِيَّةُ', role: 'adj' }, { text: 'مِيرْنَا', role: 'noun' }, { text: 'أَبَاهَا', role: 'noun' }], correct: 'سَأَلَتْ مِيرْنَا الذَّكِيَّةُ أَبَاهَا' },
            ]
        },
        {
            id: 3,
            emoji: '🐠',
            title: 'صَدِيقَتِي السَّمَكَة',
            subtitle: 'قِصَّةٌ عَنِ الصَّدَاقَةِ وَالْبَحْرِ',
            level: 'مُتَوَسِّط',
            badgeBg: '#d6f0ff',
            badgeColor: '#0984e3',
            accent: 'linear-gradient(90deg, #74b9ff, #0984e3)',
            panels: [
                { emoji: '🏖️', text: 'ذَهَبَتْ مِيرْنَا مَعَ أُسْرَتِهَا إِلَى الشَّاطِئِ فِي يَوْمٍ حَارٍّ وَجَمِيلٍ.', comprStatement: 'مِيرْنَا ذَهَبَتْ إِلَى الشَّاطِئِ وَحْدَهَا.', comprCorrect: false },
                { emoji: '🐠', text: 'رَأَتْ سَمَكَةً صَغِيرَةً بُرْتُقَالِيَّةَ اللَّوْنِ تَسْبَحُ بِسُرْعَةٍ بَيْنَ الصُّخُورِ.', comprStatement: 'السَّمَكَةُ كَانَتْ لَوْنُهَا أَزْرَقَ.', comprCorrect: false },
                { emoji: '🤝', text: 'أَلْقَتْ مِيرْنَا فُتَاتًا مِنَ الْخُبْزِ فَجَاءَتِ السَّمَكَةُ وَأَكَلَتْ بِفَرَحٍ كَبِيرٍ.', comprStatement: 'مِيرْنَا أَطْعَمَتِ السَّمَكَةَ.', comprCorrect: true },
                { emoji: '🌊', text: 'قَالَتْ مِيرْنَا: "سَأُسَمِّيكِ لُؤْلُؤَة! وَسَتَكُونِينَ صَدِيقَتِي الصَّغِيرَةَ."', comprStatement: 'مِيرْنَا أَعْطَتِ السَّمَكَةَ اسْمًا.', comprCorrect: true },
            ],
            vocab: [
                { word: 'شَاطِئ', emoji: '🏖️', meaning: 'حَافَّةُ الْبَحْرِ', options: [{ emoji: '🏖️', label: 'شَاطِئ' }, { emoji: '🏔️', label: 'جَبَل' }, { emoji: '🌲', label: 'غَابَة' }], correct: 0 },
                { word: 'صَخْرَة', emoji: '🪨', meaning: 'حَجَرٌ كَبِيرٌ صَلْبٌ', options: [{ emoji: '🪨', label: 'صَخْرَة' }, { emoji: '🌸', label: 'زَهْرَة' }, { emoji: '🍎', label: 'تُفَّاحَة' }], correct: 0 },
                { word: 'لُؤْلُؤَة', emoji: '🤍', meaning: 'جَوْهَرَةٌ نَفِيسَةٌ', options: [{ emoji: '🤍', label: 'لُؤْلُؤَة' }, { emoji: '🍕', label: 'بِيتْزَا' }, { emoji: '📖', label: 'كِتَاب' }], correct: 0 },
            ],
            scramble: [
                { words: [{ text: 'ذَهَبَتْ', role: 'verb' }, { text: 'مِيرْنَا', role: 'noun' }, { text: 'إِلَى', role: 'particle' }, { text: 'الشَّاطِئِ', role: 'noun' }, { text: 'الْجَمِيلِ', role: 'adj' }], correct: 'ذَهَبَتْ مِيرْنَا إِلَى الشَّاطِئِ الْجَمِيلِ' },
                { words: [{ text: 'السَّمَكَةُ', role: 'noun' }, { text: 'الصَّغِيرَةُ', role: 'adj' }, { text: 'تَسْبَحُ', role: 'verb' }, { text: 'بِسُرْعَةٍ', role: 'other' }], correct: 'السَّمَكَةُ الصَّغِيرَةُ تَسْبَحُ بِسُرْعَةٍ' },
            ]
        },
        {
            id: 4,
            emoji: '🎨',
            title: 'الْأَلْوَانُ تَتَكَلَّمُ',
            subtitle: 'قِصَّةٌ عَنِ الْفَنِّ وَالْمَشَاعِرِ',
            level: 'مُتَقَدِّم',
            badgeBg: '#fff3d4',
            badgeColor: '#f39c12',
            accent: 'linear-gradient(90deg, #fdcb6e, #e17055)',
            panels: [
                { emoji: '🎨', text: 'فِي يَوْمِ الْأَحَدِ، جَلَسَتْ مِيرْنَا أَمَامَ لَوْحَتِهَا الْبَيْضَاءِ وَفَتَحَتْ صُنْدُوقَ الْأَلْوَانِ.', comprStatement: 'مِيرْنَا جَلَسَتْ أَمَامَ لَوْحَةٍ بَيْضَاءَ.', comprCorrect: true },
                { emoji: '❤️', text: 'رَسَمَتِ الْقَلْبَ بِالْأَحْمَرِ لِأَنَّ الْأَحْمَرَ يَقُولُ: "أَنَا أُحِبُّكَ!" وَكَتَبَتْ تَحْتَهُ اسْمَ أُمِّهَا.', comprStatement: 'مِيرْنَا كَتَبَتِ اسْمَ أُمِّهَا تَحْتَ الْقَلْبِ.', comprCorrect: true },
                { emoji: '💛', text: 'أَضَافَتِ الشَّمْسَ بِاللَّوْنِ الْأَصْفَرِ لِأَنَّهُ لَوْنُ الْبَهْجَةِ وَالدِّفْءِ وَالسَّعَادَةِ.', comprStatement: 'الْأَصْفَرُ لَوْنُ الْحُزْنِ عِنْدَ مِيرْنَا.', comprCorrect: false },
                { emoji: '🌈', text: 'عِنْدَمَا رَأَتْ أُمُّهَا اللَّوْحَةَ، احْتَضَنَتْ مِيرْنَا وَقَالَتْ: "أَنْتِ فَنَّانَةٌ مَوْهُوبَةٌ!"', comprStatement: 'أُمُّ مِيرْنَا سَعِدَتْ بِاللَّوْحَةِ.', comprCorrect: true },
            ],
            vocab: [
                { word: 'لَوْحَة', emoji: '🖼️', meaning: 'شَيْءٌ يُرْسَمُ عَلَيْهِ', options: [{ emoji: '🖼️', label: 'لَوْحَة' }, { emoji: '🍰', label: 'كَعْكَة' }, { emoji: '🎸', label: 'غِيتَار' }], correct: 0 },
                { word: 'بَهْجَة', emoji: '😊', meaning: 'شُعُورُ السَّعَادَةِ وَالْفَرَحِ', options: [{ emoji: '😊', label: 'بَهْجَة' }, { emoji: '😴', label: 'نَوْم' }, { emoji: '🏃', label: 'جَرْي' }], correct: 0 },
                { word: 'مَوْهُوبَة', emoji: '🌟', meaning: 'عِنْدَهَا مَوْهِبَةٌ رَائِعَةٌ', options: [{ emoji: '🌟', label: 'مَوْهُوبَة' }, { emoji: '😴', label: 'نَائِمَة' }, { emoji: '🏊', label: 'سَابِحَة' }], correct: 0 },
            ],
            scramble: [
                { words: [{ text: 'جَلَسَتْ', role: 'verb' }, { text: 'مِيرْنَا', role: 'noun' }, { text: 'أَمَامَ', role: 'particle' }, { text: 'اللَّوْحَةِ', role: 'noun' }, { text: 'الْبَيْضَاءِ', role: 'adj' }], correct: 'جَلَسَتْ مِيرْنَا أَمَامَ اللَّوْحَةِ الْبَيْضَاءِ' },
                { words: [{ text: 'اللَّوْنُ', role: 'noun' }, { text: 'الْأَصْفَرُ', role: 'adj' }, { text: 'لَوْنُ', role: 'noun' }, { text: 'الْبَهْجَةِ', role: 'noun' }], correct: 'اللَّوْنُ الْأَصْفَرُ لَوْنُ الْبَهْجَةِ' },
            ]
        },
        {
            id: 5,
            emoji: '🦁',
            title: 'حِكَايَةُ الْأَسَدِ الطَّيِّبِ',
            subtitle: 'قِصَّةٌ عَنِ الشَّجَاعَةِ وَالطِّيبَةِ',
            level: 'مُتَقَدِّم',
            badgeBg: '#ffe8d4',
            badgeColor: '#e17055',
            accent: 'linear-gradient(90deg, #fd79a8, #e17055)',
            panels: [
                { emoji: '🌲', text: 'فِي غَابَةٍ بَعِيدَةٍ، كَانَ هُنَاكَ أَسَدٌ كَبِيرٌ اسْمُهُ نُورٌ. كَانَ نُورٌ قَوِيًّا لَكِنَّهُ طَيِّبُ الْقَلْبِ.', comprStatement: 'الْأَسَدُ نُورٌ كَانَ شَرِيرًا.', comprCorrect: false },
                { emoji: '🐦', text: 'ذَاتَ يَوْمٍ، وَجَدَ نُورٌ عُصْفُورًا صَغِيرًا سَقَطَ مِنَ الشَّجَرَةِ وَكَسَرَ جَنَاحَهُ.', comprStatement: 'الْعُصْفُورُ كَسَرَ جَنَاحَهُ.', comprCorrect: true },
                { emoji: '🏥', text: 'حَمَلَ نُورٌ الْعُصْفُورَ بِرِفْقٍ وَأَخَذَهُ إِلَى طَبِيبِ الْغَابَةِ لِيُعَالِجَهُ.', comprStatement: 'نُورٌ تَرَكَ الْعُصْفُورَ وَحِيدًا.', comprCorrect: false },
                { emoji: '🎵', text: 'عِنْدَمَا شُفِيَ الْعُصْفُورُ، طَارَ فَوْقَ رَأْسِ نُورٍ وَغَرَّدَ أَجْمَلَ أُغْنِيَةٍ شُكْرًا لَهُ.', comprStatement: 'الْعُصْفُورُ غَرَّدَ شُكْرًا لِنُورٍ.', comprCorrect: true },
                { emoji: '🌟', text: 'تَعَلَّمَتْ حَيَوَانَاتُ الْغَابَةِ أَنَّ الطِّيبَةَ وَالرَّحْمَةَ أَقْوَى مِنَ الْقُوَّةِ.', comprStatement: 'الطِّيبَةُ أَقْوَى مِنَ الْقُوَّةِ.', comprCorrect: true },
            ],
            vocab: [
                { word: 'شَجَاعَة', emoji: '💪', meaning: 'الْقُدْرَةُ عَلَى مُوَاجَهَةِ الْخَوْفِ', options: [{ emoji: '💪', label: 'شَجَاعَة' }, { emoji: '😴', label: 'نَوْم' }, { emoji: '🍕', label: 'طَعَام' }], correct: 0 },
                { word: 'رَحْمَة', emoji: '🤗', meaning: 'الرِّفْقُ وَالْعَطْفُ عَلَى الْآخَرِين', options: [{ emoji: '🤗', label: 'رَحْمَة' }, { emoji: '⚡', label: 'بَرْق' }, { emoji: '🌵', label: 'صَبَّار' }], correct: 0 },
                { word: 'جَنَاح', emoji: '🪶', meaning: 'الَّذِي يَطِيرُ بِهِ الطَّائِرُ', options: [{ emoji: '🪶', label: 'جَنَاح' }, { emoji: '👟', label: 'حِذَاء' }, { emoji: '🎩', label: 'قُبَّعَة' }], correct: 0 },
            ],
            scramble: [
                { words: [{ text: 'كَانَ', role: 'verb' }, { text: 'نُورٌ', role: 'noun' }, { text: 'قَوِيًّا', role: 'adj' }, { text: 'طَيِّبًا', role: 'adj' }, { text: 'وَ', role: 'particle' }], correct: 'كَانَ نُورٌ قَوِيًّا وَطَيِّبًا' },
                { words: [{ text: 'حَمَلَ', role: 'verb' }, { text: 'الْأَسَدُ', role: 'noun' }, { text: 'الْعُصْفُورَ', role: 'noun' }, { text: 'بِرِفْقٍ', role: 'other' }], correct: 'حَمَلَ الْأَسَدُ الْعُصْفُورَ بِرِفْقٍ' },
            ]
        }
    ];

    // Storage helpers
    const getProgress = () => Utils.storage.get('sr_progress', {});
    const setProgress = (p) => Utils.storage.set('sr_progress', p);

    // State
    let state = {
        currentStory: null,
        currentMode: null,        // 'karaoke' | 'scramble' | 'wotd'
        panelIndex: 0,
        vocabIndex: 0,
        scrambleIndex: 0,
        isSpeaking: false,
        utterance: null,
        container: null,
        timers: [],
    };

    function _schedule(fn, ms) {
        const id = setTimeout(() => {
            state.timers = state.timers.filter(t => t !== id);
            fn();
        }, ms);
        state.timers.push(id);
        return id;
    }

    function _clearTimers() {
        state.timers.forEach(id => clearTimeout(id));
        state.timers = [];
    }

    // ---- MAIN CONTAINER ----
    function getContainer() {
        return document.getElementById('spotlight-reader-container');
    }

    // ====================================================
    //  LOBBY
    // ====================================================
    function showLobby() {
        state.currentStory = null;
        state.currentMode = null;
        const progress = getProgress();
        const c = getContainer();
        c.innerHTML = '';

        const wrap = document.createElement('div');
        wrap.className = 'spotlight-lobby';

        wrap.innerHTML = `
            <div class="spotlight-lobby-title">📖 قارئة الأضواء</div>
            <div class="spotlight-lobby-sub">اختاري قصتكِ وابدئي رحلة القراءة!</div>
            <div class="story-cards-grid" id="sr-story-grid"></div>
        `;
        c.appendChild(wrap);

        const grid = document.getElementById('sr-story-grid');
        const highestUnlocked = progress.highestStory || 1;

        STORIES.forEach((story, idx) => {
            const isLocked = story.id > highestUnlocked;
            const starsEarned = progress[`story_${story.id}_stars`] || 0;

            const card = document.createElement('div');
            card.className = `story-card ${isLocked ? 'locked' : ''}`;
            card.style.setProperty('--card-accent', story.accent);
            card.innerHTML = `
                ${starsEarned > 0 ? `<div class="story-stars">${'⭐'.repeat(starsEarned)}</div>` : ''}
                <span class="story-card-emoji">${story.emoji}</span>
                <h3>${story.title}</h3>
                <p>${story.subtitle}</p>
                <span class="story-level-badge" style="background:${story.badgeBg}; color:${story.badgeColor};">${story.level}</span>
                ${isLocked ? '<span class="lock-icon">🔒</span>' : ''}
            `;
            if (!isLocked) {
                card.addEventListener('click', () => showModeSelector(story));
            }
            grid.appendChild(card);
        });
    }

    // ====================================================
    //  MODE SELECTOR
    // ====================================================
    function showModeSelector(story) {
        state.currentStory = story;
        const c = getContainer();
        c.innerHTML = '';

        const wrap = document.createElement('div');
        wrap.className = 'mode-selector';
        wrap.innerHTML = `
            <div class="mode-story-banner">
                <div style="font-size:3.5rem;">${story.emoji}</div>
                <div class="mode-story-banner-title">${story.title}</div>
            </div>
            <div class="mode-selector-title">اختاري نشاطكِ:</div>
            <div class="mode-btns">
                <button class="mode-btn" id="mode-karaoke">
                    <div class="mode-btn-icon">🎤</div>
                    <div class="mode-btn-text">
                        <h3>اقرئي معي</h3>
                        <p>استمعي للقصة وتتبعي الكلمات المضيئة</p>
                    </div>
                </button>
                <button class="mode-btn" id="mode-scramble">
                    <div class="mode-btn-icon">🧩</div>
                    <div class="mode-btn-text">
                        <h3>رتبي الجملة</h3>
                        <p>رتبي كلمات القصة بالألوان الصحيحة</p>
                    </div>
                </button>
                <button class="mode-btn" id="mode-wotd">
                    <div class="mode-btn-icon">🔠</div>
                    <div class="mode-btn-text">
                        <h3>كلمة اليوم</h3>
                        <p>تعلمي ٣ كلمات جديدة من القصة</p>
                    </div>
                </button>
            </div>
            <div style="text-align:center; margin-top:20px;">
                <button class="sr-btn-secondary" id="sr-back-lobby">← العودة للقصص</button>
            </div>
        `;
        c.appendChild(wrap);

        document.getElementById('mode-karaoke').addEventListener('click', () => startKaraoke(story));
        document.getElementById('mode-scramble').addEventListener('click', () => startScramble(story));
        document.getElementById('mode-wotd').addEventListener('click', () => startWotd(story));
        document.getElementById('sr-back-lobby').addEventListener('click', showLobby);
    }

    // ====================================================
    //  MODE 1: KARAOKE READ-ALONG
    // ====================================================
    function startKaraoke(story) {
        state.currentMode = 'karaoke';
        state.panelIndex = 0;
        stopSpeech();
        renderKaraokePanel(story);
    }

    function renderKaraokePanel(story) {
        const c = getContainer();
        c.innerHTML = '';
        const panel = story.panels[state.panelIndex];
        const isLast = state.panelIndex === story.panels.length - 1;

        const wrap = document.createElement('div');
        wrap.className = 'karaoke-container';

        // Progress dots
        const dotsHtml = story.panels.map((_, i) => `
            <div class="karaoke-dot ${i < state.panelIndex ? 'done' : i === state.panelIndex ? 'active' : ''}"></div>
        `).join('');

        // Build word spans
        const words = panel.text.split(/(\s+)/);
        let wordIdx = 0;
        const wordsHtml = words.map(token => {
            if (token.trim() === '') return token;
            const idx = wordIdx++;
            return `<span class="karaoke-word" id="kw-${idx}" data-idx="${idx}">${token}</span>`;
        }).join('');

        wrap.innerHTML = `
            <div class="karaoke-progress">${dotsHtml}</div>
            <div class="karaoke-panel">
                <span class="karaoke-panel-emoji">${panel.emoji}</span>
                <div class="karaoke-text" id="karaoke-text">${wordsHtml}</div>
            </div>
            <div class="karaoke-controls">
                <button class="karaoke-listen-btn" id="karaoke-listen-btn">🔊 استمعي</button>
                <button class="karaoke-next-btn" id="karaoke-next-btn" ${state.panelIndex === 0 ? 'disabled' : ''}>${isLast ? '🏆 أنهيتِ القصة!' : '▶ التالية'}</button>
            </div>
        `;
        c.appendChild(wrap);

        // Click words to collect
        document.querySelectorAll('.karaoke-word').forEach(el => {
            el.addEventListener('click', () => {
                el.classList.toggle('collected');
                Utils.playTick();
            });
        });

        document.getElementById('karaoke-listen-btn').addEventListener('click', () => {
            toggleKaraokeSpeech(panel.text, words);
        });

        document.getElementById('karaoke-next-btn').addEventListener('click', () => {
            stopSpeech();
            if (isLast) {
                showComprehensionCheck(story, panel, true);
            } else {
                showComprehensionCheck(story, panel, false);
            }
        });
    }

    function toggleKaraokeSpeech(text, words) {
        const btn = document.getElementById('karaoke-listen-btn');
        if (state.isSpeaking) {
            stopSpeech();
            if (btn) {
                btn.classList.remove('playing');
                btn.textContent = '🔊 استمعي';
            }
            return;
        }

        stopSpeech();
        if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
            const nextBtn = document.getElementById('karaoke-next-btn');
            if (nextBtn) nextBtn.disabled = false;
            return;
        }

        state.isSpeaking = true;
        if (btn) {
            btn.classList.add('playing');
            btn.textContent = '⏹ إيقاف';
        }

        state.utterance = new SpeechSynthesisUtterance(text);
        state.utterance.lang = 'ar-SA';
        state.utterance.rate = 0.75;
        state.utterance.pitch = 1.1;

        let wordSpans = [];
        let wi = 0;
        words.forEach(t => { if (t.trim()) wordSpans.push(wi++); });

        let highlighted = -1;
        state.utterance.onboundary = (e) => {
            if (e.name !== 'word') return;
            document.querySelectorAll('.karaoke-word').forEach(el => el.classList.remove('highlighted'));
            // find span near this charIndex
            let bestIdx = 0;
            let bestDist = Infinity;
            let ci = 0;
            words.forEach((t, i) => {
                if (t.trim()) {
                    const dist = Math.abs(ci - e.charIndex);
                    if (dist < bestDist) { bestDist = dist; bestIdx = i; }
                }
                ci += t.length;
            });
            const el = document.getElementById(`kw-${bestIdx}`);
            if (el) el.classList.add('highlighted');
            // unlock next button
            const nextBtn = document.getElementById('karaoke-next-btn');
            if (nextBtn) nextBtn.disabled = false;
        };

        state.utterance.onend = () => {
            state.isSpeaking = false;
            document.querySelectorAll('.karaoke-word').forEach(el => el.classList.remove('highlighted'));
            if (btn) { btn.classList.remove('playing'); btn.textContent = '🔊 استمعي مجدداً'; }
            const nextBtn = document.getElementById('karaoke-next-btn');
            if (nextBtn) nextBtn.disabled = false;
        };

        window.speechSynthesis.speak(state.utterance);

        // Also unlock next after 2s in case speech API doesn't fire events
        _schedule(() => {
            const nextBtn = document.getElementById('karaoke-next-btn');
            if (nextBtn) nextBtn.disabled = false;
        }, 2000);
    }

    function showComprehensionCheck(story, panel, isAfterLast) {
        stopSpeech();
        const overlay = document.createElement('div');
        overlay.className = 'comprehension-overlay';

        const isCorrectAnswer = panel.comprCorrect;
        overlay.innerHTML = `
            <div class="comprehension-card">
                <span class="comp-emoji">🤔</span>
                <div class="comp-question">هَلْ هَذَا صَحِيحٌ؟</div>
                <div class="comp-statement">"${panel.comprStatement}"</div>
                <div class="comp-btns">
                    <button class="comp-btn comp-btn-yes" id="comp-yes">✅ نَعَمْ</button>
                    <button class="comp-btn comp-btn-no" id="comp-no">❌ لَا</button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const handleAnswer = (userSaidYes) => {
            overlay.remove();
            const correct = (userSaidYes === isCorrectAnswer);
            if (correct) {
                Utils.playSound('correct-sound');
                Utils.showToast('إجابة صحيحة! 🎉', 'success');
            } else {
                Utils.playSound('wrong-sound');
                Utils.showToast(`الإجابة الصحيحة: ${isCorrectAnswer ? 'نَعَمْ' : 'لَا'} 💡`);
            }

            _schedule(() => {
                if (isAfterLast) {
                    finishMode(story, 'karaoke');
                } else {
                    state.panelIndex++;
                    renderKaraokePanel(story);
                }
            }, 600);
        };

        document.getElementById('comp-yes').addEventListener('click', () => handleAnswer(true));
        document.getElementById('comp-no').addEventListener('click', () => handleAnswer(false));
    }

    // ====================================================
    //  MODE 2: SENTENCE SCRAMBLE
    // ====================================================
    function startScramble(story) {
        state.currentMode = 'scramble';
        state.scrambleIndex = 0;
        renderScrambleQuestion(story);
    }

    function renderScrambleQuestion(story) {
        const c = getContainer();
        c.innerHTML = '';
        const isLast = state.scrambleIndex >= story.scramble.length;

        if (isLast) {
            finishMode(story, 'scramble');
            return;
        }

        const q = story.scramble[state.scrambleIndex];
        const shuffled = [...q.words].sort(() => Math.random() - 0.5);

        let zone = []; // current words in drop zone

        const wrap = document.createElement('div');
        wrap.className = 'scramble-container';

        const dotsHtml = story.scramble.map((_, i) => `
            <div class="karaoke-dot ${i < state.scrambleIndex ? 'done' : i === state.scrambleIndex ? 'active' : ''}"></div>
        `).join('');

        wrap.innerHTML = `
            <div class="karaoke-progress">${dotsHtml}</div>
            <div class="scramble-header-info">${story.emoji} ${story.title}</div>
            <div class="scramble-instruction">رتبي الكلمات لتكوّني جملة صحيحة 👇</div>
            <div class="scramble-legend">
                <div class="legend-item"><div class="legend-dot" style="background:#fdcb6e;"></div> فعل</div>
                <div class="legend-item"><div class="legend-dot" style="background:#74b9ff;"></div> اسم</div>
                <div class="legend-item"><div class="legend-dot" style="background:#a29bfe;"></div> صفة</div>
                <div class="legend-item"><div class="legend-dot" style="background:#fd79a8;"></div> حرف</div>
            </div>
            <div class="scramble-drop-zone" id="sr-drop-zone"></div>
            <div class="scramble-pool" id="sr-pool"></div>
            <button class="scramble-check-btn" id="sr-check-btn" disabled>✅ تحقق من إجابتكِ</button>
            <button class="sr-btn-secondary" id="sr-back-mode">← اختيار نشاط آخر</button>
        `;
        c.appendChild(wrap);

        // Render pool tiles
        const pool = document.getElementById('sr-pool');
        const dropZone = document.getElementById('sr-drop-zone');

        function renderPool() {
            pool.innerHTML = '';
            shuffled.forEach((wordObj, i) => {
                if (zone.some(z => z.idx === i)) return; // already in zone
                const tile = document.createElement('button');
                tile.className = `scramble-tile role-${wordObj.role}`;
                tile.textContent = wordObj.text;
                tile.dataset.idx = i;
                tile.addEventListener('click', () => {
                    zone.push({ idx: i, wordObj });
                    renderPool();
                    renderZone();
                    document.getElementById('sr-check-btn').disabled = zone.length === 0;
                });
                pool.appendChild(tile);
            });
        }

        function renderZone() {
            dropZone.innerHTML = '';
            zone.forEach((item, zi) => {
                const tile = document.createElement('button');
                tile.className = `scramble-tile role-${item.wordObj.role}`;
                tile.textContent = item.wordObj.text;
                tile.addEventListener('click', () => {
                    zone.splice(zi, 1);
                    renderPool();
                    renderZone();
                    document.getElementById('sr-check-btn').disabled = zone.length === 0;
                });
                dropZone.appendChild(tile);
            });
        }

        renderPool();

        document.getElementById('sr-check-btn').addEventListener('click', () => {
            const userAnswer = zone.map(z => z.wordObj.text).join(' ');
            // Normalize: remove extra spaces for comparison
            const normalize = s => s.replace(/\s+/g, ' ').trim();
            const correct = normalize(userAnswer) === normalize(q.correct);

            if (correct) {
                Utils.playSound('correct-sound');
                Utils.triggerConfetti();
                Utils.showToast('ممتاز! الجملة صحيحة! 🎊', 'success');
                _schedule(() => {
                    state.scrambleIndex++;
                    renderScrambleQuestion(story);
                }, 800);
            } else {
                Utils.playSound('wrong-sound');
                Utils.showToast('لم تكتمل الجملة. حاولي مرة أخرى! 💪');
                // Shake the drop zone
                dropZone.style.animation = 'none';
                dropZone.offsetHeight;
                dropZone.style.animation = '';
                dropZone.classList.add('drag-over');
                _schedule(() => dropZone.classList.remove('drag-over'), 600);
            }
        });

        document.getElementById('sr-back-mode').addEventListener('click', () => {
            stopSpeech();
            showModeSelector(story);
        });
    }

    // ====================================================
    //  MODE 3: WORD OF THE DAY
    // ====================================================
    function startWotd(story) {
        state.currentMode = 'wotd';
        state.vocabIndex = 0;
        renderWotdQuestion(story);
    }

    function renderWotdQuestion(story) {
        const c = getContainer();
        c.innerHTML = '';

        if (state.vocabIndex >= story.vocab.length) {
            finishMode(story, 'wotd');
            return;
        }

        const v = story.vocab[state.vocabIndex];
        const dotsHtml = story.vocab.map((_, i) => `
            <div class="wotd-dot ${i < state.vocabIndex ? 'done' : i === state.vocabIndex ? 'active' : ''}"></div>
        `).join('');

        const wrap = document.createElement('div');
        wrap.className = 'wotd-container';
        wrap.innerHTML = `
            <div class="wotd-progress-dots">${dotsHtml}</div>
            <div class="wotd-word-card" id="wotd-word-card" title="اضغطي لتسمعي الكلمة">
                <div class="wotd-arabic-word">${v.word}</div>
                <div class="wotd-listen-hint">🔊 اضغطي لتسمعي الكلمة</div>
            </div>
            <div class="wotd-question">أيُّ صورة تعني هذه الكلمة؟</div>
            <div class="wotd-options" id="wotd-options"></div>
            <button class="sr-btn-secondary" id="wotd-back">← اختيار نشاط آخر</button>
        `;
        c.appendChild(wrap);

        document.getElementById('wotd-word-card').addEventListener('click', () => {
            Utils.speakArabic(v.word);
        });

        const optContainer = document.getElementById('wotd-options');
        v.options.forEach((opt, i) => {
            const btn = document.createElement('button');
            btn.className = 'wotd-option';
            btn.innerHTML = `<span class="wotd-option-emoji">${opt.emoji}</span><span class="wotd-option-label">${opt.label}</span>`;
            btn.addEventListener('click', () => {
                const allBtns = document.querySelectorAll('.wotd-option');
                allBtns.forEach(b => b.style.pointerEvents = 'none');

                if (i === v.correct) {
                    btn.classList.add('correct');
                    Utils.playSound('correct-sound');
                    Utils.showToast(`🌟 "${v.word}" = ${v.meaning}`, 'success');
                    _schedule(() => {
                        state.vocabIndex++;
                        renderWotdQuestion(story);
                    }, 1200);
                } else {
                    btn.classList.add('wrong');
                    allBtns[v.correct].classList.add('correct');
                    Utils.playSound('wrong-sound');
                    _schedule(() => {
                        state.vocabIndex++;
                        renderWotdQuestion(story);
                    }, 1800);
                }
            });
            optContainer.appendChild(btn);
        });

        document.getElementById('wotd-back').addEventListener('click', () => showModeSelector(story));
    }

    // ====================================================
    //  FINISH MODE
    // ====================================================
    function finishMode(story, mode) {
        stopSpeech();
        const c = getContainer();
        c.innerHTML = '';

        const modeMessages = {
            karaoke: { emoji: '🎤', title: 'قارئة رائعة!', sub: 'أتقنتِ قراءة القصة بالكاراوكي!' },
            scramble: { emoji: '🧩', title: 'بطلة الجمل!', sub: 'رتبتِ جميع الجمل بشكل صحيح!' },
            wotd: { emoji: '🔠', title: 'كنزٌ من الكلمات!', sub: 'حفظتِ كلمات جديدة رائعة!' },
        };

        const msg = modeMessages[mode];
        const starsEarned = 3;
        const xp = 50;

        // Save progress
        const progress = getProgress();
        const prevStars = progress[`story_${story.id}_stars`] || 0;
        if (starsEarned > prevStars) progress[`story_${story.id}_stars`] = starsEarned;
        const nextStoryId = story.id + 1;
        if (!progress.highestStory || nextStoryId > progress.highestStory) {
            progress.highestStory = nextStoryId;
        }
        setProgress(progress);

        if (typeof app !== 'undefined' && app.addReward) app.addReward(starsEarned, xp);
        Utils.triggerConfetti();

        const wrap = document.createElement('div');
        wrap.className = 'sr-finish-panel';
        wrap.innerHTML = `
            <span class="sr-finish-emoji">${msg.emoji}</span>
            <div class="sr-finish-title">${msg.title}</div>
            <div class="sr-finish-sub">${msg.sub}</div>
            <div style="font-size: 2rem; margin: 10px 0;">${'⭐'.repeat(starsEarned)}</div>
            <div class="sr-finish-btns">
                <button class="sr-btn-primary" id="sr-try-another">🎯 نشاط آخر</button>
                <button class="sr-btn-secondary" id="sr-back-stories">📖 قصص أخرى</button>
            </div>
        `;
        c.appendChild(wrap);

        document.getElementById('sr-try-another').addEventListener('click', () => showModeSelector(story));
        document.getElementById('sr-back-stories').addEventListener('click', showLobby);
    }

    // ====================================================
    //  HELPERS
    // ====================================================
    function stopSpeech() {
        if (typeof window !== 'undefined' && window.speechSynthesis) {
            try { window.speechSynthesis.cancel(); } catch (e) {}
        }
        state.isSpeaking = false;
        state.utterance = null;
    }

    // ====================================================
    //  PUBLIC API
    // ====================================================
    function init() {
        cleanup();
        showLobby();
    }

    function cleanup() {
        _clearTimers();
        stopSpeech();
        // Remove any hanging overlay
        document.querySelectorAll('.comprehension-overlay').forEach(el => el.remove());
    }

    return { init, cleanup, _toggleKaraokeSpeech: toggleKaraokeSpeech, _getState: () => state };
})();
