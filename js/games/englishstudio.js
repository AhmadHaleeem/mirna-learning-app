/**
 * Mirna's English Champions Studio (استوديو أبطال الإنجليزية لميرنا) 🇬🇧✨
 * Creative, highly engaging visual explanation and interactive game for Grade 3:
 * - Module 1: The Magic 'S' Rule (Have Got vs. Has Got)
 * - Module 2: The Secret Clue Detective (Read & Match Q5)
 * - Module 3: The Interactive Exam Simulator (Hands-on Practice with Audio & Confetti)
 */

const EnglishStudio = (() => {
    const escAttr = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const pendingTimers = new Set();
    function scheduleTimer(fn, ms) {
        const id = setTimeout(() => {
            pendingTimers.delete(id);
            fn();
        }, ms);
        pendingTimers.add(id);
        return id;
    }
    function clearAllPendingTimers() {
        pendingTimers.forEach(id => clearTimeout(id));
        pendingTimers.clear();
    }
    // ── 1. AUDIO & SOUND ENGINE ──────────────────────────────────────────
    class EnglishAudioEngine {
        constructor() {
            this.ctx = null;
            this.speechRate = 0.85; // Pleasant, calm speed for Grade 3 kids
            this.englishVoice = null;
            this.initVoices();
        }

        initContext() {
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) this.ctx = new AudioCtx();
            }
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
        }

        initVoices() {
            if (!('speechSynthesis' in window)) return;
            const updateVoice = () => {
                const voices = window.speechSynthesis.getVoices();
                // Prefer British or American clear voice
                this.englishVoice = voices.find(v => v.lang === 'en-GB') ||
                                    voices.find(v => v.lang === 'en-US') ||
                                    voices.find(v => v.lang.startsWith('en')) ||
                                    null;
            };
            updateVoice();
            if (typeof window.speechSynthesis.addEventListener === 'function') {
                window.speechSynthesis.addEventListener('voiceschanged', updateVoice);
            }
        }

        speak(text) {
            if (!('speechSynthesis' in window)) return;
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'en-US';
            if (this.englishVoice) utterance.voice = this.englishVoice;
            utterance.rate = this.speechRate;
            utterance.pitch = 1.05;
            window.speechSynthesis.speak(utterance);
        }

        playChime(type) {
            this.initContext();
            if (!this.ctx) return;
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);

            if (type === 'correct') {
                // Happy ascending chord: C5 -> E5 -> G5
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(523.25, now);
                osc.frequency.setValueAtTime(659.25, now + 0.08);
                osc.frequency.setValueAtTime(783.99, now + 0.16);
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
                osc.start(now);
                osc.stop(now + 0.45);
            } else if (type === 'wrong') {
                // Soft double low boop
                osc.type = 'sine';
                osc.frequency.setValueAtTime(260, now);
                osc.frequency.setValueAtTime(200, now + 0.12);
                gain.gain.setValueAtTime(0.18, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
                osc.start(now);
                osc.stop(now + 0.35);
            } else if (type === 'fanfare') {
                // Victorious chime
                const notes = [523.25, 659.25, 783.99, 1046.5];
                notes.forEach((freq, i) => {
                    const subOsc = this.ctx.createOscillator();
                    const subGain = this.ctx.createGain();
                    subOsc.connect(subGain);
                    subGain.connect(this.ctx.destination);
                    subOsc.type = 'triangle';
                    subOsc.frequency.setValueAtTime(freq, now + i * 0.12);
                    subGain.gain.setValueAtTime(0.2, now + i * 0.12);
                    subGain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.5);
                    subOsc.start(now + i * 0.12);
                    subOsc.stop(now + i * 0.12 + 0.5);
                });
            } else {
                // Quick click
                osc.type = 'sine';
                osc.frequency.setValueAtTime(600, now);
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
                osc.start(now);
                osc.stop(now + 0.08);
            }
        }
    }

    const sound = new EnglishAudioEngine();

    // ── 2. STATE & DATA ──────────────────────────────────────────────────
    let domContainer = null;
    let state = {
        activeTab: 'mnahel', // 'mnahel' | 'guide' | 'game' | 'matcher' | 'exam'
        stars: 0,

        // Mnahel Al-Khairat School Exam State (Tomorrow's Exam Simulator)
        mnahel: {
            sectionA: { 1: null, 2: null, 3: null },
            sectionB: { 1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null },
            sectionC: { 1: null, 2: null, 3: null },
            sectionD: { 1: '', 2: '', 3: '', 4: '' },
            sectionF: { 1: null, 2: null },
            sectionG: {
                1: ['', ''],
                2: ['', ''],
                3: ['', ''],
                4: ['', '']
            },
            sectionE: { 1: '', 2: '', 3: '' },
            isGraded: false,
            score: 0,
            showModelAnswers: false,
            feedbackModal: null
        },

        // Game 1 State (Have Got vs Has Got Challenge)
        gameIndex: 0,
        gameScore: 0,
        gameFeedback: '',
        gameFeedbackType: '',
        isAnswered: false,

        // Game 2 State (Detective Matcher)
        matcherSelectedQ: null,
        matcherPairs: {}, // { 'q1': 'd', ... }
        matcherShuffledAnswers: [],
        matcherWrongShake: null,

        // Game 3 State (Exam Simulator)
        examQ4Answers: { 1: null, 2: null, 3: null, 4: null },
        examQ5Answers: { 1: '', 2: '', 3: '', 4: '' },
        examGraded: false,
        examScore: 0,

        // Pronoun Master State
        pronounIndex: 0,
        pronounScore: 0,
        pronounFeedback: null,
        activePronounCard: 'He',

        // Subject Scanner State (Ignore Predicate, Master Subject -> Pronoun -> has/have got)
        scannerIndex: 0,
        scannerStep: 1, // 1: identify pronoun for subject, 2: choose has/have got
        scannerUserPronoun: null,
        scannerUserVerb: null,
        scannerScore: 0,
        // Is vs Are State
        isAre: {
            index: 0,
            score: 0,
            feedback: null,
            activeCard: 'is' // 'is' | 'are' | 'am'
        },

        // Paper Exam & Certificate State
        paperExam: {
            q1: { 1: null, 2: null, 3: null, 4: null, 5: null },
            q2: { 1: null, 2: null, 3: null, 4: null, 5: null },
            q3: { 1: null, 2: null, 3: null, 4: null, 5: null },
            q4: { 1: null, 2: null, 3: null, 4: null, 5: null },
            isGraded: false,
            score: 0,
            showModelAnswers: false,
            showCertificate: false
        },
        showPracticeLab: false,

        showModal: false,
        modalData: null
    };

    // ── MNAHEL AL-KHAIRAT EXAM DATA (GRADE 3) ───────────────────────────
    const MNAHEL_EXAM_DATA = {
        schoolName: 'Mnahel Al-Khairat School',
        grade: 'Grade Three',
        passage: {
            title: "Joe's New School",
            text: "Hello. My name is Joe. I go to a new school. My classroom is upstairs, on the right. There are two laboratories downstairs. I prefer the library. I can read interesting books.",
            lines: [
                { en: "Hello. My name is Joe." },
                { en: "I go to a new school." },
                { en: "My classroom is upstairs, on the right." },
                { en: "There are two laboratories downstairs." },
                { en: "I prefer the library. I can read interesting books." }
            ]
        },
        sectionA: [
            {
                id: 1,
                question: "1- Joe's classroom is downstairs",
                correct: false,
                explanation: "False ❌ — Joe said: 'My classroom is upstairs, on the right' (not downstairs)."
            },
            {
                id: 2,
                question: "2- There is one laboratory",
                correct: false,
                explanation: "False ❌ — The text says: 'There are two laboratories downstairs' (two, not one)."
            },
            {
                id: 3,
                question: "3- Joe prefers the library",
                correct: true,
                explanation: "True ✔️ — Joe said: 'I prefer the library. I can read interesting books.'"
            }
        ],
        sectionB: [
            {
                id: 1,
                prefix: "1. The flowers (",
                options: ["smell", "see"],
                suffix: ") nice.",
                correct: "smell",
                fullSentence: "The flowers smell nice.",
                explanation: "Flowers smell nice (sense of smell).",
                emoji: "🌸"
            },
            {
                id: 2,
                prefix: "2. We have (",
                options: ["sports", "Science"],
                suffix: ") in the Laboratory.",
                correct: "Science",
                fullSentence: "We have Science in the Laboratory.",
                explanation: "We study Science in the laboratory (sports is in the gym).",
                emoji: "🔬"
            },
            {
                id: 3,
                prefix: "3. Sally (",
                options: ["have", "has"],
                suffix: ") got three sisters.",
                correct: "has",
                fullSentence: "Sally has got three sisters.",
                explanation: "Sally is singular (she), so we use 'has got'.",
                emoji: "👧"
            },
            {
                id: 4,
                prefix: "4. I live in a (",
                options: ["school", "flat"],
                suffix: ").",
                correct: "flat",
                fullSentence: "I live in a flat.",
                explanation: "People live in a flat (school is for learning).",
                emoji: "🏢"
            },
            {
                id: 5,
                prefix: "5. 22 = (",
                options: ["thirty two", "twenty two"],
                suffix: ").",
                correct: "twenty two",
                fullSentence: "22 equals twenty two.",
                explanation: "22 is 'twenty two' (32 is thirty two).",
                emoji: "🔢"
            },
            {
                id: 6,
                prefix: "6. I can touch with my (",
                options: ["eye", "hand"],
                suffix: ").",
                correct: "hand",
                fullSentence: "I can touch with my hand.",
                explanation: "We touch with our hand (we see with our eyes).",
                emoji: "✋"
            },
            {
                id: 7,
                prefix: "7. With my nose I can (",
                options: ["smell", "taste"],
                suffix: ").",
                correct: "smell",
                fullSentence: "With my nose I can smell.",
                explanation: "With our nose we can smell (we taste with our tongue).",
                emoji: "👃"
            }
        ],
        sectionC: {
            questions: [
                { id: 1, text: "1. How many books are there?", targetLetter: "b", hint: "Asking for number of books ➔ There are twenty books." },
                { id: 2, text: "2. We have sports", targetLetter: "c", hint: "Sports location ➔ in the gym." },
                { id: 3, text: "3. What lesson have you got", targetLetter: "a", hint: "Asking about lesson ➔ Today we have got Art." }
            ],
            answers: [
                { letter: "a", text: "a. Today we have got Art." },
                { letter: "b", text: "b. There are twenty books" },
                { letter: "c", text: "c. in the gym" }
            ]
        },
        sectionD: [
            { id: 1, display: "C _ _ t", prefix: "C", suffix: "t", correct: "oa", fullWord: "Coat", emoji: "🧥" },
            { id: 2, display: "br _ _ m", prefix: "br", suffix: "m", correct: "oo", fullWord: "broom", emoji: "🧹" },
            { id: 3, display: "m _ _ se", prefix: "m", suffix: "se", correct: "ou", fullWord: "mouse", emoji: "🐭" },
            { id: 4, display: "m _ _ t", prefix: "m", suffix: "t", correct: "ea", fullWord: "meat", emoji: "🥩" }
        ],
        sectionF: [
            {
                id: 1,
                words: [
                    { word: "computer", isOdd: true, emoji: "💻", label: "Computer" },
                    { word: "classroom", isOdd: false, emoji: "🏫", label: "Classroom" },
                    { word: "library", isOdd: false, emoji: "📚", label: "Library" },
                    { word: "laboratory", isOdd: false, emoji: "🔬", label: "Laboratory" }
                ],
                explanation: "The odd one out is 'computer' 💻 because it is a machine, while the others are school rooms!"
            },
            {
                id: 2,
                words: [
                    { word: "eye", isOdd: false, emoji: "👁️", label: "Eye" },
                    { word: "nose", isOdd: false, emoji: "👃", label: "Nose" },
                    { word: "ear", isOdd: false, emoji: "👂", label: "Ear" },
                    { word: "cake", isOdd: true, emoji: "🎂", label: "Cake" }
                ],
                explanation: "The odd one out is 'cake' 🎂 because it is food/dessert, while the others are parts of the face!"
            }
        ],
        sectionG: [
            {
                id: 1,
                name: "nose",
                emoji: "👃",
                template: ["n", "_", "s", "_"],
                missingIndices: [1, 3],
                correctLetters: ["o", "e"],
                labelEn: "Nose",
                quickLetters: ["o", "e", "a", "u"]
            },
            {
                id: 2,
                name: "hand",
                emoji: "✋",
                template: ["h", "_", "n", "_"],
                missingIndices: [1, 3],
                correctLetters: ["a", "d"],
                labelEn: "Hand",
                quickLetters: ["a", "d", "e", "t"]
            },
            {
                id: 3,
                name: "mouth",
                emoji: "👄",
                template: ["m", "_", "_", "t", "h"],
                missingIndices: [1, 2],
                correctLetters: ["o", "u"],
                labelEn: "Mouth",
                quickLetters: ["o", "u", "a", "i"]
            },
            {
                id: 4,
                name: "eye",
                emoji: "👁️",
                template: ["_", "y", "_"],
                missingIndices: [0, 2],
                correctLetters: ["e", "e"],
                labelEn: "Eye",
                quickLetters: ["e", "a", "o", "i"]
            }
        ],
        sectionE: [
            {
                id: 1,
                action: "hear",
                sentence: "I can hear with my ear.",
                emoji: "👂",
                boyDesc: "Boy listening with hand on ear",
                acceptable: ["hear", "listen", "i can hear"],
                scrambledLetters: ["h", "e", "a", "r"]
            },
            {
                id: 2,
                action: "see",
                sentence: "I can see with my eye.",
                emoji: "🔭",
                boyDesc: "Boy looking through telescope",
                acceptable: ["see", "look", "i can see"],
                scrambledLetters: ["s", "e", "e"]
            },
            {
                id: 3,
                action: "smell",
                sentence: "I can smell with my nose.",
                emoji: "🌸",
                boyDesc: "Boy smelling a flower",
                acceptable: ["smell", "i can smell"],
                scrambledLetters: ["s", "m", "e", "l", "l"]
            }
        ]
    };

    // ── PRONOUNS MASTER DATA ─────────────────────────────────────────────
    const PRONOUNS_DATA = [
        {
            pronoun: 'I',
            name: 'I',
            role: 'Me (Speaking)',
            badge: 'The Speaker',
            emoji: '🙋‍♀️',
            color: '#38bdf8',
            team: 'have got',
            teamBadge: '🎈 Friends Club ➔ have got',
            summary: 'Used when I talk about myself.',
            replaces: ['Mirna (speaking)', 'Me', 'Myself'],
            examples: [
                'I am Mirna.',
                'I have got a green book.',
                'I can see with my eye.'
            ]
        },
        {
            pronoun: 'You',
            name: 'You',
            role: 'The Person in Front of You',
            badge: 'Listener',
            emoji: '👉',
            color: '#f59e0b',
            team: 'have got',
            teamBadge: '🎈 Friends Club ➔ have got',
            summary: 'Used when talking directly to someone.',
            replaces: ['My friend (in front of me)', 'Teacher (speaking to them)'],
            examples: [
                'You are my best friend.',
                'You have got a lovely pencil.',
                'How are you today?'
            ]
        },
        {
            pronoun: 'He',
            name: 'He',
            role: '1 Boy or Man',
            badge: '1 Male Person',
            emoji: '👦',
            color: '#38bdf8',
            team: 'has got',
            teamBadge: '👑 S-Club ➔ has got 🪄',
            summary: 'Used for any 1 boy, man, or male name.',
            replaces: ['Ali', 'The boy', 'My father', 'My brother', 'Joe', 'The doctor'],
            examples: [
                'Joe goes to a new school. He is very happy.',
                'Ali has got a blue bicycle. He rides it every day.',
                'My father is tall. He has got brown eyes.'
            ]
        },
        {
            pronoun: 'She',
            name: 'She',
            role: '1 Girl or Woman',
            badge: '1 Female Person',
            emoji: '👧',
            color: '#ec4899',
            team: 'has got',
            teamBadge: '👑 S-Club ➔ has got 🪄',
            summary: 'Used for any 1 girl, woman, or female name.',
            replaces: ['Mirna', 'Sally', 'My mother', 'The girl', 'My sister', 'The teacher'],
            examples: [
                'Mirna is a smart girl. She loves English.',
                'Sally has got three sisters. She plays with them.',
                'The girl is singing. She has got a lovely voice.'
            ]
        },
        {
            pronoun: 'It',
            name: 'It',
            role: '1 Animal, Object, or Place',
            badge: '1 Non-Human',
            emoji: '🐱',
            color: '#10b981',
            team: 'has got',
            teamBadge: '👑 S-Club ➔ has got 🪄',
            summary: 'Used for 1 animal, object, or place.',
            replaces: ['The cat', 'A book', 'The school', 'A flower', 'The dog', 'A pencil'],
            examples: [
                'The cat is sleeping. It has got soft white fur.',
                'This is my new school. It has got two laboratories.',
                'The book is on the desk. It has got colorful pictures.'
            ]
        },
        {
            pronoun: 'We',
            name: 'We',
            role: 'Me + Others (Together)',
            badge: 'Group With Me',
            emoji: '🧑‍🤝‍🧑',
            color: '#8b5cf6',
            team: 'have got',
            teamBadge: '🎈 Friends Club ➔ have got',
            summary: 'Used when you and other people are together ("... and I").',
            replaces: ['Ali and I', 'My brother and I', 'My family and I', 'Sally and I'],
            examples: [
                'Ali and I are friends. We play football together.',
                'My family and I go to the park. We have got a big picnic basket.',
                'Mirna and I study hard. We have got high scores.'
            ]
        },
        {
            pronoun: 'They',
            name: 'They',
            role: 'More Than One (People, Animals, or Things)',
            badge: '2 or More (Plural)',
            emoji: '👥',
            color: '#f97316',
            team: 'have got',
            teamBadge: '🎈 Friends Club ➔ have got',
            summary: 'Used for groups of people, animals, or objects without me.',
            replaces: ['Children', 'The boys', 'The girls', 'The cats', 'The cars', 'Sara and Mona'],
            examples: [
                'Children are in the playground. They have got a new ball.',
                'The boys are running fast. They have got blue sneakers.',
                'Cats are cute animals. They have got sharp green eyes.'
            ]
        }
    ];

    const PRONOUN_QUIZ_ITEMS = [
        { subject: 'Children', correct: 'they', hint: 'Children means more than one child ➔ they', emoji: '🧒👧👦' },
        { subject: 'The girl', correct: 'she', hint: '1 girl ➔ she', emoji: '👧' },
        { subject: 'The cat', correct: 'it', hint: '1 animal ➔ it', emoji: '🐱' },
        { subject: 'Ali and I', correct: 'we', hint: 'Someone + I means together ➔ we', emoji: '🤝' },
        { subject: 'The boy', correct: 'he', hint: '1 boy ➔ he', emoji: '👦' },
        { subject: 'The books', correct: 'they', hint: 'More than one book (plural) ➔ they', emoji: '📚' },
        { subject: 'Sally', correct: 'she', hint: 'Sally is one girl ➔ she', emoji: '🎀' },
        { subject: 'My father', correct: 'he', hint: 'My father is one man ➔ he', emoji: '👨' },
        { subject: 'Two cars', correct: 'they', hint: 'More than one car (plural) ➔ they', emoji: '🚗🚗' },
        { subject: 'My sister and I', correct: 'we', hint: 'My sister + I = we', emoji: '👭' },
        { subject: 'A pencil', correct: 'it', hint: '1 object ➔ it', emoji: '✏️' },
        { subject: 'The dogs', correct: 'they', hint: 'More than one animal ➔ they', emoji: '🐕🐕' },
        { subject: 'People', correct: 'they', hint: 'People means many persons ➔ they', emoji: '👥' },
        { subject: 'Joe', correct: 'he', hint: 'Joe is one boy ➔ he', emoji: '👦' }
    ];

    // ── SUBJECT SCANNER CHALLENGES (HAS GOT vs HAVE GOT) ──────────────────
    const SUBJECT_SCANNER_CHALLENGES = [
        {
            id: 1,
            subject: 'Children',
            pronoun: 'they',
            correctVerb: 'have got',
            teamType: 'have',
            restOfSentence: 'a new playground.',
            emoji: '🧒👧👦',
            clue: 'Children is plural (more than 1 child) = they. Plural belongs to the Friends Club ➔ have got!'
        },
        {
            id: 2,
            subject: 'Sally',
            pronoun: 'she',
            correctVerb: 'has got',
            teamType: 'has',
            restOfSentence: 'three sisters.',
            emoji: '👧',
            clue: 'Sally is 1 girl = she. Singular solo walks with the magic S stick ➔ has got!'
        },
        {
            id: 3,
            subject: 'The cat',
            pronoun: 'it',
            correctVerb: 'has got',
            teamType: 'has',
            restOfSentence: 'white paws.',
            emoji: '🐱',
            clue: 'The cat is 1 animal = it. Singular solo needs the S stick ➔ has got!'
        },
        {
            id: 4,
            subject: 'The boys',
            pronoun: 'they',
            correctVerb: 'have got',
            teamType: 'have',
            restOfSentence: 'blue bicycles.',
            emoji: '👦👦',
            clue: 'The boys ends in -s (plural) = they. Plural belongs to the Friends Club ➔ have got!'
        },
        {
            id: 5,
            subject: 'My brother and I',
            pronoun: 'we',
            correctVerb: 'have got',
            teamType: 'have',
            restOfSentence: 'a big camping tent.',
            emoji: '⛺',
            clue: 'Anyone + I = we! We are a team, so we take ➔ have got!'
        },
        {
            id: 6,
            subject: 'Ali',
            pronoun: 'he',
            correctVerb: 'has got',
            teamType: 'has',
            restOfSentence: 'a sharp pencil.',
            emoji: '👦',
            clue: 'Ali is 1 boy = he. Singular solo takes ➔ has got!'
        },
        {
            id: 7,
            subject: 'The cars',
            pronoun: 'they',
            correctVerb: 'have got',
            teamType: 'have',
            restOfSentence: 'four wheels.',
            emoji: '🚗🚗',
            clue: 'The cars is plural things = they. Plural takes ➔ have got!'
        },
        {
            id: 8,
            subject: 'My mother',
            pronoun: 'she',
            correctVerb: 'has got',
            teamType: 'has',
            restOfSentence: 'a pretty pink flower.',
            emoji: '🌸',
            clue: 'My mother is 1 woman = she. Singular solo takes ➔ has got!'
        },
        {
            id: 9,
            subject: 'I',
            pronoun: 'I',
            correctVerb: 'have got',
            teamType: 'have',
            restOfSentence: 'an English exam tomorrow.',
            emoji: '🙋‍♀️',
            clue: 'I is the special champion pronoun! Always joins the Friends Club ➔ have got!'
        },
        {
            id: 10,
            subject: 'You',
            pronoun: 'you',
            correctVerb: 'have got',
            teamType: 'have',
            restOfSentence: 'a bright smile.',
            emoji: '👉',
            clue: 'You always teams up with ➔ have got!'
        },
        {
            id: 11,
            subject: 'The dog',
            pronoun: 'it',
            correctVerb: 'has got',
            teamType: 'has',
            restOfSentence: 'long brown ears.',
            emoji: '🐕',
            clue: 'The dog is 1 animal = it. Singular solo takes ➔ has got!'
        },
        {
            id: 12,
            subject: 'People',
            pronoun: 'they',
            correctVerb: 'have got',
            teamType: 'have',
            restOfSentence: 'umbrellas in the rain.',
            emoji: '☔',
            clue: 'People means many persons = they. Plural takes ➔ have got!'
        },
        {
            id: 13,
            subject: 'My friend and I',
            pronoun: 'we',
            correctVerb: 'have got',
            teamType: 'have',
            restOfSentence: 'an Art lesson today.',
            emoji: '🎨',
            clue: 'My friend and I = we. We takes ➔ have got!'
        },
        {
            id: 14,
            subject: 'Sara and Mona',
            pronoun: 'they',
            correctVerb: 'have got',
            teamType: 'have',
            restOfSentence: 'curly dark hair.',
            emoji: '👭',
            clue: 'Two girls together = they. They takes ➔ have got!'
        }
    ];

    // ── IS vs ARE MASTER DATA (WHEN TO PUT IS, ARE, AM) ──────────────────
    const IS_ARE_DATA = [
        {
            verb: 'is',
            name: 'IS (The Magic S-Stick 🪄)',
            role: '1 Solo Person, 1 Animal, 1 Thing (Singular)',
            badge: '👑 Team IS (He / She / It)',
            emoji: '🪄',
            color: '#f59e0b',
            rule: 'Used for any 1 boy, 1 girl, 1 animal, 1 object, or He / She / It.',
            secret: 'Remember the Golden Rule: 1 solo walker needs the magic S walking stick ➔ i-S!',
            replaces: ['He is', 'She is', 'It is', 'Joe is', 'Sally is', 'The cat is', 'My classroom is', 'There is one...'],
            examples: [
                'Joe is a new student at the school.',
                'My classroom is upstairs, on the right.',
                'The cat is sleeping on the soft mat.',
                'There is one library in our school.'
            ]
        },
        {
            verb: 'are',
            name: 'ARE (The Friends Club 🎈)',
            role: 'Plural Groups (More than 1 Person or Thing)',
            badge: '🎈 Team ARE (We / They / You)',
            emoji: '🤝',
            color: '#38bdf8',
            rule: 'Used for GROUPS (more than 1 person, 2+ objects, We, They, You).',
            secret: 'Groups are strong together — they do NOT need the S walking stick ➔ ARE!',
            replaces: ['We are', 'They are', 'You are', 'Children are', 'The boys are', 'Two cars are', 'There are two...'],
            examples: [
                'There are two laboratories downstairs.',
                'The children are very smart and happy.',
                'We are best friends forever.',
                'The boys are playing football in the playground.'
            ]
        },
        {
            verb: 'am',
            name: 'AM (Special Solo for Myself 🙋‍♀️)',
            role: 'Only for "I" (Talking About Myself)',
            badge: '💖 Team AM (Only with "I")',
            emoji: '🙋‍♀️',
            color: '#ec4899',
            rule: 'Always paired with "I" when talking about myself.',
            secret: '"I" is unique and special: "I" and "am" are best friends forever!',
            replaces: ['I am Mirna', 'I am seven', 'I am ready'],
            examples: [
                'I am Mirna, a third grade champion.',
                'I am very happy at school.',
                'I am ready for the English exam!'
            ]
        }
    ];

    const IS_ARE_CHALLENGES = [
        {
            id: 1,
            subject: "My classroom",
            predicate: "upstairs, on the right.",
            correct: "is",
            options: ["is", "are", "am"],
            subjectType: "Singular Solo (1 room = it)",
            clue: "My classroom is ONE room = it. 1 solo room takes the S stick ➔ is!",
            emoji: "🏫"
        },
        {
            id: 2,
            subject: "There",
            predicate: "two laboratories downstairs.",
            correct: "are",
            options: ["is", "are", "am"],
            subjectType: "Plural (two laboratories)",
            clue: "Look right after the blank: 'two laboratories' (more than 1) ➔ are!",
            emoji: "🔬🔬"
        },
        {
            id: 3,
            subject: "The children",
            predicate: "very happy today.",
            correct: "are",
            options: ["is", "are", "am"],
            subjectType: "Plural (children = they)",
            clue: "Children means more than 1 child = they. Plural belongs to the Friends Club ➔ are!",
            emoji: "🧒👧👦"
        },
        {
            id: 4,
            subject: "Joe",
            predicate: "a new student.",
            correct: "is",
            options: ["is", "are", "am"],
            subjectType: "Singular Solo (1 boy = he)",
            clue: "Joe is 1 boy = he. Singular solo takes the S stick ➔ is!",
            emoji: "👦"
        },
        {
            id: 5,
            subject: "I",
            predicate: "Mirna.",
            correct: "am",
            options: ["is", "are", "am"],
            subjectType: "First person ('I')",
            clue: "When 'I' talks about myself, it always takes ➔ am!",
            emoji: "🙋‍♀️"
        },
        {
            id: 6,
            subject: "Sally",
            predicate: "tall and smart.",
            correct: "is",
            options: ["is", "are", "am"],
            subjectType: "Singular Solo (1 girl = she)",
            clue: "Sally is 1 girl = she. Takes the magic S stick ➔ is!",
            emoji: "👧"
        },
        {
            id: 7,
            subject: "The boys",
            predicate: "playing football in the garden.",
            correct: "are",
            options: ["is", "are", "am"],
            subjectType: "Plural (ends in -s = they)",
            clue: "The boys ends in -s (more than 1) = they ➔ are!",
            emoji: "👦👦"
        },
        {
            id: 8,
            subject: "There",
            predicate: "one library in our school.",
            correct: "is",
            options: ["is", "are", "am"],
            subjectType: "Singular Solo (one library)",
            clue: "Look right after the blank: 'one library' (singular solo) ➔ is!",
            emoji: "📚"
        },
        {
            id: 9,
            subject: "The cat",
            predicate: "sleeping on the sofa.",
            correct: "is",
            options: ["is", "are", "am"],
            subjectType: "Singular Solo (1 animal = it)",
            clue: "The cat is 1 animal = it. Singular solo takes ➔ is!",
            emoji: "🐱"
        },
        {
            id: 10,
            subject: "Ali and I",
            predicate: "good friends.",
            correct: "are",
            options: ["is", "are", "am"],
            subjectType: "Plural (Ali + I = we)",
            clue: "Ali and I = WE! We are a team, so we take ➔ are!",
            emoji: "🤝"
        },
        {
            id: 11,
            subject: "Two cars",
            predicate: "in the street.",
            correct: "are",
            options: ["is", "are", "am"],
            subjectType: "Plural (two cars = they)",
            clue: "Two cars (plural) = they ➔ are!",
            emoji: "🚗🚗"
        },
        {
            id: 12,
            subject: "You",
            predicate: "a wonderful student.",
            correct: "are",
            options: ["is", "are", "am"],
            subjectType: "Second person ('You')",
            clue: "You belongs to the Friends Club ➔ are!",
            emoji: "👉"
        }
    ];

    // ── MIRNA'S OFFICIAL PAPER EXAM DATA (20 MARKS TOTAL) ─────────────────
    const PAPER_EXAM_DATA = {
        school: "Mnahel Al-Khairat Primary School",
        stage: "Primary Stage — Grade Three",
        title: "Official English Grammar Paper Examination",
        totalMarks: 20,
        duration: "45 Minutes",
        studentName: "Mirna ⭐",

        part1: {
            title: "Question 1: Choose the correct verb (is / are / am)",
            marks: 5,
            instruction: "Select the correct form of Verb To Be for each sentence:",
            items: [
                { id: 1, text: "1. Joe ( is / are / am ) a new student.", options: ["is", "are", "am"], correct: "is", clue: "Joe is 1 boy = he ➔ is" },
                { id: 2, text: "2. There ( is / are / am ) two laboratories downstairs.", options: ["is", "are", "am"], correct: "are", clue: "Two laboratories (plural) ➔ are" },
                { id: 3, text: "3. The children ( is / are / am ) very happy.", options: ["is", "are", "am"], correct: "are", clue: "Children = they (plural) ➔ are" },
                { id: 4, text: "4. My classroom ( is / are / am ) upstairs.", options: ["is", "are", "am"], correct: "is", clue: "1 classroom = it ➔ is" },
                { id: 5, text: "5. I ( is / are / am ) very smart.", options: ["is", "are", "am"], correct: "am", clue: "I always takes ➔ am" }
            ]
        },

        part2: {
            title: "Question 2: Choose (has got) or (have got)",
            marks: 5,
            instruction: "Apply the S-Rule to select has got or have got:",
            items: [
                { id: 1, text: "1. Sally ( has got / have got ) three sisters.", options: ["has got", "have got"], correct: "has got", clue: "Sally = she (singular solo) ➔ has got" },
                { id: 2, text: "2. Children ( has got / have got ) new blue bicycles.", options: ["has got", "have got"], correct: "have got", clue: "Children = they (plural) ➔ have got" },
                { id: 3, text: "3. The cat ( has got / have got ) white paws.", options: ["has got", "have got"], correct: "has got", clue: "The cat = it (1 animal) ➔ has got" },
                { id: 4, text: "4. Ali and I ( has got / have got ) a big tent.", options: ["has got", "have got"], correct: "have got", clue: "Ali and I = we ➔ have got" },
                { id: 5, text: "5. They ( has got / have got ) English books.", options: ["has got", "have got"], correct: "have got", clue: "They takes ➔ have got" }
            ]
        },

        part3: {
            title: "Question 3: Pronoun Replacement (He, She, It, We, They)",
            marks: 5,
            instruction: "Which pronoun can replace the underlined word?",
            items: [
                { id: 1, text: "1. <u>Sally</u> is my sister.", options: ["He", "She", "It", "They"], correct: "She", clue: "Sally is 1 girl ➔ She" },
                { id: 2, text: "2. <u>The boys</u> are playing football.", options: ["He", "She", "We", "They"], correct: "They", clue: "The boys = plural groups ➔ They" },
                { id: 3, text: "3. <u>The pencil</u> is on the desk.", options: ["He", "She", "It", "They"], correct: "It", clue: "The pencil is 1 object ➔ It" },
                { id: 4, text: "4. <u>My brother and I</u> are at home.", options: ["He", "She", "We", "They"], correct: "We", clue: "Anyone + I = We ➔ We" },
                { id: 5, text: "5. <u>Ali</u> goes to school.", options: ["He", "She", "It", "They"], correct: "He", clue: "Ali is 1 boy ➔ He" }
            ]
        },

        part4: {
            title: "Question 4: Sentence Detective (Grammar Fill-in)",
            marks: 5,
            instruction: "Complete each sentence with the correct grammar word:",
            items: [
                { id: 1, text: "1. There ( is / are ) one library in our school.", options: ["is", "are"], correct: "is", clue: "One library (singular) ➔ is" },
                { id: 2, text: "2. We ( has got / have got ) Science in the laboratory.", options: ["has got", "have got"], correct: "have got", clue: "We takes ➔ have got" },
                { id: 3, text: "3. The flowers ( is / are ) smelling nice.", options: ["is", "are"], correct: "are", clue: "The flowers (plural) ➔ are" },
                { id: 4, text: "4. My father ( has got / have got ) brown eyes.", options: ["has got", "have got"], correct: "has got", clue: "My father = he ➔ has got" },
                { id: 5, text: "5. You ( is / are ) my best friend.", options: ["is", "are"], correct: "are", clue: "You takes ➔ are" }
            ]
        }
    };

    // Challenges Data for Game 1 (Possession Have vs Has)
    const haveHasChallenges = [
        {
            id: 1,
            subject: 'They',
            answer: 'have got',
            object: 'a red sofa.',
            fullSentence: 'They have got a red sofa.',
            emoji: '🛋️',
            hintAr: 'هم (They) فريق جمع وأصدقاء كثيرون ➔ يختارون have got!',
            isS: false
        },
        {
            id: 2,
            subject: 'The girl',
            answer: 'has got',
            object: 'a teddy bear.',
            fullSentence: 'The girl has got a teddy bear.',
            emoji: '🧸',
            hintAr: 'بنت واحدة فقط (The girl = She) ➔ تمشي بعصا الـ S السحرية (has got)!',
            isS: true
        },
        {
            id: 3,
            subject: 'I',
            answer: 'have got',
            object: 'a big family.',
            fullSentence: 'I have got a big family.',
            emoji: '👨‍👩‍👧‍👦',
            hintAr: 'أنا (I) بطل مميز! دائماً ينضم لفريق الأقوياء مع have got!',
            isS: false
        },
        {
            id: 4,
            subject: 'Sara',
            answer: 'has got',
            object: 'two brothers.',
            fullSentence: 'Sara has got two brothers.',
            emoji: '👧',
            hintAr: 'سارة اسم بنت مفردة واحدة (She) ➔ تحتاج الـ S السحرية (has got)!',
            isS: true
        },
        {
            id: 5,
            subject: 'We',
            answer: 'have got',
            object: 'an Art lesson.',
            fullSentence: 'We have got an Art lesson.',
            emoji: '🎨',
            hintAr: 'نحن (We) فريق جمع ومرح ➔ نأخذ have got!',
            isS: false
        },
        {
            id: 6,
            subject: 'The cat',
            answer: 'has got',
            object: 'green eyes.',
            fullSentence: 'The cat has got green eyes.',
            emoji: '🐱',
            hintAr: 'قطة واحدة (It) مفرد لطيف ➔ يحتاج عصا الـ S السحرية (has got)!',
            isS: true
        },
        {
            id: 7,
            subject: 'He',
            answer: 'has got',
            object: 'a blue bike.',
            fullSentence: 'He has got a blue bike.',
            emoji: '🚲',
            hintAr: 'هو (He) مفرد مذكر ➔ يحب الـ S (has got)!',
            isS: true
        },
        {
            id: 8,
            subject: 'You',
            answer: 'have got',
            object: 'a nice school bag.',
            fullSentence: 'You have got a nice school bag.',
            emoji: '🎒',
            hintAr: 'أنتَ أو أنتم (You) ➔ مع فريق have got!',
            isS: false
        }
    ];

    // Q5 Detective Matching Questions & Answers
    const detectivePairs = [
        {
            id: 'q1',
            letter: 'd',
            question: 'How are you?',
            arQuestion: 'كيف حالك؟',
            clue: 'كلمة السر: How (تسأل عن المشاعر والحال)',
            answer: "I'm fine. Thank you.",
            arAnswer: 'أنا بخير. شكراً لك.',
            emoji: '😊'
        },
        {
            id: 'q2',
            letter: 'b',
            question: 'Where do you live?',
            arQuestion: 'أين تعيش؟',
            clue: 'كلمة السر: Where (أين للمكان) + live (يعيش)',
            answer: 'I live in a flat with my parents.',
            arAnswer: 'أعيش في شقة مع والديّ.',
            emoji: '🏡'
        },
        {
            id: 'q3',
            letter: 'a',
            question: 'What lessons have we got today?',
            arQuestion: 'ما الدروس التي لدينا اليوم؟',
            clue: 'كلمة السر: lessons (حصص/دروس) + today (اليوم)',
            answer: "Today we've got Maths and science.",
            arAnswer: 'اليوم لدينا رياضيات وعلوم.',
            emoji: '📚'
        },
        {
            id: 'q4',
            letter: 'c',
            question: "What's your favourite lesson?",
            arQuestion: 'ما هي حصتك المفضلة؟',
            clue: 'كلمة السر: favourite (المفضلة) تجدين توأمها في الإجابة!',
            answer: 'My favourite lesson is Sports.',
            arAnswer: 'حصتي المفضلة هي الرياضة.',
            emoji: '⚽'
        }
    ];

    // ── 3. MAIN RENDER FUNCTION ──────────────────────────────────────────
    function render() {
        if (!domContainer) return;

        domContainer.innerHTML = `
            <div class="es-shell">
                <!-- Top Navigation Bar -->
                <div class="es-nav-bar">
                    <button class="es-back-btn" onclick="app.exitEnglishStudio()">
                        <span>← Back to Hub</span>
                    </button>

                    <div class="es-brand">
                        <div class="es-brand-icon">🇬🇧✨</div>
                        <div class="es-brand-text">
                            <h2>Mirna's English Champions Studio</h2>
                            <p>Grade Three • Official Exam Preparation</p>
                        </div>
                    </div>

                    <div class="es-nav-stats">
                        <div class="es-star-chip">
                            <span>⭐</span>
                            <span id="es-star-val">${state.stars}</span>
                            <span>Stars</span>
                        </div>
                    </div>
                </div>

                <!-- Mode Selector Tabs (5 Main Sections + Practice Lab) -->
                <div class="es-tabs-dock">
                    <button class="es-tab-btn ${state.activeTab === 'pronouns' ? 'active' : ''}" onclick="EnglishStudio.setTab('pronouns')">
                        <span>👑 1. Pronouns &amp; Possessives (I / My)</span>
                    </button>
                    <button class="es-tab-btn ${state.activeTab === 'scanner' ? 'active' : ''}" onclick="EnglishStudio.setTab('scanner')">
                        <span>⚡ 2. Subject Scanner (Has/Have)</span>
                    </button>
                    <button class="es-tab-btn ${state.activeTab === 'is_are' ? 'active' : ''}" onclick="EnglishStudio.setTab('is_are')">
                        <span>🪄 3. Is & Are Master</span>
                    </button>
                    <button class="es-tab-btn ${state.activeTab === 'paper_exam' ? 'active' : ''} es-tab-paper-btn" onclick="EnglishStudio.setTab('paper_exam')">
                        <span>📄 4. Paper Exam & Certificate 🏆</span>
                    </button>
                    <button class="es-tab-btn ${state.activeTab === 'mnahel' ? 'active' : ''} es-tab-mnahel-btn" onclick="EnglishStudio.setTab('mnahel')">
                        <span>🏫 5. Tomorrow's Exam (100%)</span>
                        <span class="es-tab-sparkle">⭐</span>
                    </button>
                    <button class="es-tab-btn ${['guide', 'game', 'matcher', 'exam'].includes(state.activeTab) ? 'active' : ''}" onclick="EnglishStudio.togglePracticeLab()">
                        <span>🎮 Practice Lab & Games</span>
                    </button>
                </div>

                ${state.showPracticeLab ? `
                    <div class="es-practice-sub-dock">
                        <span class="es-subdock-label">Bonus Activities:</span>
                        <button class="es-tab-btn-mini ${state.activeTab === 'game' ? 'active' : ''}" onclick="EnglishStudio.setTab('game')">
                            <span>🎒 Have/Has Game</span>
                        </button>
                        <button class="es-tab-btn-mini ${state.activeTab === 'matcher' ? 'active' : ''}" onclick="EnglishStudio.setTab('matcher')">
                            <span>🕵️‍♀️ Detective Matcher</span>
                        </button>
                        <button class="es-tab-btn-mini ${state.activeTab === 'guide' ? 'active' : ''}" onclick="EnglishStudio.setTab('guide')">
                            <span>💡 Grammar Guide</span>
                        </button>
                        <button class="es-tab-btn-mini ${state.activeTab === 'exam' ? 'active' : ''}" onclick="EnglishStudio.setTab('exam')">
                            <span>📝 Model B Practice</span>
                        </button>
                    </div>
                ` : ''}

                <!-- Dynamic Tab Content -->
                <div class="es-content-area">
                    ${renderActiveTab()}
                </div>

                <!-- Modals -->
                ${renderModal()}
                ${renderMnahelModal()}
                ${renderPaperCertificateModal()}
            </div>
        `;

        if (state.activeTab === 'pronouns' && typeof PronounAcademy !== 'undefined') {
            const mountTarget = domContainer.querySelector('#pronoun-academy-mount');
            if (mountTarget) {
                PronounAcademy.mount(mountTarget, {
                    onAwardStars: (n) => {
                        state.stars += n;
                        try { localStorage.setItem('mirna_english_stars', String(state.stars)); } catch (e) {}
                        const starEl = document.getElementById('es-star-val');
                        if (starEl) starEl.textContent = String(state.stars);
                        if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
                            app.addReward(n, n * 5);
                        }
                    }
                });
            }
        }
    }

    function renderActiveTab() {
        switch (state.activeTab) {
            case 'pronouns':
                return typeof PronounAcademy !== 'undefined'
                    ? '<div id="pronoun-academy-mount"></div>'
                    : renderPronounsTab();
            case 'scanner': return renderScannerTab();
            case 'is_are': return renderIsAreTab();
            case 'paper_exam': return renderPaperExamTab();
            case 'mnahel': return renderMnahelExamTab();
            case 'guide': return renderGuideTab();
            case 'game': return renderGameTab();
            case 'matcher': return renderMatcherTab();
            case 'exam': return renderExamTab();
            default: return renderPronounsTab();
        }
    }

    // ── 3.5 TAB 0: MNAHEL AL-KHAIRAT EXAM SIMULATOR (GRADE 3) ─────────────
    function renderMnahelExamTab() {
        const m = state.mnahel;
        const totalPoints = 26;
        const currentPoints = calculateCurrentMnahelScore();
        const percent = Math.round((currentPoints / totalPoints) * 100);

        return `
            <div class="es-mnahel-panel">
                <!-- School & Exam Header Banner -->
                <div class="es-mnahel-header-card">
                    <div class="es-mnahel-crest-row">
                        <div class="es-mnahel-crest">
                            <span class="es-crest-icon">🏫</span>
                        </div>
                        <div class="es-mnahel-title-block">
                            <div class="es-school-name-en">Mnahel Al-Khairat School</div>
                            <div class="es-school-name-sub">Primary School • Grade Three</div>
                            <h2 class="es-exam-main-title">🌟 English Exam Simulator • Full Score Practice (100%)</h2>
                        </div>
                        <div class="es-mnahel-student-badge">
                            <span class="es-student-avatar">👧🌸</span>
                            <div>
                                <div class="es-student-label">Name:</div>
                                <div class="es-student-name">Mirna ⭐</div>
                                <div class="es-student-grade">Grade: Three</div>
                            </div>
                        </div>
                    </div>

                    <!-- Motivational Intro Banner -->
                    <div class="es-mnahel-intro-banner">
                        <div class="es-intro-text">
                            <strong>Dear Mirna 💖:</strong> Practice your official English exam sheet with all 7 sections! 
                            Tap any sentence or word to hear clear pronunciation 🔊. Complete all questions for a perfect <strong>100%</strong> score and earn your Golden Certificate!
                        </div>
                        <div class="es-intro-actions">
                            <button class="es-quick-btn es-btn-gold" onclick="EnglishStudio.solvePerfectMnahelExam()" title="Show 100% Model Answers">
                                <span>🪄 100% Model Answers</span>
                            </button>
                            <button class="es-quick-btn es-btn-reset" onclick="EnglishStudio.resetMnahelExam()">
                                <span>🔄 Reset & Try Again</span>
                            </button>
                        </div>
                    </div>

                    <!-- Live Progress Bar -->
                    <div class="es-mnahel-progress-box">
                        <div class="es-prog-meta">
                            <span>🎯 Correct Answers: <strong>${currentPoints}</strong> of <strong>${totalPoints}</strong></span>
                            <span class="es-prog-percent">${percent}% Exam Ready 🚀</span>
                        </div>
                        <div class="es-prog-track">
                            <div class="es-prog-fill" style="width: ${percent}%;"></div>
                        </div>
                    </div>
                </div>

                <!-- ════════ SECTION A: READING (3 MARKS) ════════ -->
                <div class="es-mnahel-card es-sec-a">
                    <div class="es-sec-header">
                        <div class="es-sec-tag-wrap">
                            <span class="es-sec-badge">A</span>
                            <h3 class="es-sec-title">Read the text and put ( ✔ ) or ( X ):</h3>
                        </div>
                        <span class="es-sec-mark">3 Marks</span>
                    </div>

                    <!-- Story Box -->
                    <div class="es-story-card">
                        <div class="es-story-side">
                            <div class="es-story-avatar">👦🎒</div>
                            <div class="es-story-name">Joe's School</div>
                            <button class="es-listen-btn" style="margin-top:8px;" onclick="EnglishStudio.speakText('Hello. My name is Joe. I go to a new school. My classroom is upstairs, on the right. There are two laboratories downstairs. I prefer the library. I can read interesting books.')">
                                🔊 Listen to Story
                            </button>
                        </div>
                        <div class="es-story-content">
                            <div class="es-story-line" onclick="EnglishStudio.speakText('Hello. My name is Joe.')">
                                <span>Hello. My name is <strong>Joe</strong>.</span>
                            </div>
                            <div class="es-story-line" onclick="EnglishStudio.speakText('I go to a new school.')">
                                <span>I go to a new school.</span>
                            </div>
                            <div class="es-story-line es-highlight-amber" onclick="EnglishStudio.speakText('My classroom is upstairs, on the right.')">
                                <span>My classroom is <strong>upstairs, on the right</strong>. 🚪</span>
                            </div>
                            <div class="es-story-line es-highlight-cyan" onclick="EnglishStudio.speakText('There are two laboratories downstairs.')">
                                <span>There are <strong>two laboratories downstairs</strong>. 🔬🔬</span>
                            </div>
                            <div class="es-story-line es-highlight-emerald" onclick="EnglishStudio.speakText('I prefer the library. I can read interesting books.')">
                                <span>I <strong>prefer the library</strong>. I can read interesting books. 📚✨</span>
                            </div>
                        </div>
                    </div>

                    <!-- True / False Items -->
                    <div class="es-tf-list">
                        ${renderSectionAItems()}
                    </div>
                </div>

                <!-- ════════ SECTION B: CHOOSE THE CORRECT WORD (7 MARKS) ════════ -->
                <div class="es-mnahel-card es-sec-b">
                    <div class="es-sec-header">
                        <div class="es-sec-tag-wrap">
                            <span class="es-sec-badge">B</span>
                            <h3 class="es-sec-title">Choose the correct word:</h3>
                        </div>
                        <span class="es-sec-mark">7 Marks</span>
                    </div>

                    <div class="es-choose-list">
                        ${renderSectionBItems()}
                    </div>
                </div>

                <!-- ════════ SECTION C: MATCH (3 MARKS) ════════ -->
                <div class="es-mnahel-card es-sec-c">
                    <div class="es-sec-header">
                        <div class="es-sec-tag-wrap">
                            <span class="es-sec-badge">C</span>
                            <h3 class="es-sec-title">Match:</h3>
                        </div>
                        <span class="es-sec-mark">3 Marks</span>
                    </div>

                    <div class="es-matcher-container">
                        ${renderSectionCItems()}
                    </div>
                </div>

                <!-- ════════ SECTION D: PUT (oo - ou - ea - oa) (4 MARKS) ════════ -->
                <div class="es-mnahel-card es-sec-d">
                    <div class="es-sec-header">
                        <div class="es-sec-tag-wrap">
                            <span class="es-sec-badge">D</span>
                            <h3 class="es-sec-title">Put: ( oo - ou - ea - oa )</h3>
                        </div>
                        <span class="es-sec-mark">4 Marks</span>
                    </div>

                    <div class="es-vowels-pool-bar">
                        <span>Choose from vowels:</span>
                        <div class="es-vowel-chips-pool">
                            <span class="es-pool-pill">oo</span>
                            <span class="es-pool-pill">ou</span>
                            <span class="es-pool-pill">ea</span>
                            <span class="es-pool-pill">oa</span>
                        </div>
                    </div>

                    <div class="es-diphthong-grid">
                        ${renderSectionDItems()}
                    </div>
                </div>

                <!-- ════════ SECTION F: ODD ONE OUT? (2 MARKS) ════════ -->
                <div class="es-mnahel-card es-sec-f">
                    <div class="es-sec-header">
                        <div class="es-sec-tag-wrap">
                            <span class="es-sec-badge">F</span>
                            <h3 class="es-sec-title">Odd one out?</h3>
                        </div>
                        <span class="es-sec-mark">2 Marks</span>
                    </div>

                    <div class="es-odd-rows">
                        ${renderSectionFItems()}
                    </div>
                </div>

                <!-- ════════ SECTION G: COMPLETE BODY PARTS (4 MARKS) ════════ -->
                <div class="es-mnahel-card es-sec-g">
                    <div class="es-sec-header">
                        <div class="es-sec-tag-wrap">
                            <span class="es-sec-badge">G</span>
                            <h3 class="es-sec-title">Complete:</h3>
                        </div>
                        <span class="es-sec-mark">4 Marks</span>
                    </div>

                    <div class="es-body-grid">
                        ${renderSectionGItems()}
                    </div>
                </div>

                <!-- ════════ SECTION E: DICTATION & SENSES (3 MARKS) ════════ -->
                <div class="es-mnahel-card es-sec-e">
                    <div class="es-sec-header">
                        <div class="es-sec-tag-wrap">
                            <span class="es-sec-badge">E</span>
                            <h3 class="es-sec-title">Dictation:</h3>
                        </div>
                        <span class="es-sec-mark">3 Marks</span>
                    </div>

                    <div class="es-dictation-grid">
                        ${renderSectionEItems()}
                    </div>
                </div>

                <!-- Bottom Master Submit Bar -->
                <div class="es-mnahel-bottom-bar">
                    <div class="es-bottom-score-preview">
                        <span>Current Score: <strong>${currentPoints} / ${totalPoints}</strong> (${percent}%)</span>
                    </div>
                    <button class="es-master-grade-btn" onclick="EnglishStudio.gradeMnahelExam()">
                        <span>🎓 Submit & Check Exam Sheet! 🏆</span>
                    </button>
                </div>
            </div>
        `;
    }

    // ── SUB-RENDERERS FOR MNAHEL EXAM SECTIONS ───────────────────────────
    function renderSectionAItems() {
        const items = MNAHEL_EXAM_DATA.sectionA;
        const userAnswers = state.mnahel.sectionA;
        const isGraded = state.mnahel.isGraded;

        return items.map(item => {
            const userVal = userAnswers[item.id];
            const isCorrect = userVal === item.correct;
            const hasAnswered = userVal !== null;

            let rowState = '';
            if (isGraded || hasAnswered) {
                rowState = isCorrect ? 'state-correct' : 'state-wrong';
            }

            return `
                <div class="es-tf-row ${rowState}">
                    <div class="es-tf-text-wrap">
                        <span class="es-tf-q">${item.question}</span>
                        <button class="es-listen-btn-mini" data-speak="${escAttr(`${item.question}`)}" onclick="EnglishStudio.speakText(this.dataset.speak)" title="Listen to sentence">🔊</button>
                        ${isGraded ? `<div class="es-tf-hint">${item.explanation}</div>` : ''}
                    </div>
                    <div class="es-tf-btn-group">
                        <button class="es-tf-btn es-tf-true ${userVal === true ? 'selected' : ''} ${isGraded && item.correct === true ? 'key-correct' : ''}" 
                                onclick="EnglishStudio.setSectionA(${item.id}, true)">
                            <span>✔</span>
                        </button>
                        <button class="es-tf-btn es-tf-false ${userVal === false ? 'selected' : ''} ${isGraded && item.correct === false ? 'key-correct' : ''}" 
                                onclick="EnglishStudio.setSectionA(${item.id}, false)">
                            <span>✖</span>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    function renderSectionBItems() {
        const items = MNAHEL_EXAM_DATA.sectionB;
        const userAnswers = state.mnahel.sectionB;
        const isGraded = state.mnahel.isGraded;

        return items.map(item => {
            const userChoice = userAnswers[item.id];
            const isCorrect = userChoice === item.correct;
            const hasAnswered = userChoice !== null;

            return `
                <div class="es-choose-item ${hasAnswered ? (isCorrect ? 'item-correct' : 'item-wrong') : ''}">
                    <div class="es-choose-q-line">
                        <span class="es-choose-emoji">${item.emoji}</span>
                        <span class="es-choose-text">${item.prefix}</span>
                        <span class="es-choose-options">
                            ${item.options.map(opt => {
                                const isSelected = userChoice === opt;
                                const isCorrectOpt = opt === item.correct;
                                let optClass = '';
                                if (isSelected) optClass += ' selected';
                                if (isGraded && isCorrectOpt) optClass += ' correct-key';
                                if (isGraded && isSelected && !isCorrectOpt) optClass += ' wrong-key';

                                return `
                                    <button class="es-choice-pill ${optClass}" onclick="EnglishStudio.setSectionB(${item.id}, '${opt}')">
                                        ${opt}
                                    </button>
                                `;
                            }).join(' <span class="es-sep">-</span> ')}
                        </span>
                        <span class="es-choose-text">${item.suffix}</span>
                        <button class="es-listen-btn-mini" data-speak="${escAttr(`${item.fullSentence}`)}" onclick="EnglishStudio.speakText(this.dataset.speak)" title="Listen to full sentence">🔊</button>
                    </div>
                    ${isGraded ? `<div class="es-choose-hint">${item.explanation}</div>` : ''}
                </div>
            `;
        }).join('');
    }

    function renderSectionCItems() {
        const data = MNAHEL_EXAM_DATA.sectionC;
        const userMatches = state.mnahel.sectionC;
        const isGraded = state.mnahel.isGraded;

        return `
            <div class="es-match-split">
                <!-- Questions Column -->
                <div class="es-match-col es-match-questions">
                    <h4 class="es-match-col-title">Questions</h4>
                    ${data.questions.map(q => {
                        const cur = userMatches[q.id];
                        const isCorrect = cur === q.targetLetter;
                        return `
                            <div class="es-match-q-card ${cur ? (isCorrect ? 'match-correct' : 'match-wrong') : ''}">
                                <div class="es-match-q-row">
                                    <span class="es-match-q-text">${q.text}</span>
                                    <button class="es-listen-btn-mini" data-speak="${escAttr(`${q.text}`)}" onclick="EnglishStudio.speakText(this.dataset.speak)">🔊</button>
                                </div>
                                <div class="es-match-choice-chips">
                                    <span class="es-match-pick-label">Select answer letter:</span>
                                    ${['a', 'b', 'c'].map(ltr => `
                                        <button class="es-match-chip ${cur === ltr ? 'active' : ''} ${isGraded && q.targetLetter === ltr ? 'target-key' : ''}" 
                                                onclick="EnglishStudio.setSectionC(${q.id}, '${ltr}')">
                                            ${ltr}
                                        </button>
                                    `).join('')}
                                </div>
                                ${isGraded ? `<div class="es-match-hint">${q.hint}</div>` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>

                <!-- Answers Reference Column -->
                <div class="es-match-col es-match-answers">
                    <h4 class="es-match-col-title">Answers</h4>
                    ${data.answers.map(ans => `
                        <div class="es-match-ans-card" data-speak="${escAttr(`${ans.text}`)}" onclick="EnglishStudio.speakText(this.dataset.speak)">
                            <span class="es-ans-letter-badge">${ans.letter}</span>
                            <div class="es-ans-text-group">
                                <div class="es-ans-en">${ans.text}</div>
                            </div>
                            <button class="es-listen-btn-mini">🔊</button>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    function renderSectionDItems() {
        const items = MNAHEL_EXAM_DATA.sectionD;
        const userAnswers = state.mnahel.sectionD;
        const isGraded = state.mnahel.isGraded;
        const vowels = ['oo', 'ou', 'ea', 'oa'];

        return items.map(item => {
            const cur = userAnswers[item.id];
            const isCorrect = cur === item.correct;
            const isFilled = Boolean(cur);

            return `
                <div class="es-vowel-card ${isFilled ? (isCorrect ? 'vowel-correct' : 'vowel-wrong') : ''}">
                    <div class="es-vowel-emoji">${item.emoji}</div>
                    <div class="es-vowel-word-display">
                        <span class="es-vw-prefix">${item.prefix}</span>
                        <span class="es-vw-blank ${isFilled ? 'filled' : ''}">${cur || '__'}</span>
                        <span class="es-vw-suffix">${item.suffix}</span>
                    </div>
                    
                    <!-- Choice Buttons -->
                    <div class="es-vowel-buttons">
                        ${vowels.map(v => `
                            <button class="es-vowel-btn ${cur === v ? 'selected' : ''} ${isGraded && item.correct === v ? 'correct-vowel' : ''}" 
                                    onclick="EnglishStudio.setSectionD(${item.id}, '${v}')">
                                ${v}
                            </button>
                        `).join('')}
                    </div>

                    ${(isGraded || (cur && isCorrect)) ? `
                        <div class="es-vowel-full-reveal">
                            🎯 Full Word: <strong>${item.fullWord}</strong> 
                            <button class="es-listen-btn-mini" data-speak="${escAttr(`${item.fullWord}`)}" onclick="EnglishStudio.speakText(this.dataset.speak)">🔊</button>
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    function renderSectionFItems() {
        const rows = MNAHEL_EXAM_DATA.sectionF;
        const userChoices = state.mnahel.sectionF;
        const isGraded = state.mnahel.isGraded;

        return rows.map(row => {
            const cur = userChoices[row.id];
            const correctWord = row.words.find(w => w.isOdd).word;
            const isCorrect = cur === correctWord;

            return `
                <div class="es-odd-row-box">
                    <div class="es-odd-row-header">
                        <span class="es-odd-row-num">Question ${row.id}: Tap the odd word out</span>
                    </div>
                    <div class="es-odd-cards-wrap">
                        ${row.words.map(w => {
                            const isSelected = cur === w.word;
                            let cardClass = '';
                            if (isSelected) cardClass += ' selected';
                            if (isGraded && w.isOdd) cardClass += ' odd-key';
                            if (isGraded && isSelected && !w.isOdd) cardClass += ' wrong-key';

                            return `
                                <div class="es-odd-word-card ${cardClass}" onclick="EnglishStudio.setSectionF(${row.id}, '${w.word}')">
                                    <div class="es-odd-card-emoji">${w.emoji}</div>
                                    <div class="es-odd-card-en">${w.word}</div>
                                    <button class="es-listen-btn-mini" data-speak="${escAttr(`${w.word}`)}" onclick="event.stopPropagation(); EnglishStudio.speakText(this.dataset.speak)">🔊</button>
                                </div>
                            `;
                        }).join('')}
                    </div>
                    ${(isGraded || (cur && isCorrect)) ? `
                        <div class="es-odd-explanation-badge">
                            💡 <strong>Clue:</strong> ${row.explanation}
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    function renderSectionGItems() {
        const items = MNAHEL_EXAM_DATA.sectionG;
        const userAnswers = state.mnahel.sectionG;
        const isGraded = state.mnahel.isGraded;

        return items.map(item => {
            const arr = userAnswers[item.id] || ['', ''];
            const isSlot1Correct = (arr[0] || '').toLowerCase() === item.correctLetters[0];
            const isSlot2Correct = (arr[1] || '').toLowerCase() === item.correctLetters[1];
            const isFullyCorrect = isSlot1Correct && isSlot2Correct;

            return `
                <div class="es-body-card ${isFullyCorrect ? 'body-correct' : ''}">
                    <div class="es-body-emoji">${item.emoji}</div>
                    <div class="es-body-label-en" style="font-weight:700; color:#38bdf8; font-size:1rem; margin-bottom:6px;">${item.labelEn}</div>

                    <!-- Missing Letter Display -->
                    <div class="es-body-slots-row">
                        ${item.template.map((char, idx) => {
                            if (char !== '_') {
                                return `<span class="es-body-fixed-letter">${char}</span>`;
                            }
                            const missingIdx = item.missingIndices.indexOf(idx);
                            const val = arr[missingIdx] || '';
                            let slotClass = '';
                            if (val) slotClass += val === item.correctLetters[missingIdx] ? ' slot-ok' : ' slot-err';
                            return `
                                <input type="text" maxlength="1" class="es-body-slot-input ${slotClass}" 
                                       value="${val}" 
                                       placeholder="_"
                                       oninput="EnglishStudio.setSectionGLetter(${item.id}, ${missingIdx}, this.value)">
                            `;
                        }).join('')}
                    </div>

                    <!-- Quick Click Letter Buttons -->
                    <div class="es-body-quick-tray">
                        <small>Tap letter to fill:</small>
                        <div class="es-body-bubble-group">
                            ${item.quickLetters.map(letter => `
                                <button class="es-bubble-btn" onclick="EnglishStudio.quickFillSectionG(${item.id}, '${letter}')">
                                    ${letter}
                                </button>
                            `).join('')}
                        </div>
                    </div>

                    ${(isGraded || isFullyCorrect) ? `
                        <div class="es-body-word-reveal">
                            ✨ Complete Word: <strong>${item.name}</strong>
                            <button class="es-listen-btn-mini" data-speak="${escAttr(`${item.name}`)}" onclick="EnglishStudio.speakText(this.dataset.speak)">🔊</button>
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    function renderSectionEItems() {
        const items = MNAHEL_EXAM_DATA.sectionE;
        const userAnswers = state.mnahel.sectionE;
        const isGraded = state.mnahel.isGraded;

        return items.map(item => {
            const val = (userAnswers[item.id] || '').toLowerCase().trim();
            const isCorrect = item.acceptable.includes(val);

            return `
                <div class="es-dictation-card ${val ? (isCorrect ? 'dict-correct' : 'dict-wrong') : ''}">
                    <div class="es-dict-avatar">${item.emoji}</div>
                    <div class="es-dict-desc">${item.boyDesc}</div>
                    <button class="es-listen-btn" data-speak="${escAttr(`${item.action} ... ${item.sentence}`)}" onclick="EnglishStudio.speakText(this.dataset.speak)">
                        🔊 Listen to dictation
                    </button>

                    <!-- Text input box -->
                    <div class="es-dict-input-wrap">
                        <input type="text" class="es-dict-input ${val ? (isCorrect ? 'input-ok' : 'input-err') : ''}" 
                                value="${escAttr(userAnswers[item.id] || '')}" 
                                placeholder="Type word here..." 
                                oninput="EnglishStudio.setSectionEWord(${item.id}, this.value)">
                    </div>

                    <!-- Scrambled Letter Tray -->
                    <div class="es-dict-tray">
                        <div class="es-dict-chips-row">
                            ${item.scrambledLetters.map(letter => `
                                <button class="es-dict-chip-btn" onclick="EnglishStudio.appendSectionELetter(${item.id}, '${letter}')">
                                    ${letter}
                                </button>
                            `).join('')}
                            <button class="es-dict-clear-btn" onclick="EnglishStudio.clearSectionEWord(${item.id})">
                                ⌫ Clear
                            </button>
                        </div>
                    </div>

                    ${(isGraded || isCorrect) ? `
                        <div class="es-dict-reveal">
                            🌟 Sentence: <strong>"${item.sentence}"</strong>
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    // ── 3.6 TAB: PRONOUN MASTER (I, YOU, HE, SHE, IT, WE, THEY) ───────────
    function renderPronounsTab() {
        const activeCard = PRONOUNS_DATA.find(p => p.pronoun === state.activePronounCard) || PRONOUNS_DATA[2];
        const quizItem = PRONOUN_QUIZ_ITEMS[state.pronounIndex % PRONOUN_QUIZ_ITEMS.length];
        const totalQuiz = PRONOUN_QUIZ_ITEMS.length;

        return `
            <div class="es-pronouns-panel" dir="ltr">
                <!-- Header Banner -->
                <div class="es-pheader-card">
                    <div class="es-pheader-top">
                        <div class="es-pheader-crest">👑✨</div>
                        <div class="es-pheader-text">
                            <span class="es-pheader-badge">Grade Three Grammar Explorer</span>
                            <h2 class="es-pheader-title">👑 Pronoun Master: I, You, He, She, It, We, They</h2>
                        </div>
                        <div class="es-pheader-champion">
                            <span class="es-champ-icon">👧🌸</span>
                            <div>
                                <div class="es-champ-label">Champion:</div>
                                <div class="es-champ-name">Mirna ⭐</div>
                            </div>
                        </div>
                    </div>
                    <p class="es-pheader-intro">
                        <strong>Hello Mirna! 💖</strong> Pronouns are magical shortcut words! Instead of repeating long names like <em>"The girl"</em> or <em>"Children"</em>, we use shortcut words like <strong>She</strong> and <strong>They</strong>!
                        Tap any pronoun below to explore who it replaces and listen to its pronunciation 🔊:
                    </p>
                </div>

                <!-- 7 PRONOUN CARDS GRID -->
                <div class="es-pgrid-7">
                    ${PRONOUNS_DATA.map(p => {
                        const isActive = state.activePronounCard === p.pronoun;
                        return `
                            <div class="es-pcard ${isActive ? 'pcard-selected' : ''}" 
                                 onclick="EnglishStudio.selectPronounCard('${p.pronoun}')"
                                 style="--card-theme: ${p.color};">
                                <div class="es-pcard-emoji">${p.emoji}</div>
                                <div class="es-pcard-word">${p.pronoun}</div>
                                <div class="es-pcard-role">${p.badge}</div>
                                <div class="es-pcard-team-chip ${p.team === 'has got' ? 'chip-has' : 'chip-have'}">
                                    ${p.team === 'has got' ? '👑 S-Club (has)' : '🎈 Friends (have)'}
                                </div>
                                <button class="es-listen-btn-mini" data-speak="${escAttr(`${p.pronoun}. ${p.summary}`)}" onclick="event.stopPropagation(); EnglishStudio.speakText(this.dataset.speak)" title="Listen">🔊</button>
                            </div>
                        `;
                    }).join('')}
                </div>

                <!-- ACTIVE PRONOUN DEEP DIVE SPOTLIGHT -->
                <div class="es-pspotlight-card" style="--card-theme: ${activeCard.color};">
                    <div class="es-pspotlight-head">
                        <div class="es-pspotlight-avatar">${activeCard.emoji}</div>
                        <div class="es-pspotlight-meta">
                            <div class="es-pspotlight-title-row">
                                <h3 class="es-pspotlight-title">${activeCard.pronoun}</h3>
                                <span class="es-pspotlight-role">${activeCard.role}</span>
                                <span class="es-pspotlight-team-chip ${activeCard.team === 'has got' ? 'chip-has' : 'chip-have'}">
                                    ${activeCard.teamBadge}
                                </span>
                            </div>
                            <p class="es-pspotlight-desc">${activeCard.summary}</p>
                        </div>
                        <button class="es-spotlight-audio-btn" data-speak="${escAttr(`${activeCard.pronoun}. ${activeCard.summary}. For example: ${activeCard.examples[0]}`)}" onclick="EnglishStudio.speakText(this.dataset.speak)">
                            <span>🔊 Listen to ${activeCard.pronoun}</span>
                        </button>
                    </div>

                    <div class="es-pspotlight-grid">
                        <!-- Column 1: Replacement Chips -->
                        <div class="es-pspotlight-col">
                            <div class="es-pcol-title">🔄 Words that EQUAL "${activeCard.pronoun}":</div>
                            <div class="es-replaces-chips-container">
                                ${activeCard.replaces.map(word => `
                                    <div class="es-rep-pill">
                                        <span class="es-rep-from">${word}</span>
                                        <span class="es-rep-arrow">➔</span>
                                        <span class="es-rep-to">${activeCard.pronoun}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>

                        <!-- Column 2: Real Sentences -->
                        <div class="es-pspotlight-col">
                            <div class="es-pcol-title">📖 Real Sentences with "${activeCard.pronoun}":</div>
                            <div class="es-examples-list">
                                ${activeCard.examples.map(ex => `
                                    <div class="es-example-item" data-speak="${escAttr(`${ex}`)}" onclick="EnglishStudio.speakText(this.dataset.speak)">
                                        <span class="es-example-txt">${ex}</span>
                                        <button class="es-listen-btn-mini" title="Listen">🔊</button>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- COMPARISON & DIFFERENTIATION TABLE (2 TEAMS / ALL 7 PRONOUNS) -->
                <div class="es-diff-master-card">
                    <div class="es-diff-head">
                        <div class="es-diff-badge">⚡ COMPARISON GUIDE</div>
                        <h3 class="es-diff-title">Never Confuse Pronouns Again! 🎯</h3>
                    </div>
                    <div class="es-diff-teams-grid">
                        <!-- S-Club Column -->
                        <div class="es-diff-team-box box-has">
                            <div class="es-diff-team-head">
                                <span class="es-diff-team-title">👑 S-Club (Singular Solo ➔ has got 🪄)</span>
                                <span class="es-diff-team-sub">Takes 'has got' because 1 solo walker needs the 'S' walking stick</span>
                            </div>
                            <div class="es-diff-items-list">
                                <div class="es-diff-row">
                                    <span class="es-diff-prn">👦 He</span>
                                    <span class="es-diff-means">1 Boy / Man (Ali, Dad, The boy, Joe)</span>
                                </div>
                                <div class="es-diff-row">
                                    <span class="es-diff-prn">👧 She</span>
                                    <span class="es-diff-means">1 Girl / Woman (Mirna, Sally, Mom, The girl)</span>
                                </div>
                                <div class="es-diff-row">
                                    <span class="es-diff-prn">🐱 It</span>
                                    <span class="es-diff-means">1 Animal / Object / School (The cat, A car, The book)</span>
                                </div>
                            </div>
                        </div>

                        <!-- Friends Club Column -->
                        <div class="es-diff-team-box box-have">
                            <div class="es-diff-team-head">
                                <span class="es-diff-team-title">🎈 Friends Club (Plural & Self ➔ have got 🤝)</span>
                                <span class="es-diff-team-sub">Takes 'have got' because strong groups and I/You don't need 'S'</span>
                            </div>
                            <div class="es-diff-items-list">
                                <div class="es-diff-row">
                                    <span class="es-diff-prn">🙋‍♀️ I</span>
                                    <span class="es-diff-means">Talking about myself ("I am Mirna")</span>
                                </div>
                                <div class="es-diff-row">
                                    <span class="es-diff-prn">👉 You</span>
                                    <span class="es-diff-means">Person or people in front of me</span>
                                </div>
                                <div class="es-diff-row">
                                    <span class="es-diff-prn">🧑‍🤝‍🧑 We</span>
                                    <span class="es-diff-means">Group with ME (Ali and I, My family and I)</span>
                                </div>
                                <div class="es-diff-row">
                                    <span class="es-diff-prn">👥 They</span>
                                    <span class="es-diff-means">Plural groups without me (Children, The boys, Cats)</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- INTERACTIVE PRONOUN REPLACEMENT GAME -->
                <div class="es-pquiz-card">
                    <div class="es-pquiz-head">
                        <div class="es-pquiz-icon">🎮</div>
                        <div>
                            <h3 class="es-pquiz-title">Interactive Training: "What Pronoun Replaces This?"</h3>
                            <div class="es-pquiz-sub">Question ${state.pronounIndex + 1} of ${totalQuiz}</div>
                        </div>
                        <div class="es-pquiz-score-pill">⭐ Score: <strong>${state.pronounScore}</strong> stars</div>
                    </div>

                    <div class="es-pquiz-body">
                        <div class="es-pquiz-prompt-box">
                            <div class="es-pquiz-target-badge">${quizItem.emoji} ${quizItem.subject}</div>
                            <div class="es-pquiz-question">Which pronoun can replace <strong>"${quizItem.subject}"</strong>?</div>
                        </div>

                        <!-- 7 Pronoun Buttons in a wide horizontal responsive row -->
                        <div class="es-pquiz-buttons-row">
                            ${['I', 'You', 'He', 'She', 'It', 'We', 'They'].map(p => {
                                const isUser = (state.pronounFeedback && state.pronounFeedback.userChoice === p.toLowerCase());
                                const isCorrect = p.toLowerCase() === quizItem.correct;
                                let btnClass = '';
                                if (isUser && isCorrect) btnClass = 'btn-correct';
                                if (isUser && !isCorrect) btnClass = 'btn-wrong';
                                return `
                                    <button class="es-pquiz-prn-btn ${btnClass}" onclick="EnglishStudio.answerPronounQuiz('${p.toLowerCase()}')">
                                        <span class="es-pquiz-prn-txt">${p}</span>
                                    </button>
                                `;
                            }).join('')}
                        </div>

                        ${state.pronounFeedback ? `
                            <div class="es-pquiz-feedback-box ${state.pronounFeedback.isCorrect ? 'fb-correct' : 'fb-wrong'}">
                                <div class="es-pquiz-fb-msg">${state.pronounFeedback.msg}</div>
                                ${state.pronounFeedback.isCorrect ? `
                                    <button class="es-next-quiz-btn" onclick="EnglishStudio.nextPronounQuiz()">
                                        <span>Next Question ➔</span>
                                    </button>
                                ` : ''}
                            </div>
                        ` : ''}

                        <div class="es-pquiz-footer">
                            <span>Challenge Progress: <strong>${state.pronounIndex + 1}</strong> of <strong>${totalQuiz}</strong></span>
                            <button class="es-quick-btn es-btn-reset" onclick="EnglishStudio.resetPronounQuiz()">
                                <span>🔄 Restart Quiz</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // ── 3.7 TAB: THE SUBJECT SCANNER (HAS GOT vs HAVE GOT) ────────────────
    function renderScannerTab() {
        const item = SUBJECT_SCANNER_CHALLENGES[state.scannerIndex % SUBJECT_SCANNER_CHALLENGES.length];
        const total = SUBJECT_SCANNER_CHALLENGES.length;
        const isCompleted = state.scannerIndex >= total;

        if (isCompleted) {
            return `
                <div class="es-scanner-panel">
                    <div class="es-challenge-card" style="padding: 40px; text-align:center;">
                        <div style="font-size: 4rem;">🏆👑🌟</div>
                        <h2 style="color: #fef08a; font-size: 2rem; margin: 10px 0;">Outstanding Mirna! You Mastered the Subject Scanner!</h2>
                        <p style="color: #cbd5e1; font-size: 1.15rem; max-width: 650px; margin: 0 auto 20px;">
                            You proved that you only look at the <strong>SUBJECT</strong>, convert it to a pronoun (like <em>Children = they</em>), and easily pick <strong>has got</strong> or <strong>have got</strong>!
                        </p>
                        <div style="font-size: 1.5rem; font-weight:900; color:#38bdf8; margin-bottom: 24px;">
                            Total Score: ${state.scannerScore} / ${total} Correct! 💯
                        </div>
                        <button class="es-master-grade-btn" style="max-width:320px; margin:0 auto;" onclick="EnglishStudio.resetScanner()">
                            <span>🔄 Practice Again & Keep Your Streak!</span>
                        </button>
                    </div>
                </div>
            `;
        }

        return `
            <div class="es-scanner-panel" dir="ltr">
                <!-- Golden Rule Card -->
                <div class="es-scanner-rule-card">
                    <div class="es-rule-top-bar">
                        <span class="es-rule-crest-icon">⚡🔍</span>
                        <div class="es-rule-header-content">
                            <span class="es-rule-badge">The Golden Secret for Mirna</span>
                            <h3 class="es-rule-title">Look ONLY at the Subject! Ignore the rest of the sentence!</h3>
                        </div>
                    </div>
                    <p class="es-rule-desc">
                        The words at the end of the sentence (like <em>"a red bike"</em> or <em>"two kittens"</em>) do <strong>NOT</strong> decide has or have! 
                        Only the <strong>Subject at the beginning</strong> matters.
                    </p>
                    <div class="es-rule-steps-pill-row">
                        <div class="es-rule-step-pill">
                            <span class="es-pill-num">1</span>
                            <span>Scan Subject</span>
                        </div>
                        <span class="es-pill-arrow">➔</span>
                        <div class="es-rule-step-pill">
                            <span class="es-pill-num">2</span>
                            <span>Turn to Pronoun (<em>Children = they</em>)</span>
                        </div>
                        <span class="es-pill-arrow">➔</span>
                        <div class="es-rule-step-pill">
                            <span class="es-pill-num">3</span>
                            <span>Pick <strong>has got</strong> or <strong>have got</strong></span>
                        </div>
                    </div>
                </div>

                <!-- The 2 Teams Reminder Cards -->
                <div class="es-scanner-teams-row">
                    <div class="es-scanner-team-mini team-s">
                        <div class="es-mini-badge">
                            <span class="es-team-dot dot-gold"></span>
                            <span>👑 S-Club ➔ <strong>has got</strong></span>
                        </div>
                        <div class="es-mini-members"><strong>He • She • It</strong> (1 Person or Animal)</div>
                        <div class="es-mini-secret">💡 Secret: A solo walker needs the magic <strong>'S'</strong> walking stick!</div>
                    </div>
                    <div class="es-scanner-team-mini team-friends">
                        <div class="es-mini-badge">
                            <span class="es-team-dot dot-blue"></span>
                            <span>🎈 Friends Club ➔ <strong>have got</strong></span>
                        </div>
                        <div class="es-mini-members"><strong>I • You • We • They</strong> (Plurals & Groups)</div>
                        <div class="es-mini-secret">💡 Secret: A big group is already strong together — no 'S' needed!</div>
                    </div>
                </div>

                <!-- SCANNER ARENA -->
                <div class="es-scanner-arena-card">
                    <!-- Arena Header -->
                    <div class="es-arena-header">
                        <div class="es-arena-title-wrap">
                            <div class="es-arena-icon">🎯</div>
                            <div>
                                <h3 class="es-arena-title">Challenge ${state.scannerIndex + 1} of ${total}</h3>
                                <div class="es-arena-sub">Sentence Subject Scanner</div>
                            </div>
                        </div>
                        <div class="es-arena-score-chip">⭐ Stars Earned: <strong>${state.scannerScore}</strong></div>
                    </div>

                    <!-- SENTENCE WITH SPOTLIGHT ON SUBJECT & DIMMED PREDICATE -->
                    <div class="es-sentence-scanner-display">
                        <div class="es-scanner-beam-tag">
                            <span>🔍 SCANNER SPOTLIGHT: ONLY LOOK AT THE SUBJECT!</span>
                        </div>

                        <div class="es-sentence-line-wrap">
                            <!-- Subject Box (Spotlight) -->
                            <div class="es-scan-box es-scan-subject-box">
                                <span class="es-scan-subject">${item.emoji} ${item.subject}</span>
                                <span class="es-scan-box-sub">1️⃣ SUBJECT</span>
                            </div>

                            <!-- Verb Box -->
                            <div class="es-scan-box es-scan-blank-box">
                                <span class="es-scan-blank ${state.scannerUserVerb ? 'blank-filled' : ''}">
                                    ${state.scannerUserVerb ? `<strong>${state.scannerUserVerb}</strong>` : '_______'}
                                </span>
                                <span class="es-scan-box-sub">2️⃣ VERB</span>
                            </div>

                            <!-- Predicate Box (Dimmed & Ignored) -->
                            <div class="es-scan-box es-scan-predicate-box">
                                <span class="es-scan-predicate-dimmed">${item.restOfSentence}</span>
                                <span class="es-scan-box-sub es-sub-ignore">🙈 PREDICATE</span>
                            </div>
                        </div>

                        <div class="es-ignore-tag-pill">
                            🚫 <strong>Ignore "${item.restOfSentence}"</strong> — It DOES NOT decide has or have!
                        </div>
                    </div>

                    <!-- STEP 1: CONVERT SUBJECT TO PRONOUN -->
                    <div class="es-scanner-step-box step-1-box ${state.scannerStep === 1 ? 'step-active' : 'step-completed'}">
                        <div class="es-step-header">
                            <span class="es-step-badge">STEP 1 OF 2</span>
                            <span class="es-step-instr">
                                Convert the subject <strong>"${item.subject}"</strong>: Which pronoun does it equal?
                            </span>
                        </div>

                        ${state.scannerStep === 1 ? `
                            <div class="es-step1-chips">
                                ${['he', 'she', 'it', 'we', 'they', 'I', 'you'].map(prn => `
                                    <button class="es-scanner-prn-btn" onclick="EnglishStudio.scanPronounStep('${prn}')">
                                        <span class="es-prn-txt">${prn}</span>
                                    </button>
                                `).join('')}
                            </div>
                        ` : `
                            <div class="es-step1-success-badge">
                                <span>✅ <strong>Step 1 Solved:</strong> "${item.subject}" equals <strong>${item.pronoun.toUpperCase()}</strong>! ⭐</span>
                            </div>
                        `}
                    </div>

                    <!-- STEP 2: CHOOSE VERB (HAS GOT vs HAVE GOT) -->
                    ${state.scannerStep === 2 ? `
                        <div class="es-scanner-step-box step-2-box step-active">
                            <div class="es-step-header">
                                <span class="es-step-badge step-2-badge">STEP 2 OF 2</span>
                                <span class="es-step-instr">
                                    Since <strong>"${item.subject} = ${item.pronoun.toUpperCase()}"</strong>, which verb team does it take?
                                </span>
                            </div>

                            <div class="es-scanner-verb-choice-grid">
                                <button class="es-verb-choice-card choice-has" onclick="EnglishStudio.scanVerbStep('has got')">
                                    <div class="es-v-icon">👑</div>
                                    <div class="es-v-name">has got</div>
                                    <div class="es-v-badge">👑 S-Club (Singular Solo)</div>
                                    <div class="es-v-sub">He • She • It • 1 Person / Animal</div>
                                </button>
                                <button class="es-verb-choice-card choice-have" onclick="EnglishStudio.scanVerbStep('have got')">
                                    <div class="es-v-icon">🎈</div>
                                    <div class="es-v-name">have got</div>
                                    <div class="es-v-badge">🎈 Friends Club (Plural & I)</div>
                                    <div class="es-v-sub">I • You • We • They • Plural Groups</div>
                                </button>
                            </div>
                        </div>
                    ` : ''}

                    <!-- FEEDBACK AND REVEAL -->
                    ${state.scannerFeedback ? `
                        <div class="es-scanner-fb-card ${state.scannerFeedback.isCorrect ? 'fb-correct' : 'fb-wrong'}">
                            <div class="es-fb-main-row">
                                <span class="es-fb-emoji">${state.scannerFeedback.isCorrect ? '🌟' : '💡'}</span>
                                <div class="es-fb-details">
                                    <div class="es-fb-headline">${state.scannerFeedback.title}</div>
                                    <div class="es-fb-formula">${state.scannerFeedback.formula}</div>
                                </div>
                                <button class="es-listen-btn-mini" data-speak="${escAttr(`${item.subject} ${item.correctVerb} ${item.restOfSentence}`)}" onclick="EnglishStudio.speakText(this.dataset.speak)" title="Listen">🔊</button>
                            </div>

                            ${state.scannerFeedback.isCorrect ? `
                                <button class="es-next-challenge-btn" onclick="EnglishStudio.nextScannerItem()">
                                    <span>Next Scanner Challenge ➔</span>
                                </button>
                            ` : ''}
                        </div>
                    ` : ''}

                    <!-- Bottom Controls -->
                    <div class="es-scanner-meta-bar">
                        <span>Scanner Progress: <strong>${state.scannerIndex + 1}</strong> of <strong>${total}</strong></span>
                        <button class="es-quick-btn es-btn-reset" onclick="EnglishStudio.resetScanner()">
                            <span>🔄 Reset Scanner</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // ── 3.8 TAB: IS vs ARE MASTER (WHEN TO PUT IS, ARE, AM) ──────────────
    function renderIsAreTab() {
        const activeCard = IS_ARE_DATA.find(c => c.verb === state.isAre.activeCard) || IS_ARE_DATA[0];
        const quizItem = IS_ARE_CHALLENGES[state.isAre.index % IS_ARE_CHALLENGES.length];
        const totalQuiz = IS_ARE_CHALLENGES.length;

        return `
            <div class="es-is-are-panel" dir="ltr">
                <!-- Header Banner Card -->
                <div class="es-pheader-card" style="border-color: #38bdf8;">
                    <div class="es-pheader-top">
                        <div class="es-pheader-crest" style="background: rgba(56,189,248,0.2); border-color:#38bdf8;">🪄✨</div>
                        <div class="es-pheader-text">
                            <span class="es-pheader-badge" style="background: rgba(56,189,248,0.2); border-color:#38bdf8; color:#7dd3fc;">Grade Three Grammar Secret</span>
                            <h2 class="es-pheader-title">🪄 Is & Are Master: When to Put 'Is', 'Are', and 'Am'</h2>
                        </div>
                        <div class="es-pheader-champion">
                            <span class="es-champ-icon">👧🌸</span>
                            <div>
                                <div class="es-champ-label">Champion:</div>
                                <div class="es-champ-name">Mirna ⭐</div>
                            </div>
                        </div>
                    </div>
                    <p class="es-pheader-intro">
                        <strong>Hello Mirna! 💖</strong> Remember our magic rule from Has/Have Got? <strong>It is the exact same rule!</strong><br>
                        👑 <strong>1 Solo Walker (Singular: He, She, It, 1 person, 1 animal, 1 object)</strong> needs the magic <strong>S</strong> stick ➔ <strong>i-S</strong> 🪄!<br>
                        🎈 <strong>Groups & Friends (Plural: We, They, You, Children, plural -s)</strong> are strong together and don't need 'S' ➔ <strong>ARE</strong> 🤝!<br>
                        💖 And for myself, <strong>"I"</strong> always takes <strong>AM</strong> ("I am Mirna")!
                    </p>
                </div>

                <!-- 3 HERO VERB CARDS (IS, ARE, AM) -->
                <div class="es-isare-cards-grid">
                    ${IS_ARE_DATA.map(item => {
                        const isActive = state.isAre.activeCard === item.verb;
                        return `
                            <div class="es-isare-card ${isActive ? 'isare-selected' : ''}" 
                                 onclick="EnglishStudio.selectIsAreCard('${item.verb}')"
                                 style="--theme-col: ${item.color};">
                                <div class="es-isare-card-badge">${item.badge}</div>
                                <div class="es-isare-card-emoji">${item.emoji}</div>
                                <div class="es-isare-card-verb">${item.verb.toUpperCase()}</div>
                                <div class="es-isare-card-role">${item.role}</div>
                                <div class="es-isare-card-secret">${item.secret}</div>
                                <button class="es-listen-btn-mini" data-speak="${escAttr(`${item.verb}. ${item.rule}`)}" onclick="event.stopPropagation(); EnglishStudio.speakText(this.dataset.speak)" title="Listen">🔊</button>
                            </div>
                        `;
                    }).join('')}
                </div>

                <!-- ACTIVE VERB SPOTLIGHT DEEP DIVE -->
                <div class="es-pspotlight-card" style="--card-theme: ${activeCard.color};">
                    <div class="es-pspotlight-head">
                        <div class="es-pspotlight-avatar" style="border-color:${activeCard.color}; font-size:2.8rem;">${activeCard.emoji}</div>
                        <div class="es-pspotlight-meta">
                            <div class="es-pspotlight-title-row">
                                <h3 class="es-pspotlight-title">${activeCard.name}</h3>
                                <span class="es-pspotlight-role" style="background:rgba(255,255,255,0.12); color:#ffffff;">${activeCard.role}</span>
                            </div>
                            <p class="es-pspotlight-desc">${activeCard.rule} <strong>${activeCard.secret}</strong></p>
                        </div>
                        <button class="es-spotlight-audio-btn" data-speak="${escAttr(`${activeCard.name}. ${activeCard.rule}. For example: ${activeCard.examples[0]}`)}" onclick="EnglishStudio.speakText(this.dataset.speak)">
                            <span>🔊 Listen to ${activeCard.verb.toUpperCase()}</span>
                        </button>
                    </div>

                    <div class="es-pspotlight-grid">
                        <!-- Col 1: Subject Replacements -->
                        <div class="es-pspotlight-col">
                            <div class="es-pcol-title">🔄 Subjects that take "${activeCard.verb.toUpperCase()}":</div>
                            <div class="es-replaces-chips-container">
                                ${activeCard.replaces.map(w => `
                                    <div class="es-rep-pill">
                                        <span class="es-rep-from">${w}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>

                        <!-- Col 2: Real Sentences from Exam -->
                        <div class="es-pspotlight-col">
                            <div class="es-pcol-title">📖 Real Sentences with "${activeCard.verb.toUpperCase()}":</div>
                            <div class="es-examples-list">
                                ${activeCard.examples.map(ex => `
                                    <div class="es-example-item" data-speak="${escAttr(`${ex}`)}" onclick="EnglishStudio.speakText(this.dataset.speak)">
                                        <span class="es-example-txt">${ex}</span>
                                        <button class="es-listen-btn-mini" title="Listen">🔊</button>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- SPECIAL RULE: THERE IS vs THERE ARE -->
                <div class="es-there-rule-card">
                    <div class="es-there-head">
                        <span class="es-there-badge">🔍 Special Exam Secret</span>
                        <h3 class="es-there-title">How to solve "There IS" vs "There ARE"? 🎯</h3>
                    </div>
                    <p class="es-there-desc">
                        When a sentence starts with <strong>"There ..."</strong>, look at the word <strong>RIGHT AFTER</strong> the blank:
                    </p>
                    <div class="es-there-grid">
                        <div class="es-there-box box-is">
                            <div class="es-there-box-head">
                                <span class="es-there-kw">There IS</span>
                                <span class="es-there-tag">1 Thing (Singular)</span>
                            </div>
                            <div class="es-there-ex">"There <strong>is</strong> <u>one library</u> in our school."</div>
                            <small class="es-there-hint">👉 Look: 'one library' = 1 solo ➔ takes <strong>is</strong>!</small>
                        </div>

                        <div class="es-there-box box-are">
                            <div class="es-there-box-head">
                                <span class="es-there-kw">There ARE</span>
                                <span class="es-there-tag">2+ Things (Plural)</span>
                            </div>
                            <div class="es-there-ex">"There <strong>are</strong> <u>two laboratories</u> downstairs."</div>
                            <small class="es-there-hint">👉 Look: 'two laboratories' = more than 1 ➔ takes <strong>are</strong>!</small>
                        </div>
                    </div>
                </div>

                <!-- INTERACTIVE IS / ARE / AM PRACTICE GAME -->
                <div class="es-pquiz-card" style="border-color:#38bdf8;">
                    <div class="es-pquiz-head">
                        <div class="es-pquiz-icon" style="background:rgba(56,189,248,0.2); border-color:#38bdf8;">🎮</div>
                        <div>
                            <h3 class="es-pquiz-title">Practice Challenge: "Which Verb Belongs Here?"</h3>
                            <div class="es-pquiz-sub">Question ${state.isAre.index + 1} of ${totalQuiz}</div>
                        </div>
                        <div class="es-pquiz-score-pill">⭐ Score: <strong>${state.isAre.score}</strong> stars</div>
                    </div>

                    <div class="es-pquiz-body">
                        <div class="es-pquiz-prompt-box">
                            <div class="es-pquiz-target-badge" style="color:#7dd3fc; background:rgba(56,189,248,0.15); border-color:#38bdf8;">
                                ${quizItem.emoji} ${quizItem.subject}
                            </div>
                            <div class="es-pquiz-question">
                                <strong>${quizItem.subject}</strong> [ ___ ] ${quizItem.predicate}
                            </div>
                            <small style="color:#94a3b8; font-weight:700;">Subject type: ${quizItem.subjectType}</small>
                        </div>

                        <!-- 3 Verb Choice Buttons: IS / ARE / AM -->
                        <div class="es-pquiz-buttons-row">
                            ${quizItem.options.map(v => {
                                const isUser = (state.isAre.feedback && state.isAre.feedback.userChoice === v);
                                const isCorrect = v === quizItem.correct;
                                let btnClass = '';
                                if (isUser && isCorrect) btnClass = 'btn-correct';
                                if (isUser && !isCorrect) btnClass = 'btn-wrong';
                                return `
                                    <button class="es-pquiz-prn-btn ${btnClass}" 
                                            style="min-width: 100px; height: 56px; font-size: 1.4rem;" 
                                            onclick="EnglishStudio.answerIsAreQuiz('${v}')">
                                        <span class="es-pquiz-prn-txt">${v.toUpperCase()}</span>
                                    </button>
                                `;
                            }).join('')}
                        </div>

                        ${state.isAre.feedback ? `
                            <div class="es-pquiz-feedback-box ${state.isAre.feedback.isCorrect ? 'fb-correct' : 'fb-wrong'}">
                                <div class="es-pquiz-fb-msg">${state.isAre.feedback.msg}</div>
                                ${state.isAre.feedback.isCorrect ? `
                                    <button class="es-next-quiz-btn" onclick="EnglishStudio.nextIsAreQuiz()">
                                        <span>Next Question ➔</span>
                                    </button>
                                ` : ''}
                            </div>
                        ` : ''}

                        <div class="es-pquiz-footer">
                            <span>Progress: <strong>${state.isAre.index + 1}</strong> of <strong>${totalQuiz}</strong></span>
                            <button class="es-quick-btn es-btn-reset" onclick="EnglishStudio.resetIsAreQuiz()">
                                <span>🔄 Restart Quiz</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // ── 3.9 TAB: MIRNA'S OFFICIAL PAPER EXAM & CERTIFICATE ────────────────
    function calculateCurrentPaperScore() {
        let total = 0;
        const p = state.paperExam;
        PAPER_EXAM_DATA.part1.items.forEach(it => { if (p.q1[it.id] === it.correct) total++; });
        PAPER_EXAM_DATA.part2.items.forEach(it => { if (p.q2[it.id] === it.correct) total++; });
        PAPER_EXAM_DATA.part3.items.forEach(it => { if (p.q3[it.id] === it.correct) total++; });
        PAPER_EXAM_DATA.part4.items.forEach(it => { if (p.q4[it.id] === it.correct) total++; });
        return total;
    }

    function renderPaperExamTab() {
        const pe = state.paperExam;
        const currentScore = calculateCurrentPaperScore();
        const totalMarks = PAPER_EXAM_DATA.totalMarks; // 20
        const percent = Math.round((currentScore / totalMarks) * 100);

        return `
            <div class="es-paper-panel" dir="ltr">
                <!-- Authentic School Paper Sheet Card -->
                <div class="es-paper-sheet" id="es-paper-sheet-printable">
                    <!-- School & Exam Header -->
                    <div class="es-paper-header">
                        <div class="es-paper-crest-block">
                            <span class="es-paper-crest-icon">🏫</span>
                        </div>
                        <div class="es-paper-header-titles">
                            <h3 class="es-paper-school-name">${PAPER_EXAM_DATA.school}</h3>
                            <div class="es-paper-stage-name">${PAPER_EXAM_DATA.stage}</div>
                            <h2 class="es-paper-exam-title">📄 ${PAPER_EXAM_DATA.title}</h2>
                        </div>
                        <div class="es-paper-seal-stamp">
                            <span class="es-seal-circle">OFFICIAL<br>EXAM SHEET</span>
                        </div>
                    </div>

                    <!-- Student Metadata & Marks Box -->
                    <div class="es-paper-info-grid">
                        <div class="es-info-cell">
                            <span class="cell-label">Student Name:</span>
                            <strong class="cell-val">Mirna ⭐</strong>
                        </div>
                        <div class="es-info-cell">
                            <span class="cell-label">Grade / Stage:</span>
                            <strong class="cell-val">Grade Three (Primary)</strong>
                        </div>
                        <div class="es-info-cell">
                            <span class="cell-label">Subject:</span>
                            <strong class="cell-val">English Grammar & Skills</strong>
                        </div>
                        <div class="es-info-cell">
                            <span class="cell-label">Total Marks:</span>
                            <strong class="cell-val">20 Marks</strong>
                        </div>
                    </div>

                    <!-- Quick Action Bar -->
                    <div class="es-paper-actions-bar">
                        <div class="es-paper-actions-left">
                            <button class="es-paper-btn btn-gold" onclick="EnglishStudio.solvePaperExam100()" title="Fill Model Answers">
                                <span>🪄 100% Model Answers</span>
                            </button>
                            <button class="es-paper-btn btn-reset" onclick="EnglishStudio.resetPaperExam()">
                                <span>🔄 Reset Paper</span>
                            </button>
                            <button class="es-paper-btn btn-print" onclick="EnglishStudio.printPaperCertificate()" title="Print Paper Exam">
                                <span>🖨️ Print Exam Paper</span>
                            </button>
                        </div>
                        ${pe.isGraded && currentScore === 20 ? `
                            <button class="es-paper-btn btn-cert" onclick="EnglishStudio.openPaperCertificate()">
                                <span>🏆 View Golden Certificate!</span>
                            </button>
                        ` : ''}
                    </div>

                    <!-- Live Progress Bar -->
                    <div class="es-paper-progress-bar-wrap">
                        <div class="es-paper-prog-text">
                            <span>Exam Progress: <strong>${currentScore}</strong> of <strong>${totalMarks}</strong> Marks</span>
                            <span>${pe.isGraded ? (currentScore === 20 ? '🌟 Full Score 100% (Distinction)' : '✔️ Graded') : '✍️ In Progress'}</span>
                        </div>
                        <div class="es-paper-prog-track">
                            <div class="es-paper-prog-fill" style="width: ${percent}%;"></div>
                        </div>
                    </div>

                    <!-- ════════ PART 1: VERB TO BE (IS / ARE / AM) [5 MARKS] ════════ -->
                    <div class="es-paper-section">
                        <div class="es-paper-sec-head">
                            <div class="es-paper-sec-badge">PART 1</div>
                            <div class="es-paper-sec-meta">
                                <h4 class="es-paper-sec-title">${PAPER_EXAM_DATA.part1.title}</h4>
                                <span class="es-paper-sec-marks">(${PAPER_EXAM_DATA.part1.marks} Marks)</span>
                            </div>
                        </div>
                        <p class="es-paper-sec-instr">${PAPER_EXAM_DATA.part1.instruction}</p>

                        <div class="es-paper-questions-list">
                            ${PAPER_EXAM_DATA.part1.items.map(it => {
                                const userAns = pe.q1[it.id];
                                const isCorrect = userAns === it.correct;
                                return `
                                    <div class="es-paper-q-row ${pe.isGraded ? (isCorrect ? 'row-correct' : 'row-wrong') : ''}">
                                        <div class="es-paper-q-text">
                                            <span>${it.text}</span>
                                        </div>
                                        <div class="es-paper-options-group">
                                            ${it.options.map(opt => `
                                                <button class="es-paper-opt-pill ${userAns === opt ? 'selected' : ''}" 
                                                        onclick="EnglishStudio.setPaperAnswer('q1', ${it.id}, '${opt}')">
                                                    <span>${opt}</span>
                                                </button>
                                            `).join('')}
                                        </div>
                                        ${pe.isGraded ? `
                                            <div class="es-teacher-mark ${isCorrect ? 'mark-tick' : 'mark-cross'}">
                                                <span>${isCorrect ? '✔️ +1 Mark' : `❌ 0 Mark (${it.clue})`}</span>
                                            </div>
                                        ` : ''}
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>

                    <!-- ════════ PART 2: HAS GOT vs HAVE GOT [5 MARKS] ════════ -->
                    <div class="es-paper-section">
                        <div class="es-paper-sec-head">
                            <div class="es-paper-sec-badge">PART 2</div>
                            <div class="es-paper-sec-meta">
                                <h4 class="es-paper-sec-title">${PAPER_EXAM_DATA.part2.title}</h4>
                                <span class="es-paper-sec-marks">(${PAPER_EXAM_DATA.part2.marks} Marks)</span>
                            </div>
                        </div>
                        <p class="es-paper-sec-instr">${PAPER_EXAM_DATA.part2.instruction}</p>

                        <div class="es-paper-questions-list">
                            ${PAPER_EXAM_DATA.part2.items.map(it => {
                                const userAns = pe.q2[it.id];
                                const isCorrect = userAns === it.correct;
                                return `
                                    <div class="es-paper-q-row ${pe.isGraded ? (isCorrect ? 'row-correct' : 'row-wrong') : ''}">
                                        <div class="es-paper-q-text">
                                            <span>${it.text}</span>
                                        </div>
                                        <div class="es-paper-options-group">
                                            ${it.options.map(opt => `
                                                <button class="es-paper-opt-pill ${userAns === opt ? 'selected' : ''}" 
                                                        onclick="EnglishStudio.setPaperAnswer('q2', ${it.id}, '${opt}')">
                                                    <span>${opt}</span>
                                                </button>
                                            `).join('')}
                                        </div>
                                        ${pe.isGraded ? `
                                            <div class="es-teacher-mark ${isCorrect ? 'mark-tick' : 'mark-cross'}">
                                                <span>${isCorrect ? '✔️ +1 Mark' : `❌ 0 Mark (${it.clue})`}</span>
                                            </div>
                                        ` : ''}
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>

                    <!-- ════════ PART 3: PRONOUN REPLACEMENT [5 MARKS] ════════ -->
                    <div class="es-paper-section">
                        <div class="es-paper-sec-head">
                            <div class="es-paper-sec-badge">PART 3</div>
                            <div class="es-paper-sec-meta">
                                <h4 class="es-paper-sec-title">${PAPER_EXAM_DATA.part3.title}</h4>
                                <span class="es-paper-sec-marks">(${PAPER_EXAM_DATA.part3.marks} Marks)</span>
                            </div>
                        </div>
                        <p class="es-paper-sec-instr">${PAPER_EXAM_DATA.part3.instruction}</p>

                        <div class="es-paper-questions-list">
                            ${PAPER_EXAM_DATA.part3.items.map(it => {
                                const userAns = pe.q3[it.id];
                                const isCorrect = userAns === it.correct;
                                return `
                                    <div class="es-paper-q-row ${pe.isGraded ? (isCorrect ? 'row-correct' : 'row-wrong') : ''}">
                                        <div class="es-paper-q-text">
                                            <span>${it.text}</span>
                                        </div>
                                        <div class="es-paper-options-group">
                                            ${it.options.map(opt => `
                                                <button class="es-paper-opt-pill ${userAns === opt ? 'selected' : ''}" 
                                                        onclick="EnglishStudio.setPaperAnswer('q3', ${it.id}, '${opt}')">
                                                    <span>${opt}</span>
                                                </button>
                                            `).join('')}
                                        </div>
                                        ${pe.isGraded ? `
                                            <div class="es-teacher-mark ${isCorrect ? 'mark-tick' : 'mark-cross'}">
                                                <span>${isCorrect ? '✔️ +1 Mark' : `❌ 0 Mark (${it.clue})`}</span>
                                            </div>
                                        ` : ''}
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>

                    <!-- ════════ PART 4: SENTENCE DETECTIVE [5 MARKS] ════════ -->
                    <div class="es-paper-section">
                        <div class="es-paper-sec-head">
                            <div class="es-paper-sec-badge">PART 4</div>
                            <div class="es-paper-sec-meta">
                                <h4 class="es-paper-sec-title">${PAPER_EXAM_DATA.part4.title}</h4>
                                <span class="es-paper-sec-marks">(${PAPER_EXAM_DATA.part4.marks} Marks)</span>
                            </div>
                        </div>
                        <p class="es-paper-sec-instr">${PAPER_EXAM_DATA.part4.instruction}</p>

                        <div class="es-paper-questions-list">
                            ${PAPER_EXAM_DATA.part4.items.map(it => {
                                const userAns = pe.q4[it.id];
                                const isCorrect = userAns === it.correct;
                                return `
                                    <div class="es-paper-q-row ${pe.isGraded ? (isCorrect ? 'row-correct' : 'row-wrong') : ''}">
                                        <div class="es-paper-q-text">
                                            <span>${it.text}</span>
                                        </div>
                                        <div class="es-paper-options-group">
                                            ${it.options.map(opt => `
                                                <button class="es-paper-opt-pill ${userAns === opt ? 'selected' : ''}" 
                                                        onclick="EnglishStudio.setPaperAnswer('q4', ${it.id}, '${opt}')">
                                                    <span>${opt}</span>
                                                </button>
                                            `).join('')}
                                        </div>
                                        ${pe.isGraded ? `
                                            <div class="es-teacher-mark ${isCorrect ? 'mark-tick' : 'mark-cross'}">
                                                <span>${isCorrect ? '✔️ +1 Mark' : `❌ 0 Mark (${it.clue})`}</span>
                                            </div>
                                        ` : ''}
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>

                    <!-- Paper Footer & Final Submit -->
                    <div class="es-paper-footer">
                        <div class="es-paper-score-summary">
                            <span class="es-sum-label">Teacher Assessment:</span>
                            <span class="es-sum-score">Score: <strong>${currentScore}</strong> / <strong>${totalMarks}</strong> Marks (${percent}%)</span>
                        </div>
                        <div class="es-paper-grade-btn-wrap">
                            <button class="es-paper-grade-btn" onclick="EnglishStudio.gradePaperExam()">
                                <span>${pe.isGraded ? (currentScore === 20 ? '🏆 Claim Golden Certificate!' : '📝 Re-Grade Paper Sheet') : '📝 Submit & Grade My Paper Sheet ➔'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // ── 3.10 PAPER EXAM GOLDEN CERTIFICATE MODAL ─────────────────────────
    function renderPaperCertificateModal() {
        if (!state.paperExam.showCertificate) return '';

        return `
            <div class="es-modal-overlay" onclick="EnglishStudio.closePaperCertificate()">
                <div class="es-paper-cert-card" onclick="event.stopPropagation()">
                    <div class="es-cert-ribbon">🏆 CERTIFICATE OF GRAMMAR EXCELLENCE 🌟</div>
                    <div class="es-cert-school">Mnahel Al-Khairat Primary School • Grade Three</div>
                    <div class="es-cert-subtitle">Official English Grammar Distinction Examination</div>
                    
                    <div class="es-cert-recipient">
                        <span class="es-cert-present">This Royal Certificate of Distinction is proudly presented to:</span>
                        <h2 class="es-cert-name">MIRNA ⭐</h2>
                    </div>

                    <div class="es-cert-body">
                        In recognition of outstanding academic mastery and achieving a perfect full score of 
                        <strong>20 out of 20 (100%)</strong> across all examination sections:
                        Personal Pronouns (I, He, She, It, We, They), Verb To Be (is & are), Possession (has got & have got), and Sentence Detective!
                    </div>

                    <div class="es-cert-stamp-row">
                        <div class="es-cert-stamp">
                            <span>💯 20/20 Full Score</span>
                            <small>Grade 3 Grammar Star</small>
                        </div>
                        <div class="es-cert-stamp">
                            <span>👑 Distinction</span>
                            <small>Mnahel Al-Khairat School</small>
                        </div>
                    </div>

                    <div class="es-cert-signature-row">
                        <div class="es-cert-sig-box">
                            <span class="sig-line">Mrs. Mnahel Al-Khairat</span>
                            <span class="sig-title">Head of English Department</span>
                        </div>
                        <div class="es-cert-sig-box">
                            <span class="sig-line">Grade 3 Supervisor</span>
                            <span class="sig-title">Classroom English Teacher</span>
                        </div>
                    </div>

                    <div class="es-cert-actions">
                        <button class="es-cert-btn btn-print-cert" onclick="EnglishStudio.printPaperCertificate()">
                            <span>🖨️ Print / Save Certificate PDF</span>
                        </button>
                        <button class="es-cert-btn" onclick="EnglishStudio.closePaperCertificate()">
                            <span>🎉 Well Done Mirna! Close</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // ── IS vs ARE MASTER HANDLERS ─────────────────────────────────────────
    function selectIsAreCard(cardVerb) {
        sound.playChime('click');
        state.isAre.activeCard = cardVerb;
        render();
    }

    function answerIsAreQuiz(chosenVerb) {
        const item = IS_ARE_CHALLENGES[state.isAre.index % IS_ARE_CHALLENGES.length];
        const isCorrect = chosenVerb.toLowerCase() === item.correct.toLowerCase();

        if (isCorrect) {
            sound.playChime('correct');
            state.stars += 2;
            state.isAre.score++;
            state.isAre.feedback = {
                isCorrect: true,
                userChoice: chosenVerb,
                msg: `🎉 Brilliant Mirna! "${item.subject}" ➔ "${item.correct.toUpperCase()}"! 🎯`
            };
        } else {
            sound.playChime('wrong');
            state.isAre.feedback = {
                isCorrect: false,
                userChoice: chosenVerb,
                msg: `Almost! ${item.clue} Try again! 🌸`
            };
        }
        render();
    }

    function nextIsAreQuiz() {
        sound.playChime('click');
        state.isAre.index++;
        state.isAre.feedback = null;
        render();
    }

    function resetIsAreQuiz() {
        sound.playChime('click');
        state.isAre.index = 0;
        state.isAre.score = 0;
        state.isAre.feedback = null;
        render();
    }

    // ── PAPER EXAM HANDLERS ───────────────────────────────────────────────
    function setPaperAnswer(qKey, index, val) {
        sound.playChime('click');
        if (state.paperExam[qKey]) {
            state.paperExam[qKey][index] = val;
        }
        render();
    }

    function solvePaperExam100() {
        sound.playChime('fanfare');
        PAPER_EXAM_DATA.part1.items.forEach(it => { state.paperExam.q1[it.id] = it.correct; });
        PAPER_EXAM_DATA.part2.items.forEach(it => { state.paperExam.q2[it.id] = it.correct; });
        PAPER_EXAM_DATA.part3.items.forEach(it => { state.paperExam.q3[it.id] = it.correct; });
        PAPER_EXAM_DATA.part4.items.forEach(it => { state.paperExam.q4[it.id] = it.correct; });
        state.paperExam.isGraded = true;
        state.paperExam.score = 20;
        state.paperExam.showModelAnswers = true;
        render();
    }

    function gradePaperExam() {
        const score = calculateCurrentPaperScore();
        state.paperExam.isGraded = true;
        state.paperExam.score = score;

        if (score === 20) {
            sound.playChime('fanfare');
            state.stars += 25;
            triggerConfetti();
            state.paperExam.showCertificate = true;
        } else if (score >= 14) {
            sound.playChime('correct');
            state.stars += 10;
        } else {
            sound.playChime('wrong');
            state.stars += 4;
        }
        render();
    }

    function resetPaperExam() {
        sound.playChime('click');
        state.paperExam.q1 = { 1: null, 2: null, 3: null, 4: null, 5: null };
        state.paperExam.q2 = { 1: null, 2: null, 3: null, 4: null, 5: null };
        state.paperExam.q3 = { 1: null, 2: null, 3: null, 4: null, 5: null };
        state.paperExam.q4 = { 1: null, 2: null, 3: null, 4: null, 5: null };
        state.paperExam.isGraded = false;
        state.paperExam.score = 0;
        state.paperExam.showModelAnswers = false;
        state.paperExam.showCertificate = false;
        render();
    }

    function openPaperCertificate() {
        sound.playChime('fanfare');
        state.paperExam.showCertificate = true;
        triggerConfetti();
        render();
    }

    function closePaperCertificate() {
        state.paperExam.showCertificate = false;
        render();
    }

    function printPaperCertificate() {
        window.print();
    }

    function togglePracticeLab() {
        sound.playChime('click');
        state.showPracticeLab = !state.showPracticeLab;
        if (state.showPracticeLab && !['guide', 'game', 'matcher', 'exam'].includes(state.activeTab)) {
            state.activeTab = 'game';
        }
        render();
    }

    // ── PRONOUN MASTER HANDLERS ───────────────────────────────────────────
    function selectPronounCard(pronoun) {
        sound.playChime('click');
        state.activePronounCard = pronoun;
        render();
    }

    function answerPronounQuiz(chosenPronoun) {
        const item = PRONOUN_QUIZ_ITEMS[state.pronounIndex % PRONOUN_QUIZ_ITEMS.length];
        const isCorrect = chosenPronoun.toLowerCase() === item.correct.toLowerCase();

        if (isCorrect) {
            sound.playChime('correct');
            state.stars += 2;
            state.pronounScore++;
            state.pronounFeedback = {
                isCorrect: true,
                userChoice: chosenPronoun,
                msg: `🎉 Brilliant Mirna! "${item.subject}" = "${item.correct.toUpperCase()}"! 🎯`
            };
        } else {
            sound.playChime('wrong');
            state.pronounFeedback = {
                isCorrect: false,
                userChoice: chosenPronoun,
                msg: `Almost! ${item.hint}. Try again! 🌸`
            };
        }
        render();
    }

    function nextPronounQuiz() {
        sound.playChime('click');
        state.pronounIndex++;
        state.pronounFeedback = null;
        render();
    }

    function resetPronounQuiz() {
        sound.playChime('click');
        state.pronounIndex = 0;
        state.pronounScore = 0;
        state.pronounFeedback = null;
        render();
    }

    // ── SUBJECT SCANNER HANDLERS ──────────────────────────────────────────
    function scanPronounStep(chosenPronoun) {
        const item = SUBJECT_SCANNER_CHALLENGES[state.scannerIndex % SUBJECT_SCANNER_CHALLENGES.length];
        const isCorrect = chosenPronoun.toLowerCase() === item.pronoun.toLowerCase();

        if (isCorrect) {
            sound.playChime('correct');
            state.scannerStep = 2;
            state.scannerUserPronoun = chosenPronoun;
            state.scannerFeedback = null;
        } else {
            sound.playChime('wrong');
            state.scannerFeedback = {
                isCorrect: false,
                title: 'Check the Subject again!',
                formula: `Hint: "${item.subject}" represents "${item.pronoun}". Try selecting "${item.pronoun}"!`
            };
        }
        render();
    }

    function scanVerbStep(chosenVerb) {
        const item = SUBJECT_SCANNER_CHALLENGES[state.scannerIndex % SUBJECT_SCANNER_CHALLENGES.length];
        const isCorrect = chosenVerb.toLowerCase() === item.correctVerb.toLowerCase();

        if (isCorrect) {
            sound.playChime('fanfare');
            state.stars += 3;
            state.scannerScore++;
            state.scannerUserVerb = chosenVerb;
            state.scannerFeedback = {
                isCorrect: true,
                title: `🎉 100% Correct! You Mastered It!`,
                formula: `Rule: ${item.subject} = ${item.pronoun} ➔ ${item.correctVerb}!`
            };
            triggerConfetti();
            speakText(`${item.subject} ${item.correctVerb} ${item.restOfSentence}`);
        } else {
            sound.playChime('wrong');
            state.scannerFeedback = {
                isCorrect: false,
                title: 'Almost! Check the team rule:',
                formula: item.clue
            };
        }
        render();
    }

    function nextScannerItem() {
        sound.playChime('click');
        state.scannerIndex++;
        state.scannerStep = 1;
        state.scannerUserPronoun = null;
        state.scannerUserVerb = null;
        state.scannerFeedback = null;
        render();
    }

    function resetScanner() {
        sound.playChime('click');
        state.scannerIndex = 0;
        state.scannerStep = 1;
        state.scannerScore = 0;
        state.scannerUserPronoun = null;
        state.scannerUserVerb = null;
        state.scannerFeedback = null;
        render();
    }

    // ── 4. TAB 1: VISUAL SECRET GUIDE ────────────────────────────────────
    function renderGuideTab() {
        return `
            <div class="es-guide-panel">
                <!-- Hero Motivational Banner -->
                <div class="es-hero-banner">
                    <div class="es-hero-content">
                        <h3>سران بسيطان جداً يا ميرنا لحل السؤال 4 والسؤال 5 كالعباقرة! 🌟</h3>
                        <p>
                            لا داعي لحفظ صفحات طويلة! الإنجليزية لعبة ذكية فيها <strong>"عصا حرف الـ S السحرية"</strong> للسؤال 4، 
                            و<strong>"كلمات السر للمحقق الصغير"</strong> للسؤال 5. شاهدي الفرق واضغطي لسماع النطق الإنجليزي الصحيح!
                        </p>
                    </div>
                    <div class="es-hero-badge">
                        <span>Grade 3</span><br>
                        <small>Smart Clues</small>
                    </div>
                </div>

                <!-- SECTION 1: HAVE GOT vs HAS GOT -->
                <div class="es-teams-grid">
                    <!-- Team 1: Has Got (The Solo S-Team) -->
                    <div class="es-team-card es-team-has">
                        <div class="es-team-header">
                            <span class="es-team-badge">👑 فريق المفرد والـ S السحرية</span>
                            <span class="es-team-keyword">has got</span>
                        </div>
                        <div class="es-team-rule-box">
                            <strong>السر الذهبي 🪄:</strong> أي شخص أو شيء <strong>واحد فقط</strong> يمشي لوحده، يحتاج 
                            <strong>عصا حرف الـ S</strong> حتى لا يقع! لذلك نضع له <strong>ha<span style="color:#f59e0b;font-size:1.15em;">S</span> got</strong>.
                        </div>
                        <div class="es-team-members">
                            <span class="es-member-pill highlight-s"><span>👦</span> He</span>
                            <span class="es-member-pill highlight-s"><span>👧</span> She</span>
                            <span class="es-member-pill highlight-s"><span>🐱</span> It</span>
                            <span class="es-member-pill highlight-s"><span>🧸</span> The girl</span>
                            <span class="es-member-pill highlight-s"><span>🎀</span> Sara</span>
                        </div>
                        <div class="es-examples-list">
                            <div class="es-example-item">
                                <span>The girl <strong>has got</strong> a teddy bear.</span>
                                <button class="es-listen-btn" onclick="EnglishStudio.speak('The girl has got a teddy bear')">🔊</button>
                            </div>
                            <div class="es-example-item">
                                <span>Sara <strong>has got</strong> two brothers.</span>
                                <button class="es-listen-btn" onclick="EnglishStudio.speak('Sara has got two brothers')">🔊</button>
                            </div>
                        </div>
                    </div>

                    <!-- Team 2: Have Got (The Group Club) -->
                    <div class="es-team-card es-team-have">
                        <div class="es-team-header">
                            <span class="es-team-badge">🎈 فريق الأصدقاء والجمع + I</span>
                            <span class="es-team-keyword">have got</span>
                        </div>
                        <div class="es-team-rule-box">
                            <strong>السر الذهبي 🤝:</strong> عندما نكون <strong>جماعة أو أصدقاء</strong>، فنحن أقوياء ولا نحتاج عصا الـ S! 
                            ومعهم <strong>I (أنا البطلة)</strong> دائماً مع الفريق القوي: <strong>have got</strong>.
                        </div>
                        <div class="es-team-members">
                            <span class="es-member-pill highlight-team"><span>🌟</span> I (أنا)</span>
                            <span class="es-member-pill highlight-team"><span>👫</span> They (هم)</span>
                            <span class="es-member-pill highlight-team"><span>👨‍👩‍👧‍👦</span> We (نحن)</span>
                            <span class="es-member-pill highlight-team"><span>👉</span> You (أنت)</span>
                        </div>
                        <div class="es-examples-list">
                            <div class="es-example-item">
                                <span>They <strong>have got</strong> a red sofa.</span>
                                <button class="es-listen-btn" onclick="EnglishStudio.speak('They have got a red sofa')">🔊</button>
                            </div>
                            <div class="es-example-item">
                                <span>I <strong>have got</strong> a big family.</span>
                                <button class="es-listen-btn" onclick="EnglishStudio.speak('I have got a big family')">🔊</button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- SECTION 2: SECRET CLUE DETECTIVE FOR Q5 -->
                <div class="es-clues-section">
                    <div class="es-clues-header">
                        <h3>🕵️‍♀️ سر السؤال الخامس: كيف تصطادين الإجابة بدون حيرة؟ (Secret Clues)</h3>
                        <span style="color:#38bdf8;font-weight:800;font-size:0.9rem;">ابحثي عن التوأم في الإجابة! ✨</span>
                    </div>

                    <div class="es-clues-grid">
                        <div class="es-clue-card">
                            <div class="es-clue-q"><span>1.</span> How are you?</div>
                            <div class="es-clue-key">🔍 كلمة السر: How (تسأل عن حالك)</div>
                            <div class="es-clue-ans">🎯 الإجابة: "I'm <strong>fine</strong>. <strong>Thank you</strong>."</div>
                            <button class="es-listen-btn" style="margin-top:6px;" onclick="EnglishStudio.speak('How are you? I am fine, thank you')">🔊 استمعي للحوار</button>
                        </div>

                        <div class="es-clue-card">
                            <div class="es-clue-q"><span>2.</span> Where do you live?</div>
                            <div class="es-clue-key">🔍 كلمة السر: Where (أين) + live (يعيش)</div>
                            <div class="es-clue-ans">🎯 الإجابة: "I <strong>live</strong> in a <strong>flat</strong>..."</div>
                            <button class="es-listen-btn" style="margin-top:6px;" onclick="EnglishStudio.speak('Where do you live? I live in a flat with my parents')">🔊 استمعي للحوار</button>
                        </div>

                        <div class="es-clue-card">
                            <div class="es-clue-q"><span>3.</span> What lessons have we got today?</div>
                            <div class="es-clue-key">🔍 كلمة السر: lessons (حصص) + today (اليوم)</div>
                            <div class="es-clue-ans">🎯 الإجابة: "<strong>Today</strong> we've got <strong>Maths and science</strong>."</div>
                            <button class="es-listen-btn" style="margin-top:6px;" onclick="EnglishStudio.speak('What lessons have we got today? Today we have got Maths and science')">🔊 استمعي للحوار</button>
                        </div>

                        <div class="es-clue-card">
                            <div class="es-clue-q"><span>4.</span> What's your favourite lesson?</div>
                            <div class="es-clue-key">🔍 كلمة السر: favourite (المفضلة)</div>
                            <div class="es-clue-ans">🎯 الإجابة: "My <strong>favourite</strong> lesson is <strong>Sports</strong>."</div>
                            <button class="es-listen-btn" style="margin-top:6px;" onclick="EnglishStudio.speak('What is your favourite lesson? My favourite lesson is Sports')">🔊 استمعي للحوار</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // ── 5. TAB 2: INTERACTIVE GAME (THE S-CHEST CHALLENGE) ────────────────
    function renderGameTab() {
        const item = haveHasChallenges[state.gameIndex];
        const isCompleted = state.gameIndex >= haveHasChallenges.length;

        if (isCompleted) {
            return `
                <div class="es-game-panel">
                    <div class="es-challenge-card" style="padding: 36px;">
                        <div style="font-size: 4rem;">🏆🎉</div>
                        <h2 style="color: #fef08a; margin: 0;">أحسنتِ يا بطلة الإنجليزية ميرنا!</h2>
                        <p style="color: #cbd5e1; font-size: 1.05rem;">أتقنتِ قاعدة Have got و Has got بنسبة 100%!</p>
                        <button class="es-tab-btn active" style="font-size: 1.1rem; padding: 12px 28px;" onclick="EnglishStudio.restartGame()">
                            🔄 العبي مرة أخرى للتحدي
                        </button>
                    </div>
                </div>
            `;
        }

        return `
            <div class="es-game-panel">
                <!-- Round HUD Tracker -->
                <div class="es-round-hud">
                    <div style="font-weight: 800; color: #94a3b8;">
                        تحدي الملكية: <span style="color:#ffffff;">السؤال ${state.gameIndex + 1} من ${haveHasChallenges.length}</span>
                    </div>
                    <div class="es-progress-tracker">
                        ${haveHasChallenges.map((c, i) => `
                            <div class="es-prog-dot ${i < state.gameIndex ? 'done' : (i === state.gameIndex ? 'current' : '')}"></div>
                        `).join('')}
                    </div>
                </div>

                <!-- Main Challenge Card -->
                <div class="es-challenge-card">
                    <div class="es-card-illustration">${item.emoji}</div>

                    <div class="es-sentence-box">
                        <span>${item.subject}</span>
                        <span class="es-slot-blank ${state.isAnswered ? 'filled-correct' : ''}">
                            ${state.isAnswered ? item.answer : '________'}
                        </span>
                        <span>${item.object}</span>
                    </div>

                    <button class="es-listen-btn" data-speak="${escAttr(`${item.fullSentence}`)}" onclick="EnglishStudio.speak(this.dataset.speak)">
                        <span>🔊 استمعي للجملة كاملة</span>
                    </button>

                    <!-- Choice Buttons -->
                    <div class="es-choices-wrap">
                        <button class="es-choice-btn es-btn-have" ${state.isAnswered ? 'disabled' : ''} onclick="EnglishStudio.chooseHaveHas('have got')">
                            <span>have got</span>
                            <small>فريق الجمع + I 🎈</small>
                        </button>
                        <button class="es-choice-btn es-btn-has" ${state.isAnswered ? 'disabled' : ''} onclick="EnglishStudio.chooseHaveHas('has got')">
                            <span>ha<strong style="text-decoration:underline;">s</strong> got</span>
                            <small>المفرد مع عصا الـ S 👑</small>
                        </button>
                    </div>

                    <!-- Instant Feedback Message -->
                    ${state.gameFeedback ? `
                        <div class="es-feedback-bar ${state.gameFeedbackType}">
                            ${state.gameFeedback}
                        </div>
                    ` : '<div style="min-height: 40px;"></div>'}

                    ${state.isAnswered ? `
                        <button class="es-tab-btn active" style="margin-top: 10px; font-size: 1rem; padding: 10px 24px;" onclick="EnglishStudio.nextGameQuestion()">
                            التالي ➔
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
    }

    // ── 6. TAB 3: DETECTIVE MATCHER (لعبة توصيل الأسئلة) ──────────────────
    function shuffleArray(arr) {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    function getShuffledAnswers() {
        let answers = detectivePairs.map(p => ({
            letter: p.letter,
            answer: p.answer,
            targetQId: p.id,
            emoji: p.emoji
        }));

        let shuffled = shuffleArray(answers);
        // Ensure no answer item sits on the exact same row index as its matching question
        let attempts = 0;
        while (attempts < 20 && shuffled.some((item, idx) => item.targetQId === detectivePairs[idx].id)) {
            shuffled = shuffleArray(answers);
            attempts++;
        }
        return shuffled;
    }

    function renderMatcherTab() {
        if (!state.matcherShuffledAnswers || state.matcherShuffledAnswers.length === 0) {
            state.matcherShuffledAnswers = getShuffledAnswers();
        }

        const allPaired = Object.keys(state.matcherPairs).length === detectivePairs.length;

        return `
            <div class="es-game-panel">
                <div class="es-hero-banner" style="background: linear-gradient(135deg, #1e293b, #0f172a); border-color: #38bdf8;">
                    <div class="es-hero-content">
                        <h3>🕵️‍♀️ مهمة المحقق الذكي: صيد كلمات السر وتوصيل الحوار!</h3>
                        <p>اضغطي على السؤال أولاً ليضيء باللون الذهبي ✨، ثم ابحثي عن الكلمة التوأم واضغطي على الإجابة المطابقة!</p>
                    </div>
                    <button class="es-tab-btn" onclick="EnglishStudio.resetMatcher()">🔀 خلط وإعادة التوصيل</button>
                </div>

                <div class="es-matcher-container">
                    <div class="es-matcher-grid">
                        <!-- Questions Column (Right in RTL) -->
                        <div class="es-cards-stack">
                            <div class="es-column-title">❓ الأسئلة (Questions)</div>
                            ${detectivePairs.map((pair, idx) => {
                                const isPaired = !!state.matcherPairs[pair.id];
                                const isSelected = state.matcherSelectedQ === pair.id;
                                const pairedLetter = state.matcherPairs[pair.id];
                                return `
                                    <div class="es-match-card ${isPaired ? 'paired' : ''} ${isSelected ? 'selected' : ''}" 
                                         onclick="${isPaired ? '' : `EnglishStudio.selectMatcherQ('${pair.id}')`}">
                                        <div style="display: flex; align-items: center; gap: 10px; flex: 1;">
                                            <span class="es-card-badge-num">${idx + 1}</span>
                                            <span>${pair.question}</span>
                                            ${isPaired ? `<span class="es-paired-badge">✓ (${pairedLetter})</span>` : ''}
                                        </div>
                                        <button class="es-listen-btn" data-speak="${escAttr(`${pair.question}`)}" onclick="event.stopPropagation(); EnglishStudio.speak(this.dataset.speak)">🔊</button>
                                    </div>
                                `;
                            }).join('')}
                        </div>

                        <!-- Answers Column (Shuffled Randomly on the Left in RTL) -->
                        <div class="es-cards-stack">
                            <div class="es-column-title">💬 الإجابات العشوائية (Answers) 🔀</div>
                            ${state.matcherShuffledAnswers.map(item => {
                                const matchedEntry = Object.entries(state.matcherPairs).find(([qId, ltr]) => ltr === item.letter);
                                const isMatched = !!matchedEntry;
                                const matchedQIdx = matchedEntry ? detectivePairs.findIndex(p => p.id === matchedEntry[0]) + 1 : null;
                                const isShaking = state.matcherWrongShake === item.letter;
                                return `
                                    <div class="es-match-card ${isMatched ? 'paired' : ''} ${isShaking ? 'shake-wrong' : ''}" 
                                         onclick="${isMatched ? '' : `EnglishStudio.matchAnswer('${item.letter}')`}">
                                        <div style="display: flex; align-items: center; gap: 10px; flex: 1;">
                                            <span class="es-card-badge-num" style="background:#4f46e5;">${item.letter}</span>
                                            <span>${item.answer}</span>
                                            ${isMatched ? `<span class="es-paired-badge">✓ سؤال ${matchedQIdx}</span>` : ''}
                                        </div>
                                        <button class="es-listen-btn" data-speak="${escAttr(`${item.answer}`)}" onclick="event.stopPropagation(); EnglishStudio.speak(this.dataset.speak)">🔊</button>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>

                    ${allPaired ? `
                        <div style="text-align:center; margin-top:20px; animation: esPopIn 0.3s ease;">
                            <div style="font-size: 3rem;">🌟🎉</div>
                            <h3 style="color:#6ee7b7; margin:6px 0;">رائعة يا ميرنا! قمتِ بتوصيل جميع الأسئلة كالمحترفين!</h3>
                            <button class="es-tab-btn active" style="font-size:1.05rem; padding:10px 24px;" onclick="EnglishStudio.setTab('exam')">
                                جربي الآن حل ورقة الامتحان الحقيقية ➔
                            </button>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    // ── 7. TAB 4: REAL EXAM SIMULATOR (محاكي ورقة الامتحان) ───────────────
    function renderExamTab() {
        return `
            <div class="es-exam-sheet">
                <!-- Exam Sheet Header -->
                <div class="es-exam-header">
                    <div>
                        <span class="es-exam-title-badge">English Test - Grade 3</span>
                        <h2 style="margin: 8px 0 0 0; font-size: 1.35rem; color: #1e1b4b;">Model B: Mirna's Practice Paper</h2>
                    </div>
                    <div>
                        ${state.examGraded ? `
                            <div class="es-exam-score-display">
                                النتيجة: <strong>${state.examScore} / 8</strong> ⭐
                            </div>
                        ` : `
                            <span style="color:#64748b; font-weight:700; font-size:0.9rem;">Mark: ___ / 8</span>
                        `}
                    </div>
                </div>

                <!-- Q4: Look and circle (have got / has got) -->
                <div class="es-exam-section">
                    <div class="es-exam-sec-title">
                        <span><strong>Q4</strong> Look and circle (have got / has got).</span>
                        <span class="es-exam-mark-chip">( 4 / 4 )</span>
                    </div>

                    <div class="es-exam-q4-grid">
                        <!-- Q4 - 1: They have got a red sofa -->
                        <div class="es-exam-q4-card">
                            <div class="es-exam-q4-img">🛋️</div>
                            <div class="es-exam-q4-text">
                                <div>1- They</div>
                                <div style="margin-top: 4px;">
                                    (
                                    <span class="es-circle-option ${getQ4Class(1, 'have got')}" onclick="EnglishStudio.circleQ4(1, 'have got')">have got</span>
                                    /
                                    <span class="es-circle-option ${getQ4Class(1, 'has got')}" onclick="EnglishStudio.circleQ4(1, 'has got')">has got</span>
                                    )
                                </div>
                                <div>a red sofa.</div>
                            </div>
                            <button class="es-listen-btn" onclick="EnglishStudio.speak('They have got a red sofa')">🔊</button>
                        </div>

                        <!-- Q4 - 2: The girl has got a teddy bear -->
                        <div class="es-exam-q4-card">
                            <div class="es-exam-q4-img">🧸</div>
                            <div class="es-exam-q4-text">
                                <div>2- The girl</div>
                                <div style="margin-top: 4px;">
                                    (
                                    <span class="es-circle-option ${getQ4Class(2, 'have got')}" onclick="EnglishStudio.circleQ4(2, 'have got')">have got</span>
                                    /
                                    <span class="es-circle-option ${getQ4Class(2, 'has got')}" onclick="EnglishStudio.circleQ4(2, 'has got')">has got</span>
                                    )
                                </div>
                                <div>a teddy bear.</div>
                            </div>
                            <button class="es-listen-btn" onclick="EnglishStudio.speak('The girl has got a teddy bear')">🔊</button>
                        </div>

                        <!-- Q4 - 3: I have got a big family -->
                        <div class="es-exam-q4-card">
                            <div class="es-exam-q4-img">👨‍👩‍👧‍👦</div>
                            <div class="es-exam-q4-text">
                                <div>3- I</div>
                                <div style="margin-top: 4px;">
                                    (
                                    <span class="es-circle-option ${getQ4Class(3, 'have got')}" onclick="EnglishStudio.circleQ4(3, 'have got')">have got</span>
                                    /
                                    <span class="es-circle-option ${getQ4Class(3, 'has got')}" onclick="EnglishStudio.circleQ4(3, 'has got')">has got</span>
                                    )
                                </div>
                                <div>a big family.</div>
                            </div>
                            <button class="es-listen-btn" onclick="EnglishStudio.speak('I have got a big family')">🔊</button>
                        </div>

                        <!-- Q4 - 4: Sara has got two brothers -->
                        <div class="es-exam-q4-card">
                            <div class="es-exam-q4-img">👧</div>
                            <div class="es-exam-q4-text">
                                <div>4- Sara</div>
                                <div style="margin-top: 4px;">
                                    (
                                    <span class="es-circle-option ${getQ4Class(4, 'have got')}" onclick="EnglishStudio.circleQ4(4, 'have got')">have got</span>
                                    /
                                    <span class="es-circle-option ${getQ4Class(4, 'has got')}" onclick="EnglishStudio.circleQ4(4, 'has got')">has got</span>
                                    )
                                </div>
                                <div>two brothers.</div>
                            </div>
                            <button class="es-listen-btn" onclick="EnglishStudio.speak('Sara has got two brothers')">🔊</button>
                        </div>
                    </div>
                </div>

                <!-- Q5: Read and match. (write the letter) -->
                <div class="es-exam-section">
                    <div class="es-exam-sec-title">
                        <span><strong>Q5</strong> Read and match. (write the letter)</span>
                        <span class="es-exam-mark-chip">( 4 / 4 )</span>
                    </div>

                    <div class="es-exam-q5-container">
                        <div class="es-exam-q5-row">
                            <span class="es-q5-q-text">1- How are you?</span>
                            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                                ${renderQ5Chips(1)}
                                <span style="display:flex; align-items:center; gap:6px;">
                                    <span>(</span>
                                    <input type="text" maxlength="1" class="es-q5-input-box ${getQ5Class(1, 'd')}" 
                                           value="${state.examQ5Answers[1]}" 
                                           oninput="EnglishStudio.inputQ5(1, this.value)" 
                                           placeholder="?">
                                    <span>)</span>
                                </span>
                            </div>
                        </div>

                        <div class="es-exam-q5-row">
                            <span class="es-q5-q-text">2- Where do you live?</span>
                            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                                ${renderQ5Chips(2)}
                                <span style="display:flex; align-items:center; gap:6px;">
                                    <span>(</span>
                                    <input type="text" maxlength="1" class="es-q5-input-box ${getQ5Class(2, 'b')}" 
                                           value="${state.examQ5Answers[2]}" 
                                           oninput="EnglishStudio.inputQ5(2, this.value)" 
                                           placeholder="?">
                                    <span>)</span>
                                </span>
                            </div>
                        </div>

                        <div class="es-exam-q5-row">
                            <span class="es-q5-q-text">3- What lessons have we got today?</span>
                            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                                ${renderQ5Chips(3)}
                                <span style="display:flex; align-items:center; gap:6px;">
                                    <span>(</span>
                                    <input type="text" maxlength="1" class="es-q5-input-box ${getQ5Class(3, 'a')}" 
                                           value="${state.examQ5Answers[3]}" 
                                           oninput="EnglishStudio.inputQ5(3, this.value)" 
                                           placeholder="?">
                                    <span>)</span>
                                </span>
                            </div>
                        </div>

                        <div class="es-exam-q5-row">
                            <span class="es-q5-q-text">4- What's your favourite lesson?</span>
                            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                                ${renderQ5Chips(4)}
                                <span style="display:flex; align-items:center; gap:6px;">
                                    <span>(</span>
                                    <input type="text" maxlength="1" class="es-q5-input-box ${getQ5Class(4, 'c')}" 
                                           value="${state.examQ5Answers[4]}" 
                                           oninput="EnglishStudio.inputQ5(4, this.value)" 
                                           placeholder="?">
                                    <span>)</span>
                                </span>
                            </div>
                        </div>
                    </div>

                    <!-- Answers Reference Palette -->
                    <div class="es-q5-options-palette">
                        <div class="es-palette-item"><strong>a-</strong> Today we've got Maths and science.</div>
                        <div class="es-palette-item"><strong>b-</strong> I live in a flat with my parents.</div>
                        <div class="es-palette-item"><strong>c-</strong> My favourite lesson is Sports.</div>
                        <div class="es-palette-item"><strong>d-</strong> I'm fine. Thank you.</div>
                    </div>
                </div>

                <!-- Submit / Check Button -->
                <button class="es-exam-submit-btn" onclick="EnglishStudio.gradeExam()">
                    <span>✨ صحح إجاباتي وتأكد من فهمي!</span>
                </button>
            </div>
        `;
    }

    function renderQ5Chips(qNum) {
        const cur = (state.examQ5Answers[qNum] || '').toLowerCase().trim();
        return `
            <div class="es-q5-choice-chips" role="group" aria-label="اختر إجابة السؤال ${qNum}">
                ${['a', 'b', 'c', 'd'].map(ltr => `
                    <button type="button" class="es-q5-chip ${cur === ltr ? 'active' : ''}" 
                            onclick="EnglishStudio.selectQ5Letter(${qNum}, '${ltr}')" 
                            title="اختر الحرف ${ltr}">
                        ${ltr}
                    </button>
                `).join('')}
            </div>
        `;
    }

    function getQ4Class(qNum, choice) {
        const userChoice = state.examQ4Answers[qNum];
        if (!state.examGraded) {
            return userChoice === choice ? 'selected' : '';
        }
        // Correct answers: 1: have got, 2: has got, 3: have got, 4: has got
        const correctAnswers = { 1: 'have got', 2: 'has got', 3: 'have got', 4: 'has got' };
        if (choice === correctAnswers[qNum]) {
            return 'is-correct';
        }
        if (userChoice === choice && userChoice !== correctAnswers[qNum]) {
            return 'is-wrong';
        }
        return '';
    }

    function getQ5Class(qNum, correctLetter) {
        if (!state.examGraded) return '';
        const userAns = (state.examQ5Answers[qNum] || '').toLowerCase().trim();
        return userAns === correctLetter ? 'correct' : 'wrong';
    }

    // ── 8. CELEBRATION MODAL ──────────────────────────────────────────────
    function renderModal() {
        if (!state.showModal || !state.modalData) return '';
        const m = state.modalData;

        return `
            <div class="es-modal-overlay">
                <div class="es-modal-card">
                    <div class="es-modal-badge">${m.badge}</div>
                    <h2 class="es-modal-title">${m.title}</h2>
                    <p class="es-modal-sub">${m.subtitle}</p>
                    <button class="es-tab-btn active" style="font-size:1.05rem; padding:12px 28px;" onclick="EnglishStudio.closeModal()">
                        <span>ممتاز! متابعة 🚀</span>
                    </button>
                </div>
            </div>
        `;
    }

    // ── 9. ACTION HANDLERS ────────────────────────────────────────────────
    function setTab(tabId) {
        sound.playChime('click');
        state.activeTab = tabId;
        if (tabId === 'matcher' && (!state.matcherShuffledAnswers || state.matcherShuffledAnswers.length === 0)) {
            state.matcherShuffledAnswers = getShuffledAnswers();
        }
        render();
    }

    function speak(text) {
        sound.speak(text);
    }

    // Game 1: Have / Has Choice
    function chooseHaveHas(choice) {
        if (state.isAnswered) return;
        const currentItem = haveHasChallenges[state.gameIndex];
        const isCorrect = choice === currentItem.answer;

        state.isAnswered = true;

        if (isCorrect) {
            sound.playChime('correct');
            state.stars += 2;
            state.gameScore++;
            state.gameFeedback = `🎉 أحسنتِ يا ميرنا! إجابة صحيحة: <strong>${currentItem.subject} ${currentItem.answer} ${currentItem.object}</strong>`;
            state.gameFeedbackType = 'correct';
            sound.speak(currentItem.fullSentence);
            triggerConfetti();
        } else {
            sound.playChime('wrong');
            state.gameFeedback = `💡 انتبهي يا ميرنا: ${currentItem.hintAr}`;
            state.gameFeedbackType = 'incorrect';
        }

        render();
    }

    function nextGameQuestion() {
        sound.playChime('click');
        state.gameIndex++;
        state.isAnswered = false;
        state.gameFeedback = '';
        state.gameFeedbackType = '';
        render();
    }

    function restartGame() {
        state.gameIndex = 0;
        state.gameScore = 0;
        state.isAnswered = false;
        state.gameFeedback = '';
        render();
    }

    // Game 2: Detective Matcher
    function selectMatcherQ(qId) {
        sound.playChime('click');
        state.matcherSelectedQ = qId;
        render();
    }

    function matchAnswer(answerLetter) {
        if (!state.matcherSelectedQ) return;
        if (Object.values(state.matcherPairs).includes(answerLetter)) return;

        const targetQ = detectivePairs.find(p => p.id === state.matcherSelectedQ);

        if (targetQ && targetQ.letter === answerLetter) {
            // Correct Match!
            sound.playChime('correct');
            state.matcherPairs[targetQ.id] = answerLetter;
            state.stars += 3;
            state.matcherWrongShake = null;
            sound.speak(`${targetQ.question} ... ${targetQ.answer}`);
            triggerConfetti();
        } else {
            sound.playChime('wrong');
            state.matcherWrongShake = answerLetter;
            scheduleTimer(() => {
                state.matcherWrongShake = null;
                render();
            }, 500);
        }

        state.matcherSelectedQ = null;
        render();
    }

    function resetMatcher() {
        sound.playChime('click');
        state.matcherPairs = {};
        state.matcherSelectedQ = null;
        state.matcherWrongShake = null;
        state.matcherShuffledAnswers = getShuffledAnswers();
        render();
    }

    // Game 3: Exam Simulator Actions
    function circleQ4(itemNum, choice) {
        sound.playChime('click');
        state.examQ4Answers[itemNum] = choice;
        state.examGraded = false;
        render();
    }

    function inputQ5(itemNum, val) {
        state.examQ5Answers[itemNum] = val.trim().toLowerCase();
        state.examGraded = false;
    }

    function selectQ5Letter(itemNum, letter) {
        sound.playChime('click');
        state.examQ5Answers[itemNum] = letter;
        state.examGraded = false;
        render();
    }

    function gradeExam() {
        let score = 0;
        const q4Keys = { 1: 'have got', 2: 'has got', 3: 'have got', 4: 'has got' };
        const q5Keys = { 1: 'd', 2: 'b', 3: 'a', 4: 'c' };

        for (let i = 1; i <= 4; i++) {
            if (state.examQ4Answers[i] === q4Keys[i]) score++;
            if ((state.examQ5Answers[i] || '').toLowerCase() === q5Keys[i]) score++;
        }

        state.examScore = score;
        state.examGraded = true;

        if (score === 8) {
            sound.playChime('fanfare');
            state.stars += 10;
            triggerConfetti();
            state.modalData = {
                badge: '🏆🌟',
                title: 'علامة كاملة 8 من 8 يا ميرنا!',
                subtitle: 'أنتِ أسطورة حقيقية في اللغة الإنجليزية! حللتِ السؤال 4 والسؤال 5 بدقة وسرعة لا تصدق!'
            };
            state.showModal = true;
        } else if (score >= 6) {
            sound.playChime('correct');
            state.stars += 5;
            state.modalData = {
                badge: '👏✨',
                title: `ممتازة جداً يا ميرنا: ${score} من 8!`,
                subtitle: 'أداء رائع جداً! راجعي الأسئلة المظللة بالأحمر لتصبحي في القمة دائماً!'
            };
            state.showModal = true;
        } else {
            sound.playChime('wrong');
            state.modalData = {
                badge: '💪🌸',
                title: `محاولة جيدة: ${score} من 8!`,
                subtitle: 'راجعي تبويب "الشرح السحري السريع" لتتذكري عصا الـ S وكلمات السر ثم أعيدي التجربة!'
            };
            state.showModal = true;
        }

        render();
    }

    function closeModal() {
        state.showModal = false;
        state.modalData = null;
        render();
    }

    // ── 9.5 MNAHEL EXAM ACTION HANDLERS & SCORING ────────────────────────
    function speakText(text) {
        sound.speak(text);
    }

    function calculateCurrentMnahelScore() {
        let score = 0;
        const m = state.mnahel;

        // Section A (3 items)
        if (m.sectionA[1] === false) score++;
        if (m.sectionA[2] === false) score++;
        if (m.sectionA[3] === true) score++;

        // Section B (7 items)
        const bKeys = { 1: 'smell', 2: 'Science', 3: 'has', 4: 'flat', 5: 'twenty two', 6: 'hand', 7: 'smell' };
        for (let i = 1; i <= 7; i++) {
            if (m.sectionB[i] === bKeys[i]) score++;
        }

        // Section C (3 items)
        const cKeys = { 1: 'b', 2: 'c', 3: 'a' };
        for (let i = 1; i <= 3; i++) {
            if (m.sectionC[i] === cKeys[i]) score++;
        }

        // Section D (4 items)
        const dKeys = { 1: 'oa', 2: 'oo', 3: 'ou', 4: 'ea' };
        for (let i = 1; i <= 4; i++) {
            if (m.sectionD[i] === dKeys[i]) score++;
        }

        // Section F (2 items)
        if (m.sectionF[1] === 'computer') score++;
        if (m.sectionF[2] === 'cake') score++;

        // Section G (4 items)
        const gKeys = { 1: ['o', 'e'], 2: ['a', 'd'], 3: ['o', 'u'], 4: ['e', 'e'] };
        for (let i = 1; i <= 4; i++) {
            const arr = m.sectionG[i] || [];
            if ((arr[0] || '').toLowerCase() === gKeys[i][0] && (arr[1] || '').toLowerCase() === gKeys[i][1]) {
                score++;
            }
        }

        // Section E (3 items)
        const e1 = (m.sectionE[1] || '').toLowerCase().trim();
        if (e1 === 'hear' || e1 === 'listen' || e1 === 'i can hear') score++;

        const e2 = (m.sectionE[2] || '').toLowerCase().trim();
        if (e2 === 'see' || e2 === 'look' || e2 === 'i can see') score++;

        const e3 = (m.sectionE[3] || '').toLowerCase().trim();
        if (e3 === 'smell' || e3 === 'i can smell') score++;

        return score;
    }

    function setSectionA(qId, val) {
        sound.playChime('click');
        state.mnahel.sectionA[qId] = val;
        const item = MNAHEL_EXAM_DATA.sectionA.find(x => x.id === qId);
        if (item) {
            if (val === item.correct) {
                sound.playChime('correct');
                sound.speak(item.question);
            } else {
                sound.playChime('wrong');
            }
        }
        render();
    }

    function setSectionB(qId, choice) {
        sound.playChime('click');
        state.mnahel.sectionB[qId] = choice;
        const item = MNAHEL_EXAM_DATA.sectionB.find(x => x.id === qId);
        if (item) {
            if (choice === item.correct) {
                sound.playChime('correct');
                sound.speak(item.fullSentence);
            } else {
                sound.playChime('wrong');
            }
        }
        render();
    }

    function setSectionC(qId, letter) {
        sound.playChime('click');
        state.mnahel.sectionC[qId] = letter;
        const item = MNAHEL_EXAM_DATA.sectionC.questions.find(x => x.id === qId);
        if (item) {
            if (letter === item.targetLetter) {
                sound.playChime('correct');
                const ansObj = MNAHEL_EXAM_DATA.sectionC.answers.find(a => a.letter === letter);
                if (ansObj) sound.speak(`${item.text} ... ${ansObj.text}`);
            } else {
                sound.playChime('wrong');
            }
        }
        render();
    }

    function setSectionD(wordId, vowel) {
        sound.playChime('click');
        state.mnahel.sectionD[wordId] = vowel;
        const item = MNAHEL_EXAM_DATA.sectionD.find(x => x.id === wordId);
        if (item) {
            if (vowel === item.correct) {
                sound.playChime('correct');
                sound.speak(item.fullWord);
            } else {
                sound.playChime('wrong');
            }
        }
        render();
    }

    function setSectionF(rowId, word) {
        sound.playChime('click');
        state.mnahel.sectionF[rowId] = word;
        const row = MNAHEL_EXAM_DATA.sectionF.find(x => x.id === rowId);
        if (row) {
            const wordObj = row.words.find(w => w.word === word);
            if (wordObj && wordObj.isOdd) {
                sound.playChime('correct');
                sound.speak(word);
            } else {
                sound.playChime('wrong');
            }
        }
        render();
    }

    function setSectionGLetter(wordId, slotIdx, char) {
        if (!state.mnahel.sectionG[wordId]) {
            state.mnahel.sectionG[wordId] = ['', ''];
        }
        state.mnahel.sectionG[wordId][slotIdx] = char.toLowerCase().trim();
        const item = MNAHEL_EXAM_DATA.sectionG.find(x => x.id === wordId);
        if (item) {
            const filled = state.mnahel.sectionG[wordId];
            if ((filled[0] || '').toLowerCase() === item.correctLetters[0] &&
                (filled[1] || '').toLowerCase() === item.correctLetters[1]) {
                sound.playChime('correct');
                sound.speak(item.name);
            }
        }
        render();
    }

    function quickFillSectionG(wordId, char) {
        sound.playChime('click');
        if (!state.mnahel.sectionG[wordId]) {
            state.mnahel.sectionG[wordId] = ['', ''];
        }
        const slots = state.mnahel.sectionG[wordId];
        if (!slots[0]) {
            slots[0] = char.toLowerCase();
        } else if (!slots[1]) {
            slots[1] = char.toLowerCase();
        } else {
            slots[0] = char.toLowerCase();
        }
        const item = MNAHEL_EXAM_DATA.sectionG.find(x => x.id === wordId);
        if (item) {
            if ((slots[0] || '').toLowerCase() === item.correctLetters[0] &&
                (slots[1] || '').toLowerCase() === item.correctLetters[1]) {
                sound.playChime('correct');
                sound.speak(item.name);
            }
        }
        render();
    }

    function setSectionEWord(itemId, text) {
        state.mnahel.sectionE[itemId] = text.toLowerCase().trim();
        const item = MNAHEL_EXAM_DATA.sectionE.find(x => x.id === itemId);
        if (item && item.acceptable.includes(text.toLowerCase().trim())) {
            sound.playChime('correct');
            sound.speak(item.action);
        }
        render();
    }

    function appendSectionELetter(itemId, letter) {
        sound.playChime('click');
        state.mnahel.sectionE[itemId] = (state.mnahel.sectionE[itemId] || '') + letter.toLowerCase();
        const item = MNAHEL_EXAM_DATA.sectionE.find(x => x.id === itemId);
        if (item && item.acceptable.includes(state.mnahel.sectionE[itemId])) {
            sound.playChime('correct');
            sound.speak(item.action);
        }
        render();
    }

    function clearSectionEWord(itemId) {
        sound.playChime('click');
        state.mnahel.sectionE[itemId] = '';
        render();
    }

    function toggleModelAnswers() {
        sound.playChime('click');
        state.mnahel.showModelAnswers = !state.mnahel.showModelAnswers;
        render();
    }

    function solvePerfectMnahelExam() {
        sound.playChime('fanfare');
        state.mnahel.sectionA = { 1: false, 2: false, 3: true };
        state.mnahel.sectionB = { 1: 'smell', 2: 'Science', 3: 'has', 4: 'flat', 5: 'twenty two', 6: 'hand', 7: 'smell' };
        state.mnahel.sectionC = { 1: 'b', 2: 'c', 3: 'a' };
        state.mnahel.sectionD = { 1: 'oa', 2: 'oo', 3: 'ou', 4: 'ea' };
        state.mnahel.sectionF = { 1: 'computer', 2: 'cake' };
        state.mnahel.sectionG = { 1: ['o', 'e'], 2: ['a', 'd'], 3: ['o', 'u'], 4: ['e', 'e'] };
        state.mnahel.sectionE = { 1: 'hear', 2: 'see', 3: 'smell' };
        gradeMnahelExam();
    }

    function resetMnahelExam() {
        sound.playChime('click');
        state.mnahel.sectionA = { 1: null, 2: null, 3: null };
        state.mnahel.sectionB = { 1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null };
        state.mnahel.sectionC = { 1: null, 2: null, 3: null };
        state.mnahel.sectionD = { 1: '', 2: '', 3: '', 4: '' };
        state.mnahel.sectionF = { 1: null, 2: null };
        state.mnahel.sectionG = { 1: ['', ''], 2: ['', ''], 3: ['', ''], 4: ['', ''] };
        state.mnahel.sectionE = { 1: '', 2: '', 3: '' };
        state.mnahel.isGraded = false;
        state.mnahel.score = 0;
        state.mnahel.showModelAnswers = false;
        state.mnahel.feedbackModal = null;
        render();
    }

    function closeMnahelModal() {
        sound.playChime('click');
        state.mnahel.feedbackModal = null;
        render();
    }

    function gradeMnahelExam() {
        const score = calculateCurrentMnahelScore();
        state.mnahel.score = score;
        state.mnahel.isGraded = true;

        if (score === 26) {
            sound.playChime('fanfare');
            state.stars += 20;
            triggerConfetti();
            state.mnahel.feedbackModal = {
                type: 'perfect',
                title: 'Congratulations Mirna! Full 100% Score! 🏆',
                subtitle: 'Outstanding performance! You completed all 7 sections of the Mnahel Al-Khairat English Exam with 100% accuracy. You are fully ready for tomorrow! 🌟👑',
                score: '26 / 26 (100%)'
            };
        } else if (score >= 18) {
            sound.playChime('correct');
            state.stars += 8;
            state.mnahel.feedbackModal = {
                type: 'good',
                title: `Great Job Mirna: ${score} of 26! 👏`,
                subtitle: 'You are so close to a perfect score! Review the marked sections or tap "100% Model Answers" to master them! ✨',
                score: `${score} / 26 (${Math.round((score / 26) * 100)}%)`
            };
        } else {
            sound.playChime('wrong');
            state.stars += 3;
            state.mnahel.feedbackModal = {
                type: 'practice',
                title: `Good Effort Mirna: ${score} of 26! 🌸`,
                subtitle: 'Keep practicing! Tap "100% Model Answers" to see the correct solutions, then try again to get full marks!',
                score: `${score} / 26 (${Math.round((score / 26) * 100)}%)`
            };
        }
        render();
    }

    function renderMnahelModal() {
        if (!state.mnahel.feedbackModal) return '';
        const modal = state.mnahel.feedbackModal;

        if (modal.type === 'perfect') {
            return `
                <div class="es-modal-overlay">
                    <div class="es-certificate-card">
                        <div class="es-cert-ribbon">🏆 CERTIFICATE OF EXCELLENCE • FULL SCORE 100% 🌟</div>
                        <div class="es-cert-school">Mnahel Al-Khairat School • Primary Stage</div>
                        <div class="es-cert-subtitle">Grade Three — Official English Exam Practice</div>
                        
                        <div class="es-cert-recipient">
                            <span class="es-cert-present">This Golden Certificate is proudly presented to:</span>
                            <h2 class="es-cert-name">Mirna ⭐</h2>
                        </div>

                        <div class="es-cert-body">
                            In recognition of outstanding mastery and achieving a perfect score of <strong>26 out of 26 (100%)</strong> 
                            across all 7 sections of tomorrow's exam: Joe's New School comprehension, grammar choices, matching, vowel sounds (oo, ou, ea, oa), odd one out, body parts, and dictation!
                        </div>

                        <div class="es-cert-stamp-row">
                            <div class="es-cert-stamp">
                                <span>💯 Perfect Score</span>
                                <small>Full Score 26/26</small>
                            </div>
                            <div class="es-cert-stamp">
                                <span>🌟 Ready For Exam</span>
                                <small>Grade Three Star</small>
                            </div>
                        </div>

                        <div class="es-cert-actions">
                            <button class="es-cert-btn" onclick="EnglishStudio.closeMnahelModal()">
                                <span>🎉 Well Done Mirna! Close</span>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }

        return `
            <div class="es-modal-overlay">
                <div class="es-modal-card">
                    <div class="es-modal-badge">${modal.type === 'good' ? '👏✨' : '💪🌸'}</div>
                    <h2 class="es-modal-title">${modal.title}</h2>
                    <p class="es-modal-sub">${modal.subtitle}</p>
                    <div style="font-size:1.4rem; font-weight:900; color:#38bdf8; margin:12px 0;">Current Score: ${modal.score}</div>
                    <button class="es-tab-btn active" style="font-size:1.05rem; padding:12px 28px;" onclick="EnglishStudio.closeMnahelModal()">
                        <span>Continue Practice 🚀</span>
                    </button>
                </div>
            </div>
        `;
    }

    // ── 10. CONFETTI EFFECT ───────────────────────────────────────────────
    function triggerConfetti() {
        const colors = ['#38bdf8', '#818cf8', '#f59e0b', '#ec4899', '#10b981', '#facc15'];
        const shell = domContainer ? domContainer.querySelector('.es-shell') : document.body;
        if (!shell) return;

        for (let i = 0; i < 35; i++) {
            const particle = document.createElement('div');
            particle.style.position = 'absolute';
            particle.style.width = Math.random() * 8 + 6 + 'px';
            particle.style.height = Math.random() * 8 + 6 + 'px';
            particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            particle.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
            particle.style.left = '50%';
            particle.style.top = '40%';
            particle.style.pointerEvents = 'none';
            particle.style.zIndex = '999';

            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * 260 + 100;
            const tx = Math.cos(angle) * velocity;
            const ty = Math.sin(angle) * velocity - 60;

            particle.animate([
                { transform: 'translate(0, 0) scale(1)', opacity: 1 },
                { transform: `translate(${tx}px, ${ty}px) scale(0)`, opacity: 0 }
            ], {
                duration: Math.random() * 600 + 700,
                easing: 'cubic-bezier(0.25, 1, 0.5, 1)'
            });

            shell.appendChild(particle);
            scheduleTimer(() => particle.remove(), 1300);
        }
    }

    // ── 11. PUBLIC MODULE API ─────────────────────────────────────────────
    function init(container, initialTab) {
        domContainer = container;
        state.stars = parseInt(localStorage.getItem('mirna_english_stars') || '0', 10);
        state.matcherShuffledAnswers = getShuffledAnswers();
        try {
            const urlParams = new URLSearchParams(window.location.search);
            const requestedTab = initialTab || urlParams.get('tab');
            if (requestedTab && ['mnahel', 'pronouns', 'scanner', 'is_are', 'paper_exam', 'guide', 'game', 'matcher', 'exam'].includes(requestedTab)) {
                state.activeTab = requestedTab;
            } else {
                state.activeTab = 'pronouns'; // Start at Section 1 (Pronoun Master)
            }
            if (urlParams.get('solve') === 'perfect') {
                state.activeTab = 'exam';
                state.examQ4Answers = { 1: 'have got', 2: 'has got', 3: 'have got', 4: 'has got' };
                state.examQ5Answers = { 1: 'd', 2: 'b', 3: 'a', 4: 'c' };
                gradeExam();
            } else if (urlParams.get('solve') === 'mnahel') {
                state.activeTab = 'mnahel';
                solvePerfectMnahelExam();
            } else if (urlParams.get('solve') === 'paper') {
                state.activeTab = 'paper_exam';
                solvePaperExam100();
            }
        } catch (e) {
            console.warn('URL tab parsing error:', e);
        }
        render();
    }

    function cleanup() {
        clearAllPendingTimers();
        if (typeof PronounAcademy !== 'undefined' && typeof PronounAcademy.cleanup === 'function') {
            PronounAcademy.cleanup();
        }
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        if (domContainer) domContainer.innerHTML = '';
    }

    return {
        init,
        cleanup,
        setTab,
        speak,
        speakText,
        chooseHaveHas,
        nextGameQuestion,
        restartGame,
        selectMatcherQ,
        matchAnswer,
        resetMatcher,
        circleQ4,
        inputQ5,
        selectQ5Letter,
        gradeExam,
        closeModal,
        // Pronoun Master API
        selectPronounCard,
        answerPronounQuiz,
        nextPronounQuiz,
        resetPronounQuiz,
        // Subject Scanner API
        scanPronounStep,
        scanVerbStep,
        nextScannerItem,
        resetScanner,
        // Is & Are Master API
        selectIsAreCard,
        answerIsAreQuiz,
        nextIsAreQuiz,
        resetIsAreQuiz,
        // Paper Exam API
        setPaperAnswer,
        solvePaperExam100,
        gradePaperExam,
        resetPaperExam,
        openPaperCertificate,
        closePaperCertificate,
        printPaperCertificate,
        togglePracticeLab,
        // Mnahel Exam API
        setSectionA,
        setSectionB,
        setSectionC,
        setSectionD,
        setSectionF,
        setSectionGLetter,
        quickFillSectionG,
        setSectionEWord,
        appendSectionELetter,
        clearSectionEWord,
        gradeMnahelExam,
        toggleModelAnswers,
        solvePerfectMnahelExam,
        resetMnahelExam,
        closeMnahelModal
    };
})();

// Export globally for app integration
if (typeof window !== 'undefined') {
    window.EnglishStudio = EnglishStudio;
}
