/* ==========================================================================
   Mirna Global Academy — Central Curriculum Catalog & Progress Analytics
   (أكاديمية ميرنا العالمية — الكتالوج المركزي للكلّيات والمغامرات ومسار الإتقان)
   Single source of truth for all 8 Faculties, 44 Courses, 6-Stage Grade-3
   Roadmap, Dad's Daily Planner Presets, Search, and Live Mastery Metrics.
   ========================================================================== */

const AcademyCatalog = (function () {
    'use strict';

    const DAD_PLAN_STORAGE_KEY = 'mirna_academy_dad_plan_v1';
    const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

    function toArabicDigits(value) {
        return String(value).replace(/\d/g, d => AR_DIGITS[Number(d)]);
    }

    function normalizeSearchText(str) {
        return String(str || '')
            .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
            .replace(/[أإآ]/g, 'ا')
            .replace(/ة/g, 'ه')
            .replace(/ى/g, 'ي')
            .trim()
            .toLowerCase();
    }

    /* ── THE 8 GRAND FACULTIES (الكلّيات الثماني — ألوان الأكاديميات العالمية الحيّة) ── */
    const FACULTIES = [
        {
            id: 'arabic',
            title: 'كلية اللغة العربية والأدب',
            shortTitle: 'اللغة العربية',
            icon: '📚',
            badge: 'النحو والإملاء والقراءة',
            subtitle: 'مسرح الجملة وحروف الجر، وكالة فك الشيفرات، الإملاء الذكي، الأنشودة، ومملكة لغتي الجميلة.',
            accent: '#059669',
            accentSoft: '#ECFDF5',
            accentInk: '#047857',
            heroGradient: 'linear-gradient(135deg, #047857 0%, #0D9488 54%, #14B8A6 100%)',
            focusLine: 'بناء الطلاقة اللغوية وفهم النحو والقراءة'
        },
        {
            id: 'math',
            title: 'كلية الرياضيات والهندسة',
            shortTitle: 'الرياضيات',
            icon: '🧮',
            badge: 'الحساب والهندسة والوقت',
            subtitle: 'جداول الضرب السحرية، أكاديمية الساعة، مغامرة النور والورق للهندسة، حل المسائل والكسور.',
            accent: '#1D4ED8',
            accentSoft: '#EFF6FF',
            accentInk: '#1E40AF',
            heroGradient: 'linear-gradient(135deg, #1E3A8A 0%, #1D4ED8 54%, #3B82F6 100%)',
            focusLine: 'إتقان الضرب والهندسة والوقت والحساب الذهني'
        },
        {
            id: 'science',
            title: 'كلية العلوم والطبيعة',
            shortTitle: 'العلوم',
            icon: '🌿',
            badge: 'تجارب وكائنات حيّة',
            subtitle: 'مختبر العلوم والمغناطيس والسلاسل الغذائية، ورحلة استكشاف رعاية الحيوانات لصغارها.',
            accent: '#16A34A',
            accentSoft: '#F0FDF4',
            accentInk: '#15803D',
            heroGradient: 'linear-gradient(135deg, #15803D 0%, #16A34A 54%, #22C55E 100%)',
            focusLine: 'منهاج الصف الثالث بالتجارب التفاعلية'
        },
        {
            id: 'logic',
            title: 'كلية الذكاء والمنطق',
            shortTitle: 'الذكاء والمنطق',
            icon: '🧠',
            badge: 'التفكير الاستراتيجي',
            subtitle: 'ألغاز الفرز والمنطق، استوديو البازل، الفسيفساء الهندسية، باني الأشكال وساحة إكس-أو.',
            accent: '#7C3AED',
            accentSoft: '#F5F3FF',
            accentInk: '#5B21B6',
            heroGradient: 'linear-gradient(135deg, #4C1D95 0%, #6D28D9 54%, #8B5CF6 100%)',
            focusLine: 'تنمية التركيز والتخطيط والتفكير البصري'
        },
        {
            id: 'english',
            title: 'كلية اللغة الإنجليزية',
            shortTitle: 'الإنجليزية',
            icon: '🇬🇧',
            badge: 'English Champions',
            subtitle: 'محاكي امتحان الصف الثالث، أبطال الضمائر، كاشف الفاعل، قواعد Is/Are، والامتحان الذهبي.',
            accent: '#0284C7',
            accentSoft: '#F0F9FF',
            accentInk: '#0369A1',
            heroGradient: 'linear-gradient(135deg, #0369A1 0%, #0284C7 54%, #0EA5E9 100%)',
            focusLine: 'قواعد ونطق وتدريبات امتحانية للصف الثالث'
        },
        {
            id: 'french',
            title: 'كلية اللغة الفرنسية',
            shortTitle: 'الفرنسية',
            icon: '🇫🇷',
            badge: 'Le Club de Français',
            subtitle: 'نادي الفرنسية الناطق للوحدات ١ و٢ و٣: أدوات الصف، التعريف بالنفس، الحروف والأرقام.',
            accent: '#E11D48',
            accentSoft: '#FFF1F2',
            accentInk: '#BE123C',
            heroGradient: 'linear-gradient(135deg, #9F1239 0%, #E11D48 54%, #FB7185 100%)',
            focusLine: 'النطق الصحيح والمفردات المدرسية بالصوت'
        },
        {
            id: 'faith',
            title: 'الواحة الإيمانية والقرآن',
            shortTitle: 'القرآن والإيمان',
            icon: '🕌',
            badge: 'تلاوة وسيرة وقيم',
            subtitle: 'رحلة حفظ ١٩ سورة قصيرة بصوت العفاسي، سيرة نبينا محمد ﷺ، وإملاء السور والمسابقات.',
            accent: '#0F766E',
            accentSoft: '#F0FDFA',
            accentInk: '#115E59',
            heroGradient: 'linear-gradient(135deg, #065F46 0%, #0F766E 54%, #10B981 100%)',
            focusLine: 'تلاوة وحفظ القرآن والسيرة النبوية'
        },
        {
            id: 'geography',
            title: 'أطلس العالم العربي',
            shortTitle: 'العالم العربي',
            icon: '🌍',
            badge: 'دول وعواصم وأعلام',
            subtitle: 'جواز سفر ميرنا عبر ١٨ دولة عربية: استكشاف المعالم، تحدي العواصم، وصائدة الأعلام.',
            accent: '#D97706',
            accentSoft: '#FFFBEB',
            accentInk: '#B45309',
            heroGradient: 'linear-gradient(135deg, #B45309 0%, #D97706 54%, #F59E0B 100%)',
            focusLine: 'معرفة أوطاننا وعواصمها وأعلامها'
        }
    ];

    /* ── ALL 44 CURATED ACADEMY COURSES (100% OF EXISTING ACTIVITIES) ────── */
    const COURSES = [
        // ── 1. ARABIC FACULTY (12) ──
        {
            id: 'sentenceTheater',
            faculty: 'arabic',
            tier: 'flagship',
            icon: '🎭',
            title: 'مسرح المخرجة ميرنا (الجملة وحروف الجر)',
            subtitle: '٤ مستويات متدرجة من الفعل والفاعل حتى حروف الجر والاسم المجرور بالكسرة، مع اختبار نظامي شامل من ٢٠ درجة وشهادة.',
            tag: '٤ مستويات + اختبار ٢٠',
            duration: '١٥ د',
            launch: { fn: 'startSentenceTheater', args: [] },
            keywords: 'فعل فاعل مفعول به حرف جر اسم مجرور جملة فعلية مسرح نحو قواعد اعراب كسرة ضمة فتحة'
        },
        {
            id: 'wordDetective',
            faculty: 'arabic',
            tier: 'flagship',
            icon: '🕵️‍♀️',
            title: 'وكالة ميرنا لفك الشيفرات وكنز الكلمات',
            subtitle: 'فهم مفاتيح أسئلة الامتحان (استخرج، علّل، تصاعدياً...)، سلالم المفردات، العدسة، وإضافة كلمات درس الأسبوع.',
            tag: 'إثراء المفردات',
            duration: '١٢ د',
            launch: { fn: 'startWordDetective', args: [] },
            keywords: 'مفردات شيفرات اسئلة امتحان فهم عربي وكالة معاني اضداد'
        },
        {
            id: 'songGarden',
            faculty: 'arabic',
            tier: 'flagship',
            icon: '🌼',
            title: 'حديقة أنشودة الفيحاء',
            subtitle: 'حفظ وترديد أنشودة الفيحاء باللحن الأصلي وجمل مصوّرة، مع تسجيل صوتي يمكنكِ إرساله لبابا.',
            tag: 'استماع وترديد',
            duration: '٨ د',
            launch: { fn: 'startSongGarden', args: [] },
            keywords: 'انشودة الفيحاء نشيد حفظ صوت ترديد تسجيل دمشق'
        },
        {
            id: 'arabicKingdom',
            faculty: 'arabic',
            tier: 'flagship',
            icon: '👑',
            title: 'مملكة لغتي الجميلة (باقة الـ ١٠ مغامرات)',
            subtitle: 'بوابة متكاملة تجمع اللام الشمسية والقمرية، الفعل الماضي، المفرد والجمع، الجمل، القراءة والإملاء.',
            tag: '١٠ مغامرات',
            duration: '٢٠ د',
            launch: { fn: 'loadArabicKingdom', args: [] },
            keywords: 'مملكة لغتي شمسية قمرية مفرد جمع فعل ماضي قراءة املاء'
        },
        {
            id: 'dictation',
            faculty: 'arabic',
            tier: 'core',
            icon: '✍️',
            title: 'خريطة الإملاء الذكي',
            subtitle: 'تدرّج ذكي من السهل للصعب مع نطق صوتي وتحليل للتاءات والهمزات والتنوين.',
            tag: 'إملاء ناطق',
            duration: '١٠ د',
            launch: { fn: 'startDictation', args: [] },
            keywords: 'املاء كتابة تنوين همزة تاء مربوطة د روبو'
        },
        {
            id: 'arabicLab',
            faculty: 'arabic',
            tier: 'core',
            icon: '🧪',
            title: 'مختبر القواعد الذكي',
            subtitle: 'همزة الوصل والقطع، المرادفات والعكوس، وأدوات النصب والجزم بالتصوير البطيء التفاعلي.',
            tag: 'تصوير بطيء',
            duration: '١٢ د',
            launch: { fn: 'startArabicLab', args: [] },
            keywords: 'همزة وصل قطع مرادفات عكوس نصب جزم قواعد مختبر'
        },
        {
            id: 'arabicTenses',
            faculty: 'arabic',
            tier: 'core',
            icon: '⏳',
            title: 'رحلة الماضي والمضارع',
            subtitle: '٦ محطات متدرجة من الأمثلة المصورة حتى تمييز الفعل الماضي والمضارع بلا أي تلميحات.',
            tag: '٦ محطات',
            duration: '١٠ د',
            launch: { fn: 'startArabicTenses', args: [] },
            keywords: 'فعل ماضي مضارع زمن افعال'
        },
        {
            id: 'spotlight',
            faculty: 'arabic',
            tier: 'core',
            icon: '📖',
            title: 'قارئة الأضواء',
            subtitle: 'اقرئي الجمل المضيئة كلمةً كلمة، رتّبيها، وتعرّفي على مفردات جديدة بسلاسة.',
            tag: 'قراءة متدرجة',
            duration: '٨ د',
            launch: { fn: 'startSpotlightReader', args: [] },
            keywords: 'قراءة اضواء جمل ترتيب'
        },
        {
            id: 'wordHunt',
            faculty: 'arabic',
            tier: 'core',
            icon: '🔍',
            title: 'صيد الكلمات في الشبكة',
            subtitle: 'ابحثي عن الكلمات العربية المخفية داخل شبكة الحروف لتقوية التركيز والتهجئة.',
            tag: 'تركيز وتهجئة',
            duration: '٧ د',
            launch: { fn: 'startWordHunt', args: [] },
            keywords: 'صيد كلمات شبكة حروف بحث'
        },
        {
            id: 'listeningQuiz',
            faculty: 'arabic',
            tier: 'exam',
            icon: '🎧',
            title: 'مسابقة الاستماع والقراءة',
            subtitle: 'استمعي بدقة واكتبي ما سمعتِ، واقرئي ورتّبي الجمل لاختبار مهاراتكِ.',
            tag: 'استماع وقراءة',
            duration: '٨ د',
            launch: { fn: 'startListeningQuiz', args: [] },
            keywords: 'استماع قراءة مسابقة اختبار'
        },
        {
            id: 'speedReading',
            faculty: 'arabic',
            tier: 'core',
            icon: '⚡',
            title: 'القارئة السريعة',
            subtitle: 'تدريب لطيف لتسريع التعرّف البصري على الكلمات العربية المشكّلة بطلاقة.',
            tag: 'طلاقة بصرية',
            duration: '٥ د',
            launch: { fn: 'startSpeedReading', args: [] },
            keywords: 'قراءة سريعة طلاقة كلمات'
        },
        {
            id: 'board',
            faculty: 'arabic',
            tier: 'core',
            icon: '🖍️',
            title: 'السبورة السحرية للخط',
            subtitle: 'تتبّعي الحروف واكتبي الكلمات بخط عربي جميل وألوان زاهية بإصبعكِ أو القلم.',
            tag: 'خط وكتابة',
            duration: '٨ د',
            launch: { fn: 'startMagicBoard', args: [] },
            keywords: 'سبورة خط رسم كتابة حروف'
        },

        // ── 2. MATH & GEOMETRY FACULTY (9) ──
        {
            id: 'math',
            faculty: 'math',
            tier: 'flagship',
            icon: '🦋',
            title: 'مملكة جداول الضرب السحرية (١ ← ١٠)',
            subtitle: '١٠ عوالم حيّة مع إيقاع موسيقي هادئ، نجمة الضرب الهندسية، سحر الأصابع لجدول ٩، الفقاعات، والذاكرة.',
            tag: '١٠ عوالم + نجمة',
            duration: '١٥ د',
            launch: { fn: 'loadMathMap', args: [] },
            keywords: 'جداول ضرب رياضيات حساب نجمة اصابع جدول ٩'
        },
        {
            id: 'clock',
            faculty: 'math',
            tier: 'flagship',
            icon: '🕰️',
            title: 'أكاديمية الساعة الذكية',
            subtitle: 'حرّكي العقارب بيدكِ مع ألوان «و / إلّا»، ٦ مستويات لدبلوم الساعة، محطة القطار، والمؤقّت البصري.',
            tag: 'دبلوم الساعة (٦)',
            duration: '١٢ د',
            launch: { fn: 'startClockGame', args: [] },
            keywords: 'ساعة وقت عقارب تايمر دبلوم دقائق'
        },
        {
            id: 'geometryAtelier',
            faculty: 'math',
            tier: 'flagship',
            icon: '🔦',
            title: 'مغامرة النور والورق (الهندسة بالصوت)',
            subtitle: 'تعلّمي الهندسة باللعب واللمس: شعاع النور، طيّ الأوريغامي، مجسّمات 3D، وسبر البطلة ٣٥/٣٥.',
            tag: 'أوريغامي + ٣٥/٣٥',
            duration: '١٥ د',
            launch: { fn: 'startGeometryAtelier', args: [] },
            keywords: 'هندسة نور ورق اوريغامي مستقيم شعاع زاوية مجسمات سبر'
        },
        {
            id: 'geometryLab',
            faculty: 'math',
            tier: 'core',
            icon: '📐',
            title: 'مملكة الهندسة السحرية',
            subtitle: 'المستقيم والشعاع والقطعة المستقيمة والزوايا والمنحنيات — فكرة واحدة مركّزة في كل مهمة.',
            tag: 'خطوط وزوايا',
            duration: '١٢ د',
            launch: { fn: 'startGeometryLab', args: [] },
            keywords: 'هندسة مستقيم قطعة شعاع زاوية منحنى'
        },
        {
            id: 'wordProblems',
            faculty: 'math',
            tier: 'exam',
            icon: '➕',
            title: 'مختبر حل المسائل ثلاثي الأبعاد',
            subtitle: 'مسائل الجمع والطرح بالنماذج البصرية لفهم الكل والجزء والمقارنة مع تحدي الامتحان.',
            tag: 'مسائل كلامية',
            duration: '١٢ د',
            launch: { fn: 'startWordProblems', args: [] },
            keywords: 'مسائل جمع طرح قسمة نماذج كلامية امتحان'
        },
        {
            id: 'placeValue',
            faculty: 'math',
            tier: 'core',
            icon: '🏰',
            title: 'مملكة الخانات والقيمة المكانية',
            subtitle: 'آحاد، عشرات، مئات، وآلاف بالألوان والمكعبات التفاعلية لمنهاج الصف الثالث.',
            tag: 'خانات وألوف',
            duration: '١٠ د',
            launch: { fn: 'startPlaceValueGame', args: [] },
            keywords: 'خانات قيمة مكانية احاد عشرات مئات الوف ارقام'
        },
        {
            id: 'verticalMath',
            faculty: 'math',
            tier: 'core',
            icon: '🔢',
            title: 'الجمع والطرح الرأسي',
            subtitle: 'تدرّبي خطوة بخطوة على الجمع والطرح العمودي مع الاستلاف وإعادة التجميع.',
            tag: 'إعادة تجميع',
            duration: '١٠ د',
            launch: { fn: 'startVerticalMath', args: [] },
            keywords: 'جمع طرح راسي عمودي استلاف حمل'
        },
        {
            id: 'shop',
            faculty: 'math',
            tier: 'core',
            icon: '🛒',
            title: 'دُكّان ميرنا للحساب والنقود',
            subtitle: 'بيعي واشتري واحسبي الثمن والباقي في دكان عملي ممتع للحساب اليومي.',
            tag: 'نقود وباقي',
            duration: '٨ د',
            launch: { fn: 'startMirnasShop', args: [] },
            keywords: 'دكان تسوق نقود باقي حساب بيع شراء'
        },
        {
            id: 'fractions',
            faculty: 'math',
            tier: 'core',
            icon: '🍕',
            title: 'طبّاخة الكسور',
            subtitle: 'افهمي النصف والربع والثلث والأجزاء المتساوية بصرياً عبر تقطيع البيتزا.',
            tag: 'كسور بصرية',
            duration: '٨ د',
            launch: { fn: 'startFractionKitchen', args: [] },
            keywords: 'كسور نصف ربع ثلث بيتزا اجزاء'
        },

        // ── 3. SCIENCE FACULTY (2) ──
        {
            id: 'scienceExam',
            faculty: 'science',
            tier: 'exam',
            icon: '🔬',
            title: 'مختبر العلوم والمغناطيس (امتحان ٢٠/٢٠)',
            subtitle: 'عيادة علاج الحيوانات الخمسة، مصنع السلاسل الغذائية، تجارب أقطاب المغناطيس، وورقة الامتحان.',
            tag: 'امتحان ٢٠/٢٠',
            duration: '١٥ د',
            launch: { fn: 'startScienceExam', args: [] },
            keywords: 'علوم مغناطيس سلسلة غذائية حيوانات علاج امتحان اقطاب'
        },
        {
            id: 'animalCare',
            faculty: 'science',
            tier: 'flagship',
            icon: '🐾',
            title: 'كيف تعتني الحيوانات بصغارها؟',
            subtitle: '٥ محطات استكشافية بأصوات حيوانات حقيقية وبطاقات حقائق وشهادة عالمة الأحياء الصغيرة.',
            tag: '٥ محطات صوتية',
            duration: '١٠ د',
            launch: { fn: 'startAnimalCare', args: [] },
            keywords: 'علوم حيوانات صغار طبيعة طيور كنغر اعشاش'
        },

        // ── 4. LOGIC & PUZZLES FACULTY (9) ──
        {
            id: 'bingoDuel',
            faculty: 'logic',
            tier: 'flagship',
            icon: '🎯',
            title: 'بينغو الأرقام السري أونلاين (B·I·N·G·O · ١–٢٥)',
            subtitle: 'لكل لاعب لوحة سرّية مختلفة (٥×٥ أو ٤×٤)! اختاروا رقماً بالدور وأكملوا ٥ خطوط لإضاءة كلمة BINGO مع العائلة (٢–٤ لاعبين) + اللاسلكي الصوتي 🎙️ وكشف اللوحات بالنهاية!',
            tag: '٢–٤ لاعبين + صوت 🎙️',
            duration: '٨ د',
            launch: { fn: 'startBingoDuel', args: [] },
            keywords: 'بينغو بنغو ارقام سري لوحة سرية خطوط اونلاين بابا ماما ميرنا عائلة العاب جماعية صوت لاسلكي bingo duel 1-25 online family voice walkie'
        },
        {
            id: 'connect4Online',
            faculty: 'logic',
            tier: 'flagship',
            icon: '🔴',
            title: 'أربع كرات في صف أونلاين (Connect 4 مع بابا!)',
            subtitle: 'ادخلا بكتابة نفس رقم الغرفة أو عبر دعوة واتساب! أسقِطا الكرات المضيئة لصنع ٤ متتالية مع اللاسلكي الصوتي الفوري 🎙️ و٣ ألوان للوحة!',
            tag: 'أونلاين + صوت 🎙️',
            duration: '١٠ د',
            launch: { fn: 'startConnect4Online', args: [] },
            keywords: 'أربع كرات اربع كرات في صف كونكت فور كرات اونلاين بابا ميرنا العاب جماعية ذكاء صوت لاسلكي connect 4 connect4 four in a row online voice walkie'
        },
        {
            id: 'snakesLadders',
            faculty: 'logic',
            tier: 'flagship',
            icon: '🪜',
            title: 'السلم والثعبان أونلاين (٢–٤ لاعبين عائلياً!)',
            subtitle: 'العبوا معاً (بابا + ميرنا + ماما حتى ٤ لاعبين!) بنفس رقم الغرفة أو عبر دعوة واتساب مع نرد 3D، لاسلكي صوتي عائلي 🎙️، ورسائل العائلة!',
            tag: '٢–٤ لاعبين + صوت 🎙️',
            duration: '١٢ د',
            launch: { fn: 'startSnakesLadders', args: [] },
            keywords: 'سلم ثعبان سلم وثعبان نرد اونلاين بابا ماما ميرنا عائلة العاب جماعية صوت لاسلكي مكالمة ووكي توكي snakes ladders online dice voice walkie family'
        },
        {
            id: 'tunnelBreaker',
            faculty: 'logic',
            tier: 'flagship',
            icon: '🕳️',
            title: 'مغامرة نفق المكعبات المضيء (Breakout)',
            subtitle: 'صوّبي الكرة عبر الأنفاق الفولاذية المتعرّجة في ٨ لوحات فنية لتفجير شلالات الجواهر بمضاعفة الكرات والقوى السحرية!',
            tag: '٨ أنفاق + قوى خارقة',
            duration: '١٠ د',
            launch: { fn: 'startTunnelBreaker', args: [] },
            keywords: 'نفق مكعبات كرة مضرب متاهة العاب تسلية ذكاء breakout bricks arcade tunnel'
        },
        {
            id: 'potionLab',
            faculty: 'logic',
            tier: 'flagship',
            icon: '🧪',
            title: 'مختبر الجرعات السحرية',
            subtitle: 'افرزي السوائل الملونة في القوارير بذكاء وتخطيط مسبق لتنمية التفكير المنطقي.',
            tag: 'تخطيط وفرز',
            duration: '٨ د',
            launch: { fn: 'startPotionLab', args: [] },
            keywords: 'جرعات قوارير الغاز ذكاء منطق فرز الوان'
        },
        {
            id: 'puzzleStudio',
            faculty: 'logic',
            tier: 'flagship',
            icon: '🧩',
            title: 'استوديو بازل العجائب',
            subtitle: 'ركّبي صور معالم العالم والطبيعة باختيار عدد القطع (٢٠ إلى ١٢٠ قطعة) ومساعدات ذكية.',
            tag: '٢٠ – ١٢٠ قطعة',
            duration: '١٢ د',
            launch: { fn: 'startPuzzleStudio', args: [] },
            keywords: 'بازل تركيب صور عجائب طبيعة معالم'
        },
        {
            id: 'xoArena',
            faculty: 'logic',
            tier: 'core',
            icon: '⭕',
            title: 'ساحة إكس-أو الذكية',
            subtitle: 'تحدّي الروبوت الذكي أو صديقتكِ بالنمط الكلاسيكي أو النمط اللانهائي بلا تعادل.',
            tag: 'استراتيجية',
            duration: '٦ د',
            launch: { fn: 'startXoArena', args: [] },
            keywords: 'اكس او xo روبوت ذكاء استراتيجية'
        },
        {
            id: 'mosaic',
            faculty: 'logic',
            tier: 'core',
            icon: '🎨',
            title: 'الفسيفساء السحرية',
            subtitle: 'طابقي القطع والأنماط الهندسية لكشف اللوحة المخفية بدقة بصرية.',
            tag: 'أنماط بصرية',
            duration: '٧ د',
            launch: { fn: 'startMagicMosaic', args: [] },
            keywords: 'فسيفساء انماط مطابقة ذكاء'
        },
        {
            id: 'builder',
            faculty: 'logic',
            tier: 'core',
            icon: '🤖',
            title: 'باني الأشكال السحري',
            subtitle: 'هندسي الأشكال الهندسية وركّبي الآلي الذكي خطوة بخطوة.',
            tag: 'تركيب أشكال',
            duration: '٧ د',
            launch: { fn: 'startShapeBuilder', args: [] },
            keywords: 'اشكال روبوت تركيب هندسة'
        },

        // ── 5. ENGLISH FACULTY (5) ──
        {
            id: 'english_mnahel',
            faculty: 'english',
            tier: 'flagship',
            icon: '🏫',
            title: 'محاكي امتحان الإنجليزية الشامل (Grade 3)',
            subtitle: 'تدرّبي على الأقسام السبعة كاملة: قصة Joe، الاختيار، التوصيل، أصوات العلة (oo/ou/ea/oa)، والإملاء بالصوت.',
            tag: '٧ أقسام + صوت',
            duration: '١٥ د',
            launch: { fn: 'startEnglishStudio', args: ['mnahel'] },
            keywords: 'english exam mnahel grade 3 vowels dictation انجليزي امتحان'
        },
        {
            id: 'english_pronouns',
            faculty: 'english',
            tier: 'flagship',
            icon: '👑',
            title: 'أبطال الضمائر والملكية (Pronoun Master: I/My, She/Her)',
            subtitle: '٥ مستويات باللعب: إتقان I, you, we, they, he, she, it ثم مستوى أعلى لصفات الملكية (This is her book / your pen) + اختبار ١٦ درجة.',
            tag: '٥ مستويات + اختبار',
            duration: '١٢ د',
            launch: { fn: 'startEnglishStudio', args: ['pronouns'] },
            keywords: 'english pronoun pronouns possessive my your his her its our their he she it they we this is her book your pen ضمائر ملكية انجليزي'
        },
        {
            id: 'english_scanner',
            faculty: 'english',
            tier: 'core',
            icon: '⚡',
            title: 'كاشف الفاعل (Has Got / Have Got)',
            subtitle: 'افحصي الفاعل بذكاء واختاري فريق Has Got أو Have Got بدقة ١٠٠٪.',
            tag: 'Has / Have Got',
            duration: '٨ د',
            launch: { fn: 'startEnglishStudio', args: ['scanner'] },
            keywords: 'english have got has got subject scanner قواعد انجليزي'
        },
        {
            id: 'english_is_are',
            faculty: 'english',
            tier: 'core',
            icon: '🪄',
            title: 'أسرار Is و Are و Am',
            subtitle: 'قاعدة عصا S السحرية لـ Is وأصدقاء الجمع لـ Are وقاعدة There is / There are.',
            tag: 'Is / Are / Am',
            duration: '٨ د',
            launch: { fn: 'startEnglishStudio', args: ['is_are'] },
            keywords: 'english is are am there is there are قواعد انجليزي'
        },
        {
            id: 'english_paper_exam',
            faculty: 'english',
            tier: 'exam',
            icon: '📄',
            title: 'ورقة الامتحان الإنجليزي والشهادة الذهبية',
            subtitle: 'ورقة اختبار مدرسية من ٢٠ درجة تختبر جميع مهارات الإنجليزية مع شهادة ذهبية.',
            tag: 'اختبار ٢٠ درجة',
            duration: '١٢ د',
            launch: { fn: 'startEnglishStudio', args: ['paper_exam'] },
            keywords: 'english paper exam certificate شهادة اختبار انجليزي'
        },

        // ── 6. FRENCH FACULTY (3) ──
        {
            id: 'frenchClub',
            faculty: 'french',
            tier: 'flagship',
            icon: '🥐',
            title: 'نادي اللغة الفرنسية (الوحدات ١، ٢، ٣)',
            subtitle: 'كتاب المدرسة الناطق بالصوت: أدوات الصف، التعريف بالنفس، أدوات التعريف، والشهور.',
            tag: 'الوحدات ١–٣',
            duration: '١٢ د',
            launch: { fn: 'startFrenchClub', args: [] },
            keywords: 'french francais فرنسي نادي وحدات نطق صف شهور'
        },
        {
            id: 'french_letters',
            faculty: 'french',
            tier: 'core',
            icon: '🔤',
            title: 'الأبجدية والنطق الفرنسي',
            subtitle: 'تعرّفي على حروف اللغة الفرنسية ونطقها الصحيح مع أمثلة مصوّرة ناطقة.',
            tag: 'Alphabet',
            duration: '٨ د',
            launch: { fn: 'startFrenchClub', args: ['letters'] },
            keywords: 'french letters alphabet حروف ابجدية فرنسي'
        },
        {
            id: 'french_numbers',
            faculty: 'french',
            tier: 'core',
            icon: '🔢',
            title: 'الأرقام الفرنسية (١ إلى ٢٠)',
            subtitle: 'عدّي واكتبي وانطقي الأرقام الفرنسية من ١ إلى ٢٠ بتمارين تفاعلية ممتعة.',
            tag: '١ ← ٢٠',
            duration: '٨ د',
            launch: { fn: 'startFrenchClub', args: ['numbers'] },
            keywords: 'french numbers ارقام اعداد فرنسي'
        },

        // ── 7. FAITH & QURAN FACULTY (5) ──
        {
            id: 'quranJourney',
            faculty: 'faith',
            tier: 'flagship',
            icon: '📖',
            title: 'رحلة السور القصيرة (١٩ سورة)',
            subtitle: 'احفظي وتلَي ١٩ سورة قصيرة آيةً آية بصوت الشيخ مشاري العفاسي مع الترديد والتسميع.',
            tag: '١٩ سورة • صوت العفاسي',
            duration: '١٢ د',
            launch: { fn: 'startQuranJourney', args: [] },
            keywords: 'قران سور قصيرة حفظ تلاوة العفاسي جزء عم'
        },
        {
            id: 'prophetStory',
            faculty: 'faith',
            tier: 'flagship',
            icon: '🌙',
            title: 'سيرة نبينا محمد ﷺ (١٠ محطات)',
            subtitle: '١٠ محطات مباركة من السيرة النبوية مع قراءة صوتية بشرية واختبار فهم جميل.',
            tag: 'صوت بشري',
            duration: '١٢ د',
            launch: { fn: 'startProphetStory', args: [] },
            keywords: 'سيرة نبوية قصص الانبياء محمد رسول الله دين'
        },
        {
            id: 'quranDictation',
            faculty: 'faith',
            tier: 'core',
            icon: '🌟',
            title: 'إملاء سورة الشرح',
            subtitle: 'تعلّمي آيات سورة الشرح (١–٨) وتدرّبي على إملائها صوتياً وغيباً.',
            tag: '٨ آيات',
            duration: '٨ د',
            launch: { fn: 'startQuranDictation', args: ['alsharh'] },
            keywords: 'قران املاء سورة الشرح حفظ'
        },
        {
            id: 'quranAlaq',
            faculty: 'faith',
            tier: 'core',
            icon: '☽',
            title: 'إملاء سورة العلق',
            subtitle: 'تعلّمي الآيات ١–٥ من سورة العلق وتدرّبي على كتابتها وإملائها بإتقان.',
            tag: '٥ آيات',
            duration: '٨ د',
            launch: { fn: 'startQuranDictation', args: ['alalaq'] },
            keywords: 'قران املاء سورة العلق اقرأ'
        },
        {
            id: 'islamic',
            faculty: 'faith',
            tier: 'core',
            icon: '🕌',
            title: 'رحلة ميرنا الإيمانية',
            subtitle: 'مسابقة شيّقة في الأخلاق الإسلامية والآداب اليومية والمعلومات الدينية.',
            tag: 'أخلاق وقيم',
            duration: '٨ د',
            launch: { fn: 'startIslamicQuiz', args: [] },
            keywords: 'دين اسلامي اخلاق مسابقة ايمانية'
        },

        // ── 8. ARAB WORLD ATLAS FACULTY (3) ──
        {
            id: 'arabWorld',
            faculty: 'geography',
            tier: 'flagship',
            icon: '🗺️',
            title: 'أطلس وجواز سفر العالم العربي',
            subtitle: 'استكشفي ١٨ دولة عربية وعواصمها وأعلامها وأشهر معالمها واختمي جواز سفركِ.',
            tag: '١٨ دولة عربية',
            duration: '١٢ د',
            launch: { fn: 'startArabWorld', args: [] },
            keywords: 'اطلس عالم عربي دول جواز سفر جغرافيا خريطة معالم'
        },
        {
            id: 'arabWorld_capitals',
            faculty: 'geography',
            tier: 'core',
            icon: '🏛️',
            title: 'تحدي العواصم العربية',
            subtitle: 'تعرّفي على عواصم الدول العربية من دمشق والقدس حتى الرباط ومسقط واجمعي النجوم.',
            tag: 'تحدي العواصم',
            duration: '٧ د',
            launch: { fn: 'startArabWorld', args: ['capitals'] },
            keywords: 'عواصم دمشق القدس القاهرة جغرافيا عالم عربي'
        },
        {
            id: 'arabWorld_flags',
            faculty: 'geography',
            tier: 'core',
            icon: '🚩',
            title: 'صائدة الأعلام العربية',
            subtitle: 'ميّزي أعلام الدول العربية بدقة وتعرّفي على رموزها وألوانها الوطنية.',
            tag: 'أعلام الدول',
            duration: '٧ د',
            launch: { fn: 'startArabWorld', args: ['flags'] },
            keywords: 'اعلام دول عربية رايات جغرافيا'
        }
    ];

    /* ── GRADE-3 MASTERY ROADMAP (مسار الصف الثالث الاستكشافي) ────────────── */
    const ROADMAP_STAGES = [
        {
            id: 'rm_theater',
            courseId: 'sentenceTheater',
            step: 1,
            icon: '🎭',
            faculty: 'arabic',
            title: 'مسرح الجملة الفعلية وحروف الجر',
            goal: 'إتقان الفعل والفاعل والمفعول به وحروف الجر والاسم المجرور + الاختبار الشامل (٢٠/٢٠).'
        },
        {
            id: 'rm_detective',
            courseId: 'wordDetective',
            step: 2,
            icon: '🕵️‍♀️',
            faculty: 'arabic',
            title: 'وكالة فك الشيفرات وإثراء المفردات',
            goal: 'فهم صيغ أسئلة الامتحان وتوسيع حصيلة ميرنا الفصيحة عبر سلالم الكلمات والعدسة.'
        },
        {
            id: 'rm_mult',
            courseId: 'math',
            step: 3,
            icon: '🦋',
            faculty: 'math',
            title: 'مملكة جداول الضرب السحرية (١ ← ١٠)',
            goal: 'إتقان الجداول العشرة كاملة عبر العوالم الموسيقية ونجمة الضرب وسحر الأصابع.'
        },
        {
            id: 'rm_clock',
            courseId: 'clock',
            step: 4,
            icon: '🕰️',
            faculty: 'math',
            title: 'أكاديمية الساعة الذكية',
            goal: 'قراءة الساعة العقربية والرقمية بدقة (و / إلّا / ربع / نصف) ونيل دبلوم الساعة.'
        },
        {
            id: 'rm_geo',
            courseId: 'geometryAtelier',
            step: 5,
            icon: '🔦',
            faculty: 'math',
            title: 'مغامرة النور والورق (الهندسة)',
            goal: 'حبّ الهندسة باللمس والأوريغامي وفهم المستقيمات والزوايا والمجسّمات (٣٥/٣٥).'
        },
        {
            id: 'rm_quran',
            courseId: 'quranJourney',
            step: 6,
            icon: '📖',
            faculty: 'faith',
            title: 'رحلة السور القصيرة (١٩ سورة)',
            goal: 'الاستماع المتقن وحفظ السور القصيرة آيةً آية بصوت الشيخ مشاري العفاسي.'
        }
    ];

    /* ── DAD'S DAILY PLANNER PRESETS (باقات خطة بابا الجاهزة) ─────────────── */
    const DAD_PLAN_PRESETS = [
        {
            id: 'balanced_day',
            icon: '🌟',
            title: 'يوم متوازن وممتع',
            desc: 'جملة عربية + جداول ضرب + حفظ سورة قصيرة',
            courseIds: ['sentenceTheater', 'math', 'quranJourney'],
            note: 'يوم جميل ومتوازن يا بطلتي ميرنا — خذي وقتكِ واستمتعي بكل خطوة!'
        },
        {
            id: 'arabic_boost',
            icon: '📚',
            title: 'باقة إتقان العربية',
            desc: 'مسرح الجملة وحروف الجر + وكالة المفردات + أنشودة الفيحاء',
            courseIds: ['sentenceTheater', 'wordDetective', 'songGarden'],
            note: 'اليوم نحتفل بجمال لغتنا العربية — كل كلمة جديدة تجعلكِ أذكى وأقوى!'
        },
        {
            id: 'math_genius',
            icon: '🧮',
            title: 'باقة عبقرية الرياضيات',
            desc: 'جداول الضرب السحرية + أكاديمية الساعة + هندسة النور والورق',
            courseIds: ['math', 'clock', 'geometryAtelier'],
            note: 'عقل ميرنا الرياضي يلمع اليوم — هيا نلعب مع الأرقام والساعة والأشكال!'
        },
        {
            id: 'exam_prep',
            icon: '🏆',
            title: 'معسكر المراجعة والامتحان',
            desc: 'اختبار الجملة (٢٠) + مختبر العلوم (٢٠) + محاكي الإنجليزية',
            courseIds: ['sentenceTheater', 'scienceExam', 'english_mnahel'],
            note: 'مراجعة هادئة وذكية خطوة بخطوة — أنا فخور جداً باجتهادكِ يا ميرنا!'
        }
    ];

    /* ── PURE QUERY, FILTER & PROGRESS ANALYTICS HELPERS ─────────────────── */
    function getFaculty(facultyId) {
        return FACULTIES.find(f => f.id === facultyId) || null;
    }

    function getCourse(courseId) {
        return COURSES.find(c => c.id === courseId) || null;
    }

    function getFacultyCourses(facultyId, tierFilter = 'all') {
        return COURSES.filter(c => {
            if (facultyId && facultyId !== 'all' && c.faculty !== facultyId) return false;
            if (tierFilter && tierFilter !== 'all' && c.tier !== tierFilter) return false;
            return true;
        });
    }

    function searchCourses(rawQuery) {
        const q = normalizeSearchText(rawQuery);
        if (!q) return [];
        const tokens = q.split(/\s+/).filter(Boolean);
        return COURSES.filter(course => {
            const fac = getFaculty(course.faculty);
            const hay = normalizeSearchText([
                course.title,
                course.subtitle,
                course.tag,
                course.keywords,
                fac ? fac.title : '',
                fac ? fac.shortTitle : ''
            ].join(' '));
            return tokens.every(tok => hay.includes(tok));
        });
    }

    function getTodayDateKey(nowDate) {
        const d = nowDate instanceof Date ? nowDate : new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    function cleanDadPlan(raw, todayKey) {
        const today = todayKey || getTodayDateKey();
        const validIds = new Set(COURSES.map(c => c.id));
        const defaultIds = ['sentenceTheater', 'math', 'geometryAtelier'];
        const base = {
            courseIds: defaultIds.slice(),
            completedIds: [],
            dateKey: today,
            note: 'اخترنا لكِ اليوم ٣ مغامرات ممتعة يا ميرنا — ابدئي بأي واحدة تحبينها!'
        };
        if (!raw || typeof raw !== 'object') return base;

        if (Array.isArray(raw.courseIds)) {
            const cleaned = [];
            for (const id of raw.courseIds) {
                if (typeof id === 'string' && validIds.has(id) && !cleaned.includes(id)) {
                    cleaned.push(id);
                }
                if (cleaned.length >= 5) break;
            }
            if (cleaned.length > 0) base.courseIds = cleaned;
        }

        if (raw.dateKey === today && Array.isArray(raw.completedIds)) {
            const set = new Set(base.courseIds);
            base.completedIds = [...new Set(raw.completedIds.filter(id => set.has(id)))];
        } else {
            base.completedIds = [];
        }

        if (typeof raw.note === 'string') {
            base.note = raw.note.trim().slice(0, 180);
        }
        return base;
    }

    function safeReadJson(storageLike, key) {
        try {
            if (!storageLike || typeof storageLike.getItem !== 'function') return null;
            const raw = storageLike.getItem(key);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function computeLiveAcademyMetrics(storageLike) {
        const st = storageLike || (typeof localStorage !== 'undefined' ? localStorage : null);

        // 1. Sentence Theater v2
        const theater = safeReadJson(st, 'mirna_sentence_theater_v2') || {};
        const theaterBestExam = Math.max(0, Math.min(20, Number(theater.bestExam) || 0));
        const theaterLevelsDone =
            (Number(theater.level1Done) || 0) +
            (Number(theater.level2Done) || 0) +
            (Number(theater.level3Done) || 0) +
            (Number(theater.level4Done) || 0);
        const theaterPct = Math.min(100, Math.round(((theaterBestExam / 20) * 50) + ((Math.min(58, theaterLevelsDone) / 58) * 50)));
        const authoredStories = Array.isArray(theater.authoredStories)
            ? theater.authoredStories.filter(s => s && typeof s.sentence === 'string').slice(0, 12)
            : [];

        // 2. Word Detective v1
        const wd = safeReadJson(st, 'mirna_word_detective_v1') || {};
        const wdCount =
            (wd.solvedCodes && typeof wd.solvedCodes === 'object' ? Object.keys(wd.solvedCodes).length : 0) +
            (wd.solvedLadders && typeof wd.solvedLadders === 'object' ? Object.keys(wd.solvedLadders).length : 0) +
            (wd.solvedWebs && typeof wd.solvedWebs === 'object' ? Object.keys(wd.solvedWebs).length : 0) +
            (wd.solvedStories && typeof wd.solvedStories === 'object' ? Object.keys(wd.solvedStories).length : 0);
        const wdPct = Math.min(100, Math.round((wdCount / 22) * 100));

        // 3. Multiplication Studio v2
        const mult = safeReadJson(st, 'mirna_multiplication_studio_v2') || safeReadJson(st, 'mirna_multiplication_3d_v1') || {};
        const multMastered = mult.masteredTables && typeof mult.masteredTables === 'object'
            ? Object.values(mult.masteredTables).filter(Boolean).length
            : (Array.isArray(mult.mastered) ? mult.mastered.length : 0);
        const multPct = Math.min(100, Math.round((Math.min(10, multMastered) / 10) * 100));

        // 4. Smart Clock Studio
        const clk = safeReadJson(st, 'mirna_clock_studio_v1') || {};
        const clkLevels = clk.diploma && typeof clk.diploma === 'object'
            ? Object.values(clk.diploma).filter(v => Number(v) >= 4 || v === true).length
            : (Number(clk.levelsMastered) || 0);
        const clkPct = Math.min(100, Math.round((Math.min(6, clkLevels) / 6) * 100));

        // 5. Geometry Origami Atelier
        const geo = safeReadJson(st, 'mirna_geometry_atelier_v1') || {};
        const geoExam = Math.max(0, Math.min(35, Number(geo.bestExamScore) || 0));
        const geoStations = geo.completedStations && typeof geo.completedStations === 'object'
            ? Object.values(geo.completedStations).filter(Boolean).length
            : 0;
        const geoPct = Math.min(100, Math.round(((geoExam / 35) * 60) + ((Math.min(5, geoStations) / 5) * 40)));

        // 6. Quran Journey
        const quran = safeReadJson(st, 'mirna_quran_journey_v1') || safeReadJson(st, 'quran_journey_progress') || {};
        const quranSurahs = quran.completedSurahs && typeof quran.completedSurahs === 'object'
            ? Object.values(quran.completedSurahs).filter(Boolean).length
            : (Array.isArray(quran.completed) ? quran.completed.length : 0);
        const quranPct = Math.min(100, Math.round((Math.min(19, quranSurahs) / 19) * 100));

        const stageProgress = {
            sentenceTheater: { pct: theaterPct, badge: theaterBestExam > 0 ? `الاختبار: ${toArabicDigits(theaterBestExam)} / ٢٠` : 'جاهز للبداية' },
            wordDetective:   { pct: wdPct,      badge: wdCount > 0 ? `${toArabicDigits(wdCount)} مهمّة منجزة` : 'جاهز للبداية' },
            math:            { pct: multPct,    badge: multMastered > 0 ? `${toArabicDigits(multMastered)} / ١٠ جداول` : 'جاهز للبداية' },
            clock:           { pct: clkPct,     badge: clkLevels > 0 ? `${toArabicDigits(clkLevels)} / ٦ مستويات` : 'جاهز للبداية' },
            geometryAtelier: { pct: geoPct,     badge: geoExam > 0 ? `السبر: ${toArabicDigits(geoExam)} / ٣٥` : 'جاهز للبداية' },
            quranJourney:    { pct: quranPct,   badge: quranSurahs > 0 ? `${toArabicDigits(quranSurahs)} / ١٩ سورة` : '١٩ سورة قصيرة' }
        };

        const diplomas = [
            {
                id: 'dip_theater',
                icon: '🎭',
                title: 'شهادة الجملة الفعلية وحروف الجر',
                status: theaterBestExam >= 15 ? `مُحقَّقة (${toArabicDigits(theaterBestExam)} / ٢٠)` : `الأعلى: ${toArabicDigits(theaterBestExam)} / ٢٠`,
                earned: theaterBestExam >= 15,
                courseId: 'sentenceTheater'
            },
            {
                id: 'dip_clock',
                icon: '🕰️',
                title: 'دبلوم أكاديمية الساعة الذكية',
                status: clkLevels >= 6 ? 'مُحقَّق بالكامل 🏆' : `${toArabicDigits(clkLevels)} مِنْ ٦ مستويات`,
                earned: clkLevels >= 6,
                courseId: 'clock'
            },
            {
                id: 'dip_mult',
                icon: '🦋',
                title: 'وسام عوالم جداول الضرب العشرة',
                status: multMastered >= 10 ? '١٠ / ١٠ جداول 🏆' : `${toArabicDigits(multMastered)} مِنْ ١٠ جداول`,
                earned: multMastered >= 10,
                courseId: 'math'
            },
            {
                id: 'dip_geo',
                icon: '🔦',
                title: 'وسام معمارية النور والورق (٣٥/٣٥)',
                status: geoExam >= 30 ? `مُحقَّق (${toArabicDigits(geoExam)} / ٣٥)` : `الأعلى: ${toArabicDigits(geoExam)} / ٣٥`,
                earned: geoExam >= 30,
                courseId: 'geometryAtelier'
            }
        ];

        return {
            stageProgress,
            diplomas,
            authoredStories,
            earnedDiplomasCount: diplomas.filter(d => d.earned).length
        };
    }

    const api = {
        DAD_PLAN_STORAGE_KEY,
        FACULTIES,
        COURSES,
        ROADMAP_STAGES,
        DAD_PLAN_PRESETS,
        toArabicDigits,
        normalizeSearchText,
        getFaculty,
        getCourse,
        getFacultyCourses,
        searchCourses,
        getTodayDateKey,
        cleanDadPlan,
        computeLiveAcademyMetrics
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    return api;
})();
