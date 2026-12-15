/* ==========================================================================
   Mirna's Story-Director Theater — 5-Level Mastery Ladder + Formal Exam (20/20)
   (مَسْرَحُ المُخْرِجَةِ ميرنا — سُلَّمُ إِتْقانِ الجُمْلَةِ الفِعْلِيَّةِ وَحُروفِ الجَرّ)
     - Level 1 (المُسْتَوى الأَوَّل):  الفِعْلُ وَالفاعِلُ فَقَط (4 scenes + 8 challenges)
     - Level 2 (المُسْتَوى الثّاني):   المَفْعولُ بِه (6 scenes + 12 spotlights + 10 builds)
     - Level 3 (المُسْتَوى الثّالِث):  حُروفُ الجَرِّ الثَّمانِيَةُ وَالاِسْمُ المَجْرورُ بِالكَسْرَة
     - Level 4 (المُسْتَوى الرّابِع):   الجُمْلَةُ الخُماسِيَّةُ الكامِلَةُ + التَّأْليفُ الحُرُّ + الحَرَكاتُ الثَّلاثُ
     - Formal Exam (الاِخْتِبارُ النِّظامِيُّ الشّامِل): 20 graded questions across 5 skill domains
       with Parent/Student Diagnostic Report Card & Printable Certificate!
   100% Pure Vocalized Arabic UI — Zero Foreign Words.
   ========================================================================== */

const SentenceTheater = (function () {
    'use strict';

    const STORAGE_KEY = 'mirna_sentence_theater_v2';
    const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

    function toArabicDigits(value) {
        return String(value).replace(/\d/g, d => AR_DIGITS[Number(d)]);
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    /* ── THE 5 SIGNATURE GRAMMAR ROLES ───────────────────────────────────── */
    const ROLE_META = {
        verb: {
            key: 'verb', icon: '🎬', label: 'الفِعْلُ', short: 'فِعْل',
            question: 'ماذا حَدَثَ؟',
            rule: 'الحَدَثُ أَوِ الحَرَكَةُ عَلى المَسْرَح (رَسَمَتْ، جَلَسَ، ذَهَبَ).'
        },
        subj: {
            key: 'subj', icon: '👑', label: 'الفاعِلُ', short: 'فاعِل',
            question: 'مَنْ قامَ بِالفِعْل؟',
            rule: 'البَطَلُ الَّذي قامَ بِالفِعْل، وَتاجُهُ الضَّمَّةُ (ـُ).'
        },
        obj: {
            key: 'obj', icon: '🎁', label: 'المَفْعولُ بِه', short: 'مَفْعولٌ بِه',
            question: 'عَلى ماذا وَقَعَ الفِعْل؟',
            rule: 'الَّذي وَقَعَ عَلَيْهِ الفِعْل، وَعَلامَتُهُ الفَتْحَةُ (ـَ).'
        },
        prep: {
            key: 'prep', icon: '🧲', label: 'حَرْفُ الجَرِّ', short: 'حَرْفُ جَرّ',
            question: 'أَيْنَ مِغْناطيسُ الجَرّ؟',
            rule: 'مِنْ، إِلى، عَنْ، عَلى، فِي، بِـ، لِـ، كَـ — يَجُرُّ الاِسْمَ بَعْدَهُ بِالكَسْرَة!'
        },
        mjr: {
            key: 'mjr', icon: '⚓', label: 'الاِسْمُ المَجْرورُ', short: 'اِسْمٌ مَجْرور',
            question: 'ما الاِسْمُ الَّذي جَاءَ بَعْدَ حَرْفِ الجَرّ؟',
            rule: 'يَأْتي مُباشَرَةً بَعْدَ حَرْفِ الجَرِّ وَعَلامَتُهُ الكَسْرَةُ (ـِ) تَحْتَ آخِرِهِ!'
        }
    };

    /* ── LEVEL 1: VERB + SUBJECT FOUNDATION (4 SCENES + 8 CHALLENGES) ────── */
    const LEVEL1_SCENES = [
        {
            id: 'l1s1', title: 'مَشْهَدُ القِطِّ النّائِم',
            actionEmoji: '😴', heroEmoji: '🐱',
            verb: 'نامَ', subj: 'القِطُّ',
            verbNote: '«نامَ» هُوَ الفِعْلُ (الحَرَكَةُ الَّتي حَدَثَتْ).',
            subjNote: 'مَنْ نامَ؟ «القِطُّ»! فاعِلٌ مَرْفوعٌ وَتاجُهُ الضَّمَّةُ (ـُ).'
        },
        {
            id: 'l1s2', title: 'مَشْهَدُ الطِّفْلَةِ السَّعيدَة',
            actionEmoji: '😊', heroEmoji: '👧🏻',
            verb: 'ضَحِكَتِ', subj: 'الطِّفْلَةُ',
            verbNote: '«ضَحِكَتِ» فِعْلٌ ماضٍ مُؤَنَّثٌ لِأَنَّ الفاعِلَ «الطِّفْلَةُ» مُؤَنَّثٌ.',
            subjNote: 'مَنْ ضَحِكَ؟ «الطِّفْلَةُ»! فاعِلٌ مَرْفوعٌ بِالضَّمَّةِ (ـُ).'
        },
        {
            id: 'l1s3', title: 'مَشْهَدُ العُصْفورِ المُغَرِّد',
            actionEmoji: '🎶', heroEmoji: '🐦',
            verb: 'غَرَّدَ', subj: 'العُصْفورُ',
            verbNote: '«غَرَّدَ» هُوَ الفِعْلُ الَّذي يَحْدُثُ فَوْقَ الشَّجَرَةِ.',
            subjNote: 'مَنْ غَرَّدَ؟ «العُصْفورُ»! هُوَ الفاعِلُ وَتاجُهُ الضَّمَّةُ (ـُ).'
        },
        {
            id: 'l1s4', title: 'مَشْهَدُ نَجاحِ ميرنا',
            actionEmoji: '🎉', heroEmoji: '👧🏽',
            verb: 'نَجَحَتْ', subj: 'ميرنا',
            verbNote: '«نَجَحَتْ» فِعْلٌ ماضٍ مُؤَنَّثٌ يَصِفُ ما حَدَثَ!',
            subjNote: 'مَنْ نَجَحَ؟ «ميرنا»! هِيَ الفاعِلُ البَطَلُ فِي هذِهِ الجُمْلَةِ.'
        }
    ];

    const LEVEL1_CHALLENGES = [
        // 4 Distinction (Verb vs Subject)
        { id: 'l1c1', kind: 'pick', targetRole: 'verb', emoji: '🌞✨', words: [{ text: 'أَشْرَقَتِ', role: 'verb' }, { text: 'الشَّمْسُ', role: 'subj' }], hint: 'ماذا حَدَثَ لِلشَّمْسِ؟ تِلْكَ الكَلِمَةُ هِيَ الفِعْلُ!' },
        { id: 'l1c2', kind: 'pick', targetRole: 'subj', emoji: '🏃🏽‍♂️💨', words: [{ text: 'رَكَضَ', role: 'verb' }, { text: 'الوَلَدُ', role: 'subj' }], hint: 'مَنْ رَكَضَ؟ انْظُري لِتاجِ الضَّمَّةِ (ـُ)!' },
        { id: 'l1c3', kind: 'pick', targetRole: 'subj', emoji: '🌧️☁️', words: [{ text: 'نَزَلَ', role: 'verb' }, { text: 'المَطَرُ', role: 'subj' }], hint: 'ما الَّذي نَزَلَ وَيَحْمِلُ الضَّمَّةَ (ـُ)؟' },
        { id: 'l1c4', kind: 'pick', targetRole: 'verb', emoji: '🦋🌸', words: [{ text: 'تَطيرُ', role: 'verb' }, { text: 'الفَراشَةُ', role: 'subj' }], hint: 'ما الحَرَكَةُ الَّتي تَقومُ بِها الفَراشَةُ الآنَ؟' },
        // 4 Two-Word Sentence Builds (Verb + Subject with gender check)
        {
            id: 'l1c5', kind: 'build2', sceneIcons: '👧🏽 🪑', prompt: 'اِبْني جُمْلَةً مِنْ فِعْلٍ وَفاعِلٍ: (جَلَسَتْ ميرنا)',
            correct: { verb: 'جَلَسَتْ', subj: 'ميرنا' },
            bank: [{ text: 'جَلَسَتْ', role: 'verb', gender: 'f' }, { text: 'جَلَسَ', role: 'verb', gender: 'm' }, { text: 'ميرنا', role: 'subj', gender: 'f' }]
        },
        {
            id: 'l1c6', kind: 'build2', sceneIcons: '👦🏽 🏊🏽‍♂️', prompt: 'اِبْني جُمْلَةً مِنْ فِعْلٍ وَفاعِلٍ: (سَبَحَ الطِّفْلُ)',
            correct: { verb: 'سَبَحَ', subj: 'الطِّفْلُ' },
            bank: [{ text: 'سَبَحَ', role: 'verb', gender: 'm' }, { text: 'سَبَحَتِ', role: 'verb', gender: 'f' }, { text: 'الطِّفْلُ', role: 'subj', gender: 'm' }]
        },
        {
            id: 'l1c7', kind: 'build2', sceneIcons: '🌸 🌿', prompt: 'اِبْني جُمْلَةً مِنْ فِعْلٍ وَفاعِلٍ: (تَفَتَّحَتِ الوَرْدَةُ)',
            correct: { verb: 'تَفَتَّحَتِ', subj: 'الوَرْدَةُ' },
            bank: [{ text: 'تَفَتَّحَتِ', role: 'verb', gender: 'f' }, { text: 'تَفَتَّحَ', role: 'verb', gender: 'm' }, { text: 'الوَرْدَةُ', role: 'subj', gender: 'f' }]
        },
        {
            id: 'l1c8', kind: 'build2', sceneIcons: '🐦 🌤️', prompt: 'اِبْني جُمْلَةً مِنْ فِعْلٍ وَفاعِلٍ: (طارَ العُصْفورُ)',
            correct: { verb: 'طارَ', subj: 'العُصْفورُ' },
            bank: [{ text: 'طارَ', role: 'verb', gender: 'm' }, { text: 'طارَتِ', role: 'verb', gender: 'f' }, { text: 'العُصْفورُ', role: 'subj', gender: 'm' }]
        }
    ];

    /* ── LEVEL 2: VERB + SUBJECT + OBJECT (6 SCENES + 12 SPOTLIGHTS + 10 BUILDS) */
    const DISCOVERY_SCENES = [
        {
            id: 'd1', title: 'مَشْهَدُ المَرْسَمِ الجَميل', heroEmoji: '👧🏽', actionEmoji: '🎨', propEmoji: '🖼️',
            verb: 'رَسَمَتْ', subj: 'ميرنا', obj: 'اللَّوْحَةَ',
            verbNote: '«رَسَمَتْ» هُوَ الفِعْلُ (الحَرَكَةُ الَّتي قامَتْ بِها ميرنا).',
            subjNote: 'مَنْ رَسَمَ؟ «ميرنا»! إِذَن ميرنا هِيَ الفاعِلُ البَطَلُ.',
            objNote: 'ماذا رَسَمَتْ ميرنا؟ «اللَّوْحَةَ»! مَفْعولٌ بِه وَعَلى آخِرِهِ الفَتْحَةُ (ـَ).'
        },
        {
            id: 'd2', title: 'مَشْهَدُ البُسْتانِ الأَخْضَر', heroEmoji: '👨🏽‍🌾', actionEmoji: '✋', propEmoji: '🍎',
            verb: 'قَطَفَ', subj: 'الفَلّاحُ', obj: 'التُّفّاحَةَ',
            verbNote: '«قَطَفَ» هُوَ الفِعْلُ المَاضِي الَّذي حَدَثَ فِي البُسْتان.',
            subjNote: 'مَنْ قَطَفَ؟ «الفَلّاحُ»! فاعِلٌ مَرْفوعٌ بِالضَّمَّةِ (ـُ).',
            objNote: 'ماذا قَطَفَ الفَلّاحُ؟ «التُّفّاحَةَ»! مَفْعولٌ بِه مَنْصوبٌ بِالفَتْحَةِ (ـَ).'
        },
        {
            id: 'd3', title: 'مَشْهَدُ المَكْتَبَةِ الهادِئَة', heroEmoji: '👧🏻', actionEmoji: '📖', propEmoji: '📚',
            verb: 'قَرَأَتِ', subj: 'الطِّفْلَةُ', obj: 'القِصَّةَ',
            verbNote: '«قَرَأَتِ» فِعْلٌ ماضٍ مُؤَنَّثٌ لِأَنَّ البَطَلَةَ «الطِّفْلَةُ» مُؤَنَّثَةٌ.',
            subjNote: 'مَنْ قَرَأَ؟ «الطِّفْلَةُ»! فاعِلٌ مَرْفوعٌ بِالضَّمَّةِ (ـُ).',
            objNote: 'ماذا قَرَأَتِ الطِّفْلَةُ؟ «القِصَّةَ»! مَفْعولٌ بِه مَنْصوبٌ بِالفَتْحَةِ (ـَ).'
        },
        {
            id: 'd4', title: 'مَشْهَدُ المَطْبَخِ اللَّذيذ', heroEmoji: '👩‍🍳', actionEmoji: '🥣', propEmoji: '🎂',
            verb: 'خَبَزَتِ', subj: 'الأُمُّ', obj: 'الكَعْكَةَ',
            verbNote: '«خَبَزَتِ» هُوَ الفِعْلُ الَّذي يَحْدُثُ فِي المَطْبَخِ.',
            subjNote: 'مَنْ خَبَزَ؟ «الأُمُّ»! فاعِلٌ مَرْفوعٌ بِالضَّمَّةِ (ـُ).',
            objNote: 'ماذا خَبَزَتِ الأُمُّ؟ «الكَعْكَةَ»! مَفْعولٌ بِه مَنْصوبٌ بِالفَتْحَةِ (ـَ).'
        },
        {
            id: 'd5', title: 'مَشْهَدُ القِطِّ اللَّطيف', heroEmoji: '🐱', actionEmoji: '😋', propEmoji: '🥛',
            verb: 'شَرِبَ', subj: 'القِطُّ', obj: 'الحَليبَ',
            verbNote: '«شَرِبَ» هُوَ الفِعْلُ الَّذي قامَ بِه القِطُّ.',
            subjNote: 'مَنْ شَرِبَ؟ «القِطُّ»! فاعِلٌ مَرْفوعٌ بِالضَّمَّةِ (ـُ).',
            objNote: 'ماذا شَرِبَ القِطُّ؟ «الحَليبَ»! مَفْعولٌ بِه مَنْصوبٌ بِالفَتْحَةِ (ـَ).'
        },
        {
            id: 'd6', title: 'مَشْهَدُ الحَديقَةِ المُزْهِرَة', heroEmoji: '👧🏽', actionEmoji: '💧', propEmoji: '🌹',
            verb: 'تَسْقي', subj: 'البِنْتُ', obj: 'الوَرْدَةَ',
            verbNote: '«تَسْقي» فِعْلٌ مُضارِعٌ يَحْدُثُ الآنَ عَلى المَسْرَح!',
            subjNote: 'مَنْ تَسْقي؟ «البِنْتُ»! فاعِلٌ مَرْفوعٌ بِالضَّمَّةِ (ـُ).',
            objNote: 'ماذا تَسْقي البِنْتُ؟ «الوَرْدَةَ»! مَفْعولٌ بِه مَنْصوبٌ بِالفَتْحَةِ (ـَ).'
        }
    ];

    const SPOTLIGHT_CASES = [
        { id: 'sp1', kind: 'pick', targetRole: 'verb', emoji: '✍️👧🏽', words: [{ text: 'كَتَبَتِ', role: 'verb' }, { text: 'التِّلْميذَةُ', role: 'subj' }, { text: 'الدَّرْسَ', role: 'obj' }], hint: 'ماذا حَدَثَ؟ الكَلِمَةُ الَّتي تَدُلُّ عَلى العَمَلِ هِيَ الفِعْلُ!' },
        { id: 'sp2', kind: 'pick', targetRole: 'subj', emoji: '⚽👦🏽', words: [{ text: 'رَكَلَ', role: 'verb' }, { text: 'اللّاعِبُ', role: 'subj' }, { text: 'الكُرَةَ', role: 'obj' }], hint: 'مَنْ رَكَلَ الكُرَةَ؟ تَحْمِلُ الضَّمَّةَ (ـُ)!' },
        { id: 'sp3', kind: 'pick', targetRole: 'obj', emoji: '🐦🌿', words: [{ text: 'بَنى', role: 'verb' }, { text: 'العُصْفورُ', role: 'subj' }, { text: 'العُشَّ', role: 'obj' }], hint: 'ماذا بَنى العُصْفورُ؟ تَحْمِلُ الفَتْحَةَ (ـَ)!' },
        { id: 'sp4', kind: 'pick', targetRole: 'subj', emoji: '🩺👧🏻', words: [{ text: 'عالَجَتِ', role: 'verb' }, { text: 'الطَّبيبَةُ', role: 'subj' }, { text: 'المَريضَ', role: 'obj' }], hint: 'مَنِ البَطَلَةُ الَّتي قامَتْ بِالعِلاج؟' },
        { id: 'sp5', kind: 'pick', targetRole: 'obj', emoji: '🐝🍯', words: [{ text: 'تَصْنَعُ', role: 'verb' }, { text: 'النَّحْلَةُ', role: 'subj' }, { text: 'العَسَلَ', role: 'obj' }], hint: 'ماذا تَصْنَعُ النَّحْلَةُ؟' },
        { id: 'sp6', kind: 'pick', targetRole: 'verb', emoji: '🎻👧🏽', words: [{ text: 'تَعْزِفُ', role: 'verb' }, { text: 'ميرنا', role: 'subj' }, { text: 'اللَّحْنَ', role: 'obj' }], hint: 'ما الحَدَثُ الَّذي تَقومُ بِه ميرنا الآنَ؟' },
        { id: 'sp7', kind: 'tag-all', emoji: '🌱👦🏻', words: [{ text: 'زَرَعَ', role: 'verb' }, { text: 'الطِّفْلُ', role: 'subj' }, { text: 'الشَّجَرَةَ', role: 'obj' }], hint: 'خَتِّمي الفِعْلَ وَالفاعِلَ وَالمَفْعولَ بِه!' },
        { id: 'sp8', kind: 'tag-all', emoji: '📖👧🏽', words: [{ text: 'فَتَحَتْ', role: 'verb' }, { text: 'ميرنا', role: 'subj' }, { text: 'الكِتابَ', role: 'obj' }, { text: 'الجَديدَ', role: 'extra' }], hint: '«الجَديدَ» صِفَةٌ إِضافِيَّةٌ — خَتِّمي الأَرْكانَ الثَّلاثَةَ فَقَط!' },
        { id: 'sp9', kind: 'tag-all', emoji: '🚗👨🏽', words: [{ text: 'قادَ', role: 'verb' }, { text: 'الأَبُ', role: 'subj' }, { text: 'السَّيّارَةَ', role: 'obj' }, { text: 'صَباحاً', role: 'extra' }], hint: '«صَباحاً» كَلِمَةُ وَقْتٍ؛ حَدِّدي الأَرْكانَ الثَّلاثَةَ!' },
        { id: 'sp10', kind: 'tag-all', emoji: '🎁👩🏽', words: [{ text: 'حَمَلَتِ', role: 'verb' }, { text: 'الأُخْتُ', role: 'subj' }, { text: 'الهَدِيَّةَ', role: 'obj' }, { text: 'الجَميلَةَ', role: 'extra' }], hint: 'ماذا حَمَلَتِ الأُخْتُ؟ «الهَدِيَّةَ» مَفْعولٌ بِه!' },
        { id: 'sp11', kind: 'tag-all', emoji: '🐟🐧', words: [{ text: 'اِصْطادَ', role: 'verb' }, { text: 'البَطْريقُ', role: 'subj' }, { text: 'السَّمَكَةَ', role: 'obj' }], hint: 'مَنْ صَادَ؟ البَطْريقُ ← وَماذا؟ السَّمَكَةَ!' },
        { id: 'sp12', kind: 'tag-all', emoji: '🎨👧🏽', words: [{ text: 'لَوَّنَتِ', role: 'verb' }, { text: 'الفَنّانَةُ', role: 'subj' }, { text: 'الفَراشَةَ', role: 'obj' }, { text: 'بِإِتْقانٍ', role: 'extra' }], hint: 'حَدِّدي الفِعْلَ وَالفاعِلَ وَالمَفْعولَ بِه!' }
    ];

    const BUILDER_MISSIONS = [
        { id: 'b1', sceneIcons: '👧🏽 💧 🌹', prompt: 'اِبْني الجُمْلَةَ: (ميرنا تَسْقي الوَرْدَةَ)', correct: { verb: 'سَقَتْ', subj: 'ميرنا', obj: 'الوَرْدَةَ' }, bank: [{ text: 'سَقَتْ', role: 'verb', gender: 'f' }, { text: 'سَقى', role: 'verb', gender: 'm' }, { text: 'ميرنا', role: 'subj', gender: 'f' }, { text: 'الوَرْدَةَ', role: 'obj', gender: 'f' }] },
        { id: 'b2', sceneIcons: '👦🏽 ⚽ 🥅', prompt: 'اِبْني الجُمْلَةَ: (الوَلَدُ يَرْكُلُ الكُرَةَ)', correct: { verb: 'رَكَلَ', subj: 'الوَلَدُ', obj: 'الكُرَةَ' }, bank: [{ text: 'رَكَلَ', role: 'verb', gender: 'm' }, { text: 'رَكَلَتْ', role: 'verb', gender: 'f' }, { text: 'الوَلَدُ', role: 'subj', gender: 'm' }, { text: 'الكُرَةَ', role: 'obj', gender: 'f' }] },
        { id: 'b3', sceneIcons: '👩‍🍳 🎂 ✨', prompt: 'اِبْني الجُمْلَةَ: (الأُمُّ تَصْنَعُ الكَعْكَةَ)', correct: { verb: 'صَنَعَتِ', subj: 'الأُمُّ', obj: 'الكَعْكَةَ' }, bank: [{ text: 'صَنَعَتِ', role: 'verb', gender: 'f' }, { text: 'صَنَعَ', role: 'verb', gender: 'm' }, { text: 'الأُمُّ', role: 'subj', gender: 'f' }, { text: 'الكَعْكَةَ', role: 'obj', gender: 'f' }] },
        { id: 'b4', sceneIcons: '🐱 🥛 😋', prompt: 'اِبْني الجُمْلَةَ: (القِطُّ يَشْرَبُ الحَليبَ)', correct: { verb: 'شَرِبَ', subj: 'القِطُّ', obj: 'الحَليبَ' }, bank: [{ text: 'شَرِبَ', role: 'verb', gender: 'm' }, { text: 'شَرِبَتِ', role: 'verb', gender: 'f' }, { text: 'القِطُّ', role: 'subj', gender: 'm' }, { text: 'الحَليبَ', role: 'obj', gender: 'm' }] },
        { id: 'b5', sceneIcons: '👧🏻 📖 🌟', prompt: 'اِبْني الجُمْلَةَ: (التِّلْميذَةُ تَقْرَأُ القِصَّةَ)', correct: { verb: 'قَرَأَتِ', subj: 'التِّلْميذَةُ', obj: 'القِصَّةَ' }, bank: [{ text: 'قَرَأَتِ', role: 'verb', gender: 'f' }, { text: 'قَرَأَ', role: 'verb', gender: 'm' }, { text: 'التِّلْميذَةُ', role: 'subj', gender: 'f' }, { text: 'القِصَّةَ', role: 'obj', gender: 'f' }] },
        { id: 'b6', sceneIcons: '🐝 🍯 🌼', prompt: 'اِبْني الجُمْلَةَ: (النَّحْلَةُ تَجْمَعُ الرَّحيقَ)', correct: { verb: 'جَمَعَتِ', subj: 'النَّحْلَةُ', obj: 'الرَّحيقَ' }, bank: [{ text: 'جَمَعَتِ', role: 'verb', gender: 'f' }, { text: 'جَمَعَ', role: 'verb', gender: 'm' }, { text: 'النَّحْلَةُ', role: 'subj', gender: 'f' }, { text: 'الرَّحيقَ', role: 'obj', gender: 'm' }] },
        { id: 'b7', sceneIcons: '👨🏽‍🌾 🍎 🌳', prompt: 'اِبْني الجُمْلَةَ: (الفَلّاحُ يَقْطِفُ التُّفّاحَةَ)', correct: { verb: 'قَطَفَ', subj: 'الفَلّاحُ', obj: 'التُّفّاحَةَ' }, bank: [{ text: 'قَطَفَ', role: 'verb', gender: 'm' }, { text: 'قَطَفَتِ', role: 'verb', gender: 'f' }, { text: 'الفَلّاحُ', role: 'subj', gender: 'm' }, { text: 'التُّفّاحَةَ', role: 'obj', gender: 'f' }] },
        { id: 'b8', sceneIcons: '👧🏽 🎨 🦋', prompt: 'اِبْني الجُمْلَةَ: (الفَنّانَةُ تَرْسُمُ الفَراشَةَ)', correct: { verb: 'رَسَمَتِ', subj: 'الفَنّانَةُ', obj: 'الفَراشَةَ' }, bank: [{ text: 'رَسَمَتِ', role: 'verb', gender: 'f' }, { text: 'رَسَمَ', role: 'verb', gender: 'm' }, { text: 'الفَنّانَةُ', role: 'subj', gender: 'f' }, { text: 'الفَراشَةَ', role: 'obj', gender: 'f' }] },
        { id: 'b9', sceneIcons: '🐦 🌿 🏡', prompt: 'اِبْني الجُمْلَةَ: (العُصْفورُ يَبْني العُشَّ)', correct: { verb: 'بَنى', subj: 'العُصْفورُ', obj: 'العُشَّ' }, bank: [{ text: 'بَنى', role: 'verb', gender: 'm' }, { text: 'بَنَتِ', role: 'verb', gender: 'f' }, { text: 'العُصْفورُ', role: 'subj', gender: 'm' }, { text: 'العُشَّ', role: 'obj', gender: 'm' }] },
        { id: 'b10', sceneIcons: '👩🏽‍🏫 📝 🏆', prompt: 'اِبْني الجُمْلَةَ: (المُعَلِّمَةُ تَشْرَحُ الدَّرْسَ)', correct: { verb: 'شَرَحَتِ', subj: 'المُعَلِّمَةُ', obj: 'الدَّرْسَ' }, bank: [{ text: 'شَرَحَتِ', role: 'verb', gender: 'f' }, { text: 'شَرَحَ', role: 'verb', gender: 'm' }, { text: 'المُعَلِّمَةُ', role: 'subj', gender: 'f' }, { text: 'الدَّرْسَ', role: 'obj', gender: 'm' }] }
    ];

    /* ── LEVEL 3: THE 8 PREPOSITIONS (حُروفُ الجَرِّ) & PREPOSITIONAL NOUN ── */
    const PREPOSITIONS_MAP = [
        { id: 'min',  word: 'مِنْ',  kind: 'حَرْفٌ مُنْفَصِل', emoji: '🌳🍎', meaning: 'تَدُلُّ عَلى البِدايَةِ أَوِ المَصْدَر',  example: 'قَطَفَ الفَلّاحُ التُّفّاحَةَ مِنَ الشَّجَرَةِ.', prepShow: 'مِنَ',  mjrShow: 'الشَّجَرَةِ', explain: '«مِنَ» حَرْفُ جَرٍّ، وَ«الشَّجَرَةِ» اِسْمٌ مَجْرورٌ وَعَلامَتُهُ الكَسْرَةُ (ـِ)!' },
        { id: 'ila',  word: 'إِلى',  kind: 'حَرْفٌ مُنْفَصِل', emoji: '🏫👧🏽', meaning: 'تَدُلُّ عَلى الوِجْهَةِ وَالوُصول',         example: 'ذَهَبَتْ ميرنا إِلى المَدْرَسَةِ.',         prepShow: 'إِلى',  mjrShow: 'المَدْرَسَةِ', explain: '«إِلى» حَرْفُ جَرٍّ، وَ«المَدْرَسَةِ» اِسْمٌ مَجْرورٌ وَعَلامَتُهُ الكَسْرَةُ (ـِ)!' },
        { id: 'an',   word: 'عَنْ',  kind: 'حَرْفٌ مُنْفَصِل', emoji: '📖🪐', meaning: 'تَدُلُّ عَلى المَوْضوعِ أَوِ البُعْد',       example: 'قَرَأَ الطِّفْلُ قِصَّةً عَنِ الكَواكِبِ.',   prepShow: 'عَنِ',  mjrShow: 'الكَواكِبِ',  explain: '«عَنِ» حَرْفُ جَرٍّ، وَ«الكَواكِبِ» اِسْمٌ مَجْرورٌ وَعَلامَتُهُ الكَسْرَةُ (ـِ)!' },
        { id: 'ala',  word: 'عَلى',  kind: 'حَرْفٌ مُنْفَصِل', emoji: '🐦🌿', meaning: 'تَدُلُّ عَلى الفَوْقِيَّةِ وَالعُلُوّ',       example: 'وَقَفَ العُصْفورُ عَلى الغُصْنِ.',         prepShow: 'عَلى',  mjrShow: 'الغُصْنِ',   explain: '«عَلى» حَرْفُ جَرٍّ، وَ«الغُصْنِ» اِسْمٌ مَجْرورٌ وَعَلامَتُهُ الكَسْرَةُ (ـِ)!' },
        { id: 'fi',   word: 'فِي',   kind: 'حَرْفٌ مُنْفَصِل', emoji: '🌷👧🏽', meaning: 'تَدُلُّ عَلى الدّاخِلِ وَالمَكان',          example: 'لَعِبَتْ ميرنا فِي الحَديقَةِ.',           prepShow: 'فِي',   mjrShow: 'الحَديقَةِ',  explain: '«فِي» حَرْفُ جَرٍّ، وَ«الحَديقَةِ» اِسْمٌ مَجْرورٌ وَعَلامَتُهُ الكَسْرَةُ (ـِ)!' },
        { id: 'bi',   word: 'بِـ',   kind: 'حَرْفٌ مُتَّصِل',  emoji: '✍️✏️', meaning: 'تَدُلُّ عَلى الأَداةِ وَالاِسْتِعانَة',      example: 'كَتَبَتِ التِّلْميذَةُ بِالقَلَمِ.',       prepShow: 'بِـ',   mjrShow: 'القَلَمِ',   explain: '«بِـ» حَرْفُ جَرٍّ مُتَّصِلٌ بِالاِسْمِ، وَ«القَلَمِ» اِسْمٌ مَجْرورٌ بِالكَسْرَةِ (ـِ)!' },
        { id: 'li',   word: 'لِـ',   kind: 'حَرْفٌ مُتَّصِل',  emoji: '🎁👩🏽‍🏫', meaning: 'تَدُلُّ عَلى المِلْكِيَّةِ وَالتَّخْصيص',     example: 'قَدَّمَتْ ميرنا وَرْدَةً لِلْمُعَلِّمَةِ.',   prepShow: 'لِـ',   mjrShow: 'المُعَلِّمَةِ', explain: '«لِـ» حَرْفُ جَرٍّ مُتَّصِلٌ، وَ«المُعَلِّمَةِ» اِسْمٌ مَجْرورٌ بِالكَسْرَةِ (ـِ)!' },
        { id: 'ka',   word: 'كَـ',   kind: 'حَرْفٌ مُتَّصِل',  emoji: '🌙✨', meaning: 'تَدُلُّ عَلى التَّشْبيه',                  example: 'أَضاءَ الوَجْهُ كَالقَمَرِ.',             prepShow: 'كَـ',   mjrShow: 'القَمَرِ',   explain: '«كَـ» حَرْفُ جَرٍّ لِلتَّشْبيه، وَ«القَمَرِ» اِسْمٌ مَجْرورٌ بِالكَسْرَةِ (ـِ)!' }
    ];

    const LEVEL3_PREPO_DRILLS = [
        // 5 Choose-the-Preposition for context
        { id: 'p1', kind: 'choose-prep', emoji: '🐦🌿', sentence: 'وَقَفَ العُصْفورُ ____ الغُصْنِ.', options: ['عَلى', 'مِنْ', 'إِلى'], correctIdx: 0, explain: 'العُصْفورُ فَوْقَ الغُصْنِ ← نَسْتَخْدِمُ حَرْفَ الجَرِّ «عَلى»، وَ«الغُصْنِ» اِسْمٌ مَجْرورٌ بِالكَسْرَةِ!' },
        { id: 'p2', kind: 'choose-prep', emoji: '🏫👧🏽', sentence: 'ذَهَبَتْ ميرنا ____ المَدْرَسَةِ.', options: ['عَنْ', 'إِلى', 'عَلى'], correctIdx: 1, explain: 'لِلذَّهابِ وَالوِجْهَةِ نَسْتَخْدِمُ «إِلى»، وَ«المَدْرَسَةِ» اِسْمٌ مَجْرورٌ بِالكَسْرَةِ!' },
        { id: 'p3', kind: 'choose-prep', emoji: '🌷👧🏽', sentence: 'تَلْعَبُ الطِّفْلَةُ ____ الحَديقَةِ.', options: ['فِي', 'مِنْ', 'عَنْ'], correctIdx: 0, explain: 'داخِلَ الحَديقَةِ ← نَسْتَخْدِمُ «فِي»، وَ«الحَديقَةِ» اِسْمٌ مَجْرورٌ بِالكَسْرَةِ!' },
        { id: 'p4', kind: 'choose-prep', emoji: '📖🦁', sentence: 'قَرَأَ الوَلَدُ قِصَّةً ____ الأَسَدِ.', options: ['عَلى', 'إِلى', 'عَنِ'], correctIdx: 2, explain: 'حَوْلَ مَوْضوعِ الأَسَدِ ← نَسْتَخْدِمُ «عَنِ»، وَ«الأَسَدِ» اِسْمٌ مَجْرورٌ بِالكَسْرَةِ!' },
        { id: 'p5', kind: 'choose-prep', emoji: '✍️✏️', sentence: 'رَسَمَتْ ميرنا اللَّوْحَةَ ____ القَلَمِ.', options: ['بِـ (بِالقَلَمِ)', 'إِلى القَلَمِ', 'عَلى القَلَمِ'], correctIdx: 0, explain: 'لِلْأَداةِ نَسْتَخْدِمُ حَرْفَ الجَرِّ المُتَّصِلَ «بِـ» ← «بِالقَلَمِ»!' },
        // 5 Tag Preposition + Prepositional Noun directly in sentences
        { id: 'p6', kind: 'tag-jar', emoji: '📚🪑', words: [{ text: 'جَلَسَتْ', role: 'verb' }, { text: 'ميرنا', role: 'subj' }, { text: 'عَلى', role: 'prep' }, { text: 'الكُرْسِيِّ', role: 'mjr' }], hint: 'اِبْحَثي عَنْ مِغْناطيسِ الجَرِّ (عَلى) وَالاِسْمِ الَّذي بَعْدَهُ مُباشَرَةً!' },
        { id: 'p7', kind: 'tag-jar', emoji: '🏫👦🏽', words: [{ text: 'عَادَ', role: 'verb' }, { text: 'الطّالِبُ', role: 'subj' }, { text: 'مِنَ', role: 'prep' }, { text: 'المَدْرَسَةِ', role: 'mjr' }], hint: '«مِنَ» حَرْفُ جَرٍّ ← وَ«المَدْرَسَةِ» اِسْمٌ مَجْرورٌ بِالكَسْرَةِ!' },
        { id: 'p8', kind: 'tag-jar', emoji: '🐟🌊', words: [{ text: 'يَسْبَحُ', role: 'verb' }, { text: 'السَّمَكُ', role: 'subj' }, { text: 'فِي', role: 'prep' }, { text: 'البَحْرِ', role: 'mjr' }], hint: 'خَتِّمي «فِي» (حَرْفُ جَرّ) وَ«البَحْرِ» (اِسْمٌ مَجْرور)!' },
        { id: 'p9', kind: 'tag-jar', emoji: '✈️🌍', words: [{ text: 'سافَرَ', role: 'verb' }, { text: 'الأَبُ', role: 'subj' }, { text: 'إِلى', role: 'prep' }, { text: 'الشّامِ', role: 'mjr' }], hint: '«إِلى» حَرْفُ جَرٍّ، وَالاِسْمُ بَعْدَهُ «الشّامِ» اِسْمٌ مَجْرورٌ وَعَلامَتُهُ الكَسْرَةُ (ـِ)!' },
        { id: 'p10', kind: 'tag-jar', emoji: '🌙☁️', words: [{ text: 'اِخْتَفى', role: 'verb' }, { text: 'القَمَرُ', role: 'subj' }, { text: 'عَنِ', role: 'prep' }, { text: 'الأَنْظارِ', role: 'mjr' }], hint: '«عَنِ» حَرْفُ جَرٍّ، وَ«الأَنْظارِ» اِسْمٌ مَجْرورٌ بِالكَسْرَةِ!' }
    ];

    /* ── LEVEL 4: FULL 5-PART SENTENCE MASTERY + 3-WAY HARAKAT + FREE 5-PART MAKER */
    const LEVEL4_FULL_SENTENCES = [
        { id: 'l4f1', emoji: '📚🪑', words: [{ text: 'وَضَعَتْ', role: 'verb' }, { text: 'ميرنا', role: 'subj' }, { text: 'الكِتابَ', role: 'obj' }, { text: 'عَلى', role: 'prep' }, { text: 'الطّاوِلَةِ', role: 'mjr' }] },
        { id: 'l4f2', emoji: '🍎🌳', words: [{ text: 'قَطَفَ', role: 'verb' }, { text: 'الفَلّاحُ', role: 'subj' }, { text: 'التُّفّاحَةَ', role: 'obj' }, { text: 'مِنَ', role: 'prep' }, { text: 'الشَّجَرَةِ', role: 'mjr' }] },
        { id: 'l4f3', emoji: '🦋📒', words: [{ text: 'رَسَمَتِ', role: 'verb' }, { text: 'البِنْتُ', role: 'subj' }, { text: 'الفَراشَةَ', role: 'obj' }, { text: 'فِي', role: 'prep' }, { text: 'الدَّفْتَرِ', role: 'mjr' }] },
        { id: 'l4f4', emoji: '🎒🏫', words: [{ text: 'حَمَلَ', role: 'verb' }, { text: 'الوَلَدُ', role: 'subj' }, { text: 'الحَقيبَةَ', role: 'obj' }, { text: 'إِلى', role: 'prep' }, { text: 'المَدْرَسَةِ', role: 'mjr' }] },
        { id: 'l4f5', emoji: '📖👵🏽', words: [{ text: 'سَمِعَتِ', role: 'verb' }, { text: 'الطِّفْلَةُ', role: 'subj' }, { text: 'القِصَّةَ', role: 'obj' }, { text: 'مِنَ', role: 'prep' }, { text: 'الجَدَّةِ', role: 'mjr' }] },
        { id: 'l4f6', emoji: '🪐📖', words: [{ text: 'قَرَأَ', role: 'verb' }, { text: 'التِّلْميذُ', role: 'subj' }, { text: 'مَعْلومَةً', role: 'obj' }, { text: 'عَنِ', role: 'prep' }, { text: 'الكَواكِبِ', role: 'mjr' }] },
        { id: 'l4f7', emoji: '🎂🍽️', words: [{ text: 'وَضَعَتِ', role: 'verb' }, { text: 'الأُمُّ', role: 'subj' }, { text: 'الكَعْكَةَ', role: 'obj' }, { text: 'فِي', role: 'prep' }, { text: 'الصَّحْنِ', role: 'mjr' }] },
        { id: 'l4f8', emoji: '🐦🏡', words: [{ text: 'نَقَلَ', role: 'verb' }, { text: 'العُصْفورُ', role: 'subj' }, { text: 'القَشَّ', role: 'obj' }, { text: 'إِلى', role: 'prep' }, { text: 'العُشِّ', role: 'mjr' }] }
    ];

    const HARAKAT_CASES = [
        { id: 'h1', kind: 'ending', emoji: '🍎👨🏽‍🌾', sentencePre: 'قَطَفَ ', targetStem: 'الفَلّاح', sentencePost: ' التُّفّاحَةَ.', role: 'subj', correctEnding: 'damma', correctWord: 'الفَلّاحُ', fullCorrect: 'قَطَفَ الفَلّاحُ التُّفّاحَةَ.', explain: '«الفَلّاحُ» فاعِلٌ مَرْفوعٌ ← الضَّمَّةُ (ـُ)!' },
        { id: 'h2', kind: 'ending', emoji: '📖👧🏻', sentencePre: 'قَرَأَتِ الطِّفْلَةُ ', targetStem: 'القِصَّة', sentencePost: '.', role: 'obj', correctEnding: 'fatha', correctWord: 'القِصَّةَ', fullCorrect: 'قَرَأَتِ الطِّفْلَةُ القِصَّةَ.', explain: '«القِصَّةَ» مَفْعولٌ بِه مَنْصوبٌ ← الفَتْحَةُ (ـَ)!' },
        { id: 'h3', kind: 'ending', emoji: '🏫👧🏽', sentencePre: 'ذَهَبَتْ ميرنا إِلى ', targetStem: 'المَدْرَسَة', sentencePost: '.', role: 'mjr', correctEnding: 'kasra', correctWord: 'المَدْرَسَةِ', fullCorrect: 'ذَهَبَتْ ميرنا إِلى المَدْرَسَةِ.', explain: '«المَدْرَسَةِ» سَبَقَها حَرْفُ الجَرِّ «إِلى» فَهِيَ اِسْمٌ مَجْرورٌ ← الكَسْرَةُ (ـِ)!' },
        { id: 'h4', kind: 'comedy', emoji: '🥛🐱', sillySentence: 'شَرِبَ الحَليبُ القِطَّ! 😄', prompt: 'هاها! هَلِ الحَليبُ يَشْرَبُ القِطَّ؟ صَحِّحي الجُمْلَةَ!', options: [{ text: 'شَرِبَ القِطُّ الحَليبَ.', ok: true }, { text: 'شَرِبَ القِطَّ الحَليبُ.', ok: false }], explain: '«القِطُّ» فاعِلٌ (ـُ) وَ«الحَليبَ» مَفْعولٌ بِه (ـَ)!' },
        { id: 'h5', kind: 'ending', emoji: '🐦🌿', sentencePre: 'وَقَفَ العُصْفورُ عَلى ', targetStem: 'الغُصْن', sentencePost: '.', role: 'mjr', correctEnding: 'kasra', correctWord: 'الغُصْنِ', fullCorrect: 'وَقَفَ العُصْفورُ عَلى الغُصْنِ.', explain: '«الغُصْنِ» بَعْدَ حَرْفِ الجَرِّ «عَلى» ← اِسْمٌ مَجْرورٌ بِالكَسْرَةِ (ـِ)!' },
        { id: 'h6', kind: 'ending', emoji: '🖼️🎨', sentencePre: 'رَسَمَ ', targetStem: 'الرَّسّام', sentencePost: ' البَحْرَ.', role: 'subj', correctEnding: 'damma', correctWord: 'الرَّسّامُ', fullCorrect: 'رَسَمَ الرَّسّامُ البَحْرَ.', explain: 'مَنْ رَسَمَ؟ «الرَّسّامُ» فاعِلٌ مَرْفوعٌ ← الضَّمَّةُ (ـُ)!' },
        { id: 'h7', kind: 'ending', emoji: '🌷👧🏽', sentencePre: 'لَعِبَتْ ميرنا فِي ', targetStem: 'الحَديقَة', sentencePost: '.', role: 'mjr', correctEnding: 'kasra', correctWord: 'الحَديقَةِ', fullCorrect: 'لَعِبَتْ ميرنا فِي الحَديقَةِ.', explain: '«الحَديقَةِ» بَعْدَ «فِي» ← اِسْمٌ مَجْرورٌ بِالكَسْرَةِ (ـِ)!' },
        { id: 'h8', kind: 'comedy', emoji: '🥕🐰', sillySentence: 'أَكَلَتِ الجَزَرَةُ الأَرْنَبَ! 😄', prompt: 'هَلِ الجَزَرَةُ تَأْكُلُ الأَرْنَبَ؟ صَحِّحي الفاعِلَ وَالمَفْعولَ بِه!', options: [{ text: 'أَكَلَ الأَرْنَبُ الجَزَرَةَ.', ok: true }, { text: 'أَكَلَ الأَرْنَبَ الجَزَرَةُ.', ok: false }], explain: '«الأَرْنَبُ» فاعِلٌ (ـُ) وَ«الجَزَرَةَ» مَفْعولٌ بِه (ـَ)!' },
        { id: 'h9', kind: 'ending', emoji: '🎂👩‍🍳', sentencePre: 'خَبَزَتِ الأُمُّ ', targetStem: 'الكَعْكَة', sentencePost: '.', role: 'obj', correctEnding: 'fatha', correctWord: 'الكَعْكَةَ', fullCorrect: 'خَبَزَتِ الأُمُّ الكَعْكَةَ.', explain: 'ماذا خَبَزَتِ الأُمُّ؟ «الكَعْكَةَ» مَفْعولٌ بِه ← الفَتْحَةُ (ـَ)!' },
        { id: 'h10', kind: 'ending', emoji: '✍️✏️', sentencePre: 'كَتَبَتِ البِنْتُ الدَّرْسَ بِـ', targetStem: 'القَلَم', sentencePost: '.', role: 'mjr', correctEnding: 'kasra', correctWord: 'القَلَمِ', fullCorrect: 'كَتَبَتِ البِنْتُ الدَّرْسَ بِالقَلَمِ.', explain: '«بِـ» حَرْفُ جَرٍّ مُتَّصِلٌ ← «القَلَمِ» اِسْمٌ مَجْرورٌ بِالكَسْرَةِ (ـِ)!' }
    ];

    const FREE_VOCAB = {
        verbs: [
            { id: 'draw',   icon: '🎨', m: 'رَسَمَ',   fAl: 'رَسَمَتِ',   fName: 'رَسَمَتْ' },
            { id: 'read',   icon: '📖', m: 'قَرَأَ',   fAl: 'قَرَأَتِ',   fName: 'قَرَأَتْ' },
            { id: 'put',    icon: '📦', m: 'وَضَعَ',   fAl: 'وَضَعَتِ',   fName: 'وَضَعَتْ' },
            { id: 'carry',  icon: '🎁', m: 'حَمَلَ',   fAl: 'حَمَلَتِ',   fName: 'حَمَلَتْ' },
            { id: 'watch',  icon: '👀', m: 'شاهَدَ',   fAl: 'شاهَدَتِ',   fName: 'شاهَدَتْ' },
            { id: 'find',   icon: '🔍', m: 'اِكْتَشَفَ', fAl: 'اِكْتَشَفَتِ', fName: 'اِكْتَشَفَتْ' }
        ],
        subjects: [
            { id: 'mirna',  icon: '👧🏽', text: 'ميرنا',       gender: 'f', startsWithAl: false },
            { id: 'girl',   icon: '👧🏻', text: 'الطِّفْلَةُ', gender: 'f', startsWithAl: true },
            { id: 'mom',    icon: '👩🏽', text: 'الأُمُّ',      gender: 'f', startsWithAl: true },
            { id: 'boy',    icon: '👦🏽', text: 'الوَلَدُ',    gender: 'm', startsWithAl: true },
            { id: 'bird',   icon: '🐦',  text: 'العُصْفورُ',  gender: 'm', startsWithAl: true },
            { id: 'artist', icon: '👨🏽‍🎨', text: 'الرَّسّامُ',  gender: 'm', startsWithAl: true }
        ],
        objects: [
            { id: 'painting', icon: '🖼️', text: 'اللَّوْحَةَ' },
            { id: 'story',    icon: '📚', text: 'القِصَّةَ' },
            { id: 'gift',     icon: '🎁', text: 'الهَدِيَّةَ' },
            { id: 'flower',   icon: '🌹', text: 'الوَرْدَةَ' },
            { id: 'butterfly',icon: '🦋', text: 'الفَراشَةَ' },
            { id: 'book',     icon: '📘', text: 'الكِتابَ' }
        ],
        jarPhrases: [
            { id: 'none',    icon: '➖', prep: '',     mjr: '',            label: 'بِدونِ حَرْفِ جَرّ (٣ أَرْكان)' },
            { id: 'garden',  icon: '🌷', prep: 'فِي',  mjr: 'الحَديقَةِ',  label: 'فِي الحَديقَةِ' },
            { id: 'table',   icon: '🪑', prep: 'عَلى', mjr: 'الطّاوِلَةِ', label: 'عَلى الطّاوِلَةِ' },
            { id: 'school',  icon: '🏫', prep: 'إِلى', mjr: 'المَدْرَسَةِ', label: 'إِلى المَدْرَسَةِ' },
            { id: 'notebook',icon: '📒', prep: 'فِي',  mjr: 'الدَّفْتَرِ', label: 'فِي الدَّفْتَرِ' },
            { id: 'orchard', icon: '🌳', prep: 'مِنَ', mjr: 'البُسْتانِ',  label: 'مِنَ البُسْتانِ' }
        ]
    };

    /* ── FORMAL COMPREHENSIVE MASTERY EXAM (20 QUESTIONS = 5 DOMAINS × 4) ── */
    const EXAM_DOMAINS = [
        { id: 'verb_subj', title: '١. الفِعْلُ وَالفاعِلُ',            levelLink: 'level1', icon: '🎬👑' },
        { id: 'object',    title: '٢. المَفْعولُ بِه وَبِناءُ الجُمْلَة', levelLink: 'level2', icon: '🎁🧩' },
        { id: 'prep',      title: '٣. حُروفُ الجَرِّ (مُنْفَصِلَة وَمُتَّصِلَة)', levelLink: 'level3', icon: '🧲' },
        { id: 'mjr_har',   title: '٤. الاِسْمُ المَجْرورُ وَالحَرَكاتُ',   levelLink: 'level4', icon: '⚓👑' },
        { id: 'full_5',    title: '٥. التَّحْليلُ الشّامِلُ لِلْجُمْلَةِ الكامِلَة', levelLink: 'level4', icon: '🏆' }
    ];

    const COMPREHENSIVE_EXAM = [
        // Domain 1: Verb & Subject (4 pts)
        { id: 'e1',  domain: 'verb_subj', prompt: 'فِي جُمْلَةِ «غَرَّدَ العُصْفورُ»، ما هُوَ الفِعْلُ؟', options: ['غَرَّدَ', 'العُصْفورُ', 'لا يُوجَدُ فِعْل'], correctIdx: 0, explain: '«غَرَّدَ» هُوَ الحَدَثُ الَّذي قامَ بِه العُصْفورُ فَهُوَ الفِعْلُ.' },
        { id: 'e2',  domain: 'verb_subj', prompt: 'فِي جُمْلَةِ «ضَحِكَتِ الطِّفْلَةُ»، ما هُوَ الفاعِلُ؟', options: ['ضَحِكَتِ', 'الطِّفْلَةُ', 'السَّعادَةُ'], correctIdx: 1, explain: 'مَنْ ضَحِكَ؟ «الطِّفْلَةُ» هِيَ الفاعِلُ المَرْفوعُ بِالضَّمَّةِ.' },
        { id: 'e3',  domain: 'verb_subj', prompt: 'أَكْمِلي بِفِعْلٍ يُناسِبُ الفاعِلَ: «_____ ميرنا فِي المُسابَقَةِ».', options: ['فازَ', 'فازَتْ', 'فازوا'], correctIdx: 1, explain: '«ميرنا» فاعِلٌ مُؤَنَّثٌ ← يَحْتاجُ الفِعْلَ المُؤَنَّثَ «فازَتْ»!' },
        { id: 'e4',  domain: 'verb_subj', prompt: 'ما هِيَ حَرَكَةُ آخِرِ الفاعِلِ المُفْرَدِ دائِماً؟', options: ['الفَتْحَةُ (ـَ)', 'الكَسْرَةُ (ـِ)', 'الضَّمَّةُ (ـُ)'], correctIdx: 2, explain: 'الفاعِلُ مَرْفوعٌ وَعَلامَتُهُ الضَّمَّةُ (ـُ) دائِماً!' },

        // Domain 2: Object & Sentence Building (4 pts)
        { id: 'e5',  domain: 'object', prompt: 'فِي جُمْلَةِ «تَصْنَعُ النَّحْلَةُ العَسَلَ»، ما هُوَ المَفْعولُ بِه؟', options: ['تَصْنَعُ', 'النَّحْلَةُ', 'العَسَلَ'], correctIdx: 2, explain: 'ماذا تَصْنَعُ النَّحْلَةُ؟ «العَسَلَ» هُوَ المَفْعولُ بِه.' },
        { id: 'e6',  domain: 'object', prompt: 'فِي جُمْلَةِ «فَتَحَتْ ميرنا الكِتابَ الجَديدَ»، أَيْنَ المَفْعولُ بِه؟', options: ['ميرنا', 'الكِتابَ', 'الجَديدَ'], correctIdx: 1, explain: 'ماذا فَتَحَتْ ميرنا؟ «الكِتابَ» (أَمّا «الجَديدَ» فَصِفَةٌ).' },
        { id: 'e7',  domain: 'object', prompt: 'اِخْتاري الجُمْلَةَ الفِعْلِيَّةَ الصَّحيحَةَ مَعْنىً وَحَرَكاتٍ:', options: ['أَكَلَتِ الجَزَرَةُ الأَرْنَبَ.', 'أَكَلَ الأَرْنَبُ الجَزَرَةَ.', 'أَكَلَ الأَرْنَبَ الجَزَرَةُ.'], correctIdx: 1, explain: '«الأَرْنَبُ» فاعِلٌ بِالضَّمَّةِ، وَ«الجَزَرَةَ» مَفْعولٌ بِه بِالفَتْحَةِ!' },
        { id: 'e8',  domain: 'object', prompt: 'رَتِّبي الكَلِماتِ (القِصَّةَ / الطِّفْلَةُ / قَرَأَتِ) فِي جُمْلَةٍ فِعْلِيَّةٍ صَحيحَةٍ:', options: ['قَرَأَتِ الطِّفْلَةُ القِصَّةَ.', 'قَرَأَتِ القِصَّةَ الطِّفْلَةُ.', 'الطِّفْلَةُ القِصَّةَ قَرَأَتِ.'], correctIdx: 0, explain: 'التَّرْتيبُ الأَساسِيُّ: فِعْلٌ (قَرَأَتِ) ← فاعِلٌ (الطِّفْلَةُ) ← مَفْعولٌ بِه (القِصَّةَ).' },

        // Domain 3: Prepositions — Detached & Attached (4 pts)
        { id: 'e9',  domain: 'prep', prompt: 'فِي جُمْلَةِ «وَقَفَ العُصْفورُ عَلى الغُصْنِ»، ما هُوَ حَرْفُ الجَرِّ؟', options: ['وَقَفَ', 'عَلى', 'الغُصْنِ'], correctIdx: 1, explain: '«عَلى» مِنْ حُروفِ الجَرِّ المُنْفَصِلَةِ.' },
        { id: 'e10', domain: 'prep', prompt: 'أَيُّ حَرْفِ جَرٍّ يُكْمِلُ الجُمْلَةَ بِشَكْلٍ صَحيحٍ؟ «ذَهَبَتْ ميرنا ____ المَكْتَبَةِ».', options: ['إِلى', 'عَلى', 'عَنْ'], correctIdx: 0, explain: 'مَعَ الذَّهابِ وَالوِجْهَةِ نَسْتَخْدِمُ حَرْفَ الجَرِّ «إِلى».' },
        { id: 'e11', domain: 'prep', prompt: 'فِي جُمْلَةِ «كَتَبَتِ التِّلْميذَةُ بِالقَلَمِ»، ما هُوَ حَرْفُ الجَرِّ المُتَّصِلُ؟', options: ['التّاءُ فِي «كَتَبَتِ»', 'الباءُ (بِـ) فِي «بِالقَلَمِ»', 'الميمُ فِي «القَلَمِ»'], correctIdx: 1, explain: 'الباءُ (بِـ) حَرْفُ جَرٍّ مُتَّصِلٌ يَجُرُّ كَلِمَةَ «القَلَمِ» بِالكَسْرَةِ!' },
        { id: 'e12', domain: 'prep', prompt: 'أَيُّ مَجموعَةٍ تَحْتَوي عَلى حُروفِ جَرٍّ فَقَط؟', options: ['مِنْ، إِلى، عَلى، فِي', 'كَتَبَ، قَرَأَ، رَسَمَ', 'الطِّفْلُ، الكِتابَ، القَلَمِ'], correctIdx: 0, explain: '«مِنْ، إِلى، عَلى، فِي» كُلُّها حُروفُ جَرٍّ!' },

        // Domain 4: Prepositional Noun & All 3 Case Endings (4 pts)
        { id: 'e13', domain: 'mjr_har', prompt: 'فِي جُمْلَةِ «يَسْبَحُ السَّمَكُ فِي البَحْرِ»، ما هُوَ الاِسْمُ المَجْرورُ؟', options: ['السَّمَكُ', 'فِي', 'البَحْرِ'], correctIdx: 2, explain: '«البَحْرِ» جاءَ مُباشَرَةً بَعْدَ حَرْفِ الجَرِّ «فِي» فَهُوَ الاِسْمُ المَجْرورُ!' },
        { id: 'e14', domain: 'mjr_har', prompt: 'ما الحَرَكَةُ الصَّحيحَةُ عَلى آخِرِ كَلِمَةِ «الشَّجَرَة» فِي «قَطَفَ الفَلّاحُ التُّفّاحَةَ مِنَ الشَّجَرَ___»؟', options: ['الضَّمَّةُ (الشَّجَرَةُ)', 'الفَتْحَةُ (الشَّجَرَةَ)', 'الكَسْرَةُ (الشَّجَرَةِ)'], correctIdx: 2, explain: 'سَبَقَها حَرْفُ الجَرِّ «مِنَ» ← اِسْمٌ مَجْرورٌ وَعَلامَتُهُ الكَسْرَةُ (الشَّجَرَةِ)!' },
        { id: 'e15', domain: 'mjr_har', prompt: 'ما الحَرَكَةُ الصَّحيحَةُ عَلى آخِرِ كَلِمَةِ «الكَعْكَة» فِي «خَبَزَتِ الأُمُّ الكَعْكَ___ فِي المَطْبَخِ»؟', options: ['الضَّمَّةُ (الكَعْكَةُ)', 'الفَتْحَةُ (الكَعْكَةَ)', 'الكَسْرَةُ (الكَعْكَةِ)'], correctIdx: 1, explain: '«الكَعْكَةَ» مَفْعولٌ بِه (وَقَعَ عَلَيْها الخَبْزُ) ← الفَتْحَةُ (ـَ)!' },
        { id: 'e16', domain: 'mjr_har', prompt: 'فِي جُمْلَةِ «قَدَّمَتْ ميرنا هَدِيَّةً لِلْمُعَلِّمَةِ»، كَلِمَةُ «المُعَلِّمَةِ» هِيَ:', options: ['فاعِلٌ مَرْفوعٌ', 'مَفْعولٌ بِه مَنْصوبٌ', 'اِسْمٌ مَجْرورٌ بِحَرْفِ اللّامِ (لِـ)'], correctIdx: 2, explain: 'سَبَقَها حَرْفُ الجَرِّ المُتَّصِلُ «لِـ» فَهِيَ اِسْمٌ مَجْرورٌ بِالكَسْرَةِ!' },

        // Domain 5: Full 5-Part Sentence Mastery (4 pts)
        { id: 'e17', domain: 'full_5', prompt: 'فِي «وَضَعَتِ البِنْتُ الكِتابَ عَلى الطّاوِلَةِ»، ما مَوْقِعُ كَلِمَةِ «الطّاوِلَةِ»؟', options: ['فاعِلٌ', 'مَفْعولٌ بِه', 'اِسْمٌ مَجْرورٌ'], correctIdx: 2, explain: 'جاءَتْ بَعْدَ حَرْفِ الجَرِّ «عَلى» وَآخِرُها كَسْرَةٌ ← اِسْمٌ مَجْرورٌ!' },
        { id: 'e18', domain: 'full_5', prompt: 'فِي «حَمَلَ الوَلَدُ الحَقيبَةَ إِلى المَدْرَسَةِ»، ما هُما الفاعِلُ وَالمَفْعولُ بِه عَلى التَّرْتيب؟', options: ['الوَلَدُ ← الحَقيبَةَ', 'الحَقيبَةَ ← المَدْرَسَةِ', 'حَمَلَ ← الوَلَدُ'], correctIdx: 0, explain: 'مَنْ حَمَلَ؟ «الوَلَدُ» (فاعِل) ← ماذا حَمَلَ؟ «الحَقيبَةَ» (مَفْعول بِه)!' },
        { id: 'e19', domain: 'full_5', prompt: 'اِخْتاري الجُمْلَةَ المَضْبوطَةَ بِالحَرَكاتِ الثَّلاثِ صَحيحاً (ـُ / ـَ / ـِ):', options: ['رَسَمَ الطِّفْلُ الوَرْدَةَ فِي الدَّفْتَرِ.', 'رَسَمَ الطِّفْلَ الوَرْدَةُ فِي الدَّفْتَرَ.', 'رَسَمَ الطِّفْلُ الوَرْدَةِ فِي الدَّفْتَرُ.'], correctIdx: 0, explain: 'الطِّفْلُ (فاعِل بِالضَّمَّةِ) + الوَرْدَةَ (مَفْعول بِه بِالفَتْحَةِ) + فِي الدَّفْتَرِ (جارٌّ وَمَجْرورٌ بِالكَسْرَةِ)!' },
        { id: 'e20', domain: 'full_5', prompt: 'أَيُّ جُمْلَةٍ تَضُمُّ الأَرْكانَ الخَمْسَةَ كُلَّها (فِعْل + فاعِل + مَفْعول بِه + حَرْف جَرّ + اِسْم مَجْرور)؟', options: ['نامَ القِطُّ الصَّغيرُ.', 'ذَهَبَتْ ميرنا إِلى الحَديقَةِ.', 'قَرَأَتِ التِّلْميذَةُ القِصَّةَ فِي المَكْتَبَةِ.'], correctIdx: 2, explain: 'قَرَأَتِ (فِعْل) + التِّلْميذَةُ (فاعِل) + القِصَّةَ (مَفْعول بِه) + فِي (حَرْف جَرّ) + المَكْتَبَةِ (اِسْم مَجْرور)!' }
    ];

    /* ── PURE VALIDATION & GRADING FUNCTIONS (EXPORTED FOR UNIT TESTS) ───── */
    function validateRoleSelection(caseItem, wordIdx, selectedRole) {
        if (!caseItem || !Array.isArray(caseItem.words) || !caseItem.words[wordIdx]) {
            return { ok: false, reason: 'invalid' };
        }
        const word = caseItem.words[wordIdx];
        const expectedRole = caseItem.kind === 'pick' ? caseItem.targetRole : selectedRole;
        if (word.role === expectedRole) {
            return { ok: true, role: word.role, word: word.text };
        }
        return {
            ok: false,
            actualRole: word.role,
            expectedRole,
            reason: word.role === 'extra' ? 'extra_word' : 'wrong_role'
        };
    }

    function validateSentenceBuild(mission, slots) {
        const isTwoPart = mission && !mission.correct.obj;
        if (!mission || !slots || !slots.verb || !slots.subj || (!isTwoPart && !slots.obj)) {
            return {
                ok: false, code: 'incomplete',
                message: isTwoPart ? 'اِمْلَئي خانَتَيِ الفِعْلِ وَالفاعِلِ أَوَّلاً!' : 'اِمْلَئي الخاناتِ الثَّلاثَ (الفِعْل، الفاعِل، المَفْعول بِه) أَوَّلاً!'
            };
        }
        const { verb, subj, obj } = slots;
        const c = mission.correct;

        if (verb === c.verb && subj === c.subj && (isTwoPart || obj === c.obj)) {
            const sent = isTwoPart ? `${verb} ${subj}.` : `${verb} ${subj} ${obj}.`;
            return { ok: true, code: 'exact', sentence: sent, message: `🎬 بَرافو يا مُخْرِجَة! جُمْلَةٌ فِعْلِيَّةٌ صَحيحَةٌ وَمُتْقَنَةٌ: «${sent}»` };
        }

        if (!isTwoPart && subj === c.obj && obj === c.subj) {
            return {
                ok: false, code: 'swapped_subj_obj',
                message: `😄 مَشْهَدٌ مُضْحِك! بَدَّلْتِ بَيْنَ الفاعِلِ وَالمَفْعولِ بِه — «${c.subj}» هُوَ مَنْ قامَ بِالفِعْل، وَ«${c.obj}» هُوَ المَفْعولُ بِه!`
            };
        }

        const verbEntry = mission.bank.find(x => x.text === verb);
        const subjEntry = mission.bank.find(x => x.text === subj);
        if (verbEntry && verbEntry.role === 'verb' && subj === c.subj && (isTwoPart || obj === c.obj) && subjEntry && verbEntry.gender !== subjEntry.gender) {
            return {
                ok: false, code: 'gender_mismatch',
                message: subjEntry.gender === 'f'
                    ? `💡 قَريبَةٌ جِدّاً! الفاعِلُ «${subj}» مُؤَنَّثٌ، فَيَحْتاجُ فِعْلاً بِتاءِ التَّأْنيثِ: «${c.verb}»!`
                    : `💡 قَريبَةٌ جِدّاً! الفاعِلُ «${subj}» مُذَكَّرٌ، فَيَحْتاجُ الفِعْلَ المُذَكَّرَ: «${c.verb}»!`
            };
        }

        return {
            ok: false, code: 'order_mismatch',
            message: isTwoPart
                ? '💡 تَذَكَّري التَّرْتيبَ: ١. الفِعْلُ (ماذا حَدَثَ؟) ← ٢. الفاعِلُ (مَنْ فَعَلَ؟)!'
                : '💡 تَذَكَّري التَّرْتيبَ الذَّهَبِيَّ: ١. الفِعْلُ ← ٢. الفاعِلُ ← ٣. المَفْعولُ بِه!'
        };
    }

    function composeFreeSentence(verbId, subjId, objId, jarId) {
        const v = FREE_VOCAB.verbs.find(x => x.id === verbId) || FREE_VOCAB.verbs[0];
        const s = FREE_VOCAB.subjects.find(x => x.id === subjId) || FREE_VOCAB.subjects[0];
        const o = FREE_VOCAB.objects.find(x => x.id === objId) || FREE_VOCAB.objects[0];
        const j = FREE_VOCAB.jarPhrases.find(x => x.id === jarId) || FREE_VOCAB.jarPhrases[0];
        const verbWord = s.gender === 'f' ? (s.startsWithAl ? v.fAl : v.fName) : v.m;
        const hasJar = Boolean(j && j.prep && j.mjr);
        const sentence = hasJar
            ? `${verbWord} ${s.text} ${o.text} ${j.prep} ${j.mjr}.`
            : `${verbWord} ${s.text} ${o.text}.`;
        return {
            verb: verbWord,
            subj: s.text,
            obj: o.text,
            prep: hasJar ? j.prep : '',
            mjr: hasJar ? j.mjr : '',
            hasJar,
            sentence,
            icons: hasJar ? `${s.icon} ${v.icon} ${o.icon} ${j.icon}` : `${s.icon} ${v.icon} ${o.icon}`,
            gender: s.gender
        };
    }

    function validateHarakatChoice(item, choice) {
        if (!item) return { ok: false };
        if (item.kind === 'ending') {
            return { ok: choice === item.correctEnding, explain: item.explain };
        }
        const opt = item.options && item.options[Number(choice)];
        return { ok: Boolean(opt && opt.ok), explain: item.explain };
    }

    function gradeComprehensiveExam(answersMap) {
        let score = 0;
        const domainMap = Object.fromEntries(EXAM_DOMAINS.map(d => [d.id, { ...d, score: 0, total: 0 }]));
        const mistakes = [];

        const details = COMPREHENSIVE_EXAM.map(q => {
            const picked = answersMap ? answersMap[q.id] : undefined;
            const ok = picked === q.correctIdx;
            if (domainMap[q.domain]) {
                domainMap[q.domain].total += 1;
                if (ok) domainMap[q.domain].score += 1;
            }
            if (ok) score += 1;
            else mistakes.push({ id: q.id, prompt: q.prompt, pickedText: (picked !== undefined && q.options[picked]) ? q.options[picked] : 'لَمْ تُجِب', correctText: q.options[q.correctIdx], explain: q.explain });
            return { id: q.id, domain: q.domain, ok, picked, correctIdx: q.correctIdx };
        });

        const domains = EXAM_DOMAINS.map(d => {
            const item = domainMap[d.id];
            return { ...item, mastered: item.score >= 3 };
        });

        let gradeLabel = 'تَحْتاجُ مُراجَعَةً هَادِئَة';
        if (score >= 18) gradeLabel = 'مُمْتازٌ بِامْتِياز — مُحْتَرِفَةٌ بِجَدارَة 🏆';
        else if (score >= 15) gradeLabel = 'جَيِّدٌ جِدّاً — تَمَكُّنٌ رائِع 🌟';
        else if (score >= 12) gradeLabel = 'جَيِّد — خُطْوَةٌ قَريبَةٌ مِنَ الاِحْتِراف 👍';

        return { score, total: COMPREHENSIVE_EXAM.length, passed: score >= 15, gradeLabel, domains, mistakes, details };
    }

    function cleanProgress(raw) {
        const base = {
            level1Done: 0,
            level2Done: 0,
            level3Done: 0,
            level4Done: 0,
            bestExam: 0,
            authoredStories: [],
            starsEarned: 0
        };
        if (!raw || typeof raw !== 'object') return base;
        base.level1Done = Math.max(0, Math.min(LEVEL1_CHALLENGES.length, Math.floor(Number(raw.level1Done) || 0)));
        base.level2Done = Math.max(0, Math.min(SPOTLIGHT_CASES.length + BUILDER_MISSIONS.length, Math.floor(Number(raw.level2Done) || 0)));
        base.level3Done = Math.max(0, Math.min(LEVEL3_PREPO_DRILLS.length, Math.floor(Number(raw.level3Done) || 0)));
        base.level4Done = Math.max(0, Math.min(LEVEL4_FULL_SENTENCES.length + HARAKAT_CASES.length, Math.floor(Number(raw.level4Done) || 0)));
        base.bestExam = Math.max(0, Math.min(COMPREHENSIVE_EXAM.length, Math.floor(Number(raw.bestExam) || 0)));
        if (Array.isArray(raw.authoredStories)) {
            base.authoredStories = raw.authoredStories
                .filter(x => x && typeof x.sentence === 'string' && x.sentence.trim().length > 0)
                .slice(0, 12)
                .map(x => ({ sentence: String(x.sentence).slice(0, 140), icons: String(x.icons || '🎬').slice(0, 24) }));
        }
        base.starsEarned = Math.max(0, Math.floor(Number(raw.starsEarned) || 0));
        return base;
    }

    /* ── RUNTIME STATE, AUDIO & STORAGE ──────────────────────────────────── */
    let containerEl = null;
    let progress = cleanProgress(null);
    let audioCtx = null;
    let voiceOn = true;

    const state = {
        mode: 'hub', // 'hub' | 'level1' | 'level2' | 'level3' | 'level4' | 'exam'

        // Level 1 (Verb + Subject)
        l1Tab: 'learn', // 'learn' | 'practice'
        l1SceneIdx: 0,
        l1Focus: 'verb',
        l1Idx: 0,
        l1Solved: false,
        l1WrongIdx: null,
        l1ShowHint: false,
        l1Slots: { verb: null, subj: null },
        l1ActiveSlot: 'verb',
        l1Feedback: null,

        // Level 2 (Verb + Subject + Object)
        l2Tab: 'stage', // 'stage' | 'spotlight' | 'builder'
        sceneIdx: 0,
        focusRole: 'verb',
        spIdx: 0,
        spStamp: 'verb',
        spTagged: {},
        spSolved: false,
        spWrongIdx: null,
        spShowHint: false,
        spFeedback: null,
        bIdx: 0,
        bSlots: { verb: null, subj: null, obj: null },
        bActiveSlot: 'verb',
        bSolved: false,
        bFeedback: null,

        // Level 3 (Prepositions & Prepositional Noun)
        l3Tab: 'map', // 'map' | 'drills'
        l3PrepId: 'min',
        l3Idx: 0,
        l3Stamp: 'prep',
        l3Tagged: {},
        l3Picked: null,
        l3Solved: false,
        l3WrongIdx: null,
        l3ShowHint: false,
        l3Feedback: null,

        // Level 4 (Full 5-Part Sentences + 3-Way Harakat + Free 5-Part Story-Maker)
        l4Tab: 'full', // 'full' | 'harakat' | 'free'
        l4Idx: 0,
        l4Stamp: 'verb',
        l4Tagged: {},
        l4Solved: false,
        l4WrongIdx: null,
        l4Feedback: null,
        hIdx: 0,
        hSolved: false,
        hPicked: null,
        hFeedback: null,
        freeVerb: 'draw',
        freeSubj: 'mirna',
        freeObj: 'butterfly',
        freeJar: 'notebook',
        freeBanner: null,

        // Formal Comprehensive Exam (20 Questions)
        examIdx: 0,
        examAnswers: {},
        examLocked: false,
        examFeedback: null,
        examFinished: false
    };

    function loadProgress() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            progress = cleanProgress(raw ? JSON.parse(raw) : null);
        } catch (e) {
            progress = cleanProgress(null);
        }
    }

    function saveProgress() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
        } catch (e) {}
    }

    function awardAppStars(stars, xp) {
        progress.starsEarned += stars;
        saveProgress();
        if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
            try { app.addReward(stars, xp); } catch (e) {}
        }
    }

    function playTone(kind) {
        try {
            if (typeof window === 'undefined') return;
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            if (!audioCtx || audioCtx.state === 'closed') audioCtx = new Ctx();
            if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
            const now = audioCtx.currentTime;
            const seq = kind === 'ok'
                ? [[523.25, 0, 0.11], [659.25, 0.08, 0.13], [783.99, 0.16, 0.2]]
                : kind === 'tap'
                ? [[493.88, 0, 0.09], [587.33, 0.05, 0.11]]
                : [[260, 0, 0.12], [215, 0.09, 0.15]];
            seq.forEach(([freq, delay, dur]) => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = kind === 'err' ? 'triangle' : 'sine';
                osc.frequency.setValueAtTime(freq, now + delay);
                gain.gain.setValueAtTime(0.001, now + delay);
                gain.gain.exponentialRampToValueAtTime(0.085, now + delay + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start(now + delay);
                osc.stop(now + delay + dur + 0.02);
            });
        } catch (e) {}
    }

    function speakArabic(text, force) {
        if (!force && !voiceOn) return;
        try {
            if (typeof window === 'undefined' || !window.speechSynthesis) return;
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(String(text));
            u.lang = 'ar-SA';
            u.rate = 0.88;
            window.speechSynthesis.speak(u);
        } catch (e) {}
    }

    function cleanup() {
        try {
            if (typeof window !== 'undefined' && window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
        } catch (e) {}
        if (audioCtx && audioCtx.state !== 'closed') {
            audioCtx.close().catch(() => {});
            audioCtx = null;
        }
    }

    /* ── RESET HELPERS ───────────────────────────────────────────────────── */
    function resetL1Practice(idx) {
        state.l1Idx = Math.max(0, Math.min(LEVEL1_CHALLENGES.length - 1, idx));
        state.l1Solved = false;
        state.l1WrongIdx = null;
        state.l1ShowHint = false;
        state.l1Slots = { verb: null, subj: null };
        state.l1ActiveSlot = 'verb';
        state.l1Feedback = null;
    }

    function resetSpotlightCase(idx) {
        state.spIdx = Math.max(0, Math.min(SPOTLIGHT_CASES.length - 1, idx));
        state.spStamp = 'verb';
        state.spTagged = {};
        state.spSolved = false;
        state.spWrongIdx = null;
        state.spShowHint = false;
        state.spFeedback = null;
    }

    function resetBuilderMission(idx) {
        state.bIdx = Math.max(0, Math.min(BUILDER_MISSIONS.length - 1, idx));
        state.bSlots = { verb: null, subj: null, obj: null };
        state.bActiveSlot = 'verb';
        state.bSolved = false;
        state.bFeedback = null;
    }

    function resetL3Drill(idx) {
        state.l3Idx = Math.max(0, Math.min(LEVEL3_PREPO_DRILLS.length - 1, idx));
        state.l3Stamp = 'prep';
        state.l3Tagged = {};
        state.l3Picked = null;
        state.l3Solved = false;
        state.l3WrongIdx = null;
        state.l3ShowHint = false;
        state.l3Feedback = null;
    }

    function resetL4Full(idx) {
        state.l4Idx = Math.max(0, Math.min(LEVEL4_FULL_SENTENCES.length - 1, idx));
        state.l4Stamp = 'verb';
        state.l4Tagged = {};
        state.l4Solved = false;
        state.l4WrongIdx = null;
        state.l4Feedback = null;
    }

    function resetHarakatCase(idx) {
        state.hIdx = Math.max(0, Math.min(HARAKAT_CASES.length - 1, idx));
        state.hSolved = false;
        state.hPicked = null;
        state.hFeedback = null;
    }

    function resetExam() {
        state.examIdx = 0;
        state.examAnswers = {};
        state.examLocked = false;
        state.examFeedback = null;
        state.examFinished = false;
    }

    /* ── HTML RENDERERS ──────────────────────────────────────────────────── */
    function renderHud() {
        const isHub = state.mode === 'hub';
        return `
            <header class="st-hud">
                <div class="st-hud-group">
                    ${isHub
                        ? `<button type="button" class="st-hud-btn" data-st-action="exit-app">🏠 المَكْتَبَةُ الرَّئِيسِيَّة</button>`
                        : `<button type="button" class="st-hud-btn" data-st-action="go-mode" data-st-val="hub">↩️ سُلَّمُ المُسْتَوَيات</button>`
                    }
                    <button type="button" class="st-hud-btn ${voiceOn ? 'is-voice-on' : ''}" data-st-action="toggle-voice">
                        ${voiceOn ? '🔊 الصَّوْتُ يَعْمَل' : '🔇 الصَّوْتُ صامِت'}
                    </button>
                </div>
                <div class="st-hud-group">
                    <span class="st-pill">📖 قِصَصي: ${toArabicDigits(progress.authoredStories.length)}</span>
                    <span class="st-pill">📜 الاِخْتِبارُ الشّامِل: ${toArabicDigits(progress.bestExam)} / ٢٠</span>
                </div>
            </header>`;
    }

    function renderHub() {
        return `
            <section class="st-hero">
                <div class="st-hero-top">
                    <div>
                        <h1 class="st-hero-title">🎭 مَسْرَحُ المُخْرِجَةِ ميرنا — سُلَّمُ إِتْقانِ الجُمْلَةِ الفِعْلِيَّةِ وَحُروفِ الجَرّ</h1>
                        <p class="st-hero-sub">
                            رِحْلَةٌ ذَكِيَّةٌ مِنْ <strong>٤ مُسْتَوَياتٍ مُتَدَرِّجَةٍ</strong> تَبْدَأُ بِـ (الفِعْلِ وَالفاعِلِ) وَتَصِلُ إِلى (المَفْعولِ بِه وَحَرْفِ الجَرِّ وَالاِسْمِ المَجْرورِ)، ثُمَّ <strong>الاِخْتِبارُ النِّظامِيُّ الشّامِلُ (٢٠ دَرَجَة)</strong> لِفَحْصِ الاِتْقان!
                        </p>
                    </div>
                    <button type="button" class="st-ear-btn" data-st-action="speak" data-st-text="أهلاً يا ميرنا! ابدئي من المستوى الأول، الفعل والفاعل، ثم المفعول به، ثم حروف الجر والاسم المجرور، حتى تتقني كل شيء وتنجحي في الاختبار الشامل!" aria-label="استمعي للترحيب">🔊</button>
                </div>

                <div class="st-legend-grid">
                    <div class="st-legend-pill verb"><strong>🎬 الفِعْلُ</strong><span>ماذا حَدَثَ؟ (رَسَمَتْ)</span></div>
                    <div class="st-legend-pill subj"><strong>👑 الفاعِلُ</strong><span>مَنْ فَعَلَ؟ (ـُ الضَّمَّة)</span></div>
                    <div class="st-legend-pill obj"><strong>🎁 المَفْعولُ بِه</strong><span>عَلى ماذا وَقَعَ؟ (ـَ الفَتْحَة)</span></div>
                    <div class="st-legend-pill prep"><strong>🧲 حَرْفُ الجَرّ</strong><span>مِنْ، إِلى، عَنْ، عَلى، فِي، بِـ، لِـ، كَـ</span></div>
                    <div class="st-legend-pill mjr"><strong>⚓ الاِسْمُ المَجْرورُ</strong><span>بَعْدَ حَرْفِ الجَرّ (ـِ الكَسْرَة)</span></div>
                </div>
            </section>

            <section class="st-stations-grid">
                <button type="button" class="st-station-card" style="--sc-accent:#0f766e;--sc-soft:#e6f6f3;" data-st-action="go-mode" data-st-val="level1">
                    <div class="st-station-head">
                        <div class="st-station-ico">🌱</div>
                        <span class="st-station-badge">المُسْتَوى ١ • ${toArabicDigits(progress.level1Done)} / ٨</span>
                    </div>
                    <h3>المُسْتَوى الأَوَّل: الفِعْلُ وَالفاعِلُ</h3>
                    <p>نَبْدَأُ بِأَبْسَطِ جُمْلَةٍ فِعْلِيَّةٍ (فِعْلٌ + فاعِلٌ بِالضَّمَّةِ ـُ): ٤ مَشاهِدَ حَيَّةٍ + ٨ تَحَدِّياتِ تَمْييزٍ وَبِناء!</p>
                </button>

                <button type="button" class="st-station-card" style="--sc-accent:#c83e63;--sc-soft:#fdecf1;" data-st-action="go-mode" data-st-val="level2">
                    <div class="st-station-head">
                        <div class="st-station-ico">🎁</div>
                        <span class="st-station-badge">المُسْتَوى ٢ • ${toArabicDigits(progress.level2Done)} / ٢٢</span>
                    </div>
                    <h3>المُسْتَوى الثّاني: المَفْعولُ بِه</h3>
                    <p>نُضيفُ المَفْعولَ بِه (ـَ): ٦ مَشاهِدَ مُصَوَّرَةٍ + ١٢ تَحَدِّيَ أَضْواءٍ وَأَخْتامٍ + ١٠ مَشاهِدَ لِبِناءِ الجُمَل!</p>
                </button>

                <button type="button" class="st-station-card" style="--sc-accent:#1d4ed8;--sc-soft:#eaf1fe;" data-st-action="go-mode" data-st-val="level3">
                    <div class="st-station-head">
                        <div class="st-station-ico">🧲</div>
                        <span class="st-station-badge">المُسْتَوى ٣ • ${toArabicDigits(progress.level3Done)} / ١٠</span>
                    </div>
                    <h3>المُسْتَوى الثّالِث: حُروفُ الجَرِّ وَالاِسْمُ المَجْرور</h3>
                    <p>خَريطَةُ حُروفِ الجَرِّ الثَّمانِيَةِ (المُنْفَصِلَةِ وَالمُتَّصِلَةِ) + قِصَّةُ مِغْناطيسِ الكَسْرَةِ (ـِ) + ١٠ تَدْريباتٍ تَفاعُلِيَّة!</p>
                </button>

                <button type="button" class="st-station-card" style="--sc-accent:#6d28d9;--sc-soft:#f3ecfe;" data-st-action="go-mode" data-st-val="level4">
                    <div class="st-station-head">
                        <div class="st-station-ico">👑</div>
                        <span class="st-station-badge">المُسْتَوى ٤ • ${toArabicDigits(progress.level4Done)} / ١٨</span>
                    </div>
                    <h3>المُسْتَوى الرّابِع: الجُمْلَةُ الخُماسِيَّةُ وَالحَرَكاتُ الثَّلاث</h3>
                    <p>خَتْمُ الأَرْكانِ الخَمْسَةِ مَعاً + تَحَدّي الضَّمَّةِ وَالفَتْحَةِ وَالكَسْرَةِ + مَسْرَحُ التَّأْليفِ الحُرِّ وَكِتابُ قِصَصِ ميرنا!</p>
                </button>

                <button type="button" class="st-station-card is-exam" style="--sc-accent:#9f2d38;--sc-soft:#fef6df;" data-st-action="go-mode" data-st-val="exam">
                    <div class="st-station-head">
                        <div class="st-station-ico">📜</div>
                        <span class="st-station-badge">اِخْتِبارٌ نِظامِيٌّ • ${toArabicDigits(progress.bestExam)} / ٢٠</span>
                    </div>
                    <h3>الاِخْتِبارُ النِّظامِيُّ الشّامِلُ (٢٠ دَرَجَة)</h3>
                    <p>اِخْتِبارٌ شامِلٌ مِنْ ٢٠ سُؤالاً يَفْحَصُ المَهاراتِ الخَمْسَ كُلَّها، مَعَ بِطاقَةِ تَقْييمٍ تَفْصيلِيَّةٍ وَشَهادَةِ إِتْقانٍ قابِلَةٍ لِلطِّباعَة!</p>
                </button>
            </section>`;
    }

    /* ── LEVEL 1: VERB + SUBJECT FOUNDATION ──────────────────────────────── */
    function renderLevel1() {
        const isPrac = state.l1Tab === 'practice';
        const tabs = `
            <div class="st-tabs">
                <button type="button" class="st-tab ${!isPrac ? 'active' : ''}" data-st-action="l1-tab" data-st-val="learn">🎬 ١. مَشاهِدُ الفِعْلِ وَالفاعِل (٤)</button>
                <button type="button" class="st-tab ${isPrac ? 'active' : ''}" data-st-action="l1-tab" data-st-val="practice">🎯 ٢. تَدْريباتُ التَّمْييزِ وَالبِناء (٨)</button>
            </div>`;

        let inner = '';
        if (!isPrac) {
            const sc = LEVEL1_SCENES[state.l1SceneIdx] || LEVEL1_SCENES[0];
            const f = state.l1Focus;
            const meta = ROLE_META[f];
            const note = f === 'verb' ? sc.verbNote : sc.subjNote;
            const full = `${sc.verb} ${sc.subj}.`;
            inner = `
                <div class="st-theater-box">
                    <div class="st-scene-actors">
                        <div class="st-actor-bubble verb ${f === 'verb' ? 'is-focus' : ''}">
                            <span class="st-actor-emoji">${sc.actionEmoji}</span>
                            <span class="st-actor-tag">🎬 الفِعْلُ</span>
                        </div>
                        <span class="st-scene-arrow">⬅️</span>
                        <div class="st-actor-bubble subj ${f === 'subj' ? 'is-focus' : ''}">
                            <span class="st-actor-emoji">${sc.heroEmoji}</span>
                            <span class="st-actor-tag">👑 الفاعِلُ</span>
                        </div>
                    </div>
                    <p style="margin:0 0 8px;font-weight:800;color:#475569;font-size:0.92rem;">اِضْغَطي عَلى الكَلِمَةِ لِتَرَيْ الفِعْلَ وَالفاعِلَ وَتاجَ الضَّمَّةِ (ـُ):</p>
                    <div class="st-marquee-sentence">
                        <button type="button" class="st-word-tile role-verb ${f === 'verb' ? 'is-selected' : ''}" data-st-action="l1-focus" data-st-val="verb">
                            <span>${escapeHtml(sc.verb)}</span><span class="st-word-role-chip">🎬 فِعْل</span>
                        </button>
                        <button type="button" class="st-word-tile role-subj ${f === 'subj' ? 'is-selected' : ''}" data-st-action="l1-focus" data-st-val="subj">
                            <span>${escapeHtml(sc.subj)}</span><span class="st-word-role-chip">👑 فاعِل</span>
                        </button>
                    </div>
                    <div class="st-director-card ${f}">
                        <div style="font-weight:900;margin-bottom:4px;">${meta.icon} سُؤالُ المُخْرِجَة: «${meta.question}»</div>
                        <div>${escapeHtml(note)}</div>
                    </div>
                </div>
                <div class="st-btn-row">
                    <button type="button" class="st-btn st-btn-soft" data-st-action="l1-scene-prev" ${state.l1SceneIdx <= 0 ? 'disabled' : ''}>⏮️ السّابِق</button>
                    <button type="button" class="st-btn st-btn-verb" data-st-action="speak" data-st-text="${escapeHtml(full)}">🔊 اِسْمَعي الجُمْلَة</button>
                    ${state.l1SceneIdx < LEVEL1_SCENES.length - 1
                        ? `<button type="button" class="st-btn st-btn-curtain" data-st-action="l1-scene-next">⏭️ المَشْهَدُ التّالي</button>`
                        : `<button type="button" class="st-btn st-btn-curtain" data-st-action="l1-tab" data-st-val="practice">🎯 اِبْدَئي تَدْريباتِ المُسْتَوى ١!</button>`
                    }
                </div>`;
        } else {
            const cur = LEVEL1_CHALLENGES[state.l1Idx] || LEVEL1_CHALLENGES[0];
            const dots = LEVEL1_CHALLENGES.map((_, i) => `<span class="st-dot ${i < state.l1Idx ? 'done' : i === state.l1Idx ? 'now' : ''}"></span>`).join('');
            if (cur.kind === 'pick') {
                const tm = ROLE_META[cur.targetRole];
                inner = `
                    <div class="st-theater-box">
                        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                            <div class="st-dots">${dots}</div>
                            <span style="font-weight:900;color:#0f766e;">تَدْريب ${toArabicDigits(state.l1Idx + 1)} مِنْ ٨</span>
                        </div>
                        <div style="font-size:2.2rem;margin-bottom:6px;">${cur.emoji}</div>
                        <p style="font-size:1.1rem;font-weight:900;margin:0 0 12px;">اضْغَطي عَلى <strong style="color:${cur.targetRole === 'verb' ? '#0f766e' : '#b86f09'};">${tm.icon} ${tm.label}</strong> (${tm.question}):</p>
                        <div class="st-marquee-sentence">
                            ${cur.words.map((w, idx) => {
                                const rev = state.l1Solved && w.role === cur.targetRole;
                                return `<button type="button" class="st-word-tile ${rev ? 'role-' + w.role : ''} ${state.l1WrongIdx === idx ? 'is-wrong' : ''}" data-st-action="l1-pick" data-st-idx="${idx}" ${state.l1Solved ? 'disabled' : ''}>
                                    <span>${escapeHtml(w.text)}</span>
                                    ${rev ? `<span class="st-word-role-chip">${ROLE_META[w.role].icon} ${ROLE_META[w.role].short}</span>` : ''}
                                </button>`;
                            }).join('')}
                        </div>
                        ${state.l1ShowHint ? `<div class="st-banner info"><span>💡 ${escapeHtml(cur.hint)}</span></div>` : ''}
                    </div>`;
            } else {
                const used = new Set(Object.values(state.l1Slots).filter(Boolean));
                inner = `
                    <div class="st-theater-box">
                        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                            <div class="st-dots">${dots}</div>
                            <span style="font-weight:900;color:#0f766e;">بِناءُ جُمْلَة — ${toArabicDigits(state.l1Idx + 1)} مِنْ ٨</span>
                        </div>
                        <div style="font-size:2.4rem;margin-bottom:6px;">${cur.sceneIcons}</div>
                        <p style="font-size:1.05rem;font-weight:900;margin:0 0 10px;">${escapeHtml(cur.prompt)}</p>
                        <div class="st-slots-grid two-cols">
                            ${['verb', 'subj'].map(rk => {
                                const rm = ROLE_META[rk];
                                const val = state.l1Slots[rk];
                                return `<button type="button" class="st-slot ${rk} ${val ? 'filled' : ''}" style="${state.l1ActiveSlot === rk ? 'outline:3px solid #1a2b44;outline-offset:2px;' : ''}" data-st-action="l1-slot" data-st-val="${rk}">
                                    <span class="st-slot-label">${rm.icon} ${rm.label} (${rm.question})</span>
                                    <span class="st-slot-word">${val ? escapeHtml(val) : '_____'}</span>
                                </button>`;
                            }).join('')}
                        </div>
                        <div class="st-bank-grid">
                            ${cur.bank.map((it, idx) => `<button type="button" class="st-bank-chip ${used.has(it.text) ? 'used' : ''}" data-st-action="l1-bank" data-st-val="${escapeHtml(it.text)}" data-st-idx="${idx}" ${used.has(it.text) || state.l1Solved ? 'disabled' : ''}>${escapeHtml(it.text)}</button>`).join('')}
                        </div>
                        <div class="st-btn-row">
                            <button type="button" class="st-btn st-btn-verb" data-st-action="l1-check" ${state.l1Solved ? 'disabled' : ''}>✅ تَحَقَّقي مِنَ الجُمْلَة</button>
                            <button type="button" class="st-btn st-btn-soft" data-st-action="l1-clear" ${state.l1Solved ? 'disabled' : ''}>🔄 مَسْح</button>
                        </div>
                    </div>`;
            }
            if (state.l1Feedback) {
                inner += `<div class="st-banner ${state.l1Feedback.ok ? 'ok' : 'warn'}">
                    <span>${escapeHtml(state.l1Feedback.text)}</span>
                    ${state.l1Solved
                        ? (state.l1Idx < LEVEL1_CHALLENGES.length - 1
                            ? `<button type="button" class="st-btn st-btn-verb" data-st-action="l1-next">التّالي ⬅️</button>`
                            : `<button type="button" class="st-btn st-btn-curtain" data-st-action="go-mode" data-st-val="level2">🎁 اِنْتَقِلي لِلْمُسْتَوى ٢ (المَفْعول بِه)!</button>`)
                        : ''
                    }
                </div>`;
            }
        }

        return `
            <section class="st-stage">
                <div class="st-stage-head">
                    <div>
                        <h2 class="st-stage-title">🌱 المُسْتَوى الأَوَّل: الفِعْلُ وَالفاعِلُ</h2>
                        <p class="st-stage-sub">نَتْقِنُ أَوَّلاً الرُّكْنَيْنِ الأَساسِيَّيْنِ فِي كُلِّ جُمْلَةٍ فِعْلِيَّةٍ: ماذا حَدَثَ (الفِعْل) + مَنْ فَعَلَ (الفاعِل بِالضَّمَّةِ ـُ)!</p>
                    </div>
                </div>
                ${tabs}
                ${inner}
            </section>`;
    }

    /* ── LEVEL 2: ADDING THE OBJECT (STAGE + SPOTLIGHTS + BUILDER) ───────── */
    function renderLevel2() {
        const t = state.l2Tab;
        const tabs = `
            <div class="st-tabs">
                <button type="button" class="st-tab ${t === 'stage' ? 'active' : ''}" data-st-action="l2-tab" data-st-val="stage">🎬 ١. مَشاهِدُ الاِكْتِشاف (٦)</button>
                <button type="button" class="st-tab ${t === 'spotlight' ? 'active' : ''}" data-st-action="l2-tab" data-st-val="spotlight">🔦 ٢. أَضْواءٌ وَأَخْتام (١٢)</button>
                <button type="button" class="st-tab ${t === 'builder' ? 'active' : ''}" data-st-action="l2-tab" data-st-val="builder">🧩 ٣. بِناءُ الجُمَل (١٠)</button>
            </div>`;

        let inner = '';
        if (t === 'stage') {
            const sc = DISCOVERY_SCENES[state.sceneIdx] || DISCOVERY_SCENES[0];
            const f = state.focusRole;
            const meta = ROLE_META[f];
            const note = f === 'verb' ? sc.verbNote : f === 'subj' ? sc.subjNote : sc.objNote;
            const full = `${sc.verb} ${sc.subj} ${sc.obj}.`;
            inner = `
                <div class="st-theater-box">
                    <div class="st-scene-actors">
                        <div class="st-actor-bubble verb ${f === 'verb' ? 'is-focus' : ''}"><span class="st-actor-emoji">${sc.actionEmoji}</span><span class="st-actor-tag">🎬 الفِعْلُ</span></div>
                        <span class="st-scene-arrow">⬅️</span>
                        <div class="st-actor-bubble subj ${f === 'subj' ? 'is-focus' : ''}"><span class="st-actor-emoji">${sc.heroEmoji}</span><span class="st-actor-tag">👑 الفاعِلُ</span></div>
                        <span class="st-scene-arrow">⬅️</span>
                        <div class="st-actor-bubble obj ${f === 'obj' ? 'is-focus' : ''}"><span class="st-actor-emoji">${sc.propEmoji}</span><span class="st-actor-tag">🎁 المَفْعولُ بِه</span></div>
                    </div>
                    <div class="st-marquee-sentence">
                        <button type="button" class="st-word-tile role-verb ${f === 'verb' ? 'is-selected' : ''}" data-st-action="stage-focus" data-st-val="verb"><span>${escapeHtml(sc.verb)}</span><span class="st-word-role-chip">🎬 فِعْل</span></button>
                        <button type="button" class="st-word-tile role-subj ${f === 'subj' ? 'is-selected' : ''}" data-st-action="stage-focus" data-st-val="subj"><span>${escapeHtml(sc.subj)}</span><span class="st-word-role-chip">👑 فاعِل</span></button>
                        <button type="button" class="st-word-tile role-obj ${f === 'obj' ? 'is-selected' : ''}" data-st-action="stage-focus" data-st-val="obj"><span>${escapeHtml(sc.obj)}</span><span class="st-word-role-chip">🎁 مَفْعولٌ بِه</span></button>
                    </div>
                    <div class="st-director-card ${f}">
                        <div style="font-weight:900;margin-bottom:4px;">${meta.icon} سُؤالُ المُخْرِجَة: «${meta.question}»</div>
                        <div>${escapeHtml(note)}</div>
                    </div>
                </div>
                <div class="st-btn-row">
                    <button type="button" class="st-btn st-btn-soft" data-st-action="stage-prev" ${state.sceneIdx <= 0 ? 'disabled' : ''}>⏮️ السّابِق</button>
                    <button type="button" class="st-btn st-btn-verb" data-st-action="speak" data-st-text="${escapeHtml(full)}">🔊 اِسْمَعي الجُمْلَة</button>
                    ${state.sceneIdx < DISCOVERY_SCENES.length - 1
                        ? `<button type="button" class="st-btn st-btn-curtain" data-st-action="stage-next">⏭️ المَشْهَدُ التّالي</button>`
                        : `<button type="button" class="st-btn st-btn-curtain" data-st-action="l2-tab" data-st-val="spotlight">🔦 اِبْدَئي أَضْواءَ المَسْرَح!</button>`
                    }
                </div>`;
        } else if (t === 'spotlight') {
            const cur = SPOTLIGHT_CASES[state.spIdx] || SPOTLIGHT_CASES[0];
            const isPick = cur.kind === 'pick';
            const dots = SPOTLIGHT_CASES.map((_, i) => `<span class="st-dot ${i < state.spIdx ? 'done' : i === state.spIdx ? 'now' : ''}"></span>`).join('');
            const inst = isPick
                ? `<p style="font-size:1.1rem;font-weight:900;margin:0 0 12px;">🔦 اضْغَطي عَلى <strong>${ROLE_META[cur.targetRole].icon} ${ROLE_META[cur.targetRole].label}</strong> (${ROLE_META[cur.targetRole].question}):</p>`
                : `<p style="font-size:1.02rem;font-weight:900;margin:0 0 8px;">🎨 خَتِّمي الأَرْكانَ الثَّلاثَةَ فِي الجُمْلَةِ:</p>
                   <div class="st-stamp-bar">${['verb', 'subj', 'obj'].map(rk => `<button type="button" class="st-stamp-btn ${rk} ${state.spStamp === rk ? 'active' : ''}" data-st-action="sp-stamp" data-st-val="${rk}">${ROLE_META[rk].icon} ${ROLE_META[rk].label} ${Object.values(state.spTagged).includes(rk) ? '✅' : ''}</button>`).join('')}</div>`;
            inner = `
                <div class="st-theater-box">
                    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;"><div class="st-dots">${dots}</div><span style="font-weight:900;color:#b86f09;">(${toArabicDigits(state.spIdx + 1)} / ١٢)</span></div>
                    <div style="font-size:2.2rem;margin-bottom:6px;">${cur.emoji}</div>
                    ${inst}
                    <div class="st-marquee-sentence">
                        ${cur.words.map((w, idx) => {
                            const tag = isPick ? (state.spSolved && w.role === cur.targetRole ? w.role : null) : (state.spTagged[idx] || null);
                            return `<button type="button" class="st-word-tile ${tag ? 'role-' + tag : ''} ${state.spWrongIdx === idx ? 'is-wrong' : ''}" data-st-action="sp-word" data-st-idx="${idx}" ${state.spSolved ? 'disabled' : ''}>
                                <span>${escapeHtml(w.text)}</span>${tag ? `<span class="st-word-role-chip">${ROLE_META[tag].icon} ${ROLE_META[tag].short}</span>` : ''}
                            </button>`;
                        }).join('')}
                    </div>
                    ${state.spShowHint ? `<div class="st-banner info"><span>💡 ${escapeHtml(cur.hint)}</span></div>` : ''}
                </div>
                ${state.spFeedback ? `<div class="st-banner ${state.spFeedback.ok ? 'ok' : 'warn'}"><span>${escapeHtml(state.spFeedback.text)}</span>${state.spSolved ? (state.spIdx < SPOTLIGHT_CASES.length - 1 ? `<button type="button" class="st-btn st-btn-verb" data-st-action="sp-next">التّالي ⬅️</button>` : `<button type="button" class="st-btn st-btn-curtain" data-st-action="l2-tab" data-st-val="builder">🧩 اِبْني الجُمَل الآن!</button>`) : ''}</div>` : ''}`;
        } else {
            const m = BUILDER_MISSIONS[state.bIdx] || BUILDER_MISSIONS[0];
            const dots = BUILDER_MISSIONS.map((_, i) => `<span class="st-dot ${i < state.bIdx ? 'done' : i === state.bIdx ? 'now' : ''}"></span>`).join('');
            const used = new Set(Object.values(state.bSlots).filter(Boolean));
            inner = `
                <div class="st-theater-box">
                    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;"><div class="st-dots">${dots}</div><span style="font-weight:900;color:#9f2d38;">مَشْهَد ${toArabicDigits(state.bIdx + 1)} مِنْ ١٠</span></div>
                    <div style="font-size:2.5rem;margin-bottom:6px;">${m.sceneIcons}</div>
                    <p style="font-size:1.05rem;font-weight:900;margin:0 0 8px;">${escapeHtml(m.prompt)}</p>
                    <div class="st-slots-grid">
                        ${['verb', 'subj', 'obj'].map(rk => `<button type="button" class="st-slot ${rk} ${state.bSlots[rk] ? 'filled' : ''}" style="${state.bActiveSlot === rk ? 'outline:3px solid #1a2b44;outline-offset:2px;' : ''}" data-st-action="b-slot" data-st-val="${rk}"><span class="st-slot-label">${ROLE_META[rk].icon} ${ROLE_META[rk].label}</span><span class="st-slot-word">${state.bSlots[rk] ? escapeHtml(state.bSlots[rk]) : '_____'}</span></button>`).join('')}
                    </div>
                    <div class="st-bank-grid">
                        ${m.bank.map((it, idx) => `<button type="button" class="st-bank-chip ${used.has(it.text) ? 'used' : ''}" data-st-action="b-pick" data-st-val="${escapeHtml(it.text)}" data-st-idx="${idx}" ${used.has(it.text) || state.bSolved ? 'disabled' : ''}>${escapeHtml(it.text)}</button>`).join('')}
                    </div>
                    <div class="st-btn-row">
                        <button type="button" class="st-btn st-btn-curtain" data-st-action="b-check" ${state.bSolved ? 'disabled' : ''}>🎬 اِعْرِضي المَشْهَدَ وَتَحَقَّقي!</button>
                        <button type="button" class="st-btn st-btn-soft" data-st-action="b-clear" ${state.bSolved ? 'disabled' : ''}>🔄 تَفْريغ</button>
                    </div>
                </div>
                ${state.bFeedback ? `<div class="st-banner ${state.bFeedback.ok ? 'ok' : 'warn'}"><span>${escapeHtml(state.bFeedback.text)}</span>${state.bSolved ? (state.bIdx < BUILDER_MISSIONS.length - 1 ? `<button type="button" class="st-btn st-btn-verb" data-st-action="b-next">التّالي ⬅️</button>` : `<button type="button" class="st-btn st-btn-prep" data-st-action="go-mode" data-st-val="level3">🧲 اِنْتَقِلي لِلْمُسْتَوى ٣ (حُروفُ الجَرّ)!</button>`) : ''}</div>` : ''}`;
        }

        return `
            <section class="st-stage">
                <div class="st-stage-head">
                    <div>
                        <h2 class="st-stage-title">🎁 المُسْتَوى الثّاني: المَفْعولُ بِه (فِعْل + فاعِل + مَفْعول بِه)</h2>
                        <p class="st-stage-sub">نُضيفُ المَفْعولَ بِه (الَّذي وَقَعَ عَلَيْهِ الفِعْلُ وَعَلامَتُهُ الفَتْحَةُ ـَ) وَنَبْني جُمَلاً كامِلَةً!</p>
                    </div>
                </div>
                ${tabs}
                ${inner}
            </section>`;
    }

    /* ── LEVEL 3: THE 8 PREPOSITIONS & PREPOSITIONAL NOUN ────────────────── */
    function renderLevel3() {
        const isDrills = state.l3Tab === 'drills';
        const tabs = `
            <div class="st-tabs">
                <button type="button" class="st-tab ${!isDrills ? 'active' : ''}" data-st-action="l3-tab" data-st-val="map">🧲 ١. خَريطَةُ حُروفِ الجَرِّ الثَّمانِيَةِ</button>
                <button type="button" class="st-tab ${isDrills ? 'active' : ''}" data-st-action="l3-tab" data-st-val="drills">⚓ ٢. تَدْريباتُ الجارِّ وَالمَجْرور (١٠)</button>
            </div>`;

        let inner = '';
        if (!isDrills) {
            const p = PREPOSITIONS_MAP.find(x => x.id === state.l3PrepId) || PREPOSITIONS_MAP[0];
            inner = `
                <div class="st-director-card prep" style="margin-top:0;margin-bottom:14px;">
                    <strong>🧲 قِصَّةُ مِغْناطيسِ الجَرّ:</strong> حُروفُ الجَرِّ الثَّمانِيَةُ (٥ مُنْفَصِلَة: <strong>مِنْ، إِلى، عَنْ، عَلى، فِي</strong> + ٣ مُتَّصِلَة: <strong>بِـ، لِـ، كَـ</strong>) تَعْمَلُ كَالمِغْناطيسِ: <strong>تَجُرُّ الاِسْمَ الَّذي يَأْتي بَعْدَها مُباشَرَةً لِيَحْمِلَ الكَسْرَةَ (ـِ) تَحْتَ آخِرِهِ</strong> وَنُسَمِّيهِ <strong>«الاِسْمَ المَجْرورَ»</strong>!
                </div>

                <div class="st-prep-grid">
                    ${PREPOSITIONS_MAP.map(item => `
                        <button type="button" class="st-prep-card ${item.id === p.id ? 'active' : ''}" data-st-action="l3-prep" data-st-val="${item.id}">
                            <span class="st-prep-word">${escapeHtml(item.word)}</span>
                            <span class="st-prep-kind">${escapeHtml(item.kind)}</span>
                        </button>`).join('')}
                </div>

                <div class="st-theater-box">
                    <div style="font-size:2.4rem;margin-bottom:6px;">${p.emoji}</div>
                    <div style="font-size:1.35rem;font-family:'Amiri','Cairo',serif;font-weight:700;margin-bottom:10px;">${escapeHtml(p.example)}</div>
                    <div class="st-marquee-sentence">
                        <span class="st-word-tile role-prep" style="cursor:default;"><span>${escapeHtml(p.prepShow)}</span><span class="st-word-role-chip">🧲 حَرْفُ جَرّ</span></span>
                        <span class="st-scene-arrow">🧲⬅️</span>
                        <span class="st-word-tile role-mjr" style="cursor:default;"><span>${escapeHtml(p.mjrShow)}</span><span class="st-word-role-chip">⚓ اِسْمٌ مَجْرور (ـِ)</span></span>
                    </div>
                    <div class="st-director-card mjr">
                        <div><strong>✨ المَعْنى:</strong> ${escapeHtml(p.meaning)}</div>
                        <div><strong>⚓ القاعِدَة:</strong> ${escapeHtml(p.explain)}</div>
                    </div>
                    <div class="st-btn-row">
                        <button type="button" class="st-btn st-btn-prep" data-st-action="speak" data-st-text="${escapeHtml(p.example + ' ' + p.explain)}">🔊 اِسْمَعي المِثال</button>
                        <button type="button" class="st-btn st-btn-curtain" data-st-action="l3-tab" data-st-val="drills">⚓ جَرِّبي تَدْريباتِ حُروفِ الجَرّ!</button>
                    </div>
                </div>`;
        } else {
            const cur = LEVEL3_PREPO_DRILLS[state.l3Idx] || LEVEL3_PREPO_DRILLS[0];
            const dots = LEVEL3_PREPO_DRILLS.map((_, i) => `<span class="st-dot ${i < state.l3Idx ? 'done' : i === state.l3Idx ? 'now' : ''}"></span>`).join('');
            if (cur.kind === 'choose-prep') {
                inner = `
                    <div class="st-theater-box">
                        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;"><div class="st-dots">${dots}</div><span style="font-weight:900;color:#1d4ed8;">تَدْريب ${toArabicDigits(state.l3Idx + 1)} مِنْ ١٠</span></div>
                        <div style="font-size:2.4rem;margin-bottom:6px;">${cur.emoji}</div>
                        <p style="font-size:1.05rem;font-weight:900;margin:0 0 8px;">اِخْتاري حَرْفَ الجَرِّ المُناسِبَ لِلمَشْهَد:</p>
                        <div class="st-harakat-word">${escapeHtml(cur.sentence)}</div>
                        <div class="st-choices-grid">
                            ${cur.options.map((opt, idx) => `<button type="button" class="st-choice-btn ${state.l3Picked === idx ? (idx === cur.correctIdx ? 'is-correct' : 'is-wrong') : ''}" data-st-action="l3-choose" data-st-idx="${idx}" data-st-ok="${idx === cur.correctIdx ? '1' : '0'}" ${state.l3Solved ? 'disabled' : ''}>🧲 ${escapeHtml(opt)}</button>`).join('')}
                        </div>
                    </div>`;
            } else {
                inner = `
                    <div class="st-theater-box">
                        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;"><div class="st-dots">${dots}</div><span style="font-weight:900;color:#6d28d9;">تَمْييزُ الجارِّ وَالمَجْرور — ${toArabicDigits(state.l3Idx + 1)} مِنْ ١٠</span></div>
                        <div style="font-size:2.3rem;margin-bottom:6px;">${cur.emoji}</div>
                        <p style="font-size:1.05rem;font-weight:900;margin:0 0 8px;">اِخْتاري الخَتْمَ ثُمَّ اضْغَطي عَلى <strong>حَرْفِ الجَرّ</strong> وَ<strong>الاِسْمِ المَجْرور</strong> فِي الجُمْلَة:</p>
                        <div class="st-stamp-bar">
                            ${['prep', 'mjr'].map(rk => `<button type="button" class="st-stamp-btn ${rk} ${state.l3Stamp === rk ? 'active' : ''}" data-st-action="l3-stamp" data-st-val="${rk}">${ROLE_META[rk].icon} ${ROLE_META[rk].label} ${Object.values(state.l3Tagged).includes(rk) ? '✅' : ''}</button>`).join('')}
                        </div>
                        <div class="st-marquee-sentence">
                            ${cur.words.map((w, idx) => {
                                const tag = state.l3Tagged[idx] || null;
                                return `<button type="button" class="st-word-tile ${tag ? 'role-' + tag : ''} ${state.l3WrongIdx === idx ? 'is-wrong' : ''}" data-st-action="l3-word" data-st-idx="${idx}" ${state.l3Solved ? 'disabled' : ''}>
                                    <span>${escapeHtml(w.text)}</span>${tag ? `<span class="st-word-role-chip">${ROLE_META[tag].icon} ${ROLE_META[tag].short}</span>` : ''}
                                </button>`;
                            }).join('')}
                        </div>
                        ${state.l3ShowHint ? `<div class="st-banner info"><span>💡 ${escapeHtml(cur.hint)}</span></div>` : ''}
                    </div>`;
            }
            if (state.l3Feedback) {
                inner += `<div class="st-banner ${state.l3Feedback.ok ? 'ok' : 'warn'}">
                    <span>${escapeHtml(state.l3Feedback.text)}</span>
                    ${state.l3Solved
                        ? (state.l3Idx < LEVEL3_PREPO_DRILLS.length - 1
                            ? `<button type="button" class="st-btn st-btn-prep" data-st-action="l3-next">التّالي ⬅️</button>`
                            : `<button type="button" class="st-btn st-btn-mjr" data-st-action="go-mode" data-st-val="level4">👑 اِنْتَقِلي لِلْمُسْتَوى ٤ (الجُمْلَةُ الخُماسِيَّة)!</button>`)
                        : ''
                    }
                </div>`;
            }
        }

        return `
            <section class="st-stage">
                <div class="st-stage-head">
                    <div>
                        <h2 class="st-stage-title">🧲 المُسْتَوى الثّالِث: حُروفُ الجَرِّ وَالاِسْمُ المَجْرور</h2>
                        <p class="st-stage-sub">اِكْتَشِفي حُروفَ الجَرِّ الثَّمانِيَةَ وَكَيفَ تَجُرُّ الاِسْمَ بَعْدَها لِيَأْخُذَ الكَسْرَةَ (ـِ)!</p>
                    </div>
                </div>
                ${tabs}
                ${inner}
            </section>`;
    }

    /* ── LEVEL 4: FULL 5-PART SENTENCE + 3-WAY HARAKAT + FREE 5-PART MAKER ─ */
    function renderLevel4() {
        const t = state.l4Tab;
        const tabs = `
            <div class="st-tabs">
                <button type="button" class="st-tab ${t === 'full' ? 'active' : ''}" data-st-action="l4-tab" data-st-val="full">🎨 ١. خَتْمُ الأَرْكانِ الخَمْسَةِ (٨)</button>
                <button type="button" class="st-tab ${t === 'harakat' ? 'active' : ''}" data-st-action="l4-tab" data-st-val="harakat">👑 ٢. الضَّمَّةُ وَالفَتْحَةُ وَالكَسْرَةُ (١٠)</button>
                <button type="button" class="st-tab ${t === 'free' ? 'active' : ''}" data-st-action="l4-tab" data-st-val="free">✨ ٣. التَّأْليفُ الخُماسِيُّ وَكِتابي (${toArabicDigits(progress.authoredStories.length)})</button>
            </div>`;

        let inner = '';
        if (t === 'full') {
            const cur = LEVEL4_FULL_SENTENCES[state.l4Idx] || LEVEL4_FULL_SENTENCES[0];
            const dots = LEVEL4_FULL_SENTENCES.map((_, i) => `<span class="st-dot ${i < state.l4Idx ? 'done' : i === state.l4Idx ? 'now' : ''}"></span>`).join('');
            inner = `
                <div class="st-theater-box">
                    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;"><div class="st-dots">${dots}</div><span style="font-weight:900;color:#6d28d9;">جُمْلَةٌ خُماسِيَّة ${toArabicDigits(state.l4Idx + 1)} مِنْ ٨</span></div>
                    <div style="font-size:2.3rem;margin-bottom:6px;">${cur.emoji}</div>
                    <p style="font-size:1.02rem;font-weight:900;margin:0 0 8px;">تَحَدّي المُحْتَرِفات! خَتِّمي كُلَّ كَلِمَةٍ بِدَوْرِها الصَّحيحِ مِنَ الأَرْكانِ الخَمْسَةِ:</p>
                    <div class="st-stamp-bar">
                        ${['verb', 'subj', 'obj', 'prep', 'mjr'].map(rk => `<button type="button" class="st-stamp-btn ${rk} ${state.l4Stamp === rk ? 'active' : ''}" data-st-action="l4-stamp" data-st-val="${rk}">${ROLE_META[rk].icon} ${ROLE_META[rk].short} ${Object.values(state.l4Tagged).includes(rk) ? '✅' : ''}</button>`).join('')}
                    </div>
                    <div class="st-marquee-sentence">
                        ${cur.words.map((w, idx) => {
                            const tag = state.l4Tagged[idx] || null;
                            return `<button type="button" class="st-word-tile ${tag ? 'role-' + tag : ''} ${state.l4WrongIdx === idx ? 'is-wrong' : ''}" data-st-action="l4-word" data-st-idx="${idx}" ${state.l4Solved ? 'disabled' : ''}>
                                <span>${escapeHtml(w.text)}</span>${tag ? `<span class="st-word-role-chip">${ROLE_META[tag].icon} ${ROLE_META[tag].short}</span>` : ''}
                            </button>`;
                        }).join('')}
                    </div>
                </div>
                ${state.l4Feedback ? `<div class="st-banner ${state.l4Feedback.ok ? 'ok' : 'warn'}"><span>${escapeHtml(state.l4Feedback.text)}</span>${state.l4Solved ? (state.l4Idx < LEVEL4_FULL_SENTENCES.length - 1 ? `<button type="button" class="st-btn st-btn-mjr" data-st-action="l4-next">التّالِيَة ⬅️</button>` : `<button type="button" class="st-btn st-btn-curtain" data-st-action="l4-tab" data-st-val="harakat">👑 تَحَدّي الحَرَكاتِ الثَّلاث!</button>`) : ''}</div>` : ''}`;
        } else if (t === 'harakat') {
            const cur = HARAKAT_CASES[state.hIdx] || HARAKAT_CASES[0];
            const dots = HARAKAT_CASES.map((_, i) => `<span class="st-dot ${i < state.hIdx ? 'done' : i === state.hIdx ? 'now' : ''}"></span>`).join('');
            let box = '';
            if (cur.kind === 'ending') {
                const disp = state.hSolved ? cur.correctWord : `${cur.targetStem} (؟)`;
                box = `
                    <div style="font-size:2.3rem;margin-bottom:6px;">${cur.emoji}</div>
                    <p style="font-size:1.06rem;font-weight:900;margin:0 0 8px;">اِخْتاري الحَرَكَةَ الصَّحيحَةَ (ـُ / ـَ / ـِ):</p>
                    <div class="st-harakat-word">${escapeHtml(cur.sentencePre)}<span style="color:#fff;text-decoration:underline wavy #fbbf24;">${escapeHtml(disp)}</span>${escapeHtml(cur.sentencePost)}</div>
                    <div class="st-choices-grid">
                        <button type="button" class="st-choice-btn ${state.hPicked === 'damma' ? (cur.correctEnding === 'damma' ? 'is-correct' : 'is-wrong') : ''}" data-st-action="h-pick" data-st-val="damma" ${state.hSolved ? 'disabled' : ''}>👑 الضَّمَّةُ (ـُ)<br><small style="color:#b86f09;">فاعِلٌ مَرْفوع</small></button>
                        <button type="button" class="st-choice-btn ${state.hPicked === 'fatha' ? (cur.correctEnding === 'fatha' ? 'is-correct' : 'is-wrong') : ''}" data-st-action="h-pick" data-st-val="fatha" ${state.hSolved ? 'disabled' : ''}>🎀 الفَتْحَةُ (ـَ)<br><small style="color:#c83e63;">مَفْعولٌ بِه مَنْصوب</small></button>
                        <button type="button" class="st-choice-btn ${state.hPicked === 'kasra' ? (cur.correctEnding === 'kasra' ? 'is-correct' : 'is-wrong') : ''}" data-st-action="h-pick" data-st-val="kasra" ${state.hSolved ? 'disabled' : ''}>⚓ الكَسْرَةُ (ـِ)<br><small style="color:#6d28d9;">اِسْمٌ مَجْرور</small></button>
                    </div>`;
            } else {
                box = `
                    <div style="font-size:2.4rem;margin-bottom:6px;">${cur.emoji}</div>
                    <div style="display:inline-block;padding:8px 18px;border-radius:16px;background:#fef2f2;border:2px dashed #ef4444;color:#991b1b;font-family:'Amiri','Cairo',serif;font-size:1.6rem;font-weight:700;margin-bottom:10px;">${escapeHtml(cur.sillySentence)}</div>
                    <p style="font-size:1.04rem;font-weight:900;margin:0 0 8px;">${escapeHtml(cur.prompt)}</p>
                    <div class="st-choices-grid cols-2">
                        ${cur.options.map((opt, idx) => `<button type="button" class="st-choice-btn ${state.hPicked === String(idx) ? (opt.ok ? 'is-correct' : 'is-wrong') : ''}" style="font-family:'Amiri','Cairo',serif;font-size:1.35rem;" data-st-action="h-pick" data-st-val="${idx}" data-st-ok="${opt.ok ? '1' : '0'}" ${state.hSolved ? 'disabled' : ''}>${escapeHtml(opt.text)}</button>`).join('')}
                    </div>`;
            }
            inner = `
                <div class="st-theater-box">
                    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;"><div class="st-dots">${dots}</div><span style="font-weight:900;color:#b86f09;">(${toArabicDigits(state.hIdx + 1)} / ١٠)</span></div>
                    ${box}
                </div>
                ${state.hFeedback ? `<div class="st-banner ${state.hFeedback.ok ? 'ok' : 'warn'}"><span>${escapeHtml(state.hFeedback.text)}</span>${state.hSolved ? (state.hIdx < HARAKAT_CASES.length - 1 ? `<button type="button" class="st-btn st-btn-verb" data-st-action="h-next">التّالي ⬅️</button>` : `<button type="button" class="st-btn st-btn-curtain" data-st-action="go-mode" data-st-val="exam">📜 اِبْدَئي الاِخْتِبارَ الشّامِل (٢٠ دَرَجَة)!</button>`) : ''}</div>` : ''}`;
        } else {
            const c = composeFreeSentence(state.freeVerb, state.freeSubj, state.freeObj, state.freeJar);
            const curSubj = FREE_VOCAB.subjects.find(x => x.id === state.freeSubj) || FREE_VOCAB.subjects[0];
            const savedHtml = progress.authoredStories.length
                ? `<div style="margin-top:16px;"><h3 style="margin:0 0 8px;font-size:1.05rem;font-weight:900;color:#7c4807;">📖 كِتابُ قِصَصِ ميرنا (${toArabicDigits(progress.authoredStories.length)}):</h3><div class="st-storybook-list">${progress.authoredStories.map(st => `<div class="st-story-item"><span>${escapeHtml(st.icons)} ${escapeHtml(st.sentence)}</span><button type="button" class="st-ear-btn" style="width:36px;height:36px;font-size:1rem;" data-st-action="speak" data-st-text="${escapeHtml(st.sentence)}" aria-label="استمعي للجملة">🔊</button></div>`).join('')}</div></div>`
                : '';
            inner = `
                <div class="st-theater-box">
                    <div style="font-size:2.4rem;margin-bottom:6px;">${c.icons}</div>
                    <div class="st-marquee-sentence">
                        <span class="st-word-tile role-verb" style="cursor:default;"><span>${escapeHtml(c.verb)}</span><span class="st-word-role-chip">🎬 فِعْل</span></span>
                        <span class="st-word-tile role-subj" style="cursor:default;"><span>${escapeHtml(c.subj)}</span><span class="st-word-role-chip">👑 فاعِل</span></span>
                        <span class="st-word-tile role-obj"  style="cursor:default;"><span>${escapeHtml(c.obj)}</span><span class="st-word-role-chip">🎁 مَفْعولٌ بِه</span></span>
                        ${c.hasJar ? `<span class="st-word-tile role-prep" style="cursor:default;"><span>${escapeHtml(c.prep)}</span><span class="st-word-role-chip">🧲 حَرْفُ جَرّ</span></span><span class="st-word-tile role-mjr" style="cursor:default;"><span>${escapeHtml(c.mjr)}</span><span class="st-word-role-chip">⚓ مَجْرور</span></span>` : ''}
                    </div>
                    <div class="st-btn-row">
                        <button type="button" class="st-btn st-btn-verb" data-st-action="speak" data-st-text="${escapeHtml(c.sentence)}">🔊 اِسْمَعي جُمْلَتَكِ</button>
                        <button type="button" class="st-btn st-btn-curtain" data-st-action="free-save">📖 اِحْفَظيها فِي كِتابي!</button>
                    </div>
                    ${state.freeBanner ? `<div class="st-banner ok"><span>${escapeHtml(state.freeBanner)}</span></div>` : ''}
                </div>
                <div class="st-creator-cols">
                    <div class="st-creator-col"><h4 style="color:#0f766e;">🎬 ١. الفِعْلُ:</h4><div class="st-pick-list">${FREE_VOCAB.verbs.map(v => `<button type="button" class="st-pick-btn ${state.freeVerb === v.id ? 'active' : ''}" data-st-action="free-pick" data-st-kind="verb" data-st-val="${v.id}">${v.icon} ${curSubj.gender === 'f' ? (curSubj.startsWithAl ? v.fAl : v.fName) : v.m}</button>`).join('')}</div></div>
                    <div class="st-creator-col"><h4 style="color:#b86f09;">👑 ٢. الفاعِلُ:</h4><div class="st-pick-list">${FREE_VOCAB.subjects.map(s => `<button type="button" class="st-pick-btn ${state.freeSubj === s.id ? 'active' : ''}" data-st-action="free-pick" data-st-kind="subj" data-st-val="${s.id}">${s.icon} ${s.text}</button>`).join('')}</div></div>
                    <div class="st-creator-col"><h4 style="color:#c83e63;">🎁 ٣. المَفْعولُ بِه:</h4><div class="st-pick-list">${FREE_VOCAB.objects.map(o => `<button type="button" class="st-pick-btn ${state.freeObj === o.id ? 'active' : ''}" data-st-action="free-pick" data-st-kind="obj" data-st-val="${o.id}">${o.icon} ${o.text}</button>`).join('')}</div></div>
                    <div class="st-creator-col"><h4 style="color:#1d4ed8;">🧲⚓ ٤. الجارُّ وَالمَجْرور:</h4><div class="st-pick-list">${FREE_VOCAB.jarPhrases.map(j => `<button type="button" class="st-pick-btn ${state.freeJar === j.id ? 'active' : ''}" data-st-action="free-pick" data-st-kind="jar" data-st-val="${j.id}">${j.icon} ${j.label}</button>`).join('')}</div></div>
                </div>
                ${savedHtml}`;
        }

        return `
            <section class="st-stage">
                <div class="st-stage-head">
                    <div>
                        <h2 class="st-stage-title">👑 المُسْتَوى الرّابِع: الجُمْلَةُ الخُماسِيَّةُ الكامِلَةُ وَالحَرَكاتُ الثَّلاث</h2>
                        <p class="st-stage-sub">نَجْمَعُ الأَرْكانَ الخَمْسَةَ كُلَّها مَعَ الضَّمَّةِ (ـُ) وَالفَتْحَةِ (ـَ) وَالكَسْرَةِ (ـِ) وَالتَّأْليفِ الحُرّ!</p>
                    </div>
                </div>
                ${tabs}
                ${inner}
            </section>`;
    }

    /* ── FORMAL COMPREHENSIVE MASTERY EXAM (20 QUESTIONS + REPORT CARD) ──── */
    function renderExam() {
        if (state.examFinished) {
            const res = gradeComprehensiveExam(state.examAnswers);
            const reportCards = res.domains.map(d => {
                const pct = Math.round((d.score / Math.max(1, d.total)) * 100);
                return `<div class="st-skill-card ${d.mastered ? 'ok' : 'weak'}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                        <strong style="font-size:0.92rem;">${d.icon} ${escapeHtml(d.title)}</strong>
                        <span style="font-weight:900;white-space:nowrap;flex-shrink:0;color:${d.mastered ? '#14532d' : '#92400e'};">${toArabicDigits(d.score)} / ${toArabicDigits(d.total)}</span>
                    </div>
                    <div class="st-skill-bar"><div class="st-skill-fill" style="width:${pct}%;"></div></div>
                    <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.8rem;font-weight:800;">
                        <span>${d.mastered ? '✅ مُتْقَنَةٌ بِامْتِياز!' : '💡 تَحْتاجُ مُراجَعَةً سَريعَة'}</span>
                        ${!d.mastered ? `<button type="button" class="st-hud-btn" style="min-height:30px;padding:0 10px;font-size:0.78rem;" data-st-action="go-mode" data-st-val="${d.levelLink}">راجِعي الآن ⬅️</button>` : ''}
                    </div>
                </div>`;
            }).join('');

            const mistakesHtml = res.mistakes.length
                ? `<div style="margin-top:16px;text-align:right;">
                    <h3 style="margin:0 0 8px;font-size:1.05rem;font-weight:900;color:#991b1b;">📝 مُراجَعَةُ الأَسْئِلَةِ الَّتي أَخْطَأْتِ فيها (${toArabicDigits(res.mistakes.length)}):</h3>
                    <div class="st-mistake-list">
                        ${res.mistakes.map(m => `<div class="st-mistake-item">
                            <div><strong>السُّؤال:</strong> ${escapeHtml(m.prompt)}</div>
                            <div>❌ إِجابَتُكِ: ${escapeHtml(m.pickedText)} • ✅ الصَّحيح: <strong>${escapeHtml(m.correctText)}</strong></div>
                            <div style="color:#475569;">💡 ${escapeHtml(m.explain)}</div>
                        </div>`).join('')}
                    </div>
                   </div>`
                : `<div class="st-banner ok" style="justify-content:center;margin-top:14px;">🌟 عَلامَةٌ كامِلَةٌ بِلا أَيِّ خَطَأٍ! أَنْتِ مُحْتَرِفَةٌ حَقيقِيَّةٌ فِي اللُّغَةِ العَرَبِيَّةِ يا ميرنا!</div>`;

            return `
                <section class="st-stage">
                    <div class="st-cert">
                        <div style="font-size:3rem;">📜🏆🎭</div>
                        <h2 style="font-family:'Amiri','Cairo',serif;font-size:1.95rem;margin:6px 0;color:#7c4807;">
                            شَهادَةُ الاِخْتِبارِ النِّظامِيِّ الشّامِلِ فِي الجُمْلَةِ الفِعْلِيَّةِ وَحُروفِ الجَرّ
                        </h2>
                        <p style="font-size:1.12rem;font-weight:800;color:#1e293b;margin:6px 0;">
                            حَصَلَتِ الطّالِبَةُ المُبْدِعَةُ <strong style="color:#9f2d38;">ميرنا</strong> عَلى الدَّرَجَةِ النِّهائِيَّةِ:
                            <strong style="color:#0f766e;font-size:1.35rem;">${toArabicDigits(res.score)} مِنْ ٢٠</strong>
                        </p>
                        <div style="display:inline-block;padding:6px 18px;border-radius:999px;background:#fef6df;border:2px solid #d4a64a;color:#7c4807;font-weight:900;margin:6px 0 12px;">
                            ${escapeHtml(res.gradeLabel)}
                        </div>
                        <div class="st-report-grid">${reportCards}</div>
                    </div>
                    ${mistakesHtml}
                    <div class="st-btn-row" style="margin-top:18px;">
                        <button type="button" class="st-btn st-btn-subj" data-st-action="print-cert">🖨️ طِباعَةُ الشَّهادَةِ وَالتَّقْرير</button>
                        <button type="button" class="st-btn st-btn-verb" data-st-action="exam-restart">🔁 إِعادَةُ الاِخْتِبارِ الشّامِل</button>
                        <button type="button" class="st-btn st-btn-soft" data-st-action="go-mode" data-st-val="hub">↩️ سُلَّمُ المُسْتَوَيات</button>
                    </div>
                </section>`;
        }

        const q = COMPREHENSIVE_EXAM[state.examIdx] || COMPREHENSIVE_EXAM[0];
        const dom = EXAM_DOMAINS.find(d => d.id === q.domain) || EXAM_DOMAINS[0];
        const picked = state.examAnswers[q.id];
        const dots = COMPREHENSIVE_EXAM.map((_, i) => `<span class="st-dot ${i < state.examIdx ? 'done' : i === state.examIdx ? 'now' : ''}"></span>`).join('');

        return `
            <section class="st-stage">
                <div class="st-stage-head">
                    <div>
                        <h2 class="st-stage-title">📜 الاِخْتِبارُ النِّظامِيُّ الشّامِلُ (٢٠ سُؤالاً / ٢٠ دَرَجَة)</h2>
                        <p class="st-stage-sub">٥ مَحاوِرَ × ٤ أَسْئِلَةٍ = ٢٠ دَرَجَة • دَرَجَةُ الاِتْقان: ١٥ فَأَكْثَر مَعَ بِطاقَةِ تَقْييمٍ تَفْصيلِيَّة</p>
                        <div class="st-dots" style="margin-top:6px;">${dots} <span style="font-size:0.86rem;font-weight:800;color:#475569;">(السُّؤالُ ${toArabicDigits(state.examIdx + 1)} / ٢٠)</span></div>
                    </div>
                    <button type="button" class="st-ear-btn" data-st-action="speak" data-st-text="${escapeHtml(q.prompt)}" aria-label="استمعي للسؤال">🔊</button>
                </div>

                <div class="st-theater-box">
                    <div class="st-exam-section-pill">${dom.icon} ${escapeHtml(dom.title)}</div>
                    <p style="font-size:1.15rem;font-weight:900;margin:0 0 14px;line-height:1.6;">${escapeHtml(q.prompt)}</p>
                    <div class="st-choices-grid cols-1">
                        ${q.options.map((opt, idx) => {
                            let cls = '';
                            if (state.examLocked) {
                                if (idx === q.correctIdx) cls = 'is-correct';
                                else if (idx === picked) cls = 'is-wrong';
                            }
                            return `<button type="button" class="st-choice-btn ${cls}" data-st-action="exam-pick" data-st-idx="${idx}" data-st-ok="${idx === q.correctIdx ? '1' : '0'}" ${state.examLocked ? 'disabled' : ''}>${escapeHtml(opt)}</button>`;
                        }).join('')}
                    </div>
                </div>

                ${state.examFeedback ? `<div class="st-banner ${state.examFeedback.ok ? 'ok' : 'warn'}">
                    <span>${escapeHtml(state.examFeedback.text)}</span>
                    <button type="button" class="st-btn st-btn-curtain" data-st-action="exam-next">
                        ${state.examIdx < COMPREHENSIVE_EXAM.length - 1 ? 'السُّؤالُ التّالي ⬅️' : '📜 اِكْشِفي نَتيجَةَ الاِخْتِبارِ وَتَقْريرَ المَهارات!'}
                    </button>
                </div>` : ''}
            </section>`;
    }

    function render() {
        if (!containerEl) return;
        let body = '';
        if (state.mode === 'hub') body = renderHub();
        else if (state.mode === 'level1') body = renderLevel1();
        else if (state.mode === 'level2') body = renderLevel2();
        else if (state.mode === 'level3') body = renderLevel3();
        else if (state.mode === 'level4') body = renderLevel4();
        else if (state.mode === 'exam') body = renderExam();

        containerEl.innerHTML = `<div class="st-shell">${renderHud()}${body}</div>`;
    }

    /* ── EVENT HANDLERS ──────────────────────────────────────────────────── */
    function onContainerClick(ev) {
        const btn = ev.target.closest('[data-st-action]');
        if (!btn) return;
        const action = btn.dataset.stAction;
        const val = btn.dataset.stVal;

        if (action === 'exit-app') {
            cleanup();
            if (typeof app !== 'undefined' && typeof app.exitSentenceTheater === 'function') app.exitSentenceTheater();
            else if (typeof app !== 'undefined' && typeof app.goHome === 'function') app.goHome();
            return;
        }
        if (action === 'toggle-voice') {
            voiceOn = !voiceOn;
            if (!voiceOn && typeof window !== 'undefined' && window.speechSynthesis) {
                try { window.speechSynthesis.cancel(); } catch (e) {}
            }
            render();
            return;
        }
        if (action === 'speak') { speakArabic(btn.dataset.stText || '', true); return; }
        if (action === 'print-cert') { if (typeof window !== 'undefined' && typeof window.print === 'function') window.print(); return; }

        if (action === 'go-mode') {
            state.mode = val || 'hub';
            if (val === 'level1') { state.l1Tab = 'learn'; resetL1Practice(0); }
            else if (val === 'level2') { state.l2Tab = 'stage'; resetSpotlightCase(0); resetBuilderMission(0); }
            else if (val === 'level3') { state.l3Tab = 'map'; resetL3Drill(0); }
            else if (val === 'level4') { state.l4Tab = 'full'; resetL4Full(0); resetHarakatCase(0); }
            else if (val === 'exam') { resetExam(); }
            render();
            return;
        }

        // ── Level 1 Handlers ──
        if (action === 'l1-tab') { state.l1Tab = val === 'practice' ? 'practice' : 'learn'; if (val === 'practice') resetL1Practice(0); render(); return; }
        if (action === 'l1-focus') {
            state.l1Focus = val;
            const sc = LEVEL1_SCENES[state.l1SceneIdx];
            playTone('tap');
            speakArabic(val === 'verb' ? sc.verbNote : sc.subjNote);
            render();
            return;
        }
        if (action === 'l1-scene-prev') { if (state.l1SceneIdx > 0) { state.l1SceneIdx--; state.l1Focus = 'verb'; render(); } return; }
        if (action === 'l1-scene-next') { if (state.l1SceneIdx < LEVEL1_SCENES.length - 1) { state.l1SceneIdx++; state.l1Focus = 'verb'; playTone('ok'); render(); } return; }
        if (action === 'l1-pick') {
            if (state.l1Solved) return;
            const cur = LEVEL1_CHALLENGES[state.l1Idx];
            const idx = Number(btn.dataset.stIdx);
            const res = validateRoleSelection(cur, idx);
            if (res.ok) {
                playTone('ok');
                state.l1Solved = true;
                state.l1WrongIdx = null;
                progress.level1Done = Math.max(progress.level1Done, state.l1Idx + 1);
                saveProgress();
                state.l1Feedback = { ok: true, text: `✨ بَرافو! «${res.word}» هُوَ ${ROLE_META[res.role].label}!` };
            } else {
                playTone('err');
                state.l1WrongIdx = idx;
                state.l1ShowHint = true;
                state.l1Feedback = { ok: false, text: `💡 جَرِّبي مَرَّةً أُخْرى! اِسْأَلي: «${ROLE_META[cur.targetRole].question}»` };
            }
            render();
            return;
        }
        if (action === 'l1-slot') {
            if (state.l1Solved) return;
            if (state.l1Slots[val]) state.l1Slots[val] = null;
            state.l1ActiveSlot = val;
            state.l1Feedback = null;
            render();
            return;
        }
        if (action === 'l1-bank') {
            if (state.l1Solved) return;
            const target = !state.l1Slots[state.l1ActiveSlot] ? state.l1ActiveSlot : ['verb', 'subj'].find(k => !state.l1Slots[k]);
            if (!target) return;
            state.l1Slots[target] = val;
            const nextEmpty = ['verb', 'subj'].find(k => !state.l1Slots[k]);
            if (nextEmpty) state.l1ActiveSlot = nextEmpty;
            playTone('tap');
            render();
            return;
        }
        if (action === 'l1-clear') { state.l1Slots = { verb: null, subj: null }; state.l1ActiveSlot = 'verb'; state.l1Feedback = null; render(); return; }
        if (action === 'l1-check') {
            const cur = LEVEL1_CHALLENGES[state.l1Idx];
            const res = validateSentenceBuild(cur, state.l1Slots);
            if (res.ok) {
                playTone('ok');
                state.l1Solved = true;
                progress.level1Done = Math.max(progress.level1Done, state.l1Idx + 1);
                saveProgress();
                awardAppStars(3, 8);
                speakArabic(res.sentence);
                state.l1Feedback = { ok: true, text: res.message };
            } else {
                playTone('err');
                state.l1Feedback = { ok: false, text: res.message };
            }
            render();
            return;
        }
        if (action === 'l1-next') { resetL1Practice(state.l1Idx + 1); render(); return; }

        // ── Level 2 Handlers ──
        if (action === 'l2-tab') { state.l2Tab = val; render(); return; }
        if (action === 'stage-focus') {
            state.focusRole = val;
            const sc = DISCOVERY_SCENES[state.sceneIdx];
            playTone('tap');
            speakArabic(val === 'verb' ? sc.verbNote : val === 'subj' ? sc.subjNote : sc.objNote);
            render();
            return;
        }
        if (action === 'stage-prev') { if (state.sceneIdx > 0) { state.sceneIdx--; state.focusRole = 'verb'; render(); } return; }
        if (action === 'stage-next') { if (state.sceneIdx < DISCOVERY_SCENES.length - 1) { state.sceneIdx++; state.focusRole = 'verb'; playTone('ok'); render(); } return; }
        if (action === 'sp-stamp') { state.spStamp = val; playTone('tap'); render(); return; }
        if (action === 'sp-word') {
            if (state.spSolved) return;
            const cur = SPOTLIGHT_CASES[state.spIdx];
            const idx = Number(btn.dataset.stIdx);
            const res = validateRoleSelection(cur, idx, state.spStamp);
            if (cur.kind === 'pick') {
                if (res.ok) {
                    playTone('ok');
                    state.spSolved = true;
                    state.spWrongIdx = null;
                    progress.level2Done = Math.max(progress.level2Done, state.spIdx + 1);
                    saveProgress();
                    state.spFeedback = { ok: true, text: `✨ رائِعَة! «${res.word}» هِيَ ${ROLE_META[cur.targetRole].label}!` };
                } else {
                    playTone('err');
                    state.spWrongIdx = idx;
                    state.spShowHint = true;
                    state.spFeedback = { ok: false, text: `💡 نَبْحَثُ عَنِ ${ROLE_META[cur.targetRole].label} (${ROLE_META[cur.targetRole].question})!` };
                }
            } else {
                if (res.ok) {
                    playTone('tap');
                    state.spTagged[idx] = state.spStamp;
                    state.spWrongIdx = null;
                    const doneRoles = new Set(Object.values(state.spTagged));
                    if (doneRoles.has('verb') && doneRoles.has('subj') && doneRoles.has('obj')) {
                        playTone('ok');
                        state.spSolved = true;
                        progress.level2Done = Math.max(progress.level2Done, state.spIdx + 1);
                        saveProgress();
                        awardAppStars(3, 8);
                        state.spFeedback = { ok: true, text: '🏆 عَبْقَرِيَّة! خَتَّمْتِ الأَرْكانَ الثَّلاثَةَ بِدِقَّةٍ!' };
                    } else {
                        const nxt = ['verb', 'subj', 'obj'].find(r => !doneRoles.has(r));
                        if (nxt) state.spStamp = nxt;
                        state.spFeedback = { ok: true, text: `✅ أَحْسَنْتِ! «${res.word}» هِيَ ${ROLE_META[res.role].label}.` };
                    }
                } else {
                    playTone('err');
                    state.spWrongIdx = idx;
                    state.spFeedback = { ok: false, text: res.reason === 'extra_word' ? '💡 هذِهِ كَلِمَةٌ إِضافِيَّةٌ — خَتِّمي الأَرْكانَ الثَّلاثَةَ فَقَط!' : `💡 مَعَكِ خَتْمُ ${ROLE_META[state.spStamp].label}!` };
                }
            }
            render();
            return;
        }
        if (action === 'sp-next') { resetSpotlightCase(state.spIdx + 1); render(); return; }
        if (action === 'b-slot') {
            if (state.bSolved) return;
            if (state.bSlots[val]) state.bSlots[val] = null;
            state.bActiveSlot = val;
            state.bFeedback = null;
            render();
            return;
        }
        if (action === 'b-pick') {
            if (state.bSolved) return;
            const target = !state.bSlots[state.bActiveSlot] ? state.bActiveSlot : ['verb', 'subj', 'obj'].find(k => !state.bSlots[k]);
            if (!target) return;
            state.bSlots[target] = val;
            const nxt = ['verb', 'subj', 'obj'].find(k => !state.bSlots[k]);
            if (nxt) state.bActiveSlot = nxt;
            playTone('tap');
            render();
            return;
        }
        if (action === 'b-clear') { state.bSlots = { verb: null, subj: null, obj: null }; state.bActiveSlot = 'verb'; state.bFeedback = null; render(); return; }
        if (action === 'b-check') {
            const m = BUILDER_MISSIONS[state.bIdx];
            const res = validateSentenceBuild(m, state.bSlots);
            if (res.ok) {
                playTone('ok');
                state.bSolved = true;
                progress.level2Done = Math.max(progress.level2Done, SPOTLIGHT_CASES.length + state.bIdx + 1);
                saveProgress();
                awardAppStars(4, 10);
                speakArabic(res.sentence);
                state.bFeedback = { ok: true, text: res.message };
            } else {
                playTone('err');
                state.bFeedback = { ok: false, text: res.message };
            }
            render();
            return;
        }
        if (action === 'b-next') { resetBuilderMission(state.bIdx + 1); render(); return; }

        // ── Level 3 Handlers (Prepositions & Prepositional Noun) ──
        if (action === 'l3-tab') { state.l3Tab = val === 'drills' ? 'drills' : 'map'; if (val === 'drills') resetL3Drill(0); render(); return; }
        if (action === 'l3-prep') {
            state.l3PrepId = val;
            const p = PREPOSITIONS_MAP.find(x => x.id === val);
            playTone('tap');
            if (p) speakArabic(p.example);
            render();
            return;
        }
        if (action === 'l3-choose') {
            if (state.l3Solved) return;
            const cur = LEVEL3_PREPO_DRILLS[state.l3Idx];
            const idx = Number(btn.dataset.stIdx);
            state.l3Picked = idx;
            if (idx === cur.correctIdx) {
                playTone('ok');
                state.l3Solved = true;
                progress.level3Done = Math.max(progress.level3Done, state.l3Idx + 1);
                saveProgress();
                awardAppStars(3, 8);
                state.l3Feedback = { ok: true, text: `🧲 أَحْسَنْتِ! ${cur.explain}` };
            } else {
                playTone('err');
                state.l3Feedback = { ok: false, text: '💡 اِقْرَئي الجُمْلَةَ بِهُدوءٍ وَاخْتاري حَرْفَ الجَرِّ الَّذي يُعْطي المَعْنى الصَّحيح!' };
            }
            render();
            return;
        }
        if (action === 'l3-stamp') { state.l3Stamp = val; playTone('tap'); render(); return; }
        if (action === 'l3-word') {
            if (state.l3Solved) return;
            const cur = LEVEL3_PREPO_DRILLS[state.l3Idx];
            const idx = Number(btn.dataset.stIdx);
            const res = validateRoleSelection(cur, idx, state.l3Stamp);
            if (res.ok) {
                playTone('tap');
                state.l3Tagged[idx] = state.l3Stamp;
                state.l3WrongIdx = null;
                const done = new Set(Object.values(state.l3Tagged));
                if (done.has('prep') && done.has('mjr')) {
                    playTone('ok');
                    state.l3Solved = true;
                    progress.level3Done = Math.max(progress.level3Done, state.l3Idx + 1);
                    saveProgress();
                    awardAppStars(4, 10);
                    state.l3Feedback = { ok: true, text: '⚓ مُمْتازَة! مَيَّزْتِ حَرْفَ الجَرِّ وَالاِسْمَ المَجْرورَ بَعْدَهُ بِدِقَّةٍ!' };
                } else {
                    state.l3Stamp = done.has('prep') ? 'mjr' : 'prep';
                    state.l3Feedback = { ok: true, text: `✅ رائِع! «${res.word}» هُوَ ${ROLE_META[res.role].label}. الآنَ خَتِّمي الرُّكْنَ الآخَر!` };
                }
            } else {
                playTone('err');
                state.l3WrongIdx = idx;
                state.l3ShowHint = true;
                state.l3Feedback = { ok: false, text: `💡 مَعَكِ خَتْمُ ${ROLE_META[state.l3Stamp].label} (${ROLE_META[state.l3Stamp].question})!` };
            }
            render();
            return;
        }
        if (action === 'l3-next') { resetL3Drill(state.l3Idx + 1); render(); return; }

        // ── Level 4 Handlers (Full 5-Part Sentence + 3-Way Harakat + Free 5-Part Maker) ──
        if (action === 'l4-tab') { state.l4Tab = val; state.freeBanner = null; render(); return; }
        if (action === 'l4-stamp') { state.l4Stamp = val; playTone('tap'); render(); return; }
        if (action === 'l4-word') {
            if (state.l4Solved) return;
            const cur = LEVEL4_FULL_SENTENCES[state.l4Idx];
            const idx = Number(btn.dataset.stIdx);
            const res = validateRoleSelection(cur, idx, state.l4Stamp);
            if (res.ok) {
                playTone('tap');
                state.l4Tagged[idx] = state.l4Stamp;
                state.l4WrongIdx = null;
                const done = new Set(Object.values(state.l4Tagged));
                if (['verb', 'subj', 'obj', 'prep', 'mjr'].every(r => done.has(r))) {
                    playTone('ok');
                    state.l4Solved = true;
                    progress.level4Done = Math.max(progress.level4Done, state.l4Idx + 1);
                    saveProgress();
                    awardAppStars(5, 12);
                    state.l4Feedback = { ok: true, text: '👑 اِحْتِرافٌ مُذْهِل! حَلَّلْتِ الأَرْكانَ الخَمْسَةَ كُلَّها بِلا خَطَأ!' };
                } else {
                    const nxt = ['verb', 'subj', 'obj', 'prep', 'mjr'].find(r => !done.has(r));
                    if (nxt) state.l4Stamp = nxt;
                    state.l4Feedback = { ok: true, text: `✅ صَحيح! «${res.word}» هُوَ ${ROLE_META[res.role].label}.` };
                }
            } else {
                playTone('err');
                state.l4WrongIdx = idx;
                state.l4Feedback = { ok: false, text: `💡 مَعَكِ خَتْمُ ${ROLE_META[state.l4Stamp].label} (${ROLE_META[state.l4Stamp].question}) — جَرِّبي الكَلِمَةَ المُناسِبَة!` };
            }
            render();
            return;
        }
        if (action === 'l4-next') { resetL4Full(state.l4Idx + 1); render(); return; }
        if (action === 'h-pick') {
            if (state.hSolved) return;
            const cur = HARAKAT_CASES[state.hIdx];
            state.hPicked = val;
            const res = validateHarakatChoice(cur, val);
            if (res.ok) {
                playTone('ok');
                state.hSolved = true;
                progress.level4Done = Math.max(progress.level4Done, LEVEL4_FULL_SENTENCES.length + state.hIdx + 1);
                saveProgress();
                awardAppStars(3, 8);
                state.hFeedback = { ok: true, text: `👑 أَحْسَنْتِ! ${res.explain}` };
            } else {
                playTone('err');
                state.hFeedback = { ok: false, text: '💡 تَذَكَّري: الفاعِلُ (ـُ الضَّمَّة)، المَفْعولُ بِه (ـَ الفَتْحَة)، الاِسْمُ المَجْرورُ بَعْدَ حَرْفِ الجَرّ (ـِ الكَسْرَة)!' };
            }
            render();
            return;
        }
        if (action === 'h-next') { resetHarakatCase(state.hIdx + 1); render(); return; }
        if (action === 'free-pick') {
            const k = btn.dataset.stKind;
            if (k === 'verb') state.freeVerb = val;
            else if (k === 'subj') state.freeSubj = val;
            else if (k === 'obj') state.freeObj = val;
            else if (k === 'jar') state.freeJar = val;
            state.freeBanner = null;
            playTone('tap');
            render();
            return;
        }
        if (action === 'free-save') {
            const c = composeFreeSentence(state.freeVerb, state.freeSubj, state.freeObj, state.freeJar);
            if (!progress.authoredStories.some(x => x.sentence === c.sentence)) {
                progress.authoredStories.unshift({ sentence: c.sentence, icons: c.icons });
                progress.authoredStories = progress.authoredStories.slice(0, 12);
                saveProgress();
                awardAppStars(3, 8);
            }
            playTone('ok');
            speakArabic(c.sentence);
            state.freeBanner = `📖 رائِع يا مُؤَلِّفَة! تَمَّ حِفْظُ «${c.sentence}» فِي كِتابِ قِصَصِ ميرنا!`;
            render();
            return;
        }

        // ── Formal Comprehensive Exam (20 Questions) ──
        if (action === 'exam-pick') {
            if (state.examLocked) return;
            const q = COMPREHENSIVE_EXAM[state.examIdx];
            const idx = Number(btn.dataset.stIdx);
            state.examAnswers[q.id] = idx;
            state.examLocked = true;
            const ok = idx === q.correctIdx;
            playTone(ok ? 'ok' : 'err');
            state.examFeedback = {
                ok,
                text: ok ? `🌟 إِجابَةٌ صَحيحَة! ${q.explain}` : `💡 الإِجابَةُ الصَّحيحَةُ: «${q.options[q.correctIdx]}» — ${q.explain}`
            };
            render();
            return;
        }
        if (action === 'exam-next') {
            if (state.examIdx < COMPREHENSIVE_EXAM.length - 1) {
                state.examIdx += 1;
                state.examLocked = false;
                state.examFeedback = null;
            } else {
                state.examFinished = true;
                const graded = gradeComprehensiveExam(state.examAnswers);
                if (graded.score > progress.bestExam) {
                    progress.bestExam = graded.score;
                    saveProgress();
                }
                awardAppStars(Math.max(8, graded.score), graded.score * 4);
                speakArabic(`مبروك يا ميرنا! حصلتِ في الاختبار الشامل على ${graded.score} من عشرين!`);
            }
            render();
            return;
        }
        if (action === 'exam-restart') { resetExam(); render(); }
    }

    /* ── PUBLIC API ──────────────────────────────────────────────────────── */
    function init(container, initialMode) {
        cleanup();
        loadProgress();
        containerEl = container || document.getElementById('sentence-theater-container') || document.getElementById('view-sentence-theater');
        if (!containerEl) return;

        if (!containerEl.dataset.stBound) {
            containerEl.addEventListener('click', onContainerClick);
            containerEl.dataset.stBound = '1';
        }

        // Route cleanly (including legacy shortcuts!)
        if (initialMode === 'level1') { state.mode = 'level1'; state.l1Tab = 'learn'; resetL1Practice(0); }
        else if (initialMode === 'level2' || initialMode === 'stage' || initialMode === 'spotlight' || initialMode === 'builder') {
            state.mode = 'level2';
            state.l2Tab = initialMode === 'spotlight' ? 'spotlight' : initialMode === 'builder' ? 'builder' : 'stage';
            resetSpotlightCase(0);
            resetBuilderMission(0);
        } else if (initialMode === 'level3' || initialMode === 'jar' || initialMode === 'prepositions') {
            state.mode = 'level3'; state.l3Tab = 'map'; resetL3Drill(0);
        } else if (initialMode === 'level4' || initialMode === 'harakat') {
            state.mode = 'level4'; state.l4Tab = initialMode === 'harakat' ? 'harakat' : 'full'; resetL4Full(0); resetHarakatCase(0);
        } else if (initialMode === 'exam' || initialMode === 'finale') {
            state.mode = 'exam'; resetExam();
        } else {
            state.mode = 'hub';
        }
        render();
    }

    const api = {
        STORAGE_KEY,
        ROLE_META,
        LEVEL1_SCENES,
        LEVEL1_CHALLENGES,
        DISCOVERY_SCENES,
        SPOTLIGHT_CASES,
        BUILDER_MISSIONS,
        PREPOSITIONS_MAP,
        LEVEL3_PREPO_DRILLS,
        LEVEL4_FULL_SENTENCES,
        HARAKAT_CASES,
        FREE_VOCAB,
        EXAM_DOMAINS,
        COMPREHENSIVE_EXAM,
        toArabicDigits,
        validateRoleSelection,
        validateSentenceBuild,
        composeFreeSentence,
        validateHarakatChoice,
        gradeComprehensiveExam,
        cleanProgress,
        init,
        cleanup
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    return api;
})();
