// ==========================================================================
// MIRNA'S SCIENCE EXAM MASTER — مُخْتَبَرُ العُلُومِ وَالمِغْنَاطِيسِ العَجِيبِ
// Specially crafted for 8-9 year old Mirna (Grade 3/4 Primary Science Exam)
// Covers the student's notebook curriculum for tomorrow's exam:
// 1. طرق علاج ورعاية الحيوانات (الدجاج، القرد، الكلب، نمر بري جريح، ببغاء منزلي)
// 2. السلسلة الغذائية على اليابسة (منتج ⟵ مستهلك أول ⟵ مستهلك ثاني ⟵ مستهلك ثالث)
// 3. وحدة المغناطيس (المواد المنجذبة، القوة عند القطبين/المنتصف، الحقل المغناطيسي، التجاذب والتنافر، برادة الحديد)
// ==========================================================================

const ScienceExamMaster = (() => {
    let domContainer = null;
    let audioCtx = null;

    // ── 1. SOUND & SPEECH SYNTHESIZER ─────────────────────────────────────
    const sound = {
        init() {
            if (!audioCtx && typeof window !== 'undefined') {
                const AudioContext = window.AudioContext || window.webkitAudioContext;
                if (AudioContext) audioCtx = new AudioContext();
            }
        },
        playChime(type) {
            if (typeof app !== 'undefined' && app.isMuted) return;
            try {
                this.init();
                if (!audioCtx) return;
                if (audioCtx.state === 'suspended') audioCtx.resume();

                const now = audioCtx.currentTime;
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.connect(gain);
                gain.connect(audioCtx.destination);

                if (type === 'correct') {
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(523.25, now); // C5
                    osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.1); // E5
                    osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.2); // G5
                    osc.frequency.exponentialRampToValueAtTime(1046.50, now + 0.35); // C6
                    gain.gain.setValueAtTime(0.3, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
                    osc.start(now);
                    osc.stop(now + 0.6);
                } else if (type === 'wrong') {
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(320, now);
                    osc.frequency.exponentialRampToValueAtTime(220, now + 0.25);
                    gain.gain.setValueAtTime(0.25, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
                    osc.start(now);
                    osc.stop(now + 0.35);
                } else if (type === 'fanfare') {
                    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
                    notes.forEach((f, idx) => {
                        const o = audioCtx.createOscillator();
                        const g = audioCtx.createGain();
                        o.type = 'sine';
                        o.connect(g);
                        g.connect(audioCtx.destination);
                        o.frequency.setValueAtTime(f, now + idx * 0.12);
                        g.gain.setValueAtTime(0.25, now + idx * 0.12);
                        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.4);
                        o.start(now + idx * 0.12);
                        o.stop(now + idx * 0.12 + 0.4);
                    });
                } else if (type === 'magnet') {
                    // Click snap sound of magnetic attraction
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(220, now);
                    osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
                    gain.gain.setValueAtTime(0.35, now);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
                    osc.start(now);
                    osc.stop(now + 0.18);
                } else if (type === 'repel') {
                    // Repulsion buzz
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(180, now);
                    osc.frequency.linearRampToValueAtTime(140, now + 0.25);
                    gain.gain.setValueAtTime(0.3, now);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
                    osc.start(now);
                    osc.stop(now + 0.3);
                } else {
                    // Quick click
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(600, now);
                    gain.gain.setValueAtTime(0.15, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
                    osc.start(now);
                    osc.stop(now + 0.08);
                }
            } catch (e) {
                console.warn('Audio error:', e);
            }
        }
    };

    function speakText(text) {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ar-SA';
        u.rate = 0.9;
        u.pitch = 1.05;
        window.speechSynthesis.speak(u);
    }

    // ── 2. CURRICULUM DATA (MATCHING NOTEBOOK) ─────────────────────────────
    const ANIMALS = [
        {
            id: 'chicken',
            name: 'الدَّجَاجُ فِي الدَّجَنَةِ',
            avatar: '🐔',
            tag: 'طُيُورُ مَزْرَعَةٍ (دَاجِنَة)',
            isDanger: false,
            treatment: 'عِلَاجٌ جَمَاعِيٌّ: وَضْعُ الدَّوَاءِ وَالفِيتَامِينَاتِ فِي مَاءِ الشُّرْبِ أَوِ العَلَفِ، مَعَ عَزْلِ الطُّيُورِ المَرِيضَةِ فَوْراً لِمَنْعِ عَدْوَى الحَظِيرَةِ.',
            shortAnswer: 'وضع الدواء في ماء الشرب أو العلف وعزل المريض',
            secret: '💡 سر التفوق: في الدجنة أعداد كثيرة، لذلك نضع الدواء في مشربية الماء أو العلف للجميع، ونعزل الدجاجة المريضة في قفص منفصل فوراً!',
            speech: 'اَلدَّجَاجُ فِي الدَّجَنَةِ: يُعَالَجُ جَمَاعِيًّا بِوَضْعِ الدَّوَاءِ فِي مَاءِ الشُّرْبِ أَوِ الْعَلَفِ، مَعَ عَزْلِ الطُّيُورِ الْمَرِيضَةِ لِمَنْعِ الْعَدْوَى.',
            tools: ['مشربية ماء بالدواء 💧', 'عزل في قفص منفصل 🚪', 'تطعيم جماعي في العلف 🌾']
        },
        {
            id: 'monkey',
            name: 'القِرَدَةُ',
            avatar: '🐒',
            tag: 'حَيَوَانَاتٌ ذَكِيَّةٌ وَسَرِيعَة',
            isDanger: false,
            treatment: 'إِخْفَاءُ الدَّوَاءِ دَاخِلَ الأَطْعِمَةِ المُفَضَّلَةِ (كَالمَوْزِ 🍌 أَوِ الفَوَاكِهِ) لِتَتَنَاوَلَهُ بِرَغْبَتِهَا، أَوْ فِي قَفَصٍ طِبِّيٍّ مُخَصَّصٍ عِنْدَ الحَاجَةِ.',
            shortAnswer: 'إخفاء الدواء داخل الموز أو الفواكه المفضلة',
            secret: '💡 سر التفوق: القردة حيوانات شديدة الذكاء ولن تأخذ الدواء المر، لذلك أفضل حيلة هي إخفاء الحبة داخل موزة لذيذة فتأكلها وهي سعيدة!',
            speech: 'اَلْقِرَدَةُ: نُخْفِي لَهَا الدَّوَاءَ دَاخِلَ الْمَوْزِ أَوِ الْفَوَاكِهِ الْمُفَضَّلَةِ، أَوْ تُعَالَجُ فِي قَفَصٍ طِبِّيٍّ مُخَصَّصٍ.',
            tools: ['حبة موز مخبأ بها الدواء 🍌', 'عصير فواكه بالفيتامين 🍹', 'قفص طبي مريح 🛋️']
        },
        {
            id: 'dog',
            name: 'الكَلْبُ الأَلِيفُ',
            avatar: '🐕',
            tag: 'حَيَوَانٌ مُسْتَأْنَسٌ صَدِيق',
            isDanger: false,
            treatment: 'نَقْلُهُ إِلَى العِيَادَةِ البَيْطَرِيَّةِ 🏥 لِفَحْصِهِ، وَإِعْطَاؤُهُ الدَّوَاءَ بِالفَمِ (أَقْرَاصٌ مَعَ قِطْعَةِ لَحْمٍ) أَوْ عَبْرَ الحُقَنِ البَيْطَرِيَّةِ بِمُسَاعَدَةِ صَاحِبِهِ.',
            shortAnswer: 'نقله للعيادة البيطرية وإعطاؤه الدواء بالفم أو الحقن',
            secret: '💡 سر التفوق: الكلب الأليف صديق مطيع، نأخذه للعيادة البيطرية وندخل له قرص الدواء في قطعة لحم صغيرة أو يحقنه الطبيب بلطف!',
            speech: 'اَلْكَلْبُ الْأَلِيفُ: نَنْقُلُهُ إِلَى الْعِيَادَةِ الْبَيْطَرِيَّةِ، وَنُعْطِيهِ الدَّوَاءَ عَبْرَ الْفَمِ فِي قِطْعَةِ لَحْمٍ أَوْ بِالْحُقَنِ.',
            tools: ['زيارة العيادة البيطرية 🏥', 'قرص دواء مع قطعة لحم 🥩', 'حقنة بيطرية سريعة 💉']
        },
        {
            id: 'tiger',
            name: 'نَمِرٌ بَرِّيٌّ جَرِيحٌ',
            avatar: '🐅',
            tag: 'خَطِيرٌ جِدًّا وَمُفْتَرِس! ⚠️',
            isDanger: true,
            treatment: 'التَّخْدِيرُ عَنْ بُعْدٍ 🎯 (بِبُنْدُقِيَّةِ أَوْ سَهْمِ التَّخْدِيرِ الخَاصِّ) لِخُطُورَتِهِ وَشَرَاسَتِهِ الشَّدِيدَةِ وَهُوَ جَرِيحٌ، ثُمَّ تَقْدِيمُ الإِسْعَافَاتِ فِي مَحْمِيَّةٍ أَوْ مُسْتَشْفًى بَرِّيٍّ.',
            shortAnswer: 'التخدير عن بُعد (ببندقية التخدير) ثم نقله وعلاجه بحذر',
            secret: '💡 سر التفوق: نمر ومفترس ومتألم من جراحه! الاقتراب منه انتحار وخطر شديد! الطريقة الصحيحة الوحيدة هي التخدير عن بعد بسهم مخدر للأمان التام.',
            speech: 'نَمِرٌ بَرِّيٌّ جَرِيحٌ: اَلتَّخْدِيرُ عَنْ بُعْدٍ بِبُنْدُقِيَّةِ التَّخْدِيرِ لِخُطُورَتِهِ الْفَائِقَةِ، ثُمَّ عِلَاجُهُ وَتَضْمِيدُهُ فِي مَحْمِيَّةٍ طَبِيعِيَّةٍ.',
            tools: ['بندقية تخدير عن بعد 🎯', 'شباك إنقاذ برية 🕸️', 'ضمادات ونقل للمحمية 🚑']
        },
        {
            id: 'parrot',
            name: 'بَبَّغَاءٌ مَنْزِلِيٌّ',
            avatar: '🦜',
            tag: 'طَائِرٌ صَغِيرٌ حَسَّاس',
            isDanger: false,
            treatment: 'وَضْعُ قَطَرَاتِ الدَّوَاءِ فِي مَاءِ الشُّرْبِ، أَوْ إِعْطَاؤُهُ الدَّوَاءَ بِقَطَّارَةٍ دَقِيقَةٍ فِي المِنْقَارِ 💧، مَعَ تَدْفِئَةِ القَفَصِ وَتَجَنُّبِ التَّيَّارَاتِ الهَوَائِيَّةِ.',
            shortAnswer: 'قطرات دواء في الماء أو بالقطارة في المنقار',
            secret: '💡 سر التفوق: الببغاء كائن رقيق جداً، نحسب له قطرات دقيقة بقطارة الأطفال في فمه أو مشربيته ونحافظ على دفء قفصه!',
            speech: 'بَبَّغَاءٌ مَنْزِلِيٌّ: نَضَعُ قَطَرَاتِ الدَّوَاءِ فِي مَاءِ الشُّرْبِ أَوْ بِقَطَّارَةٍ فِي الْمِنْقَارِ، مَعَ تَدْفِئَةِ الْقَفَصِ.',
            tools: ['قطارة دواء دقيقة 💧', 'تدفئة القفص 🧣', 'فيتامينات في مشربية الماء 🧪']
        }
    ];

    const CHAINS = [
        {
            id: 'forest',
            title: 'سلسلة المرج والغابة (الأساسية المدرسية)',
            nodes: [
                { role: 'مُنْتِج 🌱', name: 'عُشْبٌ أَخْضَر', emoji: '🌱', diet: 'يصنع غذاءه بنفسه بضوء الشمس والماء' },
                { role: 'مُسْتَهْلِك أَوَّل 🐇', name: 'أَرْنَبٌ بَرِّيٌّ', emoji: '🐇', diet: 'عاشب (يتغذى على العشب الأخضر)' },
                { role: 'مُسْتَهْلِك ثَانٍ 🦊', name: 'ثَعْلَبٌ مَكَّارٌ', emoji: '🦊', diet: 'لاحم (يتغذى على الأرنب العاشب)' },
                { role: 'مُسْتَهْلِك ثَالِث 🦁', name: 'أَسَدٌ مَلِكُ الغَابَة', emoji: '🦁', diet: 'مفترس أخير (يتغذى على الثعلب)' }
            ]
        },
        {
            id: 'farm',
            title: 'سلسلة الحقول والمزارع (القمح والصقر)',
            nodes: [
                { role: 'مُنْتِج 🌾', name: 'سُنْبُلَةُ قَمْحٍ', emoji: '🌾', diet: 'نبات منتج يصنع بذوره بالبناء الضوئي' },
                { role: 'مُسْتَهْلِك أَوَّل 🐭', name: 'فَأْرُ الحَقْلِ', emoji: '🐭', diet: 'عاشب (يأكل حبوب القمح)' },
                { role: 'مُسْتَهْلِك ثَانٍ 🐍', name: 'أَفْعَى الحَقْلِ', emoji: '🐍', diet: 'لاحم (تلتهم فأر الحقل)' },
                { role: 'مُسْتَهْلِك ثَالِث 🦅', name: 'صَقْرٌ جَارِحٌ', emoji: '🦅', diet: 'مفترس أخير (يصطاد الأفعى)' }
            ]
        },
        {
            id: 'garden',
            title: 'سلسلة الحديقة والمروج (اليرقة والضفدع والبومة)',
            nodes: [
                { role: 'مُنْتِج 🍃', name: 'أَوْرَاقُ شَجَرٍ', emoji: '🍃', diet: 'نبات أخضر منتج للغذاء' },
                { role: 'مُسْتَهْلِك أَوَّل 🦗', name: 'جَرَادَةٌ خَضْرَاء', emoji: '🦗', diet: 'عاشب (تقرض أوراق النبات)' },
                { role: 'مُسْتَهْلِك ثَانٍ 🐸', name: 'ضِفْدَعٌ رَائِع', emoji: '🐸', diet: 'لاحم (يصطاد الجرادة بلسانه)' },
                { role: 'مُسْتَهْلِك ثَالِث 🦉', name: 'بُومَةُ اللَّيْلِ', emoji: '🦉', diet: 'مفترس أخير (تصطاد الضفدع)' }
            ]
        }
    ];

    const MAGNET_ITEMS = [
        { id: 'iron_nail', name: 'مسمار حديدي', emoji: '🔩', isMagnetic: true, desc: 'الحديد مادة مغناطيسية تنجذب بقوة فائقة!' },
        { id: 'wood_spoon', name: 'ملعقة خشبية', emoji: '🪵', isMagnetic: false, desc: 'الخشب مادة غير مغناطيسية لا يجذبها المغناطيس.' },
        { id: 'plastic_bottle', name: 'زجاجة بلاستيك', emoji: '🧴', isMagnetic: false, desc: 'البلاستيك مادة عازلة لا تتأثر بالمغناطيس.' },
        { id: 'paper_sheet', name: 'ورقة دفتر', emoji: '📄', isMagnetic: false, desc: 'الورق مادة طبيعية لا تنجذب للمغناطيس.' },
        { id: 'steel_clip', name: 'مشبك ورق حديدي', emoji: '📎', isMagnetic: true, desc: 'المعدن الحديدي ينجذب بسرعة للمغناطيس!' },
        { id: 'glass_marble', name: 'كرة زجاجية', emoji: '🔮', isMagnetic: false, desc: 'الزجاج لا يمتلك خواصاً مغناطيسية.' }
    ];

    const QUIZ_QUESTIONS = [
        {
            q: 'يجذب المغناطيس المواد المصنوعة من:',
            options: ['البلاستيك', 'الخشب', 'الحديد'],
            correct: 2,
            explain: 'يجذب المغناطيس مادة الحديد بقوة، بينما الخشب والبلاستيك لا ينجذبان.'
        },
        {
            q: 'قوة جذب المغناطيس تكون مَعْدُومَةً (صفر):',
            options: ['عند القطب الشمالي', 'عند منتصفه', 'عند القطب الجنوبي'],
            correct: 1,
            explain: 'تنعدم قوة المغناطيس تماماً عند منتصفه، وتتركز بقوة هائلة عند قطبيه!'
        },
        {
            q: 'تزداد قوة جذب المغناطيس وتكون أعظمية عند:',
            options: ['منتصفه', 'قطبيه'],
            correct: 1,
            explain: 'تزداد قوة المغناطيس عند القطبين (القطب الشمالي والقطب الجنوبي).'
        },
        {
            q: 'المنطقة التي تحيط بالمغناطيس ويظهر بها أثره تسمى الحقل:',
            options: ['الكهربائي', 'المغناطيسي', 'الهوائي'],
            correct: 1,
            explain: 'الحقل المغناطيسي هو الحيز أو المنطقة المحيطة بالمغناطيس وتظهر فيها قوته.'
        },
        {
            q: 'حالة المغناطيس عند تقابل القطبين (S مع S) المتماثلين:',
            options: ['تجاذب', 'تنافر'],
            correct: 1,
            explain: 'القطبان المتماثلان (جنوبي مع جنوبي S-S أو شمالي مع شمالي N-N) يتنافران ويبتعدان!'
        },
        {
            q: 'تتباعد برادة الحديد عندما يكون القطبان المتقابلان:',
            options: ['مختلفان', 'متماثلان'],
            correct: 1,
            explain: 'عندما يتطابق القطبان (متماثلان)، يحدث تنافر يدفع خطوط القوة وبرادة الحديد للتباعد.'
        },
        {
            q: 'كيف نُعالج «نَمِراً بَرِّيّاً جَرِيحاً» بأمان؟',
            options: ['بالتخدير عن بُعد ببندقية التخدير', 'بإعطائه قرص دواء في فمه باليد', 'بوضعه في مشربية الماء'],
            correct: 0,
            explain: 'لأنه حيوان مفترس وشديد الخطورة وهو جريح، يجب تخديره عن بعد لحماية المنقذين.'
        },
        {
            q: 'الطريقة الأنسب لعلاج «الدَّجَاجِ فِي الدَّجَنَةِ» هي:',
            options: ['أخذ كل دجاجة إلى العيادة بمفردها', 'وضع الدواء في ماء الشرب أو العلف وعزل المريض', 'إطلاق سهم مخدر'],
            correct: 1,
            explain: 'في الدجنة أعداد كبيرة، لذا يعالج جماعياً في الماء أو العلف، وتعزل الطيور المريضة.'
        },
        {
            q: 'في السلسلة الغذائية على اليابسة، الكائن «المُنْتِج» هو دائماً:',
            options: ['حيوان مفترس كالأسد', 'نبات أخضر يصنع غذاءه بنفسه', 'حيوان عاشب كالأرنب'],
            correct: 1,
            explain: 'النبات الأخضر هو الكائن المنتج الوحيد الذي يصنع غذاءه بنفسه بفضل ضوء الشمس والماء.'
        },
        {
            q: 'في السلسلة الغذائية: عشب ⟵ أرنب ⟵ ثعلب ⟵ أسد، السهم ⟵ يعني:',
            options: ['يُؤكل من طرف (انتقال الطاقة)', 'يصادق ويلعب معه', 'يهرب منه بعيداً'],
            correct: 0,
            explain: 'السهم في السلسلة الغذائية يعني: "يُؤكل من طرف" (العشب يؤكل من طرف الأرنب وهكذا).'
        }
    ];

    // ── 2.5 EXAM METADATA FOR INSTANT GRADING & CORRECTION REVIEWS ────────
    const EXAM_QUESTIONS_META = {
        animal_chicken: {
            num: 1,
            section: 'السؤال الأول (علاج الحيوانات)',
            title: 'علاج الدجاج في الدجنة',
            correctVal: 'correct',
            correctText: 'علاج جماعي: وضع الدواء في ماء الشرب أو العلف وعزل المريض',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'correct': 'علاج جماعي: وضع الدواء في ماء الشرب أو العلف وعزل المريض',
                'wrong1': 'إطلاق سهم مخدر عن بعد',
                'wrong2': 'إخفاء الدواء في الموز'
            }
        },
        animal_monkey: {
            num: 2,
            section: 'السؤال الأول (علاج الحيوانات)',
            title: 'علاج القردة',
            correctVal: 'correct',
            correctText: 'إخفاء الدواء داخل الموز أو الفواكه المفضلة لتناوله برغبتها',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'correct': 'إخفاء الدواء داخل الموز أو الفواكه المفضلة لتناوله برغبتها',
                'wrong1': 'وضع الدواء في مشربية الحظيرة كلها',
                'wrong2': 'حقنة بدون تخدير في البرية'
            }
        },
        animal_dog: {
            num: 3,
            section: 'السؤال الأول (علاج الحيوانات)',
            title: 'علاج الكلب الأليف',
            correctVal: 'correct',
            correctText: 'نقله للعيادة البيطرية وتناول الدواء بالفم (مع اللحم) أو بالحقن',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'correct': 'نقله للعيادة البيطرية وتناول الدواء بالفم (مع اللحم) أو بالحقن',
                'wrong1': 'التخدير عن بعد ببندقية التخدير',
                'wrong2': 'وضعه في قفص طيور دافئ'
            }
        },
        animal_tiger: {
            num: 4,
            section: 'السؤال الأول (علاج الحيوانات)',
            title: 'علاج نمر بري جريح',
            correctVal: 'correct',
            correctText: 'التَّخْدِيرُ عَنْ بُعْدٍ (بِبُنْدُقِيَّةِ التَّخْدِيرِ) لِخُطُورَتِهِ ثُمَّ عِلَاجُهُ فِي المَحْمِيَّة',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'correct': 'التَّخْدِيرُ عَنْ بُعْدٍ (بِبُنْدُقِيَّةِ التَّخْدِيرِ) لِخُطُورَتِهِ ثُمَّ عِلَاجُهُ فِي المَحْمِيَّة',
                'wrong1': 'إعطاؤه قرص الدواء في فمه باليد',
                'wrong2': 'وضعه في ماء الشرب بالحقل'
            }
        },
        animal_parrot: {
            num: 5,
            section: 'السؤال الأول (علاج الحيوانات)',
            title: 'علاج ببغاء منزلي',
            correctVal: 'correct',
            correctText: 'وضع قطرات الدواء في ماء الشرب أو بالقطارة في المنقار وتدفئة القفص',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'correct': 'وضع قطرات الدواء في ماء الشرب أو بالقطارة في المنقار وتدفئة القفص',
                'wrong1': 'إطلاق سهم التخدير عن بعد',
                'wrong2': 'إعطاؤه قطعة لحم كبيرة'
            }
        },
        chain_p: {
            num: 6,
            section: 'السؤال الثاني (السلسلة الغذائية)',
            title: '1. مُنتِج (نبات أخضر)',
            correctVal: 'correct',
            correctText: 'عشب أخضر 🌱 (يصنع غذاءه بنفسه)',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'correct': 'عشب أخضر 🌱',
                'wrong': 'أسد مفترس 🦁'
            }
        },
        chain_c1: {
            num: 7,
            section: 'السؤال الثاني (السلسلة الغذائية)',
            title: '2. مُستهلك أول (حيوان عاشب)',
            correctVal: 'correct',
            correctText: 'أرنب بري 🐇 (عاشب يأكل النبات)',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'correct': 'أرنب بري 🐇',
                'wrong': 'ثعلب لاحم 🦊'
            }
        },
        chain_c2: {
            num: 8,
            section: 'السؤال الثاني (السلسلة الغذائية)',
            title: '3. مُستهلك ثانٍ (حيوان لاحم)',
            correctVal: 'correct',
            correctText: 'ثعلب 🦊 (لاحم يأكل العاشب)',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'correct': 'ثعلب 🦊',
                'wrong': 'عشب أخضر 🌱'
            }
        },
        chain_c3: {
            num: 9,
            section: 'السؤال الثاني (السلسلة الغذائية)',
            title: '4. مُستهلك ثالث (مفترس أخير)',
            correctVal: 'correct',
            correctText: 'أسد / نسر 🦁 (مفترس أعلى السلسلة)',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'correct': 'أسد / نسر 🦁',
                'wrong': 'أرنب عاشب 🐇'
            }
        },
        mag_attracts: {
            num: 10,
            section: 'السؤال الثالث (المغناطيس)',
            title: 'يَجْذِبُ المغناطيس',
            correctVal: 'iron',
            correctText: 'الحديد 🔩 (مادة مغناطيسية تنجذب)',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'iron': 'الحديد 🔩',
                'wood': 'الخشب 🪵',
                'plastic': 'البلاستيك 🧴'
            }
        },
        mag_zero: {
            num: 11,
            section: 'السؤال الثالث (المغناطيس)',
            title: 'قوة جذب المغناطيس معدومة',
            correctVal: 'middle',
            correctText: 'عند منتصفه (قوة الجذب 0%)',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'middle': 'عند منتصفه',
                'north': 'عند القطب الشمالي',
                'south': 'عند القطب الجنوبي'
            }
        },
        mag_field: {
            num: 12,
            section: 'السؤال الثالث (المغناطيس)',
            title: 'المنطقة المحيطة بالمغناطيس تسمى الحقل',
            correctVal: 'magnetic',
            correctText: 'المغناطيسي (يظهر فيها أثر القوة)',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'magnetic': 'المغناطيسي',
                'electric': 'الكهربائي',
                'air': 'الهوائي'
            }
        },
        mag_poles_ss: {
            num: 13,
            section: 'السؤال الثالث (المغناطيس)',
            title: 'حالة المغناطيس في القطبين (S S)',
            correctVal: 'repel',
            correctText: 'تنافر (الأقطاب المتماثلة تتنافر)',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'repel': 'تنافر',
                'attract': 'تجاذب'
            }
        },
        mag_filings: {
            num: 14,
            section: 'السؤال الثالث (المغناطيس)',
            title: 'تتباعد برادة الحديد عندما يكون القطبان',
            correctVal: 'same',
            correctText: 'متماثلان (بسبب قوة التنافر)',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'same': 'متماثلان',
                'diff': 'مختلفان'
            }
        },
        mag_increases: {
            num: 15,
            section: 'السؤال الثالث (المغناطيس)',
            title: 'تزداد قوة جذب المغناطيس عند',
            correctVal: 'poles',
            correctText: 'قطبيه (الشمالي والجنوبي 100%)',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'poles': 'قطبيه',
                'middle': 'منتصفه'
            }
        },
        tf_1: {
            num: 16,
            section: 'السؤال الرابع (صح أو خطأ)',
            title: 'علاج النمر البري الجريح بالتخدير عن بعد',
            correctVal: 'true',
            correctText: 'صح ✔️ (لخطورته الفائقة على الإنسان)',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'true': 'صح ✔️',
                'false': 'خطأ ❌'
            }
        },
        tf_2: {
            num: 17,
            section: 'السؤال الرابع (صح أو خطأ)',
            title: 'المنتج في السلاسل الغذائية دائماً حيوان مفترس',
            correctVal: 'false',
            correctText: 'خطأ ❌ (المنتج دائماً نبات أخضر يصنع غذاءه بنفسه)',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'true': 'صح ✔️',
                'false': 'خطأ ❌'
            }
        },
        tf_3: {
            num: 18,
            section: 'السؤال الرابع (صح أو خطأ)',
            title: 'يتجاذب القطبان المتماثلان في المغناطيس (N مع N)',
            correctVal: 'false',
            correctText: 'خطأ ❌ (الأقطاب المتماثلة تتنافر والمختلفة تتجاذب)',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'true': 'صح ✔️',
                'false': 'خطأ ❌'
            }
        },
        tf_4: {
            num: 19,
            section: 'السؤال الرابع (صح أو خطأ)',
            title: 'السهم في السلسلة الغذائية يعني: يؤكل من طرف',
            correctVal: 'true',
            correctText: 'صح ✔️ (يشير إلى المستهلك الذي يأكله)',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'true': 'صح ✔️',
                'false': 'خطأ ❌'
            }
        },
        tf_5: {
            num: 20,
            section: 'السؤال الرابع (صح أو خطأ)',
            title: 'قوة المغناطيس معدومة في المنتصف وأقوى عند القطبين',
            correctVal: 'true',
            correctText: 'صح ✔️ (معدومة عند المنتصف وتزداد عند القطبين)',
            optionsMap: {
                '': 'لم يتم الاختيار بعد ⚠️',
                'true': 'صح ✔️',
                'false': 'خطأ ❌'
            }
        }
    };

    // ── 3. STATE ───────────────────────────────────────────────────────────
    let currentTab = 'clinic'; // clinic, chain, magnet, quiz, exam
    let selectedAnimalId = 'chicken';
    let selectedChainId = 'forest';
    let magnetPolesMode = 'repel'; // repel (S-S), attract (N-S)
    let testedTrayItems = {}; // { iron_nail: true, ... }
    let showFieldLines = true;
    let quizIdx = 0;
    let quizScore = 0;
    let quizAnswered = false;
    let examAnswers = {
        animal_chicken: '',
        animal_monkey: '',
        animal_dog: '',
        animal_tiger: '',
        animal_parrot: '',
        chain_p: '',
        chain_c1: '',
        chain_c2: '',
        chain_c3: '',
        mag_attracts: '',
        mag_zero: '',
        mag_field: '',
        mag_poles_ss: '',
        mag_filings: '',
        mag_increases: '',
        tf_1: '',
        tf_2: '',
        tf_3: '',
        tf_4: '',
        tf_5: ''
    };
    let examResult = null; // { score: 20, passed: true }

    // ── 4. RENDERERS ───────────────────────────────────────────────────────
    function render() {
        if (!domContainer) return;

        domContainer.innerHTML = `
            <div class="sci-hero-banner">
                <div class="sci-hero-content">
                    <div class="sci-title-area">
                        <div class="sci-badge-icon">🔬</div>
                        <div>
                            <h1>مُخْتَبَرُ العُلُومِ وَالمِغْنَاطِيسِ السِّحْرِيِّ ⭐</h1>
                            <p>مُعَسْكَرُ التَّفَوُّقِ الشَّامِلِ لِمِيرْنَا • مَادَّةُ العُلُومِ (عِلَاجُ الحَيَوَانَاتِ • السَّلَاسِلُ الغِذَائِيَّةُ • وَحْدَةُ المِغْنَاطِيسِ)</p>
                        </div>
                    </div>
                    <div class="sci-top-actions">
                        <button class="sci-btn-pill gold" onclick="ScienceExamMaster.setTab('exam')" title="الانتقال لورقة الامتحان النهائي">
                            📝 ورقة امتحان الغد (20/20)
                        </button>
                        <button class="sci-btn-pill secondary" onclick="app.exitScienceExam()" title="العودة للواحة">
                            🏠 خروج للواحة
                        </button>
                    </div>
                </div>
            </div>

            <!-- TABS DOCK -->
            <div class="sci-tabs-dock">
                <button class="sci-tab-btn ${currentTab === 'clinic' ? 'active' : ''}" onclick="ScienceExamMaster.setTab('clinic')">
                    🩺 1. عيادة علاج الحيوانات
                </button>
                <button class="sci-tab-btn ${currentTab === 'chain' ? 'active' : ''}" onclick="ScienceExamMaster.setTab('chain')">
                    🌾 2. السلسلة الغذائية
                </button>
                <button class="sci-tab-btn ${currentTab === 'magnet' ? 'active' : ''}" onclick="ScienceExamMaster.setTab('magnet')">
                    🧲 3. مختبر المغناطيس العجيب
                </button>
                <button class="sci-tab-btn ${currentTab === 'quiz' ? 'active' : ''}" onclick="ScienceExamMaster.setTab('quiz')">
                    ⚡ 4. تحدي الأذكياء (10 أسئلة)
                </button>
                <button class="sci-tab-btn sci-tab-exam-btn ${currentTab === 'exam' ? 'active' : ''}" onclick="ScienceExamMaster.setTab('exam')">
                    📝 5. ورقة الامتحان المدرسية (20 درجة)
                </button>
            </div>

            <!-- TAB CONTENT -->
            <div class="sci-tab-body">
                ${renderTabBody()}
            </div>
        `;
    }

    function renderTabBody() {
        switch (currentTab) {
            case 'clinic': return renderClinicTab();
            case 'chain': return renderChainTab();
            case 'magnet': return renderMagnetTab();
            case 'quiz': return renderQuizTab();
            case 'exam': return renderExamTab();
            default: return renderClinicTab();
        }
    }

    // ── TAB 1: CLINIC (طرق علاج الحيوانات) ───────────────────────────────────
    function renderClinicTab() {
        return `
            <div class="sci-card">
                <div class="sci-card-header">
                    <div>
                        <h2>🩺 عيادة الطبيبة البيطرية ميرنا: طرق علاج الحيوانات</h2>
                        <p class="sci-card-sub">سؤال الدفتر: اكتب طريقة العلاج المناسبة للحيوانات التالية (تعلمي السر العلمي لكل حيوان)</p>
                    </div>
                    <button class="sci-btn-pill primary" onclick="ScienceExamMaster.speakClinicAll()">
                        🔊 استمعي للدرس بالكامل
                    </button>
                </div>

                <div class="sci-clinic-grid">
                    ${ANIMALS.map(a => `
                        <div class="sci-animal-card">
                            <div>
                                <div class="sci-animal-top">
                                    <div class="sci-animal-avatar">${a.avatar}</div>
                                    <div class="sci-animal-meta">
                                        <h3>${a.name}</h3>
                                        <span class="sci-animal-tag ${a.isDanger ? 'danger' : ''}">${a.tag}</span>
                                    </div>
                                </div>

                                <div class="sci-treatment-box">
                                    <div class="sci-treatment-label">
                                        <span>💉 طريقة العلاج في الامتحان:</span>
                                    </div>
                                    <p class="sci-treatment-text">${a.treatment}</p>
                                </div>

                                <div class="sci-secret-pill">
                                    ${a.secret}
                                </div>
                            </div>

                            <div>
                                <div class="sci-animal-actions">
                                    <button class="sci-btn-treat" onclick="ScienceExamMaster.treatAnimal('${a.id}')">
                                        <span>🩺 عالجي الحيوان الآن!</span>
                                    </button>
                                    <button class="sci-btn-voice" onclick="ScienceExamMaster.speakAnimal('${a.id}')" title="استمعي للنطق">
                                        🔊
                                    </button>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // ── TAB 2: FOOD CHAIN (السلسلة الغذائية على اليابسة) ────────────────────
    function renderChainTab() {
        const activeChain = CHAINS.find(c => c.id === selectedChainId) || CHAINS[0];

        return `
            <div class="sci-card">
                <div class="sci-card-header">
                    <div>
                        <h2>🌾 السلسلة الغذائية على اليابسة (انتقال الطاقة والافتراس)</h2>
                        <p class="sci-card-sub">سؤال الدفتر: اكتب سلسلة غذائية تعيش على اليابسة (مُنْتِج ⟵ مُسْتَهْلِك أَوَّل ⟵ مُسْتَهْلِك ثَانٍ ⟵ مُسْتَهْلِك ثَالِث)</p>
                    </div>
                    <button class="sci-btn-pill primary" onclick="ScienceExamMaster.speakChainRule()">
                        🔊 سر السهم ⟵ في السلسلة
                    </button>
                </div>

                <!-- PRESET SELECTOR -->
                <div class="sci-chain-presets">
                    ${CHAINS.map(c => `
                        <button class="sci-preset-btn ${c.id === selectedChainId ? 'active' : ''}" onclick="ScienceExamMaster.selectChain('${c.id}')">
                            <span>${c.title}</span>
                        </button>
                    `).join('')}
                </div>

                <!-- CHAIN VISUALIZER -->
                <div class="sci-chain-visualizer" style="margin-top: 20px;">
                    <div style="text-align: center; margin-bottom: 14px;">
                        <span style="background: rgba(251, 191, 36, 0.15); color: #fde68a; border: 1px solid rgba(251, 191, 36, 0.3); padding: 4px 14px; border-radius: 999px; font-weight: 700; font-size: 0.9rem;">
                            ⚠️ تذكري يا ميرنا: السهم ⟵ يتجه دائماً نحو الكائن الذي يأكل (يعني: "يُؤكل من طرف")
                        </span>
                    </div>

                    <div class="sci-chain-track">
                        <!-- Node 1: Producer -->
                        <div class="sci-chain-node active-pulse">
                            <span class="sci-node-role">${activeChain.nodes[0].role}</span>
                            <div class="sci-node-emoji">${activeChain.nodes[0].emoji}</div>
                            <div class="sci-node-name">${activeChain.nodes[0].name}</div>
                            <div class="sci-node-diet">${activeChain.nodes[0].diet}</div>
                        </div>

                        <!-- Arrow 1 -->
                        <div class="sci-chain-arrow">
                            <span class="sci-arrow-symbol">⟵</span>
                            <span class="sci-arrow-text">يُؤْكَلُ مِنْ طَرَف</span>
                        </div>

                        <!-- Node 2: Consumer 1 -->
                        <div class="sci-chain-node">
                            <span class="sci-node-role">${activeChain.nodes[1].role}</span>
                            <div class="sci-node-emoji">${activeChain.nodes[1].emoji}</div>
                            <div class="sci-node-name">${activeChain.nodes[1].name}</div>
                            <div class="sci-node-diet">${activeChain.nodes[1].diet}</div>
                        </div>

                        <!-- Arrow 2 -->
                        <div class="sci-chain-arrow">
                            <span class="sci-arrow-symbol">⟵</span>
                            <span class="sci-arrow-text">يُؤْكَلُ مِنْ طَرَف</span>
                        </div>

                        <!-- Node 3: Consumer 2 -->
                        <div class="sci-chain-node">
                            <span class="sci-node-role">${activeChain.nodes[2].role}</span>
                            <div class="sci-node-emoji">${activeChain.nodes[2].emoji}</div>
                            <div class="sci-node-name">${activeChain.nodes[2].name}</div>
                            <div class="sci-node-diet">${activeChain.nodes[2].diet}</div>
                        </div>

                        <!-- Arrow 3 -->
                        <div class="sci-chain-arrow">
                            <span class="sci-arrow-symbol">⟵</span>
                            <span class="sci-arrow-text">يُؤْكَلُ مِنْ طَرَف</span>
                        </div>

                        <!-- Node 4: Consumer 3 -->
                        <div class="sci-chain-node">
                            <span class="sci-node-role">${activeChain.nodes[3].role}</span>
                            <div class="sci-node-emoji">${activeChain.nodes[3].emoji}</div>
                            <div class="sci-node-name">${activeChain.nodes[3].name}</div>
                            <div class="sci-node-diet">${activeChain.nodes[3].diet}</div>
                        </div>
                    </div>

                    <!-- Interactive simulation button -->
                    <div style="text-align: center; margin-top: 20px;">
                        <button class="sci-btn-pill gold" onclick="ScienceExamMaster.simulateEnergyFlow()">
                            ⚡ شغلي محاكاة سريان طاقة الحياة في السلسلة
                        </button>
                    </div>
                </div>

                <!-- Study summary box -->
                <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid var(--sci-border); border-radius: 14px; padding: 18px;">
                    <h4 style="margin: 0 0 10px; color: #6ee7b7; font-size: 1.1rem;">📝 ملخص الامتحان السريع للسلسلة الغذائية:</h4>
                    <ul style="margin: 0; padding-right: 20px; line-height: 1.8; color: #ecfdf5; font-size: 0.95rem;">
                        <li><b>المُنْتِج (Producteur):</b> كائن يصنع غذاءه بنفسه بواسطة ضوء الشمس (دائماً نبات أخضر / عشب / شجرة / قمح).</li>
                        <li><b>المُسْتَهْلِك الأول (Consommateur 1):</b> حيوان <b>عاشب</b> يتغذى مباشرة على المنتج (مثل الأرنب أو الفأر أو الجراد).</li>
                        <li><b>المُسْتَهْلِك الثاني (Consommateur 2):</b> حيوان <b>لاحم</b> يتغذى على العاشب (مثل الثعلب أو الأفعى أو الضفدع).</li>
                        <li><b>المُسْتَهْلِك الثالث (Consommateur 3):</b> حيوان <b>مفترس كبير</b> يتغذى على المستهلك الثاني (مثل الأسد أو الصقر أو البومة).</li>
                    </ul>
                </div>
            </div>
        `;
    }

    // ── TAB 3: MAGNET LAB (مختبر المغناطيس العجيب) ───────────────────────────
    function renderMagnetTab() {
        return `
            <div class="sci-card">
                <div class="sci-card-header">
                    <div>
                        <h2>🧲 مختبر المغناطيس السحري التفاعلي</h2>
                        <p class="sci-card-sub">تجارب حية تكشف: أين تزداد قوة الجذب؟ أين تنعدم؟ ما هي المواد المنجذبة؟ وحالات الأقطاب (S S و N S)</p>
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <button class="sci-btn-pill secondary" onclick="ScienceExamMaster.toggleFieldLines()">
                            ${showFieldLines ? '👁️ إخفاء الحقل المغناطيسي' : '✨ إظهار الحقل المغناطيسي'}
                        </button>
                        <button class="sci-btn-pill primary" onclick="ScienceExamMaster.speakMagnetRules()">
                            🔊 استمعي لقوانين المغناطيس
                        </button>
                    </div>
                </div>

                <!-- STAGE 1: FORCE DISTRIBUTION -->
                <div class="sci-magnet-stage">
                    <h3 style="text-align: center; color: #93c5fd; margin-top: 0;">
                        🔬 التجربة الأولى: أين تتركز قوة المغناطيس؟ وأين تكون معدومة؟
                    </h3>

                    <div class="sci-magnet-workbench">
                        <!-- Bar Magnet -->
                        <div class="sci-magnet-bar-container">
                            ${showFieldLines ? renderFieldLinesSVG() : ''}
                            <div class="sci-bar-magnet">
                                <div class="sci-mag-pole sci-pole-north" title="القطب الشمالي N">
                                    <span>N</span>
                                    <span class="sci-pole-badge">قطب شمالي</span>
                                </div>
                                <div class="sci-mag-pole sci-pole-middle" title="منتصف المغناطيس">
                                    <span>المُنْتَصَف</span>
                                    <span class="sci-pole-badge" style="background: rgba(239, 68, 68, 0.4); color: #fca5a5;">مَعْدُومَة 0%</span>
                                </div>
                                <div class="sci-mag-pole sci-pole-south" title="القطب الجنوبي S">
                                    <span>S</span>
                                    <span class="sci-pole-badge">قطب جنوبي</span>
                                </div>
                            </div>
                        </div>

                        <!-- Force Guage -->
                        <div class="sci-force-gauge">
                            <div class="sci-force-item">
                                <span class="sci-force-val max">⚡ قوة أعظمية تزداد هنا! (100%)</span>
                                <span>القطب الشمالي (N)</span>
                            </div>
                            <div class="sci-force-item">
                                <span class="sci-force-val zero">❌ قوة الجذب معدومة تماماً (0%)</span>
                                <span>منتصف المغناطيس</span>
                            </div>
                            <div class="sci-force-item">
                                <span class="sci-force-val max">⚡ قوة أعظمية تزداد هنا! (100%)</span>
                                <span>القطب الجنوبي (S)</span>
                            </div>
                        </div>

                        <div style="background: rgba(30, 41, 59, 0.7); border: 1px solid rgba(148, 163, 184, 0.2); border-radius: 12px; padding: 12px 20px; text-align: center; max-width: 650px;">
                            <span style="color: #fef08a; font-weight: 700;">
                                ⭐ سؤال امتحان الغد: "قوة جذب المغناطيس معدومة عند:" ⬅️ الإجابة فوراً: <b>عند منتصفه</b>!
                            </span><br>
                            <span style="color: #6ee7b7; font-weight: 700; margin-top: 4px; display: inline-block;">
                                ⭐ سؤال امتحان الغد: "تزداد قوة جذب المغناطيس عند:" ⬅️ الإجابة فوراً: <b>قطبيه</b>!
                            </span>
                        </div>
                    </div>

                    <!-- TRAY OF OBJECTS: ATTRACTION TEST -->
                    <div style="margin-top: 30px; border-top: 1px dashed rgba(255,255,255,0.15); padding-top: 20px;">
                        <h4 style="text-align: center; color: #38bdf8; margin: 0 0 14px;">
                            🧪 التجربة الثانية: اضغطي على المواد لتختبري هل يجذبها المغناطيس أم لا؟
                        </h4>
                        <div class="sci-mag-tray">
                            ${MAGNET_ITEMS.map(item => {
                                const tested = testedTrayItems[item.id];
                                let statusClass = '';
                                if (tested !== undefined) {
                                    statusClass = item.isMagnetic ? 'attracted' : 'not-attracted';
                                }
                                return `
                                    <div class="sci-tray-item ${statusClass}" onclick="ScienceExamMaster.testItem('${item.id}')">
                                        <div class="sci-item-icon">${item.emoji}</div>
                                        <div class="sci-item-title">${item.name}</div>
                                        ${tested !== undefined ? `
                                            <span class="sci-item-result" style="${item.isMagnetic ? 'background: #059669; color:#fff;' : 'background: #dc2626; color:#fff;'}">
                                                ${item.isMagnetic ? 'ينجذب بقوة 🧲' : 'لا ينجذب ❌'}
                                            </span>
                                        ` : `
                                            <span class="sci-item-result" style="background: rgba(255,255,255,0.1);">اضغطي للتجربة</span>
                                        `}
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>

                    <!-- TWO MAGNETS INTERACTION: S-S vs N-S -->
                    <div class="sci-interaction-box">
                        <h4 style="text-align: center; color: #fbbf24; margin: 0 0 14px;">
                            ⚡ التجربة الثالثة: حالة القطبين (S مع S) و (N مع S) وبرادة الحديد
                        </h4>
                        <div style="display: flex; justify-content: center; gap: 12px; margin-bottom: 16px;">
                            <button class="sci-btn-pill ${magnetPolesMode === 'repel' ? 'gold' : 'secondary'}" onclick="ScienceExamMaster.setPolesMode('repel')">
                                ⚡ قطبان متماثلان (S S) أو (N N)
                            </button>
                            <button class="sci-btn-pill ${magnetPolesMode === 'attract' ? 'primary' : 'secondary'}" onclick="ScienceExamMaster.setPolesMode('attract')">
                                🧲 قطبان مختلفان (N S)
                            </button>
                        </div>

                        <div class="sci-poles-duo">
                            <!-- Magnet 1 -->
                            <div class="sci-mini-magnet">
                                <div class="sci-mini-pole sci-pole-north">N</div>
                                <div class="sci-mini-pole sci-pole-south">S</div>
                            </div>

                            <!-- Interaction Icon -->
                            <div class="sci-action-pulse">
                                ${magnetPolesMode === 'repel' ? '⚡ ↔️ ⚡' : '💖 ➡️ ⬅️ 💖'}
                            </div>

                            <!-- Magnet 2 -->
                            <div class="sci-mini-magnet" style="${magnetPolesMode === 'repel' ? 'transform: translateX(-15px);' : 'transform: translateX(0);'}">
                                ${magnetPolesMode === 'repel' ? `
                                    <div class="sci-mini-pole sci-pole-south">S</div>
                                    <div class="sci-mini-pole sci-pole-north">N</div>
                                ` : `
                                    <div class="sci-mini-pole sci-pole-north">N</div>
                                    <div class="sci-mini-pole sci-pole-south">S</div>
                                `}
                            </div>
                        </div>

                        <div style="text-align: center; padding: 14px; background: rgba(0,0,0,0.3); border-radius: 12px; font-size: 1rem;">
                            ${magnetPolesMode === 'repel' ? `
                                <span style="color: #f87171; font-weight: 800; font-size: 1.15rem;">
                                    ⚡ تَـنَـافُـرٌ (تتباعد الأقطاب وتتباعد برادة الحديد وتتفرق بعيداً!)
                                </span>
                                <p style="color: #cbd5e1; margin: 6px 0 0; font-size: 0.92rem;">
                                    القاعدة الذهبية لميرنا: <b>الأقطاب المتماثلة تتنافر</b> (S مع S يتنافران، و N مع N يتنافران).<br>
                                    سؤال الدفتر: "تتباعد برادة الحديد عندما يكون القطبان المتقابلان:" ⬅️ <b>مُتَمَاثِلَان</b>!
                                </p>
                            ` : `
                                <span style="color: #34d399; font-weight: 800; font-size: 1.15rem;">
                                    🧲 تَـجَـاذُبٌ (تلتصق الأقطاب وتتجمع برادة الحديد بينهما بكثافة!)
                                </span>
                                <p style="color: #cbd5e1; margin: 6px 0 0; font-size: 0.92rem;">
                                    القاعدة الذهبية لميرنا: <b>الأقطاب المختلفة تتجاذب</b> (شمالي N مع جنوبي S يتعانقان وينجذبان بقوة).
                                </p>
                            `}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function renderFieldLinesSVG() {
        return `
            <svg class="sci-mag-field-lines" viewBox="0 0 520 120" preserveAspectRatio="none">
                <!-- Outer magnetic field lines loop from N to S -->
                <path d="M 60 20 C 60 -30, 460 -30, 460 20" fill="none" stroke="rgba(56, 189, 248, 0.55)" stroke-width="2" stroke-dasharray="6,4">
                    <animate attributeName="stroke-dashoffset" values="0;20" dur="2s" repeatCount="indefinite" />
                </path>
                <path d="M 90 20 C 90 -10, 430 -10, 430 20" fill="none" stroke="rgba(56, 189, 248, 0.45)" stroke-width="1.5" stroke-dasharray="5,3">
                    <animate attributeName="stroke-dashoffset" values="0;16" dur="2s" repeatCount="indefinite" />
                </path>
                <path d="M 60 100 C 60 150, 460 150, 460 100" fill="none" stroke="rgba(56, 189, 248, 0.55)" stroke-width="2" stroke-dasharray="6,4">
                    <animate attributeName="stroke-dashoffset" values="0;20" dur="2s" repeatCount="indefinite" />
                </path>
                <path d="M 90 100 C 90 130, 430 130, 430 100" fill="none" stroke="rgba(56, 189, 248, 0.45)" stroke-width="1.5" stroke-dasharray="5,3">
                    <animate attributeName="stroke-dashoffset" values="0;16" dur="2s" repeatCount="indefinite" />
                </path>
            </svg>
        `;
    }

    // ── TAB 4: DETECTIVE QUIZ (تحدي الأذكياء) ─────────────────────────────────
    function renderQuizTab() {
        const q = QUIZ_QUESTIONS[quizIdx];

        return `
            <div class="sci-card sci-quiz-container">
                <div class="sci-quiz-progress">
                    <span style="font-weight: 700; color: #a7f3d0;">
                        السؤال ${quizIdx + 1} من ${QUIZ_QUESTIONS.length}
                    </span>
                    <div class="sci-score-badge">
                        <span>⭐ النقاط:</span>
                        <span>${quizScore} / ${QUIZ_QUESTIONS.length}</span>
                    </div>
                </div>

                <div class="sci-question-card">
                    <div class="sci-question-header">
                        <div class="sci-q-num">${quizIdx + 1}</div>
                        <h3 class="sci-q-text">${q.q}</h3>
                    </div>

                    <div class="sci-options-grid">
                        ${q.options.map((opt, i) => {
                            let btnClass = '';
                            if (quizAnswered) {
                                if (i === q.correct) btnClass = 'correct';
                                else btnClass = 'wrong';
                            }
                            return `
                                <button class="sci-option-btn ${btnClass}" onclick="ScienceExamMaster.answerQuiz(${i})" ${quizAnswered ? 'disabled' : ''}>
                                    <span>${opt}</span>
                                    <span>${quizAnswered && i === q.correct ? '✅' : '👉'}</span>
                                </button>
                            `;
                        }).join('')}
                    </div>

                    ${quizAnswered ? `
                        <div class="sci-quiz-explanation">
                            <span style="font-size: 1.4rem;">💡</span>
                            <div>
                                <b>التفسير العلمي لميرنا:</b>
                                <p style="margin: 4px 0 0;">${q.explain}</p>
                            </div>
                        </div>

                        <div style="text-align: center; margin-top: 20px;">
                            ${quizIdx < QUIZ_QUESTIONS.length - 1 ? `
                                <button class="sci-btn-pill primary" onclick="ScienceExamMaster.nextQuiz()">
                                    السؤال التالي ⬅️
                                </button>
                            ` : `
                                <button class="sci-btn-pill gold" onclick="ScienceExamMaster.finishQuiz()">
                                    🎉 مبروك! انتقلي لورقة الامتحان المدرسية (20/20) 🏆
                                </button>
                            `}
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    // ── TAB 5: OFFICIAL SCHOOL EXAM SHEET (مطابقة لدفتر ميرنا) ───────────────
    function getExamFieldClass(key) {
        if (!examResult) return '';
        const meta = EXAM_QUESTIONS_META[key];
        if (!meta) return '';
        const userVal = examAnswers[key];
        return userVal === meta.correctVal ? 'correct-ans' : 'wrong-ans';
    }

    function renderExamFeedbackBadge(key) {
        if (!examResult) return '';
        const meta = EXAM_QUESTIONS_META[key];
        if (!meta) return '';
        const userVal = examAnswers[key];
        const isCorrect = userVal === meta.correctVal;
        if (isCorrect) {
            return `
                <div class="sci-exam-feedback-pill correct">
                    <span class="icon">✅</span>
                    <span class="txt">إِجَابَةٌ صَحِيحَةٌ نَمُوذَجِيَّة (+1 دَرَجَة)</span>
                </div>
            `;
        } else {
            const userText = meta.optionsMap[userVal] || 'لم يتم الاختيار بعد ⚠️';
            return `
                <div class="sci-exam-feedback-pill wrong">
                    <div class="wrong-top">
                        <span class="icon">❌</span>
                        <span class="txt">إِجَابَتُكِ الحَالِيَّة: <b class="user-sel">${userText}</b></span>
                    </div>
                    <div class="correct-guide">
                        ⭐ الإِجَابَةُ الصَّحِيحَةُ النَّمُوذَجِيَّة: <b>${meta.correctText}</b>
                    </div>
                </div>
            `;
        }
    }

    function renderTeacherGradeCard() {
        if (!examResult) {
            return `<div class="sci-teacher-grade-card" id="sci-teacher-grade"></div>`;
        }

        const mistakes = Object.keys(EXAM_QUESTIONS_META).map(key => {
            const meta = EXAM_QUESTIONS_META[key];
            const userVal = examAnswers[key];
            const isCorrect = userVal === meta.correctVal;
            if (!isCorrect) {
                return {
                    key,
                    ...meta,
                    userText: meta.optionsMap[userVal] || 'لم يتم الاختيار بعد ⚠️'
                };
            }
            return null;
        }).filter(Boolean);

        const isPerfect = examResult.score === 20;

        return `
            <div class="sci-teacher-grade-card show ${isPerfect ? 'perfect' : 'has-mistakes'}" id="sci-teacher-grade">
                <h3 style="margin: 0; color: ${isPerfect ? '#065f46' : '#b45309'}; font-size: 1.4rem;">
                    ${isPerfect ? '🌸 تَصْحِيحُ مُعَلِّمِ العُلُومِ بِالقَلَمِ الأَخْضَرِ المَدْرَسِيّ:' : '📝 تَقْرِيرُ التَّصْحِيحِ المَدْرَسِيِّ وَمُرَاجَعَةِ الأَخْطَاءِ:'}
                </h3>
                
                <div class="sci-stamp-circle ${isPerfect ? 'perfect' : ''}">
                    العَلَامَة: ${examResult.score} / 20 ${isPerfect ? '⭐ مُمْتَازَةٌ جِدًّا (الدَّرَجَةُ النِّهَائِيَّة)!' : (examResult.passed ? '⭐ نَاجِحَةٌ بِمُسْتَوًى جَيِّد!' : '🌿 تَحْتَاجُ مُرَاجَعَةً بَسِيطَة')}
                </div>

                ${isPerfect ? `
                    <p style="font-size: 1.15rem; color: #1e293b; font-weight: 700; margin: 10px 0;">
                        «مَا شَاءَ الله تَبَارَكَ الله يَا دُكْتُورَة مِيرْنَا! كُلُّ الإِجَابَاتِ نَمُوذَجِيَّةٌ وَعِلْمِيَّةٌ دَقِيقَةٌ 100%.. أَنْتِ جَاهِزَةٌ لِامْتِحَانِ الغَدِ بِتَفَوُّقٍ بَاهِر!»
                    </p>
                    <div style="display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; margin-top: 14px;">
                        <button class="sci-btn-pill gold" onclick="ScienceExamMaster.openCertificate()">
                            👑 اِفْتَحِي الشَّهَادَةَ المَلَكِيَّةَ لِمِيرْنَا الآن! 🏆
                        </button>
                        <button class="sci-btn-pill reset" onclick="ScienceExamMaster.resetExam()">
                            🔄 إِعَادَةُ الِاخْتِبَارِ مِنْ جَدِيدٍ
                        </button>
                    </div>
                ` : `
                    <p style="font-size: 1.05rem; color: #334155; font-weight: 700; margin: 8px 0;">
                        «أَحْسَنْتِ مَجْهُودَكِ يَا مِيرْنَا! لَدَيْكِ (${mistakes.length}) ${mistakes.length === 1 ? 'إِجَابَة تَحْتَاجُ تَصْحِيحًا' : 'إِجَابَات تَحْتَاجُ تَصْحِيحًا'}.. قُمْنَا بِتَحْدِيدِهَا بِاللَّوْنِ الأَحْمَرِ ❌ مَعَ كِتَابَةِ الإِجَابَةِ الصَّحِيحَةِ بِجَانِبِهَا مُبَاشَرَةً فِي الوَرَقَةِ أَعْلَاهُ!»
                    </p>

                    <!-- MISTAKES SUMMARY BOX -->
                    <div class="sci-mistakes-breakdown">
                        <div class="sci-mistakes-head">
                            <span>🔍 قَائِمَةُ الإِجَابَاتِ الخَاطِئَةِ لِمُرَاجَعَتِهَا قَبْلَ الغَد (${mistakes.length}):</span>
                            <button class="sci-btn-mini-fix" onclick="ScienceExamMaster.solveExam100()" title="تصحيح الكل وحفظ الحل">
                                ✨ تصحيح كل الأخطاء للحل النموذجي (20/20)
                            </button>
                        </div>
                        <div class="sci-mistakes-list">
                            ${mistakes.map(m => `
                                <div class="sci-mistake-row">
                                    <div class="sci-mistake-q">
                                        <span class="sci-badge-sec">${m.section}</span>
                                        <b>${m.num}. ${m.title}</b>
                                    </div>
                                    <div class="sci-mistake-comparison">
                                        <div class="sci-mistake-ans-user">
                                            <span>إِجَابَتُكِ:</span>
                                            <span class="user-val">${m.userText}</span>
                                        </div>
                                        <div class="sci-mistake-ans-correct">
                                            <span>الإِجَابَةُ الصَّحِيحَةُ المَطْلُوبَةُ فِي الاِمْتِحَان:</span>
                                            <span class="model-val">✅ ${m.correctText}</span>
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <div style="display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; margin-top: 14px;">
                        <button class="sci-btn-pill gold" onclick="ScienceExamMaster.solveExam100()">
                            ✨ حَلُّ وَرَقَةِ الاِمْتِحَانِ بِالكَّامِلِ 100% (نَمُوذَجِيٌّ لِلْمُرَاجَعَة)
                        </button>
                        <button class="sci-btn-pill reset" onclick="ScienceExamMaster.resetExam()">
                            🔄 إِعَادَةُ الِاخْتِبَارِ مِنْ جَدِيدٍ
                        </button>
                    </div>
                `}
            </div>
        `;
    }

    function renderExamTab() {
        return `
            <div class="sci-exam-sheet-wrapper">
                <!-- OFFICIAL SCHOOL HEADER -->
                <div class="sci-exam-header-official">
                    <div class="sci-exam-org">
                        <div>المَمْلَكَةُ المَغْرِبِيَّة / جُمْهُورِيَّة مِصْر</div>
                        <div>مَدْرَسَةُ مَنَاهِلِ الخَيْرَاتِ الاِبْتِدَائِيَّة</div>
                        <div>اِخْتِبَارُ الفَصْلِ الأَوَّل • مَادَّةُ العُلُومِ</div>
                    </div>
                    <div class="sci-exam-center-title">
                        <h2>اِمْتِحَانُ مَادَّةِ العُلُومِ وَالنَّشَاطِ العِلْمِيّ</h2>
                        <span>المُسْتَوَى الاِبْتِدَائِيّ • الزَّمَنُ: سَاعَةٌ وَاحِدَة • العَلَامَةُ: 20 / 20</span>
                    </div>
                    <div class="sci-exam-org" style="text-align: left;">
                        <div>التَّارِيخ: غَدًا صَبَاحًا 🌟</div>
                        <div>الدَّوْرَةُ الأُولَى</div>
                        <div>عَام 2026 م</div>
                    </div>
                </div>

                <!-- STUDENT INFO BAR -->
                <div class="sci-student-bar">
                    <span>اِسْمُ البَطَلَةِ الطَّالِبَة: <b>مِيرْنَا أَحْمَد عَبْد الحَلِيم ⭐</b></span>
                    <span>المَادَّة: <b>العُلُومُ وَالنَّشَاطُ العِلْمِيّ</b></span>
                    <span>الصَّفّ: <b>الثَّالِثُ الاِبْتِدَائِيّ 🌿</b></span>
                </div>

                <!-- QUESTION 1: ANIMAL TREATMENTS (5 MARKS) -->
                <div class="sci-exam-section">
                    <div class="sci-exam-q-title">
                        <span>السُّؤَالُ الأَوَّل: اِكْتُبْ طَرِيقَةَ العِلَاجِ المُنَاسِبَةَ لِلْحَيَوَانَاتِ التَّالِيَة:</span>
                        <span class="sci-exam-marks">5 دَرَجَات</span>
                    </div>
                    <table class="sci-exam-table">
                        <thead>
                            <tr>
                                <th style="width: 30%;">الحَيَوَانُ فِي الدَّفْتَرِ</th>
                                <th style="width: 70%;">طَرِيقَةُ العِلَاجِ المُنَاسِبَة</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><b>1. الدَّجَاجُ فِي الدَّجَنَةِ:</b></td>
                                <td>
                                    <select class="sci-exam-select ${getExamFieldClass('animal_chicken')}" id="exam_animal_chicken" onchange="ScienceExamMaster.setExamVal('animal_chicken', this.value)">
                                        <option value="">-- اختاري طريقة العلاج الصحيحة --</option>
                                        <option value="correct" ${examAnswers.animal_chicken === 'correct' ? 'selected' : ''}>علاج جماعي: وضع الدواء في ماء الشرب أو العلف وعزل المريض</option>
                                        <option value="wrong1" ${examAnswers.animal_chicken === 'wrong1' ? 'selected' : ''}>إطلاق سهم مخدر عن بعد</option>
                                        <option value="wrong2" ${examAnswers.animal_chicken === 'wrong2' ? 'selected' : ''}>إخفاء الدواء في الموز</option>
                                    </select>
                                    ${renderExamFeedbackBadge('animal_chicken')}
                                </td>
                            </tr>
                            <tr>
                                <td><b>2. القِرَدَةُ:</b></td>
                                <td>
                                    <select class="sci-exam-select ${getExamFieldClass('animal_monkey')}" id="exam_animal_monkey" onchange="ScienceExamMaster.setExamVal('animal_monkey', this.value)">
                                        <option value="">-- اختاري طريقة العلاج الصحيحة --</option>
                                        <option value="correct" ${examAnswers.animal_monkey === 'correct' ? 'selected' : ''}>إخفاء الدواء داخل الموز أو الفواكه المفضلة لتناوله برغبتها</option>
                                        <option value="wrong1" ${examAnswers.animal_monkey === 'wrong1' ? 'selected' : ''}>وضع الدواء في مشربية الحظيرة كلها</option>
                                        <option value="wrong2" ${examAnswers.animal_monkey === 'wrong2' ? 'selected' : ''}>حقنة بدون تخدير في البرية</option>
                                    </select>
                                    ${renderExamFeedbackBadge('animal_monkey')}
                                </td>
                            </tr>
                            <tr>
                                <td><b>3. الكَلْبُ الأَلِيفُ:</b></td>
                                <td>
                                    <select class="sci-exam-select ${getExamFieldClass('animal_dog')}" id="exam_animal_dog" onchange="ScienceExamMaster.setExamVal('animal_dog', this.value)">
                                        <option value="">-- اختاري طريقة العلاج الصحيحة --</option>
                                        <option value="correct" ${examAnswers.animal_dog === 'correct' ? 'selected' : ''}>نقله للعيادة البيطرية وتناول الدواء بالفم (مع اللحم) أو بالحقن</option>
                                        <option value="wrong1" ${examAnswers.animal_dog === 'wrong1' ? 'selected' : ''}>التخدير عن بعد ببندقية التخدير</option>
                                        <option value="wrong2" ${examAnswers.animal_dog === 'wrong2' ? 'selected' : ''}>وضعه في قفص طيور دافئ</option>
                                    </select>
                                    ${renderExamFeedbackBadge('animal_dog')}
                                </td>
                            </tr>
                            <tr>
                                <td><b>4. نَمِرٌ بَرِّيٌّ جَرِيحٌ:</b></td>
                                <td>
                                    <select class="sci-exam-select ${getExamFieldClass('animal_tiger')}" id="exam_animal_tiger" onchange="ScienceExamMaster.setExamVal('animal_tiger', this.value)">
                                        <option value="">-- اختاري طريقة العلاج الصحيحة --</option>
                                        <option value="correct" ${examAnswers.animal_tiger === 'correct' ? 'selected' : ''}>التَّخْدِيرُ عَنْ بُعْدٍ (بِبُنْدُقِيَّةِ التَّخْدِيرِ) لِخُطُورَتِهِ ثُمَّ عِلَاجُهُ فِي المَحْمِيَّة</option>
                                        <option value="wrong1" ${examAnswers.animal_tiger === 'wrong1' ? 'selected' : ''}>إعطاؤه قرص الدواء في فمه باليد</option>
                                        <option value="wrong2" ${examAnswers.animal_tiger === 'wrong2' ? 'selected' : ''}>وضعه في ماء الشرب بالحقل</option>
                                    </select>
                                    ${renderExamFeedbackBadge('animal_tiger')}
                                </td>
                            </tr>
                            <tr>
                                <td><b>5. بَبَّغَاءٌ مَنْزِلِيٌّ:</b></td>
                                <td>
                                    <select class="sci-exam-select ${getExamFieldClass('animal_parrot')}" id="exam_animal_parrot" onchange="ScienceExamMaster.setExamVal('animal_parrot', this.value)">
                                        <option value="">-- اختاري طريقة العلاج الصحيحة --</option>
                                        <option value="correct" ${examAnswers.animal_parrot === 'correct' ? 'selected' : ''}>وضع قطرات الدواء في ماء الشرب أو بالقطارة في المنقار وتدفئة القفص</option>
                                        <option value="wrong1" ${examAnswers.animal_parrot === 'wrong1' ? 'selected' : ''}>إطلاق سهم التخدير عن بعد</option>
                                        <option value="wrong2" ${examAnswers.animal_parrot === 'wrong2' ? 'selected' : ''}>إعطاؤه قطعة لحم كبيرة</option>
                                    </select>
                                    ${renderExamFeedbackBadge('animal_parrot')}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <!-- QUESTION 2: FOOD CHAIN ON LAND (4 MARKS) -->
                <div class="sci-exam-section">
                    <div class="sci-exam-q-title">
                        <span>السُّؤَالُ الثَّانِي: اِكْتُبْ سِلْسِلَةً غِذَائِيَّةً تَعِيشُ عَلَى اليَابِسَة:</span>
                        <span class="sci-exam-marks">4 دَرَجَات</span>
                    </div>
                    <p style="font-size: 0.92rem; color: #475569; margin: 0 0 12px;">
                        المُخَطَّطُ فِي الدَّفْتَر: مُنْتِج ⟵ مُسْتَهْلِك أَوَّل ⟵ مُسْتَهْلِك ثَانٍ ⟵ مُسْتَهْلِك ثَالِث
                    </p>
                    <div style="display: flex; gap: 8px; align-items: flex-start; justify-content: space-between; flex-wrap: wrap;">
                        <div style="flex: 1; min-width: 140px;">
                            <label style="font-size: 0.8rem; font-weight: 700; color: #059669;">1. مُنْتِج (نبات):</label>
                            <select class="sci-exam-select ${getExamFieldClass('chain_p')}" id="exam_chain_p" onchange="ScienceExamMaster.setExamVal('chain_p', this.value)">
                                <option value="">-- اختاري المنتج --</option>
                                <option value="correct" ${examAnswers.chain_p === 'correct' ? 'selected' : ''}>عشب أخضر 🌱</option>
                                <option value="wrong" ${examAnswers.chain_p === 'wrong' ? 'selected' : ''}>أسد مفترس 🦁</option>
                            </select>
                            ${renderExamFeedbackBadge('chain_p')}
                        </div>
                        <span style="font-size: 1.5rem; color: #059669; margin-top: 25px;">⟵</span>
                        <div style="flex: 1; min-width: 140px;">
                            <label style="font-size: 0.8rem; font-weight: 700; color: #0284c7;">2. مُسْتَهْلِك أَوَّل (عاشب):</label>
                            <select class="sci-exam-select ${getExamFieldClass('chain_c1')}" id="exam_chain_c1" onchange="ScienceExamMaster.setExamVal('chain_c1', this.value)">
                                <option value="">-- اختاري المستهلك 1 --</option>
                                <option value="correct" ${examAnswers.chain_c1 === 'correct' ? 'selected' : ''}>أرنب بري 🐇</option>
                                <option value="wrong" ${examAnswers.chain_c1 === 'wrong' ? 'selected' : ''}>ثعلب لاحم 🦊</option>
                            </select>
                            ${renderExamFeedbackBadge('chain_c1')}
                        </div>
                        <span style="font-size: 1.5rem; color: #059669; margin-top: 25px;">⟵</span>
                        <div style="flex: 1; min-width: 140px;">
                            <label style="font-size: 0.8rem; font-weight: 700; color: #d97706;">3. مُسْتَهْلِك ثَانٍ (لاحم):</label>
                            <select class="sci-exam-select ${getExamFieldClass('chain_c2')}" id="exam_chain_c2" onchange="ScienceExamMaster.setExamVal('chain_c2', this.value)">
                                <option value="">-- اختاري المستهلك 2 --</option>
                                <option value="correct" ${examAnswers.chain_c2 === 'correct' ? 'selected' : ''}>ثعلب 🦊</option>
                                <option value="wrong" ${examAnswers.chain_c2 === 'wrong' ? 'selected' : ''}>عشب أخضر 🌱</option>
                            </select>
                            ${renderExamFeedbackBadge('chain_c2')}
                        </div>
                        <span style="font-size: 1.5rem; color: #059669; margin-top: 25px;">⟵</span>
                        <div style="flex: 1; min-width: 140px;">
                            <label style="font-size: 0.8rem; font-weight: 700; color: #dc2626;">4. مُسْتَهْلِك ثَالِث (مفترس):</label>
                            <select class="sci-exam-select ${getExamFieldClass('chain_c3')}" id="exam_chain_c3" onchange="ScienceExamMaster.setExamVal('chain_c3', this.value)">
                                <option value="">-- اختاري المستهلك 3 --</option>
                                <option value="correct" ${examAnswers.chain_c3 === 'correct' ? 'selected' : ''}>أسد / نسر 🦁</option>
                                <option value="wrong" ${examAnswers.chain_c3 === 'wrong' ? 'selected' : ''}>أرنب عاشب 🐇</option>
                            </select>
                            ${renderExamFeedbackBadge('chain_c3')}
                        </div>
                    </div>
                </div>

                <!-- QUESTION 3: CHOOSE CORRECT ANSWER (MAGNET) (6 MARKS) -->
                <div class="sci-exam-section">
                    <div class="sci-exam-q-title">
                        <span>السُّؤَالُ الثَّالِث: اِخْتَرِ الإِجَابَةَ الصَّحِيحَةَ (أَسْئِلَةُ المِغْنَاطِيسِ كَمَا فِي الدَّفْتَرِ تَمَاماً):</span>
                        <span class="sci-exam-marks">6 دَرَجَات</span>
                    </div>

                    <table class="sci-exam-table">
                        <tbody>
                            <tr>
                                <td><b>1. يَجْذِبُ المِغْنَاطِيسُ:</b></td>
                                <td>
                                    <select class="sci-exam-select ${getExamFieldClass('mag_attracts')}" id="exam_mag_attracts" onchange="ScienceExamMaster.setExamVal('mag_attracts', this.value)">
                                        <option value="">( البلاستيك - الخشب - الحديد )</option>
                                        <option value="iron" ${examAnswers.mag_attracts === 'iron' ? 'selected' : ''}>الحديد 🔩</option>
                                        <option value="wood" ${examAnswers.mag_attracts === 'wood' ? 'selected' : ''}>الخشب 🪵</option>
                                        <option value="plastic" ${examAnswers.mag_attracts === 'plastic' ? 'selected' : ''}>البلاستيك 🧴</option>
                                    </select>
                                    ${renderExamFeedbackBadge('mag_attracts')}
                                </td>
                            </tr>
                            <tr>
                                <td><b>2. قُوَّةُ جَذْبِ المِغْنَاطِيسِ مَعْدُومَةٌ:</b></td>
                                <td>
                                    <select class="sci-exam-select ${getExamFieldClass('mag_zero')}" id="exam_mag_zero" onchange="ScienceExamMaster.setExamVal('mag_zero', this.value)">
                                        <option value="">( عند القطب الشمالي - عند منتصفه - عند القطب الجنوبي )</option>
                                        <option value="middle" ${examAnswers.mag_zero === 'middle' ? 'selected' : ''}>عند منتصفه</option>
                                        <option value="north" ${examAnswers.mag_zero === 'north' ? 'selected' : ''}>عند القطب الشمالي</option>
                                        <option value="south" ${examAnswers.mag_zero === 'south' ? 'selected' : ''}>عند القطب الجنوبي</option>
                                    </select>
                                    ${renderExamFeedbackBadge('mag_zero')}
                                </td>
                            </tr>
                            <tr>
                                <td><b>3. المِنْطَقَةُ الَّتِي تُحِيطُ بِالمِغْنَاطِيسِ وَيَظْهَرُ بِهَا أَثَرُهُ تُسَمَّى الحَقْلَ:</b></td>
                                <td>
                                    <select class="sci-exam-select ${getExamFieldClass('mag_field')}" id="exam_mag_field" onchange="ScienceExamMaster.setExamVal('mag_field', this.value)">
                                        <option value="">( الكهربائي - المغناطيسي - الهوائي )</option>
                                        <option value="magnetic" ${examAnswers.mag_field === 'magnetic' ? 'selected' : ''}>المغناطيسي</option>
                                        <option value="electric" ${examAnswers.mag_field === 'electric' ? 'selected' : ''}>الكهربائي</option>
                                        <option value="air" ${examAnswers.mag_field === 'air' ? 'selected' : ''}>الهوائي</option>
                                    </select>
                                    ${renderExamFeedbackBadge('mag_field')}
                                </td>
                            </tr>
                            <tr>
                                <td><b>4. حَالَةُ المِغْنَاطِيسِ فِي القُطْبَيْنِ (S S):</b></td>
                                <td>
                                    <select class="sci-exam-select ${getExamFieldClass('mag_poles_ss')}" id="exam_mag_poles_ss" onchange="ScienceExamMaster.setExamVal('mag_poles_ss', this.value)">
                                        <option value="">( تجاذب - تنافر )</option>
                                        <option value="repel" ${examAnswers.mag_poles_ss === 'repel' ? 'selected' : ''}>تنافر</option>
                                        <option value="attract" ${examAnswers.mag_poles_ss === 'attract' ? 'selected' : ''}>تجاذب</option>
                                    </select>
                                    ${renderExamFeedbackBadge('mag_poles_ss')}
                                </td>
                            </tr>
                            <tr>
                                <td><b>5. تَتَبَاعَدُ بَرَادَةُ الحَدِيدِ عِنْدَمَا يَكُونُ القُطْبَانِ المُتَقَابِلَانِ:</b></td>
                                <td>
                                    <select class="sci-exam-select ${getExamFieldClass('mag_filings')}" id="exam_mag_filings" onchange="ScienceExamMaster.setExamVal('mag_filings', this.value)">
                                        <option value="">( مختلفان - متماثلان )</option>
                                        <option value="same" ${examAnswers.mag_filings === 'same' ? 'selected' : ''}>متماثلان</option>
                                        <option value="diff" ${examAnswers.mag_filings === 'diff' ? 'selected' : ''}>مختلفان</option>
                                    </select>
                                    ${renderExamFeedbackBadge('mag_filings')}
                                </td>
                            </tr>
                            <tr>
                                <td><b>6. تَزْدَادُ قُوَّةُ جَذْبِ المِغْنَاطِيسِ عِنْدَ:</b></td>
                                <td>
                                    <select class="sci-exam-select ${getExamFieldClass('mag_increases')}" id="exam_mag_increases" onchange="ScienceExamMaster.setExamVal('mag_increases', this.value)">
                                        <option value="">( منتصفه - قطبيه )</option>
                                        <option value="poles" ${examAnswers.mag_increases === 'poles' ? 'selected' : ''}>قطبيه</option>
                                        <option value="middle" ${examAnswers.mag_increases === 'middle' ? 'selected' : ''}>منتصفه</option>
                                    </select>
                                    ${renderExamFeedbackBadge('mag_increases')}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <!-- QUESTION 4: TRUE OR FALSE (5 MARKS) -->
                <div class="sci-exam-section">
                    <div class="sci-exam-q-title">
                        <span>السُّؤَالُ الرَّابِع: ضَعْ عَلَامَةَ (صَحّ ✔️) أَوْ (خَطَأ ❌):</span>
                        <span class="sci-exam-marks">5 دَرَجَات</span>
                    </div>
                    <table class="sci-exam-table">
                        <thead>
                            <tr>
                                <th style="width: 65%;">نَصُّ العِبَارَةِ فِي الدَّفْتَرِ المَدْرَسِيّ</th>
                                <th style="width: 35%;">الإِجَابَةُ (صَحّ / خَطَأ)</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>1. يُعَالَجُ النَّمِرُ البَرِّيُّ الجَرِيحُ بِالتَّخْدِيرِ عَنْ بُعْدٍ لِتَفَادِي خُطُورَتِهِ الفَائِقَةِ.</td>
                                <td>
                                    <select class="sci-exam-select ${getExamFieldClass('tf_1')}" id="exam_tf_1" onchange="ScienceExamMaster.setExamVal('tf_1', this.value)">
                                        <option value="">-- اختاري --</option>
                                        <option value="true" ${examAnswers.tf_1 === 'true' ? 'selected' : ''}>صح ✔️</option>
                                        <option value="false" ${examAnswers.tf_1 === 'false' ? 'selected' : ''}>خطأ ❌</option>
                                    </select>
                                    ${renderExamFeedbackBadge('tf_1')}
                                </td>
                            </tr>
                            <tr>
                                <td>2. المُنْتِجُ فِي السَّلَاسِلِ الغِذَائِيَّةِ هُوَ دَائِمًا حَيَوَانٌ مُفْتَرِسٌ كَالذِّئْبِ.</td>
                                <td>
                                    <select class="sci-exam-select ${getExamFieldClass('tf_2')}" id="exam_tf_2" onchange="ScienceExamMaster.setExamVal('tf_2', this.value)">
                                        <option value="">-- اختاري --</option>
                                        <option value="true" ${examAnswers.tf_2 === 'true' ? 'selected' : ''}>صح ✔️</option>
                                        <option value="false" ${examAnswers.tf_2 === 'false' ? 'selected' : ''}>خطأ ❌</option>
                                    </select>
                                    ${renderExamFeedbackBadge('tf_2')}
                                </td>
                            </tr>
                            <tr>
                                <td>3. يَتَجَاذَبُ القُطْبَانِ المُتَمَاثِلَانِ فِي المِغْنَاطِيسِ (N مَعَ N).</td>
                                <td>
                                    <select class="sci-exam-select ${getExamFieldClass('tf_3')}" id="exam_tf_3" onchange="ScienceExamMaster.setExamVal('tf_3', this.value)">
                                        <option value="">-- اختاري --</option>
                                        <option value="true" ${examAnswers.tf_3 === 'true' ? 'selected' : ''}>صح ✔️</option>
                                        <option value="false" ${examAnswers.tf_3 === 'false' ? 'selected' : ''}>خطأ ❌</option>
                                    </select>
                                    ${renderExamFeedbackBadge('tf_3')}
                                </td>
                            </tr>
                            <tr>
                                <td>4. السَّهْمُ فِي السَّلْسَلَةِ الغِذَائِيَّةِ يَعْنِي: «يُؤْكَلُ مِنْ طَرَف».</td>
                                <td>
                                    <select class="sci-exam-select ${getExamFieldClass('tf_4')}" id="exam_tf_4" onchange="ScienceExamMaster.setExamVal('tf_4', this.value)">
                                        <option value="">-- اختاري --</option>
                                        <option value="true" ${examAnswers.tf_4 === 'true' ? 'selected' : ''}>صح ✔️</option>
                                        <option value="false" ${examAnswers.tf_4 === 'false' ? 'selected' : ''}>خطأ ❌</option>
                                    </select>
                                    ${renderExamFeedbackBadge('tf_4')}
                                </td>
                            </tr>
                            <tr>
                                <td>5. قُوَّةُ المِغْنَاطِيسِ تَكُونُ مَعْدُومَةً فِي المُنْتَصَفِ وَأَقْوَى مَا يُمْكِنُ عِنْدَ القُطْبَيْنِ.</td>
                                <td>
                                    <select class="sci-exam-select ${getExamFieldClass('tf_5')}" id="exam_tf_5" onchange="ScienceExamMaster.setExamVal('tf_5', this.value)">
                                        <option value="">-- اختاري --</option>
                                        <option value="true" ${examAnswers.tf_5 === 'true' ? 'selected' : ''}>صح ✔️</option>
                                        <option value="false" ${examAnswers.tf_5 === 'false' ? 'selected' : ''}>خطأ ❌</option>
                                    </select>
                                    ${renderExamFeedbackBadge('tf_5')}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <!-- TEACHER GRADE CARD -->
                ${renderTeacherGradeCard()}

                <!-- EXAM ACTION TOOLBAR -->
                <div class="sci-exam-toolbar">
                    <button class="sci-btn-pill gold" onclick="ScienceExamMaster.solveExam100()">
                        ✨ حَلُّ وَرَقَةِ الاِمْتِحَانِ بِالكَّامِلِ 100% (نَمُوذَجِيٌّ لِلْمُرَاجَعَة)
                    </button>
                    <button class="sci-btn-pill primary" onclick="ScienceExamMaster.gradeExam()">
                        📝 تَصْحِيحُ الاِمْتِحَانِ وَحِسَابُ الدَّرَجَةِ (20/20)
                    </button>
                    <button class="sci-btn-pill reset" onclick="ScienceExamMaster.resetExam()">
                        🔄 إِعَادَةُ الِاخْتِبَارِ مِنْ جَدِيدٍ
                    </button>
                </div>
            </div>
        `;
    }

    // ── 5. PUBLIC INTERACTIVE METHODS ──────────────────────────────────────
    function setTab(tab) {
        currentTab = tab;
        sound.playChime('click');
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    const CLINIC_CASES = {
        chicken: {
            id: 'chicken',
            name: 'الدَّجَاجُ فِي الدَّجَنَةِ',
            avatarSick: '🐔🤒',
            avatarHealed: '🐔✨💖',
            symptom: 'الدجاج في حظيرة الدجنة يعاني من المرض، ونريد حماية بقية الطيور وعلاجه بسرعة!',
            question: 'ما هي الطريقة الصحيحة لعلاج الدجاج في الدجنة يا دكتورة ميرنا؟',
            options: [
                { text: 'علاج جماعي: وضع الدواء في ماء الشرب أو العلف وعزل المريض', icon: '🥣💧', correct: true, feedback: 'ممتازة وذكية! في الدجنة أعداد كبيرة، فنضع الدواء في مشربية الماء أو العلف للجميع، ونعزل الدجاجة المريضة فوراً لمنع انتشار العدوى!' },
                { text: 'إطلاق سهم مخدر عن بُعد', icon: '🎯', correct: false, feedback: 'الدجاج طيور أليفة لا تحتاج لبندقية تخدير يا ميرنا!' },
                { text: 'إخفاء الدواء في حبة موز', icon: '🍌', correct: false, feedback: 'الدجاج لا يأكل الموز كالقردة، بل يشرب الماء ويأكل الحبوب والعلف!' }
            ],
            examTip: 'في امتحان الغد: الدجاج في الدجنة ⬅️ نكتب: "وضع الدواء في ماء الشرب أو العلف وعزل الطيور المريضة".'
        },
        monkey: {
            id: 'monkey',
            name: 'القِرَدَةُ',
            avatarSick: '🐒🤕',
            avatarHealed: '🐒🍌🎉',
            symptom: 'القرد الصغير يرفض بشدة تناول الدواء المر بيده أو من الطبيب!',
            question: 'ما هي الحيلة الذكية التي نستخدمها لعلاج القرد يا دكتورة ميرنا؟',
            options: [
                { text: 'إخفاء الدواء داخل حبة موز أو فاكهة لذيذة مفضلة', icon: '🍌✨', correct: true, feedback: 'أحسنتِ بذكاء! القردة شديدة الذكاء ولن تأخذ الدواء المر، فالحيلة هي إخفاؤه داخل موزة شهية فيلتهمه وهو سعيد!' },
                { text: 'تخديره عن بعد ببندقية التخدير', icon: '🎯', correct: false, feedback: 'القرد في الحديقة أليف ولا يحتاج تخدير عن بعد!' },
                { text: 'وضع الدواء في مشربية حظيرة كاملة', icon: '🥣', correct: false, feedback: 'القرد حيوان ذكي يعيش منفرداً أو في قفص، ولا يعالج كطيور الدجنة!' }
            ],
            examTip: 'في امتحان الغد: القردة ⬅️ نكتب: "إخفاء الدواء داخل الموز أو الفواكه المفضلة".'
        },
        dog: {
            id: 'dog',
            name: 'الكَلْبُ الأَلِيفُ',
            avatarSick: '🐕🩹',
            avatarHealed: '🐕🦴💖',
            symptom: 'الكلب الأليف يعاني من ألم وحرارة ويحتاج فحصاً طبياً وعناية خاصة!',
            question: 'كيف نتصرف لعلاج الكلب الأليف بطريقة صحيحة يا دكتورة ميرنا؟',
            options: [
                { text: 'نقله للعيادة البيطرية وإعطاؤه الدواء بالفم مع قطعة لحم أو بالحقن', icon: '🏥🥩', correct: true, feedback: 'رائعة! الكلب الأليف حيوان مستأنس مطيع، نأخذه للعيادة البيطرية ونعطيه الدواء مع قطعة لحم شهية أو بالحقنة البيطرية!' },
                { text: 'التخدير عن بعد بسهم مخدر', icon: '🎯', correct: false, feedback: 'الكلب الأليف صديق مطيع لا يحتاج مسدس تخدير!' },
                { text: 'إطلاق النار عليه', icon: '❌', correct: false, feedback: 'الرفق بالحيوان واجب، الكلب صديق يحتاج رعاية وعيادة بيطرية!' }
            ],
            examTip: 'في امتحان الغد: الكلب الأليف ⬅️ نكتب: "نقله للعيادة البيطرية وتناول الدواء بالفم أو الحقن البيطرية".'
        },
        tiger: {
            id: 'tiger',
            name: 'نَمِرٌ بَرِّيٌّ جَرِيحٌ',
            avatarSick: '🐅🩹⚠️',
            avatarHealed: '🐅👑🌟',
            symptom: 'نمر بري مفترس جريح في الغابة، متألم جداً ويزأر بشراسة ويهجم على أي شخص يقترب منه!',
            question: 'كيف نعالجه بأمان تام دون تعريض المعالجين للخطر يا دكتورة ميرنا؟',
            options: [
                { text: 'التَّخْدِيرُ عَنْ بُعْدٍ (ببندقية التخدير) لخطورته ثم نقله للمحمية', icon: '🎯🚑', correct: true, feedback: 'بطلة وشجاعة! نمر ومفترس ومتألم! الاقتراب منه خطر قاتل، الطريقة الصحيحة الوحيدة هي سهم التخدير عن بعد للأمان التام ثم نقله للمحمية وعلاجه!' },
                { text: 'الاقتراب منه ووضع قرص الدواء في فمه باليد', icon: '💊🖐️', correct: false, feedback: 'خطر شديد جداً! النمر مفترس وسيهجم فوراً دفاعاً عن نفسه!' },
                { text: 'وضع الدواء في ماء النهر', icon: '🌊', correct: false, feedback: 'ماء النهر جاري وسيذوب الدواء دون فائدة!' }
            ],
            examTip: 'في امتحان الغد: نمر بري جريح ⬅️ نكتب: "التخدير عن بعد (ببندقية التخدير) لخطورته الشديدة ثم نقله للمحمية وعلاجه".'
        },
        parrot: {
            id: 'parrot',
            name: 'بَبَّغَاءٌ مَنْزِلِيٌّ',
            avatarSick: '🦜🤒',
            avatarHealed: '🦜🌈🎶',
            symptom: 'الببغاء الصغير يرتجف من البرد ويحتاج عناية دقيقة ودفء!',
            question: 'ما هي الطريقة الرقيقة المناسبة لعلاج الببغاء يا دكتورة ميرنا؟',
            options: [
                { text: 'وضع قطرات دواء في الماء أو بالقطارة في المنقار مع تدفئة القفص', icon: '💧🧣', correct: true, feedback: 'حبيبة الملايين! الببغاء طائر رقيق وحساس، نضع قطرات دقيقة بقطارة في منقاره وندفئ قفصه فيتعافى فوراً!' },
                { text: 'سهم تخدير عن بعد', icon: '🎯', correct: false, feedback: 'حذارِ! سهم التخدير قد يقتله لصغر حجمه الرقيق!' },
                { text: 'إعطاؤه عظمة لحم كبيرة', icon: '🦴', correct: false, feedback: 'الببغاء يأكل الحبوب والفواكه ولا يأكل عظام اللحم!' }
            ],
            examTip: 'في امتحان الغد: ببغاء منزلي ⬅️ نكتب: "وضع قطرات الدواء في ماء الشرب أو بالقطارة في المنقار مع تدفئة القفص".'
        }
    };

    function treatAnimal(animalId) {
        sound.playChime('click');
        const c = CLINIC_CASES[animalId];
        if (!c) return;

        closeTreatModal();

        const modal = document.createElement('div');
        modal.id = 'sci-treat-modal-elem';
        modal.className = 'sci-treat-modal';
        modal.innerHTML = `
            <div class="sci-treat-box">
                <div class="sci-treat-header">
                    <h3>🩺 غرفة علاج الحيوانات: ${c.name}</h3>
                    <button class="sci-treat-close-btn" onclick="ScienceExamMaster.closeTreatModal()" title="إغلاق">✕</button>
                </div>

                <div class="sci-treat-patient-card">
                    <div class="sci-treat-patient-avatar" id="treat-avatar-box">
                        ${c.avatarSick}
                    </div>
                    <div>
                        <div style="font-size: 1.25rem; font-weight: 800; color: #ffffff;">${c.name}</div>
                        <p class="sci-treat-symptom-text">${c.symptom}</p>
                    </div>
                </div>

                <h4 class="sci-treat-question">🩺 ${c.question}</h4>

                <div class="sci-treat-tools-list" id="treat-tools-container">
                    ${c.options.map((opt, idx) => `
                        <button class="sci-tool-btn" onclick="ScienceExamMaster.applyAnimalTool('${animalId}', ${idx})">
                            <span style="font-size: 1.6rem;">${opt.icon}</span>
                            <span>${opt.text}</span>
                        </button>
                    `).join('')}
                </div>

                <div id="treat-feedback-area"></div>
            </div>
        `;
        (document.getElementById('view-science-exam') || document.body).appendChild(modal);

        speakText(`عِيَادَةُ الطَّبِيبَةِ مِيرْنَا: ${c.name}. ${c.question}`);
    }

    function applyAnimalTool(animalId, optionIndex) {
        const c = CLINIC_CASES[animalId];
        if (!c) return;
        const opt = c.options[optionIndex];
        const feedbackArea = document.getElementById('treat-feedback-area');
        const avatarBox = document.getElementById('treat-avatar-box');
        const toolsContainer = document.getElementById('treat-tools-container');

        if (opt.correct) {
            sound.playChime('fanfare');
            if (avatarBox) {
                avatarBox.innerHTML = c.avatarHealed;
                avatarBox.classList.add('healed');
            }
            if (toolsContainer) {
                const btns = toolsContainer.querySelectorAll('.sci-tool-btn');
                btns.forEach((b, i) => {
                    b.disabled = true;
                    if (i === optionIndex) b.classList.add('correct');
                });
            }
            if (feedbackArea) {
                feedbackArea.innerHTML = `
                    <div class="sci-treat-result-card">
                        <div style="font-size: 1.15rem; font-weight: 800; color: #34d399; display: flex; align-items: center; gap: 8px;">
                            <span>🎉 أَحْسَنْتِ يَا دُكْتُورَة مِيرْنَا! شُفِيَ الحَيَوَانُ بِنَجَاحٍ!</span>
                        </div>
                        <p style="margin: 8px 0; color: #f0fdf4; font-size: 0.95rem; line-height: 1.6;">${opt.feedback}</p>
                        <div class="sci-treat-tip">
                            ⭐ <b>تذكري في الامتحان غداً:</b><br>${c.examTip}
                        </div>
                        <div style="text-align: center; margin-top: 16px;">
                            <button class="sci-btn-pill gold" onclick="ScienceExamMaster.closeTreatModal()">
                                🌟 مبروك! إغلاق ومتابعة بقية الحيوانات
                            </button>
                        </div>
                    </div>
                `;
            }
            speakText(`عَافَاكِ اللهُ يَا دُكْتُورَة مِيرْنَا! تَمَّ عِلَاجُ ${c.name} بِنَجَاحٍ! ${opt.feedback}`);
        } else {
            sound.playChime('wrong');
            if (feedbackArea) {
                feedbackArea.innerHTML = `
                    <div style="background: rgba(239, 68, 68, 0.2); border: 1.5px solid #f87171; border-radius: 12px; padding: 14px; margin-top: 10px;">
                        <span style="font-weight: 800; color: #fca5a5;">❌ حذارِ يا ميرنا:</span>
                        <p style="margin: 4px 0 0; color: #fee2e2; font-size: 0.92rem;">${opt.feedback}</p>
                        <span style="display: block; margin-top: 6px; color: #fef08a; font-size: 0.88rem; font-weight: 700;">جربي أداة أخرى تناسب هذا الحيوان 🩺</span>
                    </div>
                `;
            }
            speakText(`حَذَارِ يَا مِيرْنَا! ${opt.feedback}. جَرِّبِي أَدَاةً أُخْرَى.`);
        }
    }

    function closeTreatModal() {
        const modal = document.getElementById('sci-treat-modal-elem');
        if (modal) modal.remove();
    }

    function speakAnimal(animalId) {
        const a = ANIMALS.find(x => x.id === animalId);
        if (a) speakText(a.speech);
    }

    function speakClinicAll() {
        sound.playChime('click');
        speakText('عِلَاجُ الحَيَوَانَاتِ: الدَّجَاجُ فِي مَاءِ الشُّرْبِ أَوْ العَلَفِ مَعَ العَزْلِ. القِرَدَةُ فِي حَبَّةِ مَوْزٍ أَوْ قَفَصٍ طِبِّيٍّ. الكَلْبُ فِي العِيَادَةِ البَيْطَرِيَّةِ. النَّمِرُ البَرِّيُّ الجَرِيحُ بِالتَّخْدِيرِ عَنْ بُعْدٍ لِخُطُورَتِهِ. وَالبَبَّغَاءُ بِالقَطَّارَةِ فِي المِنْقَارِ.');
    }

    function selectChain(chainId) {
        selectedChainId = chainId;
        sound.playChime('click');
        render();
    }

    function speakChainRule() {
        sound.playChime('click');
        speakText('اَلسَّلْسَلَةُ الْغِذَائِيَّةُ عَلَى الْيَابِسَةِ تَبْدَأُ دَائِمًا بِمُنْتِجٍ وَهُوَ نَبَاتٌ أَخْضَرُ يَصْنَعُ غِذَاءَهُ بِنَفْسِهِ، ثُمَّ مُسْتَهْلِكٌ أَوَّلُ عَاشِبٌ كَالْأَرْنَبِ، ثُمَّ مُسْتَهْلِكٌ ثَانٍ لَاحِمٌ كَالثَّعْلَبِ، ثُمَّ مُسْتَهْلِكٌ ثَالِثٌ كَالْأَسَدِ. وَالسَّهْمُ يَعْنِي: يُؤْكَلُ مِنْ طَرَف.');
    }

    function simulateEnergyFlow() {
        sound.playChime('fanfare');
        speakText('تَنْتَقِلُ الطَّاقَةُ مِنَ العُشْبِ المُنْتِجِ إِلَى الأَرْنَبِ العَاشِبِ، ثُمَّ إِلَى الثَّعْلَبِ اللّاحِمِ، ثُمَّ إِلَى الأَسَدِ مَلِكِ الغَابَةِ!');
        alert('⚡ سريان طاقة الحياة في السلسلة:\n\nنبات أخضر (منتج يصنع الطاقة) ⟵ يؤكل من طرف الأرنب ⟵ يؤكل من طرف الثعلب ⟵ يؤكل من طرف الأسد!');
    }

    function toggleFieldLines() {
        showFieldLines = !showFieldLines;
        sound.playChime('click');
        render();
    }

    function testItem(itemId) {
        const item = MAGNET_ITEMS.find(x => x.id === itemId);
        if (!item) return;

        testedTrayItems[itemId] = true;
        if (item.isMagnetic) {
            sound.playChime('magnet');
            speakText(`أَحْسَنْتِ! ${item.name} مَصْنُوعٌ مِنَ الحَدِيدِ وَيَنْجَذِبُ لِلْمِغْنَاطِيسِ.`);
        } else {
            sound.playChime('repel');
            speakText(`${item.name} لَا يَنْجَذِبُ لِلْمِغْنَاطِيسِ، لِأَنَّهُ لَيْسَ حَدِيدًا.`);
        }
        render();
    }

    function setPolesMode(mode) {
        magnetPolesMode = mode;
        if (mode === 'repel') {
            sound.playChime('repel');
            speakText('قُطْبَانِ مُتَمَاثِلَانِ، جَنُوبِيٌّ مَعَ جَنُوبِيٍّ، حَالَةُ تَنَافُرٍ، وَتَتَبَاعَدُ بَرَادَةُ الحَدِيدِ.');
        } else {
            sound.playChime('magnet');
            speakText('قُطْبَانِ مُخْتَلِفَانِ، شَمَالِيٌّ مَعَ جَنُوبِيٍّ، حَالَةُ تَجَاذُبٍ شَدِيدٍ.');
        }
        render();
    }

    function speakMagnetRules() {
        sound.playChime('click');
        speakText('قَوَانِينُ المِغْنَاطِيسِ: يَجْذِبُ الحَدِيدَ. قُوَّتُهُ مَعْدُومَةٌ عِنْدَ المُنْتَصَفِ، وَتَزْدَادُ عِنْدَ قُطْبَيْهِ. المِنْطَقَةُ المُحِيطَةُ بِهِ تُسَمَّى الحَقْلَ المِغْنَاطِيسِيَّ. القُطْبَانِ المُتَمَاثِلَانِ يَتَنَافَرَانِ، وَالمُخْتَلِفَانِ يَتَجَاذَبَانِ.');
    }

    function answerQuiz(optionIdx) {
        if (quizAnswered) return;
        quizAnswered = true;
        const q = QUIZ_QUESTIONS[quizIdx];
        if (optionIdx === q.correct) {
            quizScore++;
            sound.playChime('correct');
        } else {
            sound.playChime('wrong');
        }
        render();
    }

    function nextQuiz() {
        if (quizIdx < QUIZ_QUESTIONS.length - 1) {
            quizIdx++;
            quizAnswered = false;
            sound.playChime('click');
            render();
        }
    }

    function finishQuiz() {
        sound.playChime('fanfare');
        setTab('exam');
    }

    function setExamVal(key, val) {
        examAnswers[key] = val;
        // If the exam was already graded, update live so Mirna can fix mistakes and see her grade improve!
        if (examResult) {
            let score = 0;
            Object.keys(EXAM_QUESTIONS_META).forEach(k => {
                if (examAnswers[k] === EXAM_QUESTIONS_META[k].correctVal) score++;
            });
            const wasCorrect = val === EXAM_QUESTIONS_META[key].correctVal;
            examResult = { score, passed: score >= 16 };
            if (wasCorrect) {
                sound.playChime('correct');
            }
            render();
        }
    }

    function solveExam100() {
        sound.playChime('fanfare');
        examAnswers = {
            animal_chicken: 'correct',
            animal_monkey: 'correct',
            animal_dog: 'correct',
            animal_tiger: 'correct',
            animal_parrot: 'correct',
            chain_p: 'correct',
            chain_c1: 'correct',
            chain_c2: 'correct',
            chain_c3: 'correct',
            mag_attracts: 'iron',
            mag_zero: 'middle',
            mag_field: 'magnetic',
            mag_poles_ss: 'repel',
            mag_filings: 'same',
            mag_increases: 'poles',
            tf_1: 'true',
            tf_2: 'false',
            tf_3: 'false',
            tf_4: 'true',
            tf_5: 'true'
        };
        examResult = { score: 20, passed: true };
        speakText('مَاشَاءَ الله! تَمَّ حَلُّ وَرَقَةِ الاِمْتِحَانِ بِالعَلَامَةِ الكَامِلَةِ عِشْرُونَ مِنْ عِشْرِينَ. رَاجِعِي الحُلُولَ النَّمُوذَجِيَّةَ يَا مِيرْنَا.');
        render();

        setTimeout(() => {
            const stamp = document.getElementById('sci-teacher-grade');
            if (stamp) stamp.scrollIntoView({ behavior: 'smooth' });
        }, 150);
    }

    function gradeExam() {
        let score = 0;
        Object.keys(EXAM_QUESTIONS_META).forEach(key => {
            if (examAnswers[key] === EXAM_QUESTIONS_META[key].correctVal) {
                score++;
            }
        });

        examResult = { score, passed: score >= 16 };
        const mistakesCount = 20 - score;

        if (score === 20) {
            sound.playChime('fanfare');
            speakText('أَلْفُ مَبْرُوك يَا بَطَلَةَ العُلُومِ مِيرْنَا! حَصَلْتِ عَلَى الدَّرَجَةِ النِّهَائِيَّةِ عِشْرُونَ مِنْ عِشْرِينَ! كُلُّ الإِجَابَاتِ نَمُوذَجِيَّةٌ وَعِلْمِيَّةٌ دَقِيقَةٌ.');
        } else if (score >= 16) {
            sound.playChime('correct');
            speakText(`مُمْتَازَةٌ يَا مِيرْنَا! حَصَلْتِ عَلَى ${score} مِنْ عِشْرِينَ! لَدَيْكِ ${mistakesCount} ${mistakesCount === 1 ? 'إِجَابَة تَحْتَاجُ تَصْحِيحًا' : 'إِجَابَات تَحْتَاجُ تَصْحِيحًا'}. قُمْنَا بِتَحْدِيدِهَا بِاللَّوْنِ الأَحْمَرِ، رَاجِعِي الإِجَابَاتِ النَّمُوذَجِيَّةَ!`);
        } else {
            sound.playChime('wrong');
            speakText(`حَصَلْتِ عَلَى ${score} مِنْ عِشْرِينَ. لَا تَقْلَقِي يَا مِيرْنَا، حَدَّدْنَا لَكِ الإِجَابَاتِ الخَاطِئَةَ بِالأَحْمَرِ وَكَتَبْنَا الحَلَّ الصَّحِيحَ لِتَحْفَظِيهِ قَبْلَ الغَد!`);
        }

        render();

        // Scroll to teacher stamp
        setTimeout(() => {
            const stamp = document.getElementById('sci-teacher-grade');
            if (stamp) stamp.scrollIntoView({ behavior: 'smooth' });
        }, 150);
    }

    function resetExam() {
        sound.playChime('click');
        examAnswers = {
            animal_chicken: '',
            animal_monkey: '',
            animal_dog: '',
            animal_tiger: '',
            animal_parrot: '',
            chain_p: '',
            chain_c1: '',
            chain_c2: '',
            chain_c3: '',
            mag_attracts: '',
            mag_zero: '',
            mag_field: '',
            mag_poles_ss: '',
            mag_filings: '',
            mag_increases: '',
            tf_1: '',
            tf_2: '',
            tf_3: '',
            tf_4: '',
            tf_5: ''
        };
        examResult = null;
        render();
    }

    function openCertificate() {
        sound.playChime('fanfare');
        const modal = document.createElement('div');
        modal.id = 'sci-cert-modal-elem';
        modal.className = 'sci-cert-modal';
        modal.innerHTML = `
            <div class="sci-cert-container">
                <div class="sci-cert-crown">👑 🏆 🔬</div>
                <div class="sci-cert-title">شَهَادَةُ التَّفَوُّقِ المَلَكِيَّةِ فِي العُلُومِ</div>
                <div class="sci-cert-subtitle">مَمْلَكَةُ العُلُومِ وَالنَّشَاطِ العِلْمِيِّ • مَدْرَسَةُ مَنَاهِلِ الخَيْرَاتِ الاِبْتِدَائِيَّة</div>
                
                <p style="font-size: 1.15rem; color: #475569; margin: 10px 0 4px;">تَمْنَحُ إِدَارَةُ المَدْرَسَةِ بِكُلِّ فَخْرٍ وَاعْتِزَازٍ هَذِهِ الشَّهَادَةَ لِلطَّالِبَةِ النَّابِغَةِ:</p>
                <div class="sci-cert-name">⭐ مِيرْنَا أَحْمَد عَبْد الحَلِيم ⭐</div>
                
                <div class="sci-cert-body">
                    لِتَفَوُّقِهَا البَاهِرِ وَحُصُولِهَا عَلَى الدَّرَجَةِ النِّهَائِيَّةِ المُمْتَازَةِ <b>(20 / 20)</b> فِي اخْتِبَارِ العُلُومِ الشَّامِلِ،
                    وَإِتْقَانِهَا الكَامِلِ لِطُرُقِ عِلَاجِ الحَيَوَانَاتِ، وَبِنَاءِ السَّلَاسِلِ الغِذَائِيَّةِ عَلَى اليَابِسَةِ،
                    وَأَسْرَارِ قُوَّةِ المِغْنَاطِيسِ وَحَقْلِهِ المِغْنَاطِيسِيِّ!
                </div>

                <div class="sci-cert-footer">
                    <div class="sci-cert-sign">
                        <h4>مُعَلِّمُ مَادَّةِ العُلُومِ</h4>
                        <span>أ. أَحْمَد عَبْد الحَلِيم ✍️</span>
                    </div>
                    <div style="font-size: 3rem;">🏅</div>
                    <div class="sci-cert-sign">
                        <h4>مُدِيرُ المَدْرَسَةِ</h4>
                        <span>خَتْمُ التَّفَوُّقِ المَدْرَسِيِّ 💮</span>
                    </div>
                </div>

                <div class="sci-cert-actions">
                    <button class="sci-btn-pill gold" onclick="window.print()">
                        🖨️ طِبَاعَةُ الشَّهَادَةِ (PDF / وَرَقِيّ)
                    </button>
                    <button class="sci-btn-pill secondary" onclick="ScienceExamMaster.closeCertificate()">
                        إِغْلَاقُ الشَّهَادَةِ ❌
                    </button>
                </div>
            </div>
        `;
        (document.getElementById('view-science-exam') || document.body).appendChild(modal);
    }

    function closeCertificate() {
        const modal = document.getElementById('sci-cert-modal-elem');
        if (modal) modal.remove();
    }

    // ── 6. LIFECYCLE ───────────────────────────────────────────────────────
    function init(container, initialTab) {
        domContainer = container || document.getElementById('science-exam-container');
        if (!domContainer) {
            console.error('Science container element not found!');
            return;
        }
        if (initialTab && ['clinic', 'chain', 'magnet', 'quiz', 'exam'].includes(initialTab)) {
            currentTab = initialTab;
        } else {
            currentTab = 'clinic';
        }
        quizIdx = 0;
        quizScore = 0;
        quizAnswered = false;
        render();
    }

    function cleanup() {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        closeCertificate();
        closeTreatModal();
    }

    // ── PUBLIC API EXPORT ──────────────────────────────────────────────────
    return {
        init,
        cleanup,
        setTab,
        treatAnimal,
        applyAnimalTool,
        closeTreatModal,
        speakAnimal,
        speakClinicAll,
        selectChain,
        speakChainRule,
        simulateEnergyFlow,
        toggleFieldLines,
        testItem,
        setPolesMode,
        speakMagnetRules,
        answerQuiz,
        nextQuiz,
        finishQuiz,
        setExamVal,
        solveExam100,
        gradeExam,
        resetExam,
        openCertificate,
        closeCertificate
    };
})();

if (typeof window !== 'undefined') {
    window.ScienceExamMaster = ScienceExamMaster;
}
