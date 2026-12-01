/**
 * Mirna's French Club (نادي اللغة الفرنسية لميرنا)
 * Full Interactive Module for School Curriculum: Unités 1, 2, 3
 * Features: Authentic French TTS audio, speech speed toggle, interactive book dialogs,
 * school supplies flashcards, articles lab, candle blowing cake game, 12 months train, 16-20 numbers, and Grand Quiz!
 */

const FrenchClub = (() => {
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
    // --- Audio Engine (SpeechSynthesis + Web Audio SFX) ---
    class FrenchAudioEngine {
        constructor() {
            this.ctx = null;
            this.speed = 0.70; // Default speech rate (slow, beginner-friendly)
            this.frenchVoice = null;
            this.isSpeaking = false;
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
                // Priority: French native voices
                this.frenchVoice = voices.find(v => v.lang === 'fr-FR') ||
                                   voices.find(v => v.lang.startsWith('fr')) ||
                                   voices.find(v => v.name.toLowerCase().includes('french')) ||
                                   null;
            };
            updateVoice();
            if (typeof window.speechSynthesis.addEventListener === 'function') {
                window.speechSynthesis.addEventListener('voiceschanged', updateVoice);
            }
        }

        setSpeed(rate) {
            this.speed = rate;
        }

        speak(text, onStart = null, onEnd = null) {
            if (!('speechSynthesis' in window)) {
                if (onEnd) onEnd();
                return;
            }
            window.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'fr-FR';
            if (this.frenchVoice) utterance.voice = this.frenchVoice;
            utterance.rate = this.speed;
            utterance.pitch = 1.05;

            utterance.onstart = () => {
                this.isSpeaking = true;
                if (onStart) onStart();
            };

            utterance.onend = () => {
                this.isSpeaking = false;
                if (onEnd) onEnd();
            };

            utterance.onerror = () => {
                this.isSpeaking = false;
                if (onEnd) onEnd();
            };

            window.speechSynthesis.speak(utterance);
        }

        stop() {
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
            this.isSpeaking = false;
        }

        playChime(freqs = [523, 659, 784]) {
            this.initContext();
            if (!this.ctx) return;
            const t = this.ctx.currentTime;
            freqs.forEach((f, idx) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(f, t + idx * 0.08);
                gain.gain.setValueAtTime(0.2, t + idx * 0.08);
                gain.gain.exponentialRampToValueAtTime(0.01, t + idx * 0.08 + 0.3);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t + idx * 0.08);
                osc.stop(t + idx * 0.08 + 0.3);
            });
        }

        playWrong() {
            this.initContext();
            if (!this.ctx) return;
            const t = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(220, t);
            osc.frequency.exponentialRampToValueAtTime(130, t + 0.2);
            gain.gain.setValueAtTime(0.2, t);
            gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.2);
        }

        playBlow() {
            this.initContext();
            if (!this.ctx) return;
            // White noise burst for candle blowing
            const bufferSize = this.ctx.sampleRate * 0.25;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(800, this.ctx.currentTime);
            filter.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.25);
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.25);
            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            noise.start();
        }
    }

    const audio = new FrenchAudioEngine();

    // --- State ---
    let state = {
        activeTab: 'basics',
        speedMode: 'slow', // 'normal' (0.90) or 'slow' (0.70)
        stars: 0,
        // Minigame states
        bagTarget: null,
        bagItemsPlaced: [],
        candlesRemaining: 10,
        articlesQuestionIndex: 0,
        articlesScore: 0,
        quizIndex: 0,
        quizScore: 0,
        quizSelected: null,
        // Numbers 1 to 15 state
        numbersSubTab: 'count', // 'count' | 'write' | 'play'
        selectedNum: 1,
        tappedCountItems: [],
        isReciting: false,
        reciteTimer: null,
        writeNum: 1,
        brushColor: '#facc15',
        brushSize: 10,
        canvasDrawn: false,
        spellingPlaced: [], // letters placed in spelling slots
        spellingPool: [],   // available tiles { id, letter, used }
        numQuizIndex: 0,
        numQuizScore: 0,
        numQuizSelected: null,
        numQuizList: [],
        // Letters A to Z state (Big & Small shapes)
        lettersSubTab: 'explore', // 'explore' | 'write' | 'play'
        selectedLetter: 'A',
        lettersShapeFilter: 'both', // 'both' (Aa) | 'upper' (A) | 'lower' (a) | 'voyelles'
        isLettersReciting: false,
        lettersReciteTimer: null,
        writeLetter: 'A',
        writeLetterCase: 'upper', // 'upper' (Big) | 'lower' (Small)
        letterBrushColor: '#38bdf8',
        letterBrushSize: 10,
        letterCanvasDrawn: false,
        letterQuizIndex: 0,
        letterQuizScore: 0,
        letterQuizSelected: null,
        letterQuizList: []
    };

    try {
        const saved = localStorage.getItem('mirna_french_stars');
        if (saved) state.stars = parseInt(saved, 10);
    } catch (e) {}

    let container = null;

    // --- Curriculum Data Directly from School Book Images ---

    // Unit 1: Les objets de classe (Pages 8-9)
    const UNIT1_ITEMS = [
        { id: 'tableau', fr: 'Le tableau', ar: 'السَّبُّورة', icon: '🖼️', gender: 'm', fullFr: "C'est un tableau." },
        { id: 'banc', fr: 'Le banc', ar: 'المَقْعَد / الدَّرْج', icon: '🪑', gender: 'm', fullFr: "C'est un banc." },
        { id: 'table', fr: 'La table', ar: 'الطَّاوِلَة', icon: '🪵', gender: 'f', fullFr: "C'est une table." },
        { id: 'stylo', fr: 'Un stylo', ar: 'قلم جاف', icon: '🖊️', gender: 'm', fullFr: "C'est un stylo." },
        { id: 'crayon', fr: 'Un crayon', ar: 'قلم رصاص', icon: '✏️', gender: 'm', fullFr: "C'est un crayon." },
        { id: 'gomme', fr: 'Une gomme', ar: 'ممحاة', icon: '🧼', gender: 'f', fullFr: "C'est une gomme." },
        { id: 'trousse', fr: 'Une trousse', ar: 'مقلمة', icon: '👝', gender: 'f', fullFr: "C'est une trousse." },
        { id: 'regle', fr: 'Une règle', ar: 'مسطرة', icon: '📏', gender: 'f', fullFr: "C'est une règle." },
        { id: 'livre', fr: 'Un livre', ar: 'كتاب', icon: '📖', gender: 'm', fullFr: "C'est un livre." },
        { id: 'cartable', fr: 'Un cartable', ar: 'حقيبة مدرسية', icon: '🎒', gender: 'm', fullFr: "C'est un cartable." },
        { id: 'taille_crayon', fr: 'Un taille-crayon', ar: 'براية', icon: '🔪', gender: 'm', fullFr: "C'est un taille-crayon." }
    ];

    // Unit 2: Characters & Dialogs (Pages 10-14)
    const UNIT2_CHARACTERS = [
        {
            name: 'Lili',
            avatar: '👧',
            fr: "Salut. Je m'appelle Lili. J'ai 8 ans. J'habite en Syrie. J'ai deux sœurs et deux frères.",
            ar: "أهلاً. اسمي ليلي، عمري 8 سنوات، أسكن في سوريا، لدي أختان وأخوان."
        },
        {
            name: 'Marie',
            avatar: '👧🏽',
            fr: "Bonjour. Je m'appelle Marie. J'ai 10 ans. J'habite en France. J'ai un frère.",
            ar: "صباح الخير. اسمي ماري، عمري 10 سنوات، أسكن في فرنسا، لدي أخ واحد."
        },
        {
            name: 'Samir',
            avatar: '👦',
            fr: "Bonjour. Je m'appelle Samir. J'ai 8 ans. J'habite en Egypte. J'ai un frère et une sœur.",
            ar: "صباح الخير. اسمي سمير، عمري 8 سنوات، أسكن في مصر، لدي أخ وأخت."
        }
    ];

    const UNIT2_DIALOGUE = [
        { speaker: 'Fadi', avatar: '👦🏻', fr: "Je suis Fadi. Comment tu t'appelles ?", ar: "أنا فادي. ما اسمكِ؟" },
        { speaker: 'Sophie', avatar: '👧🏼', fr: "Salut. Je m'appelle Sophie. Enchantée.", ar: "أهلاً. اسمي صوفي. تشرفتُ بمعرفتك." }
    ];

    const UNIT2_GRAMMAR_PRACTICE = [
        { word: 'cahier', article: 'le', label: 'cahier (دفتر)', options: ['le', 'la', "l'", 'les'], explanation: 'Cahier اسم مفرد مذكر يبدأ بحرف ساكن' },
        { word: 'trousse', article: 'la', label: 'trousse (مقلمة)', options: ['le', 'la', "l'", 'les'], explanation: 'Trousse اسم مفرد مؤنث' },
        { word: 'agenda', article: "l'", label: 'agenda (مفكرة)', options: ['le', 'la', "l'", 'les'], explanation: 'Agenda مفرد يبدأ بحرف متحرك (a)' },
        { word: 'homme', article: "l'", label: 'homme (رجل)', options: ['le', 'la', "l'", 'les'], explanation: 'Homme يبدأ بحرف h صامت' },
        { word: 'cahiers', article: 'les', label: 'cahiers (دفاتر)', options: ['le', 'la', "l'", 'les'], explanation: 'Cahiers جمع ينتهي بـ s' },
        { word: 'trousses', article: 'les', label: 'trousses (مقالم)', options: ['le', 'la', "l'", 'les'], explanation: 'Trousses جمع ينتهي بـ s' },
        { word: 'table', article: 'la', label: 'table (طاولة)', options: ['le', 'la', "l'", 'les'], explanation: 'Table اسم مفرد مؤنث' },
        { word: 'banc', article: 'le', label: 'banc (مقعد)', options: ['le', 'la', "l'", 'les'], explanation: 'Banc اسم مفرد مذكر' }
    ];

    // Unit 3: Birthday Party & Calendar (Pages 15-19)
    const UNIT3_INVITATION = [
        { speaker: 'Sophie', avatar: '👧🏼', fr: "Bonjour !", ar: "صباح الخير!" },
        { speaker: 'Marie', avatar: '👧🏽', fr: "Bonjour !", ar: "صباح الخير!" },
        { speaker: 'Sophie', avatar: '👧🏼', fr: "Mardi, c'est mon anniversaire.", ar: "يوم الثلاثاء هو عيد ميلادي." },
        { speaker: 'Marie', avatar: '👧🏽', fr: "Joyeux anniversaire !", ar: "عيد ميلاد سعيد!" },
        { speaker: 'Sophie', avatar: '👧🏼', fr: "Tu viens chez moi ?", ar: "هل ستأتين إلى منزلي؟" },
        { speaker: 'Marie', avatar: '👧🏽', fr: "Super ! à quelle heure ?", ar: "رائع! في أي ساعة؟" },
        { speaker: 'Sophie', avatar: '👧🏼', fr: "À six heures.", ar: "في الساعة السادسة." }
    ];

    // =====================================================================
    // FRENCH ALPHABET DATASET (A à Z - Majuscules et Minuscules)
    // =====================================================================
    const FRENCH_ALPHABET = [
        {
            letterUpper: 'A',
            letterLower: 'a',
            phoneticAr: 'آه',
            type: 'voyelle',
            typeNameAr: 'حرف صوتي (Voyelle)',
            soundText: 'A',
            wordFr: 'Avion',
            wordAr: 'طائرة',
            wordIcon: '✈️',
            exampleSentence: "L'avion vole dans le ciel.",
            sentenceAr: 'الطائرة تطير في السماء.',
            funFact: 'أول حرف في الأبجدية، وينطق بفتح الفم مثل (آه)!'
        },
        {
            letterUpper: 'B',
            letterLower: 'b',
            phoneticAr: 'بِيـه',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (Consonne)',
            soundText: 'B',
            wordFr: 'Ballon',
            wordAr: 'بالون / كرة',
            wordIcon: '🎈',
            exampleSentence: 'Le ballon est rouge.',
            sentenceAr: 'البالون أحمر وجميل.',
            funFact: 'حرف الباء بالفرنسية ينطق ناعماً ولطيفاً (بيه).'
        },
        {
            letterUpper: 'C',
            letterLower: 'c',
            phoneticAr: 'سِيـه',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (Consonne)',
            soundText: 'C',
            wordFr: 'Chat',
            wordAr: 'قطة',
            wordIcon: '🐱',
            exampleSentence: 'Le chat aime le lait.',
            sentenceAr: 'القط يحب شرب الحليب.',
            funFact: 'اسمه (سيه)، ومع حرف H ينطق (ش) مثل Chat!'
        },
        {
            letterUpper: 'D',
            letterLower: 'd',
            phoneticAr: 'دِيـه',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (Consonne)',
            soundText: 'D',
            wordFr: 'Dauphin',
            wordAr: 'دلفين',
            wordIcon: '🐬',
            exampleSentence: 'Le dauphin nage vite.',
            sentenceAr: 'الدلفين يسبح بمهارة وسرعة.',
            funFact: 'شكله الصغير (d) بطنه لليسار، عكس (b) بطنه لليمين!'
        },
        {
            letterUpper: 'E',
            letterLower: 'e',
            phoneticAr: 'أُوه (خفيف)',
            type: 'voyelle',
            typeNameAr: 'حرف صوتي (Voyelle)',
            soundText: 'E',
            wordFr: 'Éléphant',
            wordAr: 'فيل',
            wordIcon: '🐘',
            exampleSentence: "L'éléphant est grand.",
            sentenceAr: 'الفيل ضخم ولطيف.',
            funFact: 'أكثر حرف تكراراً واستخداماً في اللغة الفرنسية!'
        },
        {
            letterUpper: 'F',
            letterLower: 'f',
            phoneticAr: 'إِفْ',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (Consonne)',
            soundText: 'F',
            wordFr: 'Fleur',
            wordAr: 'زهرة',
            wordIcon: '🌸',
            exampleSentence: 'La fleur est belle.',
            sentenceAr: 'الزهرة جميلة وفواحة.',
            funFact: 'حرف رشيق يشبه زهرة متفتحة!'
        },
        {
            letterUpper: 'G',
            letterLower: 'g',
            phoneticAr: 'جِيـه',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (Consonne)',
            soundText: 'G',
            wordFr: 'Gâteau',
            wordAr: 'كعكة / كاتو',
            wordIcon: '🎂',
            exampleSentence: 'Le gâteau est délicieux.',
            sentenceAr: 'كعكة عيد الميلاد شهية جداً.',
            funFact: 'اسمه بالفرنسية (جيه)، انتبهي لا تخلطي بينه وبين J!'
        },
        {
            letterUpper: 'H',
            letterLower: 'h',
            phoneticAr: 'آشْ',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (صامت)',
            soundText: 'H',
            wordFr: 'Hibou',
            wordAr: 'بومة',
            wordIcon: '🦉',
            exampleSentence: 'Le hibou vit la nuit.',
            sentenceAr: 'البومة مستيقظة في الليل.',
            funFact: 'حرف سحري لا ينطق في بداية الكلمات الفرنسية أبداً (صامت)!'
        },
        {
            letterUpper: 'I',
            letterLower: 'i',
            phoneticAr: 'إِيـه',
            type: 'voyelle',
            typeNameAr: 'حرف صوتي (Voyelle)',
            soundText: 'I',
            wordFr: 'Île',
            wordAr: 'جزيرة',
            wordIcon: '🏝️',
            exampleSentence: "L'île est magnifique.",
            sentenceAr: 'الجزيرة رائعة الجمال في البحر.',
            funFact: 'شكله الصغير يرتدي قبعة جميلة (نقطة i)!'
        },
        {
            letterUpper: 'J',
            letterLower: 'j',
            phoneticAr: 'جِي (معطشة)',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (Consonne)',
            soundText: 'J',
            wordFr: 'Jardin',
            wordAr: 'حديقة',
            wordIcon: '🏡',
            exampleSentence: 'Le jardin a des fleurs.',
            sentenceAr: 'الحديقة مليئة بالزهور.',
            funFact: 'اسمه بالفرنسية (جي)، عكس اسم حرف G تماماً!'
        },
        {
            letterUpper: 'K',
            letterLower: 'k',
            phoneticAr: 'كَـا',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (Consonne)',
            soundText: 'K',
            wordFr: 'Koala',
            wordAr: 'كوالا',
            wordIcon: '🐨',
            exampleSentence: 'Le koala dort beaucoup.',
            sentenceAr: 'الكوالا يحب النوم بين الأشجار.',
            funFact: 'حرف قوي ينطق (كا) بكل بساطة.'
        },
        {
            letterUpper: 'L',
            letterLower: 'l',
            phoneticAr: 'إِلْ',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (Consonne)',
            soundText: 'L',
            wordFr: 'Lune',
            wordAr: 'قمر',
            wordIcon: '🌙',
            exampleSentence: 'La lune brille le soir.',
            sentenceAr: 'القمر يضيء سماء الليل.',
            funFact: 'حرف اللام الرقيق والمحبوب في أدوات التعريف (Le / La).'
        },
        {
            letterUpper: 'M',
            letterLower: 'm',
            phoneticAr: 'إِمْ',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (Consonne)',
            soundText: 'M',
            wordFr: 'Maison',
            wordAr: 'منزل / بيت',
            wordIcon: '🏠',
            exampleSentence: 'La maison est jolie.',
            sentenceAr: 'البيت دافئ وجميل.',
            funFact: 'أول حرف في اسم بطلتنا الذكية (Mirna)! ⭐'
        },
        {
            letterUpper: 'N',
            letterLower: 'n',
            phoneticAr: 'إِنْ',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (Consonne)',
            soundText: 'N',
            wordFr: 'Nuage',
            wordAr: 'سحابة / غيمة',
            wordIcon: '☁️',
            exampleSentence: 'Le nuage est blanc.',
            sentenceAr: 'السحابة بيضاء مثل القطن.',
            funFact: 'شكله يشبه قوساً لطيفاً (n).'
        },
        {
            letterUpper: 'O',
            letterLower: 'o',
            phoneticAr: 'أُو (دائري)',
            type: 'voyelle',
            typeNameAr: 'حرف صوتي (Voyelle)',
            soundText: 'O',
            wordFr: 'Oiseau',
            wordAr: 'عصفور / طائر',
            wordIcon: '🐦',
            exampleSentence: "L'oiseau chante bien.",
            sentenceAr: 'العصفور يغرد بأجمل الألحان.',
            funFact: 'دائرة كاملة ومستديرة كالكرة تماماً!'
        },
        {
            letterUpper: 'P',
            letterLower: 'p',
            phoneticAr: 'پِـيه',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (Consonne)',
            soundText: 'P',
            wordFr: 'Papillon',
            wordAr: 'فراشة',
            wordIcon: '🦋',
            exampleSentence: 'Le papillon a des ailes.',
            sentenceAr: 'الفراشة ترفرف بأجنحة ملوّنة.',
            funFact: 'حرف الباء المشددة (پيه) بنفخة هواء رقيقة.'
        },
        {
            letterUpper: 'Q',
            letterLower: 'q',
            phoneticAr: 'كُـو',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (Consonne)',
            soundText: 'Q',
            wordFr: 'Quatre',
            wordAr: 'أربعة (4)',
            wordIcon: '4️⃣',
            exampleSentence: "J'ai quatre stylos.",
            sentenceAr: 'لدي أربعة أقلام.',
            funFact: 'دائماً يصاحبه صديقه حرف U في الكلمات الفرنسية!'
        },
        {
            letterUpper: 'R',
            letterLower: 'r',
            phoneticAr: 'إِيـرْ (إِغْ)',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (Consonne)',
            soundText: 'R',
            wordFr: 'Robot',
            wordAr: 'روبوت / آلي',
            wordIcon: '🤖',
            exampleSentence: 'Le robot marche bien.',
            sentenceAr: 'الروبوت يتحرك بذكاء.',
            funFact: 'أشهر نغمة فرنسية تنطق من الحلق بنعومة (غ/ر).'
        },
        {
            letterUpper: 'S',
            letterLower: 's',
            phoneticAr: 'إِسْ',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (Consonne)',
            soundText: 'S',
            wordFr: 'Soleil',
            wordAr: 'شمس',
            wordIcon: '☀️',
            exampleSentence: 'Le soleil brille fort.',
            sentenceAr: 'الشمس تشرق بدفء وابتسامة.',
            funFact: 'شكله المتعرج يشبه حبل الأرجوحة!'
        },
        {
            letterUpper: 'T',
            letterLower: 't',
            phoneticAr: 'تِـيه',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (Consonne)',
            soundText: 'T',
            wordFr: 'Train',
            wordAr: 'قطار',
            wordIcon: '🚂',
            exampleSentence: 'Le train roule vite.',
            sentenceAr: 'القطار يسير على القضبان.',
            funFact: 'حرف التاء الفرنسي ينطق ناصعاً ورقيقاً (تيه).'
        },
        {
            letterUpper: 'U',
            letterLower: 'u',
            phoneticAr: 'إِيـو (مضموم)',
            type: 'voyelle',
            typeNameAr: 'حرف صوتي (Voyelle)',
            soundText: 'U',
            wordFr: 'Uniforme',
            wordAr: 'زي موحد / مريول',
            wordIcon: '🥋',
            exampleSentence: "L'uniforme est propre.",
            sentenceAr: 'الزي المدرسي أنيق ونظيف.',
            funFact: 'صوت فرنسي مميز جداً بنبرة الفم المستدير (Ü).'
        },
        {
            letterUpper: 'V',
            letterLower: 'v',
            phoneticAr: 'ڤِـيه',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (Consonne)',
            soundText: 'V',
            wordFr: 'Vélo',
            wordAr: 'دراجة هوائية',
            wordIcon: '🚲',
            exampleSentence: 'Le vélo roule bien.',
            sentenceAr: 'الدراجة تسير بسرعة ومرح.',
            funFact: 'حرف الفاء المعطشة (ڤيه) يشبه علامة النصر!'
        },
        {
            letterUpper: 'W',
            letterLower: 'w',
            phoneticAr: 'دُوبلْ ڤِـيه',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (Consonne)',
            soundText: 'W',
            wordFr: 'Wagon',
            wordAr: 'عربة قطار',
            wordIcon: '🚃',
            exampleSentence: 'Le wagon est grand.',
            sentenceAr: 'عربة القطار واسعة.',
            funFact: 'اسمه يعني (ڤي مضاعفة Double V) لأنه مكوّن من حرفي V!'
        },
        {
            letterUpper: 'X',
            letterLower: 'x',
            phoneticAr: 'إِكْسْ',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (Consonne)',
            soundText: 'X',
            wordFr: 'Xylophone',
            wordAr: 'إكسيليفون (آلة موسيقية)',
            wordIcon: '🎵',
            exampleSentence: 'Le xylophone fait de la musique.',
            sentenceAr: 'الإكسيليفون يعزف ألحاناً جميلة.',
            funFact: 'حرف مميز وممتع يشبه علامة التقاطع!'
        },
        {
            letterUpper: 'Y',
            letterLower: 'y',
            phoneticAr: 'إِيـغْرِيكْ',
            type: 'voyelle',
            typeNameAr: 'حرف صوتي (Voyelle)',
            soundText: 'Y',
            wordFr: 'Yaourt',
            wordAr: 'زبادي / لبن',
            wordIcon: '🥛',
            exampleSentence: 'Le yaourt est bon.',
            sentenceAr: 'الزبادي لذيذ ومفيد.',
            funFact: 'اسمه بالفرنسية (إيغريك) ويعني (I اليونانية)!'
        },
        {
            letterUpper: 'Z',
            letterLower: 'z',
            phoneticAr: 'زِيـدْ',
            type: 'consonne',
            typeNameAr: 'حرف ساكن (Consonne)',
            soundText: 'Z',
            wordFr: 'Zèbre',
            wordAr: 'حمار وحشي',
            wordIcon: '🦓',
            exampleSentence: 'Le zèbre est rayé.',
            sentenceAr: 'الحمار الوحشي مخطط بالأسود والأبيض.',
            funFact: 'آخر وأجمل حرف في الأبجدية الفرنسية وينطق (زيد)!'
        }
    ];

    // =====================================================================
    // NUMBERS 1 TO 15 DATASET (Les Nombres de 1 à 15 en Français)
    // =====================================================================
    const NUMBERS_1_TO_15 = [
        {
            num: 1,
            fr: 'Un',
            tr: 'آن',
            ar: 'واحد',
            icon: '🎈',
            itemName: 'ballon',
            itemsPlural: 'ballons',
            items: ['🎈'],
            tip: 'يُكتب بحرفين U - N ويُنطق بصوت أنفي رقيق: «آن»'
        },
        {
            num: 2,
            fr: 'Deux',
            tr: 'دو',
            ar: 'اثنان',
            icon: '🥐',
            itemName: 'croissant',
            itemsPlural: 'croissants',
            items: ['🥐', '🥐'],
            tip: 'المقطع eu يُنطق «أُو» لطيفة، وحرف X في النهاية صامت لا يُنطق!'
        },
        {
            num: 3,
            fr: 'Trois',
            tr: 'تروا',
            ar: 'ثلاثة',
            icon: '⭐',
            itemName: 'étoile',
            itemsPlural: 'étoiles',
            items: ['⭐', '⭐', '⭐'],
            tip: 'المقطع oi يُنطق «وا»، وحرف S صامت في النهاية: «تروا»!'
        },
        {
            num: 4,
            fr: 'Quatre',
            tr: 'كاتر',
            ar: 'أربعة',
            icon: '🍎',
            itemName: 'pomme',
            itemsPlural: 'pommes',
            items: ['🍎', '🍎', '🍎', '🍎'],
            tip: 'المقطع Qu يُنطق دائماً كاف «كـ»، فنقول «كاتر»!'
        },
        {
            num: 5,
            fr: 'Cinq',
            tr: 'سانك',
            ar: 'خمسة',
            icon: '🌸',
            itemName: 'fleur',
            itemsPlural: 'fleurs',
            items: ['🌸', '🌸', '🌸', '🌸', '🌸'],
            tip: 'يبدأ بالمقطع الأنفي «سانـ» وينتهي بحرف q «كـ»: «سانك»!'
        },
        {
            num: 6,
            fr: 'Six',
            tr: 'سيس',
            ar: 'ستة',
            icon: '🐱',
            itemName: 'chat',
            itemsPlural: 'chats',
            items: ['🐱', '🐱', '🐱', '🐱', '🐱', '🐱'],
            tip: 'حرف X هنا يُنطق مثل حرف السين تماماً: «سِيس»!'
        },
        {
            num: 7,
            fr: 'Sept',
            tr: 'سيت',
            ar: 'سبعة',
            icon: '🦋',
            itemName: 'papillon',
            itemsPlural: 'papillons',
            items: ['🦋', '🦋', '🦋', '🦋', '🦋', '🦋', '🦋'],
            tip: 'سر مهم يا ميرنا: حرف P صامت لا يُنطق أبداً، نقول «سِيت»!'
        },
        {
            num: 8,
            fr: 'Huit',
            tr: 'ويت',
            ar: 'ثمانية',
            icon: '🍓',
            itemName: 'fraise',
            itemsPlural: 'fraises',
            items: ['🍓', '🍓', '🍓', '🍓', '🍓', '🍓', '🍓', '🍓'],
            tip: 'حرف H في البداية صامت دائماً في الفرنسية، فنبدأ النطق بـ «وِيت»!'
        },
        {
            num: 9,
            fr: 'Neuf',
            tr: 'نوف',
            ar: 'تسعة',
            icon: '🧁',
            itemName: 'cupcake',
            itemsPlural: 'cupcakes',
            items: ['🧁', '🧁', '🧁', '🧁', '🧁', '🧁', '🧁', '🧁', '🧁'],
            tip: 'نقول «نَوْف» مع ضم خفيف للشفتين!'
        },
        {
            num: 10,
            fr: 'Dix',
            tr: 'ديس',
            ar: 'عشرة',
            icon: '🍬',
            itemName: 'bonbon',
            itemsPlural: 'bonbons',
            items: ['🍬', '🍬', '🍬', '🍬', '🍬', '🍬', '🍬', '🍬', '🍬', '🍬'],
            tip: 'مثل الرقم 6، حرف X يُنطق سيناً: «دِيس»!'
        },
        {
            num: 11,
            fr: 'Onze',
            tr: 'أونز',
            ar: 'أحد عشر',
            icon: '🎨',
            itemName: 'palette',
            itemsPlural: 'palettes',
            items: ['🎨', '🎨', '🎨', '🎨', '🎨', '🎨', '🎨', '🎨', '🎨', '🎨', '🎨'],
            tip: 'يبدأ بصوت On الأنفي وينتهي بـ ze: «أُونْز»!'
        },
        {
            num: 12,
            fr: 'Douze',
            tr: 'دوز',
            ar: 'اثنا عشر',
            icon: '🥚',
            itemName: 'œuf',
            itemsPlural: 'œufs',
            items: ['🥚', '🥚', '🥚', '🥚', '🥚', '🥚', '🥚', '🥚', '🥚', '🥚', '🥚', '🥚'],
            tip: 'المقطع ou هو صوت الواو الطويلة: «دُوز»!'
        },
        {
            num: 13,
            fr: 'Treize',
            tr: 'ترِز',
            ar: 'ثلاثة عشر',
            icon: '🍌',
            itemName: 'banane',
            itemsPlural: 'bananes',
            items: ['🍌', '🍌', '🍌', '🍌', '🍌', '🍌', '🍌', '🍌', '🍌', '🍌', '🍌', '🍌', '🍌'],
            tip: 'المقطع ei يُنطق ياء لينة خفيفة: «تْرِيز / تْرِز»!'
        },
        {
            num: 14,
            fr: 'Quatorze',
            tr: 'كاتورز',
            ar: 'أربعة عشر',
            icon: '🚀',
            itemName: 'fusée',
            itemsPlural: 'fusées',
            items: ['🚀', '🚀', '🚀', '🚀', '🚀', '🚀', '🚀', '🚀', '🚀', '🚀', '🚀', '🚀', '🚀', '🚀'],
            tip: 'تذكري Quatre، هنا نقول «كَاتُورْز»!'
        },
        {
            num: 15,
            fr: 'Quinze',
            tr: 'كانز',
            ar: 'خمسة عشر',
            icon: '💎',
            itemName: 'diamant',
            itemsPlural: 'diamants',
            items: ['💎', '💎', '💎', '💎', '💎', '💎', '💎', '💎', '💎', '💎', '💎', '💎', '💎', '💎', '💎'],
            tip: 'المقطع Quin يُنطق «كَانْـ» بأنفاس لطيفة ثم ze: «كَانْز»!'
        }
    ];

    const UNIT3_NUMBERS = [
        { num: 16, fr: 'Seize', ar: 'ستة عشر', icon: '🍇' },
        { num: 17, fr: 'Dix-sept', ar: 'سبعة عشر', icon: '🫐' },
        { num: 18, fr: 'Dix-huit', ar: 'ثمانية عشر', icon: '🍓' },
        { num: 19, fr: 'Dix-neuf', ar: 'تسعة عشر', icon: '🍊' },
        { num: 20, fr: 'Vingt', ar: 'عشرون', icon: '🌟' }
    ];

    const UNIT3_MONTHS = [
        { id: 1, fr: 'Janvier', ar: 'يناير', season: 'hiver', icon: '❄️' },
        { id: 2, fr: 'Février', ar: 'فبراير', season: 'hiver', icon: '❄️' },
        { id: 3, fr: 'Mars', ar: 'مارس', season: 'printemps', icon: '🌱' },
        { id: 4, fr: 'Avril', ar: 'أبريل', season: 'printemps', icon: '🌱' },
        { id: 5, fr: 'Mai', ar: 'مايو', season: 'printemps', icon: '🌸' },
        { id: 6, fr: 'Juin', ar: 'يونيو', season: 'ete', icon: '☀️' },
        { id: 7, fr: 'Juillet', ar: 'يوليو', season: 'ete', icon: '🏖️' },
        { id: 8, fr: 'Août', ar: 'أغسطس', season: 'ete', icon: '☀️' },
        { id: 9, fr: 'Septembre', ar: 'سبتمبر', season: 'automne', icon: '🍂' },
        { id: 10, fr: 'Octobre', ar: 'أكتوبر', season: 'automne', icon: '🍁' },
        { id: 11, fr: 'Novembre', ar: 'نوفمبر', season: 'automne', icon: '🌧️' },
        { id: 12, fr: 'Décembre', ar: 'ديسمبر', season: 'hiver', icon: '❄️' }
    ];

    const UNIT3_FOODS = [
        { fr: 'Des fromages', ar: 'جبن', icon: '🧀', isPartyFood: true },
        { fr: 'Des chips', ar: 'شيبس', icon: '🥔', isPartyFood: true },
        { fr: "Du jus d'orange", ar: 'عصير برتقال', icon: '🍊', isPartyFood: true },
        { fr: 'Des gâteaux', ar: 'كيك وحلويات', icon: '🍰', isPartyFood: true },
        { fr: 'Des biscuits', ar: 'بسكويت', icon: '🍪', isPartyFood: true },
        { fr: 'Des sandwiches', ar: 'شطائر', icon: '🥪', isPartyFood: true }
    ];

    // Grand Quiz Questions
    const GRAND_QUIZ = [
        {
            q: "Qu'est-ce que c'est ?",
            promptIcon: "🖼️",
            options: ["C'est un tableau", "C'est une règle", "C'est un livre", "C'est une trousse"],
            correct: 0,
            frSpeak: "Qu'est-ce que c'est ? C'est un tableau !"
        },
        {
            q: "اختر أداة التعريف المناسبة لـ : (cahier)",
            promptIcon: "📘",
            options: ["La cahier", "Le cahier", "L'cahier", "Les cahier"],
            correct: 1,
            frSpeak: "Le cahier"
        },
        {
            q: "اختر أداة التعريف المناسبة لـ : (agenda)",
            promptIcon: "🗓️",
            options: ["La agenda", "Le agenda", "L'agenda", "Les agenda"],
            correct: 2,
            frSpeak: "L'agenda"
        },
        {
            q: "ما هو جمع كلمة (La trousse) في الفرنسية؟",
            promptIcon: "👝",
            options: ["Le trousse", "L'trousse", "Les trousses", "Des trousse"],
            correct: 2,
            frSpeak: "Les trousses"
        },
        {
            q: "كيف تسأل شخصاً عن اسمه بالفرنسية؟",
            promptIcon: "👋",
            options: ["Comment tu t'appelles ?", "J'ai dix ans", "C'est un banc", "J'aime l'école"],
            correct: 0,
            frSpeak: "Comment tu t'appelles ?"
        },
        {
            q: "ما هو الرقم (16) باللغة الفرنسية؟",
            promptIcon: "1️⃣6️⃣",
            options: ["Vingt", "Dix-sept", "Seize", "Dix-huit"],
            correct: 2,
            frSpeak: "Seize"
        },
        {
            q: "ما هو الرقم (20) باللغة الفرنسية؟",
            promptIcon: "2️⃣0️⃣",
            options: ["Vingt", "Dix-neuf", "Seize", "Dix"],
            correct: 0,
            frSpeak: "Vingt"
        },
        {
            q: "في أي ساعة تبدأ حفلة عيد ميلاد صوفي؟ (À quelle heure ?)",
            promptIcon: "⏰",
            options: ["À deux heures", "À six heures", "À dix heures", "À minuit"],
            correct: 1,
            frSpeak: "À six heures"
        },
        {
            q: "ما هو أول شهور السنة الميلادية؟ (Le premier mois)",
            promptIcon: "❄️",
            options: ["Mars", "Juin", "Janvier", "Octobre"],
            correct: 2,
            frSpeak: "Janvier"
        },
        {
            q: "ماذا تقول عندما تريد تهنئة صديق بعيد ميلاده؟",
            promptIcon: "🎂🎉",
            options: ["Au revoir !", "Joyeux anniversaire !", "Comment ça va ?", "Bonsoir !"],
            correct: 1,
            frSpeak: "Joyeux anniversaire !"
        }
    ];

    // =====================================================================
    // BEGINNER SUPPORT: Arabic pronunciation hints (word-by-word dictionary)
    // =====================================================================
    const TR_WORDS = {
        "c'est": 'سيه', "qu'est-ce": 'كيس', que: 'كو', un: 'آن', une: 'ين', le: 'لو', la: 'لا', les: 'ليه', des: 'ديه', du: 'دي', de: 'دو', "d'orange": 'دورانج',
        tableau: 'تابلو', banc: 'بان', table: 'تابل', stylo: 'ستيلو', crayon: 'كريّون', gomme: 'غوم', trousse: 'تروس', trousses: 'تروس',
        règle: 'ريغل', livre: 'ليفر', cartable: 'كارتابل', 'taille-crayon': 'تاي-كريّون', cahier: 'كاييه', cahiers: 'كاييه', ciseaux: 'سيزو',
        agenda: 'أجاندا', homme: 'أوم', "l'agenda": 'لاجاندا', "l'homme": 'لوم', "l'école": 'ليكول',
        tu: 'تو', aimes: 'إيم', "j'aime": 'جيم', pour: 'بور', devenir: 'دوفنير', professeur: 'بروفيسّور', professeurs: 'بروفيسّور',
        parce: 'بارس', jouer: 'جويه', avec: 'أفيك', mes: 'ميه', amies: 'أمي', et: 'إيه', voir: 'فوار',
        je: 'جو', "m'appelle": 'مابيل', "t'appelles": 'تابيل', suis: 'سوي', "j'ai": 'جيه', ans: 'آن', "j'habite": 'جابيت',
        en: 'آن', france: 'فرانس', syrie: 'سيري', egypte: 'إيجيبت', égypte: 'إيجيبت', deux: 'دو', sœurs: 'سور', sœur: 'سور', frères: 'فرير', frère: 'فرير',
        bonjour: 'بونجور', salut: 'ساليو', bonsoir: 'بونسوار', enchantée: 'آنشانتيه', comment: 'كومون',
        mardi: 'ماردي', mon: 'مون', anniversaire: 'أنيفيرسير', joyeux: 'جوايو', chez: 'شيه', moi: 'موا', viens: 'فيان', super: 'سوبير',
        à: 'آ', quelle: 'كيل', heure: 'ور', heures: 'ور',
        lili: 'ليلي', marie: 'ماري', samir: 'سمير', fadi: 'فادي', sophie: 'صوفي', mirna: 'ميرنا', aline: 'ألين',
        fromages: 'فروماج', chips: 'شيبس', jus: 'جو', orange: 'أورانج', gâteaux: 'غاتو', biscuits: 'بيسكوي', sandwiches: 'ساندويتش',
        un_: 'آن', deux_: 'دو', trois: 'تروا', quatre: 'كاتر', cinq: 'سانك', six: 'سيس', sept: 'سيت', huit: 'ويت', neuf: 'نوف', dix: 'ديس',
        onze: 'أونز', douze: 'دوز', treize: 'ترِز', quatorze: 'كاتورز', quinze: 'كانز', seize: 'سيز', 'dix-sept': 'ديس-سيت', 'dix-huit': 'ديز-ويت', 'dix-neuf': 'ديز-نوف', vingt: 'فان',
        janvier: 'جانفييه', février: 'فيفرييه', mars: 'مارس', avril: 'أفريل', mai: 'ماي', juin: 'جوان', juillet: 'جويّيه', août: 'أوت',
        septembre: 'سبتومبر', octobre: 'أوكتوبر', novembre: 'نوفومبر', décembre: 'ديسومبر',
        8: 'ويت', 10: 'ديس'
    };

    function transliterate(text) {
        const tokens = (text || '').replace(/’/g, "'").match(/[\p{L}\d][\p{L}\d'\-]*/gu);
        if (!tokens) return null;
        const out = [];
        for (const t of tokens) {
            const key = t.toLowerCase();
            if (Object.prototype.hasOwnProperty.call(TR_WORDS, key)) out.push(TR_WORDS[key]);
            else return null; // unknown word: do not show a half-correct hint
        }
        return out.join(' ');
    }

    function addTransliterations(root) {
        if (!root) return;
        root.querySelectorAll('.fc-card-fr, .fc-dialogue-fr, .fc-number-fr, .fc-month-fr').forEach(el => {
            if (el.dataset.trDone) return;
            el.dataset.trDone = '1';
            const tr = transliterate(el.textContent);
            if (!tr) return;
            const hint = document.createElement('span');
            hint.className = 'fc-translit';
            hint.textContent = tr;
            el.insertAdjacentElement('afterend', hint);
        });
    }

    // =====================================================================
    // BEGINNER PATH: step-by-step lessons (learn -> repeat -> practice)
    // =====================================================================
    const BASIC_LESSONS = [
        {
            id: 'greet', icon: '👋', title: 'الدرس ١: التحية والكلمات الأولى', desc: 'كيف نقول مرحباً وشكراً ومع السلامة',
            cards: [
                { fr: 'Bonjour', tr: 'بونجور', ar: 'صباح الخير / مرحباً', icon: '☀️', note: 'نقولها في الصباح وخلال النهار' },
                { fr: 'Salut', tr: 'ساليو', ar: 'أهلاً (للأصدقاء)', icon: '👋', note: 'تحية سريعة بين الأصدقاء' },
                { fr: 'Bonsoir', tr: 'بونسوار', ar: 'مساء الخير', icon: '🌙', note: 'نقولها في المساء' },
                { fr: 'Au revoir', tr: 'أو رفوار', ar: 'مع السلامة', icon: '🖐️', note: 'عندما نودّع أحداً' },
                { fr: 'Merci', tr: 'ميرسي', ar: 'شكراً', icon: '🙏', note: 'كلمة جميلة نقولها دائماً' },
                { fr: "S'il te plaît", tr: 'سيل تو بليه', ar: 'من فضلك', icon: '🥺', note: 'نقولها عند الطلب' },
                { fr: 'Oui', tr: 'وي', ar: 'نعم', icon: '✅', note: '' },
                { fr: 'Non', tr: 'نون', ar: 'لا', icon: '❌', note: '' },
                { fr: 'Ça va ?', tr: 'سا فا؟', ar: 'كيف حالك؟', icon: '😊', note: 'والجواب: Ça va bien = بخير' },
                { fr: 'Ça va bien', tr: 'سا فا بيان', ar: 'أنا بخير', icon: '👍', note: '' }
            ]
        },
        {
            id: 'me', icon: '🙋‍♀️', title: 'الدرس ٢: أُعرّف بنفسي', desc: 'اسمي، عمري، وأين أعيش',
            cards: [
                { fr: 'Je', tr: 'جو', ar: 'أنا', icon: '🙋‍♀️', note: 'Je = أنا' },
                { fr: "Je m'appelle Mirna", tr: 'جو مابيل ميرنا', ar: 'اسمي ميرنا', icon: '👧', note: 'بدّلي ميرنا باسم أي شخص' },
                { fr: "Comment tu t'appelles ?", tr: 'كومون تو تابيل؟', ar: 'ما اسمكِ؟', icon: '❓', note: 'سؤال نسأله عند التعرف' },
                { fr: "J'ai huit ans", tr: 'جيه ويت آن', ar: 'عمري ثماني سنوات', icon: '🎂', note: '' },
                { fr: "J'habite en Égypte", tr: 'جابيت آن إيجيبت', ar: 'أسكن في مصر', icon: '🇪🇬', note: '' },
                { fr: 'Enchantée', tr: 'آنشانتيه', ar: 'تشرفتُ بمعرفتك', icon: '🤝', note: 'تقولها البنت عند التعرف' },
                { fr: 'Je suis une fille', tr: 'جو سوي زين فيي', ar: 'أنا بنت', icon: '👧', note: '' }
            ]
        },
        {
            id: 'unune', icon: '💙', title: 'الدرس ٣: Un أم Une ؟', desc: 'قاعدة سهلة: ولد أم بنت؟',
            cards: [
                { fr: 'Un livre', tr: 'آن ليفر', ar: 'كتاب', icon: '📖', note: '💙 Un = للكلمات «الأولاد» (مذكر)' },
                { fr: 'Un cahier', tr: 'آن كاييه', ar: 'دفتر', icon: '📘', note: '💙 Un cahier' },
                { fr: 'Un stylo', tr: 'آن ستيلو', ar: 'قلم جاف', icon: '🖊️', note: '💙 Un stylo' },
                { fr: 'Une règle', tr: 'ين ريغل', ar: 'مسطرة', icon: '📏', note: '💗 Une = للكلمات «البنات» (مؤنث)' },
                { fr: 'Une gomme', tr: 'ين غوم', ar: 'ممحاة', icon: '🧼', note: '💗 Une gomme' },
                { fr: 'Une trousse', tr: 'ين تروس', ar: 'مقلمة', icon: '👝', note: '💗 Une trousse' }
            ]
        },
        {
            id: 'nums', icon: '🔢', title: 'الدرس ٤: الأرقام من ١ إلى ١٥', desc: 'قبل أن نصل إلى ١٦–٢٠ في الكتاب',
            cards: [
                { fr: 'Un', tr: 'آن', ar: '١', icon: '1️⃣', note: '' }, { fr: 'Deux', tr: 'دو', ar: '٢', icon: '2️⃣', note: '' },
                { fr: 'Trois', tr: 'تروا', ar: '٣', icon: '3️⃣', note: '' }, { fr: 'Quatre', tr: 'كاتر', ar: '٤', icon: '4️⃣', note: '' },
                { fr: 'Cinq', tr: 'سانك', ar: '٥', icon: '5️⃣', note: '' }, { fr: 'Six', tr: 'سيس', ar: '٦', icon: '6️⃣', note: '' },
                { fr: 'Sept', tr: 'سيت', ar: '٧', icon: '7️⃣', note: 'حرف p لا يُنطق' }, { fr: 'Huit', tr: 'ويت', ar: '٨', icon: '8️⃣', note: '' },
                { fr: 'Neuf', tr: 'نوف', ar: '٩', icon: '9️⃣', note: '' }, { fr: 'Dix', tr: 'ديس', ar: '١٠', icon: '🔟', note: '' },
                { fr: 'Onze', tr: 'أونز', ar: '١١', icon: '🍎', note: '' }, { fr: 'Douze', tr: 'دوز', ar: '١٢', icon: '🥚', note: '' },
                { fr: 'Treize', tr: 'ترِز', ar: '١٣', icon: '🍌', note: '' }, { fr: 'Quatorze', tr: 'كاتورز', ar: '١٤', icon: '🍓', note: '' },
                { fr: 'Quinze', tr: 'كانز', ar: '١٥', icon: '⭐', note: '' }
            ]
        },
        {
            id: 'sounds', icon: '🔤', title: 'الدرس ٥: أصوات الحروف الفرنسية', desc: 'حروف تُنطق بشكل مختلف عن الإنجليزية',
            cards: [
                { fr: 'chat', tr: 'شا', ar: 'قطة', icon: '🐱', note: 'ch = «ش»' },
                { fr: 'jour', tr: 'جور', ar: 'يوم', icon: '🌞', note: 'j = «ج» ناعمة (مثل ژ)' },
                { fr: 'rouge', tr: 'روج', ar: 'أحمر', icon: '🔴', note: 'ou = «و» طويلة' },
                { fr: 'rat', tr: 'را', ar: 'فأر', icon: '🐭', note: 'r = «غ» من الحلق' },
                { fr: 'école', tr: 'إيكول', ar: 'مدرسة', icon: '🏫', note: 'é = «إي» ' },
                { fr: 'bonbon', tr: 'بونبون', ar: 'حلوى', icon: '🍬', note: 'on = «ون» خفيفة من الأنف' },
                { fr: 'lune', tr: 'لين', ar: 'قمر', icon: '🌙', note: 'u = «ي» مضمومة الشفتين' },
                { fr: 'fleur', tr: 'فلور', ar: 'زهرة', icon: '🌸', note: 'eu = صوت بين «و» و«ي»' },
                { fr: 'chocolat', tr: 'شوكولا', ar: 'شوكولاتة', icon: '🍫', note: 'الحرف t الأخير لا يُنطق' },
                { fr: 'enfant', tr: 'آنفان', ar: 'طفل', icon: '🧒', note: 'an / en = «آن» من الأنف' }
            ]
        }
    ];

    let basics = { lessonId: null, idx: 0, mode: 'menu', quiz: [], qi: 0, score: 0, tried: false };
    let doneLessons = {};
    try { doneLessons = JSON.parse(localStorage.getItem('mirna_french_lessons') || '{}'); } catch (e) {}

    function basicsRoot() { return document.getElementById('fc-basics-root'); }
    function currentLesson() { return BASIC_LESSONS.find(l => l.id === basics.lessonId); }
    function jsq(s) { return String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'"); }

    function renderBasicsMenu() {
        basics.mode = 'menu';
        const doneCount = BASIC_LESSONS.filter(l => doneLessons[l.id]).length;
        basicsRoot().innerHTML = `
            <div class="fc-section-card">
                <div class="fc-section-header">
                    <div class="fc-section-title-wrap">
                        <span class="fc-section-icon">🌱</span>
                        <div>
                            <h4 class="fc-section-title">أهلاً ميرنا! نتعلم الفرنسية خطوة خطوة</h4>
                            <p class="fc-section-note">لا تقلقي إن كانت كل الكلمات جديدة — نبدأ من الصفر ببساطة 💛</p>
                        </div>
                    </div>
                </div>
                <div class="fc-guide-steps">
                    <div class="fc-guide-step"><span class="gs-emoji">👂</span><b>١. استمعي</b><span class="gs-txt">اضغطي 🔊 واسمعي الكلمة بهدوء (النطق بطيء).</span></div>
                    <div class="fc-guide-step"><span class="gs-emoji">🗣️</span><b>٢. ردّدي</b><span class="gs-txt">اقرئي النطق بالعربي الأصفر ورددي ٣ مرات.</span></div>
                    <div class="fc-guide-step"><span class="gs-emoji">🎮</span><b>٣. العبي</b><span class="gs-txt">في نهاية كل درس لعبة استماع قصيرة.</span></div>
                    <div class="fc-guide-step"><span class="gs-emoji">🎒</span><b>٤. كتابي</b><span class="gs-txt">بعدها انتقلي إلى دروس الكتاب (الوحدات ١ و٢ و٣).</span></div>
                </div>
                <div class="fc-translit-hint">💡 في كل بطاقة ستجدين النطق مكتوباً بالعربية باللون الأصفر 🗣️ — الصوت الفرنسي الحقيقي يأتي من زر 🔊</div>
            </div>

            <div class="fc-section-card">
                <div class="fc-section-header">
                    <div class="fc-section-title-wrap">
                        <span class="fc-section-icon">🗺️</span>
                        <div>
                            <h4 class="fc-section-title">طريق التعلّم (${doneCount} / ${BASIC_LESSONS.length})</h4>
                            <p class="fc-section-note">ابدئي من الدرس ١ واتبعي الترتيب</p>
                        </div>
                    </div>
                </div>
                <div class="fc-path">
                    ${BASIC_LESSONS.map((l, i) => `
                        <button class="fc-lesson-node ${doneLessons[l.id] ? 'done' : ''}" id="fc-lesson-${l.id}" onclick="FrenchClub.openLesson('${l.id}')">
                            <span class="fc-lesson-num">${doneLessons[l.id] ? '✓' : i + 1}</span>
                            <span class="fc-lesson-emoji">${l.icon}</span>
                            <span class="fc-lesson-info"><b>${l.title}</b><span>${l.desc} • ${l.cards.length} بطاقات</span></span>
                            <span class="fc-lesson-go">${doneLessons[l.id] ? 'مراجعة ↺' : 'ابدئي ←'}</span>
                        </button>
                    `).join('')}
                </div>
            </div>`;
    }

    function openLesson(id) {
        basics.lessonId = id;
        basics.idx = 0;
        basics.mode = 'learn';
        renderLessonCard(true);
    }

    function dotsHTML(n, cur) {
        return `<div class="fc-dots">${Array.from({ length: n }).map((_, i) => `<span class="fc-dot ${i < cur ? 'on' : ''} ${i === cur ? 'cur' : ''}"></span>`).join('')}</div>`;
    }

    function renderLessonCard(autoplay) {
        const lesson = currentLesson();
        const c = lesson.cards[basics.idx];
        const last = basics.idx === lesson.cards.length - 1;
        basicsRoot().innerHTML = `
            <div class="fc-section-card">
                <div class="fc-lesson-top">
                    <button class="fc-speed-toggle-btn" onclick="FrenchClub.backToPath()"><span>🗺️ الدروس</span></button>
                    <b style="color:#fff">${lesson.icon} ${lesson.title}</b>
                    <span style="color:#94a3b8;font-weight:800">${basics.idx + 1} / ${lesson.cards.length}</span>
                </div>
                ${dotsHTML(lesson.cards.length, basics.idx)}
                <div class="fc-big-card">
                    <div class="fc-big-emoji">${c.icon}</div>
                    <div class="fc-big-fr">${c.fr}</div>
                    <div class="fc-big-tr">🗣️ ${c.tr}</div>
                    <div class="fc-big-ar">${c.ar}</div>
                    ${c.note ? `<div class="fc-big-note">💡 ${c.note}</div>` : ''}
                    <div class="fc-big-actions">
                        <button class="fc-unit-listen-all-btn" onclick="FrenchClub.replayCard()"><span>🔊 استمعي</span></button>
                        <button class="fc-speed-toggle-btn" onclick="FrenchClub.replayCard(true)"><span>🐢 أبطأ</span></button>
                    </div>
                    <div class="fc-repeat-tip">🎤 ردّدي الكلمة بصوتك ٣ مرات</div>
                </div>
                <div class="fc-lesson-nav">
                    <button class="fc-speed-toggle-btn" ${basics.idx === 0 ? 'disabled' : ''} onclick="FrenchClub.lessonStep(-1)"><span>→ السابق</span></button>
                    ${last
                        ? `<button class="fc-unit-listen-all-btn" onclick="FrenchClub.startLessonQuiz()"><span>🎮 ابدئي لعبة التدريب</span></button>`
                        : `<button class="fc-unit-listen-all-btn" onclick="FrenchClub.lessonStep(1)"><span>التالي ←</span></button>`}
                </div>
            </div>`;
        if (autoplay) scheduleTimer(() => audio.speak(c.fr), 250);
    }

    function lessonStep(d) {
        const lesson = currentLesson();
        basics.idx = Math.max(0, Math.min(lesson.cards.length - 1, basics.idx + d));
        renderLessonCard(true);
    }

    function replayCard(extraSlow) {
        const c = currentLesson().cards[basics.idx];
        const prev = audio.speed;
        if (extraSlow) audio.setSpeed(0.5);
        audio.speak(c.fr, null, () => audio.setSpeed(prev));
    }

    function backToPath() {
        audio.stop();
        renderBasicsMenu();
    }

    // --- Listen & choose practice ---
    function startLessonQuiz() {
        const lesson = currentLesson();
        const pool = lesson.cards.slice().sort(() => Math.random() - 0.5);
        basics.quiz = pool.slice(0, Math.min(5, pool.length));
        basics.qi = 0;
        basics.score = 0;
        basics.mode = 'quiz';
        renderLessonQuestion();
    }

    function renderLessonQuestion() {
        const lesson = currentLesson();
        const q = basics.quiz[basics.qi];
        basics.tried = false;
        const others = lesson.cards.filter(c => c.fr !== q.fr).sort(() => Math.random() - 0.5).slice(0, 3);
        const opts = [q, ...others].sort(() => Math.random() - 0.5);
        basicsRoot().innerHTML = `
            <div class="fc-section-card" style="align-items:center;text-align:center">
                <div class="fc-lesson-top" style="width:100%">
                    <button class="fc-speed-toggle-btn" onclick="FrenchClub.backToPath()"><span>🗺️ الدروس</span></button>
                    <b style="color:#fff">🎮 تدريب: ${lesson.title}</b>
                    <span style="color:#94a3b8;font-weight:800">${basics.qi + 1} / ${basics.quiz.length}</span>
                </div>
                ${dotsHTML(basics.quiz.length, basics.qi)}
                <div class="fc-quiz-q-box">اسمعي الكلمة بالفرنسية ثم اختاري معناها 👇</div>
                <button class="fc-quiz-listen-btn" onclick="FrenchClub.replayQuiz()">🔊</button>
                <div class="fc-quiz-options-grid" style="width:100%">
                    ${opts.map(o => `<button class="fc-quiz-opt-btn" data-fr="${o.fr.replace(/"/g, '&quot;')}" onclick="FrenchClub.answerLesson(this)"><span>${o.icon} ${o.ar}</span></button>`).join('')}
                </div>
                <div id="fc-lq-feedback" style="min-height:26px;font-weight:800"></div>
            </div>`;
        scheduleTimer(() => audio.speak(q.fr), 300);
    }

    function replayQuiz() {
        audio.speak(basics.quiz[basics.qi].fr);
    }

    function answerLesson(btn) {
        const q = basics.quiz[basics.qi];
        const fb = document.getElementById('fc-lq-feedback');
        if (btn.dataset.fr === q.fr) {
            audio.playChime();
            document.querySelectorAll('#fc-basics-root .fc-quiz-opt-btn').forEach(b => b.disabled = true);
            btn.classList.add('correct');
            if (!basics.tried) { basics.score++; addStar(1); }
            fb.innerHTML = `<span style="color:#34d399">✅ أحسنتِ! ${q.fr} = ${q.ar}</span>`;
            audio.speak(q.fr, null, () => scheduleTimer(nextLessonQuestion, 600));
        } else {
            basics.tried = true;
            audio.playWrong();
            btn.classList.add('wrong');
            btn.disabled = true;
            fb.innerHTML = `<span style="color:#f87171">جرّبي مرة أخرى 💪 اضغطي 🔊 واسمعي من جديد</span>`;
        }
    }

    function nextLessonQuestion() {
        if (basics.mode !== 'quiz') return;
        basics.qi++;
        if (basics.qi >= basics.quiz.length) return renderLessonDone();
        renderLessonQuestion();
    }

    function renderLessonDone() {
        const lesson = currentLesson();
        const total = basics.quiz.length;
        const pass = basics.score >= Math.ceil(total * 0.6);
        if (pass) {
            doneLessons[lesson.id] = true;
            try { localStorage.setItem('mirna_french_lessons', JSON.stringify(doneLessons)); } catch (e) {}
            addStar(3);
            audio.playChime([523, 659, 784, 1046]);
            if (typeof confetti === 'function') confetti({ particleCount: 90, spread: 90 });
        }
        const idx = BASIC_LESSONS.findIndex(l => l.id === lesson.id);
        const next = BASIC_LESSONS[idx + 1];
        basicsRoot().innerHTML = `
            <div class="fc-section-card" style="align-items:center;text-align:center">
                <div style="font-size:4.5rem">${pass ? '🏆🎉' : '💪'}</div>
                <h3 style="color:#facc15;margin:0">${pass ? 'برافو ميرنا! أنهيتِ الدرس' : 'قريباً جداً! لنراجع مرة أخرى'}</h3>
                <p style="color:#fff;margin:0">إجاباتك الصحيحة من أول مرة: <b>${basics.score} من ${total}</b></p>
                <div class="fc-lesson-nav">
                    <button class="fc-speed-toggle-btn" onclick="FrenchClub.openLesson('${lesson.id}')"><span>🔁 أعيد الدرس</span></button>
                    ${pass && next ? `<button class="fc-unit-listen-all-btn" onclick="FrenchClub.openLesson('${next.id}')"><span>الدرس التالي ←</span></button>` : ''}
                    ${pass && !next ? `<button class="fc-unit-listen-all-btn" onclick="FrenchClub.switchTab('unit1')"><span>🎒 هيا إلى دروس الكتاب</span></button>` : ''}
                    <button class="fc-speed-toggle-btn" onclick="FrenchClub.backToPath()"><span>🗺️ كل الدروس</span></button>
                </div>
            </div>`;
        audio.speak(pass ? 'Bravo Mirna ! Très bien !' : 'Courage Mirna ! Essaie encore.');
    }

    // --- Core Lifecycle ---
    function init(initialTab = null) {
        container = document.getElementById('french-club-container');
        if (!container) return;

        // Hide global top-bar & progress container during French Club view for maximum focus
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';

        audio.setSpeed(state.speedMode === 'slow' ? 0.70 : 0.90);
        if (initialTab) {
            state.activeTab = initialTab;
        }
        render();
        addTransliterations(container);
        switchTab(state.activeTab);
        if (state.activeTab === 'unit1') startBagMinigame();
    }

    function cleanup() {
        clearAllPendingTimers();
        if (state.reciteTimer) {
            clearTimeout(state.reciteTimer);
            state.reciteTimer = null;
        }
        state.isReciting = false;
        if (state.lettersReciteTimer) {
            clearTimeout(state.lettersReciteTimer);
            state.lettersReciteTimer = null;
        }
        state.isLettersReciting = false;
        audio.stop();
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'flex';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'block';
        if (container) container.innerHTML = '';
    }

    // --- Main Renderer ---
    function render() {
        container.innerHTML = `
            <!-- Top Control Bar -->
            <div class="fc-top-bar">
                <button class="fc-back-btn" onclick="app.exitFrenchClub()" aria-label="الرجوع">
                    <span>← الرئيسية</span>
                </button>

                <div class="fc-bar-title-wrap">
                    <span class="fc-bar-flag">🇫🇷</span>
                    <div>
                        <h2 class="fc-bar-title">نادي اللغة الفرنسية مع ميرنا 🥐</h2>
                        <p class="fc-bar-subtitle">منهج كتاب المدرسة التفاعلي • Unités 1, 2, 3</p>
                    </div>
                </div>

                <div class="fc-bar-actions">
                    <button class="fc-speed-toggle-btn" id="fc-speed-btn" onclick="FrenchClub.toggleSpeed()" title="سرعة النطق">
                        <span>${state.speedMode === 'normal' ? '⚡ عادي' : '🐢 بطيء للأطفال'}</span>
                    </button>
                    <div class="fc-score-badge">
                        <span>⭐</span>
                        <span id="fc-stars-count">${state.stars}</span>
                    </div>
                </div>
            </div>

            <!-- Tab Navigation Bar -->
            <div class="fc-tabs-bar">
                <button class="fc-tab-btn active" id="fc-tab-btn-basics" onclick="FrenchClub.switchTab('basics')">
                    <span>🌱 ابدئي من هنا (للمبتدئين)</span>
                </button>
                <button class="fc-tab-btn" id="fc-tab-btn-letters" onclick="FrenchClub.switchTab('letters')">
                    <span>🔤 الحروف الفرنسية (كبيرة وصغيرة Aa) ⭐</span>
                </button>
                <button class="fc-tab-btn" id="fc-tab-btn-numbers" onclick="FrenchClub.switchTab('numbers')">
                    <span>🔢 الأرقام من ١ إلى ١٥ (عَدٌّ وكِتَابَة) ⭐</span>
                </button>
                <button class="fc-tab-btn" id="fc-tab-btn-unit1" onclick="FrenchClub.switchTab('unit1')">
                    <span>🎒 الوحدة الأولى: في مدرستي</span>
                </button>
                <button class="fc-tab-btn" id="fc-tab-btn-unit2" onclick="FrenchClub.switchTab('unit2')">
                    <span>👋 الوحدة الثانية: التعارف والقواعد</span>
                </button>
                <button class="fc-tab-btn" id="fc-tab-btn-unit3" onclick="FrenchClub.switchTab('unit3')">
                    <span>🎂 الوحدة الثالثة: الحفلة والشهور</span>
                </button>
                <button class="fc-tab-btn" id="fc-tab-btn-quiz" onclick="FrenchClub.switchTab('quiz')">
                    <span>🏆 الاختبار الشامل (Le Quiz)</span>
                </button>
            </div>

            <!-- TAB 0: BASICS (beginner path) -->
            <div class="fc-tab-content active" id="fc-content-basics">
                <div id="fc-basics-root"></div>
            </div>

            <!-- TAB LETTERS: L'Alphabet Français (A à Z) -->
            <div class="fc-tab-content" id="fc-content-letters">
                ${renderLettersHTML()}
            </div>

            <!-- TAB NUMBERS: Les Nombres de 1 à 15 -->
            <div class="fc-tab-content" id="fc-content-numbers">
                ${renderNumbersHTML()}
            </div>

            <!-- TAB 1: UNITÉ 1 (Ma classe et mon école) -->
            <div class="fc-tab-content" id="fc-content-unit1">
                ${renderUnit1HTML()}
            </div>

            <!-- TAB 2: UNITÉ 2 (Présentez-vous & Grammaire) -->
            <div class="fc-tab-content" id="fc-content-unit2">
                ${renderUnit2HTML()}
            </div>

            <!-- TAB 3: UNITÉ 3 (L'anniversaire & Les Mois) -->
            <div class="fc-tab-content" id="fc-content-unit3">
                ${renderUnit3HTML()}
            </div>

            <!-- TAB 4: LE GRAND QUIZ -->
            <div class="fc-tab-content" id="fc-content-quiz">
                ${renderQuizHTML()}
            </div>
        `;
    }

    // =========================================================================
    // NUMBERS 1 TO 15 SECTION IMPLEMENTATION (Les Nombres de 1 à 15 en Français)
    // =========================================================================

    function initNumbersTab() {
        stopNumbersRecite();
        renderNumbersRoot();
    }

    function renderNumbersRoot() {
        const root = document.getElementById('fc-numbers-subtab-content');
        if (!root) return;

        if (state.numbersSubTab === 'count') {
            root.innerHTML = renderNumbersCountHTML();
        } else if (state.numbersSubTab === 'write') {
            root.innerHTML = renderNumbersWriteHTML();
            scheduleTimer(setupTracingCanvas, 50);
        } else if (state.numbersSubTab === 'play') {
            root.innerHTML = renderNumbersPlayHTML();
            if (!state.numQuizList || state.numQuizList.length === 0) {
                generateNumbersQuiz();
            }
            loadNumbersQuizQuestion(state.numQuizIndex);
        }
    }

    function renderNumbersHTML() {
        return `
            <div class="fc-unit-hero" style="background: linear-gradient(135deg, rgba(245, 158, 11, 0.22) 0%, rgba(30, 58, 138, 0.45) 100%);">
                <div class="fc-unit-hero-info">
                    <span class="fc-unit-tag" style="background: linear-gradient(135deg, #f59e0b, #ec4899);">عالم الأرقام الفرنسية الساحر 🔢✨</span>
                    <h3 class="fc-unit-hero-title">Les Nombres de 1 à 15 (عَدٌّ ورَسْمٌ وهِجَاء)</h3>
                    <p class="fc-unit-hero-desc">تعلّمي نطق، عدّ، رسم وكتابة الأرقام من 1 إلى 15 بالفرنسية مع الصوت والألعاب التفاعلية الممتعة يا ميرنا!</p>
                </div>
            </div>

            <!-- Numbers Subtabs Bar -->
            <div class="fc-numbers-subtabs-bar">
                <button class="fc-num-subtab-btn ${state.numbersSubTab === 'count' ? 'active' : ''}" id="fc-num-subtab-count" onclick="FrenchClub.switchNumbersSubTab('count')">
                    <span>🎯 عَدٌّ وَتَرْدِيد (1 - 15)</span>
                </button>
                <button class="fc-num-subtab-btn ${state.numbersSubTab === 'write' ? 'active' : ''}" id="fc-num-subtab-write" onclick="FrenchClub.switchNumbersSubTab('write')">
                    <span>✍️ كِتَابَة وَتَتَبُّع (رسم وهجاء)</span>
                </button>
                <button class="fc-num-subtab-btn ${state.numbersSubTab === 'play' ? 'active' : ''}" id="fc-num-subtab-play" onclick="FrenchClub.switchNumbersSubTab('play')">
                    <span>🎮 تَحَدِّي الأَرْقَام (اختبارات تفاعلية)</span>
                </button>
            </div>

            <!-- Dynamic Subtab Content -->
            <div id="fc-numbers-subtab-content">
                ${state.numbersSubTab === 'count' ? renderNumbersCountHTML() : (state.numbersSubTab === 'write' ? renderNumbersWriteHTML() : renderNumbersPlayHTML())}
            </div>
        `;
    }

    function switchNumbersSubTab(subTab) {
        state.numbersSubTab = subTab;
        stopNumbersRecite();

        document.querySelectorAll('.fc-num-subtab-btn').forEach(btn => btn.classList.remove('active'));
        const activeBtn = document.getElementById(`fc-num-subtab-${subTab}`);
        if (activeBtn) activeBtn.classList.add('active');

        renderNumbersRoot();
    }

    // --- Sub-Tab 1: Counting & Sequential Audio ---
    function renderNumbersCountHTML() {
        const cur = NUMBERS_1_TO_15.find(n => n.num === state.selectedNum) || NUMBERS_1_TO_15[0];
        const allTapped = state.tappedCountItems.length >= cur.num;

        return `
            <div class="fc-numbers-count-view">
                <!-- Top Recital Control Bar -->
                <div class="fc-recite-bar">
                    <div class="fc-recite-info">
                        <span class="fc-recite-icon">🎧</span>
                        <div>
                            <div class="fc-recite-title">التدريب على العدّ التفاعلي (1 إلى 15)</div>
                            <div class="fc-recite-sub">استمعي للترديد التلقائي أو اضغطي على عناصر الصندوق لعدّها حبة بحبة!</div>
                        </div>
                    </div>
                    <button class="fc-recite-toggle-btn ${state.isReciting ? 'reciting' : ''}" onclick="FrenchClub.toggleReciteAll()">
                        <span>${state.isReciting ? '⏹️ إيقاف الترديد' : '▶️ ترديد الأرقام بالترتيب (1-15)'}</span>
                    </button>
                </div>

                <!-- Active Number Interactive Plate -->
                <div class="fc-count-plate" id="fc-count-plate">
                    <div class="fc-count-plate-header">
                        <div class="fc-count-num-pill">
                            <span class="fc-count-digit">${cur.num}</span>
                            <div class="fc-count-fr-box">
                                <span class="fc-count-fr-word">${cur.fr}</span>
                                <span class="fc-count-tr-badge">${cur.tr}</span>
                                <span class="fc-count-ar-trans">${cur.ar}</span>
                            </div>
                        </div>

                        <div class="fc-count-plate-actions">
                            <button class="fc-voice-circle-btn" data-speak="${escAttr(`${cur.fr}`)}" onclick="FrenchClub.speakText(this.dataset.speak)" title="استمعي للنطق">
                                <span>🔊</span>
                            </button>
                            <div class="fc-count-progress-pill">
                                <span>المعدود: </span>
                                <b id="fc-count-current-val">${state.tappedCountItems.length}</b> / <b>${cur.num}</b>
                            </div>
                        </div>
                    </div>

                    <!-- Items Basket for Counting -->
                    <div class="fc-count-items-tray">
                        ${Array.from({ length: cur.num }, (_, i) => {
                            const isTapped = state.tappedCountItems.includes(i);
                            const tappedIdx = state.tappedCountItems.indexOf(i) + 1;
                            return `
                                <button class="fc-count-item-bubble ${isTapped ? 'tapped' : ''}" 
                                        onclick="FrenchClub.tapCountItem(${i})" 
                                        title="المسي لعد العنصر رقم ${i + 1}">
                                    <span class="fc-count-item-emoji">${cur.icon}</span>
                                    ${isTapped ? `<span class="fc-count-badge">${tappedIdx}</span>` : ''}
                                </button>
                            `;
                        }).join('')}
                    </div>

                    <!-- Counting Message / Celebration -->
                    <div class="fc-count-status-row">
                        ${allTapped ? `
                            <div class="fc-count-congrats-card">
                                <span class="fc-congrats-stars">⭐ 🎉 🌟</span>
                                <div class="fc-congrats-text">
                                    <b>برافو ميرنا!</b> عَدَدْتِ <b>${cur.num} ${cur.itemsPlural}</b> كاملة بنجاح!
                                </div>
                                <div class="fc-congrats-actions">
                                    ${cur.num < 15 ? `
                                        <button class="fc-unit-listen-all-btn" onclick="FrenchClub.selectCountNum(${cur.num + 1})">
                                            <span>الرقم التالي (${cur.num + 1}) ➡️</span>
                                        </button>
                                    ` : `
                                        <button class="fc-unit-listen-all-btn" onclick="FrenchClub.switchNumbersSubTab('write')">
                                            <span>✍️ هيا نتعلم كتابة الأرقام!</span>
                                        </button>
                                    `}
                                    <button class="fc-speed-toggle-btn" onclick="FrenchClub.resetCountItems()">
                                        <span>🔁 إعادة عدّ هذا الرقم</span>
                                    </button>
                                </div>
                            </div>
                        ` : `
                            <div class="fc-count-hint-text">
                                👆 المسِي الأيقونات (${cur.icon}) واحدة تلو الأخرى لتسمعي صوت العدّ بالفرنسية حتى تصلي إلى ${cur.num}!
                            </div>
                        `}
                    </div>
                </div>

                <!-- 1 to 15 Numbers Cards Grid -->
                <div class="fc-numbers-grid-header">
                    <h4>بطاقات الأرقام من ١ إلى ١٥ (اضغطي للاختيار والعدّ)</h4>
                </div>
                <div class="fc-numbers-15-grid">
                    ${NUMBERS_1_TO_15.map(n => `
                        <div class="fc-num-card ${n.num === state.selectedNum ? 'active' : ''}" 
                             id="fc-num-card-${n.num}"
                             onclick="FrenchClub.selectCountNum(${n.num})">
                            <div class="fc-num-card-top">
                                <span class="fc-num-card-digit">${n.num}</span>
                                <button class="fc-num-card-speak" data-speak="${escAttr(`${n.fr}`)}" onclick="event.stopPropagation(); FrenchClub.speakText(this.dataset.speak)" title="نطق">🔊</button>
                            </div>
                            <div class="fc-num-card-fr">${n.fr}</div>
                            <div class="fc-num-card-tr">${n.tr}</div>
                            <div class="fc-num-card-ar">${n.ar}</div>
                            <div class="fc-num-card-preview">
                                <span>${n.icon} × ${n.num}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    function selectCountNum(num) {
        state.selectedNum = num;
        state.tappedCountItems = [];
        const numObj = NUMBERS_1_TO_15.find(n => n.num === num);
        if (numObj) {
            audio.speak(numObj.fr);
        }
        renderNumbersRoot();
        const plate = document.getElementById('fc-count-plate');
        if (plate) {
            plate.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    function tapCountItem(index) {
        const cur = NUMBERS_1_TO_15.find(n => n.num === state.selectedNum);
        if (!cur) return;

        if (state.tappedCountItems.includes(index)) {
            const tapOrder = state.tappedCountItems.indexOf(index) + 1;
            const stepObj = NUMBERS_1_TO_15.find(n => n.num === tapOrder);
            if (stepObj) audio.speak(stepObj.fr);
            return;
        }

        state.tappedCountItems.push(index);
        const currentCount = state.tappedCountItems.length;
        const stepObj = NUMBERS_1_TO_15.find(n => n.num === currentCount);

        audio.playChime([440 + currentCount * 25, 550 + currentCount * 25]);
        if (stepObj) {
            audio.speak(stepObj.fr);
        }

        if (state.tappedCountItems.length >= cur.num) {
            scheduleTimer(() => {
                audio.playChime([523, 659, 784, 1046]);
                audio.speak(`Bravo Mirna ! ${cur.fr} ${cur.itemsPlural} !`);
                addStar(1);
                renderNumbersRoot();
            }, 600);
        } else {
            renderNumbersRoot();
        }
    }

    function resetCountItems() {
        state.tappedCountItems = [];
        renderNumbersRoot();
    }

    function toggleReciteAll() {
        if (state.isReciting) {
            stopNumbersRecite();
            renderNumbersRoot();
            return;
        }

        state.isReciting = true;
        renderNumbersRoot();

        let step = 1;
        function reciteNext() {
            if (!state.isReciting || step > 15) {
                stopNumbersRecite();
                renderNumbersRoot();
                return;
            }

            state.selectedNum = step;
            state.tappedCountItems = [];
            const numObj = NUMBERS_1_TO_15.find(n => n.num === step);

            document.querySelectorAll('.fc-num-card').forEach(c => c.classList.remove('reciting-active'));
            const card = document.getElementById(`fc-num-card-${step}`);
            if (card) {
                card.classList.add('reciting-active');
                card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }

            if (numObj) {
                audio.speak(numObj.fr, null, () => {
                    if (!state.isReciting) return;
                    state.reciteTimer = setTimeout(() => {
                        step++;
                        reciteNext();
                    }, 500);
                });
            } else {
                step++;
                reciteNext();
            }
        }

        reciteNext();
    }

    function stopNumbersRecite() {
        if (state.reciteTimer) {
            clearTimeout(state.reciteTimer);
            state.reciteTimer = null;
        }
        state.isReciting = false;
        document.querySelectorAll('.fc-num-card').forEach(c => c.classList.remove('reciting-active'));
    }

    // --- Sub-Tab 2: Writing & Tracing Studio ---
    function renderNumbersWriteHTML() {
        const cur = NUMBERS_1_TO_15.find(n => n.num === state.writeNum) || NUMBERS_1_TO_15[0];
        const targetWord = cur.fr.toUpperCase();
        const targetLetters = targetWord.split('');

        if (!state.spellingPool || state.spellingPool.targetNum !== cur.num) {
            initSpellingPool(cur);
        }

        const isSpelledCorrectly = state.spellingPlaced.length === targetLetters.length &&
            state.spellingPlaced.map(p => p.letter).join('') === targetWord;

        return `
            <div class="fc-numbers-write-view">
                <!-- Numbers Ribbon Selector (1 - 15) -->
                <div class="fc-num-ribbon-wrapper">
                    <div class="fc-ribbon-header-row">
                        <span class="fc-ribbon-label">اختر الرقم للكتابة (1 إلى 15 من اليسار لليمين):</span>
                        <span class="fc-ribbon-ltr-badge">LTR ➡️</span>
                    </div>
                    <div class="fc-num-ribbon-bar" dir="ltr">
                        <div class="fc-ribbon-pills" dir="ltr">
                            ${NUMBERS_1_TO_15.map(n => `
                                <button class="fc-ribbon-pill ${n.num === state.writeNum ? 'active' : ''}" 
                                        onclick="FrenchClub.selectWriteNum(${n.num})">
                                    <span class="fc-pill-num">${n.num}</span>
                                    <span class="fc-pill-fr">${n.fr}</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                </div>

                <!-- 2-Column Responsive Studio Layout -->
                <div class="fc-write-container">
                    <!-- Column 1: Canvas Tracing Studio -->
                    <div class="fc-canvas-studio">
                        <div class="fc-studio-header">
                            <div>
                                <h4 class="fc-studio-title">🎨 تتبّع ورَسْم الرقم: <span class="fc-studio-highlight">${cur.num}</span></h4>
                                <p class="fc-studio-sub">تتبّعي الخط المنقّط بإصبعك أو القلم الذكي على الشاشة</p>
                            </div>
                            <button class="fc-voice-circle-btn small" data-speak="${escAttr(`${cur.fr}`)}" onclick="FrenchClub.speakText(this.dataset.speak)" title="استمعي للنطق">
                                <span>🔊</span>
                            </button>
                        </div>

                        <div class="fc-canvas-box" id="fc-canvas-box">
                            <canvas id="fc-tracing-canvas" class="fc-tracing-canvas"></canvas>
                        </div>

                        <!-- Canvas Controls Toolbar -->
                        <div class="fc-canvas-toolbar">
                            <!-- Palette -->
                            <div class="fc-palette-group">
                                ${[
                                    { color: '#facc15', title: 'ذهبي لامع' },
                                    { color: '#38bdf8', title: 'أزرق فرنسي' },
                                    { color: '#f472b6', title: 'وردي ميرنا' },
                                    { color: '#4ade80', title: 'أخضر زمردي' },
                                    { color: '#c084fc', title: 'بنفسجي سحري' },
                                    { color: '#0b1329', title: 'ممحاة', icon: '🧽' }
                                ].map(p => `
                                    <button class="fc-color-dot ${state.brushColor === p.color ? 'active' : ''}" 
                                            style="background: ${p.color};" 
                                            onclick="FrenchClub.changeBrushColor('${p.color}')"
                                            title="${p.title}">
                                        ${p.icon || ''}
                                    </button>
                                `).join('')}
                            </div>

                            <!-- Brush Sizes -->
                            <div class="fc-size-group">
                                <button class="fc-size-btn ${state.brushSize === 6 ? 'active' : ''}" onclick="FrenchClub.changeBrushSize(6)" title="خط رفيع">
                                    <span style="width:6px;height:6px;border-radius:50%;background:#fff;"></span>
                                </button>
                                <button class="fc-size-btn ${state.brushSize === 12 ? 'active' : ''}" onclick="FrenchClub.changeBrushSize(12)" title="خط متوسط">
                                    <span style="width:12px;height:12px;border-radius:50%;background:#fff;"></span>
                                </button>
                                <button class="fc-size-btn ${state.brushSize === 22 ? 'active' : ''}" onclick="FrenchClub.changeBrushSize(22)" title="خط عريض">
                                    <span style="width:20px;height:20px;border-radius:50%;background:#fff;"></span>
                                </button>
                            </div>

                            <!-- Actions -->
                            <div class="fc-canvas-actions">
                                <button class="fc-canvas-btn clear" onclick="FrenchClub.clearTracingCanvas()">
                                    <span>🗑️ مسح</span>
                                </button>
                                <button class="fc-canvas-btn check" onclick="FrenchClub.checkTracingCanvas()">
                                    <span>🌟 فحص الرسمة</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Column 2: Spelling Letter Builder Studio -->
                    <div class="fc-spelling-studio">
                        <div class="fc-studio-header">
                            <div>
                                <h4 class="fc-studio-title">✍️ كِتَابَة وهِجَاء الكلمة: <span class="fc-studio-highlight">${cur.fr}</span></h4>
                                <p class="fc-studio-sub">اضغطي على الحروف بالترتيب الصحيح لكتابة الكلمة بالفرنسية</p>
                            </div>
                            <span class="fc-spelling-phonetic">${cur.tr}</span>
                        </div>

                        <!-- Tip Box for 9-year-olds -->
                        <div class="fc-spelling-tip-card">
                            <span class="fc-tip-icon">💡</span>
                            <div class="fc-tip-content">
                                <b>سر الهجاء والنطق:</b> ${cur.tip}
                            </div>
                        </div>

                        <!-- Target Slots -->
                        <div class="fc-spelling-slots-box">
                            <div class="fc-spelling-slots ${isSpelledCorrectly ? 'correct' : ''}" dir="ltr">
                                ${targetLetters.map((targetL, idx) => {
                                    const placed = state.spellingPlaced[idx];
                                    return `
                                        <div class="fc-spelling-slot ${placed ? 'filled' : 'empty'}" 
                                             onclick="FrenchClub.removeSpellingSlot(${idx})"
                                             title="${placed ? 'اضغطي لإلغاء هذا الحرف' : 'الموضع ' + (idx + 1)}">
                                            ${placed ? `
                                                <span class="fc-slot-letter">${placed.letter}</span>
                                                <span class="fc-slot-remove-hint">×</span>
                                            ` : `
                                                <span class="fc-slot-placeholder">${idx + 1}</span>
                                            `}
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                        </div>

                        <!-- Scrambled Letter Tiles Pool -->
                        <div class="fc-spelling-pool-box">
                            <div class="fc-pool-label">اختاري الحرف التالي:</div>
                            <div class="fc-spelling-tiles-grid" dir="ltr">
                                ${state.spellingPool.tiles.map(tile => `
                                    <button class="fc-letter-tile ${tile.used ? 'used' : ''}" 
                                            onclick="FrenchClub.tapSpellingTile(${tile.id})"
                                            ${tile.used ? 'disabled' : ''}>
                                        <span>${tile.letter}</span>
                                    </button>
                                `).join('')}
                            </div>
                        </div>

                        <!-- Spelling Status & Feedback -->
                        <div class="fc-spelling-status-row">
                            ${isSpelledCorrectly ? `
                                <div class="fc-spelling-success-card">
                                    <span class="fc-congrats-stars">🌟 🎉 👏</span>
                                    <div>
                                        <b style="color:#facc15;">برافو يا ميرنا!</b> كَتَبْتِ <b>${cur.fr}</b> بهجاء صحيح 100%!
                                    </div>
                                    <div class="fc-success-actions">
                                        ${cur.num < 15 ? `
                                            <button class="fc-unit-listen-all-btn" onclick="FrenchClub.selectWriteNum(${cur.num + 1})">
                                                <span>الرقم التالي (${cur.num + 1}) ➡️</span>
                                            </button>
                                        ` : `
                                            <button class="fc-unit-listen-all-btn" onclick="FrenchClub.switchNumbersSubTab('play')">
                                                <span>🎮 هيا نلعب تحدي الأرقام!</span>
                                            </button>
                                        `}
                                    </div>
                                </div>
                            ` : `
                                <div class="fc-spelling-actions-row">
                                    <button class="fc-speed-toggle-btn" onclick="FrenchClub.resetSpelling()">
                                        <span>🔄 مسح وإعادة الحروف</span>
                                    </button>
                                    <button class="fc-speed-toggle-btn" data-speak="${escAttr(`${cur.fr}`)}" onclick="FrenchClub.speakText(this.dataset.speak)">
                                        <span>🔊 استمعي للكلمة كاملة</span>
                                    </button>
                                </div>
                            `}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function initSpellingPool(cur) {
        const letters = cur.fr.toUpperCase().split('');
        const distractorsAlphabet = ['E', 'A', 'S', 'T', 'R', 'N', 'I', 'O', 'U', 'X', 'Z'];
        const extras = [];
        for (let i = 0; i < 2; i++) {
            const candidate = distractorsAlphabet[Math.floor(Math.random() * distractorsAlphabet.length)];
            extras.push(candidate);
        }
        const allLetters = [...letters, ...extras];
        for (let i = allLetters.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [allLetters[i], allLetters[j]] = [allLetters[j], allLetters[i]];
        }
        state.spellingPool = {
            targetNum: cur.num,
            tiles: allLetters.map((l, id) => ({ id, letter: l, used: false }))
        };
        state.spellingPlaced = [];
    }

    function tapSpellingTile(tileId) {
        if (!state.spellingPool || !state.spellingPool.tiles) return;
        const cur = NUMBERS_1_TO_15.find(n => n.num === state.writeNum);
        if (!cur) return;
        const targetWord = cur.fr.toUpperCase();

        if (state.spellingPlaced.length >= targetWord.length) return;

        const tile = state.spellingPool.tiles.find(t => t.id === tileId);
        if (!tile || tile.used) return;

        tile.used = true;
        state.spellingPlaced.push({ tileId: tile.id, letter: tile.letter });

        audio.speak(tile.letter);

        if (state.spellingPlaced.length === targetWord.length) {
            const spelled = state.spellingPlaced.map(p => p.letter).join('');
            if (spelled === targetWord) {
                audio.playChime([523, 659, 784, 1046]);
                scheduleTimer(() => {
                    audio.speak(`Bravo Mirna ! ${cur.fr} !`);
                    addStar(1);
                }, 400);
            } else {
                audio.playWrong();
            }
        }

        renderNumbersRoot();
    }

    function removeSpellingSlot(slotIdx) {
        if (!state.spellingPlaced || slotIdx >= state.spellingPlaced.length) return;
        const removed = state.spellingPlaced.splice(slotIdx, 1)[0];
        if (removed && state.spellingPool && state.spellingPool.tiles) {
            const tile = state.spellingPool.tiles.find(t => t.id === removed.tileId);
            if (tile) tile.used = false;
        }
        renderNumbersRoot();
    }

    function resetSpelling() {
        const cur = NUMBERS_1_TO_15.find(n => n.num === state.writeNum);
        if (cur) initSpellingPool(cur);
        renderNumbersRoot();
    }

    // --- Canvas Drawing & Tracing Engine ---
    let isDrawing = false;
    let lastX = 0;
    let lastY = 0;

    function setupTracingCanvas() {
        const canvas = document.getElementById('fc-tracing-canvas');
        if (!canvas) return;
        const box = document.getElementById('fc-canvas-box');
        if (!box) return;

        const rect = box.getBoundingClientRect();
        const width = Math.max(rect.width || 340, 260);
        const height = Math.max(rect.height || 340, 260);

        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';

        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);

        drawCanvasWatermark(ctx, width, height, state.writeNum);

        canvas.onpointerdown = (e) => {
            e.preventDefault();
            try { canvas.setPointerCapture(e.pointerId); } catch(err){}
            isDrawing = true;
            const r = canvas.getBoundingClientRect();
            lastX = e.clientX - r.left;
            lastY = e.clientY - r.top;
        };

        canvas.onpointermove = (e) => {
            if (!isDrawing) return;
            e.preventDefault();
            const r = canvas.getBoundingClientRect();
            const curX = e.clientX - r.left;
            const curY = e.clientY - r.top;

            ctx.beginPath();
            if (state.brushColor === '#0b1329') {
                ctx.strokeStyle = '#0b1329';
                ctx.lineWidth = state.brushSize * 1.8;
            } else {
                ctx.strokeStyle = state.brushColor;
                ctx.lineWidth = state.brushSize;
            }
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.setLineDash([]);
            ctx.moveTo(lastX, lastY);
            ctx.lineTo(curX, curY);
            ctx.stroke();

            lastX = curX;
            lastY = curY;
            state.canvasDrawn = true;
        };

        const endPointer = (e) => {
            if (isDrawing) {
                isDrawing = false;
                try { canvas.releasePointerCapture(e.pointerId); } catch(err){}
            }
        };

        canvas.onpointerup = endPointer;
        canvas.onpointercancel = endPointer;
    }

    function drawCanvasWatermark(ctx, width, height, num) {
        ctx.fillStyle = '#0b1329';
        ctx.fillRect(0, 0, width, height);

        // Subtle guide lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(0, height / 2); ctx.lineTo(width, height / 2);
        ctx.moveTo(width / 2, 0); ctx.lineTo(width / 2, height);
        ctx.stroke();

        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const fontSize = Math.min(width, height) * 0.70;
        ctx.font = `bold ${fontSize}px "Fredoka", "Cairo", sans-serif`;

        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.fillText(num, width / 2, height / 2);

        ctx.strokeStyle = 'rgba(250, 204, 21, 0.32)';
        ctx.lineWidth = 3.5;
        ctx.setLineDash([10, 8]);
        ctx.strokeText(num, width / 2, height / 2);

        ctx.font = '700 13px "Cairo", sans-serif';
        ctx.fillStyle = 'rgba(56, 189, 248, 0.75)';
        ctx.setLineDash([]);
        ctx.fillText('✏️ تتبّعي مسار الرقم بإصبعك أو القلم', width / 2, height - 18);
        ctx.restore();
    }

    function clearTracingCanvas() {
        state.canvasDrawn = false;
        setupTracingCanvas();
    }

    function checkTracingCanvas() {
        const cur = NUMBERS_1_TO_15.find(n => n.num === state.writeNum);
        if (!state.canvasDrawn) {
            audio.speak("Trace le chiffre avec ton doigt d'abord, Mirna !");
            alert("ارسمي الرقم أولاً يا ميرنا على اللوحة لتفحصه النجوم! 🌟");
            return;
        }

        audio.playChime([523, 659, 784, 1046]);
        audio.speak(`Très bien dessiné Mirna ! Le chiffre ${cur ? cur.fr : state.writeNum} !`);
        addStar(1);

        const box = document.getElementById('fc-canvas-box');
        if (box) {
            box.classList.add('celebrate-pulse');
            scheduleTimer(() => box.classList.remove('celebrate-pulse'), 1200);
        }
    }

    function changeBrushColor(c) {
        state.brushColor = c;
        document.querySelectorAll('.fc-color-dot').forEach(d => {
            d.classList.toggle('active', d.getAttribute('style').includes(c));
        });
    }

    function changeBrushSize(s) {
        state.brushSize = s;
        document.querySelectorAll('.fc-size-btn').forEach(b => b.classList.remove('active'));
        renderNumbersRoot();
    }

    function selectWriteNum(num) {
        state.writeNum = num;
        state.canvasDrawn = false;
        const cur = NUMBERS_1_TO_15.find(n => n.num === num);
        if (cur) {
            initSpellingPool(cur);
            audio.speak(cur.fr);
        }
        renderNumbersRoot();
    }

    // --- Sub-Tab 3: Numbers Challenge Games & Quiz ---
    function generateNumbersQuiz() {
        const list = [];
        const shuffledNums1 = [...NUMBERS_1_TO_15].sort(() => 0.5 - Math.random());
        for (let i = 0; i < 4; i++) {
            const target = shuffledNums1[i];
            const dist = NUMBERS_1_TO_15.filter(n => n.num !== target.num).sort(() => 0.5 - Math.random()).slice(0, 3);
            const options = [target, ...dist].sort(() => 0.5 - Math.random());
            list.push({
                type: 'listen',
                title: 'استمعي للنطق الفرنسي واختاري الرقم الصحيح 🎧',
                audioText: target.fr,
                targetNum: target.num,
                options: options.map(o => ({
                    val: o.num,
                    label: `${o.num}`,
                    sub: o.ar,
                    isCorrect: o.num === target.num
                })),
                explanation: `الكلمة المسموعة هي «${target.fr}» (${target.tr}) أي الرقم ${target.num}`
            });
        }

        const shuffledNums2 = [...NUMBERS_1_TO_15].sort(() => 0.5 - Math.random());
        for (let i = 0; i < 3; i++) {
            const target = shuffledNums2[i];
            const dist = NUMBERS_1_TO_15.filter(n => n.num !== target.num).sort(() => 0.5 - Math.random()).slice(0, 3);
            const options = [target, ...dist].sort(() => 0.5 - Math.random());
            list.push({
                type: 'count',
                title: `كم عدد العناصر في هذه المجموعة؟ عدّيها واختاري الكلمة الفرنسية الصحيحة!`,
                itemsCount: target.num,
                itemIcon: target.icon,
                targetFr: target.fr,
                options: options.map(o => ({
                    val: o.fr,
                    label: o.fr,
                    sub: `${o.tr} (${o.num})`,
                    isCorrect: o.fr === target.fr
                })),
                explanation: `عدد العناصر هو ${target.num} بالفرنسية: «${target.fr}» (${target.tr})`
            });
        }

        const wordsWith4OrMore = NUMBERS_1_TO_15.filter(n => n.fr.length >= 4).sort(() => 0.5 - Math.random());
        for (let i = 0; i < 3; i++) {
            const target = wordsWith4OrMore[i];
            const word = target.fr.toUpperCase();
            const blankIdx = Math.floor(Math.random() * (word.length - 1)) + 1;
            const missingLetter = word[blankIdx];
            const maskedWord = word.substring(0, blankIdx) + ' _ ' + word.substring(blankIdx + 1);

            const alphabet = ['A', 'E', 'I', 'O', 'U', 'R', 'T', 'S', 'N', 'Z', 'X', 'Q'];
            const distractors = alphabet.filter(l => l !== missingLetter).sort(() => 0.5 - Math.random()).slice(0, 3);
            const options = [missingLetter, ...distractors].sort(() => 0.5 - Math.random());

            list.push({
                type: 'missing_letter',
                title: `ما هو الحرف الناقص لإكمال كتابة الرقم «${target.ar} (${target.num})»؟ ✍️`,
                maskedWord: maskedWord,
                fullWord: target.fr,
                targetNum: target.num,
                options: options.map(l => ({
                    val: l,
                    label: l,
                    sub: '',
                    isCorrect: l === missingLetter
                })),
                explanation: `الكلمة الصحيحة هي «${target.fr}» (${target.tr})، الحرف الناقص هو [${missingLetter}]`
            });
        }

        state.numQuizList = list.sort(() => 0.5 - Math.random());
        state.numQuizIndex = 0;
        state.numQuizScore = 0;
        state.numQuizSelected = null;
    }

    function renderNumbersPlayHTML() {
        return `
            <div class="fc-numbers-play-view">
                <div class="fc-quiz-card" id="fc-num-quiz-box">
                    <!-- Populated dynamically by loadNumbersQuizQuestion -->
                </div>
            </div>
        `;
    }

    function loadNumbersQuizQuestion(idx) {
        state.numQuizIndex = idx;
        state.numQuizSelected = null;
        const box = document.getElementById('fc-num-quiz-box');
        if (!box) return;

        if (idx >= state.numQuizList.length) {
            const total = state.numQuizList.length;
            const score = state.numQuizScore;
            const pct = Math.round((score / total) * 100);
            const starsAward = Math.max(1, Math.round(score / 2));
            addStar(starsAward);

            box.innerHTML = `
                <div class="fc-quiz-finished">
                    <span class="fc-finish-trophy">🏆🎉</span>
                    <h3 class="fc-finish-title">Bravo Mirna ! ممتازة يا بطلة الأرقام!</h3>
                    <p class="fc-finish-score">لقد حققتِ <b>${score} من ${total}</b> (${pct}%)</p>
                    <div class="fc-finish-stars">
                        <span>حصلتِ على ${starsAward} ⭐ إضافية!</span>
                    </div>
                    <div class="fc-finish-actions">
                        <button class="fc-unit-listen-all-btn" onclick="FrenchClub.restartNumbersQuiz()">
                            <span>🔁 العبي جولة جديدة</span>
                        </button>
                        <button class="fc-speed-toggle-btn" onclick="FrenchClub.switchNumbersSubTab('count')">
                            <span>🎯 العودة للعدّ والتسجيل</span>
                        </button>
                    </div>
                </div>
            `;
            audio.playChime([523, 659, 784, 1046]);
            audio.speak(score >= 8 ? "Félicitations Mirna, championne des nombres !" : "Bravo Mirna, tu progresses très vite !");
            return;
        }

        const q = state.numQuizList[idx];
        const progressPct = Math.round((idx / state.numQuizList.length) * 100);

        box.innerHTML = `
            <div class="fc-quiz-progress-bar">
                <div class="fc-quiz-progress-fill" style="width: ${progressPct}%;"></div>
            </div>

            <div class="fc-quiz-header-row">
                <span class="fc-quiz-counter">السؤال ${idx + 1} من ${state.numQuizList.length}</span>
                <span class="fc-quiz-score-pill">⭐ نقاطك: <b>${state.numQuizScore}</b></span>
            </div>

            <h4 class="fc-quiz-title">${q.title}</h4>

            ${q.type === 'listen' ? `
                <div class="fc-quiz-listen-section">
                    <button class="fc-quiz-listen-big-btn" data-speak="${escAttr(`${q.audioText}`)}" onclick="FrenchClub.speakText(this.dataset.speak)" title="اضغطي للاستماع">
                        <span>🔊</span>
                    </button>
                    <div class="fc-listen-subtext">اضغطي لسماع الكلمة بالفرنسية 👆</div>
                </div>
            ` : ''}

            ${q.type === 'count' ? `
                <div class="fc-quiz-count-basket">
                    ${Array.from({ length: q.itemsCount }, () => `
                        <span class="fc-basket-item">${q.itemIcon}</span>
                    `).join('')}
                </div>
            ` : ''}

            ${q.type === 'missing_letter' ? `
                <div class="fc-quiz-missing-box">
                    <span class="fc-masked-display">${q.maskedWord}</span>
                </div>
            ` : ''}

            <div class="fc-quiz-options-grid ${q.type === 'missing_letter' ? 'letters' : ''}">
                ${q.options.map((opt, i) => `
                    <button class="fc-quiz-opt-btn" id="fc-num-opt-${i}" onclick="FrenchClub.answerNumbersQuiz(${i})">
                        <span class="fc-opt-label">${opt.label}</span>
                        ${opt.sub ? `<span class="fc-opt-sub">${opt.sub}</span>` : ''}
                    </button>
                `).join('')}
            </div>

            <div class="fc-quiz-feedback" id="fc-num-quiz-feedback"></div>
        `;

        if (q.type === 'listen') {
            scheduleTimer(() => {
                audio.speak(q.audioText);
            }, 300);
        }
    }

    function answerNumbersQuiz(optionIndex) {
        if (state.numQuizSelected !== null) return;
        state.numQuizSelected = optionIndex;

        const q = state.numQuizList[state.numQuizIndex];
        const selectedOpt = q.options[optionIndex];
        const fb = document.getElementById('fc-num-quiz-feedback');
        const btn = document.getElementById(`fc-num-opt-${optionIndex}`);

        if (selectedOpt.isCorrect) {
            state.numQuizScore++;
            if (btn) btn.classList.add('correct');
            audio.playChime([523, 659, 784]);
            if (fb) {
                fb.className = 'fc-quiz-feedback correct';
                fb.innerHTML = `<span>🎉 رائع وممتاز يا ميرنا! ${q.explanation}</span>`;
            }
        } else {
            if (btn) btn.classList.add('wrong');
            q.options.forEach((opt, idx) => {
                if (opt.isCorrect) {
                    const cBtn = document.getElementById(`fc-num-opt-${idx}`);
                    if (cBtn) cBtn.classList.add('correct');
                }
            });
            audio.playWrong();
            if (fb) {
                fb.className = 'fc-quiz-feedback wrong';
                fb.innerHTML = `<span>💡 إجابة قريبة يا ميرنا! الصحيح هو: ${q.explanation}</span>`;
            }
        }

        scheduleTimer(() => {
            loadNumbersQuizQuestion(state.numQuizIndex + 1);
        }, 1600);
    }

    function restartNumbersQuiz() {
        generateNumbersQuiz();
        loadNumbersQuizQuestion(0);
    }

    // =========================================================================
    // FRENCH ALPHABET SECTION IMPLEMENTATION (L'Alphabet Français - A à Z)
    // =========================================================================

    function initLettersTab() {
        stopLettersRecite();
        renderLettersRoot();
    }

    function renderLettersRoot() {
        const root = document.getElementById('fc-letters-subtab-content');
        if (!root) return;

        if (state.lettersSubTab === 'explore') {
            root.innerHTML = renderLettersExploreHTML();
        } else if (state.lettersSubTab === 'write') {
            root.innerHTML = renderLettersWriteHTML();
            scheduleTimer(setupLetterTracingCanvas, 50);
        } else if (state.lettersSubTab === 'play') {
            root.innerHTML = renderLettersPlayHTML();
            if (!state.letterQuizList || state.letterQuizList.length === 0) {
                generateLettersQuiz();
            }
            loadLettersQuizQuestion(state.letterQuizIndex);
        }
    }

    function renderLettersHTML() {
        return `
            <div class="fc-unit-hero" style="background: linear-gradient(135deg, rgba(99, 102, 241, 0.28) 0%, rgba(236, 72, 153, 0.28) 50%, rgba(15, 23, 42, 0.85) 100%);">
                <div class="fc-unit-hero-info">
                    <span class="fc-unit-tag" style="background: linear-gradient(135deg, #6366f1, #ec4899);">حروف الأبجدية الفرنسية 🔤✨</span>
                    <h3 class="fc-unit-hero-title">L'Alphabet Français (A à Z - كَبِيرَة وَصَغِيرَة)</h3>
                    <p class="fc-unit-hero-desc">تعلّمي نطق، أشكال، كتابة وتمييز الحروف الفرنسية الـ 26 بأشكالها الكبيرة (Majuscules) والصغيرة (Minuscules) والحروف الصوتية (Voyelles) يا ميرنا!</p>
                </div>
            </div>

            <!-- Letters Subtabs Bar -->
            <div class="fc-letters-subtabs-bar">
                <button class="fc-let-subtab-btn ${state.lettersSubTab === 'explore' ? 'active' : ''}" id="fc-let-subtab-explore" onclick="FrenchClub.switchLettersSubTab('explore')">
                    <span>🔤 اسْتِكْشَافٌ وَنُطْق (Aa - كَبِير وصَغِير)</span>
                </button>
                <button class="fc-let-subtab-btn ${state.lettersSubTab === 'write' ? 'active' : ''}" id="fc-let-subtab-write" onclick="FrenchClub.switchLettersSubTab('write')">
                    <span>✍️ كِتَابَة وَتَتَبُّع (رسم وتَوْأَمَة)</span>
                </button>
                <button class="fc-let-subtab-btn ${state.lettersSubTab === 'play' ? 'active' : ''}" id="fc-let-subtab-play" onclick="FrenchClub.switchLettersSubTab('play')">
                    <span>🎮 تَحَدِّي الحُرُوف (ألعاب واختبارات)</span>
                </button>
            </div>

            <!-- Dynamic Letters Subtab Content -->
            <div id="fc-letters-subtab-content">
                ${state.lettersSubTab === 'explore' ? renderLettersExploreHTML() : (state.lettersSubTab === 'write' ? renderLettersWriteHTML() : renderLettersPlayHTML())}
            </div>
        `;
    }

    function switchLettersSubTab(subTab) {
        state.lettersSubTab = subTab;
        stopLettersRecite();

        document.querySelectorAll('.fc-let-subtab-btn').forEach(btn => btn.classList.remove('active'));
        const activeBtn = document.getElementById(`fc-let-subtab-${subTab}`);
        if (activeBtn) activeBtn.classList.add('active');

        renderLettersRoot();
    }

    // --- Sub-Tab 1: Letters Explore & Audio ---
    function renderLettersExploreHTML() {
        const cur = FRENCH_ALPHABET.find(l => l.letterUpper === state.selectedLetter) || FRENCH_ALPHABET[0];
        const isVoyelle = cur.type === 'voyelle';

        let displayList = FRENCH_ALPHABET;
        if (state.lettersShapeFilter === 'voyelles') {
            displayList = FRENCH_ALPHABET.filter(l => l.type === 'voyelle');
        }

        return `
            <div class="fc-letters-explore-view">
                <!-- Top Filter & Recite Controls -->
                <div class="fc-letters-top-bar">
                    <div class="fc-letters-filters">
                        <span class="fc-filter-label">عرض شكل الحروف:</span>
                        <button class="fc-let-filter-btn ${state.lettersShapeFilter === 'both' ? 'active' : ''}" onclick="FrenchClub.setLettersShapeFilter('both')">
                            <span>🌟 كِلا الشَّكْلَيْن (Aa)</span>
                        </button>
                        <button class="fc-let-filter-btn ${state.lettersShapeFilter === 'upper' ? 'active' : ''}" onclick="FrenchClub.setLettersShapeFilter('upper')">
                            <span>🔠 كَبِير فقط (A)</span>
                        </button>
                        <button class="fc-let-filter-btn ${state.lettersShapeFilter === 'lower' ? 'active' : ''}" onclick="FrenchClub.setLettersShapeFilter('lower')">
                            <span>🔡 صَغِير فقط (a)</span>
                        </button>
                        <button class="fc-let-filter-btn ${state.lettersShapeFilter === 'voyelles' ? 'active' : ''}" onclick="FrenchClub.setLettersShapeFilter('voyelles')">
                            <span>🎵 الحروف الصوتية (6 Voyelles)</span>
                        </button>
                    </div>

                    <button class="fc-let-recite-btn ${state.isLettersReciting ? 'reciting' : ''}" onclick="FrenchClub.toggleLettersRecite()">
                        <span>${state.isLettersReciting ? '⏸️ إيقاف الترديد' : '🎧 استمعي للأبجدية كاملة (A à Z)'}</span>
                    </button>
                </div>

                <!-- Spotlight Selected Letter Card -->
                <div class="fc-letter-spotlight-card ${isVoyelle ? 'is-voyelle' : ''}" id="fc-letter-spotlight">
                    <!-- Top Ribbon info -->
                    <div class="fc-spotlight-top">
                        <div class="fc-spotlight-tags">
                            <span class="fc-let-type-badge ${isVoyelle ? 'voyelle' : 'consonne'}">
                                ${cur.typeNameAr}
                            </span>
                            <span class="fc-let-phonetic-badge">
                                🗣️ يُنطَق: <b>${cur.phoneticAr}</b>
                            </span>
                        </div>
                        <div class="fc-spotlight-nav-btns">
                            <button class="fc-let-nav-arrow" onclick="FrenchClub.prevExploreLetter()" title="الحرف السابق">
                                <span>➡️ السابق</span>
                            </button>
                            <button class="fc-let-nav-arrow" onclick="FrenchClub.nextExploreLetter()" title="الحرف التالي">
                                <span>التالي ⬅️</span>
                            </button>
                        </div>
                    </div>

                    <!-- Dual Shape Badges: Big & Small -->
                    <div class="fc-spotlight-shapes-row" dir="ltr">
                        <!-- Big Letter Shape -->
                        <div class="fc-let-shape-col" data-speak="${escAttr(`${cur.letterUpper}. Majuscule.`)}" onclick="FrenchClub.speakText(this.dataset.speak)" title="اضغطي للاستماع لشكل الحرف الكبير">
                            <div class="fc-let-badge-big">${cur.letterUpper}</div>
                            <div class="fc-let-shape-sub">حرف كبير (Majuscule)</div>
                        </div>

                        <div class="fc-shapes-divider">
                            <span>✨</span>
                            <span class="fc-shapes-twin-text">توأمان</span>
                        </div>

                        <!-- Small Letter Shape -->
                        <div class="fc-let-shape-col" data-speak="${escAttr(`${cur.letterLower}. Minuscule.`)}" onclick="FrenchClub.speakText(this.dataset.speak)" title="اضغطي للاستماع لشكل الحرف الصغير">
                            <div class="fc-let-badge-small">${cur.letterLower}</div>
                            <div class="fc-let-shape-sub">حرف صغير (Minuscule)</div>
                        </div>
                    </div>

                    <!-- Audio Listen Big Button -->
                    <div class="fc-spotlight-audio-center">
                        <button class="fc-let-big-audio-btn" onclick="FrenchClub.speakLetterItem('${cur.letterUpper}')">
                            <span class="fc-audio-pulse-icon">🔊</span>
                            <span>استمعي للحرف: « ${cur.letterUpper} comme ${cur.wordFr} »</span>
                        </button>
                    </div>

                    <!-- Example Word & Sentence Box -->
                    <div class="fc-spotlight-example-card">
                        <div class="fc-example-word-row">
                            <span class="fc-example-icon">${cur.wordIcon}</span>
                            <div class="fc-example-texts">
                                <div class="fc-example-fr-word">${cur.letterUpper} comme <b>${cur.wordFr}</b></div>
                                <div class="fc-example-ar-word">${cur.wordAr}</div>
                            </div>
                            <button class="fc-voice-circle-btn small" data-speak="${escAttr(`${cur.exampleSentence}`)}" onclick="FrenchClub.speakText(this.dataset.speak)" title="استمعي للجملة">
                                <span>🔊</span>
                            </button>
                        </div>
                        <div class="fc-example-sentence-box">
                            <div class="fc-ex-sentence-fr">${cur.exampleSentence}</div>
                            <div class="fc-ex-sentence-ar">${cur.sentenceAr}</div>
                        </div>
                        <div class="fc-example-fact-box">
                            💡 <b>معلومة ذكية:</b> ${cur.funFact}
                        </div>
                    </div>
                </div>

                <!-- 26 Letters Grid (A to Z) -->
                <div class="fc-alphabet-grid-section">
                    <div class="fc-grid-header">
                        <h4 class="fc-grid-title">لوحة الحروف الأبجدية الـ 26 (اضغطي على أي حرف للاستكشاف):</h4>
                        <span class="fc-grid-count">${displayList.length} حرفاً</span>
                    </div>

                    <div class="fc-letters-26-grid" dir="ltr">
                        ${displayList.map(item => {
                            const isSel = item.letterUpper === state.selectedLetter;
                            const isV = item.type === 'voyelle';
                            return `
                                <button class="fc-letter-card ${isSel ? 'active' : ''} ${isV ? 'voyelle-card' : ''}" 
                                        id="fc-let-card-${item.letterUpper}"
                                        onclick="FrenchClub.selectExploreLetter('${item.letterUpper}')">
                                    ${isV ? `<span class="fc-let-card-vbadge" title="حرف صوتي">⭐</span>` : ''}
                                    <div class="fc-let-card-shapes">
                                        ${state.lettersShapeFilter === 'upper' 
                                            ? `<span class="fc-let-card-big only">${item.letterUpper}</span>`
                                            : (state.lettersShapeFilter === 'lower'
                                                ? `<span class="fc-let-card-small only">${item.letterLower}</span>`
                                                : `<span class="fc-let-card-big">${item.letterUpper}</span><span class="fc-let-card-small">${item.letterLower}</span>`
                                            )
                                        }
                                    </div>
                                    <div class="fc-let-card-phonetic">${item.phoneticAr}</div>
                                    <div class="fc-let-card-icon" title="${item.wordFr}">${item.wordIcon}</div>
                                </button>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    function setLettersShapeFilter(filter) {
        state.lettersShapeFilter = filter;
        renderLettersRoot();
    }

    function selectExploreLetter(letterUpper) {
        state.selectedLetter = letterUpper;
        const cur = FRENCH_ALPHABET.find(l => l.letterUpper === letterUpper);
        if (cur) {
            audio.speak(`${cur.letterUpper}. Comme ${cur.wordFr} !`);
        }
        renderLettersRoot();
        const spotlight = document.getElementById('fc-letter-spotlight');
        if (spotlight) {
            spotlight.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    function prevExploreLetter() {
        const curIdx = FRENCH_ALPHABET.findIndex(l => l.letterUpper === state.selectedLetter);
        const prevIdx = (curIdx - 1 + FRENCH_ALPHABET.length) % FRENCH_ALPHABET.length;
        selectExploreLetter(FRENCH_ALPHABET[prevIdx].letterUpper);
    }

    function nextExploreLetter() {
        const curIdx = FRENCH_ALPHABET.findIndex(l => l.letterUpper === state.selectedLetter);
        const nextIdx = (curIdx + 1) % FRENCH_ALPHABET.length;
        selectExploreLetter(FRENCH_ALPHABET[nextIdx].letterUpper);
    }

    function speakLetterItem(letterUpper) {
        const cur = FRENCH_ALPHABET.find(l => l.letterUpper === letterUpper);
        if (!cur) return;
        audio.speak(`${cur.letterUpper}. ${cur.letterUpper} comme ${cur.wordFr} ! ${cur.exampleSentence}`);
    }

    function toggleLettersRecite() {
        if (state.isLettersReciting) {
            stopLettersRecite();
            renderLettersRoot();
            return;
        }

        state.isLettersReciting = true;
        renderLettersRoot();

        let index = 0;
        function reciteNextLetter() {
            if (!state.isLettersReciting || index >= FRENCH_ALPHABET.length) {
                stopLettersRecite();
                renderLettersRoot();
                return;
            }

            const item = FRENCH_ALPHABET[index];
            state.selectedLetter = item.letterUpper;

            document.querySelectorAll('.fc-letter-card').forEach(c => c.classList.remove('reciting-active'));
            const card = document.getElementById(`fc-let-card-${item.letterUpper}`);
            if (card) {
                card.classList.add('reciting-active');
                card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }

            audio.speak(`${item.letterUpper}, ${item.letterLower}. ${item.wordFr}`, null, () => {
                if (!state.isLettersReciting) return;
                state.lettersReciteTimer = setTimeout(() => {
                    index++;
                    reciteNextLetter();
                }, 400);
            });
        }

        reciteNextLetter();
    }

    function stopLettersRecite() {
        if (state.lettersReciteTimer) {
            clearTimeout(state.lettersReciteTimer);
            state.lettersReciteTimer = null;
        }
        state.isLettersReciting = false;
        document.querySelectorAll('.fc-letter-card').forEach(c => c.classList.remove('reciting-active'));
    }

    // --- Sub-Tab 2: Writing & Tracing Studio (كتابة وتتبع الحروف) ---
    function renderLettersWriteHTML() {
        const cur = FRENCH_ALPHABET.find(l => l.letterUpper === state.writeLetter) || FRENCH_ALPHABET[0];
        const isUpper = state.writeLetterCase === 'upper';
        const activeChar = isUpper ? cur.letterUpper : cur.letterLower;
        const twinChar = isUpper ? cur.letterLower : cur.letterUpper;

        const otherTwins = FRENCH_ALPHABET
            .filter(l => l.letterUpper !== cur.letterUpper)
            .sort(() => 0.5 - Math.random())
            .slice(0, 2)
            .map(l => isUpper ? l.letterLower : l.letterUpper);
        const twinChoices = [twinChar, ...otherTwins].sort(() => 0.5 - Math.random());

        return `
            <div class="fc-letters-write-view">
                <!-- Letters Ribbon Selector (A to Z) -->
                <div class="fc-num-ribbon-wrapper">
                    <div class="fc-ribbon-header-row">
                        <span class="fc-ribbon-label">اختاري الحرف للكتابة (من A إلى Z من اليسار لليمين):</span>
                        <span class="fc-ribbon-ltr-badge">LTR ➡️</span>
                    </div>
                    <div class="fc-let-ribbon-bar" dir="ltr">
                        <div class="fc-let-ribbon-pills" dir="ltr">
                            ${FRENCH_ALPHABET.map(l => `
                                <button class="fc-let-ribbon-pill ${l.letterUpper === state.writeLetter ? 'active' : ''}" 
                                        onclick="FrenchClub.selectWriteLetter('${l.letterUpper}')">
                                    <span class="fc-let-pill-both">${l.letterUpper}${l.letterLower}</span>
                                    <span class="fc-let-pill-icon">${l.wordIcon}</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                </div>

                <!-- Case Mode Selector (كبير / صغير) -->
                <div class="fc-let-case-selector-bar">
                    <span class="fc-case-selector-label">اختاري شكل الحرف للرسم:</span>
                    <div class="fc-case-btns-group">
                        <button class="fc-let-case-btn ${isUpper ? 'active' : ''}" onclick="FrenchClub.setWriteLetterCase('upper')">
                            <span>🔠 الحرف الكبير (Majuscule: <b>${cur.letterUpper}</b>)</span>
                        </button>
                        <button class="fc-let-case-btn ${!isUpper ? 'active' : ''}" onclick="FrenchClub.setWriteLetterCase('lower')">
                            <span>🔡 الحرف الصغير (Minuscule: <b>${cur.letterLower}</b>)</span>
                        </button>
                    </div>
                </div>

                <!-- 2-Column Responsive Studio Layout -->
                <div class="fc-write-container">
                    <!-- Column 1: Handwriting Tracing Studio on Seyès French Lines -->
                    <div class="fc-canvas-studio">
                        <div class="fc-studio-header">
                            <div>
                                <h4 class="fc-studio-title">
                                    🎨 كِتَابَة الحرف: <span class="fc-studio-highlight">${activeChar}</span> 
                                    <small style="color:#94a3b8;font-size:0.85rem">(${isUpper ? 'كبير Majuscule' : 'صغير Minuscule'})</small>
                                </h4>
                                <p class="fc-studio-sub">تتبّعي الحرف على أسطر الدفتر الفرنسي بإصبعك أو القلم الذكي</p>
                            </div>
                            <button class="fc-voice-circle-btn small" data-speak="${escAttr(`${activeChar}`)}" onclick="FrenchClub.speakText(this.dataset.speak)" title="استمعي للنطق">
                                <span>🔊</span>
                            </button>
                        </div>

                        <div class="fc-canvas-box" id="fc-letter-canvas-box">
                            <canvas id="fc-letter-tracing-canvas" class="fc-tracing-canvas"></canvas>
                        </div>

                        <!-- Canvas Controls Toolbar -->
                        <div class="fc-canvas-toolbar">
                            <!-- Palette -->
                            <div class="fc-palette-group">
                                ${[
                                    { color: '#38bdf8', title: 'أزرق سماوي فرنسي' },
                                    { color: '#facc15', title: 'ذهبي لامع' },
                                    { color: '#f472b6', title: 'وردي ميرنا' },
                                    { color: '#4ade80', title: 'أخضر زمردي' },
                                    { color: '#c084fc', title: 'بنفسجي سحري' },
                                    { color: '#0b1329', title: 'ممحاة', icon: '🧽' }
                                ].map(p => `
                                    <button class="fc-color-dot ${state.letterBrushColor === p.color ? 'active' : ''}" 
                                            style="background: ${p.color};" 
                                            onclick="FrenchClub.changeLetterBrushColor('${p.color}')"
                                            title="${p.title}">
                                        ${p.icon || ''}
                                    </button>
                                `).join('')}
                            </div>

                            <!-- Brush Sizes -->
                            <div class="fc-size-group">
                                <button class="fc-size-btn ${state.letterBrushSize === 6 ? 'active' : ''}" onclick="FrenchClub.changeLetterBrushSize(6)" title="خط رفيع">
                                    <span style="width:6px;height:6px;border-radius:50%;background:#fff;"></span>
                                </button>
                                <button class="fc-size-btn ${state.letterBrushSize === 12 ? 'active' : ''}" onclick="FrenchClub.changeLetterBrushSize(12)" title="خط متوسط">
                                    <span style="width:12px;height:12px;border-radius:50%;background:#fff;"></span>
                                </button>
                                <button class="fc-size-btn ${state.letterBrushSize === 22 ? 'active' : ''}" onclick="FrenchClub.changeLetterBrushSize(22)" title="خط عريض">
                                    <span style="width:20px;height:20px;border-radius:50%;background:#fff;"></span>
                                </button>
                            </div>

                            <!-- Actions -->
                            <div class="fc-canvas-actions">
                                <button class="fc-canvas-btn clear" onclick="FrenchClub.clearLetterCanvas()">
                                    <span>🗑️ مسح</span>
                                </button>
                                <button class="fc-canvas-btn check" onclick="FrenchClub.checkLetterCanvas()">
                                    <span>🌟 فحص الرسمة</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Column 2: Twin Letter Companion & Phonics Card -->
                    <div class="fc-spelling-studio">
                        <div class="fc-studio-header">
                            <div>
                                <h4 class="fc-studio-title">👯 التوأم والشكل المقابل: <span class="fc-studio-highlight">${cur.letterUpper} & ${cur.letterLower}</span></h4>
                                <p class="fc-studio-sub">الحرف له شكلان متلازمان: كبير (Majuscule) وصغير (Minuscule)</p>
                            </div>
                            <span class="fc-spelling-phonetic">${cur.phoneticAr}</span>
                        </div>

                        <!-- Twin Compare Card -->
                        <div class="fc-twin-compare-card" dir="ltr">
                            <div class="fc-twin-side ${isUpper ? 'active-target' : ''}">
                                <div class="fc-twin-big-char">${cur.letterUpper}</div>
                                <div class="fc-twin-tag">Majuscule (كبير)</div>
                            </div>
                            <div class="fc-twin-arrow">⟷</div>
                            <div class="fc-twin-side ${!isUpper ? 'active-target' : ''}">
                                <div class="fc-twin-small-char">${cur.letterLower}</div>
                                <div class="fc-twin-tag">Minuscule (صغير)</div>
                            </div>
                        </div>

                        <!-- Twin Practice Mini-Game -->
                        <div class="fc-twin-challenge-box">
                            <div class="fc-twin-q-text">
                                ما هو الحرف التوأم المقابل لـ « <b>${activeChar}</b> »؟
                            </div>
                            <div class="fc-twin-choices-row" dir="ltr">
                                ${twinChoices.map(ch => `
                                    <button class="fc-twin-choice-btn" onclick="FrenchClub.answerWriteMatch('${ch}' === '${twinChar}', this)">
                                        <span>${ch}</span>
                                    </button>
                                `).join('')}
                            </div>
                            <div id="fc-twin-feedback" class="fc-twin-feedback-row"></div>
                        </div>

                        <!-- Example & Audio Quick Play -->
                        <div class="fc-spelling-tip-card">
                            <span class="fc-tip-icon">${cur.wordIcon}</span>
                            <div class="fc-tip-content">
                                <b>كلمة تدريب:</b> ${cur.letterUpper} comme <b>${cur.wordFr}</b> (${cur.wordAr})
                                <br><small style="color:#94a3b8">${cur.exampleSentence}</small>
                            </div>
                        </div>

                        <div class="fc-spelling-status-row" style="margin-top:auto;">
                            <div class="fc-spelling-actions-row">
                                <button class="fc-speed-toggle-btn" data-speak="${escAttr(`${cur.letterUpper}. ${cur.wordFr}.`)}" onclick="FrenchClub.speakText(this.dataset.speak)">
                                    <span>🔊 نطق الحرف والكلمة</span>
                                </button>
                                <button class="fc-unit-listen-all-btn" onclick="FrenchClub.nextWriteLetter()">
                                    <span>الحرف التالي (${FRENCH_ALPHABET[(FRENCH_ALPHABET.findIndex(l => l.letterUpper === cur.letterUpper) + 1) % 26].letterUpper}) ➡️</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function selectWriteLetter(letterUpper) {
        state.writeLetter = letterUpper;
        state.letterCanvasDrawn = false;
        const cur = FRENCH_ALPHABET.find(l => l.letterUpper === letterUpper);
        if (cur) {
            audio.speak(cur.letterUpper);
        }
        renderLettersRoot();
    }

    function setWriteLetterCase(caseMode) {
        state.writeLetterCase = caseMode;
        state.letterCanvasDrawn = false;
        const cur = FRENCH_ALPHABET.find(l => l.letterUpper === state.writeLetter) || FRENCH_ALPHABET[0];
        const char = caseMode === 'upper' ? cur.letterUpper : cur.letterLower;
        audio.speak(char);
        renderLettersRoot();
    }

    function nextWriteLetter() {
        const curIdx = FRENCH_ALPHABET.findIndex(l => l.letterUpper === state.writeLetter);
        const nextIdx = (curIdx + 1) % FRENCH_ALPHABET.length;
        selectWriteLetter(FRENCH_ALPHABET[nextIdx].letterUpper);
    }

    let isDrawingLetter = false;
    let lastLetterX = 0;
    let lastLetterY = 0;

    function setupLetterTracingCanvas() {
        const canvas = document.getElementById('fc-letter-tracing-canvas');
        if (!canvas) return;
        const box = document.getElementById('fc-letter-canvas-box');
        if (!box) return;

        const rect = box.getBoundingClientRect();
        const width = Math.max(rect.width || 340, 260);
        const height = Math.max(rect.height || 340, 260);

        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';

        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);

        const cur = FRENCH_ALPHABET.find(l => l.letterUpper === state.writeLetter) || FRENCH_ALPHABET[0];
        const isUpper = state.writeLetterCase === 'upper';
        const char = isUpper ? cur.letterUpper : cur.letterLower;
        drawLetterGuide(ctx, width, height, char, isUpper);

        canvas.onpointerdown = (e) => {
            e.preventDefault();
            try { canvas.setPointerCapture(e.pointerId); } catch(err){}
            isDrawingLetter = true;
            const r = canvas.getBoundingClientRect();
            lastLetterX = e.clientX - r.left;
            lastLetterY = e.clientY - r.top;
        };

        canvas.onpointermove = (e) => {
            if (!isDrawingLetter) return;
            e.preventDefault();
            const r = canvas.getBoundingClientRect();
            const curX = e.clientX - r.left;
            const curY = e.clientY - r.top;

            ctx.beginPath();
            if (state.letterBrushColor === '#0b1329') {
                ctx.strokeStyle = '#0b1329';
                ctx.lineWidth = state.letterBrushSize * 2.0;
            } else {
                ctx.strokeStyle = state.letterBrushColor;
                ctx.lineWidth = state.letterBrushSize;
            }
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.setLineDash([]);
            ctx.moveTo(lastLetterX, lastLetterY);
            ctx.lineTo(curX, curY);
            ctx.stroke();

            lastLetterX = curX;
            lastLetterY = curY;
            state.letterCanvasDrawn = true;
        };

        const endPointer = (e) => {
            if (isDrawingLetter) {
                isDrawingLetter = false;
                try { canvas.releasePointerCapture(e.pointerId); } catch(err){}
            }
        };

        canvas.onpointerup = endPointer;
        canvas.onpointercancel = endPointer;
    }

    function drawLetterGuide(ctx, width, height, char, isUpper) {
        ctx.fillStyle = '#0b1329';
        ctx.fillRect(0, 0, width, height);

        // Seyès French Notebook Lines
        const topLine = height * 0.22;
        const midLine = height * 0.48;
        const baseLine = height * 0.74;
        const descLine = height * 0.90;

        ctx.lineWidth = 1;

        // Top line (ascenders & majuscules)
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(15, topLine); ctx.lineTo(width - 15, topLine);
        ctx.stroke();

        // Mid line (premier interligne)
        ctx.strokeStyle = 'rgba(236, 72, 153, 0.28)';
        ctx.beginPath();
        ctx.moveTo(15, midLine); ctx.lineTo(width - 15, midLine);
        ctx.stroke();

        // Base line (ligne de base - solid, darker)
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
        ctx.lineWidth = 2;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(10, baseLine); ctx.lineTo(width - 10, baseLine);
        ctx.stroke();

        // Descender line
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(15, descLine); ctx.lineTo(width - 15, descLine);
        ctx.stroke();

        // Label for baseline
        ctx.font = '600 11px "Cairo", sans-serif';
        ctx.fillStyle = 'rgba(250, 204, 21, 0.75)';
        ctx.textAlign = 'right';
        ctx.fillText('سطر الأساس ✏️', width - 16, baseLine - 5);

        // Render stencil letter
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';

        const fontSize = Math.min(width, height) * (isUpper ? 0.62 : 0.52);
        ctx.font = `bold ${fontSize}px "Fredoka", "Quicksand", sans-serif`;

        const yPos = baseLine;

        // Faint stencil fill
        ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.fillText(char, width / 2, yPos);

        // Dotted tracing contour
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 3.5;
        ctx.setLineDash([10, 8]);
        ctx.strokeText(char, width / 2, yPos);

        // Subtitle hint
        ctx.font = '700 12px "Cairo", sans-serif';
        ctx.fillStyle = 'rgba(203, 213, 225, 0.85)';
        ctx.setLineDash([]);
        ctx.textAlign = 'center';
        ctx.fillText(`تتبّعي رسم الحرف ${isUpper ? 'الكبير' : 'الصغير'} (${char}) بإصبعك أو القلم`, width / 2, height - 12);
        ctx.restore();
    }

    function clearLetterCanvas() {
        state.letterCanvasDrawn = false;
        setupLetterTracingCanvas();
    }

    function checkLetterCanvas() {
        const cur = FRENCH_ALPHABET.find(l => l.letterUpper === state.writeLetter) || FRENCH_ALPHABET[0];
        const isUpper = state.writeLetterCase === 'upper';
        const char = isUpper ? cur.letterUpper : cur.letterLower;

        if (!state.letterCanvasDrawn) {
            audio.speak(`Trace la lettre ${char} d'abord, Mirna !`);
            alert(`ارسمي الحرف أولاً يا ميرنا على اللوحة لتفحصه النجوم! 🌟`);
            return;
        }

        audio.playChime([523, 659, 784, 1046]);
        audio.speak(`Bravo Mirna ! Tu as très bien écrit la lettre ${char} !`);
        addStar(1);

        const box = document.getElementById('fc-letter-canvas-box');
        if (box) {
            box.classList.add('celebrate-pulse');
            scheduleTimer(() => box.classList.remove('celebrate-pulse'), 1200);
        }
    }

    function changeLetterBrushColor(c) {
        state.letterBrushColor = c;
        document.querySelectorAll('.fc-color-dot').forEach(d => {
            d.classList.toggle('active', d.getAttribute('style').includes(c));
        });
    }

    function changeLetterBrushSize(s) {
        state.letterBrushSize = s;
        document.querySelectorAll('.fc-size-btn').forEach(b => b.classList.remove('active'));
        renderLettersRoot();
    }

    function answerWriteMatch(isCorrect, btn) {
        const fb = document.getElementById('fc-twin-feedback');
        if (isCorrect) {
            audio.playChime([523, 659, 784]);
            if (btn) btn.classList.add('correct');
            audio.speak('Très bien ! Ce sont des jumeaux !');
            addStar(1);
            if (fb) {
                fb.innerHTML = '<span style="color:#34d399">✅ أحسنتِ يا بطلة! هذا هو الحرف التوأم المطابق تماماً!</span>';
            }
        } else {
            audio.playWrong();
            if (btn) btn.classList.add('wrong');
            if (fb) {
                fb.innerHTML = '<span style="color:#f87171">❌ جرّبي خياراً آخر.. لاحظي شكل الحرف جيداً!</span>';
            }
        }
    }

    // --- Sub-Tab 3: Letters Challenge Games & Quiz ---
    function generateLettersQuiz() {
        const list = [];
        const shuffled = [...FRENCH_ALPHABET].sort(() => 0.5 - Math.random());

        // 1. Big to Small match (Majuscule -> Minuscule) (3 questions)
        for (let i = 0; i < 3; i++) {
            const target = shuffled[i];
            const dist = FRENCH_ALPHABET.filter(l => l.letterUpper !== target.letterUpper).sort(() => 0.5 - Math.random()).slice(0, 3);
            const options = [target, ...dist].sort(() => 0.5 - Math.random());
            list.push({
                type: 'case_match_lower',
                title: `ما هو الحرف الصغير (Minuscule) المناسب للحرف الكبير « ${target.letterUpper} »؟ 🔠`,
                targetChar: target.letterUpper,
                options: options.map(o => ({
                    val: o.letterLower,
                    label: o.letterLower,
                    sub: `حرف صغير`,
                    isCorrect: o.letterUpper === target.letterUpper
                })),
                explanation: `الحرف الكبير ${target.letterUpper} يقابله الحرف الصغير ${target.letterLower}`
            });
        }

        // 2. Small to Big match (Minuscule -> Majuscule) (2 questions)
        for (let i = 3; i < 5; i++) {
            const target = shuffled[i];
            const dist = FRENCH_ALPHABET.filter(l => l.letterUpper !== target.letterUpper).sort(() => 0.5 - Math.random()).slice(0, 3);
            const options = [target, ...dist].sort(() => 0.5 - Math.random());
            list.push({
                type: 'case_match_upper',
                title: `ما هو الحرف الكبير (Majuscule) المناسب للحرف الصغير « ${target.letterLower} »؟ 🔡`,
                targetChar: target.letterLower,
                options: options.map(o => ({
                    val: o.letterUpper,
                    label: o.letterUpper,
                    sub: `حرف كبير`,
                    isCorrect: o.letterUpper === target.letterUpper
                })),
                explanation: `الحرف الصغير ${target.letterLower} يقابله الحرف الكبير ${target.letterUpper}`
            });
        }

        // 3. Listen to letter sound & pick both shapes (2 questions)
        for (let i = 5; i < 7; i++) {
            const target = shuffled[i];
            const dist = FRENCH_ALPHABET.filter(l => l.letterUpper !== target.letterUpper).sort(() => 0.5 - Math.random()).slice(0, 3);
            const options = [target, ...dist].sort(() => 0.5 - Math.random());
            list.push({
                type: 'listen',
                title: `استمعي لنطق الحرف الفرنسي واختاري شكله الصحيح! 🎧`,
                audioText: `${target.soundText}. Comme ${target.wordFr} !`,
                targetChar: target.letterUpper,
                options: options.map(o => ({
                    val: o.letterUpper,
                    label: `${o.letterUpper} ${o.letterLower}`,
                    sub: o.phoneticAr,
                    isCorrect: o.letterUpper === target.letterUpper
                })),
                explanation: `الحرف المسموع هو «${target.letterUpper} ${target.letterLower}» (${target.phoneticAr}) مثل ${target.wordFr}`
            });
        }

        // 4. Voyelle Identification (1 question)
        const voyellesList = FRENCH_ALPHABET.filter(l => l.type === 'voyelle');
        const consonnesList = FRENCH_ALPHABET.filter(l => l.type === 'consonne');
        const targetVoyelle = voyellesList[Math.floor(Math.random() * voyellesList.length)];
        const distConsonnes = consonnesList.sort(() => 0.5 - Math.random()).slice(0, 3);
        const voyelleOpts = [targetVoyelle, ...distConsonnes].sort(() => 0.5 - Math.random());
        list.push({
            type: 'voyelle_test',
            title: `أي من هذه الحروف هو حرف صوتي (Voyelle)؟ 🎵`,
            targetChar: targetVoyelle.letterUpper,
            options: voyelleOpts.map(o => ({
                val: o.letterUpper,
                label: `${o.letterUpper} ${o.letterLower}`,
                sub: o.type === 'voyelle' ? 'صوتي' : 'ساكن',
                isCorrect: o.type === 'voyelle'
            })),
            explanation: `الحروف الصوتية الستة في الفرنسية هي: A, E, I, O, U, Y. وهنا الحرف الصوتي هو «${targetVoyelle.letterUpper}»!`
        });

        // 5. First letter of word (2 questions)
        for (let i = 7; i < 9; i++) {
            const target = shuffled[i];
            const dist = FRENCH_ALPHABET.filter(l => l.letterUpper !== target.letterUpper).sort(() => 0.5 - Math.random()).slice(0, 3);
            const options = [target, ...dist].sort(() => 0.5 - Math.random());
            list.push({
                type: 'first_letter',
                title: `كلمة « ${target.wordFr} ${target.wordIcon} (${target.wordAr}) » تبدأ بأي حرف؟`,
                targetChar: target.letterUpper,
                options: options.map(o => ({
                    val: o.letterUpper,
                    label: `${o.letterUpper} ${o.letterLower}`,
                    sub: o.wordFr,
                    isCorrect: o.letterUpper === target.letterUpper
                })),
                explanation: `كلمة «${target.wordFr}» تبدأ بحرف «${target.letterUpper}»!`
            });
        }

        state.letterQuizList = list.sort(() => 0.5 - Math.random());
        state.letterQuizIndex = 0;
        state.letterQuizScore = 0;
        state.letterQuizSelected = null;
    }

    function renderLettersPlayHTML() {
        return `
            <div class="fc-letters-play-view">
                <div class="fc-quiz-card" id="fc-let-quiz-box">
                    <!-- Populated dynamically by loadLettersQuizQuestion -->
                </div>
            </div>
        `;
    }

    function loadLettersQuizQuestion(idx) {
        state.letterQuizIndex = idx;
        state.letterQuizSelected = null;
        const box = document.getElementById('fc-let-quiz-box');
        if (!box) return;

        if (idx >= state.letterQuizList.length) {
            const total = state.letterQuizList.length;
            const score = state.letterQuizScore;
            const pct = Math.round((score / total) * 100);

            if (pct >= 60 && typeof confetti === 'function') {
                confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
            }

            box.innerHTML = `
                <div class="fc-quiz-done-wrap">
                    <div class="fc-quiz-done-trophy">${pct >= 80 ? '🏆' : (pct >= 60 ? '🌟' : '💪')}</div>
                    <h3 class="fc-quiz-done-title">
                        ${pct >= 80 ? 'ممتازة ورائعة يا ميرنا!' : (pct >= 60 ? 'أحسنتِ عملاً طيباً!' : 'بداية جيدة وستتقنينها أكثر!')}
                    </h3>
                    <p class="fc-quiz-done-sub">أنهيتِ تحدي الحروف الفرنسية بنتيجة <b>${score} من ${total}</b> (${pct}%)</p>
                    <div class="fc-quiz-done-actions">
                        <button class="fc-unit-listen-all-btn" onclick="FrenchClub.restartLettersQuiz()">
                            <span>🔄 العبي مرة أخرى</span>
                        </button>
                        <button class="fc-speed-toggle-btn" onclick="FrenchClub.switchLettersSubTab('explore')">
                            <span>🔤 مراجعة أشكال الحروف</span>
                        </button>
                    </div>
                </div>
            `;
            return;
        }

        const q = state.letterQuizList[idx];
        const total = state.letterQuizList.length;

        box.innerHTML = `
            <div class="fc-quiz-top-info">
                <span class="fc-quiz-step-tag">سؤال ${idx + 1} من ${total}</span>
                <span class="fc-quiz-score-tag">النقاط: ⭐ ${state.letterQuizScore}</span>
            </div>

            <div class="fc-quiz-q-prompt">
                ${q.title}
            </div>

            ${q.type === 'listen' ? `
                <div class="fc-quiz-listen-section">
                    <button class="fc-quiz-listen-big-btn" data-speak="${escAttr(`${q.audioText}`)}" onclick="FrenchClub.speakText(this.dataset.speak)">
                        <span class="fc-big-speaker">🔊</span>
                        <span>اضغطي للاستماع للحرف مرة أخرى</span>
                    </button>
                </div>
            ` : ''}

            <!-- Options Grid -->
            <div class="fc-quiz-options-grid letters" dir="ltr">
                ${q.options.map((opt, i) => `
                    <button class="fc-quiz-opt-btn letter-opt" id="fc-let-opt-${i}" onclick="FrenchClub.answerLettersQuiz(${i})">
                        <span class="fc-opt-main-label">${opt.label}</span>
                        ${opt.sub ? `<span class="fc-opt-sub-label">${opt.sub}</span>` : ''}
                    </button>
                `).join('')}
            </div>

            <div id="fc-let-quiz-feedback" class="fc-quiz-feedback"></div>
        `;

        if (q.type === 'listen') {
            scheduleTimer(() => {
                audio.speak(q.audioText);
            }, 300);
        }
    }

    function answerLettersQuiz(optionIndex) {
        if (state.letterQuizSelected !== null) return;
        state.letterQuizSelected = optionIndex;

        const q = state.letterQuizList[state.letterQuizIndex];
        const selectedOpt = q.options[optionIndex];
        const fb = document.getElementById('fc-let-quiz-feedback');
        const btn = document.getElementById(`fc-let-opt-${optionIndex}`);

        if (selectedOpt.isCorrect) {
            state.letterQuizScore++;
            if (btn) btn.classList.add('correct');
            audio.playChime([523, 659, 784]);
            if (fb) {
                fb.className = 'fc-quiz-feedback correct';
                fb.innerHTML = `<span>🎉 رائع وممتاز يا ميرنا! ${q.explanation}</span>`;
            }
        } else {
            if (btn) btn.classList.add('wrong');
            q.options.forEach((opt, idx) => {
                if (opt.isCorrect) {
                    const cBtn = document.getElementById(`fc-let-opt-${idx}`);
                    if (cBtn) cBtn.classList.add('correct');
                }
            });
            audio.playWrong();
            if (fb) {
                fb.className = 'fc-quiz-feedback wrong';
                fb.innerHTML = `<span>💡 إجابة قريبة يا ميرنا! الصحيح هو: ${q.explanation}</span>`;
            }
        }

        scheduleTimer(() => {
            loadLettersQuizQuestion(state.letterQuizIndex + 1);
        }, 1600);
    }

    function restartLettersQuiz() {
        generateLettersQuiz();
        loadLettersQuizQuestion(0);
    }

    // --- TAB 1 HTML (Unité 1 : Dans ma classe) ---
    function renderUnit1HTML() {
        return `
            <div class="fc-unit-hero">
                <div class="fc-unit-hero-info">
                    <span class="fc-unit-tag">Unité 1 • صفحة 8 و 9</span>
                    <h3 class="fc-unit-hero-title">Dans ma classe et mon école 🎒</h3>
                    <p class="fc-unit-hero-desc">تعرفي على أدوات الفصل، سؤال « Qu'est-ce que c'est ? »، وتعبير « Tu aimes l'école ? »</p>
                </div>
                <button class="fc-unit-listen-all-btn" onclick="FrenchClub.speakText('Dans ma classe et mon école. Qu\\'est-ce que c\\'est ? C\\'est un tableau, un banc, une table.')">
                    <span>🔊 استمعي للدرس</span>
                </button>
            </div>

            <!-- Section 1: Qu'est-ce que c'est ? -->
            <div class="fc-section-card">
                <div class="fc-section-header">
                    <div class="fc-section-title-wrap">
                        <span class="fc-section-icon">❓</span>
                        <div>
                            <h4 class="fc-section-title">السؤال الذهبي: « Qu'est-ce que c'est ? »</h4>
                            <p class="fc-section-note">اضغطي على أي بطاقة لسماع النطق الفرنسي الفصيح وتكراره:</p>
                        </div>
                    </div>
                </div>

                <div class="fc-vocab-grid">
                    ${UNIT1_ITEMS.slice(0, 3).map(item => `
                        <div class="fc-vocab-card ${item.gender === 'm' ? 'masculine' : 'feminine'}" 
                             id="card-${item.id}"
                             data-speak-id="${escAttr(`${item.id}`)}" data-speak="${escAttr(`${item.fullFr}`)}" onclick="FrenchClub.speakItem(this.dataset.speakId, this.dataset.speak)">
                            <span class="fc-card-emoji">${item.icon}</span>
                            <span class="fc-card-fr">${item.fullFr}</span>
                            <span class="fc-card-ar">${item.ar}</span>
                            <button class="fc-card-speak-btn">🔊 استمعي</button>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- Section 2: Les 8 objets de classe -->
            <div class="fc-section-card">
                <div class="fc-section-header">
                    <div class="fc-section-title-wrap">
                        <span class="fc-section-icon">✏️</span>
                        <div>
                            <h4 class="fc-section-title">أدوات الفصل المدرسية (Les objets de classe)</h4>
                            <p class="fc-section-note">الأدوات الـ 8 من صفحة 9 في كتاب المدرسة (الأزرق للمذكر Un، والوردي للمؤنث Une):</p>
                        </div>
                    </div>
                </div>

                <div class="fc-vocab-grid">
                    ${UNIT1_ITEMS.slice(3).map(item => `
                        <div class="fc-vocab-card ${item.gender === 'm' ? 'masculine' : 'feminine'}" 
                             id="card-${item.id}"
                             data-speak-id="${escAttr(`${item.id}`)}" data-speak="${escAttr(`${item.fr}`)}" onclick="FrenchClub.speakItem(this.dataset.speakId, this.dataset.speak)">
                            <span class="fc-card-emoji">${item.icon}</span>
                            <span class="fc-card-fr">${item.fr}</span>
                            <span class="fc-card-ar">${item.ar}</span>
                            <button class="fc-card-speak-btn">🔊 استمعي</button>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- Minigame: Remplis le Cartable -->
            <div class="fc-game-box">
                <h4 class="fc-game-title">🎒 لعبة: جهزي حقيبة المدرسة يا ميرنا!</h4>
                <p class="fc-game-prompt" id="fc-bag-instruction">اضغطي لبدء التحدي...</p>
                <div style="font-size: 4.5rem; margin: 6px 0; filter: drop-shadow(0 6px 12px rgba(0,0,0,0.4));">🎒</div>
                <div style="font-size: 0.95rem; color: #38bdf8; font-weight: 800;" id="fc-bag-placed-list">الأدوات في الحقيبة: ٠ / ٥</div>
                <div class="fc-vocab-grid" style="width: 100%; max-width: 720px;" id="fc-bag-shelf">
                    <!-- Loaded dynamically -->
                </div>
            </div>

            <!-- Section 3: Tu aimes l'école ? -->
            <div class="fc-section-card">
                <div class="fc-section-header">
                    <div class="fc-section-title-wrap">
                        <span class="fc-section-icon">🏫</span>
                        <div>
                            <h4 class="fc-section-title">التعبير الشفهي: « Tu aimes l'école ? »</h4>
                            <p class="fc-section-note">لماذا تحبين المدرسة؟ استمعي للجملتين من صفحة 9 ورددي مع الصوت:</p>
                        </div>
                    </div>
                </div>

                <div class="fc-dialogue-list">
                    <div class="fc-dialogue-item" onclick="FrenchClub.speakText('J\\'aime l\\'école pour devenir professeur.')">
                        <span class="fc-speaker-avatar">👩‍🏫</span>
                        <div class="fc-dialogue-text">
                            <span class="fc-dialogue-speaker-name">السبب الأول:</span>
                            <span class="fc-dialogue-fr">« J'aime l'école pour devenir professeur. »</span>
                            <span class="fc-dialogue-ar">أحب المدرسة لأصبح معلمة.</span>
                        </div>
                        <button class="fc-card-speak-btn">🔊 استمعي</button>
                    </div>

                    <div class="fc-dialogue-item" onclick="FrenchClub.speakText('J\\'aime l\\'école parce que j\\'aime jouer avec mes amies et voir mes professeurs.')">
                        <span class="fc-speaker-avatar">👭🎒</span>
                        <div class="fc-dialogue-text">
                            <span class="fc-dialogue-speaker-name">السبب الثاني:</span>
                            <span class="fc-dialogue-fr">« J'aime l'école parce que j'aime jouer avec mes amies et voir mes professeurs. »</span>
                            <span class="fc-dialogue-ar">أحب المدرسة لأنني أحب اللعب مع صديقاتي ورؤية معلماتي.</span>
                        </div>
                        <button class="fc-card-speak-btn">🔊 استمعي</button>
                    </div>
                </div>
            </div>
        `;
    }

    // --- TAB 2 HTML (Unité 2 : Présentez-vous & Grammaire) ---
    function renderUnit2HTML() {
        return `
            <div class="fc-unit-hero">
                <div class="fc-unit-hero-info">
                    <span class="fc-unit-tag">Unité 2 • صفحة 10 إلى 14</span>
                    <h3 class="fc-unit-hero-title">Présentez-vous & Grammaire 👋</h3>
                    <p class="fc-unit-hero-desc">تعلمي كيف تقدمين نفسك، قواعد أدوات التعريف والتنكير (Le, La, L', Les)، وأنشودة الأسماء والوجه!</p>
                </div>
                <button class="fc-unit-listen-all-btn" onclick="FrenchClub.speakText('Bonjour ! Je me présente : Je m\\'appelle Mirna. J\\'ai huit ans. J\\'habite en Égypte.')">
                    <span>🔊 قدّمي نفسك</span>
                </button>
            </div>

            <!-- Characters from Book (Page 10) -->
            <div class="fc-section-card">
                <div class="fc-section-header">
                    <div class="fc-section-title-wrap">
                        <span class="fc-section-icon">🌟</span>
                        <div>
                            <h4 class="fc-section-title">أصدقاء الكتاب يقدمون أنفسهم (صفحة 10)</h4>
                            <p class="fc-section-note">اضغطي على أي شخصية لتستمعي إلى تقديمها بالفرنسية:</p>
                        </div>
                    </div>
                </div>

                <div class="fc-dialogue-list">
                    ${UNIT2_CHARACTERS.map(char => `
                        <div class="fc-dialogue-item" data-speak="${escAttr(`${char.fr}`)}" onclick="FrenchClub.speakText(this.dataset.speak)">
                            <span class="fc-speaker-avatar">${char.avatar}</span>
                            <div class="fc-dialogue-text">
                                <span class="fc-dialogue-speaker-name">${char.name}</span>
                                <span class="fc-dialogue-fr">« ${char.fr} »</span>
                                <span class="fc-dialogue-ar">${char.ar}</span>
                            </div>
                            <button class="fc-card-speak-btn">🔊 استمعي</button>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- Dialogue Fadi & Sophie (Page 11) -->
            <div class="fc-section-card">
                <div class="fc-section-header">
                    <div class="fc-section-title-wrap">
                        <span class="fc-section-icon">💬</span>
                        <div>
                            <h4 class="fc-section-title">حوار التعارف: Fadi & Sophie (صفحة 11)</h4>
                            <p class="fc-section-note">كيف تسألين وتجيبين عند التعارف:</p>
                        </div>
                    </div>
                </div>

                <div class="fc-dialogue-list">
                    ${UNIT2_DIALOGUE.map(dlg => `
                        <div class="fc-dialogue-item" data-speak="${escAttr(`${dlg.fr}`)}" onclick="FrenchClub.speakText(this.dataset.speak)">
                            <span class="fc-speaker-avatar">${dlg.avatar}</span>
                            <div class="fc-dialogue-text">
                                <span class="fc-dialogue-speaker-name">${dlg.speaker}</span>
                                <span class="fc-dialogue-fr">« ${dlg.fr} »</span>
                                <span class="fc-dialogue-ar">${dlg.ar}</span>
                            </div>
                            <button class="fc-card-speak-btn">🔊 استمعي</button>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- Mirna's Interactive French ID Card -->
            <div class="fc-game-box" style="text-align: right; align-items: stretch; max-width: 680px; margin: 0 auto;">
                <h4 class="fc-game-title" style="text-align: center;">👑 بطاقة تعارف ميرنا (Ma Carte d'Identité)</h4>
                <p class="fc-game-prompt" style="text-align: center;">اضغطي لسماع تقديم ميرنا لنفسها باللغة الفرنسية الفصيحة:</p>
                <div style="background: rgba(15,23,42,0.85); border: 2px solid #38bdf8; border-radius: 20px; padding: 20px; display: flex; align-items: center; gap: 18px;">
                    <div style="font-size: 3.5rem;">👧🏽🇫🇷</div>
                    <div style="display: flex; flex-direction: column; gap: 6px; direction: ltr; text-align: left; flex: 1;">
                        <div style="font-size: 1.3rem; font-weight: 900; color: #facc15;">Bonjour ! Je m'appelle Mirna.</div>
                        <div style="font-size: 1.05rem; font-weight: 700; color: #ffffff;">J'ai 8 ans.</div>
                        <div style="font-size: 1.05rem; font-weight: 700; color: #ffffff;">J'habite en Égypte. 🇪🇬</div>
                        <div style="font-size: 1.05rem; font-weight: 800; color: #38bdf8;">Enchantée ! ✨</div>
                    </div>
                </div>
                <button class="fc-unit-listen-all-btn" style="align-self: center; margin-top: 10px;" onclick="FrenchClub.speakText('Bonjour ! Je m\\'appelle Mirna. J\\'ai huit ans. J\\'habite en Égypte. Enchantée !')">
                    <span>🔊 اسمعي بطاقتك بالفرنسية يا ميرنا</span>
                </button>
            </div>

            <!-- Grammar Lab (Page 13) -->
            <div class="fc-section-card">
                <div class="fc-section-header">
                    <div class="fc-section-title-wrap">
                        <span class="fc-section-icon">📖</span>
                        <div>
                            <h4 class="fc-section-title">مختبر القواعد: أدوات التعريف والتنكير (Grammaire - صفحة 13)</h4>
                            <p class="fc-section-note">Les articles définis & indéfinis بالتفصيل والأمثلة:</p>
                        </div>
                    </div>
                </div>

                <div class="fc-grammar-table">
                    <div class="fc-grammar-box le">
                        <div class="fc-grammar-box-head">
                            <span class="fc-grammar-token">Le</span>
                            <span class="fc-grammar-role">مفرد مذكر (MS)</span>
                        </div>
                        <div class="fc-grammar-examples">
                            <div class="fc-grammar-ex-pill" onclick="FrenchClub.speakText('Le cahier')">
                                <span>Le cahier</span> <span>📘</span>
                            </div>
                            <div class="fc-grammar-ex-pill" onclick="FrenchClub.speakText('Le banc')">
                                <span>Le banc</span> <span>🪑</span>
                            </div>
                        </div>
                    </div>

                    <div class="fc-grammar-box la">
                        <div class="fc-grammar-box-head">
                            <span class="fc-grammar-token">La</span>
                            <span class="fc-grammar-role">مفرد مؤنث (FS)</span>
                        </div>
                        <div class="fc-grammar-examples">
                            <div class="fc-grammar-ex-pill" onclick="FrenchClub.speakText('La trousse')">
                                <span>La trousse</span> <span>👝</span>
                            </div>
                            <div class="fc-grammar-ex-pill" onclick="FrenchClub.speakText('La table')">
                                <span>La table</span> <span>🪵</span>
                            </div>
                        </div>
                    </div>

                    <div class="fc-grammar-box l_">
                        <div class="fc-grammar-box-head">
                            <span class="fc-grammar-token">L'</span>
                            <span class="fc-grammar-role">أمام متحرك / h</span>
                        </div>
                        <div class="fc-grammar-examples">
                            <div class="fc-grammar-ex-pill" onclick="FrenchClub.speakText('L\\'agenda')">
                                <span>L'agenda</span> <span>🗓️</span>
                            </div>
                            <div class="fc-grammar-ex-pill" onclick="FrenchClub.speakText('L\\'homme')">
                                <span>L'homme</span> <span>👨</span>
                            </div>
                        </div>
                    </div>

                    <div class="fc-grammar-box les">
                        <div class="fc-grammar-box-head">
                            <span class="fc-grammar-token">Les</span>
                            <span class="fc-grammar-role">جمع مذكر ومؤنث (Pluriel)</span>
                        </div>
                        <div class="fc-grammar-examples">
                            <div class="fc-grammar-ex-pill" onclick="FrenchClub.speakText('Les cahiers')">
                                <span>Les cahiers</span> <span>📚</span>
                            </div>
                            <div class="fc-grammar-ex-pill" onclick="FrenchClub.speakText('Les trousses')">
                                <span>Les trousses</span> <span>👝👝</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Articles Practice Game -->
                <div class="fc-game-box" style="margin-top: 14px; width: 100%;">
                    <h4 class="fc-game-title">🎯 لعبة فرز أدوات التعريف (Le, La, L', Les)</h4>
                    <p class="fc-game-prompt" id="fc-article-q-text">اختاري الأداة الصحيحة للكلمة:</p>
                    <div style="font-size: 2.2rem; font-weight: 900; color: #facc15; font-family: 'Fredoka', sans-serif;" id="fc-article-target-word">cahier</div>
                    <div style="display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; margin-top: 8px;">
                        <button class="fc-quiz-opt-btn" style="min-width: 90px;" onclick="FrenchClub.checkArticleChoice('le')">Le</button>
                        <button class="fc-quiz-opt-btn" style="min-width: 90px;" onclick="FrenchClub.checkArticleChoice('la')">La</button>
                        <button class="fc-quiz-opt-btn" style="min-width: 90px;" onclick="FrenchClub.checkArticleChoice('l\'')">L'</button>
                        <button class="fc-quiz-opt-btn" style="min-width: 90px;" onclick="FrenchClub.checkArticleChoice('les')">Les</button>
                    </div>
                    <div id="fc-article-feedback" style="font-weight: 800; font-size: 1rem; color: #38bdf8;"></div>
                </div>
            </div>

            <!-- Chanson: Les Noms et le Visage (Page 14) -->
            <div class="fc-section-card">
                <div class="fc-section-header">
                    <div class="fc-section-title-wrap">
                        <span class="fc-section-icon">🎶</span>
                        <div>
                            <h4 class="fc-section-title">أنشودة الأسماء والوجه (Chanson - صفحة 14)</h4>
                            <p class="fc-section-note">أنشودة الكتاب الممتعة مع أجزاء الوجه (العيون، الأنف، والذقن):</p>
                        </div>
                    </div>
                </div>

                <div style="background: rgba(15,23,42,0.8); border: 2px solid #a855f7; border-radius: 20px; padding: 22px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 12px;">
                    <div style="font-size: 3.2rem;">👀 👃 🧔</div>
                    <div style="font-size: 1.15rem; font-weight: 800; color: #facc15; direction: ltr; font-family: 'Fredoka', sans-serif; line-height: 1.6;">
                        « Nous avons tous un nom,<br>
                        Deux yeux, un nez, un menton,<br>
                        Dites-moi votre prénom<br>
                        Pour continuer la chanson...<br>
                        Je m'appelle Arlequin !<br>
                        Je m'appelle Stéphanie !<br>
                        Je m'appelle Maritta !<br>
                        Je m'appelle Kalidou !<br>
                        Notre chanson est finie ! »
                    </div>
                    <button class="fc-unit-listen-all-btn" onclick="FrenchClub.singSong()">
                        <span>🎵 استمعي للأنشودة كاملة</span>
                    </button>
                </div>
            </div>
        `;
    }

    // --- TAB 3 HTML (Unité 3 : L'anniversaire & Les Mois) ---
    function renderUnit3HTML() {
        return `
            <div class="fc-unit-hero">
                <div class="fc-unit-hero-info">
                    <span class="fc-unit-tag">Unité 3 • صفحة 15 إلى 19</span>
                    <h3 class="fc-unit-hero-title">L'anniversaire, Les Mois & Nombres 🎂</h3>
                    <p class="fc-unit-hero-desc">حفلة عيد الميلاد، حوار الدعوة، نفخ الشموع، شهور السنة الـ 12، والأرقام من 16 إلى 20!</p>
                </div>
                <button class="fc-unit-listen-all-btn" onclick="FrenchClub.speakText('Joyeux anniversaire ! Mardi, c\\'est mon anniversaire.')">
                    <span>🔊 استمعي للدرس</span>
                </button>
            </div>

            <!-- Invitation Dialogue (Page 15) -->
            <div class="fc-section-card">
                <div class="fc-section-header">
                    <div class="fc-section-title-wrap">
                        <span class="fc-section-icon">💌</span>
                        <div>
                            <h4 class="fc-section-title">حوار الدعوة: Sophie & Marie (صفحة 15)</h4>
                            <p class="fc-section-note">حوار عيد الميلاد وتحديد الموعد بالساعة:</p>
                        </div>
                    </div>
                </div>

                <div class="fc-dialogue-list">
                    ${UNIT3_INVITATION.map(dlg => `
                        <div class="fc-dialogue-item" data-speak="${escAttr(`${dlg.fr}`)}" onclick="FrenchClub.speakText(this.dataset.speak)">
                            <span class="fc-speaker-avatar">${dlg.avatar}</span>
                            <div class="fc-dialogue-text">
                                <span class="fc-dialogue-speaker-name">${dlg.speaker}</span>
                                <span class="fc-dialogue-fr">« ${dlg.fr} »</span>
                                <span class="fc-dialogue-ar">${dlg.ar}</span>
                            </div>
                            <button class="fc-card-speak-btn">🔊 استمعي</button>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- Aline's Party & 10 Candles Blowing Game (Page 16) -->
            <div class="fc-game-box">
                <h4 class="fc-game-title">🎂 حفلة ألين: انفخي الـ 10 شمعات يا ميرنا! (صفحة 16)</h4>
                <p class="fc-game-prompt">« J'ai dix ans... Puis on va souffler les 10 bougies. » اضغطي على الشمعات لتطفئيها وعدّي بالفرنسية:</p>

                <div class="fc-cake-scene">
                    <div class="fc-candles-row" id="fc-candles-container">
                        ${Array.from({ length: 10 }).map((_, idx) => `
                            <div class="fc-candle" id="candle-${idx}" onclick="FrenchClub.blowCandle(${idx})" title="انفخي الشمعة ${idx + 1}">
                                <div class="fc-candle-flame"></div>
                            </div>
                        `).join('')}
                    </div>
                    <div class="fc-cake-base">
                        <div class="fc-cake-frosting"></div>
                        <span style="font-size: 2.2rem; z-index: 2;">🍓 🍰 🍓</span>
                    </div>
                    <div class="fc-cake-plate"></div>
                </div>

                <div style="font-size: 1.15rem; font-weight: 800; color: #facc15;" id="fc-candles-counter">
                    الشموع المتبقية: ١٠ شمعات
                </div>
                <button class="fc-speed-toggle-btn" onclick="FrenchClub.resetCandles()">🔄 إشعال الشموع من جديد</button>
            </div>

            <!-- Party Buffet: Vrai ou Faux (Page 17) -->
            <div class="fc-section-card">
                <div class="fc-section-header">
                    <div class="fc-section-title-wrap">
                        <span class="fc-section-icon">🍰</span>
                        <div>
                            <h4 class="fc-section-title">أطعمة حفلة عيد الميلاد (Vrai ou Faux - صفحة 17)</h4>
                            <p class="fc-section-note">اضغطي على أي طعام لسماع اسمه بالفرنسية ومعرفة هل يقدم في الحفلة:</p>
                        </div>
                    </div>
                </div>

                <div class="fc-vocab-grid">
                    ${UNIT3_FOODS.map(food => `
                        <div class="fc-vocab-card" data-speak="${escAttr(`${food.fr}`)}" onclick="FrenchClub.speakText(this.dataset.speak)">
                            <span class="fc-card-emoji">${food.icon}</span>
                            <span class="fc-card-fr">${food.fr}</span>
                            <span class="fc-card-ar">${food.ar}</span>
                            <span style="color: #34d399; font-weight: 800; font-size: 0.85rem;">✅ يقدم بالحفلة</span>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- Numbers 16 to 20 (Page 19) -->
            <div class="fc-section-card">
                <div class="fc-section-header">
                    <div class="fc-section-title-wrap">
                        <span class="fc-section-icon">🔢</span>
                        <div>
                            <h4 class="fc-section-title">الأرقام الفرنسية من 16 إلى 20 (Les Nombres 16 - 20 - صفحة 19)</h4>
                            <p class="fc-section-note">الأرقام المقررة في الكتاب المدرسي، اضغطي على كل رقم لتسمعيه بوضوح:</p>
                        </div>
                    </div>
                </div>

                <div class="fc-numbers-grid">
                    ${UNIT3_NUMBERS.map(item => `
                        <div class="fc-number-card" data-speak="${escAttr(`${item.fr}`)}" onclick="FrenchClub.speakText(this.dataset.speak)">
                            <span class="fc-number-digit">${item.num}</span>
                            <span class="fc-number-fr">${item.fr}</span>
                            <span style="font-size: 0.95rem; color: #94a3b8; font-weight: 700;">${item.ar}</span>
                            <button class="fc-card-speak-btn">🔊 استمعي</button>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- 12 Months of the Year (Page 19) -->
            <div class="fc-section-card">
                <div class="fc-section-header">
                    <div class="fc-section-title-wrap">
                        <span class="fc-section-icon">📅</span>
                        <div>
                            <h4 class="fc-section-title">شهور السنة الميلادية الـ 12 (Les 12 mois de l'année - صفحة 19)</h4>
                            <p class="fc-section-note">استمعي لترتيب ونطق جميع شهور السنة وفصولها:</p>
                        </div>
                    </div>
                </div>

                <div class="fc-months-grid">
                    ${UNIT3_MONTHS.map(m => `
                        <div class="fc-month-card" data-speak="${escAttr(`${m.fr}`)}" onclick="FrenchClub.speakText(this.dataset.speak)">
                            <span class="fc-month-num">${m.id}</span>
                            <span class="fc-month-icon">${m.icon}</span>
                            <span class="fc-month-fr">${m.fr}</span>
                            <span class="fc-month-ar">${m.ar}</span>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- Mirna's Birthday Date Picker (Page 18) -->
            <div class="fc-game-box" style="max-width: 680px; margin: 0 auto; width: 100%;">
                <h4 class="fc-game-title">🎈 ما هو تاريخ ميلادكِ يا ميرنا؟ (C'est quand votre anniversaire ?)</h4>
                <p class="fc-game-prompt">اختاري يوم وشهر ميلادكِ ليحتفل التطبيق بكِ باللغة الفرنسية:</p>
                <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
                    <select id="fc-birth-day" style="background: #1e293b; color: white; border: 1.5px solid #38bdf8; padding: 10px 16px; border-radius: 12px; font-size: 1rem; font-weight: 800;">
                        ${Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('')}
                    </select>
                    <select id="fc-birth-month" style="background: #1e293b; color: white; border: 1.5px solid #38bdf8; padding: 10px 16px; border-radius: 12px; font-size: 1rem; font-weight: 800;">
                        ${UNIT3_MONTHS.map(m => `<option value="${m.fr}">${m.fr} (${m.ar})</option>`).join('')}
                    </select>
                    <button class="fc-unit-listen-all-btn" onclick="FrenchClub.celebrateMirnaBirthday()">
                        <span>🎉 أعلني تاريخ ميلادي</span>
                    </button>
                </div>
                <div id="fc-birth-result" style="font-size: 1.25rem; font-weight: 800; color: #facc15; margin-top: 6px;"></div>
            </div>
        `;
    }

    // --- TAB 4 HTML (Le Grand Quiz) ---
    function renderQuizHTML() {
        return `
            <div class="fc-unit-hero">
                <div class="fc-unit-hero-info">
                    <span class="fc-unit-tag">تحدي التفوق الذهبي 🏆</span>
                    <h3 class="fc-unit-hero-title">Le Grand Quiz Français ✨</h3>
                    <p class="fc-unit-hero-desc">اختبار ممتع في جميع موضوعات الكتاب: الأدوات، القواعد، التعارف، والشهور والأرقام!</p>
                </div>
            </div>

            <div class="fc-quiz-card" id="fc-quiz-box">
                <!-- Dynamically populated -->
            </div>
        `;
    }

    // --- Tab Switcher ---
    function switchTab(tabId) {
        state.activeTab = tabId;
        audio.stop();

        document.querySelectorAll('.fc-tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.fc-tab-content').forEach(c => c.classList.remove('active'));

        const btn = document.getElementById(`fc-tab-btn-${tabId}`);
        if (btn) btn.classList.add('active');

        const content = document.getElementById(`fc-content-${tabId}`);
        if (content) content.classList.add('active');

        if (tabId === 'basics') {
            renderBasicsMenu();
        } else if (tabId === 'letters') {
            initLettersTab();
        } else if (tabId === 'numbers') {
            initNumbersTab();
        } else if (tabId === 'unit1') {
            startBagMinigame();
            addTransliterations(container);
        } else if (tabId === 'unit2') {
            loadArticleQuestion();
        } else if (tabId === 'unit3') {
            resetCandles();
        } else if (tabId === 'quiz') {
            loadQuizQuestion(0);
        }
    }

    // --- Audio Helpers ---
    function speakText(text) {
        audio.speak(text);
    }

    function speakItem(id, text) {
        const card = document.getElementById(`card-${id}`);
        if (card) card.classList.add('speaking');
        audio.speak(text, null, () => {
            if (card) card.classList.remove('speaking');
        });
    }

    function toggleSpeed() {
        if (state.speedMode === 'normal') {
            state.speedMode = 'slow';
            audio.setSpeed(0.70);
        } else {
            state.speedMode = 'normal';
            audio.setSpeed(0.90);
        }
        const btn = document.getElementById('fc-speed-btn');
        if (btn) {
            btn.innerHTML = `<span>${state.speedMode === 'normal' ? '⚡ عادي' : '🐢 بطيء للأطفال'}</span>`;
        }
    }

    function addStar(count = 1) {
        state.stars += count;
        try {
            localStorage.setItem('mirna_french_stars', state.stars);
        } catch (e) {}
        const el = document.getElementById('fc-stars-count');
        if (el) el.textContent = state.stars;
    }

    // --- Minigame 1: Remplis le Cartable (Bag Packing) ---
    function startBagMinigame() {
        state.bagItemsPlaced = [];
        const bagShelf = document.getElementById('fc-bag-shelf');
        if (!bagShelf) return;

        const candidateItems = UNIT1_ITEMS.slice(3, 8); // stylo, crayon, gomme, trousse, regle
        bagShelf.innerHTML = candidateItems.map(item => `
            <div class="fc-vocab-card ${item.gender === 'm' ? 'masculine' : 'feminine'}"
                 id="bag-cand-${item.id}"
                 onclick="FrenchClub.pickBagItem('${item.id}', '${item.fr}')">
                <span class="fc-card-emoji">${item.icon}</span>
                <span class="fc-card-fr">${item.fr}</span>
                <span class="fc-card-ar">${item.ar}</span>
            </div>
        `).join('');

        nextBagTarget();
    }

    function nextBagTarget() {
        const candidates = UNIT1_ITEMS.slice(3, 8).filter(i => !state.bagItemsPlaced.includes(i.id));
        if (candidates.length === 0) {
            const instr = document.getElementById('fc-bag-instruction');
            if (instr) instr.innerHTML = `🎉 أحسنتِ يا ميرنا! حقيبتكِ المدرسية جاهزة بالكامل!`;
            audio.playChime([523, 659, 784, 1046]);
            if (typeof confetti === 'function') confetti({ particleCount: 60, spread: 80 });
            addStar(3);
            return;
        }

        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        state.bagTarget = pick;

        const instr = document.getElementById('fc-bag-instruction');
        if (instr) {
            instr.innerHTML = `ضعي في الحقيبة: <b style="color: #facc15; font-size: 1.25rem; font-family: 'Fredoka', sans-serif;">« Mets ${pick.fr} dans le cartable ! »</b> 🔊`;
        }
        audio.speak(`Mets ${pick.fr} dans le cartable !`);
    }

    function pickBagItem(itemId, itemFr) {
        if (!state.bagTarget) return;
        if (itemId === state.bagTarget.id) {
            audio.playChime();
            state.bagItemsPlaced.push(itemId);
            const candEl = document.getElementById(`bag-cand-${itemId}`);
            if (candEl) candEl.style.display = 'none';

            const placedEl = document.getElementById('fc-bag-placed-list');
            if (placedEl) placedEl.textContent = `الأدوات في الحقيبة: ${state.bagItemsPlaced.length} / ٥`;

            audio.speak(`Bravo ! C'est ${itemFr} !`, null, () => {
                scheduleTimer(nextBagTarget, 500);
            });
        } else {
            audio.playWrong();
            audio.speak(`Non, ce n'est pas ça. Cherche : ${state.bagTarget.fr}`);
        }
    }

    // --- Minigame 2: Articles Practice ---
    function loadArticleQuestion() {
        const q = UNIT2_GRAMMAR_PRACTICE[state.articlesQuestionIndex % UNIT2_GRAMMAR_PRACTICE.length];
        const targetWordEl = document.getElementById('fc-article-target-word');
        if (targetWordEl) targetWordEl.textContent = `... ${q.label}`;
        const feedbackEl = document.getElementById('fc-article-feedback');
        if (feedbackEl) feedbackEl.textContent = '';
    }

    function checkArticleChoice(choice) {
        const q = UNIT2_GRAMMAR_PRACTICE[state.articlesQuestionIndex % UNIT2_GRAMMAR_PRACTICE.length];
        const feedbackEl = document.getElementById('fc-article-feedback');
        if (choice === q.article) {
            audio.playChime();
            addStar(1);
            if (feedbackEl) feedbackEl.innerHTML = `<span style="color: #34d399;">✅ ممتازة يا ميرنا! (${q.article} ${q.word}) - ${q.explanation}</span>`;
            audio.speak(`Très bien ! ${q.article} ${q.word}`);
            scheduleTimer(() => {
                state.articlesQuestionIndex++;
                loadArticleQuestion();
            }, 1800);
        } else {
            audio.playWrong();
            if (feedbackEl) feedbackEl.innerHTML = `<span style="color: #f87171;">❌ حاولي مرة أخرى يا ميرنا: ${q.explanation}</span>`;
            audio.speak(`Ce n'est pas ${choice}.`);
        }
    }

    // --- Song Sing ---
    function singSong() {
        audio.speak("Nous avons tous un nom, deux yeux, un nez, un menton, dites-moi votre prénom pour continuer la chanson. Je m'appelle Arlequin ! Je m'appelle Stéphanie ! Je m'appelle Maritta ! Je m'appelle Kalidou ! Notre chanson est finie.");
    }

    // --- Minigame 3: Birthday Cake Candles Blowing ---
    function blowCandle(idx) {
        const candleEl = document.getElementById(`candle-${idx}`);
        if (!candleEl || candleEl.classList.contains('blown')) return;

        candleEl.classList.add('blown');
        audio.playBlow();
        state.candlesRemaining--;

        const countBlown = 10 - state.candlesRemaining;
        const numberWords = ['Un', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix'];
        audio.speak(numberWords[countBlown - 1] || `${countBlown}`);

        const counterEl = document.getElementById('fc-candles-counter');
        if (counterEl) {
            counterEl.textContent = `الشموع المتبقية: ${state.candlesRemaining} شمعة`;
        }

        if (state.candlesRemaining <= 0) {
            scheduleTimer(() => {
                audio.playChime([523, 659, 784, 1046, 1318]);
                if (typeof confetti === 'function') {
                    confetti({ particleCount: 90, spread: 100, origin: { y: 0.6 } });
                }
                if (counterEl) {
                    counterEl.innerHTML = `🎉 مبروووك يا ميرنا! أطفأتِ جميع الشموع! Joyeux anniversaire Aline et Mirna !`;
                }
                audio.speak("Joyeux anniversaire ! Bravo Mirna ! Tu as soufflé toutes les dix bougies !");
                addStar(5);
            }, 400);
        }
    }

    function resetCandles() {
        state.candlesRemaining = 10;
        document.querySelectorAll('.fc-candle').forEach(c => c.classList.remove('blown'));
        const counterEl = document.getElementById('fc-candles-counter');
        if (counterEl) counterEl.textContent = 'الشموع المتبقية: ١٠ شمعات';
    }

    function celebrateMirnaBirthday() {
        const day = document.getElementById('fc-birth-day').value;
        const month = document.getElementById('fc-birth-month').value;
        const resEl = document.getElementById('fc-birth-result');
        if (resEl) {
            resEl.innerHTML = `🎂 « Mon anniversaire est le ${day} ${month} ! » 🎉`;
        }
        audio.playChime();
        if (typeof confetti === 'function') confetti({ particleCount: 50, spread: 70 });
        audio.speak(`Joyeux anniversaire Mirna ! Ton anniversaire est le ${day} ${month} !`);
    }

    // --- Quiz Engine ---
    function loadQuizQuestion(idx) {
        state.quizIndex = idx;
        const quizBox = document.getElementById('fc-quiz-box');
        if (!quizBox) return;

        if (idx >= GRAND_QUIZ.length) {
            // Victory / completion screen
            quizBox.innerHTML = `
                <div style="font-size: 4.5rem;">🏆👑🇫🇷</div>
                <h3 style="font-size: 1.8rem; font-weight: 900; color: #facc15; margin: 0;">أنتِ بطلة اللغة الفرنسية يا ميرنا!</h3>
                <p style="font-size: 1.15rem; color: #ffffff; text-align: center; margin: 0;">
                    أنجزتِ اختبار كتاب المدرسة بتفوق وحصلتِ على <b>${state.quizScore} من ${GRAND_QUIZ.length}</b> نجمة!
                </p>
                <div style="display: flex; gap: 10px; margin-top: 10px;">
                    <button class="fc-unit-listen-all-btn" onclick="FrenchClub.restartQuiz()">🔄 إعادة الاختبار</button>
                    <button class="fc-speed-toggle-btn" onclick="FrenchClub.switchTab('unit1')">🎒 العودة للدروس</button>
                </div>
            `;
            audio.playChime([523, 659, 784, 1046, 1318]);
            if (typeof confetti === 'function') {
                confetti({ particleCount: 100, spread: 90 });
            }
            addStar(10);
            return;
        }

        const q = GRAND_QUIZ[idx];
        quizBox.innerHTML = `
            <div class="fc-quiz-progress">
                <span>السؤال ${idx + 1} من ${GRAND_QUIZ.length}</span>
                <span>⭐ النتيجة: ${state.quizScore}</span>
            </div>

            <div style="font-size: 3.5rem;">${q.promptIcon}</div>

            <div class="fc-quiz-q-box">${q.q}</div>

            <div class="fc-quiz-options-grid">
                ${q.options.map((opt, optIdx) => `
                    <button class="fc-quiz-opt-btn" id="opt-btn-${optIdx}" onclick="FrenchClub.answerQuiz(${optIdx})">
                        <span>${opt}</span>
                    </button>
                `).join('')}
            </div>

            <div id="fc-quiz-feedback" style="min-height: 24px; font-weight: 800; font-size: 1.05rem;"></div>
        `;

        if (q.frSpeak) {
            audio.speak(q.frSpeak);
        }
    }

    function answerQuiz(optIdx) {
        const q = GRAND_QUIZ[state.quizIndex];
        const btn = document.getElementById(`opt-btn-${optIdx}`);
        const feedbackEl = document.getElementById('fc-quiz-feedback');

        document.querySelectorAll('.fc-quiz-opt-btn').forEach(b => b.disabled = true);

        if (optIdx === q.correct) {
            if (btn) btn.classList.add('correct');
            audio.playChime();
            state.quizScore++;
            addStar(1);
            if (feedbackEl) feedbackEl.innerHTML = `<span style="color: #34d399;">✅ إجابة رائعة وصحيحة يا ميرنا! Bravo !</span>`;
            audio.speak(`Bravo ! C'est exact !`);
        } else {
            if (btn) btn.classList.add('wrong');
            const correctBtn = document.getElementById(`opt-btn-${q.correct}`);
            if (correctBtn) correctBtn.classList.add('correct');
            audio.playWrong();
            if (feedbackEl) feedbackEl.innerHTML = `<span style="color: #f87171;">❌ الإجابة الصحيحة هي: ${q.options[q.correct]}</span>`;
            audio.speak(`Attention, la bonne réponse est : ${q.options[q.correct]}`);
        }

        scheduleTimer(() => {
            loadQuizQuestion(state.quizIndex + 1);
        }, 1800);
    }

    function restartQuiz() {
        state.quizIndex = 0;
        state.quizScore = 0;
        loadQuizQuestion(0);
    }

    return {
        init,
        cleanup,
        switchTab,
        speakText,
        speakItem,
        toggleSpeed,
        pickBagItem,
        checkArticleChoice,
        singSong,
        blowCandle,
        resetCandles,
        celebrateMirnaBirthday,
        answerQuiz,
        restartQuiz,
        openLesson,
        lessonStep,
        replayCard,
        backToPath,
        startLessonQuiz,
        replayQuiz,
        answerLesson,
        // Numbers 1-15 Exports
        switchNumbersSubTab,
        selectCountNum,
        tapCountItem,
        resetCountItems,
        toggleReciteAll,
        selectWriteNum,
        clearTracingCanvas,
        checkTracingCanvas,
        changeBrushColor,
        changeBrushSize,
        tapSpellingTile,
        removeSpellingSlot,
        resetSpelling,
        answerNumbersQuiz,
        restartNumbersQuiz,
        // Letters A-Z Exports
        switchLettersSubTab,
        setLettersShapeFilter,
        selectExploreLetter,
        prevExploreLetter,
        nextExploreLetter,
        speakLetterItem,
        toggleLettersRecite,
        stopLettersRecite,
        selectWriteLetter,
        setWriteLetterCase,
        nextWriteLetter,
        clearLetterCanvas,
        checkLetterCanvas,
        changeLetterBrushColor,
        changeLetterBrushSize,
        answerWriteMatch,
        answerLettersQuiz,
        restartLettersQuiz
    };
})();

window.FrenchClub = FrenchClub;
