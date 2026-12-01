/* ============================================================
   PROPHET STORIES — SEERAH NABAWIYYAH (PROPHET MUHAMMAD ﷺ)
   Interactive 10-Page Storybook with Real Human Audio & Quiz
   Specially crafted for Mirna (Grade 3)
   ============================================================ */

const ProphetStory = (() => {
    let containerEl = null;
    let audioObj = null;
    let isPlaying = false;
    let currentPage = 1; // 1 to 10 = story, 11 = quiz, 12 = results
    let fontSizeLevel = 1; // 0 = normal, 1 = large, 2 = extra large
    const fontSizes = ['1.25rem', '1.45rem', '1.7rem'];

    // Quiz State
    let quizCurrentIdx = 0;
    let quizScore = 0;
    let quizAnswered = false;

    // 10 Sequential Chapters
    const storyPages = [
        {
            id: 1,
            title: "المَوْلِدُ الْمُبَارَكُ وَالطُّفُولَةُ الْمَيْمُونَةُ",
            eyebrow: "المَحَطَّةُ الأُولَى: عَامُ الْفِيلِ",
            location: "مَكَّةُ الْمُكَرَّمَةُ",
            text: "وُلِدَ نَبِيُّنَا مُحَمَّدٌ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ فِي مَكَّةَ الْمُكَرَّمَةِ فِي عَامِ الْفِيلِ، يَتِيمَ الْأَبِ، فَأَشْرَقَتِ الدُّنْيَا بِمَوْلِدِهِ نُورًا وَبَرَكَةً. أَرْضَعَتْهُ أُمُّهُ آمِنَةُ، ثُمَّ اعْتَنَتْ بِهِ السَّيِّدَةُ حَلِيمَةُ السَّعْدِيَّةُ فِي بَادِيَةِ بَنِي سَعْدٍ، حَيْثُ نَشَأَ صَحِيحَ الْجِسْمِ، فَصِيحَ اللِّسَانِ، مَحْبُوبًا بَيْنَ النَّاسِ.",
            image: "images/prophets/mohammad/page_1.jpg",
            fallbackImage: "https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=1000&q=80",
            imageCaption: "شُرُوقُ الشَّمْسِ الْمُشْرِقِ فَوْقَ رِبَابِ مَكَّةَ الْمُكَرَّمَةِ وَجِبَالِهَا",
            audio: "audio/prophets/mohammad/page_1.mp3",
            wisdom: "مَوْلِدُ خَيْرِ الْبَشَرِ نُورٌ وَهِدَايَةٌ لِلْعَالَمِينَ جَمِيعًا",
            wisdomTrait: "نُورُ الهِدَايَةِ"
        },
        {
            id: 2,
            title: "رِعَايَةُ الْجَدِّ وَالْعَمِّ وَرَعْيُ الْأَغْنَامِ",
            eyebrow: "المَحَطَّةُ الثَّانِيَةُ: فِي بَادِيَةِ مَكَّةَ",
            location: "شِعَابُ مَكَّةَ وَبَادِيَتُهَا",
            text: "عَاشَ النَّبِيُّ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ طُفُولَتَهُ فِي رِعَايَةِ جَدِّهِ عَبْدِ الْمُطَّلِبِ، ثُمَّ كَفَلَهُ عَمُّهُ أَبُو طَالِبٍ وَأَحَبَّهُ حُبًّا شَدِيدًا. وَفِي صِبَاهُ، رَعَى مُحَمَّدٌ الْأَغْنَامَ لِأَهْلِ مَكَّةَ، فَتَعَلَّمَ الصَّبْرَ، وَالرَّحْمَةَ، وَالتَّأَمُّلَ فِي بَدِيعِ خَلْقِ اللهِ وَعَظَمَتِهِ.",
            image: "images/prophets/mohammad/page_2.jpg",
            fallbackImage: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1000&q=80",
            imageCaption: "سُكُونُ الْبَادِيَةِ وَرَعْيُ الْأَغْنَامِ حَيْثُ تَعَلَّمَ الصَّبْرَ وَالتَّأَمُّلَ",
            audio: "audio/prophets/mohammad/page_2.mp3",
            wisdom: "الْعَمَلُ الشَّرِيفُ يُرَبِّي النَّفْسَ عَلَى التَّوَاضُعِ وَالرَّحْمَةِ",
            wisdomTrait: "الصَّبْرُ وَالتَّوَاضُعُ"
        },
        {
            id: 3,
            title: "الصَّادِقُ الْأَمِينُ وَتِجَارَةُ الشَّامِ",
            eyebrow: "المَحَطَّةُ الثَّالِثَةُ: شَبَابُ النَّبِيِّ ﷺ",
            location: "قَوَافِلُ التِّجَارَةِ",
            text: "عُرِفَ النَّبِيُّ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ فِي شَبَابِهِ بِحُسْنِ الْأَخْلَاقِ وَالْأَمَانَةِ، فَلَقَّبَهُ أَهْلُ مَكَّةَ بِـ \"الصَّادِقِ الْأَمِينِ\". وَلَمَّا رَأَتِ السَّيِّدَةُ خَدِيجَةُ رَضِيَ اللهُ عَنْهَا صِدْقَهُ وَإِخْلَاصَهُ فِي التِّجَارَةِ، تَزَوَّجَتْهُ، فَكَانَتْ لَهُ خَيْرَ سَنَدٍ وَعَوْنٍ فِي حَيَاتِهِ.",
            image: "images/prophets/mohammad/page_3.jpg",
            fallbackImage: "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1000&q=80",
            imageCaption: "طَرِيقُ الْقَوَافِلِ التِّجَارِيَّةِ فِي الصَّحْرَاءِ الْعَرَبِيَّةِ الْقَدِيمَةِ",
            audio: "audio/prophets/mohammad/page_3.mp3",
            wisdom: "الصِّدْقُ وَالْأَمَانَةُ هُمَا أَعْظَمُ تَاجٍ يَتَحَلَّى بِهِ الْمُسْلِمُ",
            wisdomTrait: "الصِّدْقُ وَالأَمَانَةُ"
        },
        {
            id: 4,
            title: "حِكْمَةُ وَضْعِ الْحَجَرِ الْأَسْوَدِ فِي الْكَعْبَةِ",
            eyebrow: "المَحَطَّةُ الرَّابِعَةُ: بِنَاءُ الْكَعْبَةِ",
            location: "الْكَعْبَةُ الْمُشَرَّفَةُ",
            text: "عِنْدَمَا أَعَادَتْ قُرَيْشٌ بِنَاءَ الْكَعْبَةِ، اخْتَلَفَتِ الْقَبَائِلُ فِي مَنْ يَنَالُ شَرَفَ وَضْعِ الْحَجَرِ الْأَسْوَدِ فِي مَكَانِهِ، فَحَكَّمُوا أَوَّلَ دَاخِلٍ، فَكَانَ مُحَمَّدًا. فَوَضَعَ الْحَجَرَ فِي ثَوْبٍ، وَأَمَرَ رُؤَسَاءَ الْقَبَائِلِ أَنْ يَحْمِلُوهُ مَعًا، فَسَلِمَ الْجَمِيعُ بِحِكْمَتِهِ الْعَظِيمَةِ.",
            image: "images/prophets/mohammad/page_4.jpg",
            fallbackImage: "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=1000&q=80",
            imageCaption: "الْكَعْبَةُ الْمُشَرَّفَةُ بَيْتُ اللهِ الْحَرَامِ فِي قَلْبِ مَكَّةَ",
            audio: "audio/prophets/mohammad/page_4.mp3",
            wisdom: "الْحِكْمَةُ وَالْعَدْلُ يَنْشُرَانِ السَّلَامَ وَيَحْقِنَانِ الدِّمَاءَ",
            wisdomTrait: "الْحِكْمَةُ وَالعَدْلُ"
        },
        {
            id: 5,
            title: "غَارُ حِرَاءَ وَنُزُولُ الْوَحْيِ الْأَوَّلِ",
            eyebrow: "المَحَطَّةُ الخَامِسَةُ: بِدَايَةُ الرِّسَالَةِ",
            location: "جَبَلُ النُّورِ بِمَكَّةَ",
            text: "كَانَ النَّبِيُّ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ يَخْلُو بِنَفْسِهِ فِي غَارِ حِرَاءَ يَتَعَبَّدُ وَيَتَفَكَّرُ فِي خَلْقِ السَّمَاوَاتِ وَالْأَرْضِ. وَفِي شَهْرِ رَمَضَانَ، نَزَلَ عَلَيْهِ جِبْرِيلُ عَلَيْهِ السَّلَامُ بِأَوَّلِ آيَاتِ الْقُرْآنِ الْكَرِيمِ: \"اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ\"، لِيَبْدَأَ نُورُ الرِّسَالَةِ الْإِلَهِيَّةِ.",
            image: "images/prophets/mohammad/page_5.jpg",
            fallbackImage: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1000&q=80",
            imageCaption: "جَبَلُ النُّورِ حَيْثُ غَارُ حِرَاءَ وَأَوَّلُ إِشْرَاقَةٍ لِلْوَحْيِ الْكَرِيمِ",
            audio: "audio/prophets/mohammad/page_5.mp3",
            wisdom: "الْقِرَاءَةُ وَالتَّعَلُّمُ هُمَا مِفْتَاحُ النُّورِ وَسَبِيلُ الرِّفْعَةِ",
            wisdomTrait: "طَلَبُ العِلْمِ"
        },
        {
            id: 6,
            title: "الدَّعْوَةُ إِلَى اللهِ وَالصَّبْرُ الْجَمِيلُ",
            eyebrow: "المَحَطَّةُ السَّادِسَةُ: دَارُ الْأَرْقَمِ",
            location: "مَكَّةُ الْمُكَرَّمَةُ",
            text: "بَدَأَ النَّبِيُّ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ يَدْعُو النَّاسَ إِلَى تَوْحِيدِ اللهِ وَتَرْكِ عِبَادَةِ الْأَصْنَامِ، فَبَدَأَ سِرًّا ثُمَّ جَهَرَ بِالدَّعْوَةِ. وَرَغْمَ إِيذَاءِ قُرَيْشٍ وَمُعَارَضَتِهِمْ، صَبَرَ النَّبِيُّ صَبْرًا جَمِيلًا، وَكَانَ يَدْعُو لَهُمْ بِالْهِدَايَةِ، وَيَجْتَمِعُ بِأَصْحَابِهِ لِيُعَلِّمَهُمُ الْقُرْآنَ وَالْأَخْلَاقَ.",
            image: "images/prophets/mohammad/page_6.jpg",
            fallbackImage: "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=1000&q=80",
            imageCaption: "آيَاتُ الْقُرْآنِ الْكَرِيمِ تَنْتَشِرُ نُورًا وَهِدَايَةً فِي الْقُلُوبِ",
            audio: "audio/prophets/mohammad/page_6.mp3",
            wisdom: "الصَّبْرُ عَلَى الْمَصَاعِبِ وَالثَّبَاتُ عَلَى الْحَقِّ سَبِيلُ الْفَوْزِ",
            wisdomTrait: "الصَّبْرُ عَلَى الحَقِّ"
        },
        {
            id: 7,
            title: "رِحْلَةُ الْإِسْرَاءِ وَالْمِعْرَاجِ الْمُعْجِزَةُ",
            eyebrow: "المَحَطَّةُ السَّابِعَةُ: فَرْضُ الصَّلَوَاتِ الْخَمْسِ",
            location: "مِنْ مَكَّةَ إِلَى بَيْتِ الْمَقْدِسِ",
            text: "تَكْرِيمًا لِلنَّبِيِّ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ بَعْدَ عَامِ الْحُزْنِ، أَسْرَى اللهُ بِهِ لَيْلًا مِنَ الْمَسْجِدِ الْحَرَامِ بِمَكَّةَ إِلَى الْمَسْجِدِ الْأَقْصَى، ثُمَّ عَرَجَ بِهِ إِلَى السَّمَاوَاتِ الْعُلَا. وَهُنَاكَ فَرَضَ اللهُ عَلَى الْمُسْلِمِينَ الصَّلَوَاتِ الْخَمْسَ، لِتَكُونَ صِلَةً يَوْمِيَّةً بَيْنَ الْعَبْدِ وَرَبِّهِ الرَّحِيمِ.",
            image: "images/prophets/mohammad/page_7.jpg",
            fallbackImage: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80",
            imageCaption: "الْمَسْجِدُ الْأَقْصَى الْمُبَارَكُ مَسْرَى نَبِيِّنَا مُحَمَّدٍ ﷺ",
            audio: "audio/prophets/mohammad/page_7.mp3",
            wisdom: "الصَّلَاةُ هِيَ مِعْرَاجُ الْمُؤْمِنِ وَنُورُ قَلْبِهِ وَصِلَتُهُ بِرَبِّهِ",
            wisdomTrait: "تَعْظِيمُ الصَّلَاةِ"
        },
        {
            id: 8,
            title: "الْهِجْرَةُ الْمُبَارَكَةُ وَبِنَاءُ الْمَسْجِدِ النَّبَوِيِّ",
            eyebrow: "المَحَطَّةُ الثَّامِنَةُ: يَثْرِبُ (طَيْبَةُ الطَّيِّبَةُ)",
            location: "الْمَدِينَةُ الْمُنَوَّرَةُ",
            text: "أَذِنَ اللهُ لِلنَّبِيِّ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ بِالْهِجْرَةِ، فَخَرَجَ مَعَ صَاحِبِهِ أَبِي بَكْرٍ الصِّدِّيقِ إِلَى الْمَدِينَةِ الْمُنَوَّرَةِ. اسْتَقْبَلَهُمْ أَهْلُ الْمَدِينَةِ بِالْفَرَحِ وَالْأَنَاشِيدِ، فَبَنَى فِيهَا مَسْجِدَهُ الشَّرِيفَ، وَآخَى بَيْنَ الْمُهَاجِرِينَ وَالْأَنْصَارِ فِي أَعْظَمِ صُورَةٍ لِلْمَحَبَّةِ وَالتَّعَاوُنِ.",
            image: "images/prophets/mohammad/page_8.jpg",
            fallbackImage: "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?auto=format&fit=crop&w=1000&q=80",
            imageCaption: "الْمَسْجِدُ النَّبَوِيُّ الشَّرِيفُ فِي الْمَدِينَةِ الْمُنَوَّرَةِ",
            audio: "audio/prophets/mohammad/page_8.mp3",
            wisdom: "التَّعَاوُنُ وَالْمُؤَاخَاةُ هُمَا أَسَاسُ الْمُجْتَمَعِ الْمُتَحَابِّ الْقَوِيِّ",
            wisdomTrait: "الأُخُوَّةُ وَالمَحَبَّةُ"
        },
        {
            id: 9,
            title: "أَخْلَاقُ الرَّحْمَةِ وَالْعَفْوُ عِنْدَ فَتْحِ مَكَّةَ",
            eyebrow: "المَحَطَّةُ التَّاسِعَةُ: فَتْحُ مَكَّةَ سِلْمًا",
            location: "مَكَّةُ الْمُكَرَّمَةُ",
            text: "كَانَ النَّبِيُّ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ رَحِيمًا بِالصَّغِيرِ وَالْكَبِيرِ، عَطُوفًا عَلَى الْيَتِيمِ وَالْحَيَوَانِ. وَعِنْدَمَا فَتَحَ مَكَّةَ مُنْتَصِرًا، قَابَلَ الَّذِينَ آذَوْهُ بِالْعَفْوِ الْكَرِيمِ، وَقَالَ لَهُمْ: \"اذْهَبُوا فَأَنْتُمُ الطُّلَقَاءُ\"، فَضَرَبَ أَعْظَمَ مَثَلٍ فِي التَّسَامُحِ وَالرَّحْمَةِ.",
            image: "images/prophets/mohammad/page_9.jpg",
            fallbackImage: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1000&q=80",
            imageCaption: "دُخُولُ مَكَّةَ الْمُكَرَّمَةِ بِالسَّلَامِ وَالْعَفْوِ عَنِ الْجَمِيعِ",
            audio: "audio/prophets/mohammad/page_9.mp3",
            wisdom: "الْعَفْوُ عِنْدَ الْمَقْدِرَةِ مِنْ شِيَمِ الْأَنْبِيَاءِ وَالْعُظَمَاءِ",
            wisdomTrait: "العَفْوُ وَالتَّسَامُحُ"
        },
        {
            id: 10,
            title: "حَجَّةُ الْوَدَاعِ وَتَمَامُ الرِّسَالَةِ الْمُحَمَّدِيَّةِ",
            eyebrow: "المَحَطَّةُ العَاشِرَةُ: تَمَامُ النِّعْمَةِ",
            location: "جَبَلُ عَرَفَاتٍ بِمَكَّةَ",
            text: "فِي السَّنَةِ الْعَاشِرَةِ لِلْهِجْرَةِ، حَجَّ النَّبِيُّ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ حَجَّةَ الْوَدَاعِ، وَوَقَفَ فِي عَرَفَاتٍ يُوصِي أُمَّتَهُ بِحُقُوقِ النَّاسِ، وَالرِّفْقِ بِالنِّسَاءِ، وَالِاعْتِصَامِ بِكِتَابِ اللهِ. وَنَزَلَتِ الْآيَةُ الْكَرِيمَةُ: \"الْيَوْمَ أَكْمَلْتُ لَكُمْ دِينَكُمْ\"، فَتَرَكَنَا عَلَى الْمَحَجَّةِ الْبَيْضَاءِ، فَصَلَوَاتُ رَبِّي وَسَلَامُهُ عَلَيْهِ.",
            image: "images/prophets/mohammad/page_10.jpg",
            fallbackImage: "https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?auto=format&fit=crop&w=1000&q=80",
            imageCaption: "جَبَلُ الرَّحْمَةِ فِي صَعِيدِ عَرَفَاتٍ الطَّاهِرِ",
            audio: "audio/prophets/mohammad/page_10.mp3",
            wisdom: "رِسَالَةُ الْإِسْلَامِ رَحْمَةٌ لِلْعَالَمِينَ وَدُسْتُورٌ لِلْخَيْرِ وَالسَّلَامِ",
            wisdomTrait: "رَحْمَةٌ لِلعَالَمِينَ"
        }
    ];

    // Comprehension Quiz Questions (10 questions covering all chapters)
    const quizQuestions = [
        {
            q: "أَيْنَ وُلِدَ نَبِيُّنَا مُحَمَّدٌ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ؟",
            options: [
                "فِي مَكَّةَ الْمُكَرَّمَةِ",
                "فِي الْمَدِينَةِ الْمُنَوَّرَةِ",
                "فِي الْقُدْسِ الشَّرِيفِ",
                "فِي الطَّائِفِ"
            ],
            correct: 0,
            feedback: "مُمْتَازَةٌ يَا مِيرْنَا! وُلِدَ النَّبِيُّ ﷺ فِي مَكَّةَ الْمُكَرَّمَةِ فِي عَامِ الْفِيلِ. 🌟"
        },
        {
            q: "مَنْ هِيَ الْمُرْضِعَةُ الطَّيِّبَةُ الَّتِي اعْتَنَتْ بِالنَّبِيِّ ﷺ فِي طُفُولَتِهِ بِبَادِيَةِ بَنِي سَعْدٍ؟",
            options: [
                "أَسْمَاءُ بِنْتُ أَبِي بَكْرٍ",
                "حَلِيمَةُ السَّعْدِيَّةُ",
                "خَدِيجَةُ بِنْتُ خُوَيْلِدٍ",
                "فَاطِمَةُ الزَّهْرَاءُ"
            ],
            correct: 1,
            feedback: "أَحْسَنْتِ يَا بَطَلَةُ! حَلِيمَةُ السَّعْدِيَّةُ رَضِيَ اللهُ عَنْهَا نَالَتْ بَرَكَةَ رِعَايَةِ النَّبِيِّ ﷺ. 💖"
        },
        {
            q: "بِمَ كَانَ أَهْلُ مَكَّةَ يُلَقِّبُونَ النَّبِيَّ ﷺ فِي شَبَابِهِ لِصِدْقِهِ وَأَمَانَتِهِ؟",
            options: [
                "الشَّاعِرُ الْفَصِيحُ",
                "التَّاجِرُ الْكَبِيرُ",
                "الصَّادِقُ الْأَمِينُ",
                "الْقَائِدُ الْعَظِيمُ"
            ],
            correct: 2,
            feedback: "رَائِعَةٌ جِدًّا! كَانَ أَهْلُ مَكَّةَ يَأْتَمِنُونَهُ عَلَى أَمْوَالِهِمْ وَيُلَقِّبُونَهُ بِـ 'الصَّادِقِ الْأَمِينِ'. 💎"
        },
        {
            q: "مَا هُوَ الْحَجَرُ الْمُبَارَكُ الَّذِي وَضَعَهُ النَّبِيُّ ﷺ بِحِكْمَةٍ فِي الْكَعْبَةِ الْمُشَرَّفَةِ؟",
            options: [
                "الْحَجَرُ الْأَسْوَدُ",
                "حَجَرُ إِسْمَاعِيلَ",
                "حَجَرُ الْيَمَنِ",
                "حَجَرُ الصَّفَا"
            ],
            correct: 0,
            feedback: "إِجَابَةٌ ذَكِيَّةٌ! وَضَعَ ﷺ الْحَجَرَ الْأَسْوَدَ فِي ثَوْبٍ لِتَشْتَرِكَ كُلُّ الْقَبَائِلِ فِي حَمْلِهِ. 🕋"
        },
        {
            q: "مَا هِيَ أَوَّلُ كَلِمَةٍ نَزَلَ بِهَا جِبْرِيلُ عَلَيْهِ السَّلَامُ عَلَى النَّبِيِّ ﷺ فِي غَارِ حِرَاءَ؟",
            options: [
                "اسْمَعْ",
                "اكْتُبْ",
                "سَبِّحْ",
                "اقْرَأْ"
            ],
            correct: 3,
            feedback: "مَا شَاءَ اللهُ! أَوَّلُ كَلِمَةٍ كَانَتْ: 'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ'. 📖"
        },
        {
            q: "أَيْنَ كَانَ يَجْتَمِعُ النَّبِيُّ ﷺ بِأَصْحَابِهِ سِرًّا فِي بِدَايَةِ الدَّعْوَةِ لِيُعَلِّمَهُمُ الْقُرْآنَ؟",
            options: [
                "فِي دَارِ الْأَرْقَمِ بْنِ أَبِي الْأَرْقَمِ",
                "فِي سُوقِ عُكَاظٍ",
                "عِنْدَ جَبَلِ أُحُدٍ",
                "فِي قَصْرِ الْحَاكِمِ"
            ],
            correct: 0,
            feedback: "مُمْتَازَةٌ! دَارُ الْأَرْقَمِ كَانَتْ أَوَّلَ مَدْرَسَةٍ فِي الْإِسْلَامِ لِتَعَلُّمِ الْإِيمَانِ وَالْقُرْآنِ. 🏛️"
        },
        {
            q: "إِلَى أَيِّ مَسْجِدٍ مُبَارَكٍ أُسْرِيَ بِالنَّبِيِّ ﷺ لَيْلًا مِنَ الْمَسْجِدِ الْحَرَامِ؟",
            options: [
                "مَسْجِدُ قُبَاءٍ",
                "الْمَسْجِدُ الْأَقْصَى الْمُبَارَكُ",
                "مَسْجِدُ الْقِبْلَتَيْنِ",
                "مَسْجِدُ الْبَصْرَةِ"
            ],
            correct: 1,
            feedback: "أَحْسَنْتِ يَا مِيرْنَا! أُسْرِيَ بِهِ ﷺ إِلَى الْمَسْجِدِ الْأَقْصَى فِي الْقُدْسِ الشَّرِيفِ ثُمَّ عُرِجَ بِهِ إِلَى السَّمَاوَاتِ. 🌙"
        },
        {
            q: "مَنْ هُوَ الصَّاحِبُ الْجَلِيلُ الَّذِي رَافَقَ النَّبِيَّ ﷺ فِي رِحْلَةِ الْهِجْرَةِ إِلَى الْمَدِينَةِ الْمُنَوَّرَةِ؟",
            options: [
                "عُمَرُ بْنُ الْخَطَّابِ رَضِيَ اللهُ عَنْهُ",
                "عُثْمَانُ بْنُ عَفَّانَ رَضِيَ اللهُ عَنْهُ",
                "أَبُو بَكْرٍ الصِّدِّيقُ رَضِيَ اللهُ عَنْهُ",
                "عَلِيُّ بْنُ أَبِي طَالِبٍ رَضِيَ اللهُ عَنْهُ"
            ],
            correct: 2,
            feedback: "إِجَابَةٌ رَائِعَةٌ! أَبُو بَكْرٍ الصِّدِّيقُ رَضِيَ اللهُ عَنْهُ كَانَ رَفِيقَ النَّبِيِّ ﷺ فِي الْغَارِ وَطَرِيقِ الْهِجْرَةِ. 🐪"
        },
        {
            q: "مَاذَا قَالَ النَّبِيُّ ﷺ لِأَهْلِ مَكَّةَ عِنْدَمَا فَتَحَهَا مُعْلِنًا عَفْوَهُ الْكَرِيمَ؟",
            options: [
                "\"اذْهَبُوا فَأَنْتُمُ الطُّلَقَاءُ\"",
                "\"الْيَوْمُ يَوْمُ الْحَرْبِ\"",
                "\"لَا صُلْحَ بَيْنَنَا الْيَوْمَ\"",
                "\"ارْحَلُوا عَنْ مَكَّةَ\""
            ],
            correct: 0,
            feedback: "مَا شَاءَ اللهُ! قَالَ لَهُمْ: 'اذْهَبُوا فَأَنْتُمُ الطُّلَقَاءُ' فِي أَعْظَمِ مَشْهَدٍ لِلْعَفْوِ. 💖"
        },
        {
            q: "عَلَى أَيِّ جَبَلٍ طَاهِرٍ وَقَفَ النَّبِيُّ ﷺ فِي حَجَّةِ الْوَدَاعِ لِيُوصِيَ أُمَّتَهُ؟",
            options: [
                "جَبَلُ ثَوْرٍ",
                "جَبَلُ عَرَفَاتٍ",
                "جَبَلُ أُحُدٍ",
                "جَبَلُ النُّورِ"
            ],
            correct: 1,
            feedback: "مُمْتَازَةٌ يَا بَطَلَةَ الْإِسْلَامِ! وَقَفَ ﷺ بِعَرَفَاتٍ وَأَوْصَى بِحُقُوقِ النَّاسِ وَالرِّفْقِ وَالْوَحْدَةِ. 🕌"
        }
    ];

    // Initialize View
    function init(container, initialPage = 1) {
        containerEl = container;
        currentPage = (initialPage >= 1 && initialPage <= 12) ? initialPage : 1;
        fontSizeLevel = 1;
        quizCurrentIdx = 0;
        quizScore = 0;
        quizAnswered = false;
        render();
    }

    // Main Render Controller
    function render() {
        if (!containerEl) return;
        stopAudio();

        if (currentPage >= 1 && currentPage <= 10) {
            renderStoryPage(currentPage);
        } else if (currentPage === 11) {
            renderQuizPage();
        } else if (currentPage === 12) {
            renderResultsPage();
        }
    }

    // Render a Storybook Chapter (1-10)
    function renderStoryPage(pageNum) {
        const page = storyPages[pageNum - 1];
        const progressPct = ((pageNum - 1) / 10) * 100;
        const currentFontSize = fontSizes[fontSizeLevel];

        let dotsHtml = '';
        for (let i = 1; i <= 10; i++) {
            const isCompleted = i < pageNum;
            const isActive = i === pageNum;
            const cls = isActive ? 'active' : (isCompleted ? 'completed' : '');
            dotsHtml += `
                <button class="ps-dot-btn ${cls}" onclick="ProphetStory.goToPage(${i})" title="المحطة ${i}" aria-label="الصفحة ${i}">
                    ${isCompleted ? '✓' : i}
                </button>
            `;
        }
        // Quiz Dot at the end
        dotsHtml += `
            <button class="ps-dot-btn quiz-dot ${pageNum === 11 ? 'active' : ''}" onclick="ProphetStory.startQuiz()" title="اختبار الفهم" aria-label="اختبار الفهم">
                🏆
            </button>
        `;

        containerEl.innerHTML = `
            <div class="prophet-story-wrapper">
                <!-- Top Header -->
                <header class="ps-header">
                    <div class="ps-header-top">
                        <div class="ps-badge-group">
                            <span class="ps-badge">🌙 قَصَصُ الْأَنْبِيَاءِ</span>
                            <span class="ps-badge ps-human-voice-badge">🎙️ قَارِئٌ حَقِيقِيٌّ بَصَوْتٍ بَشَرِيٍّ</span>
                        </div>
                        <div class="ps-font-scaler">
                            <span style="font-size:0.85rem;color:rgba(255,255,255,0.8);margin-left:4px;">حجم الخط:</span>
                            <button class="ps-font-btn" onclick="ProphetStory.scaleFont(-1)" title="تصغير الخط">A-</button>
                            <button class="ps-font-btn" onclick="ProphetStory.scaleFont(1)" title="تكبير الخط">A+</button>
                        </div>
                    </div>
                    <div class="ps-title-box">
                        <h1><span>سِيرَةُ نَبِيِّنَا مُحَمَّدٍ</span> <span style="font-size:1.6rem;color:var(--ps-gold-primary);">ﷺ</span></h1>
                        <p>رِحْلَةٌ مُمْتِعَةٌ فِي ١٠ مَحَطَّاتٍ مُبَارَكَةٍ مَعَ الصَّوْتِ الْحَقِيقِيِّ وَاخْتِبَارِ الْفَهْمِ لِمِيرْنَا</p>
                    </div>
                </header>

                <!-- Progress Bar & Dots -->
                <div class="ps-progress-container">
                    <div class="ps-progress-header">
                        <span>المَحَطَّةُ ${pageNum} مِنْ ١٠: ${page.eyebrow}</span>
                        <span>${Math.round((pageNum / 10) * 100)}% مُكْتَمِل</span>
                    </div>
                    <div class="ps-track-bar">
                        <div class="ps-track-fill" style="width: ${(pageNum / 10) * 100}%;"></div>
                    </div>
                    <div class="ps-step-dots">
                        ${dotsHtml}
                    </div>
                </div>

                <!-- Story Page Card -->
                <main class="ps-story-card">
                    <!-- Image Visual Column -->
                    <div class="ps-visual-col">
                        <img 
                            src="${page.image}" 
                            alt="${page.title}" 
                            class="ps-page-image" 
                            onerror="this.onerror=null; this.src='${page.fallbackImage}';"
                            loading="eager"
                        >
                        <div class="ps-image-overlay">
                            <span class="ps-location-pill">📍 ${page.location}</span>
                            <p class="ps-image-caption">${page.imageCaption}</p>
                        </div>
                    </div>

                    <!-- Content & Audio Column -->
                    <div class="ps-content-col">
                        <div>
                            <div class="ps-chapter-header">
                                <div class="ps-chapter-eyebrow">
                                    <span class="ps-chapter-number">${page.eyebrow}</span>
                                    <span class="ps-page-badge">صفحة ${pageNum} / ١٠</span>
                                </div>
                                <h2 class="ps-chapter-title">${page.title}</h2>
                            </div>

                            <!-- Narrative Text -->
                            <div class="ps-narrative-box">
                                <p class="ps-narrative-text" id="story-narrative-text" style="font-size: ${currentFontSize};">
                                    ${page.text}
                                </p>
                            </div>

                            <!-- Audio Player Card -->
                            <div class="ps-audio-player-card" id="ps-audio-card">
                                <div class="ps-audio-meta">
                                    <span class="ps-audio-label">
                                        <span>🎧</span> <strong>استمعي إلى قراءة الصفحة:</strong>
                                    </span>
                                    <span class="ps-voice-indicator">صوت بشري نديّ ✨</span>
                                </div>
                                <div class="ps-audio-controls-row">
                                    <button class="ps-play-btn" id="ps-play-toggle-btn" onclick="ProphetStory.togglePlay()" aria-label="تشغيل الصوت">
                                        ▶
                                    </button>
                                    <div class="ps-audio-track-info">
                                        <div class="ps-waveform-bars" id="ps-waveform">
                                            <div class="ps-wave-bar" style="height: 6px;"></div>
                                            <div class="ps-wave-bar" style="height: 14px;"></div>
                                            <div class="ps-wave-bar" style="height: 8px;"></div>
                                            <div class="ps-wave-bar" style="height: 20px;"></div>
                                            <div class="ps-wave-bar" style="height: 12px;"></div>
                                            <div class="ps-wave-bar" style="height: 18px;"></div>
                                            <div class="ps-wave-bar" style="height: 9px;"></div>
                                            <div class="ps-wave-bar" style="height: 22px;"></div>
                                            <div class="ps-wave-bar" style="height: 15px;"></div>
                                            <div class="ps-wave-bar" style="height: 7px;"></div>
                                            <div class="ps-wave-bar" style="height: 16px;"></div>
                                            <div class="ps-wave-bar" style="height: 10px;"></div>
                                        </div>
                                        <div class="ps-audio-time-row">
                                            <span id="ps-current-time">0:00</span>
                                            <span id="ps-audio-status">اضغطي للبدء</span>
                                            <span id="ps-total-duration">--:--</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Wisdom Card -->
                            <div class="ps-wisdom-card">
                                <div class="ps-wisdom-icon">💎</div>
                                <div class="ps-wisdom-body">
                                    <span class="ps-wisdom-label">خُلق نبوي كريم · ${page.wisdomTrait}</span>
                                    <p class="ps-wisdom-text">«${page.wisdom}»</p>
                                </div>
                            </div>
                        </div>

                        <!-- Navigation Bar -->
                        <div class="ps-nav-bar" style="margin-top: 24px;">
                            <button class="ps-nav-btn ps-prev-btn" onclick="ProphetStory.prevPage()" ${pageNum === 1 ? 'disabled' : ''}>
                                <span>←</span> المحطة السابقة
                            </button>
                            ${pageNum < 10 ? `
                                <button class="ps-nav-btn ps-next-btn" onclick="ProphetStory.nextPage()">
                                    المحطة التالية (${pageNum + 1}) <span>→</span>
                                </button>
                            ` : `
                                <button class="ps-nav-btn ps-quiz-launch-btn" onclick="ProphetStory.startQuiz()">
                                    🏆 بدء اختبار الفهم والمحبة <span>★</span>
                                </button>
                            `}
                        </div>
                    </div>
                </main>
            </div>
        `;

        // Scroll into view gently
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Audio Playback Controller
    function togglePlay() {
        const page = storyPages[currentPage - 1];
        if (!page) return;

        const playBtn = document.getElementById('ps-play-toggle-btn');
        const audioCard = document.getElementById('ps-audio-card');
        const statusSpan = document.getElementById('ps-audio-status');
        const currTimeSpan = document.getElementById('ps-current-time');
        const totalDurationSpan = document.getElementById('ps-total-duration');

        if (isPlaying && audioObj) {
            audioObj.pause();
            isPlaying = false;
            if (playBtn) {
                playBtn.innerHTML = '▶';
                playBtn.classList.remove('playing');
            }
            if (audioCard) audioCard.classList.remove('active-playback');
            if (statusSpan) statusSpan.textContent = 'إيقاف مؤقت';
            return;
        }

        // Initialize audio if not created or changed
        if (!audioObj || audioObj.src.indexOf(page.audio) === -1) {
            if (audioObj) {
                audioObj.pause();
                audioObj = null;
            }
            audioObj = new Audio(page.audio);

            audioObj.addEventListener('loadedmetadata', () => {
                if (totalDurationSpan) {
                    totalDurationSpan.textContent = formatTime(audioObj.duration);
                }
            });

            audioObj.addEventListener('timeupdate', () => {
                if (currTimeSpan && audioObj) {
                    currTimeSpan.textContent = formatTime(audioObj.currentTime);
                }
            });

            audioObj.addEventListener('ended', () => {
                isPlaying = false;
                if (playBtn) {
                    playBtn.innerHTML = '▶';
                    playBtn.classList.remove('playing');
                }
                if (audioCard) audioCard.classList.remove('active-playback');
                if (statusSpan) statusSpan.textContent = 'اكتملت القراءة 🌟';
            });

            audioObj.addEventListener('error', (e) => {
                console.warn('Audio playback error, falling back to local synthesis:', e);
                isPlaying = false;
                if (typeof Utils !== 'undefined' && typeof Utils.speakArabic === 'function') {
                    isPlaying = true;
                    if (playBtn) {
                        playBtn.innerHTML = '⏸';
                        playBtn.classList.add('playing');
                    }
                    if (audioCard) audioCard.classList.add('active-playback');
                    if (statusSpan) statusSpan.textContent = 'قراءة صوتية تلقائية 🔊';
                    Utils.speakArabic(page.text, {
                        rate: 0.85,
                        onEnd: () => {
                            isPlaying = false;
                            if (playBtn) {
                                playBtn.innerHTML = '▶';
                                playBtn.classList.remove('playing');
                            }
                            if (audioCard) audioCard.classList.remove('active-playback');
                            if (statusSpan) statusSpan.textContent = 'اكتملت القراءة 🌟';
                        }
                    });
                } else {
                    if (playBtn) {
                        playBtn.innerHTML = '▶';
                        playBtn.classList.remove('playing');
                    }
                    if (statusSpan) statusSpan.textContent = 'اضغطي للتجربة مجددًا';
                }
            });
        }

        audioObj.play().then(() => {
            isPlaying = true;
            if (playBtn) {
                playBtn.innerHTML = '⏸';
                playBtn.classList.add('playing');
            }
            if (audioCard) audioCard.classList.add('active-playback');
            if (statusSpan) statusSpan.textContent = 'صوت القارئ يعمل 🎙️';
        }).catch((err) => {
            console.warn('Play prevented or error:', err);
            isPlaying = false;
            if (playBtn) playBtn.innerHTML = '▶';
            if (statusSpan) statusSpan.textContent = 'اضغطي للتجربة مجددًا';
        });
    }

    function stopAudio() {
        if (audioObj) {
            try {
                audioObj.pause();
                audioObj.currentTime = 0;
            } catch (e) {}
            audioObj = null;
        }
        if (typeof Utils !== 'undefined' && typeof Utils.stopSpeech === 'function') {
            Utils.stopSpeech();
        } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            try { window.speechSynthesis.cancel(); } catch (e) {}
        }
        isPlaying = false;
    }

    function formatTime(seconds) {
        if (isNaN(seconds) || seconds < 0) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }

    // Font Scaling
    function scaleFont(delta) {
        fontSizeLevel = Math.max(0, Math.min(2, fontSizeLevel + delta));
        const narrativeEl = document.getElementById('story-narrative-text');
        if (narrativeEl) {
            narrativeEl.style.fontSize = fontSizes[fontSizeLevel];
        }
    }

    // Page Navigation
    function nextPage() {
        if (currentPage < 10) {
            currentPage++;
            render();
        } else if (currentPage === 10) {
            startQuiz();
        }
    }

    function prevPage() {
        if (currentPage > 1) {
            currentPage--;
            render();
        }
    }

    function goToPage(n) {
        if (n >= 1 && n <= 10) {
            currentPage = n;
            render();
        }
    }

    // ============================================================
    // QUIZ CONTROLLER
    // ============================================================
    function startQuiz() {
        currentPage = 11;
        quizCurrentIdx = 0;
        quizScore = 0;
        quizAnswered = false;
        render();
    }

    function renderQuizPage() {
        const q = quizQuestions[quizCurrentIdx];
        const progressPct = ((quizCurrentIdx + 1) / quizQuestions.length) * 100;
        quizAnswered = false;

        const letters = ['أ', 'ب', 'ج', 'د'];
        let optionsHtml = '';
        q.options.forEach((opt, idx) => {
            optionsHtml += `
                <button class="ps-option-btn" id="quiz-opt-${idx}" onclick="ProphetStory.chooseAnswer(${idx})">
                    <span class="opt-letter">${letters[idx]}</span>
                    <span>${opt}</span>
                </button>
            `;
        });

        containerEl.innerHTML = `
            <div class="prophet-story-wrapper">
                <header class="ps-header">
                    <div class="ps-header-top">
                        <span class="ps-badge">🏆 مُسَابَقَةُ الْفَهْمِ وَالْمَحَبَّةِ</span>
                        <span class="ps-badge" style="background:rgba(230,126,34,0.3);border-color:#f39c12;color:#f39c12;">
                            السؤال ${quizCurrentIdx + 1} من ${quizQuestions.length}
                        </span>
                    </div>
                    <div class="ps-title-box">
                        <h1>اختبار سيرة نبينا محمد ﷺ</h1>
                        <p>هيا نختبر ما تعلمته ميرنا البطلة من المحطات العشر المباركة!</p>
                    </div>
                </header>

                <main class="ps-quiz-card">
                    <div class="ps-quiz-header">
                        <span class="ps-quiz-badge">سؤال رقم ${quizCurrentIdx + 1} 🎯</span>
                        <div class="ps-quiz-progress-bar">
                            <div class="ps-quiz-progress-fill" style="width: ${progressPct}%;"></div>
                        </div>
                    </div>

                    <div class="ps-question-box">
                        <div class="ps-question-num">السؤال:</div>
                        <h2 class="ps-question-prompt">${q.q}</h2>
                    </div>

                    <div class="ps-options-grid">
                        ${optionsHtml}
                    </div>

                    <div class="ps-quiz-feedback" id="ps-quiz-feedback"></div>

                    <div style="display:flex; justify-content:space-between; align-items:center; margin-top:28px;">
                        <button class="ps-nav-btn ps-prev-btn" onclick="ProphetStory.goToPage(10)">
                            ← العودة لصفحات القصة
                        </button>
                        <button class="ps-nav-btn ps-next-btn" id="ps-next-q-btn" onclick="ProphetStory.nextQuizQuestion()" style="display:none;">
                            ${quizCurrentIdx < quizQuestions.length - 1 ? 'السؤال التالي <span>→</span>' : 'عرض النتيجة النهائية 🏆'}
                        </button>
                    </div>
                </main>
            </div>
        `;

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function chooseAnswer(selectedIdx) {
        if (quizAnswered) return;
        quizAnswered = true;

        const q = quizQuestions[quizCurrentIdx];
        const isCorrect = selectedIdx === q.correct;
        const feedbackEl = document.getElementById('ps-quiz-feedback');
        const nextBtn = document.getElementById('ps-next-q-btn');

        // Disable all options
        q.options.forEach((_, idx) => {
            const btn = document.getElementById(`quiz-opt-${idx}`);
            if (btn) btn.disabled = true;
        });

        const selectedBtn = document.getElementById(`quiz-opt-${selectedIdx}`);
        const correctBtn = document.getElementById(`quiz-opt-${q.correct}`);

        if (isCorrect) {
            quizScore++;
            if (selectedBtn) selectedBtn.classList.add('correct');
            if (feedbackEl) {
                feedbackEl.className = 'ps-quiz-feedback success';
                feedbackEl.innerHTML = `<span>✨</span> <div>${q.feedback}</div>`;
            }
            try {
                if (typeof Utils !== 'undefined' && Utils.playSound) {
                    Utils.playSound('correct-sound');
                } else if (typeof Utils !== 'undefined' && Utils.playCorrectTone) {
                    Utils.playCorrectTone();
                }
            } catch (e) {
                console.warn('Audio tone error:', e);
            }
        } else {
            if (selectedBtn) selectedBtn.classList.add('wrong');
            if (correctBtn) correctBtn.classList.add('correct');
            if (feedbackEl) {
                feedbackEl.className = 'ps-quiz-feedback error';
                feedbackEl.innerHTML = `<span>💡</span> <div>الإجابة الصحيحة هي: <strong>«${q.options[q.correct]}»</strong>. بارك الله فيكِ للمحاولة!</div>`;
            }
            try {
                if (typeof Utils !== 'undefined' && Utils.playSound) {
                    Utils.playSound('wrong-sound');
                } else if (typeof Utils !== 'undefined' && Utils.playWrongTone) {
                    Utils.playWrongTone();
                }
            } catch (e) {
                console.warn('Audio tone error:', e);
            }
        }

        if (nextBtn) {
            nextBtn.style.display = 'inline-flex';
        }
    }

    function nextQuizQuestion() {
        if (quizCurrentIdx < quizQuestions.length - 1) {
            quizCurrentIdx++;
            renderQuizPage();
        } else {
            renderResultsPage();
        }
    }

    // Results & Certificate Page
    function renderResultsPage() {
        currentPage = 12;
        const total = quizQuestions.length;
        const pct = Math.round((quizScore / total) * 100);

        let trophy = '🏆';
        let gradeTitle = 'بَطَلَةُ السِّيرَةِ النَّبَوِيَّةِ!';
        let message = 'أبدعتِ يا ميرنا الحبيبة! لقد قرأتِ وفهمتِ سيرة نبينا محمد ﷺ بأجمل صورة.';

        if (quizScore === total) {
            trophy = '👑';
            gradeTitle = 'الدَّرَجَةُ الْكَامِلَةُ! نَجْمَةُ الْإِيمَانِ!';
            message = `ما شاء الله تبارك الله! ${quizScore} من ${total} درجات كاملة! أنتِ فخر لوالديكِ يا ميرنا.`;
        } else if (quizScore >= 7) {
            trophy = '🌟';
            gradeTitle = 'نَتِيجَةٌ مُمَيَّزَةٌ جِدًّا!';
            message = 'أحسنتِ يا ميرنا! لقد استوعبتِ معظم أحداث السيرة النبوية العطرة بحب وذكاء.';
        }

        containerEl.innerHTML = `
            <div class="prophet-story-wrapper">
                <main class="ps-results-card">
                    <div class="ps-trophy-icon">${trophy}</div>
                    <h1 class="ps-results-title">${gradeTitle}</h1>
                    <div class="ps-score-badge">درجة ميرنا: ${quizScore} من ${total} (${pct}%)</div>
                    <p class="ps-results-msg">${message}</p>

                    <div class="ps-certificate-box">
                        <span style="font-size:0.95rem; font-weight:800; color:var(--ps-gold-dark);">وِسَامُ مَحَبَّةِ النَّبِيِّ الْمُصْطَفَى ﷺ</span>
                        <div class="ps-cert-name">البطلة الغالية / مِيرْنَا 🌸</div>
                        <p class="ps-cert-desc">
                            أتممتِ بنجاح قراءة وتعلّم سيرة نبينا محمد ﷺ وفهم أخلاقه الكريمة من الصدق والأمانة والرحمة.
                        </p>
                    </div>

                    <div class="ps-results-actions">
                        <button class="ps-nav-btn ps-prev-btn" onclick="ProphetStory.goToPage(1)">
                            📖 إعادة قراءة القصة من البداية
                        </button>
                        <button class="ps-nav-btn ps-next-btn" onclick="ProphetStory.startQuiz()">
                            🔄 إعادة الاختبار
                        </button>
                        <button class="ps-nav-btn ps-next-btn" style="background:#0d2818;" onclick="app.exitProphetStory()">
                            🏠 العودة للقائمة الرئيسية
                        </button>
                    </div>
                </main>
            </div>
        `;

        try {
            if (typeof Utils !== 'undefined' && Utils.playSound) {
                Utils.playSound('correct-sound');
            }
            if (typeof Utils !== 'undefined' && Utils.triggerConfetti) {
                Utils.triggerConfetti();
            }
        } catch (e) {}
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Cleanup when leaving view
    function cleanup() {
        stopAudio();
    }

    return {
        init,
        cleanup,
        togglePlay,
        scaleFont,
        nextPage,
        prevPage,
        goToPage,
        startQuiz,
        chooseAnswer,
        nextQuizQuestion
    };
})();
