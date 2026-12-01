// ==========================================================================
// ARAB WORLD EXPLORER — جَوَاز سَفَرِ مِيرْنَا فِي العَالَمِ العَرَبِيّ
// Comprehensive Interactive Learning Module for Arab Countries, Capitals & Flags
// Features:
// 1. 🛂 أطلس وجواز سفر المسافرة ميرنا (١٨ دولة عربية مع أختام رسمية)
// 2. 🎯 تحدي العواصم التفاعلي
// 3. 🚩 صائدة الأعلام العربية
// 4. ✈️ رحلة طائرة ميرنا (التحدي الشامل والمختلط)
// ==========================================================================

const ArabWorldExplorer = (() => {
    const STORAGE_KEY = 'mirnaArabWorldProgressV1';

    // ── 1. SVG FLAG GENERATORS (Ultra-Crisp, Fast, Offline Vectors) ────────
    const FLAGS = {
        palestine: `<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
            <rect width="900" height="200" y="0" fill="#000000"/>
            <rect width="900" height="200" y="200" fill="#ffffff"/>
            <rect width="900" height="200" y="400" fill="#007a3d"/>
            <polygon points="900,0 900,600 450,300" fill="#d62612"/>
        </svg>`,
        egypt: `<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
            <rect width="900" height="200" y="0" fill="#c8102e"/>
            <rect width="900" height="200" y="200" fill="#ffffff"/>
            <rect width="900" height="200" y="400" fill="#000000"/>
            <!-- Eagle of Saladin -->
            <path d="M450 240 c-20 0 -35 15 -35 40 c0 30 15 50 35 70 c20 -20 35 -40 35 -70 c0 -25 -15 -40 -35 -40 z" fill="#c69214"/>
            <path d="M410 270 l80 0 l-15 45 l-50 0 z" fill="#b3810f"/>
            <circle cx="450" cy="235" r="9" fill="#c69214"/>
        </svg>`,
        saudi: `<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
            <rect width="900" height="600" fill="#006c35"/>
            <!-- Stylized Shahada / Calligraphy block & Sword -->
            <rect x="250" y="220" width="400" height="80" rx="10" fill="rgba(255,255,255,0.15)"/>
            <text x="450" y="275" font-family="'Amiri', 'Cairo', serif" font-size="44" font-weight="bold" fill="#ffffff" text-anchor="middle">لا إله إلا الله محمد رسول الله</text>
            <!-- Sword -->
            <path d="M300 340 h300 l-10 6 h-280 l-10 -6 z" fill="#ffffff"/>
            <polygon points="290,340 310,332 310,348" fill="#ffffff"/>
            <rect x="580" y="334" width="30" height="12" rx="3" fill="#ffffff"/>
        </svg>`,
        jordan: `<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
            <rect width="900" height="200" y="0" fill="#000000"/>
            <rect width="900" height="200" y="200" fill="#ffffff"/>
            <rect width="900" height="200" y="400" fill="#007a3d"/>
            <polygon points="900,0 900,600 450,300" fill="#ce1126"/>
            <!-- 7-pointed star -->
            <polygon points="750,270 756,290 776,285 765,302 780,316 759,315 750,335 741,315 720,316 735,302 724,285 744,290" fill="#ffffff"/>
        </svg>`,
        uae: `<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
            <rect width="675" height="200" x="0" y="0" fill="#00732f"/>
            <rect width="675" height="200" x="0" y="200" fill="#ffffff"/>
            <rect width="675" height="200" x="0" y="400" fill="#000000"/>
            <rect width="225" height="600" x="675" y="0" fill="#ff0000"/>
        </svg>`,
        morocco: `<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
            <rect width="900" height="600" fill="#c1272d"/>
            <!-- Green 5-pointed star -->
            <polygon points="450,180 488,300 390,225 510,225 412,300" fill="none" stroke="#006233" stroke-width="16" stroke-linejoin="miter"/>
        </svg>`,
        syria: `<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
            <rect width="900" height="200" y="0" fill="#ce1126"/>
            <rect width="900" height="200" y="200" fill="#ffffff"/>
            <rect width="900" height="200" y="400" fill="#000000"/>
            <!-- 2 Green Stars -->
            <polygon points="350,260 362,295 400,295 370,316 380,350 350,330 320,350 330,316 300,295 338,295" fill="#007a3d"/>
            <polygon points="550,260 562,295 600,295 570,316 580,350 550,330 520,350 530,316 500,295 538,295" fill="#007a3d"/>
        </svg>`,
        iraq: `<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
            <rect width="900" height="200" y="0" fill="#ce1126"/>
            <rect width="900" height="200" y="200" fill="#ffffff"/>
            <rect width="900" height="200" y="400" fill="#000000"/>
            <text x="450" y="325" font-family="'Cairo', serif" font-size="64" font-weight="900" fill="#007a3d" text-anchor="middle">الله ۞ أكبر</text>
        </svg>`,
        lebanon: `<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
            <rect width="900" height="150" y="0" fill="#ed1c24"/>
            <rect width="900" height="300" y="150" fill="#ffffff"/>
            <rect width="900" height="150" y="450" fill="#ed1c24"/>
            <!-- Green Cedar Tree -->
            <path d="M450 180 L490 250 L470 250 L515 320 L485 320 L535 400 L465 400 L465 425 L435 425 L435 400 L365 400 L415 320 L385 320 L430 250 L410 250 Z" fill="#008000"/>
        </svg>`,
        algeria: `<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
            <rect width="450" height="600" x="0" y="0" fill="#ffffff"/>
            <rect width="450" height="600" x="450" y="0" fill="#006233"/>
            <!-- Red Crescent and Star in center -->
            <circle cx="450" cy="300" r="120" fill="#d21034"/>
            <circle cx="485" cy="300" r="95" fill="#ffffff"/>
            <polygon points="490,260 500,290 530,290 505,308 515,338 490,320 465,338 475,308 450,290 480,290" fill="#d21034"/>
        </svg>`,
        qatar: `<svg viewBox="0 0 900 500" xmlns="http://www.w3.org/2000/svg">
            <rect width="900" height="500" fill="#8d1b3d"/>
            <polygon points="0,0 270,0 
                320,28 270,56 320,84 270,112 320,140 270,168 320,196 270,224 320,252 270,280 
                320,308 270,336 320,364 270,392 320,420 270,448 320,476 270,500 0,500" fill="#ffffff"/>
        </svg>`,
        kuwait: `<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
            <rect width="900" height="200" y="0" fill="#007a3d"/>
            <rect width="900" height="200" y="200" fill="#ffffff"/>
            <rect width="900" height="200" y="400" fill="#ce1126"/>
            <!-- Black Trapezoid on Right (Arab hoist) -->
            <polygon points="900,0 900,600 675,400 675,200" fill="#000000"/>
        </svg>`,
        oman: `<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
            <rect width="675" height="200" x="0" y="0" fill="#ffffff"/>
            <rect width="675" height="200" x="0" y="200" fill="#db161e"/>
            <rect width="675" height="200" x="0" y="400" fill="#008000"/>
            <rect width="225" height="600" x="675" y="0" fill="#db161e"/>
            <!-- White Emblem (Crossed swords & Khanjar) -->
            <circle cx="787" cy="100" r="40" fill="none" stroke="#ffffff" stroke-width="5"/>
            <line x1="755" y1="70" x2="820" y2="130" stroke="#ffffff" stroke-width="6"/>
            <line x1="820" y1="70" x2="755" y2="130" stroke="#ffffff" stroke-width="6"/>
        </svg>`,
        tunisia: `<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
            <rect width="900" height="600" fill="#e70013"/>
            <circle cx="450" cy="300" r="140" fill="#ffffff"/>
            <circle cx="450" cy="300" r="105" fill="#e70013"/>
            <circle cx="480" cy="300" r="85" fill="#ffffff"/>
            <polygon points="465,265 475,290 500,290 480,305 488,330 465,315 442,330 450,305 430,290 455,290" fill="#e70013"/>
        </svg>`,
        sudan: `<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
            <rect width="900" height="200" y="0" fill="#d21034"/>
            <rect width="900" height="200" y="200" fill="#ffffff"/>
            <rect width="900" height="200" y="400" fill="#000000"/>
            <polygon points="900,0 900,600 550,300" fill="#007236"/>
        </svg>`,
        bahrain: `<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
            <rect width="900" height="600" fill="#ce1126"/>
            <polygon points="900,0 660,0 
                560,60 660,120 560,180 660,240 560,300 660,360 560,420 660,480 560,540 660,600 900,600" fill="#ffffff"/>
        </svg>`,
        yemen: `<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
            <rect width="900" height="200" y="0" fill="#ce1126"/>
            <rect width="900" height="200" y="200" fill="#ffffff"/>
            <rect width="900" height="200" y="400" fill="#000000"/>
        </svg>`,
        libya: `<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
            <rect width="900" height="150" y="0" fill="#e70013"/>
            <rect width="900" height="300" y="150" fill="#000000"/>
            <rect width="900" height="150" y="450" fill="#239e46"/>
            <!-- White Crescent & Star -->
            <circle cx="445" cy="300" r="75" fill="#ffffff"/>
            <circle cx="465" cy="300" r="62" fill="#000000"/>
            <polygon points="480,270 488,290 510,290 492,302 498,322 480,310 462,322 468,302 450,290 472,290" fill="#ffffff"/>
        </svg>`
    };

    // ── 2. DATA: 18 KEY ARAB COUNTRIES ─────────────────────────────
    const COUNTRIES = [
        {
            id: 'palestine',
            name: 'فلسطين',
            fullName: 'دولة فلسطين الحبيبة',
            capital: 'القُدْس الشَّرِيف',
            capitalPlain: 'القدس',
            region: 'sham',
            regionLabel: 'بلاد الشام والعراق',
            flagEmoji: '🇵🇸',
            flagSvg: FLAGS.palestine,
            flagDesc: 'ألوان الوحدة العربية: الأسود، الأبيض، والأخضر، يعلوها المثلث الأحمر.',
            landmark: 'المسجد الأقصى وقبة الصخرة المشرفة، وكنيسة القيامة، وأسوار القدس العتيقة.',
            currency: 'الدينار الأردني والشيكل',
            funFact: 'مدينة القدس من أقدم مدن العالم، والمسجد الأقصى هو أولى القبلتين وثالث الحرمين الشريفين!',
            spokenIntro: 'فلسطين الحبيبة، عاصمتها الأبدية القدس الشريف، وفيها المسجد الأقصى وقبة الصخرة.'
        },
        {
            id: 'egypt',
            name: 'مصر',
            fullName: 'جمهورية مصر العربية',
            capital: 'القَاهِرَة',
            capitalPlain: 'القاهرة',
            region: 'nile',
            regionLabel: 'حوض وادي النيل',
            flagEmoji: '🇪🇬',
            flagSvg: FLAGS.egypt,
            flagDesc: 'ثلاثة أشرطة بالأحمر والأبيض والأسود يتوسطها نسر صلاح الدين الذهبي الشامخ.',
            landmark: 'أهرامات الجيزة، تمثال أبو الهول، نهر النيل أطول أنهار العالم، والجامع الأزهر.',
            currency: 'الجنيه المصري',
            funFact: 'القاهرة تُلقب بـ "مدينة الألف مئذنة" لكثرة مساجدها التاريخية العريقة!',
            spokenIntro: 'جمهورية مصر العربية، عاصمتها القاهرة، ومن أشهر معالمها أهرامات الجيزة ونهر النيل العظيم.'
        },
        {
            id: 'saudi',
            name: 'المملكة العربية السعودية',
            fullName: 'المملكة العربية السعودية',
            capital: 'الرِّيَاض',
            capitalPlain: 'الرياض',
            region: 'gulf',
            regionLabel: 'الخليج وشبه الجزيرة العربية',
            flagEmoji: '🇸🇦',
            flagSvg: FLAGS.saudi,
            flagDesc: 'راية خضراء نضرة مطرزة بكلمة التوحيد الخالدة وأسفلها سيف العدل والحق.',
            landmark: 'المسجد الحرام والكعبة المشرفة في مكة المكرمة، والمسجد النبوي الشريف في المدينة المنورة.',
            currency: 'الريال السعودي',
            funFact: 'مهبط الوحي وقبلة المسلمين في كل صلاة، وتضم برج المملكة وبرج الفيصلية الحديثين!',
            spokenIntro: 'المملكة العربية السعودية، عاصمتها الرياض، وفيها الكعبة المشرفة والمسجد النبوي الشريف.'
        },
        {
            id: 'jordan',
            name: 'الأردن',
            fullName: 'المملكة الأردنية الهاشمية',
            capital: 'عَمَّان',
            capitalPlain: 'عمان',
            region: 'sham',
            regionLabel: 'بلاد الشام والعراق',
            flagEmoji: '🇯🇴',
            flagSvg: FLAGS.jordan,
            flagDesc: 'أشرطة الأسود والأبيض والأخضر والمثلث الأحمر يتوسطه كوكب أبيض سباعي الأشعة.',
            landmark: 'مدينة البتراء الوردية المنحوتة في الصخر، والبحر الميت أخفض نقطة في العالم.',
            currency: 'الدينار الأردني',
            funFact: 'البتراء الوردية هي إحدى عجائب الدنيا السبع الجديدة التي تبهر الزوار من كل العالم!',
            spokenIntro: 'المملكة الأردنية الهاشمية، عاصمتها عَمّان، ومن أشهر معالمها مدينة البتراء الوردية.'
        },
        {
            id: 'uae',
            name: 'الإمارات',
            fullName: 'دولة الإمارات العربية المتحدة',
            capital: 'أَبُوظَبِي',
            capitalPlain: 'أبوظبي',
            region: 'gulf',
            regionLabel: 'الخليج وشبه الجزيرة العربية',
            flagEmoji: '🇦🇪',
            flagSvg: FLAGS.uae,
            flagDesc: 'ألوان الوحدة العربية الأربعة: شريط أحمر رأسي وثلاثة أفقية بالأخضر والأبيض والأسود.',
            landmark: 'برج خليفة أطول برج في العالم، جامع الشيخ زايد الكبير، ومتحف اللوفر أبوظبي.',
            currency: 'الدرهم الإماراتي',
            funFact: 'تتكون الإمارات من 7 إمارات متحدة ومزدهرة تجمع بين الأصالة والريادة العالمية في الفضاء والابتكار!',
            spokenIntro: 'دولة الإمارات العربية المتحدة، عاصمتها أبوظبي، وتضم برج خليفة أطول ناطحة سحاب في العالم.'
        },
        {
            id: 'morocco',
            name: 'المغرب',
            fullName: 'المملكة المغربية',
            capital: 'الرِّبَاط',
            capitalPlain: 'الرباط',
            region: 'maghreb',
            regionLabel: 'المغرب العربي',
            flagEmoji: '🇲🇦',
            flagSvg: FLAGS.morocco,
            flagDesc: 'راية حمراء تتوسطها نجمة خماسية خضراء ترمز لأركان الإسلام الخمسة والنماء.',
            landmark: 'جامع القرويين بفاس (أقدم جامعة مستمرة في العالم)، صومعة حسان، وجبال الأطلس.',
            currency: 'الدرهم المغربي',
            funFact: 'المغرب يطل على المحيط الأطلسي والبحر الأبيض المتوسط في مشهد طبيعي رائع!',
            spokenIntro: 'المملكة المغربية، عاصمتها الرباط، وتضم أقدم جامعة في العالم وهي جامعة القرويين.'
        },
        {
            id: 'syria',
            name: 'سوريا',
            fullName: 'الجمهورية العربية السورية',
            capital: 'دِمَشْق',
            capitalPlain: 'دمشق',
            region: 'sham',
            regionLabel: 'بلاد الشام والعراق',
            flagEmoji: '🇸🇾',
            flagSvg: FLAGS.syria,
            flagDesc: 'أشرطة الأحمر والأبيض والأسود، وتتوسط الشريط الأبيض نجمتان خضراوان برّاقتان.',
            landmark: 'الجامع الأموي الكبير بدمشق، قلعة حلب الشهيرة، وسوق الحميدية التراثي.',
            currency: 'الليرة السورية',
            funFact: 'دمشق هي أقدم عاصمة مأهولة بالسكان بشكل مستمر في تاريخ الإنسانية كلها!',
            spokenIntro: 'الجمهورية العربية السورية، عاصمتها دمشق، وهي أقدم عاصمة مأهولة في التاريخ.'
        },
        {
            id: 'iraq',
            name: 'العراق',
            fullName: 'جمهورية العراق',
            capital: 'بَغْدَاد',
            capitalPlain: 'بغداد',
            region: 'sham',
            regionLabel: 'بلاد الشام والعراق',
            flagEmoji: '🇮🇶',
            flagSvg: FLAGS.iraq,
            flagDesc: 'أشرطة الأحمر والأبيض والأسود تتوسطها عبارة (الله أكبر) بالخط الكوفي الأخضر الجميل.',
            landmark: 'بلاد الرافدين نهرا دجلة والفرات، آثار بابل، مئذنة الملوية بسامراء، وشارع المتنبي.',
            currency: 'الدينار العراقي',
            funFact: 'في أرض العراق ابتكر الإنسان الكتابة المسمارية الأولى وكتبت أولى قوانين الحضارة البشرية!',
            spokenIntro: 'جمهورية العراق، عاصمتها بغداد، وتعرف ببلاد الرافدين دجلة والفرات.'
        },
        {
            id: 'lebanon',
            name: 'لبنان',
            fullName: 'الجمهورية اللبنانية',
            capital: 'بَيْرُوت',
            capitalPlain: 'بيروت',
            region: 'sham',
            regionLabel: 'بلاد الشام والعراق',
            flagEmoji: '🇱🇧',
            flagSvg: FLAGS.lebanon,
            flagDesc: 'شريطان بالأحمر يتوسطهما شريط أبيض ناصع تحرسه شجرة أرز خضراء وارفة الظلال.',
            landmark: 'أشجار الأرز المعمرة الشامخة، صخرة الروشة في مياه المتوسط، ومغارة جعيتا.',
            currency: 'الليرة اللبنانية',
            funFact: 'شجرة الأرز رمز الخلود والجمال، وتعيش آلاف السنين على قمم جبال لبنان الثلجية!',
            spokenIntro: 'الجمهورية اللبنانية، عاصمتها بيروت، وعلمها يزدان بشجرة الأرز الخضراء الشامخة.'
        },
        {
            id: 'algeria',
            name: 'الجزائر',
            fullName: 'الجمهورية الجزائرية الديمقراطية الشعبية',
            capital: 'الجَزَائِر',
            capitalPlain: 'الجزائر العاصمة',
            region: 'maghreb',
            regionLabel: 'المغرب العربي',
            flagEmoji: '🇩🇿',
            flagSvg: FLAGS.algeria,
            flagDesc: 'نصف أخضر يرمز للإسلام ونصف أبيض للسلام، يتوسطهما هلال ونجمة حمراوان.',
            landmark: 'مقام الشهيد الشامخ، القصبة العتيقة، وجبال جرجرة وغابات الأطلس الخلابة.',
            currency: 'الدينار الجزائري',
            funFact: 'الجزائر هي أكبر دولة في المساحة في الوطن العربي وقارة أفريقيا، وتسمى بلد المليون ونصف شهيد!',
            spokenIntro: 'الجمهورية الجزائرية، عاصمتها الجزائر، وهي أكبر دولة عربية من حيث المساحة.'
        },
        {
            id: 'qatar',
            name: 'قطر',
            fullName: 'دولة قطر',
            capital: 'الدَّوْحَة',
            capitalPlain: 'الدوحة',
            region: 'gulf',
            regionLabel: 'الخليج وشبه الجزيرة العربية',
            flagEmoji: '🇶🇦',
            flagSvg: FLAGS.qatar,
            flagDesc: 'لون عنابي (أدعم) أنيق يلتقي مع الأبيض عبر تسعة رؤوس مسننة ترمز للسلام والمجد.',
            landmark: 'متحف الفن الإسلامي المعماري الفريد، سوق واقف التاريخي، والحي الثقافي كتارا.',
            currency: 'الريال القطري',
            funFact: 'أول دولة عربية استضافت بطولة كأس العالم لكرة القدم وقدمت نسخة استثنائية عام 2022!',
            spokenIntro: 'دولة قطر، عاصمتها الدوحة، ولونها العنابي المميز رمز الفخر والأصالة.'
        },
        {
            id: 'kuwait',
            name: 'الكويت',
            fullName: 'دولة الكويت',
            capital: 'مَدِينَةُ الكُوَيْت',
            capitalPlain: 'الكويت',
            region: 'gulf',
            regionLabel: 'الخليج وشبه الجزيرة العربية',
            flagEmoji: '🇰🇼',
            flagSvg: FLAGS.kuwait,
            flagDesc: 'أشرطة الأخضر والأبيض والأحمر مع شبه منحرف أسود يرمز لشجاعة أهل الكويت.',
            landmark: 'أبراج الكويت الثلاثة الشهيرة على الخليج العربي، ومركز الشيخ جابر الأحمد الثقافي.',
            currency: 'الدينار الكويتي',
            funFact: 'أبراج الكويت تضم كرات زرقاء عملاقة مستوحاة من أواني المرش والمباخر العربية التراثية!',
            spokenIntro: 'دولة الكويت، عاصمتها مدينة الكويت، وأشهر معالمها أبراج الكويت الزرقاء المطلة على البحر.'
        },
        {
            id: 'oman',
            name: 'سلطنة عُمان',
            fullName: 'سلطنة عُمان',
            capital: 'مَسْقَط',
            capitalPlain: 'مسقط',
            region: 'gulf',
            regionLabel: 'الخليج وشبه الجزيرة العربية',
            flagEmoji: '🇴🇲',
            flagSvg: FLAGS.oman,
            flagDesc: 'أبيض للسلام وأحمر للشجاعة وأخضر للنماء، يعلوه الشعار الوطني: الخنجر والسيفان.',
            landmark: 'جامع السلطان قابوس الأكبر، قلعة نزوى التاريخية، ومضيق هرمز الشهير.',
            currency: 'الريال العُماني',
            funFact: 'تتميز عُمان بتاريخ بحري عريق وبإنتاج أجود أنواع اللبان العربي الطبيعي في العالم!',
            spokenIntro: 'سلطنة عُمان، عاصمتها مسقط، وتشتهر بالقلاع التاريخية واللبان العماني الأصيل.'
        },
        {
            id: 'tunisia',
            name: 'تونس',
            fullName: 'الجمهورية التونسية',
            capital: 'تُونِس',
            capitalPlain: 'تونس',
            region: 'maghreb',
            regionLabel: 'المغرب العربي',
            flagEmoji: '🇹🇳',
            flagSvg: FLAGS.tunisia,
            flagDesc: 'خلفية حمراء تتوسطها دائرة بيضاء تحتوي على هلال ونجمة إسلامية باللون الأحمر.',
            landmark: 'مدينة قرطاج الأثرية العريقة، جامع الزيتونة المعمور، وقرية سيدي بوسعيد الزرقاء.',
            currency: 'الدينار التونسي',
            funFact: 'جامع الزيتونة في تونس تأسس سنة 737 ميلادية، ويعد من أقدم وأعرق منارات العلم في العالم!',
            spokenIntro: 'الجمهورية التونسية، عاصمتها تونس، وتضم مدينة قرطاج وجامع الزيتونة العريق.'
        },
        {
            id: 'sudan',
            name: 'السودان',
            fullName: 'جمهورية السودان',
            capital: 'الخَرْطُوم',
            capitalPlain: 'الخرطوم',
            region: 'nile',
            regionLabel: 'حوض وادي النيل',
            flagEmoji: '🇸🇩',
            flagSvg: FLAGS.sudan,
            flagDesc: 'أشرطة الأحمر والأبيض والأسود مع مثلث أخضر يرمز للنماء وأرض السودان الخصبة.',
            landmark: 'مقرن النيلين (حيث يلتقي النيل الأزرق والنيل الأبيض معاً)، وأهرامات مروي الأثرية.',
            currency: 'الجنيه السوداني',
            funFact: 'في السودان أكثر من 200 هرم أثري بناها الأجداد القدماء في مروي، أكثر من أهرامات مصر!',
            spokenIntro: 'جمهورية السودان، عاصمتها الخرطوم، وفيها يلتقي النيل الأبيض بالنيل الأزرق في مشهد رائع.'
        },
        {
            id: 'bahrain',
            name: 'البحرين',
            fullName: 'مملكة البحرين',
            capital: 'المَنَامَة',
            capitalPlain: 'المنامة',
            region: 'gulf',
            regionLabel: 'الخليج وشبه الجزيرة العربية',
            flagEmoji: '🇧🇭',
            flagSvg: FLAGS.bahrain,
            flagDesc: 'لون أحمر وأبيض يفصل بينهما خط مسنن من 5 مثلثات ترمز لأركان الإسلام الخمسة.',
            landmark: 'قلعة البحرين التاريخية، وجسر الملك فهد الذي يربط الجزيرة بالمملكة العربية السعودية.',
            currency: 'الدينار البحريني',
            funFact: 'كانت البحرين تسمى قديماً أرض دلمون، واشتهرت بأجود وأثمن أنواع اللؤلؤ الطبيعي في العالم!',
            spokenIntro: 'مملكة البحرين، عاصمتها المنامة، وعلمها يضم خمسة مثلثات تمثل أركان الإسلام الخمسة.'
        },
        {
            id: 'yemen',
            name: 'اليمن',
            fullName: 'الجمهورية اليمنية',
            capital: 'صَنْعَاء',
            capitalPlain: 'صنعاء',
            region: 'gulf',
            regionLabel: 'الخليج وشبه الجزيرة العربية',
            flagEmoji: '🇾🇪',
            flagSvg: FLAGS.yemen,
            flagDesc: 'ثلاثة أشرطة بالأحمر والأبيض والأسود تمثل الوحدة والحرية والأمل بالمستقبل.',
            landmark: 'مدينة صنعاء القديمة بعمارتها التراثية الفريدة، عرش بلقيس، وجزيرة سقطرى النادرة.',
            currency: 'الريال اليمني',
            funFact: 'عُرف اليمن قديماً بـ "اليمن السعيد"، وفيه قامت حضارة سبأ وسد مأرب العظيم!',
            spokenIntro: 'الجمهورية اليمنية، عاصمتها صنعاء، وهي بلاد الحضارات العريقة كحضارة سبأ ومأرب.'
        },
        {
            id: 'libya',
            name: 'ليبيا',
            fullName: 'دولة ليبيا',
            capital: 'طَرَابُلُس',
            capitalPlain: 'طرابلس',
            region: 'maghreb',
            regionLabel: 'المغرب العربي',
            flagEmoji: '🇱🇾',
            flagSvg: FLAGS.libya,
            flagDesc: 'أشرطة الأحمر والأسود والأخضر، يتوسط الشريط الأسود هلال ونجمة بيضاوان.',
            landmark: 'قلعة السرايا الحمراء في طرابلس، آثار لبدة الكبرى، وقوس ماركوس أوريليوس الروماني.',
            currency: 'الدينار الليبي',
            funFact: 'تُلقب طرابلس بـ "عروس البحر الأبيض المتوسط" لجمال شواطئها وتاريخها البحري العريق!',
            spokenIntro: 'دولة ليبيا، عاصمتها طرابلس عروس البحر المتوسط، ومن أشهر معالمها آثار لبدة وقلعة السرايا.'
        }
    ];

    // ── 3. STATE & STORAGE ─────────────────────────────────────────
    const emptyProgress = () => ({
        stamps: [],
        capitalsScore: 0,
        flagsScore: 0,
        flightScore: 0,
        flightMastered: false
    });

    let progress = emptyProgress();
    let container = null;
    let state = {
        mode: 'atlas', // 'atlas' | 'capitals' | 'flags' | 'flight'
        activeRegion: 'all',
        selectedCountry: null, // modal dossier
        // Quiz state:
        quizIndex: 0,
        quizQuestions: [],
        quizScore: 0,
        quizAnswered: false,
        quizWrong: [],
        quizFeedback: null,
        quizFinished: false
    };

    const num = value => String(value).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

    function shuffle(items) {
        const copy = [...items];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    function loadProgress() {
        const stored = Utils.storage.get(STORAGE_KEY, null);
        if (!stored || typeof stored !== 'object') return emptyProgress();
        return {
            stamps: Array.isArray(stored.stamps) ? stored.stamps : [],
            capitalsScore: Number.isInteger(stored.capitalsScore) ? stored.capitalsScore : 0,
            flagsScore: Number.isInteger(stored.flagsScore) ? stored.flagsScore : 0,
            flightScore: Number.isInteger(stored.flightScore) ? stored.flightScore : 0,
            flightMastered: stored.flightMastered === true
        };
    }

    function save() {
        Utils.storage.set(STORAGE_KEY, progress);
    }

    function getRankTitle(stampsCount) {
        if (stampsCount >= 18) return 'سفيرة العالم العربي المتوجة 👑';
        if (stampsCount >= 12) return 'مستكشفة الوطن العربي الكبرى ✈️';
        if (stampsCount >= 6) return 'رحالة العواصم والأعلام 🗺️';
        return 'مسافرة صغيرة ومستكشفة 🎒';
    }

    function speak(text) {
        if (text && typeof AudioCoordinator !== 'undefined') {
            AudioCoordinator.speak(text, { lang: 'ar-SA', rate: 0.85 });
        }
    }

    // ── 4. QUIZ GENERATORS ─────────────────────────────────────────
    function generateCapitalsQuiz() {
        const questions = [];
        const shuffled = shuffle(COUNTRIES).slice(0, 10);

        shuffled.forEach(country => {
            const isReverse = Math.random() > 0.5;
            if (!isReverse) {
                // "ما هي عاصمة دولة كذا؟"
                const wrongOptions = shuffle(COUNTRIES.filter(c => c.id !== country.id)).slice(0, 3).map(c => c.capital);
                const options = shuffle([country.capital, ...wrongOptions]);
                questions.push({
                    country,
                    prompt: `ما هي عاصمة ${country.fullName}؟`,
                    flagSvg: country.flagSvg,
                    options,
                    correct: options.indexOf(country.capital),
                    explain: `عاصمة ${country.name} هي ${country.capital}! ومن أشهر معالمها: ${country.landmark}`
                });
            } else {
                // "مدينة كذا هي عاصمة أي دولة؟"
                const wrongOptions = shuffle(COUNTRIES.filter(c => c.id !== country.id)).slice(0, 3).map(c => c.name);
                const options = shuffle([country.name, ...wrongOptions]);
                questions.push({
                    country,
                    prompt: `مدينة (${country.capital}) هي عاصمة أي دولة عربية؟`,
                    flagSvg: country.flagSvg,
                    options,
                    correct: options.indexOf(country.name),
                    explain: `مدينة ${country.capital} هي عاصمة ${country.fullName}! 🌟`
                });
            }
        });
        return questions;
    }

    function generateFlagsQuiz() {
        const questions = [];
        const shuffled = shuffle(COUNTRIES).slice(0, 10);

        shuffled.forEach(country => {
            const wrongOptions = shuffle(COUNTRIES.filter(c => c.id !== country.id)).slice(0, 3).map(c => c.name);
            const options = shuffle([country.name, ...wrongOptions]);
            questions.push({
                country,
                prompt: `يا ميرنا، أي دولة عربية شقيقة يمثل هذا العلم الجميل؟`,
                flagSvg: country.flagSvg,
                options,
                correct: options.indexOf(country.name),
                explain: `هذا علم ${country.fullName}! وألوانه: ${country.flagDesc}`
            });
        });
        return questions;
    }

    function generateFlightQuiz() {
        const questions = [];
        const shuffled = shuffle(COUNTRIES).slice(0, 10);

        shuffled.forEach((country, idx) => {
            if (idx % 2 === 0) {
                // Landmark question
                const wrongOptions = shuffle(COUNTRIES.filter(c => c.id !== country.id)).slice(0, 3).map(c => c.name);
                const options = shuffle([country.name, ...wrongOptions]);
                questions.push({
                    country,
                    prompt: `في أي دولة عربية يقع المعلم الشهير: (${country.landmark.split('،')[0]})؟`,
                    flagSvg: country.flagSvg,
                    options,
                    correct: options.indexOf(country.name),
                    explain: `يقع هذا المعلم في ${country.name}! وعاصمتها الجميلة هي: ${country.capital}.`
                });
            } else {
                // Flag / Capital question
                const wrongOptions = shuffle(COUNTRIES.filter(c => c.id !== country.id)).slice(0, 3).map(c => c.capital);
                const options = shuffle([country.capital, ...wrongOptions]);
                questions.push({
                    country,
                    prompt: `تحلق طائرة ميرنا فوق (${country.name}) ${country.flagEmoji}، فما هي عاصمتها؟`,
                    flagSvg: country.flagSvg,
                    options,
                    correct: options.indexOf(country.capital),
                    explain: `عاصمة ${country.name} هي ${country.capital}! حطت الطائرة بسلام ✈️.`
                });
            }
        });
        return questions;
    }

    // ── 5. GAME ACTIONS & LOGIC ────────────────────────────────────
    function startQuizMode(mode) {
        state.mode = mode;
        state.quizIndex = 0;
        state.quizScore = 0;
        state.quizAnswered = false;
        state.quizWrong = [];
        state.quizFeedback = null;
        state.quizFinished = false;

        if (mode === 'capitals') {
            state.quizQuestions = generateCapitalsQuiz();
        } else if (mode === 'flags') {
            state.quizQuestions = generateFlagsQuiz();
        } else if (mode === 'flight') {
            state.quizQuestions = generateFlightQuiz();
        }
        render();
        const currentQ = state.quizQuestions[0];
        if (currentQ) speak(currentQ.prompt);
    }

    function answerQuiz(optionIdx) {
        if (state.quizAnswered || state.quizWrong.includes(optionIdx)) return;
        const q = state.quizQuestions[state.quizIndex];
        const isCorrect = optionIdx === q.correct;

        if (!isCorrect) {
            state.quizWrong.push(optionIdx);
            state.quizFeedback = {
                correct: false,
                text: '💡 فكري جيداً يا ميرنا، جربي اختياراً آخر!'
            };
            Utils.playSound('wrong-sound');
            render();
            return;
        }

        // Correct!
        state.quizAnswered = true;
        if (state.quizWrong.length === 0) {
            state.quizScore++;
        }
        state.quizFeedback = {
            correct: true,
            text: `🌟 إجابة صحيحة ورائعة! ${q.explain}`
        };
        Utils.playSound('correct-sound');

        // Automatically grant passport stamp if not stamped yet
        if (!progress.stamps.includes(q.country.id)) {
            progress.stamps.push(q.country.id);
            save();
            app.addReward(1, 3);
        }

        render();
    }

    function nextQuizQuestion() {
        if (!state.quizAnswered) return;
        if (state.quizIndex + 1 < state.quizQuestions.length) {
            state.quizIndex++;
            state.quizAnswered = false;
            state.quizWrong = [];
            state.quizFeedback = null;
            render();
            const currentQ = state.quizQuestions[state.quizIndex];
            if (currentQ) speak(currentQ.prompt);
        } else {
            // Quiz finished
            state.quizFinished = true;
            if (state.mode === 'capitals') {
                progress.capitalsScore = Math.max(progress.capitalsScore, state.quizScore);
            } else if (state.mode === 'flags') {
                progress.flagsScore = Math.max(progress.flagsScore, state.quizScore);
            } else if (state.mode === 'flight') {
                progress.flightScore = Math.max(progress.flightScore, state.quizScore);
                if (state.quizScore >= 8) progress.flightMastered = true;
            }
            save();
            app.addReward(state.quizScore, state.quizScore * 5);
            if (typeof Utils.triggerConfetti === 'function') Utils.triggerConfetti();
            render();
        }
    }

    function stampCountry(countryId) {
        if (!progress.stamps.includes(countryId)) {
            progress.stamps.push(countryId);
            save();
            app.addReward(2, 5);
            Utils.playSound('correct-sound');
            if (typeof Utils.triggerConfetti === 'function') Utils.triggerConfetti();
            render();
        }
    }

    function openDossier(countryId) {
        const c = COUNTRIES.find(x => x.id === countryId);
        if (!c) return;
        state.selectedCountry = c;
        render();
        speak(c.spokenIntro);
    }

    function closeDossier() {
        state.selectedCountry = null;
        render();
    }

    // ── 6. EVENT DELEGATION ────────────────────────────────────────
    function onClick(event) {
        const btn = event.target.closest('[data-awe-action]');
        if (!btn || !container || !container.contains(btn)) return;

        const action = btn.dataset.aweAction;
        const val = btn.dataset.aweVal;

        if (action === 'exit') {
            app.exitArabWorld();
        } else if (action === 'set-mode') {
            if (val === 'atlas') {
                state.mode = 'atlas';
                render();
            } else {
                startQuizMode(val);
            }
        } else if (action === 'set-region') {
            state.activeRegion = val;
            render();
        } else if (action === 'open-dossier') {
            openDossier(val);
        } else if (action === 'close-dossier') {
            closeDossier();
        } else if (action === 'stamp') {
            stampCountry(val);
        } else if (action === 'speak-country') {
            const c = COUNTRIES.find(x => x.id === val);
            if (c) speak(c.spokenIntro);
        } else if (action === 'quiz-choice') {
            answerQuiz(Number(val));
        } else if (action === 'quiz-next') {
            nextQuizQuestion();
        } else if (action === 'quiz-restart') {
            startQuizMode(state.mode);
        }
    }

    // ── 7. RENDER METHODS ──────────────────────────────────────────
    function render() {
        if (!container) return;
        container.innerHTML = `
            <div class="awe-container" dir="rtl">
                ${renderTopBar()}
                ${renderHero()}
                ${renderNavTabs()}
                ${state.mode === 'atlas' ? renderAtlas() : renderQuiz()}
                ${state.selectedCountry ? renderModalDossier() : ''}
            </div>`;
    }

    function renderTopBar() {
        const stampsCount = progress.stamps.length;
        return `
            <header class="awe-top-bar">
                <button class="awe-back-btn" data-awe-action="exit">
                    <span>↩</span> العودة للرئيسية
                </button>
                <div class="awe-top-meta">
                    <span class="awe-passport-chip">
                        <span>🛂 جواز سفر ميرنا:</span>
                        <strong>${num(stampsCount)} / ${num(COUNTRIES.length)} دولة</strong>
                    </span>
                </div>
            </header>`;
    }

    function renderHero() {
        const stampsCount = progress.stamps.length;
        const rank = getRankTitle(stampsCount);

        return `
            <div class="awe-hero">
                <div class="awe-hero-content">
                    <span class="awe-hero-badge">🌍 استكشاف العالم العربي · منهاج الصف الثالث والرابع</span>
                    <h1>جواز سفر ميرنا في العالم العربي ✈️</h1>
                    <p>تعرفي على الدول العربية الشقيقة، عواصمها العريقة، أعلامها الزاهية، وأشهر معالمها واجمعي الأختام الرسمية في جواز سفركِ!</p>
                </div>
                <div class="awe-hero-passport-card">
                    <span class="awe-passport-avatar">🤠✈️</span>
                    <span class="awe-passport-title">جواز المسافرة ميرنا</span>
                    <span class="awe-passport-count">${num(stampsCount)} / ${num(COUNTRIES.length)}</span>
                    <span class="awe-passport-rank">${rank}</span>
                </div>
            </div>`;
    }

    function renderNavTabs() {
        return `
            <nav class="awe-nav-tabs" aria-label="أقسام استكشاف العالم العربي">
                <button class="awe-tab-btn ${state.mode === 'atlas' ? 'is-active' : ''}" data-awe-action="set-mode" data-awe-val="atlas">
                    <span>🗺️</span>
                    <strong>أطلس الدول وجواز السفر</strong>
                </button>
                <button class="awe-tab-btn ${state.mode === 'capitals' ? 'is-active' : ''}" data-awe-action="set-mode" data-awe-val="capitals">
                    <span>🏛️</span>
                    <strong>تحدي العواصم</strong>
                    ${progress.capitalsScore > 0 ? `<small style="color:#fef08a">(${num(progress.capitalsScore)}/10)</small>` : ''}
                </button>
                <button class="awe-tab-btn ${state.mode === 'flags' ? 'is-active' : ''}" data-awe-action="set-mode" data-awe-val="flags">
                    <span>🚩</span>
                    <strong>صائدة الأعلام</strong>
                    ${progress.flagsScore > 0 ? `<small style="color:#fef08a">(${num(progress.flagsScore)}/10)</small>` : ''}
                </button>
                <button class="awe-tab-btn ${state.mode === 'flight' ? 'is-active' : ''}" data-awe-action="set-mode" data-awe-val="flight">
                    <span>✈️</span>
                    <strong>رحلة طائرة ميرنا (التحدي الشامل)</strong>
                    ${progress.flightMastered ? '👑' : ''}
                </button>
            </nav>`;
    }

    function renderAtlas() {
        const filtered = state.activeRegion === 'all'
            ? COUNTRIES
            : COUNTRIES.filter(c => c.region === state.activeRegion);

        return `
            <section class="awe-atlas-view">
                <div class="awe-region-filters" role="tablist">
                    <button class="awe-filter-pill ${state.activeRegion === 'all' ? 'is-active' : ''}" data-awe-action="set-region" data-awe-val="all">🌟 كل الدول (${num(COUNTRIES.length)})</button>
                    <button class="awe-filter-pill ${state.activeRegion === 'sham' ? 'is-active' : ''}" data-awe-action="set-region" data-awe-val="sham">🌴 بلاد الشام والعراق (٥)</button>
                    <button class="awe-filter-pill ${state.activeRegion === 'gulf' ? 'is-active' : ''}" data-awe-action="set-region" data-awe-val="gulf">🕌 الخليج والجزيرة العربية (٧)</button>
                    <button class="awe-filter-pill ${state.activeRegion === 'nile' ? 'is-active' : ''}" data-awe-action="set-region" data-awe-val="nile">🌊 وادي النيل (٢)</button>
                    <button class="awe-filter-pill ${state.activeRegion === 'maghreb' ? 'is-active' : ''}" data-awe-action="set-region" data-awe-val="maghreb">⛰️ المغرب العربي (٤)</button>
                </div>

                <div class="awe-countries-grid">
                    ${filtered.map(c => {
                        const isStamped = progress.stamps.includes(c.id);
                        return `
                            <article class="awe-country-card ${isStamped ? 'is-stamped' : ''}">
                                <div class="awe-card-flag-wrapper">
                                    ${c.flagSvg}
                                    ${isStamped ? '<span class="awe-stamped-badge">★ في الجواز ✓</span>' : ''}
                                </div>
                                <div class="awe-card-info">
                                    <div class="awe-country-name-row">
                                        <h3 class="awe-country-name">${c.name} ${c.flagEmoji}</h3>
                                        <span class="awe-region-tag">${c.regionLabel.split(' ')[0]}</span>
                                    </div>
                                    <div class="awe-capital-box">
                                        <span class="awe-capital-icon">🏛️</span>
                                        <span class="awe-capital-text">العاصمة: <strong>${c.capital}</strong></span>
                                    </div>
                                    <div class="awe-card-landmark">
                                        📍 <strong>أشهر المعالم:</strong> ${c.landmark}
                                    </div>
                                </div>
                                <div class="awe-card-actions">
                                    <button class="awe-card-view-btn" data-awe-action="open-dossier" data-awe-val="${c.id}">
                                        <span>📖</span> ملف الدولة والجواز
                                    </button>
                                    <button class="awe-card-speak-btn" data-awe-action="speak-country" data-awe-val="${c.id}" aria-label="استمعي للدولة">
                                        🔊
                                    </button>
                                </div>
                            </article>`;
                    }).join('')}
                </div>
            </section>`;
    }

    function renderQuiz() {
        if (state.quizFinished) {
            return `
                <div class="awe-quiz-box awe-result-screen">
                    <div class="awe-result-icon">🏆✨</div>
                    <h2 class="awe-result-title">رائعة يا مستكشفة العالم العربي!</h2>
                    <div class="awe-result-score">${num(state.quizScore)} / ${num(state.quizQuestions.length)} <small>إجابات صحيحة من أول محاولة</small></div>
                    <p class="awe-result-desc">أحسنتِ التدريب يا ميرنا! لقد تعرفتِ على عواصم وأعلام ومعالم وطننا العربي الكبير بكل براعة وذكاء.</p>
                    <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap;">
                        <button class="awe-primary-btn" data-awe-action="quiz-restart">🔄 إعادة التحدي</button>
                        <button class="awe-tab-btn" data-awe-action="set-mode" data-awe-val="atlas">🗺️ العودة للأطلس والجواز</button>
                    </div>
                </div>`;
        }

        const q = state.quizQuestions[state.quizIndex];
        if (!q) return '';

        return `
            <div class="awe-quiz-box">
                <div class="awe-quiz-head">
                    <span class="awe-quiz-badge">السؤال ${num(state.quizIndex + 1)} من ${num(state.quizQuestions.length)}</span>
                    <span class="awe-quiz-score-pill">⭐ نقاطكِ: ${num(state.quizScore)}</span>
                </div>

                <h2 class="awe-quiz-prompt">${q.prompt}</h2>

                ${q.flagSvg ? `
                    <div class="awe-quiz-flag-stage">
                        ${q.flagSvg}
                    </div>` : ''}

                <div class="awe-quiz-options">
                    ${q.options.map((opt, i) => `
                        <button class="awe-quiz-choice ${state.quizAnswered && i === q.correct ? 'is-correct' : ''} ${state.quizWrong.includes(i) ? 'is-wrong' : ''}"
                            data-awe-action="quiz-choice" data-awe-val="${i}" ${state.quizAnswered || state.quizWrong.includes(i) ? 'disabled' : ''}>
                            <span>${opt}</span>
                            <span>${state.quizAnswered && i === q.correct ? '✓' : state.quizWrong.includes(i) ? '✕' : '←'}</span>
                        </button>`).join('')}
                </div>

                ${state.quizFeedback ? `
                    <div class="awe-quiz-feedback ${state.quizFeedback.correct ? 'is-correct' : 'is-wrong'}">
                        ${state.quizFeedback.text}
                    </div>` : ''}

                <div class="awe-quiz-actions">
                    <button class="awe-back-btn" data-awe-action="set-mode" data-awe-val="atlas">🗺️ العودة للأطلس</button>
                    ${state.quizAnswered ? `
                        <button class="awe-primary-btn" data-awe-action="quiz-next">
                            ${state.quizIndex + 1 === state.quizQuestions.length ? '🏁 عرض النتيجة' : 'السؤال التالي ←'}
                        </button>` : ''}
                </div>
            </div>`;
    }

    function renderModalDossier() {
        const c = state.selectedCountry;
        if (!c) return '';
        const isStamped = progress.stamps.includes(c.id);

        return `
            <div class="awe-modal-overlay" role="dialog" aria-modal="true" aria-label="ملف ${c.fullName}">
                <div class="awe-passport-dossier">
                    <div class="awe-dossier-header">
                        <h3><span>🛂</span> ملف الدولة وجواز السفر: ${c.fullName}</h3>
                        <button class="awe-modal-close-btn" data-awe-action="close-dossier" aria-label="إغلاق">✕</button>
                    </div>

                    <div class="awe-dossier-body">
                        <div class="awe-dossier-flag-col">
                            <div class="awe-dossier-flag">
                                ${c.flagSvg}
                            </div>
                            <div class="awe-stamp-status-box">
                                <span style="font-weight:900; color:${isStamped ? '#facc15' : '#94a3b8'};">
                                    ${isStamped ? '★ مَخْتُومَةٌ فِي جَوَازِ مِيرْنَا ★' : 'لم تختمي هذه الدولة بعد!'}
                                </span>
                                ${!isStamped ? `
                                    <button class="awe-stamp-btn" data-awe-action="stamp" data-awe-val="${c.id}">
                                        <span>👑</span> اخْتِمِي جَوَازَكِ الآن!
                                    </button>` : `
                                    <span style="font-size:0.85rem; color:#86efac;">أحسنتِ! تم توثيق الرحلة في جوازكِ بنجاح.</span>
                                `}
                            </div>
                            <button class="awe-card-view-btn" data-awe-action="speak-country" data-awe-val="${c.id}">
                                <span>🔊</span> اسمعي المعلومات بصوت واضح
                            </button>
                        </div>

                        <div class="awe-dossier-info-col">
                            <div class="awe-dossier-item">
                                <span class="awe-dossier-item-label">🏛️ العاصمة الرسمية:</span>
                                <span class="awe-dossier-item-val is-capital">${c.capital}</span>
                            </div>

                            <div class="awe-dossier-item">
                                <span class="awe-dossier-item-label">📍 الموقع والإقليم:</span>
                                <span class="awe-dossier-item-val">${c.regionLabel}</span>
                            </div>

                            <div class="awe-dossier-item">
                                <span class="awe-dossier-item-label">🕌 أشهر المعالم والآثار:</span>
                                <span class="awe-dossier-item-val" style="font-size:1rem; font-weight:700;">${c.landmark}</span>
                            </div>

                            <div class="awe-dossier-item">
                                <span class="awe-dossier-item-label">🚩 ألوان العلم ودلالاتها:</span>
                                <span class="awe-dossier-item-val" style="font-size:0.95rem; font-weight:700;">${c.flagDesc}</span>
                            </div>

                            <div class="awe-dossier-item">
                                <span class="awe-dossier-item-label">💰 العملة الرسمية:</span>
                                <span class="awe-dossier-item-val">${c.currency}</span>
                            </div>

                            <div class="awe-dossier-fact">
                                💡 <strong>معلومة ذهبية لميرنا:</strong> ${c.funFact}
                            </div>
                        </div>
                    </div>
                </div>
            </div>`;
    }

    // ── 8. PUBLIC API ──────────────────────────────────────────────
    function init(targetContainer, initialMode) {
        container = targetContainer || document.getElementById('arab-world-container');
        if (!container) return;

        progress = loadProgress();
        state = {
            mode: 'atlas',
            activeRegion: 'all',
            selectedCountry: null,
            quizIndex: 0,
            quizQuestions: [],
            quizScore: 0,
            quizAnswered: false,
            quizWrong: [],
            quizFeedback: null,
            quizFinished: false
        };

        container.removeEventListener('click', onClick);
        container.addEventListener('click', onClick);

        if (initialMode && ['capitals', 'flags', 'flight'].includes(initialMode)) {
            startQuizMode(initialMode);
        } else {
            render();
        }
    }

    function setMode(mode) {
        if (!container) return;
        if (mode === 'atlas') {
            state.mode = 'atlas';
            render();
        } else if (['capitals', 'flags', 'flight'].includes(mode)) {
            startQuizMode(mode);
        }
    }

    function cleanup() {
        if (container) {
            container.removeEventListener('click', onClick);
        }
        if (typeof AudioCoordinator !== 'undefined') AudioCoordinator.stopAllForNavigation();
        container = null;
    }

    return {
        init,
        setMode,
        cleanup,
        COUNTRIES
    };
})();

// Explicitly attach to window and global scopes
if (typeof window !== 'undefined') {
    window.ArabWorldExplorer = ArabWorldExplorer;
}
if (typeof global !== 'undefined') {
    global.ArabWorldExplorer = ArabWorldExplorer;
}
