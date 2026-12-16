/* ==========================================================================
   Mirna Global Academy — Pronoun & Possessive Mastery Studio
   Inspired by Cambridge Young Learners (Starters/Movers), Oxford Discover,
   Montessori Grammar Color-Coding & Brilliant interactive scaffolds.

   5-Level Progressive Play Ladder:
     Level 1: Pronoun Explorer & Magic Name Swap (I, You, He, She, It, We, They)
     Level 2: Lost & Found Ownership Lab (my, your, his, her, its, our, their)
     Level 3: Sentence Builder Studio ("This is her book." / "This is your pen.")
     Level 4: Twin-Bridge Boss: WHO vs. WHOSE + Mistake Detective
     Level 5: Formal Mastery Exam (16 Marks) + 4-Domain Report Card & Diploma
   ========================================================================== */

const PronounAcademy = (() => {
    'use strict';

    const STORAGE_KEY = 'mirna_pronoun_academy_v1';

    function escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    /* ── 1. THE 7 COLOR-CODED PRONOUN <-> POSSESSIVE FAMILIES ────────────── */
    const FAMILIES = [
        {
            id: 'i',
            subject: 'I',
            possessive: 'my',
            verbBe: 'am',
            verbHave: 'have got',
            club: 'Friends Club',
            personEmoji: '🙋‍♀️',
            itemEmoji: '🎒',
            itemName: 'bag',
            color: '#0284C7',
            soft: '#F0F9FF',
            ink: '#0369A1',
            grad: 'linear-gradient(135deg, #0369A1 0%, #0EA5E9 100%)',
            whoShort: 'Me (myself)',
            whoRule: 'Use "I" when you talk about yourself.',
            whoseRule: 'Use "my" for something that belongs to ME.',
            arSubject: 'أنا — أستخدم I عندما أتحدث عن نفسي.',
            arPossessive: 'لي / ملكي — أستخدم my قبل الشيء الذي يخصّني (my bag = حقيبتي).',
            replaces: ['Mirna (speaking)', 'Me', 'Myself'],
            subjectSentences: [
                'I am Mirna.',
                'I love learning English.',
                'I have got a bright notebook.'
            ],
            possessiveSentences: [
                'This is my bag.',
                'This is my pencil case.',
                'My favorite color is blue.'
            ]
        },
        {
            id: 'you',
            subject: 'You',
            possessive: 'your',
            verbBe: 'are',
            verbHave: 'have got',
            club: 'Friends Club',
            personEmoji: '👉',
            itemEmoji: '🖊️',
            itemName: 'pen',
            color: '#D97706',
            soft: '#FFFBEB',
            ink: '#B45309',
            grad: 'linear-gradient(135deg, #B45309 0%, #F59E0B 100%)',
            whoShort: 'Person in front',
            whoRule: 'Use "You" when talking directly to someone in front of you.',
            whoseRule: 'Use "your" for something that belongs to YOU.',
            arSubject: 'أنتَ / أنتِ / أنتم — أستخدم You عندما أخاطب شخصاً أمامي.',
            arPossessive: 'لكَ / لكِ — أستخدم your قبل الشيء الذي يخصّك (This is your pen = هذا قلمك).',
            replaces: ['My friend (in front of me)', 'Teacher (talking to them)', 'Classmates'],
            subjectSentences: [
                'You are my best friend.',
                'You are very smart!',
                'You have got a nice smile.'
            ],
            possessiveSentences: [
                'This is your pen.',
                'Are these your pencils?',
                'Your drawing is wonderful!'
            ]
        },
        {
            id: 'he',
            subject: 'He',
            possessive: 'his',
            verbBe: 'is',
            verbHave: 'has got',
            club: 'S-Club (1 Solo)',
            personEmoji: '👦',
            itemEmoji: '⚽',
            itemName: 'ball',
            color: '#1D4ED8',
            soft: '#EFF6FF',
            ink: '#1E40AF',
            grad: 'linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%)',
            whoShort: '1 Boy / Man',
            whoRule: 'Use "He" for 1 boy, man, or male name.',
            whoseRule: 'Use "his" for something that belongs to 1 BOY or MAN.',
            arSubject: 'هو — أستخدم He لولد واحد أو رجل واحد (Ali, Dad, The boy).',
            arPossessive: 'له / ملكه — أستخدم his قبل الشيء الذي يخصّ ولداً (This is his ball = هذه كرته).',
            replaces: ['Ali', 'Omar', 'The boy', 'My father', 'My brother'],
            subjectSentences: [
                'He is Ali.',
                'He rides a blue bicycle.',
                'He has got a new guitar.'
            ],
            possessiveSentences: [
                'This is his ball.',
                'This is his bike.',
                'That is his red cap.'
            ]
        },
        {
            id: 'she',
            subject: 'She',
            possessive: 'her',
            verbBe: 'is',
            verbHave: 'has got',
            club: 'S-Club (1 Solo)',
            personEmoji: '👧',
            itemEmoji: '📕',
            itemName: 'book',
            color: '#E11D48',
            soft: '#FFF1F2',
            ink: '#BE123C',
            grad: 'linear-gradient(135deg, #9F1239 0%, #F43F5E 100%)',
            whoShort: '1 Girl / Woman',
            whoRule: 'Use "She" for 1 girl, woman, or female name.',
            whoseRule: 'Use "her" for something that belongs to 1 GIRL or WOMAN.',
            arSubject: 'هي — أستخدم She لبنت واحدة أو امرأة واحدة (Sara, Mirna, Mom).',
            arPossessive: 'لها / ملكها — أستخدم her قبل الشيء الذي يخصّ بنتاً (This is her book = هذا كتابها).',
            replaces: ['Sara', 'Mirna', 'The girl', 'My mother', 'My sister'],
            subjectSentences: [
                'She is Sara.',
                'She reads interesting stories.',
                'She has got a pink umbrella.'
            ],
            possessiveSentences: [
                'This is her book.',
                'That is her hat.',
                'Her notebook is very neat.'
            ]
        },
        {
            id: 'it',
            subject: 'It',
            possessive: 'its',
            verbBe: 'is',
            verbHave: 'has got',
            club: 'S-Club (1 Solo)',
            personEmoji: '🐱',
            itemEmoji: '🥣',
            itemName: 'bowl',
            color: '#059669',
            soft: '#ECFDF5',
            ink: '#047857',
            grad: 'linear-gradient(135deg, #047857 0%, #10B981 100%)',
            whoShort: '1 Animal / Thing',
            whoRule: 'Use "It" for 1 animal, object, or place.',
            whoseRule: 'Use "its" (NO apostrophe!) for something belonging to 1 ANIMAL or THING.',
            arSubject: 'هو / هي لغير العاقل — أستخدم It لحيوان واحد أو شيء واحد أو مكان واحد.',
            arPossessive: 'ملكه / ملكها لغير العاقل — أستخدم its بدون فاصلة عليا (This is its tail = هذا ذيله).',
            replaces: ['The cat', 'A puppy', 'The school', 'A book', 'One pencil'],
            subjectSentences: [
                'It is a cute cat.',
                'It drinks warm milk.',
                'It has got soft white fur.'
            ],
            possessiveSentences: [
                'This is its tail.',
                'This is its milk bowl.',
                'Look at its fluffy ears!'
            ]
        },
        {
            id: 'we',
            subject: 'We',
            possessive: 'our',
            verbBe: 'are',
            verbHave: 'have got',
            club: 'Friends Club',
            personEmoji: '🧑‍🤝‍🧑',
            itemEmoji: '🏫',
            itemName: 'classroom',
            color: '#7C3AED',
            soft: '#F5F3FF',
            ink: '#5B21B6',
            grad: 'linear-gradient(135deg, #5B21B6 0%, #8B5CF6 100%)',
            whoShort: 'Me + Others',
            whoRule: 'Use "We" for a group that includes ME ("... and I").',
            whoseRule: 'Use "our" for something that belongs to US (me + others).',
            arSubject: 'نحن — أستخدم We لمجموعة أنا جزء منها (Ali and I = We).',
            arPossessive: 'لنا / ملكنا — أستخدم our لما يخصّنا معاً (This is our classroom = هذا صفّنا).',
            replaces: ['Ali and I', 'My sister and I', 'My family and I', 'You and I'],
            subjectSentences: [
                'We are in Grade Three.',
                'We play games together.',
                'We have got a kind teacher.'
            ],
            possessiveSentences: [
                'This is our classroom.',
                'This is our new school.',
                'Welcome to our cozy house!'
            ]
        },
        {
            id: 'they',
            subject: 'They',
            possessive: 'their',
            verbBe: 'are',
            verbHave: 'have got',
            club: 'Friends Club',
            personEmoji: '👥',
            itemEmoji: '🚌',
            itemName: 'bus',
            color: '#EA580C',
            soft: '#FFF7ED',
            ink: '#C2410C',
            grad: 'linear-gradient(135deg, #C2410C 0%, #F97316 100%)',
            whoShort: '2+ (Without Me)',
            whoRule: 'Use "They" for 2 or more people, animals, or things (without me).',
            whoseRule: 'Use "their" for something that belongs to THEM (a group without me).',
            arSubject: 'هم / هنّ — أستخدم They لأكثر من شخص أو حيوان أو شيء (مثل Children أو Two books).',
            arPossessive: 'لهم / ملكهم — أستخدم their لما يخصّ مجموعة بدوني (This is their dog = هذا كلبهم).',
            replaces: ['The children', 'The boys', 'Sara and Mona', 'Two cats', 'The books'],
            subjectSentences: [
                'They are happy students.',
                'They love painting posters.',
                'They have got a friendly dog.'
            ],
            possessiveSentences: [
                'This is their dog.',
                'This is their school bus.',
                'These are their books.'
            ]
        }
    ];

    /* ── 2. LEVEL 1B: MAGIC NAME SWAP (14 ROUNDS COVERING ALL 7 PRONOUNS) ── */
    const SUBJECT_MISSIONS = [
        { id: 's1',  emoji: '🙋‍♀️', speakerCue: 'Pointing to myself', highlighted: 'Me (Mirna)', before: '', after: 'am Mirna! I love English.', correct: 'I', arHint: 'أتحدث عن نفسي ← I', explain: 'When talking about yourself, always use "I"!' },
        { id: 's2',  emoji: '👉👧', speakerCue: 'Talking directly to my friend', highlighted: 'My friend (in front of me)', before: '', after: 'are my best friend!', correct: 'You', arHint: 'أخاطب شخصاً أمامي ← You', explain: 'When speaking directly to someone in front of you, use "You"!' },
        { id: 's3',  emoji: '👦🚲', speakerCue: '1 boy', highlighted: 'The boy', before: '', after: 'rides a blue bicycle.', correct: 'He', arHint: 'ولد واحد ← He', explain: '"The boy" is 1 male person, so we replace it with "He"!' },
        { id: 's4',  emoji: '👧📖', speakerCue: '1 girl', highlighted: 'Sara', before: '', after: 'reads a funny story.', correct: 'She', arHint: 'بنت واحدة ← She', explain: '"Sara" is 1 girl, so we replace her name with "She"!' },
        { id: 's5',  emoji: '🐱🥛', speakerCue: '1 animal', highlighted: 'The little cat', before: '', after: 'drinks warm milk.', correct: 'It', arHint: 'حيوان واحد ← It', explain: '"The little cat" is 1 animal, so we use "It"!' },
        { id: 's6',  emoji: '👧🤝👦', speakerCue: 'Me + Ali together', highlighted: 'Ali and I', before: '', after: 'play chess together.', correct: 'We', arHint: 'علي وأنا معاً ← We', explain: '"Ali and I" includes ME in the group, so it becomes "We"!' },
        { id: 's7',  emoji: '🧒👧👦', speakerCue: 'More than 1 child', highlighted: 'The children', before: '', after: 'love painting pictures.', correct: 'They', arHint: 'الأطفال (جمع بدوني) ← They', explain: '"The children" is more than one person without me, so we use "They"!' },
        { id: 's8',  emoji: '👩🍰', speakerCue: '1 woman', highlighted: 'My mother', before: '', after: 'bakes a yummy cake.', correct: 'She', arHint: 'أمي (امرأة واحدة) ← She', explain: '"My mother" is 1 woman, so we replace it with "She"!' },
        { id: 's9',  emoji: '👨🚗', speakerCue: '1 man', highlighted: 'My father', before: '', after: 'drives a red car.', correct: 'He', arHint: 'أبي (رجل واحد) ← He', explain: '"My father" is 1 man, so we replace it with "He"!' },
        { id: 's10', emoji: '🏫✨', speakerCue: '1 place', highlighted: 'The new school', before: '', after: 'has a big library.', correct: 'It', arHint: 'مكان واحد ← It', explain: '"The new school" is 1 place, so we replace it with "It"!' },
        { id: 's11', emoji: '✏️✏️', speakerCue: '2 objects (Plural!)', highlighted: 'Two pencils', before: '', after: 'are on the desk.', correct: 'They', arHint: 'قلمان (جمع أشياء!) ← They وليس It', explain: 'Smart trick! 1 pencil = It, but TWO pencils (plural) = "They"!' },
        { id: 's12', emoji: '👭📚', speakerCue: 'My sister + Me', highlighted: 'My sister and I', before: '', after: 'study every afternoon.', correct: 'We', arHint: 'أختي وأنا ← We', explain: '"My sister and I" means a group with ME, so we use "We"!' },
        { id: 's13', emoji: '🙋‍♀️🎒', speakerCue: 'Talking about myself', highlighted: 'Myself', before: 'Hello! ', after: 'have got a starry bag.', correct: 'I', arHint: 'أتحدث عن نفسي ← I', explain: 'Talking about yourself always uses "I"!' },
        { id: 's14', emoji: '👉🎮', speakerCue: 'Asking my classmate', highlighted: 'You (listener)', before: 'Are ', after: 'ready for Level 2?', correct: 'You', arHint: 'أسأل صديقي أمامي ← you', explain: 'Asking the person in front of you uses "you"!' }
    ];

    /* ── 3. LEVEL 2: LOST & FOUND OWNERSHIP LAB (16 POSSESSIVE ROUNDS) ───── */
    const POSSESSIVE_MISSIONS = [
        { id: 'p1',  ownerBadge: '👧 Sara (She)', itemEmoji: '📕', sceneText: 'Sara dropped a red book in the library!', before: 'This is', after: 'book.', correct: 'her', familyId: 'she', fullSentence: 'This is her book.', arHint: 'الكتاب لسارة (بنت واحدة = She) ← her book' },
        { id: 'p2',  ownerBadge: '👉 You (my friend)', itemEmoji: '🖊️', sceneText: 'You left a blue pen on your desk!', before: 'This is', after: 'pen.', correct: 'your', familyId: 'you', fullSentence: 'This is your pen.', arHint: 'القلم لكَ أنت (You) ← your pen' },
        { id: 'p3',  ownerBadge: '🙋‍♀️ Me (I)', itemEmoji: '🎒', sceneText: 'I always carry this starry school bag!', before: 'This is', after: 'school bag.', correct: 'my', familyId: 'i', fullSentence: 'This is my school bag.', arHint: 'الحقيبة لي أنا (I) ← my school bag' },
        { id: 'p4',  ownerBadge: '👦 Ali (He)', itemEmoji: '⚽', sceneText: 'Ali plays football in the playground!', before: 'This is', after: 'football.', correct: 'his', familyId: 'he', fullSentence: 'This is his football.', arHint: 'الكرة لعلي (ولد واحد = He) ← his football' },
        { id: 'p5',  ownerBadge: '🐱 The cat (It)', itemEmoji: '🐾', sceneText: 'The cute cat is wagging a fluffy tail!', before: 'Look at', after: 'soft tail!', correct: 'its', familyId: 'it', fullSentence: 'Look at its soft tail!', arHint: 'الذيل للقطة (حيوان واحد = It) ← its tail' },
        { id: 'p6',  ownerBadge: '👧🤝👦 Mirna and I (We)', itemEmoji: '🏫', sceneText: 'Mirna and I study together in Room 3B!', before: 'This is', after: 'classroom.', correct: 'our', familyId: 'we', fullSentence: 'This is our classroom.', arHint: 'الصف لنا نحن (We) ← our classroom' },
        { id: 'p7',  ownerBadge: '👦👧 The twins (They)', itemEmoji: '🚌', sceneText: 'The twins ride the yellow bus to school!', before: 'This is', after: 'school bus.', correct: 'their', familyId: 'they', fullSentence: 'This is their school bus.', arHint: 'الحافلة للتوأمين (مجموعة = They) ← their school bus' },
        { id: 'p8',  ownerBadge: '👩 My mother (She)', itemEmoji: '☂️', sceneText: 'My mother uses a pink umbrella in the rain!', before: 'That is', after: 'umbrella.', correct: 'her', familyId: 'she', fullSentence: 'That is her umbrella.', arHint: 'المظلة لأمي (امرأة = She) ← her umbrella' },
        { id: 'p9',  ownerBadge: '👨 My father (He)', itemEmoji: '🚗', sceneText: 'My father parks a shiny blue car outside!', before: 'That is', after: 'blue car.', correct: 'his', familyId: 'he', fullSentence: 'That is his blue car.', arHint: 'السيارة لأبي (رجل = He) ← his blue car' },
        { id: 'p10', ownerBadge: '👉 You (in front of me)', itemEmoji: '🖍️', sceneText: 'I found the colored pencils you were using!', before: 'Are these', after: 'pencils?', correct: 'your', familyId: 'you', fullSentence: 'Are these your pencils?', arHint: 'الأقلام لكَ أنت (You) ← your pencils' },
        { id: 'p11', ownerBadge: '🙋‍♀️ Me (I)', itemEmoji: '📗', sceneText: 'I wrote my name on this green notebook!', before: 'Where is', after: 'notebook?', correct: 'my', familyId: 'i', fullSentence: 'Where is my notebook?', arHint: 'الدفتر لي أنا (I) ← my notebook' },
        { id: 'p12', ownerBadge: '🐶 The puppy (It)', itemEmoji: '🥣', sceneText: 'The thirsty puppy is looking for a water bowl!', before: 'This is', after: 'water bowl.', correct: 'its', familyId: 'it', fullSentence: 'This is its water bowl.', arHint: 'الوعاء للجرو (حيوان واحد = It) ← its water bowl' },
        { id: 'p13', ownerBadge: '👨‍👩‍👧‍👧 My family and I (We)', itemEmoji: '🏡', sceneText: 'My family and I live in a sunny house!', before: 'Welcome to', after: 'house!', correct: 'our', familyId: 'we', fullSentence: 'Welcome to our house!', arHint: 'البيت لنا نحن (My family and I = We) ← our house' },
        { id: 'p14', ownerBadge: '🧒👧👦 The students (They)', itemEmoji: '🎨', sceneText: 'The students painted colorful science posters!', before: 'These are', after: 'posters.', correct: 'their', familyId: 'they', fullSentence: 'These are their posters.', arHint: 'اللوحات للطلاب (مجموعة = They) ← their posters' },
        { id: 'p15', ownerBadge: '👧 Layla (She)', itemEmoji: '🖌️', sceneText: 'Layla loves art class and painting flowers!', before: 'This is', after: 'paintbrush.', correct: 'her', familyId: 'she', fullSentence: 'This is her paintbrush.', arHint: 'الفرشاة لليلى (بنت = She) ← her paintbrush' },
        { id: 'p16', ownerBadge: '👦 Omar (He)', itemEmoji: '🎸', sceneText: 'Omar plays happy songs after school!', before: 'This is', after: 'guitar.', correct: 'his', familyId: 'he', fullSentence: 'This is his guitar.', arHint: 'الغيتار لعمر (ولد = He) ← his guitar' }
    ];

    /* ── 4. LEVEL 3: SENTENCE BUILDER STUDIO (12 MISSIONS + SMART TRAP) ──── */
    const BUILDER_MISSIONS = [
        { id: 'b1',  familyId: 'i',    emoji: '🙋‍♀️🎒', prompt: 'Build the sentence: The bag belongs to ME.', target: ['This', 'is', 'my', 'bag.'], trap: 'I',    tiles: ['bag.', 'This', 'I', 'my', 'is'], arHint: 'هذه حقيبتي ← This is my bag.' },
        { id: 'b2',  familyId: 'you',  emoji: '👉🖊️',  prompt: 'Build the sentence: The pen belongs to YOU.', target: ['This', 'is', 'your', 'pen.'], trap: 'you',  tiles: ['pen.', 'your', 'This', 'you', 'is'], arHint: 'هذا قلمك ← This is your pen.' },
        { id: 'b3',  familyId: 'she',  emoji: '👧📕',  prompt: 'Build the sentence: The book belongs to Sara (1 girl).', target: ['This', 'is', 'her', 'book.'], trap: 'she',  tiles: ['book.', 'she', 'is', 'her', 'This'], arHint: 'هذا كتابها ← This is her book.' },
        { id: 'b4',  familyId: 'he',   emoji: '👦🚲',  prompt: 'Build the sentence: The bike belongs to Ali (1 boy).', target: ['This', 'is', 'his', 'bike.'], trap: 'he',   tiles: ['his', 'This', 'bike.', 'he', 'is'], arHint: 'هذه دراجته ← This is his bike.' },
        { id: 'b5',  familyId: 'it',   emoji: '🐱🐾',  prompt: 'Build the sentence: The tail belongs to the cat (1 animal).', target: ['This', 'is', 'its', 'tail.'], trap: 'it',   tiles: ['tail.', 'it', 'This', 'is', 'its'], arHint: 'هذا ذيلها ← This is its tail.' },
        { id: 'b6',  familyId: 'we',   emoji: '👧🤝👦🏫', prompt: 'Build the sentence: The classroom belongs to US.', target: ['This', 'is', 'our', 'classroom.'], trap: 'we',   tiles: ['classroom.', 'we', 'This', 'our', 'is'], arHint: 'هذا صفّنا ← This is our classroom.' },
        { id: 'b7',  familyId: 'they', emoji: '👦👧🐶', prompt: 'Build the sentence: The dog belongs to the twins.', target: ['This', 'is', 'their', 'dog.'], trap: 'they', tiles: ['dog.', 'their', 'This', 'they', 'is'], arHint: 'هذا كلبهم ← This is their dog.' },
        { id: 'b8',  familyId: 'she',  emoji: '👧👒',  prompt: 'Build the sentence: Point to the hat belonging to 1 girl.', target: ['That', 'is', 'her', 'hat.'], trap: 'his',  tiles: ['hat.', 'That', 'his', 'her', 'is'], arHint: 'تلك قبّعتها ← That is her hat.' },
        { id: 'b9',  familyId: 'you',  emoji: '👉✏️✏️', prompt: 'Build the sentence: Plural pencils belonging to YOU!', target: ['These', 'are', 'your', 'pencils.'], trap: 'you',  tiles: ['pencils.', 'are', 'you', 'These', 'your'], arHint: 'هذه أقلامك ← These are your pencils.' },
        { id: 'b10', familyId: 'he',   emoji: '👦⚽',  prompt: 'Build the sentence: A red ball belonging to 1 boy.', target: ['This', 'is', 'his', 'red', 'ball.'], trap: 'her',  tiles: ['ball.', 'This', 'her', 'red', 'his', 'is'], arHint: 'هذه كرته الحمراء ← This is his red ball.' },
        { id: 'b11', familyId: 'we',   emoji: '🧑‍🤝‍🧑🏫', prompt: 'Build the sentence: A new school belonging to US.', target: ['This', 'is', 'our', 'new', 'school.'], trap: 'we',   tiles: ['school.', 'our', 'new', 'we', 'This', 'is'], arHint: 'هذه مدرستنا الجديدة ← This is our new school.' },
        { id: 'b12', familyId: 'they', emoji: '🧒👧📚', prompt: 'Build the sentence: Plural books belonging to THEM.', target: ['These', 'are', 'their', 'books.'], trap: 'they', tiles: ['books.', 'their', 'they', 'These', 'are'], arHint: 'هذه كتبهم ← These are their books.' }
    ];

    /* ── 5. LEVEL 4: TWIN-BRIDGE BOSS (WHO vs. WHOSE + MISTAKE DETECTIVE) ── */
    const BRIDGE_MISSIONS = [
        {
            id: 'br1', kind: 'pair', familyId: 'i', emoji: '🙋‍♀️🎒',
            clue: 'Talking about myself (Mirna)',
            s1Before: '', s1After: 'am Mirna.',
            s2Before: 'This is', s2After: 'bag.',
            subjectOptions: ['I', 'My', 'She', 'We'],
            possessiveOptions: ['my', 'I', 'her', 'your'],
            correctSubject: 'I', correctPossessive: 'my',
            fullStory: 'I am Mirna. This is my bag.',
            arHint: 'أنا = I ، وحقيبتي = my bag'
        },
        {
            id: 'br2', kind: 'fix', familyId: 'she', emoji: '👧📕',
            clue: 'Spot the silly grammar mistake for 1 girl!',
            sentenceBefore: 'This is', wrongWord: 'she', sentenceAfter: 'book.',
            options: ['her', 'his', 'she', 'their'],
            correct: 'her',
            fixedSentence: 'This is her book.',
            explain: '"She" is a subject pronoun (She is Sara). Before "book", use possessive "her"!',
            arHint: 'قبل الاسم نستخدم صفة الملكية للبنت ← her book وليس she book'
        },
        {
            id: 'br3', kind: 'pair', familyId: 'you', emoji: '👉🖊️',
            clue: 'Speaking directly to your friend',
            s1Before: '', s1After: 'are my friend.',
            s2Before: 'This is', s2After: 'pen.',
            subjectOptions: ['You', 'Your', 'He', 'They'],
            possessiveOptions: ['your', 'you', 'my', 'his'],
            correctSubject: 'You', correctPossessive: 'your',
            fullStory: 'You are my friend. This is your pen.',
            arHint: 'أنتَ = You ، وقلمك = your pen'
        },
        {
            id: 'br4', kind: 'fix', familyId: 'you', emoji: '👉🖊️',
            clue: 'Fix the mistake when handing a pen to Ali!',
            sentenceBefore: 'This is', wrongWord: 'you', sentenceAfter: 'pen, Ali.',
            options: ['your', 'my', 'you', 'our'],
            correct: 'your',
            fixedSentence: 'This is your pen, Ali.',
            explain: 'Before "pen", we show ownership with "your", not "you"!',
            arHint: 'نقول This is your pen (قلمك) وليس you pen'
        },
        {
            id: 'br5', kind: 'pair', familyId: 'he', emoji: '👦🚲',
            clue: 'Talking about 1 boy named Omar',
            s1Before: '', s1After: 'is Omar.',
            s2Before: 'This is', s2After: 'bike.',
            subjectOptions: ['He', 'His', 'She', 'It'],
            possessiveOptions: ['his', 'he', 'her', 'its'],
            correctSubject: 'He', correctPossessive: 'his',
            fullStory: 'He is Omar. This is his bike.',
            arHint: 'هو (لولد) = He ، ودراجته = his bike'
        },
        {
            id: 'br6', kind: 'fix', familyId: 'i', emoji: '🙋‍♀️😊',
            clue: 'Fix the beginning of the sentence!',
            sentenceBefore: '', wrongWord: 'My', sentenceAfter: 'am happy today.',
            options: ['I', 'My', 'Me', 'We'],
            correct: 'I',
            fixedSentence: 'I am happy today.',
            explain: 'Before the verb "am", we need the subject pronoun "I", not "My"!',
            arHint: 'قبل الفعل am نستخدم ضمير الفاعل I (أنا) وليس My'
        },
        {
            id: 'br7', kind: 'pair', familyId: 'she', emoji: '👧📕',
            clue: 'Talking about 1 girl named Sara',
            s1Before: '', s1After: 'is Sara.',
            s2Before: 'This is', s2After: 'book.',
            subjectOptions: ['She', 'Her', 'He', 'They'],
            possessiveOptions: ['her', 'she', 'his', 'our'],
            correctSubject: 'She', correctPossessive: 'her',
            fullStory: 'She is Sara. This is her book.',
            arHint: 'هي (لبنت) = She ، وكتابها = her book'
        },
        {
            id: 'br8', kind: 'fix', familyId: 'it', emoji: '🐶🦴',
            clue: 'Fix the possessive word for 1 puppy (animal)!',
            sentenceBefore: 'Look at the puppy! This is', wrongWord: 'his', sentenceAfter: 'bone.',
            options: ['its', 'it', 'her', 'their'],
            correct: 'its',
            fixedSentence: 'Look at the puppy! This is its bone.',
            explain: 'For 1 animal ("It"), the ownership word is "its"!',
            arHint: 'لحيوان واحد (It) نستخدم صفة الملكية its'
        },
        {
            id: 'br9', kind: 'pair', familyId: 'it', emoji: '🐱🐾',
            clue: 'Talking about 1 cute cat',
            s1Before: '', s1After: 'is a cute cat.',
            s2Before: 'Look at', s2After: 'tail!',
            subjectOptions: ['It', 'Its', 'They', 'He'],
            possessiveOptions: ['its', 'it', 'his', 'their'],
            correctSubject: 'It', correctPossessive: 'its',
            fullStory: 'It is a cute cat. Look at its tail!',
            arHint: 'للقطة الواحدة = It ، وذيلها = its tail'
        },
        {
            id: 'br10', kind: 'fix', familyId: 'they', emoji: '👦👧🚌',
            clue: 'Fix the ownership word for a group of students!',
            sentenceBefore: 'That is', wrongWord: 'they', sentenceAfter: 'school bus.',
            options: ['their', 'they', 'our', 'its'],
            correct: 'their',
            fixedSentence: 'That is their school bus.',
            explain: 'Before "school bus", a group (They) owns it → "their school bus"!',
            arHint: 'قبل الاسم نستخدم صفة الملكية للجمع ← their school bus'
        },
        {
            id: 'br11', kind: 'pair', familyId: 'we', emoji: '🧑‍🤝‍🧑🏫',
            clue: 'Me + my classmates together',
            s1Before: '', s1After: 'are in Grade Three.',
            s2Before: 'This is', s2After: 'classroom.',
            subjectOptions: ['We', 'Our', 'They', 'You'],
            possessiveOptions: ['our', 'we', 'their', 'my'],
            correctSubject: 'We', correctPossessive: 'our',
            fullStory: 'We are in Grade Three. This is our classroom.',
            arHint: 'نحن = We ، وصفّنا = our classroom'
        },
        {
            id: 'br12', kind: 'fix', familyId: 'she', emoji: '👧🎒',
            clue: 'Who has got a blue backpack? Fix the subject!',
            sentenceBefore: '', wrongWord: 'Her', sentenceAfter: 'has got a blue backpack.',
            options: ['She', 'Her', 'He', 'It'],
            correct: 'She',
            fixedSentence: 'She has got a blue backpack.',
            explain: 'Before the verb "has got", we need the subject pronoun "She" (WHO has it)!',
            arHint: 'قبل الفعل has got نستخدم ضمير الفاعل She وليس Her'
        },
        {
            id: 'br13', kind: 'pair', familyId: 'they', emoji: '👦👧🐶',
            clue: 'Talking about two brothers over there',
            s1Before: '', s1After: 'are brothers.',
            s2Before: 'This is', s2After: 'dog.',
            subjectOptions: ['They', 'Their', 'We', 'He'],
            possessiveOptions: ['their', 'they', 'our', 'his'],
            correctSubject: 'They', correctPossessive: 'their',
            fullStory: 'They are brothers. This is their dog.',
            arHint: 'هم = They ، وكلبهم = their dog'
        },
        {
            id: 'br14', kind: 'fix', familyId: 'we', emoji: '🌳🧑‍🤝‍🧑',
            clue: 'Fix the ownership word for US (me and my friends)!',
            sentenceBefore: 'This is', wrongWord: 'we', sentenceAfter: 'favorite park.',
            options: ['our', 'we', 'your', 'their'],
            correct: 'our',
            fixedSentence: 'This is our favorite park.',
            explain: 'Before "favorite park", show that it belongs to US with "our"!',
            arHint: 'حديقتنا المفضّلة ← our favorite park وليس we'
        }
    ];

    /* ── 6. LEVEL 5: 16-MARK FORMAL MASTERY EXAM (4 DOMAINS × 4 MARKS) ───── */
    const EXAM_DOMAINS = [
        { id: 'subject',    title: 'Subject Pronouns',   ar: 'ضمائر الفاعل (I, You, He, She, It, We, They)', icon: '👤' },
        { id: 'possessive', title: 'Possessive Words',   ar: 'صفات الملكية (my, your, his, her, its, our, their)', icon: '🎒' },
        { id: 'contrast',   title: 'WHO vs. WHOSE',      ar: 'التمييز بين الفاعل والملكية', icon: '⚡' },
        { id: 'fix',        title: 'Grammar Detective',  ar: 'اكتشاف وتصحيح الأخطاء', icon: '🔍' }
    ];

    const EXAM_QUESTIONS = [
        // Domain 1: Subject Pronouns (4)
        { id: 'ex1',  domain: 'subject',    emoji: '👧', prompt: 'Replace "Sara":  ___ is reading a story.', options: ['He', 'She', 'It', 'They'], correct: 'She', explain: 'Sara is 1 girl ➔ She.' },
        { id: 'ex2',  domain: 'subject',    emoji: '🤝', prompt: 'Replace "Ali and I":  ___ are in Grade Three.', options: ['They', 'You', 'We', 'He'], correct: 'We', explain: 'Ali + I includes me ➔ We.' },
        { id: 'ex3',  domain: 'subject',    emoji: '✏️✏️', prompt: 'Replace "Two pencils":  ___ are on the desk.', options: ['It', 'They', 'We', 'She'], correct: 'They', explain: 'More than 1 object (plural) ➔ They.' },
        { id: 'ex4',  domain: 'subject',    emoji: '🙋‍♀️', prompt: 'Talking about myself:  ___ have got a blue bag.', options: ['I', 'My', 'Me', 'He'], correct: 'I', explain: 'Subject pronoun for myself ➔ I.' },

        // Domain 2: Possessive Adjectives (4)
        { id: 'ex5',  domain: 'possessive', emoji: '👧📕', prompt: 'The book belongs to Sara (1 girl):  This is ___ book.', options: ['she', 'her', 'his', 'your'], correct: 'her', explain: 'Belongs to 1 girl (She) ➔ This is her book.' },
        { id: 'ex6',  domain: 'possessive', emoji: '👉🖊️', prompt: 'The pen belongs to YOU:  This is ___ pen.', options: ['you', 'my', 'your', 'our'], correct: 'your', explain: 'Belongs to you ➔ This is your pen.' },
        { id: 'ex7',  domain: 'possessive', emoji: '👦⚽', prompt: 'The ball belongs to Omar (1 boy):  This is ___ ball.', options: ['his', 'he', 'her', 'its'], correct: 'his', explain: 'Belongs to 1 boy (He) ➔ This is his ball.' },
        { id: 'ex8',  domain: 'possessive', emoji: '🐱🥣', prompt: 'The milk bowl belongs to the cat:  This is ___ bowl.', options: ['it', 'his', 'its', 'their'], correct: 'its', explain: 'Belongs to 1 animal (It) ➔ This is its bowl.' },

        // Domain 3: WHO vs. WHOSE Contrast (4)
        { id: 'ex9',  domain: 'contrast',   emoji: '🧑‍🤝‍🧑🏫', prompt: 'We love learning! This is ___ classroom.', options: ['we', 'our', 'their', 'your'], correct: 'our', explain: 'We ➔ our classroom.' },
        { id: 'ex10', domain: 'contrast',   emoji: '👦👧🚌', prompt: 'They are students. That is ___ bus.', options: ['they', 'our', 'their', 'his'], correct: 'their', explain: 'They ➔ their bus.' },
        { id: 'ex11', domain: 'contrast',   emoji: '🙋‍♀️📗', prompt: 'I am Mirna. Where is ___ notebook?', options: ['I', 'my', 'her', 'your'], correct: 'my', explain: 'I ➔ my notebook.' },
        { id: 'ex12', domain: 'contrast',   emoji: '👧👒', prompt: '___ is my sister. That is her hat.', options: ['Her', 'She', 'He', 'They'], correct: 'She', explain: 'Before the verb "is", we need the subject "She".' },

        // Domain 4: Grammar Detective & Full Sentence Choice (4)
        { id: 'ex13', domain: 'fix',        emoji: '🔍📕', prompt: 'Choose the CORRECT sentence:', options: ['This is she book.', 'This is her book.', 'Her is a book.', 'This is he book.'], correct: 'This is her book.', explain: 'Possessive before noun: "This is her book."' },
        { id: 'ex14', domain: 'fix',        emoji: '🔍🖊️', prompt: 'Fix the mistake: "This is you pen."', options: ['This is your pen.', 'This is yours pen.', 'You is your pen.', 'This is me pen.'], correct: 'This is your pen.', explain: 'Before "pen", use "your": "This is your pen."' },
        { id: 'ex15', domain: 'fix',        emoji: '🔍🐶', prompt: 'Choose the CORRECT sentence about 1 puppy:', options: ['Look at they tail.', 'Look at it tail.', 'Look at its tail.', 'Look at we tail.'], correct: 'Look at its tail.', explain: 'For 1 animal, use "its": "Look at its tail."' },
        { id: 'ex16', domain: 'fix',        emoji: '🔍🎒', prompt: 'Fix the mistake: "My am ready for school!"', options: ['I am ready for school!', 'Me am ready for school!', 'Her am ready for school!', 'Our am ready for school!'], correct: 'I am ready for school!', explain: 'Before "am", always use subject pronoun "I".' }
    ];

    /* ── 7. PURE TESTABLE VALIDATORS & PROGRESS SANITIZER ────────────────── */
    function getFamily(id) {
        return FAMILIES.find(f => f.id === String(id || '').toLowerCase()) || FAMILIES[0];
    }

    function cleanProgress(raw) {
        const base = {
            exploredIds: [],
            subjectSolved: [],
            possessiveSolved: [],
            builderSolved: [],
            bridgeSolved: [],
            bestExam: 0,
            examAttempts: 0,
            diplomaEarned: false
        };
        if (!raw || typeof raw !== 'object') return base;
        const uniq = (arr, validSet) => {
            if (!Array.isArray(arr)) return [];
            return Array.from(new Set(arr.filter(x => typeof x === 'string' && validSet.has(x))));
        };
        const famSet = new Set(FAMILIES.map(f => f.id));
        const subSet = new Set(SUBJECT_MISSIONS.map(m => m.id));
        const posSet = new Set(POSSESSIVE_MISSIONS.map(m => m.id));
        const bldSet = new Set(BUILDER_MISSIONS.map(m => m.id));
        const brgSet = new Set(BRIDGE_MISSIONS.map(m => m.id));

        const bestExam = Number.isFinite(Number(raw.bestExam))
            ? Math.max(0, Math.min(EXAM_QUESTIONS.length, Math.round(Number(raw.bestExam))))
            : 0;
        const examAttempts = Number.isFinite(Number(raw.examAttempts))
            ? Math.max(0, Math.round(Number(raw.examAttempts)))
            : 0;

        return {
            exploredIds: uniq(raw.exploredIds, famSet),
            subjectSolved: uniq(raw.subjectSolved, subSet),
            possessiveSolved: uniq(raw.possessiveSolved, posSet),
            builderSolved: uniq(raw.builderSolved, bldSet),
            bridgeSolved: uniq(raw.bridgeSolved, brgSet),
            bestExam,
            examAttempts,
            diplomaEarned: Boolean(raw.diplomaEarned) || bestExam >= 13
        };
    }

    function validateSubjectChoice(missionId, choice) {
        const m = SUBJECT_MISSIONS.find(x => x.id === missionId);
        if (!m) return { ok: false, reason: 'missing' };
        const picked = String(choice || '').trim();
        const ok = picked.toLowerCase() === m.correct.toLowerCase();
        return {
            ok,
            expected: m.correct,
            picked,
            explain: m.explain,
            arHint: m.arHint,
            fullSentence: `${m.before}${m.before ? '' : ''}${m.before ? m.correct.toLowerCase() : m.correct} ${m.after}`.replace(/\s+/g, ' ').trim()
        };
    }

    function validatePossessiveChoice(missionId, choice) {
        const m = POSSESSIVE_MISSIONS.find(x => x.id === missionId);
        if (!m) return { ok: false, reason: 'missing' };
        const picked = String(choice || '').trim().toLowerCase();
        const ok = picked === m.correct.toLowerCase();
        const fam = getFamily(m.familyId);
        return {
            ok,
            expected: m.correct,
            picked,
            family: fam,
            fullSentence: m.fullSentence,
            bridgeText: `${m.ownerBadge} ➔ ${fam.subject} ➔ ${fam.possessive}`,
            arHint: m.arHint
        };
    }

    function validateBuilderSentence(missionId, placedWords) {
        const m = BUILDER_MISSIONS.find(x => x.id === missionId);
        if (!m || !Array.isArray(placedWords)) return { ok: false, reason: 'invalid' };
        const normalized = placedWords.map(w => String(w || '').trim());
        if (normalized.length !== m.target.length) {
            return {
                ok: false,
                reason: 'length',
                message: `Use ${m.target.length} words to complete the sentence (don't include the trap word "${m.trap}")!`
            };
        }
        const usedTrap = normalized.some(w => w.toLowerCase() === m.trap.toLowerCase());
        const exact = m.target.every((w, idx) => normalized[idx] === w);
        if (exact) {
            return {
                ok: true,
                sentence: m.target.join(' '),
                message: `Brilliant! "${m.target.join(' ')}" 🌟`
            };
        }
        if (usedTrap) {
            const fam = getFamily(m.familyId);
            return {
                ok: false,
                reason: 'trap',
                message: `Watch out for the trap word "${m.trap}"! Use "${fam.possessive}" to show who owns it → "${m.target.join(' ')}".`
            };
        }
        return {
            ok: false,
            reason: 'order',
            message: `Almost there! Check the word order: start with "${m.target[0]} ${m.target[1]} ..."`
        };
    }

    function validateBridgeMission(missionId, answer) {
        const m = BRIDGE_MISSIONS.find(x => x.id === missionId);
        if (!m) return { ok: false, reason: 'missing' };
        if (m.kind === 'pair') {
            const sub = String(answer && answer.subject || '').trim();
            const pos = String(answer && answer.possessive || '').trim();
            const subOk = sub.toLowerCase() === m.correctSubject.toLowerCase();
            const posOk = pos.toLowerCase() === m.correctPossessive.toLowerCase();
            return {
                ok: subOk && posOk,
                subOk,
                posOk,
                expectedSubject: m.correctSubject,
                expectedPossessive: m.correctPossessive,
                fullStory: m.fullStory
            };
        }
        const picked = String(answer && answer.fix || answer || '').trim();
        const ok = picked.toLowerCase() === m.correct.toLowerCase();
        return {
            ok,
            expected: m.correct,
            fixedSentence: m.fixedSentence,
            explain: m.explain
        };
    }

    function gradeExam(answersMap) {
        const answers = (answersMap && typeof answersMap === 'object') ? answersMap : {};
        const domainScores = {};
        EXAM_DOMAINS.forEach(d => { domainScores[d.id] = { correct: 0, total: 0 }; });

        let score = 0;
        const mistakes = [];

        EXAM_QUESTIONS.forEach(q => {
            domainScores[q.domain].total += 1;
            const userAns = answers[q.id] != null ? String(answers[q.id]) : '';
            if (userAns === q.correct) {
                score += 1;
                domainScores[q.domain].correct += 1;
            } else {
                mistakes.push({
                    id: q.id,
                    domain: q.domain,
                    prompt: q.prompt,
                    userAnswer: userAns || '—',
                    correct: q.correct,
                    explain: q.explain
                });
            }
        });

        const total = EXAM_QUESTIONS.length;
        const pct = Math.round((score / total) * 100);
        const distinction = score >= 15;
        const passed = score >= 13;
        let gradeLabel = 'Keep Practicing! 🌱';
        if (score === total) gradeLabel = 'Perfect 16/16 Grand Champion! 🏆';
        else if (distinction) gradeLabel = 'Gold Distinction Champion! 🌟';
        else if (passed) gradeLabel = 'Certified Pronoun & Possessive Star! 🎓';
        else if (score >= 10) gradeLabel = 'Great Progress — Almost Certified! ✨';

        return {
            score,
            total,
            pct,
            passed,
            distinction,
            gradeLabel,
            domainScores,
            mistakes
        };
    }

    /* ── 8. INTERNAL RUNTIME STATE ───────────────────────────────────────── */
    let mountEl = null;
    let callbacks = {};
    let progress = cleanProgress(null);

    const state = {
        level: 'explore',     // 'explore' | 'possessive' | 'builder' | 'bridge' | 'exam'
        showArabic: false,

        // Level 1: Explorer & Subject Swap
        activeFamilyId: 'she',
        explorerView: 'both', // 'both' | 'who' | 'whose'
        subIdx: 0,
        subFeedback: null,

        // Level 2: Lost & Found Possessive Lab
        posIdx: 0,
        posFeedback: null,

        // Level 3: Sentence Builder Studio
        bldIdx: 0,
        bldPlaced: [],        // indices into current mission's tiles[]
        bldFeedback: null,

        // Level 4: Twin-Bridge Boss
        brIdx: 0,
        brPickSub: null,
        brPickPos: null,
        brFeedback: null,

        // Level 5: Formal Exam
        examIdx: 0,
        examAnswers: {},
        examResult: null
    };

    function loadProgress() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            progress = cleanProgress(raw ? JSON.parse(raw) : null);
        } catch (e) {
            progress = cleanProgress(null);
        }
        return progress;
    }

    function saveProgress() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
        } catch (e) {}
    }

    function speakEn(text) {
        if (!text) return;
        try {
            if (typeof EnglishStudio !== 'undefined' && typeof EnglishStudio.speakText === 'function') {
                EnglishStudio.speakText(String(text));
                return;
            }
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(String(text));
                u.lang = 'en-US';
                u.rate = 0.85;
                window.speechSynthesis.speak(u);
            }
        } catch (e) {}
    }

    function awardStars(count) {
        if (typeof callbacks.onAwardStars === 'function') {
            callbacks.onAwardStars(count);
        } else if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
            app.addReward(count, count * 5);
        }
    }

    /* ── 9. CRISP MONTESSORI-INSPIRED SVG OWNERSHIP SCENE ────────────────── */
    function renderSceneSvg(familyId, showBridge = true) {
        const fam = getFamily(familyId);
        return `
            <svg class="pa-scene-svg" viewBox="0 0 340 112" role="img" aria-label="${escapeHtml(`${fam.subject} and ${fam.possessive} ${fam.itemName}`)}">
                <defs>
                    <linearGradient id="paGrad_${fam.id}" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="${fam.color}" stop-opacity="0.16" />
                        <stop offset="100%" stop-color="${fam.color}" stop-opacity="0.05" />
                    </linearGradient>
                </defs>
                <rect x="2" y="4" width="336" height="104" rx="20" fill="url(#paGrad_${fam.id})" stroke="${fam.color}" stroke-opacity="0.32" stroke-width="2" />
                <!-- WHO Circle (Subject Pronoun) -->
                <circle cx="68" cy="54" r="34" fill="#ffffff" stroke="${fam.color}" stroke-width="3" />
                <text x="68" y="61" text-anchor="middle" font-size="30">${fam.personEmoji}</text>
                <rect x="34" y="80" width="68" height="22" rx="11" fill="${fam.color}" />
                <text x="68" y="95" text-anchor="middle" font-size="13" font-weight="900" fill="#ffffff">${fam.subject}</text>

                <!-- Glowing Ownership Bridge -->
                ${showBridge ? `
                    <path d="M 108 54 C 145 24, 195 24, 232 54" fill="none" stroke="${fam.color}" stroke-width="3.5" stroke-dasharray="6 4" stroke-linecap="round" />
                    <polygon points="234,54 224,47 226,60" fill="${fam.color}" />
                    <rect x="130" y="14" width="80" height="24" rx="12" fill="#ffffff" stroke="${fam.color}" stroke-width="2" />
                    <text x="170" y="30" text-anchor="middle" font-size="12" font-weight="900" fill="${fam.ink}">belongs to</text>
                    <text x="170" y="74" text-anchor="middle" font-size="14" font-weight="900" fill="${fam.ink}">${fam.subject} ➔ ${fam.possessive}</text>
                ` : ''}

                <!-- WHOSE Circle (Possessive + Item) -->
                <circle cx="272" cy="54" r="34" fill="#ffffff" stroke="${fam.color}" stroke-width="3" />
                <text x="272" y="62" text-anchor="middle" font-size="30">${fam.itemEmoji}</text>
                <rect x="224" y="80" width="96" height="22" rx="11" fill="#0f172a" />
                <text x="272" y="95" text-anchor="middle" font-size="12.5" font-weight="900" fill="#fde68a">${fam.possessive} ${fam.itemName}</text>
            </svg>
        `;
    }

    /* ── 10. LEVEL RENDERERS ─────────────────────────────────────────────── */
    function computeOverallPct() {
        const sub = progress.subjectSolved.length / SUBJECT_MISSIONS.length;
        const pos = progress.possessiveSolved.length / POSSESSIVE_MISSIONS.length;
        const bld = progress.builderSolved.length / BUILDER_MISSIONS.length;
        const brg = progress.bridgeSolved.length / BRIDGE_MISSIONS.length;
        const exm = progress.bestExam / EXAM_QUESTIONS.length;
        return Math.round(((sub + pos + bld + brg + exm) / 5) * 100);
    }

    function renderHeaderAndLadder() {
        const overallPct = computeOverallPct();
        const levels = [
            {
                id: 'explore', num: '1', icon: '👑',
                title: 'Subject Pronouns', sub: 'I, You, He, She, It, We, They',
                stat: `${progress.subjectSolved.length}/${SUBJECT_MISSIONS.length}`,
                done: progress.subjectSolved.length >= SUBJECT_MISSIONS.length
            },
            {
                id: 'possessive', num: '2', icon: '🎒',
                title: 'Possessive Lab', sub: 'my, your, his, her, its, our, their',
                stat: `${progress.possessiveSolved.length}/${POSSESSIVE_MISSIONS.length}`,
                done: progress.possessiveSolved.length >= POSSESSIVE_MISSIONS.length
            },
            {
                id: 'builder', num: '3', icon: '🧩',
                title: 'Sentence Builder', sub: '"This is her book / your pen"',
                stat: `${progress.builderSolved.length}/${BUILDER_MISSIONS.length}`,
                done: progress.builderSolved.length >= BUILDER_MISSIONS.length
            },
            {
                id: 'bridge', num: '4', icon: '⚡',
                title: 'WHO vs. WHOSE', sub: 'She + her • Fix Mistakes',
                stat: `${progress.bridgeSolved.length}/${BRIDGE_MISSIONS.length}`,
                done: progress.bridgeSolved.length >= BRIDGE_MISSIONS.length
            },
            {
                id: 'exam', num: '5', icon: '🎓',
                title: 'Mastery Exam', sub: '16 Marks & Diploma',
                stat: progress.bestExam > 0 ? `${progress.bestExam}/${EXAM_QUESTIONS.length}` : '0/16',
                done: progress.diplomaEarned
            }
        ];

        return `
            <header class="pa-hero">
                <div class="pa-hero-top">
                    <div class="pa-hero-badge">🎓 Cambridge &amp; Oxford Grade 3 Grammar Studio</div>
                    <button type="button" class="pa-ar-toggle ${state.showArabic ? 'is-on' : ''}" data-pa-action="toggle-arabic">
                        <span>💡</span><span>${state.showArabic ? 'إخفاء الشرح العربي' : 'شرح بالعربي'}</span>
                    </button>
                </div>
                <div class="pa-hero-main">
                    <div>
                        <h2 class="pa-hero-title">Pronoun &amp; Possessive Mastery Academy</h2>
                        <p class="pa-hero-sub">
                            Play through <strong>5 smart levels</strong>: master <strong>I, you, we, they, he, she, it</strong> — then level up to <strong>"This is her book"</strong> and <strong>"This is your pen"</strong>!
                        </p>
                    </div>
                    <div class="pa-mastery-box">
                        <div class="pa-mastery-num">${overallPct}%</div>
                        <div class="pa-mastery-lbl">${progress.diplomaEarned ? '🏅 Certified Champion' : 'Academy Mastery'}</div>
                        <div class="pa-mastery-track"><span style="width:${overallPct}%"></span></div>
                    </div>
                </div>
            </header>

            <nav class="pa-ladder" aria-label="Pronoun Academy Levels">
                ${levels.map(lv => `
                    <button type="button" class="pa-step-btn ${state.level === lv.id ? 'active' : ''} ${lv.done ? 'is-done' : ''}"
                        data-pa-action="set-level" data-pa-val="${lv.id}">
                        <span class="pa-step-top">
                            <span class="pa-step-num">${lv.done ? '✓' : lv.num}</span>
                            <span class="pa-step-ico">${lv.icon}</span>
                            <span class="pa-step-stat">${lv.stat}</span>
                        </span>
                        <strong class="pa-step-title">${lv.title}</strong>
                        <small class="pa-step-sub">${lv.sub}</small>
                    </button>
                `).join('')}
            </nav>
        `;
    }

    /* ── LEVEL 1: INTERACTIVE TWINS EXPLORER + MAGIC NAME SWAP ────────────── */
    function renderLevel1() {
        const fam = getFamily(state.activeFamilyId);
        const mission = SUBJECT_MISSIONS[state.subIdx % SUBJECT_MISSIONS.length];
        const fb = state.subFeedback;

        return `
            <section class="pa-card">
                <div class="pa-sec-head">
                    <div>
                        <span class="pa-kicker">STEP 1A • INTERACTIVE LIVING MIRROR</span>
                        <h3 class="pa-sec-title">Meet the 7 Pronoun Twins (WHO ↔ WHOSE)</h3>
                    </div>
                    <div class="pa-view-pills">
                        <button type="button" class="pa-pill ${state.explorerView === 'both' ? 'active' : ''}" data-pa-action="explorer-view" data-pa-val="both">✨ Twin View</button>
                        <button type="button" class="pa-pill ${state.explorerView === 'who' ? 'active' : ''}" data-pa-action="explorer-view" data-pa-val="who">👤 WHO (Subject)</button>
                        <button type="button" class="pa-pill ${state.explorerView === 'whose' ? 'active' : ''}" data-pa-action="explorer-view" data-pa-val="whose">🎒 WHOSE (Possessive)</button>
                    </div>
                </div>

                <!-- 7 Family Selector Cards -->
                <div class="pa-family-strip">
                    ${FAMILIES.map(f => {
                        const active = f.id === fam.id;
                        const explored = progress.exploredIds.includes(f.id);
                        return `
                            <button type="button" class="pa-fam-chip ${active ? 'active' : ''} ${explored ? 'explored' : ''}"
                                style="--fam-color:${f.color};--fam-soft:${f.soft};--fam-ink:${f.ink};--fam-grad:${f.grad};"
                                data-pa-action="select-family" data-pa-val="${f.id}">
                                <span class="pa-fam-emoji">${f.personEmoji}</span>
                                <span class="pa-fam-pair">
                                    <strong>${f.subject}</strong>
                                    <em>→ ${f.possessive}</em>
                                </span>
                                <span class="pa-fam-short">${f.whoShort}</span>
                            </button>
                        `;
                    }).join('')}
                </div>

                <!-- Spotlight Twin Card -->
                <div class="pa-spotlight" style="--fam-color:${fam.color};--fam-soft:${fam.soft};--fam-ink:${fam.ink};--fam-grad:${fam.grad};">
                    <div class="pa-spot-visual">
                        ${renderSceneSvg(fam.id, state.explorerView !== 'who')}
                        <div class="pa-spot-audio-row">
                            <button type="button" class="pa-audio-btn" data-pa-action="speak"
                                data-pa-text="${escapeHtml(`${fam.subject}. ${fam.subjectSentences[0]} ${fam.possessive}. ${fam.possessiveSentences[0]}`)}">
                                🔊 Listen to "${fam.subject} → ${fam.possessive}"
                            </button>
                            <span class="pa-club-tag">${fam.club} • ${fam.verbBe} / ${fam.verbHave}</span>
                        </div>
                    </div>

                    <div class="pa-spot-columns">
                        ${state.explorerView !== 'whose' ? `
                            <div class="pa-spot-col">
                                <div class="pa-col-badge is-sub">👤 WHO? Subject Pronoun: <strong>${fam.subject}</strong></div>
                                <p class="pa-col-rule">${fam.whoRule}</p>
                                ${state.showArabic ? `<p class="pa-ar-whisper" dir="rtl">💡 ${escapeHtml(fam.arSubject)}</p>` : ''}
                                <div class="pa-replaces-row">
                                    ${fam.replaces.map(r => `<span class="pa-rep-tag">${escapeHtml(r)} = <strong>${fam.subject}</strong></span>`).join('')}
                                </div>
                                <div class="pa-sent-list">
                                    ${fam.subjectSentences.map(s => `
                                        <button type="button" class="pa-sent-btn" data-pa-action="speak" data-pa-text="${escapeHtml(s)}">
                                            <span>${escapeHtml(s)}</span><span aria-hidden="true">🔊</span>
                                        </button>
                                    `).join('')}
                                </div>
                            </div>
                        ` : ''}

                        ${state.explorerView !== 'who' ? `
                            <div class="pa-spot-col is-pos">
                                <div class="pa-col-badge is-pos">🎒 WHOSE? Possessive Word: <strong>${fam.possessive}</strong></div>
                                <p class="pa-col-rule">${fam.whoseRule}</p>
                                ${state.showArabic ? `<p class="pa-ar-whisper" dir="rtl">💡 ${escapeHtml(fam.arPossessive)}</p>` : ''}
                                <div class="pa-formula-box">
                                    <span>${fam.personEmoji} ${fam.subject}</span>
                                    <span>➔</span>
                                    <strong>${fam.possessive} + ${fam.itemName} ${fam.itemEmoji}</strong>
                                </div>
                                <div class="pa-sent-list">
                                    ${fam.possessiveSentences.map(s => `
                                        <button type="button" class="pa-sent-btn is-pos" data-pa-action="speak" data-pa-text="${escapeHtml(s)}">
                                            <span>${escapeHtml(s)}</span><span aria-hidden="true">🔊</span>
                                        </button>
                                    `).join('')}
                                </div>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </section>

            <!-- STAGE 1B: MAGIC NAME SWAP PLAY ARCADE -->
            <section class="pa-card pa-game-card">
                <div class="pa-sec-head">
                    <div>
                        <span class="pa-kicker">STEP 1B • PLAYFUL TRAINING (ALL 7 PRONOUNS)</span>
                        <h3 class="pa-sec-title">🎮 Magic Name Swap</h3>
                    </div>
                    <div class="pa-progress-pill">
                        Round <strong>${state.subIdx + 1}</strong> / ${SUBJECT_MISSIONS.length} • ⭐ Solved: <strong>${progress.subjectSolved.length}</strong>
                    </div>
                </div>

                <div class="pa-mission-stage">
                    <div class="pa-mission-emoji">${mission.emoji}</div>
                    <div class="pa-mission-cue">${escapeHtml(mission.speakerCue)}</div>
                    <div class="pa-swap-target">Replace: <strong>"${escapeHtml(mission.highlighted)}"</strong></div>
                    <div class="pa-sentence-frame">
                        ${escapeHtml(mission.before)}
                        <span class="pa-blank ${fb && fb.ok ? 'is-filled' : ''}">${fb && fb.ok ? (mission.before ? mission.correct.toLowerCase() : mission.correct) : '_____'}</span>
                        ${escapeHtml(mission.after)}
                    </div>
                    ${state.showArabic ? `<div class="pa-ar-whisper center" dir="rtl">💡 ${escapeHtml(mission.arHint)}</div>` : ''}
                </div>

                <div class="pa-choice-row-7">
                    ${FAMILIES.map(f => {
                        let cls = '';
                        if (fb && fb.picked.toLowerCase() === f.subject.toLowerCase()) {
                            cls = fb.ok ? 'is-correct' : 'is-wrong';
                        }
                        return `
                            <button type="button" class="pa-choice-btn ${cls}" style="--fam-color:${f.color};--fam-soft:${f.soft};--fam-ink:${f.ink};"
                                data-pa-action="answer-subject" data-pa-val="${f.subject}">
                                <span class="pa-choice-ico">${f.personEmoji}</span>
                                <strong>${f.subject}</strong>
                            </button>
                        `;
                    }).join('')}
                </div>

                ${fb ? `
                    <div class="pa-feedback ${fb.ok ? 'ok' : 'warn'}">
                        <div class="pa-fb-body">
                            <strong>${fb.ok ? '🎉 Awesome!' : '💡 Try again!'}</strong>
                            <span>${escapeHtml(fb.ok ? `${fb.fullSentence} — ${fb.explain}` : `Look closely at "${mission.highlighted}" (${mission.speakerCue}). ${mission.explain}`)}</span>
                        </div>
                        <div class="pa-fb-actions">
                            ${fb.ok ? `
                                <button type="button" class="pa-mini-audio" data-pa-action="speak" data-pa-text="${escapeHtml(fb.fullSentence)}">🔊 Hear it</button>
                                <button type="button" class="pa-next-btn" data-pa-action="next-subject">Next Round ➔</button>
                            ` : ''}
                        </div>
                    </div>
                ` : ''}

                <div class="pa-game-foot">
                    <button type="button" class="pa-ghost-btn" data-pa-action="reset-subject">🔄 Restart Level 1</button>
                    <button type="button" class="pa-levelup-btn" data-pa-action="set-level" data-pa-val="possessive">
                        🚀 Level Up to Level 2: Possessive Lab (her book / your pen) ➔
                    </button>
                </div>
            </section>
        `;
    }

    /* ── LEVEL 2: LOST & FOUND OWNERSHIP LAB (MY/YOUR/HIS/HER/ITS/OUR/THEIR) */
    function renderLevel2() {
        const m = POSSESSIVE_MISSIONS[state.posIdx % POSSESSIVE_MISSIONS.length];
        const fam = getFamily(m.familyId);
        const fb = state.posFeedback;

        return `
            <!-- Quick Color-Coded Twin Cheat Strip -->
            <section class="pa-cheat-strip" aria-label="Quick Possessive Twin Guide">
                ${FAMILIES.map(f => `
                    <button type="button" class="pa-cheat-pill" style="--fam-color:${f.color};--fam-soft:${f.soft};--fam-ink:${f.ink};"
                        data-pa-action="speak" data-pa-text="${escapeHtml(`${f.subject}, ${f.possessive}. ${f.possessiveSentences[0]}`)}">
                        <span>${f.personEmoji}</span>
                        <span>${f.subject}</span>
                        <span class="pa-cheat-arrow">➔</span>
                        <strong>${f.possessive}</strong>
                    </button>
                `).join('')}
            </section>

            <section class="pa-card pa-game-card">
                <div class="pa-sec-head">
                    <div>
                        <span class="pa-kicker">LEVEL 2 • LOST &amp; FOUND CLASSROOM LAB</span>
                        <h3 class="pa-sec-title">🎒 Whose Item Is This? ("This is her book / your pen")</h3>
                    </div>
                    <div class="pa-progress-pill">
                        Item <strong>${state.posIdx + 1}</strong> / ${POSSESSIVE_MISSIONS.length} • ⭐ Solved: <strong>${progress.possessiveSolved.length}</strong>
                    </div>
                </div>

                <div class="pa-lost-stage" style="--fam-color:${fam.color};--fam-soft:${fam.soft};--fam-ink:${fam.ink};">
                    <div class="pa-lost-badges">
                        <span class="pa-owner-chip">Owner: <strong>${escapeHtml(m.ownerBadge)}</strong></span>
                        <span class="pa-item-bubble">${m.itemEmoji}</span>
                    </div>
                    <p class="pa-lost-story">${escapeHtml(m.sceneText)}</p>

                    <div class="pa-sentence-frame is-large">
                        ${escapeHtml(m.before)}
                        <span class="pa-blank ${fb && fb.ok ? 'is-filled' : ''}">${fb && fb.ok ? m.correct : '_____'}</span>
                        ${escapeHtml(m.after)}
                    </div>

                    ${state.showArabic ? `<div class="pa-ar-whisper center" dir="rtl">💡 ${escapeHtml(m.arHint)}</div>` : ''}
                </div>

                <div class="pa-choice-row-7">
                    ${FAMILIES.map(f => {
                        let cls = '';
                        if (fb && fb.picked === f.possessive) {
                            cls = fb.ok ? 'is-correct' : 'is-wrong';
                        }
                        return `
                            <button type="button" class="pa-choice-btn is-pos-choice ${cls}"
                                style="--fam-color:${f.color};--fam-soft:${f.soft};--fam-ink:${f.ink};"
                                data-pa-action="answer-possessive" data-pa-val="${f.possessive}">
                                <span class="pa-choice-sub">${f.subject} ➔</span>
                                <strong>${f.possessive}</strong>
                            </button>
                        `;
                    }).join('')}
                </div>

                ${fb ? `
                    <div class="pa-feedback ${fb.ok ? 'ok' : 'warn'}">
                        <div class="pa-fb-body">
                            <strong>${fb.ok ? `🌟 Spot On! "${fb.fullSentence}"` : '🤔 Check the Owner!'}</strong>
                            <span>${escapeHtml(fb.ok
                                ? `Magic Bridge: ${fb.bridgeText} — belongs to ${m.ownerBadge}!`
                                : `The owner is ${m.ownerBadge}. Which possessive twin matches "${fam.subject}"?`)}</span>
                        </div>
                        <div class="pa-fb-actions">
                            ${fb.ok ? `
                                <button type="button" class="pa-mini-audio" data-pa-action="speak" data-pa-text="${escapeHtml(fb.fullSentence)}">🔊 Listen</button>
                                <button type="button" class="pa-next-btn" data-pa-action="next-possessive">Next Item ➔</button>
                            ` : ''}
                        </div>
                    </div>
                ` : ''}

                <div class="pa-game-foot">
                    <button type="button" class="pa-ghost-btn" data-pa-action="reset-possessive">🔄 Restart Level 2</button>
                    <button type="button" class="pa-levelup-btn" data-pa-action="set-level" data-pa-val="builder">
                        🚀 Next: Level 3 Sentence Builder Studio ➔
                    </button>
                </div>
            </section>
        `;
    }

    /* ── LEVEL 3: SENTENCE BUILDER STUDIO ("THIS IS HER BOOK / YOUR PEN") ── */
    function renderLevel3() {
        const m = BUILDER_MISSIONS[state.bldIdx % BUILDER_MISSIONS.length];
        const fam = getFamily(m.familyId);
        const fb = state.bldFeedback;
        const placedWords = state.bldPlaced.map(idx => m.tiles[idx]);

        return `
            <section class="pa-card pa-game-card">
                <div class="pa-sec-head">
                    <div>
                        <span class="pa-kicker">LEVEL 3 • CAMBRIDGE SENTENCE BUILDER STUDIO</span>
                        <h3 class="pa-sec-title">🧩 Build the Ownership Sentence (Avoid the Trap Word!)</h3>
                    </div>
                    <div class="pa-progress-pill">
                        Mission <strong>${state.bldIdx + 1}</strong> / ${BUILDER_MISSIONS.length} • ⭐ Built: <strong>${progress.builderSolved.length}</strong>
                    </div>
                </div>

                <div class="pa-builder-prompt" style="--fam-color:${fam.color};--fam-soft:${fam.soft};--fam-ink:${fam.ink};">
                    <div class="pa-builder-ico">${m.emoji}</div>
                    <div>
                        <div class="pa-builder-hint">${escapeHtml(m.prompt)}</div>
                        <div class="pa-builder-sub">Tap <strong>${m.target.length} words</strong> in order — 1 extra word is a trick trap!</div>
                        ${state.showArabic ? `<div class="pa-ar-whisper" dir="rtl">💡 ${escapeHtml(m.arHint)}</div>` : ''}
                    </div>
                </div>

                <!-- Answer Tray -->
                <div class="pa-tray" aria-label="Your sentence">
                    ${placedWords.length === 0
                        ? `<span class="pa-tray-placeholder">Tap the word tiles below to build your sentence here...</span>`
                        : state.bldPlaced.map((tileIdx, slotIdx) => `
                            <button type="button" class="pa-placed-tile" data-pa-action="bld-remove" data-pa-val="${slotIdx}">
                                ${escapeHtml(m.tiles[tileIdx])} <span class="pa-tile-x">×</span>
                            </button>
                        `).join('')}
                </div>

                <!-- Word Tile Bank -->
                <div class="pa-tile-bank">
                    ${m.tiles.map((word, idx) => {
                        const used = state.bldPlaced.includes(idx);
                        return `
                            <button type="button" class="pa-bank-tile ${used ? 'is-used' : ''}"
                                ${used ? 'disabled' : ''}
                                data-pa-action="bld-pick" data-pa-val="${idx}">
                                ${escapeHtml(word)}
                            </button>
                        `;
                    }).join('')}
                </div>

                <div class="pa-builder-controls">
                    <button type="button" class="pa-ghost-btn" data-pa-action="bld-clear">🧹 Clear</button>
                    <button type="button" class="pa-check-btn" data-pa-action="bld-check" ${placedWords.length === 0 ? 'disabled' : ''}>
                        ✅ Check My Sentence
                    </button>
                </div>

                ${fb ? `
                    <div class="pa-feedback ${fb.ok ? 'ok' : 'warn'}">
                        <div class="pa-fb-body">
                            <strong>${fb.ok ? '🎉 Perfect Grammar!' : '💡 Helpful Coach Tip'}</strong>
                            <span>${escapeHtml(fb.message)}</span>
                        </div>
                        <div class="pa-fb-actions">
                            ${fb.ok ? `
                                <button type="button" class="pa-mini-audio" data-pa-action="speak" data-pa-text="${escapeHtml(fb.sentence)}">🔊 Listen</button>
                                <button type="button" class="pa-next-btn" data-pa-action="next-builder">Next Mission ➔</button>
                            ` : ''}
                        </div>
                    </div>
                ` : ''}

                <div class="pa-game-foot">
                    <button type="button" class="pa-ghost-btn" data-pa-action="reset-builder">🔄 Restart Level 3</button>
                    <button type="button" class="pa-levelup-btn" data-pa-action="set-level" data-pa-val="bridge">
                        🚀 Next: Level 4 WHO vs. WHOSE Challenge ➔
                    </button>
                </div>
            </section>
        `;
    }

    /* ── LEVEL 4: TWIN-BRIDGE BOSS (WHO vs. WHOSE + MISTAKE DETECTIVE) ───── */
    function renderLevel4() {
        const m = BRIDGE_MISSIONS[state.brIdx % BRIDGE_MISSIONS.length];
        const fam = getFamily(m.familyId);
        const fb = state.brFeedback;

        if (m.kind === 'pair') {
            return `
                <section class="pa-card pa-game-card">
                    <div class="pa-sec-head">
                        <div>
                            <span class="pa-kicker">LEVEL 4 • TWIN-BRIDGE BOSS (TWO-STEP STORY)</span>
                            <h3 class="pa-sec-title">⚡ Choose WHO (Subject) + WHOSE (Possessive)!</h3>
                        </div>
                        <div class="pa-progress-pill">
                            Challenge <strong>${state.brIdx + 1}</strong> / ${BRIDGE_MISSIONS.length} • ⭐ Solved: <strong>${progress.bridgeSolved.length}</strong>
                        </div>
                    </div>

                    <div class="pa-bridge-stage" style="--fam-color:${fam.color};--fam-soft:${fam.soft};--fam-ink:${fam.ink};">
                        <div class="pa-mission-emoji">${m.emoji}</div>
                        <div class="pa-mission-cue">${escapeHtml(m.clue)}</div>
                        <div class="pa-bridge-story">
                            <span class="pa-bridge-line">
                                ${escapeHtml(m.s1Before)}
                                <span class="pa-blank ${state.brPickSub ? 'is-picked' : ''} ${fb && fb.ok ? 'is-filled' : ''}">${state.brPickSub || '① WHO?'}</span>
                                ${escapeHtml(m.s1After)}
                            </span>
                            <span class="pa-bridge-line">
                                ${escapeHtml(m.s2Before)}
                                <span class="pa-blank is-pos-blank ${state.brPickPos ? 'is-picked' : ''} ${fb && fb.ok ? 'is-filled' : ''}">${state.brPickPos || '② WHOSE?'}</span>
                                ${escapeHtml(m.s2After)}
                            </span>
                        </div>
                        ${state.showArabic ? `<div class="pa-ar-whisper center" dir="rtl">💡 ${escapeHtml(m.arHint)}</div>` : ''}
                    </div>

                    <div class="pa-bridge-pickers">
                        <div class="pa-picker-box">
                            <div class="pa-picker-lbl">① Pick Subject Pronoun (WHO?):</div>
                            <div class="pa-picker-row">
                                ${m.subjectOptions.map(opt => `
                                    <button type="button" class="pa-opt-chip ${state.brPickSub === opt ? 'selected' : ''}"
                                        data-pa-action="br-pick-sub" data-pa-val="${opt}">${opt}</button>
                                `).join('')}
                            </div>
                        </div>

                        <div class="pa-picker-box is-pos">
                            <div class="pa-picker-lbl">② Pick Possessive Word (WHOSE?):</div>
                            <div class="pa-picker-row">
                                ${m.possessiveOptions.map(opt => `
                                    <button type="button" class="pa-opt-chip is-pos ${state.brPickPos === opt ? 'selected' : ''}"
                                        data-pa-action="br-pick-pos" data-pa-val="${opt}">${opt}</button>
                                `).join('')}
                            </div>
                        </div>
                    </div>

                    <div class="pa-builder-controls">
                        <button type="button" class="pa-check-btn" data-pa-action="br-check-pair" ${(!state.brPickSub || !state.brPickPos) ? 'disabled' : ''}>
                            ⚡ Check Both Answers
                        </button>
                    </div>

                    ${fb ? `
                        <div class="pa-feedback ${fb.ok ? 'ok' : 'warn'}">
                            <div class="pa-fb-body">
                                <strong>${fb.ok ? `🏆 Masterful! "${fb.fullStory}"` : '💡 Almost! Check both blanks:'}</strong>
                                <span>${escapeHtml(fb.ok
                                    ? `You mastered the twin pair: ${m.correctSubject} ➔ ${m.correctPossessive}!`
                                    : `${fb.subOk ? '① Subject is right ✓' : `① Subject needs "${m.correctSubject}" (WHO)`} • ${fb.posOk ? '② Possessive is right ✓' : `② Ownership needs "${m.correctPossessive}" (WHOSE)`}`)}</span>
                            </div>
                            <div class="pa-fb-actions">
                                ${fb.ok ? `
                                    <button type="button" class="pa-mini-audio" data-pa-action="speak" data-pa-text="${escapeHtml(fb.fullStory)}">🔊 Listen</button>
                                    <button type="button" class="pa-next-btn" data-pa-action="next-bridge">Next Challenge ➔</button>
                                ` : ''}
                            </div>
                        </div>
                    ` : ''}

                    <div class="pa-game-foot">
                        <button type="button" class="pa-ghost-btn" data-pa-action="reset-bridge">🔄 Restart Level 4</button>
                        <button type="button" class="pa-levelup-btn" data-pa-action="set-level" data-pa-val="exam">
                            🎓 Take Level 5 Formal Mastery Exam (16 Marks) ➔
                        </button>
                    </div>
                </section>
            `;
        }

        // Kind === 'fix' (Spot-the-Mistake Detective!)
        return `
            <section class="pa-card pa-game-card">
                <div class="pa-sec-head">
                    <div>
                        <span class="pa-kicker">LEVEL 4 • MISTAKE DETECTIVE</span>
                        <h3 class="pa-sec-title">🔍 Fix the Silly Grammar Mistake!</h3>
                    </div>
                    <div class="pa-progress-pill">
                        Challenge <strong>${state.brIdx + 1}</strong> / ${BRIDGE_MISSIONS.length} • ⭐ Solved: <strong>${progress.bridgeSolved.length}</strong>
                    </div>
                </div>

                <div class="pa-bridge-stage is-fix">
                    <div class="pa-mission-emoji">${m.emoji}</div>
                    <div class="pa-mission-cue">${escapeHtml(m.clue)}</div>
                    <div class="pa-sentence-frame is-large">
                        ${escapeHtml(m.sentenceBefore)}
                        ${fb && fb.ok
                            ? `<span class="pa-fixed-pill">✓ ${escapeHtml(m.correct)}</span>`
                            : `<span class="pa-wrong-pill">${escapeHtml(m.wrongWord)}</span>`}
                        ${escapeHtml(m.sentenceAfter)}
                    </div>
                    ${state.showArabic ? `<div class="pa-ar-whisper center" dir="rtl">💡 ${escapeHtml(m.arHint)}</div>` : ''}
                </div>

                <div class="pa-fix-options">
                    ${m.options.map(opt => {
                        let cls = '';
                        if (fb && fb.picked === opt) cls = fb.ok ? 'is-correct' : 'is-wrong';
                        return `
                            <button type="button" class="pa-fix-btn ${cls}" data-pa-action="br-pick-fix" data-pa-val="${opt}">
                                ${escapeHtml(opt)}
                            </button>
                        `;
                    }).join('')}
                </div>

                ${fb ? `
                    <div class="pa-feedback ${fb.ok ? 'ok' : 'warn'}">
                        <div class="pa-fb-body">
                            <strong>${fb.ok ? `🌟 Fixed! "${fb.fixedSentence}"` : '🔎 Look closer, Detective!'}</strong>
                            <span>${escapeHtml(fb.explain)}</span>
                        </div>
                        <div class="pa-fb-actions">
                            ${fb.ok ? `
                                <button type="button" class="pa-mini-audio" data-pa-action="speak" data-pa-text="${escapeHtml(fb.fixedSentence)}">🔊 Listen</button>
                                <button type="button" class="pa-next-btn" data-pa-action="next-bridge">Next Challenge ➔</button>
                            ` : ''}
                        </div>
                    </div>
                ` : ''}

                <div class="pa-game-foot">
                    <button type="button" class="pa-ghost-btn" data-pa-action="reset-bridge">🔄 Restart Level 4</button>
                    <button type="button" class="pa-levelup-btn" data-pa-action="set-level" data-pa-val="exam">
                        🎓 Take Level 5 Formal Mastery Exam (16 Marks) ➔
                    </button>
                </div>
            </section>
        `;
    }

    /* ── LEVEL 5: FORMAL 16-MARK EXAM + 4-DOMAIN REPORT CARD & DIPLOMA ───── */
    function renderLevel5() {
        if (state.examResult) {
            const r = state.examResult;
            return `
                <section class="pa-card pa-report-card">
                    <div class="pa-report-head ${r.passed ? 'is-passed' : ''}">
                        <div class="pa-report-medal">${r.passed ? '🏆' : '🌱'}</div>
                        <div>
                            <div class="pa-kicker">OFFICIAL CAMBRIDGE-STYLE DIAGNOSTIC REPORT</div>
                            <h3 class="pa-report-title">${escapeHtml(r.gradeLabel)}</h3>
                            <p class="pa-report-sub">Score: <strong>${r.score} / ${r.total}</strong> (${r.pct}%) • Best Record: <strong>${progress.bestExam} / ${r.total}</strong></p>
                        </div>
                    </div>

                    ${r.passed ? `
                        <div class="pa-diploma-banner">
                            <div class="pa-dip-crest">🎓✨</div>
                            <div>
                                <h4>Pronoun &amp; Possessive Mastery Diploma</h4>
                                <p>Awarded to <strong>Mirna</strong> for mastering <em>I, you, we, they, he, she, it</em> and <em>my, your, our, their, his, her, its</em> with <strong>${r.score}/${r.total}</strong>!</p>
                            </div>
                        </div>
                    ` : ''}

                    <div class="pa-domains-grid">
                        ${EXAM_DOMAINS.map(d => {
                            const ds = r.domainScores[d.id] || { correct: 0, total: 4 };
                            const dpct = ds.total ? Math.round((ds.correct / ds.total) * 100) : 0;
                            return `
                                <div class="pa-domain-box ${dpct === 100 ? 'is-perfect' : ''}">
                                    <div class="pa-dom-top">
                                        <span>${d.icon} <strong>${d.title}</strong></span>
                                        <span class="pa-dom-score">${ds.correct} / ${ds.total}</span>
                                    </div>
                                    ${state.showArabic ? `<div class="pa-dom-ar" dir="rtl">${d.ar}</div>` : ''}
                                    <div class="pa-dom-track"><span style="width:${dpct}%"></span></div>
                                </div>
                            `;
                        }).join('')}
                    </div>

                    ${r.mistakes.length > 0 ? `
                        <div class="pa-mistakes-box">
                            <h4>📖 Let's Review Your Mistakes (${r.mistakes.length})</h4>
                            <div class="pa-mistakes-list">
                                ${r.mistakes.map(ms => `
                                    <div class="pa-mistake-row">
                                        <div class="pa-ms-q">${escapeHtml(ms.prompt)}</div>
                                        <div class="pa-ms-diff">
                                            <span class="pa-ms-yours">Your answer: ${escapeHtml(ms.userAnswer)}</span>
                                            <span class="pa-ms-right">✓ Correct: <strong>${escapeHtml(ms.correct)}</strong></span>
                                        </div>
                                        <div class="pa-ms-exp">${escapeHtml(ms.explain)}</div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    ` : `
                        <div class="pa-perfect-note">🌟 Zero mistakes! Every single Pronoun &amp; Possessive rule is 100% mastered!</div>
                    `}

                    <div class="pa-game-foot">
                        <button type="button" class="pa-next-btn" data-pa-action="exam-retake">🔄 Retake Mastery Exam</button>
                        <button type="button" class="pa-ghost-btn" data-pa-action="set-level" data-pa-val="explore">↩️ Back to Level 1</button>
                    </div>
                </section>
            `;
        }

        const q = EXAM_QUESTIONS[state.examIdx % EXAM_QUESTIONS.length];
        const answeredCount = Object.keys(state.examAnswers).length;
        const selected = state.examAnswers[q.id] || null;
        const domObj = EXAM_DOMAINS.find(d => d.id === q.domain) || EXAM_DOMAINS[0];

        return `
            <section class="pa-card pa-exam-card">
                <div class="pa-sec-head">
                    <div>
                        <span class="pa-kicker">LEVEL 5 • FORMAL MASTERY EXAM (16 QUESTIONS)</span>
                        <h3 class="pa-sec-title">🎓 Pronoun &amp; Possessive Official Check</h3>
                    </div>
                    <div class="pa-progress-pill">
                        Answered: <strong>${answeredCount}</strong> / ${EXAM_QUESTIONS.length}
                    </div>
                </div>

                <!-- Question Number Navigator -->
                <div class="pa-exam-dots">
                    ${EXAM_QUESTIONS.map((item, idx) => {
                        const isCur = idx === state.examIdx;
                        const isAns = Boolean(state.examAnswers[item.id]);
                        return `
                            <button type="button" class="pa-exam-dot ${isCur ? 'current' : ''} ${isAns ? 'answered' : ''}"
                                data-pa-action="exam-jump" data-pa-val="${idx}">${idx + 1}</button>
                        `;
                    }).join('')}
                </div>

                <div class="pa-exam-stage">
                    <div class="pa-exam-domain-pill">${domObj.icon} ${domObj.title} • Q${state.examIdx + 1} of ${EXAM_QUESTIONS.length}</div>
                    <div class="pa-mission-emoji">${q.emoji}</div>
                    <div class="pa-exam-prompt">${escapeHtml(q.prompt)}</div>
                </div>

                <div class="pa-exam-options">
                    ${q.options.map(opt => `
                        <button type="button" class="pa-exam-opt ${selected === opt ? 'selected' : ''}"
                            data-pa-action="exam-pick" data-pa-val="${escapeHtml(opt)}">
                            ${escapeHtml(opt)}
                        </button>
                    `).join('')}
                </div>

                <div class="pa-exam-nav">
                    <button type="button" class="pa-ghost-btn" data-pa-action="exam-prev" ${state.examIdx === 0 ? 'disabled' : ''}>← Previous</button>
                    ${state.examIdx < EXAM_QUESTIONS.length - 1
                        ? `<button type="button" class="pa-next-btn" data-pa-action="exam-next">Next Question ➔</button>`
                        : `<button type="button" class="pa-submit-exam-btn" data-pa-action="exam-submit" ${answeredCount < EXAM_QUESTIONS.length ? 'disabled' : ''}>
                                🏆 Finish &amp; Grade Exam (${answeredCount}/${EXAM_QUESTIONS.length})
                           </button>`}
                </div>
            </section>
        `;
    }

    function renderMarkup() {
        let body = '';
        if (state.level === 'possessive') body = renderLevel2();
        else if (state.level === 'builder') body = renderLevel3();
        else if (state.level === 'bridge') body = renderLevel4();
        else if (state.level === 'exam') body = renderLevel5();
        else body = renderLevel1();

        return `
            <div class="pa-root" dir="ltr">
                ${renderHeaderAndLadder()}
                <div class="pa-stage-wrap">${body}</div>
            </div>
        `;
    }

    function rerender() {
        if (!mountEl) return;
        mountEl.innerHTML = renderMarkup();
    }

    /* ── 11. DELEGATED INTERACTION CONTROLLER ────────────────────────────── */
    function handleClick(ev) {
        const el = ev.target.closest('[data-pa-action]');
        if (!el) return;
        const action = el.getAttribute('data-pa-action');
        const val = el.getAttribute('data-pa-val');

        if (action === 'speak') {
            speakEn(el.getAttribute('data-pa-text') || '');
            return;
        }
        if (action === 'toggle-arabic') {
            state.showArabic = !state.showArabic;
            rerender();
            return;
        }
        if (action === 'set-level') {
            if (['explore', 'possessive', 'builder', 'bridge', 'exam'].includes(val)) {
                state.level = val;
                rerender();
            }
            return;
        }
        if (action === 'explorer-view') {
            state.explorerView = val || 'both';
            rerender();
            return;
        }
        if (action === 'select-family') {
            const fam = getFamily(val);
            state.activeFamilyId = fam.id;
            if (!progress.exploredIds.includes(fam.id)) {
                progress.exploredIds.push(fam.id);
                saveProgress();
            }
            speakEn(`${fam.subject}. ${fam.possessive}. ${fam.possessiveSentences[0]}`);
            rerender();
            return;
        }

        // Level 1B: Subject Swap
        if (action === 'answer-subject') {
            const m = SUBJECT_MISSIONS[state.subIdx % SUBJECT_MISSIONS.length];
            const res = validateSubjectChoice(m.id, val);
            state.subFeedback = res;
            if (res.ok) {
                if (!progress.subjectSolved.includes(m.id)) {
                    progress.subjectSolved.push(m.id);
                    saveProgress();
                    awardStars(2);
                }
                speakEn(res.fullSentence);
            }
            rerender();
            return;
        }
        if (action === 'next-subject') {
            state.subIdx = (state.subIdx + 1) % SUBJECT_MISSIONS.length;
            state.subFeedback = null;
            rerender();
            return;
        }
        if (action === 'reset-subject') {
            state.subIdx = 0;
            state.subFeedback = null;
            rerender();
            return;
        }

        // Level 2: Possessive Lab
        if (action === 'answer-possessive') {
            const m = POSSESSIVE_MISSIONS[state.posIdx % POSSESSIVE_MISSIONS.length];
            const res = validatePossessiveChoice(m.id, val);
            state.posFeedback = res;
            if (res.ok) {
                if (!progress.possessiveSolved.includes(m.id)) {
                    progress.possessiveSolved.push(m.id);
                    saveProgress();
                    awardStars(2);
                }
                speakEn(res.fullSentence);
            }
            rerender();
            return;
        }
        if (action === 'next-possessive') {
            state.posIdx = (state.posIdx + 1) % POSSESSIVE_MISSIONS.length;
            state.posFeedback = null;
            rerender();
            return;
        }
        if (action === 'reset-possessive') {
            state.posIdx = 0;
            state.posFeedback = null;
            rerender();
            return;
        }

        // Level 3: Sentence Builder
        if (action === 'bld-pick') {
            const idx = Number(val);
            if (!state.bldPlaced.includes(idx)) {
                state.bldPlaced = [...state.bldPlaced, idx];
                state.bldFeedback = null;
                rerender();
            }
            return;
        }
        if (action === 'bld-remove') {
            const slotIdx = Number(val);
            state.bldPlaced = state.bldPlaced.filter((_, i) => i !== slotIdx);
            state.bldFeedback = null;
            rerender();
            return;
        }
        if (action === 'bld-clear') {
            state.bldPlaced = [];
            state.bldFeedback = null;
            rerender();
            return;
        }
        if (action === 'bld-check') {
            const m = BUILDER_MISSIONS[state.bldIdx % BUILDER_MISSIONS.length];
            const words = state.bldPlaced.map(i => m.tiles[i]);
            const res = validateBuilderSentence(m.id, words);
            state.bldFeedback = res;
            if (res.ok) {
                if (!progress.builderSolved.includes(m.id)) {
                    progress.builderSolved.push(m.id);
                    saveProgress();
                    awardStars(3);
                }
                speakEn(res.sentence);
            }
            rerender();
            return;
        }
        if (action === 'next-builder') {
            state.bldIdx = (state.bldIdx + 1) % BUILDER_MISSIONS.length;
            state.bldPlaced = [];
            state.bldFeedback = null;
            rerender();
            return;
        }
        if (action === 'reset-builder') {
            state.bldIdx = 0;
            state.bldPlaced = [];
            state.bldFeedback = null;
            rerender();
            return;
        }

        // Level 4: Twin-Bridge Boss
        if (action === 'br-pick-sub') {
            state.brPickSub = val;
            state.brFeedback = null;
            rerender();
            return;
        }
        if (action === 'br-pick-pos') {
            state.brPickPos = val;
            state.brFeedback = null;
            rerender();
            return;
        }
        if (action === 'br-check-pair') {
            const m = BRIDGE_MISSIONS[state.brIdx % BRIDGE_MISSIONS.length];
            const res = validateBridgeMission(m.id, { subject: state.brPickSub, possessive: state.brPickPos });
            state.brFeedback = res;
            if (res.ok) {
                if (!progress.bridgeSolved.includes(m.id)) {
                    progress.bridgeSolved.push(m.id);
                    saveProgress();
                    awardStars(3);
                }
                speakEn(res.fullStory);
            }
            rerender();
            return;
        }
        if (action === 'br-pick-fix') {
            const m = BRIDGE_MISSIONS[state.brIdx % BRIDGE_MISSIONS.length];
            const res = validateBridgeMission(m.id, { fix: val });
            state.brFeedback = { ...res, picked: val };
            if (res.ok) {
                if (!progress.bridgeSolved.includes(m.id)) {
                    progress.bridgeSolved.push(m.id);
                    saveProgress();
                    awardStars(3);
                }
                speakEn(res.fixedSentence);
            }
            rerender();
            return;
        }
        if (action === 'next-bridge') {
            state.brIdx = (state.brIdx + 1) % BRIDGE_MISSIONS.length;
            state.brPickSub = null;
            state.brPickPos = null;
            state.brFeedback = null;
            rerender();
            return;
        }
        if (action === 'reset-bridge') {
            state.brIdx = 0;
            state.brPickSub = null;
            state.brPickPos = null;
            state.brFeedback = null;
            rerender();
            return;
        }

        // Level 5: Formal Exam
        if (action === 'exam-jump') {
            state.examIdx = Math.max(0, Math.min(EXAM_QUESTIONS.length - 1, Number(val) || 0));
            rerender();
            return;
        }
        if (action === 'exam-pick') {
            const q = EXAM_QUESTIONS[state.examIdx % EXAM_QUESTIONS.length];
            state.examAnswers[q.id] = val;
            rerender();
            return;
        }
        if (action === 'exam-prev') {
            state.examIdx = Math.max(0, state.examIdx - 1);
            rerender();
            return;
        }
        if (action === 'exam-next') {
            state.examIdx = Math.min(EXAM_QUESTIONS.length - 1, state.examIdx + 1);
            rerender();
            return;
        }
        if (action === 'exam-submit') {
            const result = gradeExam(state.examAnswers);
            state.examResult = result;
            progress.examAttempts += 1;
            if (result.score > progress.bestExam) progress.bestExam = result.score;
            if (result.passed) {
                progress.diplomaEarned = true;
                awardStars(10);
                if (typeof Utils !== 'undefined' && typeof Utils.triggerConfetti === 'function') {
                    Utils.triggerConfetti();
                }
            }
            saveProgress();
            rerender();
            return;
        }
        if (action === 'exam-retake') {
            state.examIdx = 0;
            state.examAnswers = {};
            state.examResult = null;
            rerender();
        }
    }

    function mount(containerEl, opts = {}) {
        mountEl = containerEl;
        callbacks = opts || {};
        loadProgress();
        if (!mountEl) return;
        if (!mountEl.dataset.paBound) {
            mountEl.addEventListener('click', handleClick);
            mountEl.dataset.paBound = '1';
        }
        rerender();
    }

    function setLevel(levelName) {
        if (['explore', 'possessive', 'builder', 'bridge', 'exam'].includes(levelName)) {
            state.level = levelName;
            rerender();
        }
    }

    function cleanup() {
        mountEl = null;
    }

    return {
        STORAGE_KEY,
        FAMILIES,
        SUBJECT_MISSIONS,
        POSSESSIVE_MISSIONS,
        BUILDER_MISSIONS,
        BRIDGE_MISSIONS,
        EXAM_DOMAINS,
        EXAM_QUESTIONS,
        getFamily,
        cleanProgress,
        validateSubjectChoice,
        validatePossessiveChoice,
        validateBuilderSentence,
        validateBridgeMission,
        gradeExam,
        renderMarkup,
        mount,
        setLevel,
        cleanup,
        getState: () => ({ ...state, progress: { ...progress } })
    };
})();

if (typeof window !== 'undefined') {
    window.PronounAcademy = PronounAcademy;
}
