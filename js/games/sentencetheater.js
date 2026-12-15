/* ==========================================================================
   Mirna's Story-Director Theater (مَسْرَحُ المُخْرِجَةِ ميرنا — الفِعْل وَالفاعِل وَالمَفْعول بِه)
   A creative, joyful, voice-guided Arabic Verbal Sentence mastery studio
   crafted for a bright 9-year-old Grade-3 learner:
     1. Live Mini-Theater Discovery (6 illustrated interactive scenes with
        color-coded roles & the 3 golden Director Questions)
     2. Stage Spotlights Distinction (12 challenges: Tap the Role + Full
        Sentence 3-Role Stamping including extra descriptive words)
     3. Scene Director & Free Story-Maker (10 guided picture-scene sentence
        builds checking role order & gender agreement + Free Creative Sandbox
        with Mirna's persistent Storybook!)
     4. Crowns of Harakat & Comedy Fixer (10 pro challenges mastering Damma
        on Subject, Fatha on Object & fixing hilarious swapped-role scenes!)
     5. Grand Premiere Pro Showcase & Printable Director Certificate
   100% Pure Vocalized Arabic UI — Zero Foreign Words, Calm Child Pacing.
   ========================================================================== */

const SentenceTheater = (function () {
    'use strict';

    const STORAGE_KEY = 'mirna_sentence_theater_v1';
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

    const ROLE_META = {
        verb: {
            key: 'verb',
            icon: '🎬',
            label: 'الفِعْلُ',
            short: 'فِعْل',
            question: 'ماذا حَدَثَ؟',
            rule: 'الفِعْلُ هُوَ الحَدَثُ أَوِ الحَرَكَةُ الَّتي تَحْدُثُ عَلى المَسْرَح!'
        },
        subj: {
            key: 'subj',
            icon: '👑',
            label: 'الفاعِلُ',
            short: 'فاعِل',
            question: 'مَنْ قامَ بِالفِعْل؟',
            rule: 'الفاعِلُ هُوَ البَطَلُ الَّذي قامَ بِالفِعْل، وَتاجُهُ الضَّمَّةُ (ـُ) دائِماً!'
        },
        obj: {
            key: 'obj',
            icon: '🎁',
            label: 'المَفْعولُ بِه',
            short: 'مَفْعولٌ بِه',
            question: 'عَلى ماذا وَقَعَ الفِعْل؟',
            rule: 'المَفْعولُ بِه هُوَ الشَّيْءُ الَّذي وَقَعَ عَلَيْهِ الفِعْل، وَعَلامَتُهُ الفَتْحَةُ (ـَ)!'
        }
    };

    /* ── STATION 1: 6 ILLUSTRATED INTERACTIVE DISCOVERY SCENES ───────────── */
    const DISCOVERY_SCENES = [
        {
            id: 'd1',
            title: 'مَشْهَدُ المَرْسَمِ الجَميل',
            heroEmoji: '👧🏽', actionEmoji: '🎨', propEmoji: '🖼️',
            verb: 'رَسَمَتْ', subj: 'ميرنا', obj: 'اللَّوْحَةَ',
            verbNote: '«رَسَمَتْ» هُوَ الفِعْلُ (الحَرَكَةُ الَّتي قامَتْ بِها ميرنا).',
            subjNote: 'مَنْ رَسَمَ؟ «ميرنا»! إِذَن ميرنا هِيَ الفاعِلُ البَطَلُ.',
            objNote: 'ماذا رَسَمَتْ ميرنا؟ «اللَّوْحَةَ»! وَنُلاحِظُ الفَتْحَةَ (ـَ) عَلى آخِرِها.'
        },
        {
            id: 'd2',
            title: 'مَشْهَدُ البُسْتانِ الأَخْضَر',
            heroEmoji: '👨🏽‍🌾', actionEmoji: '✋', propEmoji: '🍎',
            verb: 'قَطَفَ', subj: 'الفَلّاحُ', obj: 'التُّفّاحَةَ',
            verbNote: '«قَطَفَ» هُوَ الفِعْلُ المَاضِي الَّذي حَدَثَ فِي البُسْتان.',
            subjNote: 'مَنْ قَطَفَ؟ «الفَلّاحُ»! انْظُري لِلتّاجِ الذَّهَبِيِّ (الضَّمَّةِ ـُ) فَوْقَ الحاءِ.',
            objNote: 'ماذا قَطَفَ الفَلّاحُ؟ «التُّفّاحَةَ»! وَعَلى آخِرِها شَريطُ الفَتْحَةِ (ـَ).'
        },
        {
            id: 'd3',
            title: 'مَشْهَدُ المَكْتَبَةِ الهادِئَة',
            heroEmoji: '👧🏻', actionEmoji: '📖', propEmoji: '📚',
            verb: 'قَرَأَتِ', subj: 'الطِّفْلَةُ', obj: 'القِصَّةَ',
            verbNote: '«قَرَأَتِ» فِعْلٌ ماضٍ مُؤَنَّثٌ لأَنَّ البَطَلَةَ «الطِّفْلَةُ» مُؤَنَّثَةٌ.',
            subjNote: 'مَنْ قَرَأَ؟ «الطِّفْلَةُ»! فاعِلٌ مَرْفوعٌ وَعَلامَتُهُ الضَّمَّةُ (ـُ).',
            objNote: 'ماذا قَرَأَتِ الطِّفْلَةُ؟ «القِصَّةَ»! مَفْعولٌ بِه مَنْصوبٌ بِالفَتْحَةِ (ـَ).'
        },
        {
            id: 'd4',
            title: 'مَشْهَدُ المَطْبَخِ اللَّذيذ',
            heroEmoji: '👩‍🍳', actionEmoji: '🥣', propEmoji: '🎂',
            verb: 'خَبَزَتِ', subj: 'الأُمُّ', obj: 'الكَعْكَةَ',
            verbNote: '«خَبَزَتِ» هُوَ الفِعْلُ الَّذي يَحْدُثُ فِي المَطْبَخِ.',
            subjNote: 'مَنْ خَبَزَ؟ «الأُمُّ»! هِيَ الفاعِلُ وَتَحْمِلُ الضَّمَّةَ (ـُ).',
            objNote: 'ماذا خَبَزَتِ الأُمُّ؟ «الكَعْكَةَ»! هِيَ المَفْعولُ بِه وَتَحْمِلُ الفَتْحَةَ (ـَ).'
        },
        {
            id: 'd5',
            title: 'مَشْهَدُ القِطِّ اللَّطيف',
            heroEmoji: '🐱', actionEmoji: '😋', propEmoji: '🥛',
            verb: 'شَرِبَ', subj: 'القِطُّ', obj: 'الحَليبَ',
            verbNote: '«شَرِبَ» هُوَ الفِعْلُ الَّذي قامَ بِه القِطُّ.',
            subjNote: 'مَنْ شَرِبَ؟ «القِطُّ»! هُوَ الفاعِلُ المَرْفوعُ بِالضَّمَّةِ (ـُ).',
            objNote: 'ماذا شَرِبَ القِطُّ؟ «الحَليبَ»! هُوَ المَفْعولُ بِه المَنْصوبُ بِالفَتْحَةِ (ـَ).'
        },
        {
            id: 'd6',
            title: 'مَشْهَدُ الحَديقَةِ المُزْهِرَة',
            heroEmoji: '👧🏽', actionEmoji: '💧', propEmoji: '🌹',
            verb: 'تَسْقي', subj: 'البِنْتُ', obj: 'الوَرْدَةَ',
            verbNote: '«تَسْقي» فِعْلٌ مُضارِعٌ يَحْدُثُ الآنَ عَلى المَسْرَح!',
            subjNote: 'مَنْ تَسْقي؟ «البِنْتُ»! هِيَ الفاعِلُ وَعَلامَتُها الضَّمَّةُ (ـُ).',
            objNote: 'ماذا تَسْقي البِنْتُ؟ «الوَرْدَةَ»! هِيَ المَفْعولُ بِه وَعَلامَتُهُ الفَتْحَةُ (ـَ).'
        }
    ];

    /* ── STATION 2: 12 STAGE SPOTLIGHTS DISTINCTION CHALLENGES ───────────── */
    // Cases 0..5: Tap a specific requested role ('pick')
    // Cases 6..11: Stamp ALL 3 roles across full Grade-3 sentences ('tag-all', some with extra words!)
    const SPOTLIGHT_CASES = [
        {
            id: 'sp1', kind: 'pick', targetRole: 'verb', emoji: '✍️👧🏽',
            words: [
                { text: 'كَتَبَتِ', role: 'verb' },
                { text: 'التِّلْميذَةُ', role: 'subj' },
                { text: 'الدَّرْسَ', role: 'obj' }
            ],
            hint: 'اِسْأَلي نَفْسَكِ: ماذا حَدَثَ؟ أَيُّ كَلِمَةٍ تَدُلُّ عَلى الحَرَكَةِ وَالعَمَل؟'
        },
        {
            id: 'sp2', kind: 'pick', targetRole: 'subj', emoji: '⚽👦🏽',
            words: [
                { text: 'رَكَلَ', role: 'verb' },
                { text: 'اللّاعِبُ', role: 'subj' },
                { text: 'الكُرَةَ', role: 'obj' }
            ],
            hint: 'اِسْأَلي نَفْسَكِ: مَنْ رَكَلَ الكُرَةَ؟ وَاِنْتَبِهي لِتاجِ الضَّمَّةِ (ـُ)!'
        },
        {
            id: 'sp3', kind: 'pick', targetRole: 'obj', emoji: '🐦🌿',
            words: [
                { text: 'بَنى', role: 'verb' },
                { text: 'العُصْفورُ', role: 'subj' },
                { text: 'العُشَّ', role: 'obj' }
            ],
            hint: 'اِسْأَلي نَفْسَكِ: ماذا بَنى العُصْفورُ؟ وَاِنْتَبِهي لِلفَتْحَةِ (ـَ)!'
        },
        {
            id: 'sp4', kind: 'pick', targetRole: 'subj', emoji: '🩺👧🏻',
            words: [
                { text: 'عالَجَتِ', role: 'verb' },
                { text: 'الطَّبيبَةُ', role: 'subj' },
                { text: 'المَريضَ', role: 'obj' }
            ],
            hint: 'مَنِ البَطَلَةُ الَّتي قامَتْ بِالعِلاج؟ تَحْمِلُ الضَّمَّةَ (ـُ)!'
        },
        {
            id: 'sp5', kind: 'pick', targetRole: 'obj', emoji: '🐝🍯',
            words: [
                { text: 'تَصْنَعُ', role: 'verb' },
                { text: 'النَّحْلَةُ', role: 'subj' },
                { text: 'العَسَلَ', role: 'obj' }
            ],
            hint: 'ماذا تَصْنَعُ النَّحْلَةُ؟ الكَلِمَةُ الَّتي وَقَعَ عَلَيْها الفِعْلُ!'
        },
        {
            id: 'sp6', kind: 'pick', targetRole: 'verb', emoji: '🎻👧🏽',
            words: [
                { text: 'تَعْزِفُ', role: 'verb' },
                { text: 'ميرنا', role: 'subj' },
                { text: 'اللَّحْنَ', role: 'obj' }
            ],
            hint: 'ما الحَدَثُ الَّذي تَقومُ بِه ميرنا الآنَ؟'
        },
        // Level B: Full-sentence 3-Role Stamping (including realistic extra words!)
        {
            id: 'sp7', kind: 'tag-all', emoji: '🌱👦🏻',
            words: [
                { text: 'زَرَعَ', role: 'verb' },
                { text: 'الطِّفْلُ', role: 'subj' },
                { text: 'الشَّجَرَةَ', role: 'obj' }
            ],
            hint: 'خُذي كُلَّ خَتْمٍ (فِعْل / فاعِل / مَفْعول بِه) وَاضْغَطي عَلى الكَلِمَةِ المُناسِبَةِ!'
        },
        {
            id: 'sp8', kind: 'tag-all', emoji: '📖👧🏽',
            words: [
                { text: 'فَتَحَتْ', role: 'verb' },
                { text: 'ميرنا', role: 'subj' },
                { text: 'الكِتابَ', role: 'obj' },
                { text: 'الجَديدَ', role: 'extra' }
            ],
            hint: 'اِنْتَبِهي! كَلِمَةُ «الجَديدَ» صِفَةٌ إِضافِيَّةٌ — خَتِّمي الأَرْكانَ الثَّلاثَةَ الأَساسِيَّةَ فَقَط!'
        },
        {
            id: 'sp9', kind: 'tag-all', emoji: '🚗👨🏽',
            words: [
                { text: 'قادَ', role: 'verb' },
                { text: 'الأَبُ', role: 'subj' },
                { text: 'السَّيّارَةَ', role: 'obj' },
                { text: 'صَباحاً', role: 'extra' }
            ],
            hint: '«صَباحاً» كَلِمَةُ وَقْتٍ إِضافِيَّةٌ؛ حَدِّدي الفِعْلَ وَالفاعِلَ وَالمَفْعولَ بِه!'
        },
        {
            id: 'sp10', kind: 'tag-all', emoji: '🎁👩🏽',
            words: [
                { text: 'حَمَلَتِ', role: 'verb' },
                { text: 'الأُخْتُ', role: 'subj' },
                { text: 'الهَدِيَّةَ', role: 'obj' },
                { text: 'الجَميلَةَ', role: 'extra' }
            ],
            hint: 'ماذا حَمَلَتِ الأُخْتُ؟ «الهَدِيَّةَ» هِيَ المَفْعولُ بِه!'
        },
        {
            id: 'sp11', kind: 'tag-all', emoji: '🐟🐧',
            words: [
                { text: 'اِصْطادَ', role: 'verb' },
                { text: 'البَطْريقُ', role: 'subj' },
                { text: 'السَّمَكَةَ', role: 'obj' }
            ],
            hint: 'مَنْ قامَ بِالصَّيْد؟ البَطْريقُ (فاعِلٌ) ← وَماذا اِصْطادَ؟ السَّمَكَةَ (مَفْعولٌ بِه)!'
        },
        {
            id: 'sp12', kind: 'tag-all', emoji: '🎨👧🏽',
            words: [
                { text: 'لَوَّنَتِ', role: 'verb' },
                { text: 'الفَنّانَةُ', role: 'subj' },
                { text: 'الفَراشَةَ', role: 'obj' },
                { text: 'بِإِتْقانٍ', role: 'extra' }
            ],
            hint: 'تَجاهَلي «بِإِتْقانٍ» وَحَدِّدي الفِعْلَ وَالفاعِلَ وَالمَفْعولَ بِه بِدِقَّةٍ!'
        }
    ];

    /* ── STATION 3A: 10 GUIDED PICTURE-SCENE SENTENCE CREATION MISSIONS ──── */
    const BUILDER_MISSIONS = [
        {
            id: 'b1',
            sceneIcons: '👧🏽 💧 🌹',
            prompt: 'اِبْني الجُمْلَةَ الفِعْلِيَّةَ لِهذا المَشْهَد: (ميرنا تَسْقي الوَرْدَةَ)',
            correct: { verb: 'سَقَتْ', subj: 'ميرنا', obj: 'الوَرْدَةَ' },
            bank: [
                { text: 'سَقَتْ', role: 'verb', gender: 'f' },
                { text: 'سَقى', role: 'verb', gender: 'm' },
                { text: 'ميرنا', role: 'subj', gender: 'f' },
                { text: 'الوَرْدَةَ', role: 'obj', gender: 'f' }
            ]
        },
        {
            id: 'b2',
            sceneIcons: '👦🏽 ⚽ 🥅',
            prompt: 'اِبْني الجُمْلَةَ الفِعْلِيَّةَ: (الوَلَدُ يَرْكُلُ الكُرَةَ)',
            correct: { verb: 'رَكَلَ', subj: 'الوَلَدُ', obj: 'الكُرَةَ' },
            bank: [
                { text: 'رَكَلَ', role: 'verb', gender: 'm' },
                { text: 'رَكَلَتْ', role: 'verb', gender: 'f' },
                { text: 'الوَلَدُ', role: 'subj', gender: 'm' },
                { text: 'الكُرَةَ', role: 'obj', gender: 'f' }
            ]
        },
        {
            id: 'b3',
            sceneIcons: '👩‍🍳 🎂 ✨',
            prompt: 'اِبْني الجُمْلَةَ الفِعْلِيَّةَ: (الأُمُّ تَصْنَعُ الكَعْكَةَ)',
            correct: { verb: 'صَنَعَتِ', subj: 'الأُمُّ', obj: 'الكَعْكَةَ' },
            bank: [
                { text: 'صَنَعَتِ', role: 'verb', gender: 'f' },
                { text: 'صَنَعَ', role: 'verb', gender: 'm' },
                { text: 'الأُمُّ', role: 'subj', gender: 'f' },
                { text: 'الكَعْكَةَ', role: 'obj', gender: 'f' }
            ]
        },
        {
            id: 'b4',
            sceneIcons: '🐱 🥛 😋',
            prompt: 'اِبْني الجُمْلَةَ الفِعْلِيَّةَ: (القِطُّ يَشْرَبُ الحَليبَ)',
            correct: { verb: 'شَرِبَ', subj: 'القِطُّ', obj: 'الحَليبَ' },
            bank: [
                { text: 'شَرِبَ', role: 'verb', gender: 'm' },
                { text: 'شَرِبَتِ', role: 'verb', gender: 'f' },
                { text: 'القِطُّ', role: 'subj', gender: 'm' },
                { text: 'الحَليبَ', role: 'obj', gender: 'm' }
            ]
        },
        {
            id: 'b5',
            sceneIcons: '👧🏻 📖 🌟',
            prompt: 'اِبْني الجُمْلَةَ الفِعْلِيَّةَ: (التِّلْميذَةُ تَقْرَأُ القِصَّةَ)',
            correct: { verb: 'قَرَأَتِ', subj: 'التِّلْميذَةُ', obj: 'القِصَّةَ' },
            bank: [
                { text: 'قَرَأَتِ', role: 'verb', gender: 'f' },
                { text: 'قَرَأَ', role: 'verb', gender: 'm' },
                { text: 'التِّلْميذَةُ', role: 'subj', gender: 'f' },
                { text: 'القِصَّةَ', role: 'obj', gender: 'f' }
            ]
        },
        {
            id: 'b6',
            sceneIcons: '🐝 🍯 🌼',
            prompt: 'اِبْني الجُمْلَةَ الفِعْلِيَّةَ: (النَّحْلَةُ تَجْمَعُ الرَّحيقَ)',
            correct: { verb: 'جَمَعَتِ', subj: 'النَّحْلَةُ', obj: 'الرَّحيقَ' },
            bank: [
                { text: 'جَمَعَتِ', role: 'verb', gender: 'f' },
                { text: 'جَمَعَ', role: 'verb', gender: 'm' },
                { text: 'النَّحْلَةُ', role: 'subj', gender: 'f' },
                { text: 'الرَّحيقَ', role: 'obj', gender: 'm' }
            ]
        },
        {
            id: 'b7',
            sceneIcons: '👨🏽‍🌾 🍎 🌳',
            prompt: 'اِبْني الجُمْلَةَ الفِعْلِيَّةَ: (الفَلّاحُ يَقْطِفُ التُّفّاحَةَ)',
            correct: { verb: 'قَطَفَ', subj: 'الفَلّاحُ', obj: 'التُّفّاحَةَ' },
            bank: [
                { text: 'قَطَفَ', role: 'verb', gender: 'm' },
                { text: 'قَطَفَتِ', role: 'verb', gender: 'f' },
                { text: 'الفَلّاحُ', role: 'subj', gender: 'm' },
                { text: 'التُّفّاحَةَ', role: 'obj', gender: 'f' }
            ]
        },
        {
            id: 'b8',
            sceneIcons: '👧🏽 🎨 🦋',
            prompt: 'اِبْني الجُمْلَةَ الفِعْلِيَّةَ: (الفَنّانَةُ تَرْسُمُ الفَراشَةَ)',
            correct: { verb: 'رَسَمَتِ', subj: 'الفَنّانَةُ', obj: 'الفَراشَةَ' },
            bank: [
                { text: 'رَسَمَتِ', role: 'verb', gender: 'f' },
                { text: 'رَسَمَ', role: 'verb', gender: 'm' },
                { text: 'الفَنّانَةُ', role: 'subj', gender: 'f' },
                { text: 'الفَراشَةَ', role: 'obj', gender: 'f' }
            ]
        },
        {
            id: 'b9',
            sceneIcons: '🐦 🌿 🏡',
            prompt: 'اِبْني الجُمْلَةَ الفِعْلِيَّةَ: (العُصْفورُ يَبْني العُشَّ)',
            correct: { verb: 'بَنى', subj: 'العُصْفورُ', obj: 'العُشَّ' },
            bank: [
                { text: 'بَنى', role: 'verb', gender: 'm' },
                { text: 'بَنَتِ', role: 'verb', gender: 'f' },
                { text: 'العُصْفورُ', role: 'subj', gender: 'm' },
                { text: 'العُشَّ', role: 'obj', gender: 'm' }
            ]
        },
        {
            id: 'b10',
            sceneIcons: '👩🏽‍🏫 📝 🏆',
            prompt: 'اِبْني الجُمْلَةَ الفِعْلِيَّةَ: (المُعَلِّمَةُ تَشْرَحُ الدَّرْسَ)',
            correct: { verb: 'شَرَحَتِ', subj: 'المُعَلِّمَةُ', obj: 'الدَّرْسَ' },
            bank: [
                { text: 'شَرَحَتِ', role: 'verb', gender: 'f' },
                { text: 'شَرَحَ', role: 'verb', gender: 'm' },
                { text: 'المُعَلِّمَةُ', role: 'subj', gender: 'f' },
                { text: 'الدَّرْسَ', role: 'obj', gender: 'm' }
            ]
        }
    ];

    /* ── STATION 3B: FREE CREATIVE STORY-MAKER VOCABULARY ────────────────── */
    const FREE_VOCAB = {
        verbs: [
            { id: 'draw',   icon: '🎨', m: 'رَسَمَ',   fAl: 'رَسَمَتِ',   fName: 'رَسَمَتْ' },
            { id: 'read',   icon: '📖', m: 'قَرَأَ',   fAl: 'قَرَأَتِ',   fName: 'قَرَأَتْ' },
            { id: 'make',   icon: '✨', m: 'صَنَعَ',   fAl: 'صَنَعَتِ',   fName: 'صَنَعَتْ' },
            { id: 'carry',  icon: '🎁', m: 'حَمَلَ',   fAl: 'حَمَلَتِ',   fName: 'حَمَلَتْ' },
            { id: 'watch',  icon: '👀', m: 'شاهَدَ',   fAl: 'شاهَدَتِ',   fName: 'شاهَدَتْ' },
            { id: 'find',   icon: '🔍', m: 'اِكْتَشَفَ', fAl: 'اِكْتَشَفَتِ', fName: 'اِكْتَشَفَتْ' },
            { id: 'love',   icon: '💖', m: 'أَحَبَّ',  fAl: 'أَحَبَّتِ',  fName: 'أَحَبَّتْ' },
            { id: 'clean',  icon: '🌟', m: 'رَتَّبَ',  fAl: 'رَتَّبَتِ',  fName: 'رَتَّبَتْ' }
        ],
        subjects: [
            { id: 'mirna',    icon: '👧🏽', text: 'ميرنا',       gender: 'f', startsWithAl: false },
            { id: 'girl',     icon: '👧🏻', text: 'الطِّفْلَةُ', gender: 'f', startsWithAl: true },
            { id: 'mom',      icon: '👩🏽', text: 'الأُمُّ',      gender: 'f', startsWithAl: true },
            { id: 'cat',      icon: '🐱',  text: 'القِطَّةُ',   gender: 'f', startsWithAl: true },
            { id: 'boy',      icon: '👦🏽', text: 'الوَلَدُ',    gender: 'm', startsWithAl: true },
            { id: 'bird',     icon: '🐦',  text: 'العُصْفورُ',  gender: 'm', startsWithAl: true },
            { id: 'artist',   icon: '👨🏽‍🎨', text: 'الرَّسّامُ',  gender: 'm', startsWithAl: true },
            { id: 'rabbit',   icon: '🐰',  text: 'الأَرْنَبُ',  gender: 'm', startsWithAl: true }
        ],
        objects: [
            { id: 'painting', icon: '🖼️', text: 'اللَّوْحَةَ' },
            { id: 'story',    icon: '📚', text: 'القِصَّةَ' },
            { id: 'castle',   icon: '🏰', text: 'القَلْعَةَ' },
            { id: 'gift',     icon: '🎁', text: 'الهَدِيَّةَ' },
            { id: 'flower',   icon: '🌹', text: 'الوَرْدَةَ' },
            { id: 'star',     icon: '⭐', text: 'النَّجْمَةَ' },
            { id: 'butterfly',icon: '🦋', text: 'الفَراشَةَ' },
            { id: 'treasure', icon: '💎', text: 'الكَنْزَ' }
        ]
    };

    /* ── STATION 4: HARAKAT CROWNS & SILLY COMEDY FIXER (10 CHALLENGES) ─── */
    const HARAKAT_CASES = [
        {
            id: 'h1', kind: 'ending', emoji: '🍎👨🏽‍🌾',
            sentencePre: 'قَطَفَ ', targetStem: 'الفَلّاح', sentencePost: ' التُّفّاحَةَ.',
            role: 'subj', correctEnding: 'damma', correctWord: 'الفَلّاحُ',
            fullCorrect: 'قَطَفَ الفَلّاحُ التُّفّاحَةَ.',
            explain: '«الفَلّاحُ» هُوَ مَنْ قَطَفَ (فاعِلٌ) ← لِذلِكَ يَرْتَدي تاجَ الضَّمَّةِ (ـُ)!'
        },
        {
            id: 'h2', kind: 'ending', emoji: '📖👧🏻',
            sentencePre: 'قَرَأَتِ الطِّفْلَةُ ', targetStem: 'القِصَّة', sentencePost: '.',
            role: 'obj', correctEnding: 'fatha', correctWord: 'القِصَّةَ',
            fullCorrect: 'قَرَأَتِ الطِّفْلَةُ القِصَّةَ.',
            explain: '«القِصَّةَ» هِيَ ما قَرَأَتْهُ الطِّفْلَةُ (مَفْعولٌ بِه) ← لِذلِكَ عَلامَتُها الفَتْحَةُ (ـَ)!'
        },
        {
            id: 'h3', kind: 'comedy', emoji: '🥛🐱',
            sillySentence: 'شَرِبَ الحَليبُ القِطَّ! 😄',
            prompt: 'هاها! هَلِ الحَليبُ يَشْرَبُ القِطَّ؟ اِخْتاري الجُمْلَةَ الصَّحيحَةَ بَعْدَ تَبْديلِ الفاعِلِ وَالمَفْعولِ بِه!',
            options: [
                { text: 'شَرِبَ القِطُّ الحَليبَ.', ok: true },
                { text: 'شَرِبَ القِطَّ الحَليبُ.', ok: false }
            ],
            explain: 'أَحْسَنْتِ! «القِطُّ» هُوَ الفاعِلُ (بِالضَّمَّةِ ـُ)، وَ«الحَليبَ» هُوَ المَفْعولُ بِه (بِالفَتْحَةِ ـَ)!'
        },
        {
            id: 'h4', kind: 'ending', emoji: '🖼️🎨',
            sentencePre: 'رَسَمَ ', targetStem: 'الرَّسّام', sentencePost: ' البَحْرَ.',
            role: 'subj', correctEnding: 'damma', correctWord: 'الرَّسّامُ',
            fullCorrect: 'رَسَمَ الرَّسّامُ البَحْرَ.',
            explain: 'مَنْ رَسَمَ؟ «الرَّسّامُ» ← فاعِلٌ مَرْفوعٌ وَتاجُهُ الضَّمَّةُ (ـُ)!'
        },
        {
            id: 'h5', kind: 'ending', emoji: '🎂👩‍🍳',
            sentencePre: 'خَبَزَتِ الأُمُّ ', targetStem: 'الكَعْكَة', sentencePost: '.',
            role: 'obj', correctEnding: 'fatha', correctWord: 'الكَعْكَةَ',
            fullCorrect: 'خَبَزَتِ الأُمُّ الكَعْكَةَ.',
            explain: 'ماذا خَبَزَتِ الأُمُّ؟ «الكَعْكَةَ» ← مَفْعولٌ بِه مَنْصوبٌ بِالفَتْحَةِ (ـَ)!'
        },
        {
            id: 'h6', kind: 'comedy', emoji: '🥕🐰',
            sillySentence: 'أَكَلَتِ الجَزَرَةُ الأَرْنَبَ! 😄',
            prompt: 'يا إِلٰهي! هَلِ الجَزَرَةُ تَأْكُلُ الأَرْنَبَ؟ صَحِّحي المَشْهَدَ وَضَعي الضَّمَّةَ عَلى الفاعِلِ!',
            options: [
                { text: 'أَكَلَ الأَرْنَبُ الجَزَرَةَ.', ok: true },
                { text: 'أَكَلَ الأَرْنَبَ الجَزَرَةُ.', ok: false }
            ],
            explain: 'مُمْتازَة! «الأَرْنَبُ» هُوَ الفاعِلُ (ـُ) وَ«الجَزَرَةَ» هِيَ المَفْعولُ بِه (ـَ)!'
        },
        {
            id: 'h7', kind: 'ending', emoji: '🐦🌿',
            sentencePre: 'بَنى ', targetStem: 'العُصْفور', sentencePost: ' العُشَّ.',
            role: 'subj', correctEnding: 'damma', correctWord: 'العُصْفورُ',
            fullCorrect: 'بَنى العُصْفورُ العُشَّ.',
            explain: 'مَنْ بَنى؟ «العُصْفورُ» ← فاعِلٌ يَرْتَدي تاجَ الضَّمَّةِ (ـُ)!'
        },
        {
            id: 'h8', kind: 'ending', emoji: '🌹👧🏽',
            sentencePre: 'سَقَتْ ميرنا ', targetStem: 'الوَرْدَة', sentencePost: '.',
            role: 'obj', correctEnding: 'fatha', correctWord: 'الوَرْدَةَ',
            fullCorrect: 'سَقَتْ ميرنا الوَرْدَةَ.',
            explain: 'ماذا سَقَتْ ميرنا؟ «الوَرْدَةَ» ← مَفْعولٌ بِه مَنْصوبٌ بِالفَتْحَةِ (ـَ)!'
        },
        {
            id: 'h9', kind: 'comedy', emoji: '⚽👦🏽',
            sillySentence: 'رَكَلَتِ الكُرَةُ اللّاعِبَ! 😄',
            prompt: 'هَلِ الكُرَةُ تَرْكُلُ اللّاعِبَ؟ أَصْلِحي الجُمْلَةَ بِالفاعِلِ المَرْفوعِ وَالمَفْعولِ بِه المَنْصوب!',
            options: [
                { text: 'رَكَلَ اللّاعِبُ الكُرَةَ.', ok: true },
                { text: 'رَكَلَ اللّاعِبَ الكُرَةُ.', ok: false }
            ],
            explain: 'رائِعَة! «اللّاعِبُ» هُوَ الفاعِلُ (ـُ) وَ«الكُرَةَ» هِيَ المَفْعولُ بِه (ـَ)!'
        },
        {
            id: 'h10', kind: 'ending', emoji: '✍️👧🏻',
            sentencePre: 'كَتَبَتِ التِّلْميذَةُ ', targetStem: 'الواجِب', sentencePost: '.',
            role: 'obj', correctEnding: 'fatha', correctWord: 'الواجِبَ',
            fullCorrect: 'كَتَبَتِ التِّلْميذَةُ الواجِبَ.',
            explain: 'ماذا كَتَبَتِ التِّلْميذَةُ؟ «الواجِبَ» ← مَفْعولٌ بِه مَنْصوبٌ بِالفَتْحَةِ (ـَ)!'
        }
    ];

    /* ── STATION 5: GRAND PREMIERE PRO EXAM (10 COMPREHENSIVE QUESTIONS) ─── */
    const FINALE_EXAM = [
        {
            id: 'f1',
            prompt: 'فِي جُمْلَةِ «زَرَعَ الفَلّاحُ القَمْحَ»، ما هُوَ الفاعِلُ؟',
            options: ['زَرَعَ', 'الفَلّاحُ', 'القَمْحَ'],
            correctIdx: 1,
            explain: 'مَنْ زَرَعَ؟ «الفَلّاحُ» هُوَ الفاعِلُ المَرْفوعُ بِالضَّمَّةِ.'
        },
        {
            id: 'f2',
            prompt: 'فِي جُمْلَةِ «تَصْنَعُ النَّحْلَةُ العَسَلَ»، ما هُوَ المَفْعولُ بِه؟',
            options: ['تَصْنَعُ', 'النَّحْلَةُ', 'العَسَلَ'],
            correctIdx: 2,
            explain: 'ماذا تَصْنَعُ النَّحْلَةُ؟ «العَسَلَ» مَفْعولٌ بِه مَنْصوبٌ بِالفَتْحَةِ.'
        },
        {
            id: 'f3',
            prompt: 'فِي جُمْلَةِ «لَوَّنَتْ ميرنا الفَراشَةَ»، ما هُوَ الفِعْلُ؟',
            options: ['لَوَّنَتْ', 'ميرنا', 'الفَراشَةَ'],
            correctIdx: 0,
            explain: '«لَوَّنَتْ» هُوَ الحَدَثُ وَالحَرَكَةُ، فَهُوَ الفِعْلُ.'
        },
        {
            id: 'f4',
            prompt: 'اِخْتاري الجُمْلَةَ الفِعْلِيَّةَ الصَّحيحَةَ تَماماً (فِعْل + فاعِل + مَفْعول بِه):',
            options: [
                'قَرَأَ البِنْتُ الكِتابَ.',
                'قَرَأَتِ البِنْتُ الكِتابَ.',
                'قَرَأَتِ البِنْتَ الكِتابُ.'
            ],
            correctIdx: 1,
            explain: '«قَرَأَتِ» مُؤَنَّثٌ يُناسِبُ «البِنْتُ» (فاعِل بِالضَّمَّةِ)، وَ«الكِتابَ» مَفْعولٌ بِه بِالفَتْحَةِ!'
        },
        {
            id: 'f5',
            prompt: 'ما الحَرَكَةُ الصَّحيحَةُ عَلى آخِرِ كَلِمَةِ «الطِّفْل» فِي جُمْلَةِ «حَمَلَ الطِّفْلُ الحَقيبَةَ»؟',
            options: ['الضَّمَّةُ (الطِّفْلُ) لأَنَّهُ فاعِلٌ', 'الفَتْحَةُ (الطِّفْلَ) لأَنَّهُ مَفْعولٌ بِه', 'السُّكونُ (الطِّفْلْ)'],
            correctIdx: 0,
            explain: 'الطِّفْلُ هُوَ الَّذي حَمَلَ الحَقيبَةَ (فاعِلٌ) ← الضَّمَّةُ (ـُ).'
        },
        {
            id: 'f6',
            prompt: 'ما الحَرَكَةُ الصَّحيحَةُ عَلى آخِرِ كَلِمَةِ «الكُرَة» فِي جُمْلَةِ «ضَرَبَ اللّاعِبُ الكُرَةَ»؟',
            options: ['الضَّمَّةُ (الكُرَةُ)', 'الفَتْحَةُ (الكُرَةَ) لأَنَّها مَفْعولٌ بِه', 'السُّكونُ (الكُرَةْ)'],
            correctIdx: 1,
            explain: 'الكُرَةَ وَقَعَ عَلَيْها فِعْلُ الضَّرْبِ (مَفْعولٌ بِه) ← الفَتْحَةُ (ـَ).'
        },
        {
            id: 'f7',
            prompt: 'فِي جُمْلَةِ «شَكَرَتِ الطّالِبَةُ المُعَلِّمَةَ اليَوْمَ»، ما هُوَ المَفْعولُ بِه؟',
            options: ['الطّالِبَةُ', 'المُعَلِّمَةَ', 'اليَوْمَ'],
            correctIdx: 1,
            explain: 'عَلى مَنْ وَقَعَ الشُّكْرُ؟ «المُعَلِّمَةَ» هِيَ المَفْعولُ بِه، أَمّا «اليَوْمَ» فَظَرْفُ زَمانٍ.'
        },
        {
            id: 'f8',
            prompt: 'أَيُّ جُمْلَةٍ مَعْناها صَحيحٌ وَمَضْبوطٌ بِالحَرَكاتِ؟',
            options: [
                'اِصْطادَ السَّمَكَةُ البَطْريقَ.',
                'اِصْطادَ البَطْريقَ السَّمَكَةُ.',
                'اِصْطادَ البَطْريقُ السَّمَكَةَ.'
            ],
            correctIdx: 2,
            explain: 'البَطْريقُ هُوَ الصَّيّادُ (فاعِل بِالضَّمَّةِ ـُ)، وَالسَّمَكَةَ هِيَ الفَريسَةُ (مَفْعول بِه بِالفَتْحَةِ ـَ)!'
        },
        {
            id: 'f9',
            prompt: 'أَكْمِلي بِفاعِلٍ مُناسِبٍ: «خَبَزَتِ _____ الكَعْكَةَ اللَّذيذَةَ».',
            options: ['الأَبُ', 'الأُمُّ', 'الكَعْكَةُ'],
            correctIdx: 1,
            explain: 'الفِعْلُ «خَبَزَتِ» مُؤَنَّثٌ، فَيُناسِبُهُ الفاعِلُ المُؤَنَّثُ «الأُمُّ»!'
        },
        {
            id: 'f10',
            prompt: 'رَتِّبي الكَلِماتِ (العُصْفورُ / التُّفّاحَةَ / نَقَرَ) لِتُصْبِحَ جُمْلَةً فِعْلِيَّةً صَحيحَةً:',
            options: [
                'نَقَرَ العُصْفورُ التُّفّاحَةَ.',
                'نَقَرَ التُّفّاحَةَ العُصْفورُ.',
                'العُصْفورُ التُّفّاحَةَ نَقَرَ.'
            ],
            correctIdx: 0,
            explain: 'الجُمْلَةُ الفِعْلِيَّةُ تَبْدَأُ بِالفِعْلِ (نَقَرَ) ← الفاعِلِ (العُصْفورُ) ← المَفْعولِ بِه (التُّفّاحَةَ)!'
        }
    ];

    /* ── PURE VALIDATION & COMPOSITION FUNCTIONS (EXPORTED FOR UNIT TESTS) ── */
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
        if (!mission || !slots || !slots.verb || !slots.subj || !slots.obj) {
            return { ok: false, code: 'incomplete', message: 'اِمْلَئي الخاناتِ الثَّلاثَ (الفِعْل، الفاعِل، المَفْعول بِه) أَوَّلاً!' };
        }
        const { verb, subj, obj } = slots;
        const c = mission.correct;

        if (verb === c.verb && subj === c.subj && obj === c.obj) {
            return {
                ok: true,
                code: 'exact',
                sentence: `${verb} ${subj} ${obj}.`,
                message: `🎬 بَرافو يا مُخْرِجَة! جُمْلَةٌ فِعْلِيَّةٌ كامِلَةٌ وَمُتْقَنَةٌ: «${verb} ${subj} ${obj}»!`
            };
        }

        // Check swapped Subject <-> Object
        if (subj === c.obj && obj === c.subj) {
            return {
                ok: false,
                code: 'swapped_subj_obj',
                message: `😄 مَشْهَدٌ مُضْحِك! بَدَّلْتِ بَيْنَ الفاعِلِ وَالمَفْعولِ بِه — «${c.subj}» هُوَ مَنْ قامَ بِالفِعْل، وَ«${c.obj}» هُوَ المَفْعولُ بِه!`
            };
        }

        // Check gender agreement mismatch between verb & subject
        const verbEntry = mission.bank.find(x => x.text === verb);
        const subjEntry = mission.bank.find(x => x.text === subj);
        if (verbEntry && verbEntry.role === 'verb' && subj === c.subj && obj === c.obj && subjEntry && verbEntry.gender !== subjEntry.gender) {
            return {
                ok: false,
                code: 'gender_mismatch',
                message: subjEntry.gender === 'f'
                    ? `💡 قَريبَةٌ جِدّاً! الفاعِلُ «${subj}» مُؤَنَّثٌ، فَيَحْتاجُ فِعْلاً بِتاءِ التَّأْنيثِ: «${c.verb}»!`
                    : `💡 قَريبَةٌ جِدّاً! الفاعِلُ «${subj}» مُذَكَّرٌ، فَيَحْتاجُ الفِعْلَ المُذَكَّرَ: «${c.verb}»!`
            };
        }

        return {
            ok: false,
            code: 'order_mismatch',
            message: `💡 تَذَكَّري التَّرْتيبَ الذَّهَبِيَّ: ١. الفِعْلُ (ماذا حَدَثَ؟) ← ٢. الفاعِلُ (مَنْ فَعَلَ؟) ← ٣. المَفْعولُ بِه (ماذا فَعَلَ؟)!`
        };
    }

    function composeFreeSentence(verbId, subjId, objId) {
        const v = FREE_VOCAB.verbs.find(x => x.id === verbId) || FREE_VOCAB.verbs[0];
        const s = FREE_VOCAB.subjects.find(x => x.id === subjId) || FREE_VOCAB.subjects[0];
        const o = FREE_VOCAB.objects.find(x => x.id === objId) || FREE_VOCAB.objects[0];
        const verbWord = s.gender === 'f' ? (s.startsWithAl ? v.fAl : v.fName) : v.m;
        return {
            verb: verbWord,
            subj: s.text,
            obj: o.text,
            sentence: `${verbWord} ${s.text} ${o.text}.`,
            icons: `${s.icon} ${v.icon} ${o.icon}`,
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

    function gradeFinale(answersMap) {
        let score = 0;
        const details = FINALE_EXAM.map(q => {
            const picked = answersMap ? answersMap[q.id] : undefined;
            const ok = picked === q.correctIdx;
            if (ok) score++;
            return { id: q.id, ok, picked, correctIdx: q.correctIdx };
        });
        return { score, total: FINALE_EXAM.length, passed: score >= 8, details };
    }

    function cleanProgress(raw) {
        const base = {
            discovered: {},
            spotlightDone: 0,
            builderDone: {},
            harakatDone: 0,
            bestFinale: 0,
            authoredStories: [],
            starsEarned: 0
        };
        if (!raw || typeof raw !== 'object') return base;
        if (raw.discovered && typeof raw.discovered === 'object') {
            for (const s of DISCOVERY_SCENES) {
                if (raw.discovered[s.id]) base.discovered[s.id] = true;
            }
        }
        base.spotlightDone = Math.max(0, Math.min(SPOTLIGHT_CASES.length, Math.floor(Number(raw.spotlightDone) || 0)));
        if (raw.builderDone && typeof raw.builderDone === 'object') {
            for (const m of BUILDER_MISSIONS) {
                if (raw.builderDone[m.id]) base.builderDone[m.id] = true;
            }
        }
        base.harakatDone = Math.max(0, Math.min(HARAKAT_CASES.length, Math.floor(Number(raw.harakatDone) || 0)));
        base.bestFinale = Math.max(0, Math.min(FINALE_EXAM.length, Math.floor(Number(raw.bestFinale) || 0)));
        if (Array.isArray(raw.authoredStories)) {
            base.authoredStories = raw.authoredStories
                .filter(x => x && typeof x.sentence === 'string' && x.sentence.trim().length > 0)
                .slice(0, 12)
                .map(x => ({ sentence: String(x.sentence).slice(0, 120), icons: String(x.icons || '🎬').slice(0, 20) }));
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
        mode: 'hub', // 'hub' | 'stage' | 'spotlight' | 'builder' | 'harakat' | 'finale'

        // Station 1: Discovery Theater
        sceneIdx: 0,
        focusRole: 'verb', // 'verb' | 'subj' | 'obj'

        // Station 2: Spotlight Distinction
        spIdx: 0,
        spStamp: 'verb',
        spTagged: {}, // wordIdx -> role (for tag-all)
        spSolved: false,
        spWrongIdx: null,
        spShowHint: false,
        spFeedback: null,

        // Station 3: Builder + Free Story-Maker
        builderTab: 'missions', // 'missions' | 'free'
        bIdx: 0,
        bSlots: { verb: null, subj: null, obj: null },
        bActiveSlot: 'verb',
        bSolved: false,
        bFeedback: null,
        freeVerb: 'draw',
        freeSubj: 'mirna',
        freeObj: 'painting',
        freeBanner: null,

        // Station 4: Harakat & Comedy Fixer
        hIdx: 0,
        hSolved: false,
        hPicked: null,
        hFeedback: null,

        // Station 5: Grand Finale Pro Exam
        fIdx: 0,
        fAnswers: {},
        fLocked: false,
        fFeedback: null,
        fFinished: false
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

    /* ── RESET HELPERS FOR EACH STATION ──────────────────────────────────── */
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

    function resetHarakatCase(idx) {
        state.hIdx = Math.max(0, Math.min(HARAKAT_CASES.length - 1, idx));
        state.hSolved = false;
        state.hPicked = null;
        state.hFeedback = null;
    }

    function resetFinale() {
        state.fIdx = 0;
        state.fAnswers = {};
        state.fLocked = false;
        state.fFeedback = null;
        state.fFinished = false;
    }

    /* ── HTML RENDERERS ──────────────────────────────────────────────────── */
    function renderHud() {
        const isHub = state.mode === 'hub';
        const discCount = Object.keys(progress.discovered).length;
        const buildCount = Object.keys(progress.builderDone).length;
        return `
            <header class="st-hud">
                <div class="st-hud-group">
                    ${isHub
                        ? `<button type="button" class="st-hud-btn" data-st-action="exit-app">🏠 المَكْتَبَةُ الرَّئِيسِيَّة</button>`
                        : `<button type="button" class="st-hud-btn" data-st-action="go-mode" data-st-val="hub">↩️ عَوْدَةٌ لِلْمَسْرَح</button>`
                    }
                    <button type="button" class="st-hud-btn ${voiceOn ? 'is-voice-on' : ''}" data-st-action="toggle-voice">
                        ${voiceOn ? '🔊 الصَّوْتُ يَعْمَل' : '🔇 الصَّوْتُ صامِت'}
                    </button>
                </div>
                <div class="st-hud-group">
                    <span class="st-pill">🎬 مَشاهِد: ${toArabicDigits(discCount)} / ٦</span>
                    <span class="st-pill">🧩 جُمَل مَبْنِيَّة: ${toArabicDigits(buildCount)} / ١٠</span>
                    <span class="st-pill">🏆 التَّخَرُّج: ${toArabicDigits(progress.bestFinale)} / ١٠</span>
                </div>
            </header>`;
    }

    function renderHub() {
        const discCount = Object.keys(progress.discovered).length;
        const buildCount = Object.keys(progress.builderDone).length;
        return `
            <section class="st-hero">
                <div class="st-hero-top">
                    <div>
                        <h1 class="st-hero-title">🎭 مَسْرَحُ المُخْرِجَةِ ميرنا — الفِعْلُ وَالفاعِلُ وَالمَفْعولُ بِه</h1>
                        <p class="st-hero-sub">
                            أَهْلاً بِالمُخْرِجَةِ الصَّغيرَةِ ميرنا! كُلُّ <strong>جُمْلَةٍ فِعْلِيَّةٍ</strong> هِيَ مَشْهَدٌ مَسْرَحِيٌّ جَميلٌ يَتَكَوَّنُ مِنْ ٣ أَبْطالٍ — اِكْتَشِفيهُمْ، مَيِّزيهِمْ بِالأَضْواءِ، وَأَلِّفي قِصَصَكِ بِنَفْسِكِ!
                        </p>
                    </div>
                    <button type="button" class="st-ear-btn" data-st-action="speak" data-st-text="أهلاً بكِ يا ميرنا في مسرح المخرجة الصغيرة! كل جملة فعلية تتكون من فعلٍ يحدث، وفاعلٍ بطلٍ يقوم به، ومفعولٍ به يقع عليه الفعل!" aria-label="استمعي للترحيب">🔊</button>
                </div>

                <div class="st-legend-grid">
                    <div class="st-legend-pill verb">
                        <strong>🎬 ١. الفِعْلُ (ماذا حَدَثَ؟)</strong>
                        <span>الحَرَكَةُ وَالعَمَلُ عَلى المَسْرَح — مِثْل: رَسَمَتْ، قَطَفَ، تَسْقي</span>
                    </div>
                    <div class="st-legend-pill subj">
                        <strong>👑 ٢. الفاعِلُ (مَنْ فَعَلَ؟)</strong>
                        <span>البَطَلُ الَّذي قامَ بِالفِعْل، وَتاجُهُ الضَّمَّةُ (ـُ) — مِثْل: الفَلّاحُ، ميرنا</span>
                    </div>
                    <div class="st-legend-pill obj">
                        <strong>🎁 ٣. المَفْعولُ بِه (ماذا فَعَلَ؟)</strong>
                        <span>الَّذي وَقَعَ عَلَيْهِ الفِعْل، وَعَلامَتُهُ الفَتْحَةُ (ـَ) — مِثْل: التُّفّاحَةَ، اللَّوْحَةَ</span>
                    </div>
                </div>
            </section>

            <section class="st-stations-grid">
                <button type="button" class="st-station-card" style="--sc-accent:#0f766e;--sc-soft:#e6f6f3;" data-st-action="go-mode" data-st-val="stage">
                    <div class="st-station-head">
                        <div class="st-station-ico">🎬</div>
                        <span class="st-station-badge">${toArabicDigits(discCount)} / ٦ مَشاهِد</span>
                    </div>
                    <h3>١. مَسْرَحُ الاِكْتِشافِ الحَيّ</h3>
                    <p>شاهِدي ٦ مَشاهِدَ مُصَوَّرَةً وَاضْغَطي عَلى كُلِّ كَلِمَةٍ لِتَسْمَعي أَسْئِلَةَ المُخْرِجَةِ السِّحْرِيَّةَ وَتَرَيْ الضَّمَّةَ وَالفَتْحَةَ!</p>
                </button>

                <button type="button" class="st-station-card" style="--sc-accent:#b86f09;--sc-soft:#fef6df;" data-st-action="go-mode" data-st-val="spotlight">
                    <div class="st-station-head">
                        <div class="st-station-ico">🔦</div>
                        <span class="st-station-badge">${toArabicDigits(progress.spotlightDone)} / ١٢ تَحَدِّياً</span>
                    </div>
                    <h3>٢. أَضْواءُ المَسْرَح (تَمْييزُ الأَرْكان)</h3>
                    <p>سَلِّطي الضَّوْءَ عَلى الفِعْلِ أَوِ الفاعِلِ أَوِ المَفْعولِ بِه، ثُمَّ خَتِّمي الجُمْلَةَ الكامِلَةَ بِالأَخْتامِ الثَّلاثَةِ المُلَوَّنَةِ!</p>
                </button>

                <button type="button" class="st-station-card" style="--sc-accent:#9f2d38;--sc-soft:#fdecf1;" data-st-action="go-mode" data-st-val="builder">
                    <div class="st-station-head">
                        <div class="st-station-ico">🧩</div>
                        <span class="st-station-badge">${toArabicDigits(buildCount)} / ١٠ + تَأْليف حُرّ</span>
                    </div>
                    <h3>٣. مُخْرِجَةُ الجُمَلِ وَكِتابُ قِصَصِ ميرنا</h3>
                    <p>أَنْشِئي ١٠ جُمَلٍ فِعْلِيَّةٍ مِنَ الصُّوَرِ، ثُمَّ اِبْتَكِري جُمَلَكِ الخاصَّةَ وَاحْفَظيها فِي كِتابِ قِصَصِكِ بِتَوافُقِ التَّذْكيرِ وَالتَّأْنيث!</p>
                </button>

                <button type="button" class="st-station-card" style="--sc-accent:#c83e63;--sc-soft:#fdecf1;" data-st-action="go-mode" data-st-val="harakat">
                    <div class="st-station-head">
                        <div class="st-station-ico">👑</div>
                        <span class="st-station-badge">${toArabicDigits(progress.harakatDone)} / ١٠ تَحَدِّيات</span>
                    </div>
                    <h3>٤. تيجانُ الحَرَكاتِ وَمُصَحِّحُ المَشاهِدِ المُضْحِكَة</h3>
                    <p>ضَعي تاجَ الضَّمَّةِ (ـُ) عَلى الفاعِلِ وَالفَتْحَةَ (ـَ) عَلى المَفْعولِ بِه، وَاضْحَكي وَصَحِّحي الجُمَلَ المَقْلوبَةَ!</p>
                </button>

                <button type="button" class="st-station-card" style="--sc-accent:#1a2b44;--sc-soft:#e8eef6;" data-st-action="go-mode" data-st-val="finale">
                    <div class="st-station-head">
                        <div class="st-station-ico">🏆</div>
                        <span class="st-station-badge">وِسامُ الاِحْتِراف</span>
                    </div>
                    <h3>٥. عَرْضُ التَّخَرُّجِ الكَبيرِ وَالشَّهادَةُ الذَّهَبِيَّة</h3>
                    <p>١٠ تَحَدِّياتٍ شامِلَةٍ تَجْمَعُ كُلَّ المَهاراتِ لِتَنالَ ميرنا شَهادَةَ «المُخْرِجَةِ المُحْتَرِفَةِ لِلْجُمْلَةِ الفِعْلِيَّةِ» القابِلَةَ لِلطِّباعَة!</p>
                </button>
            </section>`;
    }

    /* ── STATION 1: LIVE DISCOVERY MINI-THEATER ──────────────────────────── */
    function renderStage() {
        const sc = DISCOVERY_SCENES[state.sceneIdx] || DISCOVERY_SCENES[0];
        const f = state.focusRole;
        const meta = ROLE_META[f];
        const noteText = f === 'verb' ? sc.verbNote : f === 'subj' ? sc.subjNote : sc.objNote;
        const fullSentence = `${sc.verb} ${sc.subj} ${sc.obj}.`;

        const dots = DISCOVERY_SCENES.map((item, i) =>
            `<span class="st-dot ${progress.discovered[item.id] ? 'done' : ''} ${i === state.sceneIdx ? 'now' : ''}"></span>`
        ).join('');

        return `
            <section class="st-stage">
                <div class="st-stage-head">
                    <div>
                        <h2 class="st-stage-title">🎬 مَسْرَحُ الاِكْتِشافِ الحَيّ — ${escapeHtml(sc.title)}</h2>
                        <div class="st-dots" style="margin-top:6px;">${dots} <span style="font-size:0.86rem;font-weight:800;color:#475569;">(${toArabicDigits(state.sceneIdx + 1)} / ٦)</span></div>
                    </div>
                    <button type="button" class="st-ear-btn" data-st-action="speak" data-st-text="${escapeHtml(fullSentence + ' ' + noteText)}" aria-label="استمعي للمشهد">🔊</button>
                </div>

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
                        <span class="st-scene-arrow">⬅️</span>
                        <div class="st-actor-bubble obj ${f === 'obj' ? 'is-focus' : ''}">
                            <span class="st-actor-emoji">${sc.propEmoji}</span>
                            <span class="st-actor-tag">🎁 المَفْعولُ بِه</span>
                        </div>
                    </div>

                    <p style="margin:0 0 8px;font-weight:800;color:#475569;font-size:0.92rem;">اِضْغَطي عَلى أَيِّ كَلِمَةٍ فِي الجُمْلَةِ لِتُضيئي دَوْرَها عَلى المَسْرَح:</p>

                    <div class="st-marquee-sentence">
                        <button type="button" class="st-word-tile role-verb ${f === 'verb' ? 'is-selected' : ''}" data-st-action="stage-focus" data-st-val="verb">
                            <span>${escapeHtml(sc.verb)}</span>
                            <span class="st-word-role-chip">🎬 فِعْل</span>
                        </button>
                        <button type="button" class="st-word-tile role-subj ${f === 'subj' ? 'is-selected' : ''}" data-st-action="stage-focus" data-st-val="subj">
                            <span>${escapeHtml(sc.subj)}</span>
                            <span class="st-word-role-chip">👑 فاعِل</span>
                        </button>
                        <button type="button" class="st-word-tile role-obj ${f === 'obj' ? 'is-selected' : ''}" data-st-action="stage-focus" data-st-val="obj">
                            <span>${escapeHtml(sc.obj)}</span>
                            <span class="st-word-role-chip">🎁 مَفْعولٌ بِه</span>
                        </button>
                    </div>

                    <div class="st-director-card ${f}">
                        <div style="font-size:1.05rem;font-weight:900;margin-bottom:4px;">${meta.icon} سُؤالُ المُخْرِجَةِ السِّحْرِيّ: «${meta.question}»</div>
                        <div>${escapeHtml(noteText)}</div>
                    </div>
                </div>

                <div class="st-btn-row">
                    <button type="button" class="st-btn st-btn-soft" data-st-action="stage-prev" ${state.sceneIdx <= 0 ? 'disabled' : ''}>⏮️ المَشْهَدُ السّابِق</button>
                    <button type="button" class="st-btn st-btn-verb" data-st-action="speak" data-st-text="${escapeHtml(fullSentence)}">🔊 اِسْمَعي الجُمْلَةَ كامِلَةً</button>
                    ${state.sceneIdx < DISCOVERY_SCENES.length - 1
                        ? `<button type="button" class="st-btn st-btn-curtain" data-st-action="stage-next">⏭️ المَشْهَدُ التّالي</button>`
                        : `<button type="button" class="st-btn st-btn-curtain" data-st-action="go-mode" data-st-val="spotlight">🔦 اِنْتَقِلي لِأَضْواءِ المَسْرَح!</button>`
                    }
                </div>
            </section>`;
    }

    /* ── STATION 2: STAGE SPOTLIGHTS DISTINCTION ─────────────────────────── */
    function renderSpotlight() {
        const cur = SPOTLIGHT_CASES[state.spIdx] || SPOTLIGHT_CASES[0];
        const isPick = cur.kind === 'pick';
        const fullText = cur.words.map(w => w.text).join(' ');
        const dots = SPOTLIGHT_CASES.map((_, i) =>
            `<span class="st-dot ${i < state.spIdx ? 'done' : i === state.spIdx ? 'now' : ''}"></span>`
        ).join('');

        let instructionHtml = '';
        if (isPick) {
            const tm = ROLE_META[cur.targetRole];
            instructionHtml = `<p style="font-size:1.12rem;font-weight:900;margin:0 0 12px;">
                🔦 اِضْغَطي عَلى <strong style="color:${cur.targetRole === 'verb' ? '#0f766e' : cur.targetRole === 'subj' ? '#b86f09' : '#c83e63'};">${tm.icon} ${tm.label}</strong> فِي الجُمْلَةِ التّالِيَةِ (${tm.question}):
            </p>`;
        } else {
            instructionHtml = `
                <p style="font-size:1.05rem;font-weight:900;margin:0 0 8px;">
                    🎨 اِخْتاري خَتْماً مُلَوَّناً ثُمَّ اضْغَطي عَلى الكَلِمَةِ المُناسِبَةِ لَهُ حَتّى تَكْتَمِلَ الأَرْكانُ الثَّلاثَةُ!
                </p>
                <div class="st-stamp-bar">
                    ${['verb', 'subj', 'obj'].map(rk => {
                        const rm = ROLE_META[rk];
                        const already = Object.values(state.spTagged).includes(rk);
                        return `<button type="button" class="st-stamp-btn ${rk} ${state.spStamp === rk ? 'active' : ''}" data-st-action="sp-stamp" data-st-val="${rk}">
                            ${rm.icon} خَتْمُ ${rm.label} ${already ? '✅' : ''}
                        </button>`;
                    }).join('')}
                </div>`;
        }

        const wordsHtml = cur.words.map((w, idx) => {
            const taggedRole = isPick
                ? (state.spSolved && w.role === cur.targetRole ? w.role : null)
                : (state.spTagged[idx] || null);
            const roleCls = taggedRole ? `role-${taggedRole}` : '';
            const wrongCls = state.spWrongIdx === idx ? 'is-wrong' : '';
            return `<button type="button" class="st-word-tile ${roleCls} ${wrongCls}"
                data-st-action="sp-word" data-st-idx="${idx}" ${state.spSolved ? 'disabled' : ''}>
                <span>${escapeHtml(w.text)}</span>
                ${taggedRole ? `<span class="st-word-role-chip">${ROLE_META[taggedRole].icon} ${ROLE_META[taggedRole].short}</span>` : ''}
            </button>`;
        }).join('');

        return `
            <section class="st-stage">
                <div class="st-stage-head">
                    <div>
                        <h2 class="st-stage-title">🔦 أَضْواءُ المَسْرَح — ${isPick ? 'المُسْتَوى الأَوَّل: سَلِّطي الضَّوْء' : 'المُسْتَوى الثّاني: خَتِّمي الجُمْلَةَ الكامِلَة'}</h2>
                        <div class="st-dots" style="margin-top:6px;">${dots} <span style="font-size:0.86rem;font-weight:800;color:#475569;">(${toArabicDigits(state.spIdx + 1)} / ١٢)</span></div>
                    </div>
                    <button type="button" class="st-ear-btn" data-st-action="speak" data-st-text="${escapeHtml(fullText)}" aria-label="استمعي للجملة">🔊</button>
                </div>

                <div class="st-theater-box">
                    <div style="font-size:2.3rem;margin-bottom:6px;">${cur.emoji}</div>
                    ${instructionHtml}
                    <div class="st-marquee-sentence">${wordsHtml}</div>

                    ${!state.spShowHint && !state.spSolved
                        ? `<div class="st-btn-row"><button type="button" class="st-btn st-btn-soft" data-st-action="sp-hint">💡 اِسْأَلي المُخْرِجَةَ لِلمُساعَدَة</button></div>`
                        : ''
                    }
                    ${state.spShowHint
                        ? `<div class="st-banner info"><span>💡 ${escapeHtml(cur.hint)}</span></div>`
                        : ''
                    }
                </div>

                ${state.spFeedback
                    ? `<div class="st-banner ${state.spFeedback.ok ? 'ok' : 'warn'}">
                        <span>${escapeHtml(state.spFeedback.text)}</span>
                        ${state.spSolved
                            ? (state.spIdx < SPOTLIGHT_CASES.length - 1
                                ? `<button type="button" class="st-btn st-btn-verb" data-st-action="sp-next">التّالي ⬅️</button>`
                                : `<button type="button" class="st-btn st-btn-curtain" data-st-action="go-mode" data-st-val="builder">🧩 اِنْتَقِلي لِبِناءِ الجُمَل!</button>`)
                            : ''
                        }
                       </div>`
                    : ''
                }
            </section>`;
    }

    /* ── STATION 3: SCENE DIRECTOR BUILDER + FREE STORY-MAKER ────────────── */
    function renderBuilder() {
        const isFree = state.builderTab === 'free';
        const tabs = `
            <div class="st-tabs">
                <button type="button" class="st-tab ${!isFree ? 'active' : ''}" data-st-action="builder-tab" data-st-val="missions">🎬 ١. تَحَدّي تَصْويرِ المَشاهِد (${toArabicDigits(Object.keys(progress.builderDone).length)} / ١٠)</button>
                <button type="button" class="st-tab ${isFree ? 'active' : ''}" data-st-action="builder-tab" data-st-val="free">✨ ٢. مَسْرَحُ التَّأْليفِ الحُرِّ وَكِتابي (${toArabicDigits(progress.authoredStories.length)})</button>
            </div>`;

        return `
            <section class="st-stage">
                <div class="st-stage-head">
                    <div>
                        <h2 class="st-stage-title">🧩 مُخْرِجَةُ الجُمَلِ الفِعْلِيَّةِ وَكِتابُ قِصَصِ ميرنا</h2>
                        <p class="st-stage-sub">اِبْني جُمَلاً فِعْلِيَّةً صَحيحَةً مِنَ الفِعْلِ وَالفاعِلِ وَالمَفْعولِ بِه، ثُمَّ أَلِّفي قِصَصَكِ الخاصَّةَ!</p>
                    </div>
                </div>
                ${tabs}
                ${isFree ? renderFreeCreator() : renderBuilderMission()}
            </section>`;
    }

    function renderBuilderMission() {
        const m = BUILDER_MISSIONS[state.bIdx] || BUILDER_MISSIONS[0];
        const dots = BUILDER_MISSIONS.map((item, i) =>
            `<span class="st-dot ${progress.builderDone[item.id] ? 'done' : ''} ${i === state.bIdx ? 'now' : ''}"></span>`
        ).join('');

        const usedWords = new Set(Object.values(state.bSlots).filter(Boolean));
        const slotOrder = ['verb', 'subj', 'obj'];
        const slotsHtml = slotOrder.map(rk => {
            const rm = ROLE_META[rk];
            const val = state.bSlots[rk];
            const isActive = state.bActiveSlot === rk;
            return `<button type="button" class="st-slot ${rk} ${val ? 'filled' : ''} ${isActive ? 'is-selected' : ''}"
                style="${isActive ? 'outline:3px solid #1a2b44;outline-offset:2px;' : ''}"
                data-st-action="b-slot" data-st-val="${rk}">
                <span class="st-slot-label">${rm.icon} ${rm.label} (${rm.question})</span>
                <span class="st-slot-word">${val ? escapeHtml(val) : '_____'}</span>
            </button>`;
        }).join('');

        const bankHtml = m.bank.map((item, idx) => {
            const isUsed = usedWords.has(item.text);
            return `<button type="button" class="st-bank-chip ${isUsed ? 'used' : ''}"
                data-st-action="b-pick" data-st-val="${escapeHtml(item.text)}" data-st-idx="${idx}"
                ${isUsed || state.bSolved ? 'disabled' : ''}>
                ${escapeHtml(item.text)}
            </button>`;
        }).join('');

        return `
            <div class="st-theater-box">
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
                    <div class="st-dots">${dots}</div>
                    <span style="font-weight:900;color:#9f2d38;">🎬 مَشْهَد ${toArabicDigits(state.bIdx + 1)} مِنْ ١٠</span>
                </div>
                <div style="font-size:2.7rem;margin:6px 0;">${m.sceneIcons}</div>
                <p style="font-size:1.05rem;font-weight:900;margin:0 0 8px;">${escapeHtml(m.prompt)}</p>

                <div class="st-slots-grid">${slotsHtml}</div>

                <p style="font-size:0.88rem;font-weight:800;color:#475569;margin:6px 0;">اِضْغَطي عَلى الكَلِماتِ لِمَلْءِ الخاناتِ (أَوِ اضْغَطي عَلى الخانَةِ لِتَفْريغِها):</p>
                <div class="st-bank-grid">${bankHtml}</div>

                <div class="st-btn-row">
                    <button type="button" class="st-btn st-btn-curtain" data-st-action="b-check" ${state.bSolved ? 'disabled' : ''}>🎬 اِعْرِضي المَشْهَدَ وَتَحَقَّقي!</button>
                    <button type="button" class="st-btn st-btn-soft" data-st-action="b-clear" ${state.bSolved ? 'disabled' : ''}>🔄 تَفْريغُ الخانات</button>
                </div>
            </div>

            ${state.bFeedback
                ? `<div class="st-banner ${state.bFeedback.ok ? 'ok' : 'warn'}">
                    <span>${escapeHtml(state.bFeedback.text)}</span>
                    ${state.bSolved
                        ? (state.bIdx < BUILDER_MISSIONS.length - 1
                            ? `<button type="button" class="st-btn st-btn-verb" data-st-action="b-next">المَشْهَدُ التّالي ⬅️</button>`
                            : `<button type="button" class="st-btn st-btn-curtain" data-st-action="builder-tab" data-st-val="free">✨ جَرِّبي التَّأْليفَ الحُرَّ!</button>`)
                        : ''
                    }
                   </div>`
                : ''
            }`;
    }

    function renderFreeCreator() {
        const composed = composeFreeSentence(state.freeVerb, state.freeSubj, state.freeObj);
        const verbBtns = FREE_VOCAB.verbs.map(v => {
            const label = composed.gender === 'f' ? v.fName : v.m;
            return `<button type="button" class="st-pick-btn ${state.freeVerb === v.id ? 'active' : ''}" data-st-action="free-pick" data-st-kind="verb" data-st-val="${v.id}">${v.icon} ${label}</button>`;
        }).join('');
        const subjBtns = FREE_VOCAB.subjects.map(s =>
            `<button type="button" class="st-pick-btn ${state.freeSubj === s.id ? 'active' : ''}" data-st-action="free-pick" data-st-kind="subj" data-st-val="${s.id}">${s.icon} ${s.text}</button>`
        ).join('');
        const objBtns = FREE_VOCAB.objects.map(o =>
            `<button type="button" class="st-pick-btn ${state.freeObj === o.id ? 'active' : ''}" data-st-action="free-pick" data-st-kind="obj" data-st-val="${o.id}">${o.icon} ${o.text}</button>`
        ).join('');

        const savedHtml = progress.authoredStories.length
            ? `<div style="margin-top:16px;">
                <h3 style="margin:0 0 8px;font-size:1.08rem;font-weight:900;color:#7c4807;">📖 كِتابُ قِصَصِ ميرنا (${toArabicDigits(progress.authoredStories.length)} جُمَلٍ مِن تَأْليفِكِ!):</h3>
                <div class="st-storybook-list">
                    ${progress.authoredStories.map(st => `
                        <div class="st-story-item">
                            <span>${escapeHtml(st.icons)} ${escapeHtml(st.sentence)}</span>
                            <button type="button" class="st-ear-btn" style="width:36px;height:36px;font-size:1rem;" data-st-action="speak" data-st-text="${escapeHtml(st.sentence)}" aria-label="استمعي للجملة">🔊</button>
                        </div>`).join('')}
                </div>
               </div>`
            : '';

        return `
            <div class="st-theater-box">
                <div style="font-size:2.6rem;margin-bottom:6px;">${composed.icons}</div>
                <div class="st-marquee-sentence">
                    <span class="st-word-tile role-verb" style="cursor:default;"><span>${escapeHtml(composed.verb)}</span><span class="st-word-role-chip">🎬 فِعْل</span></span>
                    <span class="st-word-tile role-subj" style="cursor:default;"><span>${escapeHtml(composed.subj)}</span><span class="st-word-role-chip">👑 فاعِل</span></span>
                    <span class="st-word-tile role-obj"  style="cursor:default;"><span>${escapeHtml(composed.obj)}</span><span class="st-word-role-chip">🎁 مَفْعولٌ بِه</span></span>
                </div>
                <p style="margin:6px 0 0;font-size:0.9rem;font-weight:800;color:#475569;">
                    💡 لاحِظي كَيْفَ يَتَغَيَّرُ الفِعْلُ تِلْقائِيّاً بَيْنَ المُذَكَّرِ وَالمُؤَنَّثِ حَسَبَ الفاعِلِ الَّذي تَخْتارينَهُ!
                </p>
                <div class="st-btn-row">
                    <button type="button" class="st-btn st-btn-verb" data-st-action="speak" data-st-text="${escapeHtml(composed.sentence)}">🔊 اِسْمَعي جُمْلَتَكِ</button>
                    <button type="button" class="st-btn st-btn-curtain" data-st-action="free-save">📖 اِحْفَظيها فِي كِتابِ قِصَصي!</button>
                </div>
                ${state.freeBanner ? `<div class="st-banner ok"><span>${escapeHtml(state.freeBanner)}</span></div>` : ''}
            </div>

            <div class="st-creator-cols">
                <div class="st-creator-col">
                    <h4 style="color:#0f766e;">🎬 ١. اِخْتاري الفِعْلَ:</h4>
                    <div class="st-pick-list">${verbBtns}</div>
                </div>
                <div class="st-creator-col">
                    <h4 style="color:#b86f09;">👑 ٢. اِخْتاري الفاعِلَ (البَطَل):</h4>
                    <div class="st-pick-list">${subjBtns}</div>
                </div>
                <div class="st-creator-col">
                    <h4 style="color:#c83e63;">🎁 ٣. اِخْتاري المَفْعولَ بِه:</h4>
                    <div class="st-pick-list">${objBtns}</div>
                </div>
            </div>

            ${savedHtml}`;
    }

    /* ── STATION 4: HARAKAT CROWNS & SILLY COMEDY FIXER ──────────────────── */
    function renderHarakat() {
        const cur = HARAKAT_CASES[state.hIdx] || HARAKAT_CASES[0];
        const dots = HARAKAT_CASES.map((_, i) =>
            `<span class="st-dot ${i < state.hIdx ? 'done' : i === state.hIdx ? 'now' : ''}"></span>`
        ).join('');

        let bodyHtml = '';
        if (cur.kind === 'ending') {
            const displayWord = state.hSolved ? cur.correctWord : `${cur.targetStem}ـ( ؟ )`;
            bodyHtml = `
                <div style="font-size:2.4rem;margin-bottom:6px;">${cur.emoji}</div>
                <p style="font-size:1.1rem;font-weight:900;margin:0 0 8px;">ما الحَرَكَةُ الصَّحيحَةُ عَلى آخِرِ الكَلِمَةِ المُظَلَّلَةِ؟</p>
                <div class="st-harakat-word">${escapeHtml(cur.sentencePre)}<span style="color:#ffffff;text-decoration:underline wavy #fbbf24;">${escapeHtml(displayWord)}</span>${escapeHtml(cur.sentencePost)}</div>
                <div class="st-choices-grid">
                    <button type="button" class="st-choice-btn ${state.hPicked === 'damma' ? (cur.correctEnding === 'damma' ? 'is-correct' : 'is-wrong') : ''}"
                        data-st-action="h-pick" data-st-val="damma" ${state.hSolved ? 'disabled' : ''}>
                        👑 الضَّمَّةُ (ـُ) — ${escapeHtml(cur.targetStem)}ُ<br><small style="color:#b86f09;">لأَنَّهُ فاعِلٌ مَرْفوع</small>
                    </button>
                    <button type="button" class="st-choice-btn ${state.hPicked === 'fatha' ? (cur.correctEnding === 'fatha' ? 'is-correct' : 'is-wrong') : ''}"
                        data-st-action="h-pick" data-st-val="fatha" ${state.hSolved ? 'disabled' : ''}>
                        🎀 الفَتْحَةُ (ـَ) — ${escapeHtml(cur.targetStem)}َ<br><small style="color:#c83e63;">لأَنَّهُ مَفْعولٌ بِه مَنْصوب</small>
                    </button>
                </div>`;
        } else {
            bodyHtml = `
                <div style="font-size:2.5rem;margin-bottom:6px;">${cur.emoji}</div>
                <div style="display:inline-block;padding:8px 18px;border-radius:16px;background:#fef2f2;border:2px dashed #ef4444;color:#991b1b;font-family:'Amiri','Cairo',serif;font-size:1.65rem;font-weight:700;margin-bottom:10px;">
                    ${escapeHtml(cur.sillySentence)}
                </div>
                <p style="font-size:1.05rem;font-weight:900;margin:0 0 8px;">${escapeHtml(cur.prompt)}</p>
                <div class="st-choices-grid">
                    ${cur.options.map((opt, idx) => `
                        <button type="button" class="st-choice-btn ${state.hPicked === String(idx) ? (opt.ok ? 'is-correct' : 'is-wrong') : ''}"
                            style="font-family:'Amiri','Cairo',serif;font-size:1.4rem;"
                            data-st-action="h-pick" data-st-val="${idx}" data-st-ok="${opt.ok ? '1' : '0'}" ${state.hSolved ? 'disabled' : ''}>
                            ${escapeHtml(opt.text)}
                        </button>`).join('')}
                </div>`;
        }

        return `
            <section class="st-stage">
                <div class="st-stage-head">
                    <div>
                        <h2 class="st-stage-title">👑 تيجانُ الحَرَكاتِ وَمُصَحِّحُ المَشاهِدِ المُضْحِكَة</h2>
                        <div class="st-dots" style="margin-top:6px;">${dots} <span style="font-size:0.86rem;font-weight:800;color:#475569;">(${toArabicDigits(state.hIdx + 1)} / ١٠)</span></div>
                    </div>
                    <button type="button" class="st-ear-btn" data-st-action="speak" data-st-text="${escapeHtml(cur.fullCorrect || cur.prompt)}" aria-label="استمعي للتحدي">🔊</button>
                </div>

                <div class="st-theater-box">${bodyHtml}</div>

                ${state.hFeedback
                    ? `<div class="st-banner ${state.hFeedback.ok ? 'ok' : 'warn'}">
                        <span>${escapeHtml(state.hFeedback.text)}</span>
                        ${state.hSolved
                            ? (state.hIdx < HARAKAT_CASES.length - 1
                                ? `<button type="button" class="st-btn st-btn-verb" data-st-action="h-next">التّالي ⬅️</button>`
                                : `<button type="button" class="st-btn st-btn-curtain" data-st-action="go-mode" data-st-val="finale">🏆 اِبْدَئي عَرْضَ التَّخَرُّجِ الكَبير!</button>`)
                            : ''
                        }
                       </div>`
                    : ''
                }
            </section>`;
    }

    /* ── STATION 5: GRAND PREMIERE PRO EXAM & PRINTABLE CERTIFICATE ──────── */
    function renderFinale() {
        if (state.fFinished) {
            const res = gradeFinale(state.fAnswers);
            const storiesLine = progress.authoredStories.length
                ? `<p style="font-size:0.95rem;font-weight:800;color:#0f766e;margin:8px 0;">📖 أَلَّفَتْ ميرنا ${toArabicDigits(progress.authoredStories.length)} جُمَلٍ فِعْلِيَّةٍ فِي كِتابِ قِصَصِها!</p>`
                : '';
            return `
                <section class="st-stage">
                    <div class="st-cert">
                        <div style="font-size:3.2rem;">🏆🎭👑</div>
                        <h2 style="font-family:'Amiri','Cairo',serif;font-size:2rem;margin:6px 0;color:#7c4807;">
                            شَهادَةُ المُخْرِجَةِ المُحْتَرِفَةِ لِلْجُمْلَةِ الفِعْلِيَّةِ
                        </h2>
                        <p style="font-size:1.1rem;font-weight:800;color:#1e293b;margin:8px 0;">
                            تُشْهِدُ أَكادِيمِيَّةُ اللُّغَةِ العَرَبِيَّةِ أَنَّ العَبْقَرِيَّةَ <strong style="color:#9f2d38;">ميرنا</strong>
                            أَتْقَنَتِ الفِعْلَ وَالفاعِلَ وَالمَفْعولَ بِه وَحَصَلَتْ عَلى
                            <strong style="color:#0f766e;">${toArabicDigits(res.score)} مِنْ ١٠</strong>!
                        </p>
                        ${storiesLine}
                        <p style="font-size:0.95rem;font-weight:700;color:#475569;">
                            ${res.passed ? '🌟 اِحْتِرافٌ رائِعٌ! أَنْتِ مُخْرِجَةُ لُغَةٍ عَرَبِيَّةٍ مِنَ الطِّرازِ الأَوَّل!' : '💪 نَتيجَةٌ جَميلَةٌ! جَرِّبي جَوْلَةً أُخْرى لِتَصِلي إِلى ١٠ / ١٠!'}
                        </p>
                    </div>
                    <div class="st-btn-row" style="margin-top:16px;">
                        <button type="button" class="st-btn st-btn-subj" data-st-action="print-cert">🖨️ طِباعَةُ الشَّهادَة</button>
                        <button type="button" class="st-btn st-btn-verb" data-st-action="f-restart">🔁 إِعادَةُ التَّحَدِّي</button>
                        <button type="button" class="st-btn st-btn-soft" data-st-action="go-mode" data-st-val="hub">↩️ عَوْدَةٌ لِلْمَسْرَح</button>
                    </div>
                </section>`;
        }

        const q = FINALE_EXAM[state.fIdx] || FINALE_EXAM[0];
        const picked = state.fAnswers[q.id];
        const dots = FINALE_EXAM.map((_, i) =>
            `<span class="st-dot ${i < state.fIdx ? 'done' : i === state.fIdx ? 'now' : ''}"></span>`
        ).join('');

        return `
            <section class="st-stage">
                <div class="st-stage-head">
                    <div>
                        <h2 class="st-stage-title">🏆 عَرْضُ التَّخَرُّجِ الكَبيرِ لِلْمُخْرِجَةِ ميرنا</h2>
                        <div class="st-dots" style="margin-top:6px;">${dots} <span style="font-size:0.86rem;font-weight:800;color:#475569;">(السُّؤالُ ${toArabicDigits(state.fIdx + 1)} / ١٠)</span></div>
                    </div>
                    <button type="button" class="st-ear-btn" data-st-action="speak" data-st-text="${escapeHtml(q.prompt)}" aria-label="استمعي للسؤال">🔊</button>
                </div>

                <div class="st-theater-box">
                    <p style="font-size:1.18rem;font-weight:900;margin:0 0 14px;line-height:1.6;">${escapeHtml(q.prompt)}</p>
                    <div class="st-choices-grid" style="grid-template-columns:1fr;">
                        ${q.options.map((opt, idx) => {
                            let cls = '';
                            if (state.fLocked) {
                                if (idx === q.correctIdx) cls = 'is-correct';
                                else if (idx === picked) cls = 'is-wrong';
                            }
                            return `<button type="button" class="st-choice-btn ${cls}"
                                data-st-action="f-pick" data-st-idx="${idx}" data-st-ok="${idx === q.correctIdx ? '1' : '0'}"
                                ${state.fLocked ? 'disabled' : ''}>
                                ${escapeHtml(opt)}
                            </button>`;
                        }).join('')}
                    </div>
                </div>

                ${state.fFeedback
                    ? `<div class="st-banner ${state.fFeedback.ok ? 'ok' : 'warn'}">
                        <span>${escapeHtml(state.fFeedback.text)}</span>
                        <button type="button" class="st-btn st-btn-curtain" data-st-action="f-next">
                            ${state.fIdx < FINALE_EXAM.length - 1 ? 'السُّؤالُ التّالي ⬅️' : '🏆 اِكْشِفي الشَّهادَةَ الذَّهَبِيَّة!'}
                        </button>
                       </div>`
                    : ''
                }
            </section>`;
    }

    function render() {
        if (!containerEl) return;
        let body = '';
        if (state.mode === 'hub') body = renderHub();
        else if (state.mode === 'stage') body = renderStage();
        else if (state.mode === 'spotlight') body = renderSpotlight();
        else if (state.mode === 'builder') body = renderBuilder();
        else if (state.mode === 'harakat') body = renderHarakat();
        else if (state.mode === 'finale') body = renderFinale();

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
            if (typeof app !== 'undefined' && typeof app.exitSentenceTheater === 'function') {
                app.exitSentenceTheater();
            } else if (typeof app !== 'undefined' && typeof app.goHome === 'function') {
                app.goHome();
            }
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
        if (action === 'speak') {
            speakArabic(btn.dataset.stText || '', true);
            return;
        }
        if (action === 'print-cert') {
            if (typeof window !== 'undefined' && typeof window.print === 'function') window.print();
            return;
        }
        if (action === 'go-mode') {
            state.mode = val || 'hub';
            if (val === 'stage') {
                const sc = DISCOVERY_SCENES[state.sceneIdx];
                if (sc) { progress.discovered[sc.id] = true; saveProgress(); }
            } else if (val === 'spotlight') {
                resetSpotlightCase(0);
            } else if (val === 'builder') {
                state.builderTab = 'missions';
                resetBuilderMission(0);
            } else if (val === 'harakat') {
                resetHarakatCase(0);
            } else if (val === 'finale') {
                resetFinale();
            }
            render();
            return;
        }

        // Station 1: Discovery Theater
        if (action === 'stage-focus') {
            state.focusRole = val;
            const sc = DISCOVERY_SCENES[state.sceneIdx];
            progress.discovered[sc.id] = true;
            saveProgress();
            playTone('tap');
            const note = val === 'verb' ? sc.verbNote : val === 'subj' ? sc.subjNote : sc.objNote;
            speakArabic(note);
            render();
            return;
        }
        if (action === 'stage-prev') {
            if (state.sceneIdx > 0) {
                state.sceneIdx -= 1;
                state.focusRole = 'verb';
                playTone('tap');
                render();
            }
            return;
        }
        if (action === 'stage-next') {
            if (state.sceneIdx < DISCOVERY_SCENES.length - 1) {
                state.sceneIdx += 1;
                state.focusRole = 'verb';
                const sc = DISCOVERY_SCENES[state.sceneIdx];
                progress.discovered[sc.id] = true;
                saveProgress();
                playTone('ok');
                render();
            }
            return;
        }

        // Station 2: Stage Spotlights Distinction
        if (action === 'sp-stamp') {
            state.spStamp = val;
            playTone('tap');
            render();
            return;
        }
        if (action === 'sp-hint') {
            state.spShowHint = true;
            render();
            return;
        }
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
                    if (state.spIdx + 1 > progress.spotlightDone) {
                        progress.spotlightDone = state.spIdx + 1;
                        saveProgress();
                    }
                    const rm = ROLE_META[cur.targetRole];
                    state.spFeedback = {
                        ok: true,
                        text: `✨ رائِعَة يا ميرنا! «${res.word}» هِيَ ${rm.label} (${rm.question})!`
                    };
                } else {
                    playTone('err');
                    state.spWrongIdx = idx;
                    state.spShowHint = true;
                    const tm = ROLE_META[cur.targetRole];
                    state.spFeedback = {
                        ok: false,
                        text: `💡 قَريبَةٌ! نَبْحَثُ عَنِ ${tm.label} ← اِسْأَلي: «${tm.question}» وَجَرِّبي مَرَّةً أُخْرى!`
                    };
                }
            } else {
                // Full-sentence 3-Role Stamping!
                if (res.ok) {
                    playTone('tap');
                    state.spTagged[idx] = state.spStamp;
                    state.spWrongIdx = null;
                    const taggedRoles = new Set(Object.values(state.spTagged));
                    if (taggedRoles.has('verb') && taggedRoles.has('subj') && taggedRoles.has('obj')) {
                        playTone('ok');
                        state.spSolved = true;
                        if (state.spIdx + 1 > progress.spotlightDone) {
                            progress.spotlightDone = state.spIdx + 1;
                            saveProgress();
                        }
                        awardAppStars(3, 8);
                        state.spFeedback = {
                            ok: true,
                            text: '🏆 عَبْقَرِيَّة! خَتَّمْتِ الأَرْكانَ الثَّلاثَةَ (الفِعْل، الفاعِل، المَفْعول بِه) بِدِقَّةٍ كامِلَةٍ!'
                        };
                    } else {
                        // Auto-advance stamp to next untagged core role
                        const nextRole = ['verb', 'subj', 'obj'].find(r => !taggedRoles.has(r));
                        if (nextRole) state.spStamp = nextRole;
                        state.spFeedback = {
                            ok: true,
                            text: `✅ أَحْسَنْتِ! «${res.word}» هِيَ ${ROLE_META[res.role].label}. اِخْتاري الرُّكْنَ التّالي!`
                        };
                    }
                } else {
                    playTone('err');
                    state.spWrongIdx = idx;
                    const rm = ROLE_META[state.spStamp];
                    state.spFeedback = {
                        ok: false,
                        text: res.reason === 'extra_word'
                            ? `💡 هذِهِ كَلِمَةٌ إِضافِيَّةٌ تَصِفُ المَشْهَدَ — اِبْحَثي عَنِ ${rm.label} (${rm.question})!`
                            : `💡 مَعَكِ خَتْمُ ${rm.label} (${rm.question}) — اِضْغَطي عَلى الكَلِمَةِ الَّتي تُناسِبُهُ!`
                    };
                }
            }
            render();
            return;
        }
        if (action === 'sp-next') {
            resetSpotlightCase(state.spIdx + 1);
            render();
            return;
        }

        // Station 3: Scene Director Builder & Free Creator
        if (action === 'builder-tab') {
            state.builderTab = val === 'free' ? 'free' : 'missions';
            state.freeBanner = null;
            render();
            return;
        }
        if (action === 'b-slot') {
            if (state.bSolved) return;
            if (state.bSlots[val]) {
                state.bSlots[val] = null;
                state.bActiveSlot = val;
            } else {
                state.bActiveSlot = val;
            }
            state.bFeedback = null;
            playTone('tap');
            render();
            return;
        }
        if (action === 'b-pick') {
            if (state.bSolved) return;
            const target = !state.bSlots[state.bActiveSlot]
                ? state.bActiveSlot
                : ['verb', 'subj', 'obj'].find(k => !state.bSlots[k]);
            if (!target) return;
            state.bSlots[target] = val;
            const nextEmpty = ['verb', 'subj', 'obj'].find(k => !state.bSlots[k]);
            if (nextEmpty) state.bActiveSlot = nextEmpty;
            state.bFeedback = null;
            playTone('tap');
            render();
            return;
        }
        if (action === 'b-clear') {
            state.bSlots = { verb: null, subj: null, obj: null };
            state.bActiveSlot = 'verb';
            state.bFeedback = null;
            render();
            return;
        }
        if (action === 'b-check') {
            const m = BUILDER_MISSIONS[state.bIdx];
            const res = validateSentenceBuild(m, state.bSlots);
            if (res.ok) {
                playTone('ok');
                state.bSolved = true;
                progress.builderDone[m.id] = true;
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
        if (action === 'b-next') {
            resetBuilderMission(state.bIdx + 1);
            render();
            return;
        }
        if (action === 'free-pick') {
            const kind = btn.dataset.stKind;
            if (kind === 'verb') state.freeVerb = val;
            else if (kind === 'subj') state.freeSubj = val;
            else if (kind === 'obj') state.freeObj = val;
            state.freeBanner = null;
            playTone('tap');
            render();
            return;
        }
        if (action === 'free-save') {
            const c = composeFreeSentence(state.freeVerb, state.freeSubj, state.freeObj);
            const already = progress.authoredStories.some(x => x.sentence === c.sentence);
            if (!already) {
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

        // Station 4: Harakat Crowns & Comedy Fixer
        if (action === 'h-pick') {
            if (state.hSolved) return;
            const cur = HARAKAT_CASES[state.hIdx];
            state.hPicked = val;
            const res = validateHarakatChoice(cur, val);
            if (res.ok) {
                playTone('ok');
                state.hSolved = true;
                if (state.hIdx + 1 > progress.harakatDone) {
                    progress.harakatDone = state.hIdx + 1;
                    saveProgress();
                }
                awardAppStars(3, 8);
                state.hFeedback = { ok: true, text: `👑 أَحْسَنْتِ! ${res.explain}` };
            } else {
                playTone('err');
                state.hFeedback = {
                    ok: false,
                    text: '💡 تَذَكَّري القاعِدَةَ الذَّهَبِيَّةَ: الفاعِلُ (مَنْ فَعَلَ) يَأْخُذُ الضَّمَّةَ (ـُ)، وَالمَفْعولُ بِه يَأْخُذُ الفَتْحَةَ (ـَ)! جَرِّبي مَرَّةً أُخْرى!'
                };
            }
            render();
            return;
        }
        if (action === 'h-next') {
            resetHarakatCase(state.hIdx + 1);
            render();
            return;
        }

        // Station 5: Grand Premiere Pro Exam
        if (action === 'f-pick') {
            if (state.fLocked) return;
            const q = FINALE_EXAM[state.fIdx];
            const idx = Number(btn.dataset.stIdx);
            state.fAnswers[q.id] = idx;
            state.fLocked = true;
            const ok = idx === q.correctIdx;
            playTone(ok ? 'ok' : 'err');
            state.fFeedback = {
                ok,
                text: ok ? `🌟 إِجابَةٌ احْتِرافِيَّة! ${q.explain}` : `💡 الإِجابَةُ الصَّحيحَةُ: «${q.options[q.correctIdx]}» — ${q.explain}`
            };
            render();
            return;
        }
        if (action === 'f-next') {
            if (state.fIdx < FINALE_EXAM.length - 1) {
                state.fIdx += 1;
                state.fLocked = false;
                state.fFeedback = null;
            } else {
                state.fFinished = true;
                const graded = gradeFinale(state.fAnswers);
                if (graded.score > progress.bestFinale) {
                    progress.bestFinale = graded.score;
                    saveProgress();
                }
                awardAppStars(Math.max(5, graded.score * 2), graded.score * 5);
                speakArabic(`مبروك يا مخرجة العربية! حصلتِ على ${graded.score} من عشرة!`);
            }
            render();
            return;
        }
        if (action === 'f-restart') {
            resetFinale();
            render();
        }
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

        const valid = ['hub', 'stage', 'spotlight', 'builder', 'harakat', 'finale'];
        state.mode = valid.includes(initialMode) ? initialMode : 'hub';
        if (state.mode === 'stage') {
            const sc = DISCOVERY_SCENES[state.sceneIdx];
            if (sc) { progress.discovered[sc.id] = true; saveProgress(); }
        } else if (state.mode === 'spotlight') {
            resetSpotlightCase(0);
        } else if (state.mode === 'builder') {
            resetBuilderMission(0);
        } else if (state.mode === 'harakat') {
            resetHarakatCase(0);
        } else if (state.mode === 'finale') {
            resetFinale();
        }
        render();
    }

    const api = {
        STORAGE_KEY,
        ROLE_META,
        DISCOVERY_SCENES,
        SPOTLIGHT_CASES,
        BUILDER_MISSIONS,
        FREE_VOCAB,
        HARAKAT_CASES,
        FINALE_EXAM,
        toArabicDigits,
        validateRoleSelection,
        validateSentenceBuild,
        composeFreeSentence,
        validateHarakatChoice,
        gradeFinale,
        cleanProgress,
        init,
        cleanup
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    return api;
})();
