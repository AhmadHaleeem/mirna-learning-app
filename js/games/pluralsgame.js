// ============================================================
// مغامرة الكنوز اللغوية — Arabic Plurals & Singles for Mirna
// 500 words · 5 Kingdoms · 4 game modes · Lives · Mastery
// Version 2.0 — Full Adventure Game
// ============================================================

const PluralsGame = (() => {

    // ── KINGDOMS (5 levels) ──────────────────────────────────────
    const KINGDOMS = [
        {
            id: 1,
            name: 'مملكة الأُسرة',
            subtitle: 'أسرتي وبيتي',
            icon: '🏠',
            mapIcon: '🏰',
            color: '#e74c3c',
            colorDark: '#c0392b',
            gradient: 'linear-gradient(135deg,#c0392b,#e74c3c)',
            gradientFull: 'linear-gradient(135deg, #c0392b 0%, #e74c3c 60%, #ec7063 100%)',
            bgLight: '#fff5f5',
            gem: '💎',
            medal: '🥇',
            unlockMsg: 'أهلاً بكِ في مملكة الأسرة يا ميرنا! تعلّمي كلمات بيتكِ الجميل.',
            words: [
                {s:'كتاب',p:'كتب'},{s:'قلم',p:'أقلام'},{s:'باب',p:'أبواب'},{s:'بيت',p:'بيوت'},{s:'ولد',p:'أولاد'},
                {s:'بنت',p:'بنات'},{s:'معلم',p:'معلمون'},{s:'معلمة',p:'معلمات'},{s:'مدرسة',p:'مدارس'},{s:'صف',p:'صفوف'},
                {s:'كرسي',p:'كراسي'},{s:'طاولة',p:'طاولات'},{s:'حقيبة',p:'حقائب'},{s:'دفتر',p:'دفاتر'},{s:'تلميذ',p:'تلاميذ'},
                {s:'صديق',p:'أصدقاء'},{s:'صديقة',p:'صديقات'},{s:'أم',p:'أمهات'},{s:'أب',p:'آباء'},{s:'أخ',p:'إخوة'},
                {s:'أخت',p:'أخوات'},{s:'جد',p:'أجداد'},{s:'جدة',p:'جدات'},{s:'عم',p:'أعمام'},{s:'عمة',p:'عمات'},
                {s:'خال',p:'أخوال'},{s:'خالة',p:'خالات'},{s:'ابن',p:'أبناء'},{s:'سيارة',p:'سيارات'},{s:'شجرة',p:'أشجار'},
                {s:'زهرة',p:'زهور'},{s:'ورقة',p:'أوراق'},{s:'طائر',p:'طيور'},{s:'سمكة',p:'أسماك'},{s:'كلب',p:'كلاب'},
                {s:'قطة',p:'قطط'},{s:'كوب',p:'أكواب'},{s:'طبق',p:'أطباق'},{s:'ملعقة',p:'ملاعق'},{s:'نافذة',p:'نوافذ'},
                {s:'غرفة',p:'غرف'},{s:'مطبخ',p:'مطابخ'},{s:'سرير',p:'أسرة'},{s:'وسادة',p:'وسائد'},{s:'صورة',p:'صور'},
                {s:'هاتف',p:'هواتف'},{s:'مفتاح',p:'مفاتيح'},{s:'مصباح',p:'مصابيح'},{s:'حديقة',p:'حدائق'},{s:'شارع',p:'شوارع'},
                {s:'مسجد',p:'مساجد'},{s:'دواء',p:'أدوية'},{s:'طبيب',p:'أطباء'},{s:'حصان',p:'أحصنة'},{s:'جمل',p:'جمال'},
                {s:'أسد',p:'أسود'},{s:'فيل',p:'أفيال'},{s:'أرنب',p:'أرانب'},{s:'فأر',p:'فئران'},{s:'نملة',p:'نمل'},
                {s:'فراشة',p:'فراش'},{s:'نحلة',p:'نحل'},{s:'عصفور',p:'عصافير'},{s:'حمامة',p:'حمام'},{s:'بطة',p:'بط'},
                {s:'ديك',p:'ديوك'},{s:'حقل',p:'حقول'},{s:'نهر',p:'أنهار'},{s:'بحر',p:'بحار'},{s:'جبل',p:'جبال'},
                {s:'صحراء',p:'صحاري'},{s:'قمر',p:'أقمار'},{s:'نجم',p:'نجوم'},{s:'سحابة',p:'سحب'},{s:'مطر',p:'أمطار'},
                {s:'ريح',p:'رياح'},{s:'يوم',p:'أيام'},{s:'ليلة',p:'ليالٍ'},{s:'أسبوع',p:'أسابيع'},{s:'شهر',p:'أشهر'},
                {s:'سنة',p:'سنوات'},{s:'ساعة',p:'ساعات'},{s:'دقيقة',p:'دقائق'},{s:'لون',p:'ألوان'},{s:'صوت',p:'أصوات'},
                {s:'طريق',p:'طرق'},{s:'كلمة',p:'كلمات'},{s:'جملة',p:'جمل'},{s:'حرف',p:'حروف'},{s:'رقم',p:'أرقام'},
                {s:'سؤال',p:'أسئلة'},{s:'جواب',p:'أجوبة'},{s:'درس',p:'دروس'},{s:'واجب',p:'واجبات'},{s:'قصة',p:'قصص'},
                {s:'أغنية',p:'أغانٍ'},{s:'لعبة',p:'ألعاب'},{s:'صندوق',p:'صناديق'},{s:'كيس',p:'أكياس'},{s:'سلة',p:'سلال'},
            ]
        },
        {
            id: 2,
            name: 'مملكة المعرفة',
            subtitle: 'مدرستي ومعارفي',
            icon: '🏫',
            mapIcon: '📚',
            color: '#e67e22',
            colorDark: '#d35400',
            gradient: 'linear-gradient(135deg,#d35400,#e67e22)',
            gradientFull: 'linear-gradient(135deg, #d35400 0%, #e67e22 60%, #f39c12 100%)',
            bgLight: '#fff8f0',
            gem: '🔶',
            medal: '🥈',
            unlockMsg: 'رائعة! فتحتِ مملكة المعرفة. هيا نتعلم كلمات المدرسة والمهن!',
            words: [
                {s:'مكتبة',p:'مكتبات'},{s:'فصل',p:'فصول'},{s:'لوح',p:'ألواح'},{s:'ممحاة',p:'ممحيات'},{s:'مسطرة',p:'مساطر'},
                {s:'مدير',p:'مديرون'},{s:'أستاذ',p:'أساتذة'},{s:'طالب',p:'طلاب'},{s:'طالبة',p:'طالبات'},{s:'عالم',p:'علماء'},
                {s:'شاعر',p:'شعراء'},{s:'كاتب',p:'كُتّاب'},{s:'مهندس',p:'مهندسون'},{s:'فنان',p:'فنانون'},{s:'لاعب',p:'لاعبون'},
                {s:'مدرب',p:'مدربون'},{s:'حكم',p:'حكام'},{s:'بطل',p:'أبطال'},{s:'فريق',p:'فرق'},{s:'ملعب',p:'ملاعب'},
                {s:'كرة',p:'كرات'},{s:'سباح',p:'سباحون'},{s:'مسابقة',p:'مسابقات'},{s:'جائزة',p:'جوائز'},{s:'امتحان',p:'امتحانات'},
                {s:'علامة',p:'علامات'},{s:'درجة',p:'درجات'},{s:'شهادة',p:'شهادات'},{s:'قاعة',p:'قاعات'},{s:'مطعم',p:'مطاعم'},
                {s:'وجبة',p:'وجبات'},{s:'فاكهة',p:'فواكه'},{s:'تفاحة',p:'تفاح'},{s:'موزة',p:'موز'},{s:'برتقالة',p:'برتقال'},
                {s:'عنبة',p:'عنب'},{s:'دراجة',p:'دراجات'},{s:'باص',p:'باصات'},{s:'قطار',p:'قطارات'},{s:'طائرة',p:'طائرات'},
                {s:'سفينة',p:'سفن'},{s:'مركبة',p:'مركبات'},{s:'عامل',p:'عمال'},{s:'صانع',p:'صناع'},{s:'نجار',p:'نجارون'},
                {s:'خياط',p:'خياطون'},{s:'حلاق',p:'حلاقون'},{s:'بقال',p:'بقالون'},{s:'خباز',p:'خبازون'},{s:'صياد',p:'صيادون'},
                {s:'فلاح',p:'فلاحون'},{s:'سائق',p:'سائقون'},{s:'موظف',p:'موظفون'},{s:'رئيس',p:'رؤساء'},{s:'وزير',p:'وزراء'},
                {s:'ملك',p:'ملوك'},{s:'أمير',p:'أمراء'},{s:'حاكم',p:'حكام'},{s:'قاضٍ',p:'قضاة'},{s:'شرطي',p:'شرطيون'},
                {s:'طيار',p:'طيارون'},{s:'بحار',p:'بحارون'},{s:'فكرة',p:'أفكار'},{s:'حل',p:'حلول'},{s:'مشكلة',p:'مشاكل'},
                {s:'قاعدة',p:'قواعد'},{s:'خريطة',p:'خرائط'},{s:'مجلة',p:'مجلات'},{s:'جريدة',p:'جرائد'},{s:'رواية',p:'روايات'},
                {s:'نشيد',p:'أناشيد'},{s:'مقطع',p:'مقاطع'},{s:'صفحة',p:'صفحات'},{s:'سطر',p:'أسطر'},{s:'فقرة',p:'فقرات'},
                {s:'عنوان',p:'عناوين'},{s:'ملف',p:'ملفات'},{s:'رسالة',p:'رسائل'},{s:'تقرير',p:'تقارير'},{s:'بحث',p:'أبحاث'},
                {s:'دراسة',p:'دراسات'},{s:'تجربة',p:'تجارب'},{s:'نتيجة',p:'نتائج'},{s:'هدف',p:'أهداف'},{s:'خطة',p:'خطط'},
                {s:'مشروع',p:'مشاريع'},{s:'برنامج',p:'برامج'},{s:'جدول',p:'جداول'},{s:'مقرر',p:'مقررات'},{s:'منهج',p:'مناهج'},
                {s:'حصة',p:'حصص'},{s:'استراحة',p:'استراحات'},{s:'حفلة',p:'حفلات'},{s:'نشاط',p:'أنشطة'},{s:'مسرح',p:'مسارح'},
            ]
        },
        {
            id: 3,
            name: 'مملكة الطبيعة',
            subtitle: 'الطبيعة والحيوانات',
            icon: '🌿',
            mapIcon: '🌳',
            color: '#27ae60',
            colorDark: '#1e8449',
            gradient: 'linear-gradient(135deg,#1e8449,#27ae60)',
            gradientFull: 'linear-gradient(135deg, #1e8449 0%, #27ae60 60%, #2ecc71 100%)',
            bgLight: '#f0fff4',
            gem: '💚',
            medal: '🥉',
            unlockMsg: 'ما شاء الله! مملكة الطبيعة بانتظاركِ! الغابات والحيوانات تحتاج اسمكِ يا ميرنا!',
            words: [
                {s:'حيوان',p:'حيوانات'},{s:'غابة',p:'غابات'},{s:'نبات',p:'نباتات'},{s:'وردة',p:'ورود'},{s:'شوك',p:'أشواك'},
                {s:'جذر',p:'جذور'},{s:'فرع',p:'فروع'},{s:'ثمرة',p:'ثمار'},{s:'بذرة',p:'بذور'},{s:'حبة',p:'حبوب'},
                {s:'غصن',p:'أغصان'},{s:'ورد',p:'أوراد'},{s:'عشب',p:'أعشاب'},{s:'قصبة',p:'قصب'},{s:'نخلة',p:'نخل'},
                {s:'تمرة',p:'تمر'},{s:'صنوبرة',p:'صنوبر'},{s:'زيتونة',p:'زيتون'},{s:'تينة',p:'تين'},{s:'رمانة',p:'رمان'},
                {s:'بقرة',p:'أبقار'},{s:'شاة',p:'أغنام'},{s:'دجاجة',p:'دجاج'},{s:'حمل',p:'حملان'},{s:'عجل',p:'عجول'},
                {s:'خروف',p:'خراف'},{s:'عنز',p:'أعنز'},{s:'ثور',p:'ثيران'},{s:'قرد',p:'قردة'},{s:'ثعلب',p:'ثعالب'},
                {s:'ذئب',p:'ذئاب'},{s:'ضبع',p:'ضباع'},{s:'تمساح',p:'تماسيح'},{s:'ثعبان',p:'ثعابين'},{s:'ضفدع',p:'ضفادع'},
                {s:'سلحفاة',p:'سلاحف'},{s:'قنفذ',p:'قنافذ'},{s:'وطواط',p:'وطاويط'},{s:'نسر',p:'نسور'},{s:'صقر',p:'صقور'},
                {s:'بومة',p:'بوم'},{s:'ببغاء',p:'ببغاوات'},{s:'طاووس',p:'طواويس'},{s:'وزغ',p:'وزغان'},{s:'جراد',p:'جراد'},
                {s:'ذبابة',p:'ذباب'},{s:'بعوضة',p:'بعوض'},{s:'دودة',p:'ديدان'},{s:'نهر',p:'أنهار'},{s:'بحيرة',p:'بحيرات'},
                {s:'شلال',p:'شلالات'},{s:'ينبوع',p:'ينابيع'},{s:'واحة',p:'واحات'},{s:'كهف',p:'كهوف'},{s:'صخرة',p:'صخور'},
                {s:'حجر',p:'أحجار'},{s:'تراب',p:'أتربة'},{s:'رمل',p:'رمال'},{s:'موجة',p:'أمواج'},{s:'شاطئ',p:'شواطئ'},
                {s:'ميناء',p:'موانئ'},{s:'جزيرة',p:'جزر'},{s:'خليج',p:'خلجان'},{s:'مرج',p:'مروج'},{s:'سهل',p:'سهول'},
                {s:'هضبة',p:'هضاب'},{s:'قمة',p:'قمم'},{s:'غيمة',p:'غيوم'},{s:'صاعقة',p:'صواعق'},{s:'ثلج',p:'ثلوج'},
                {s:'بركان',p:'براكين'},{s:'زلزال',p:'زلازل'},{s:'فيضان',p:'فيضانات'},{s:'حريق',p:'حرائق'},{s:'عاصفة',p:'عواصف'},
                {s:'فصل',p:'فصول'},{s:'شروق',p:'شروقات'},{s:'غروب',p:'غروبات'},{s:'فجر',p:'فجور'},{s:'ظلام',p:'ظلمات'},
                {s:'ضوء',p:'أضواء'},{s:'ظل',p:'ظلال'},{s:'نور',p:'أنوار'},{s:'لهب',p:'ألهبة'},{s:'ربيع',p:'ربوع'},
            ]
        },
        {
            id: 4,
            name: 'مملكة المجتمع',
            subtitle: 'المجتمع والأماكن',
            icon: '🏙️',
            mapIcon: '🏛️',
            color: '#2980b9',
            colorDark: '#1a5276',
            gradient: 'linear-gradient(135deg,#1a5276,#2980b9)',
            gradientFull: 'linear-gradient(135deg, #1a5276 0%, #2980b9 60%, #3498db 100%)',
            bgLight: '#f0f8ff',
            gem: '💙',
            medal: '🏅',
            unlockMsg: 'عظيمة! وصلتِ لمملكة المجتمع — الأماكن والقوانين والناس!',
            words: [
                {s:'بلد',p:'بلدان'},{s:'مدينة',p:'مدن'},{s:'قرية',p:'قرى'},{s:'حي',p:'أحياء'},{s:'محلة',p:'محلات'},
                {s:'زقاق',p:'أزقة'},{s:'ميدان',p:'ميادين'},{s:'ساحة',p:'ساحات'},{s:'حارة',p:'حارات'},{s:'مستشفى',p:'مستشفيات'},
                {s:'مركز',p:'مراكز'},{s:'دكان',p:'دكاكين'},{s:'محل',p:'محلات'},{s:'سوق',p:'أسواق'},{s:'متجر',p:'متاجر'},
                {s:'بنك',p:'بنوك'},{s:'فندق',p:'فنادق'},{s:'مخيم',p:'مخيمات'},{s:'جامعة',p:'جامعات'},{s:'معهد',p:'معاهد'},
                {s:'مصنع',p:'مصانع'},{s:'مزرعة',p:'مزارع'},{s:'ملجأ',p:'ملاجئ'},{s:'حضانة',p:'حضانات'},{s:'نادٍ',p:'أندية'},
                {s:'ملعب',p:'ملاعب'},{s:'متحف',p:'متاحف'},{s:'معرض',p:'معارض'},{s:'منتزه',p:'منتزهات'},{s:'شقة',p:'شقق'},
                {s:'منزل',p:'منازل'},{s:'قصر',p:'قصور'},{s:'خيمة',p:'خيام'},{s:'كوخ',p:'أكواخ'},{s:'برج',p:'أبراج'},
                {s:'جسر',p:'جسور'},{s:'نفق',p:'أنفاق'},{s:'مطار',p:'مطارات'},{s:'محطة',p:'محطات'},{s:'طريق',p:'طرق'},
                {s:'دوار',p:'دوارات'},{s:'مواطن',p:'مواطنون'},{s:'مسافر',p:'مسافرون'},{s:'زائر',p:'زوار'},{s:'لاجئ',p:'لاجئون'},
                {s:'غريب',p:'غرباء'},{s:'زعيم',p:'زعماء'},{s:'عضو',p:'أعضاء'},{s:'مسؤول',p:'مسؤولون'},{s:'جمعية',p:'جمعيات'},
                {s:'هيئة',p:'هيئات'},{s:'لجنة',p:'لجان'},{s:'منظمة',p:'منظمات'},{s:'مؤسسة',p:'مؤسسات'},{s:'قانون',p:'قوانين'},
                {s:'نظام',p:'أنظمة'},{s:'حق',p:'حقوق'},{s:'عقد',p:'عقود'},{s:'اتفاقية',p:'اتفاقيات'},{s:'ميثاق',p:'مواثيق'},
                {s:'معاهدة',p:'معاهدات'},{s:'قرار',p:'قرارات'},{s:'مرسوم',p:'مراسيم'},{s:'مرض',p:'أمراض'},{s:'علاج',p:'علاجات'},
                {s:'عملية',p:'عمليات'},{s:'لقاح',p:'لقاحات'},{s:'ضحية',p:'ضحايا'},{s:'جريح',p:'جرحى'},{s:'شهيد',p:'شهداء'},
                {s:'بطل',p:'أبطال'},{s:'أسير',p:'أسرى'},{s:'مقاتل',p:'مقاتلون'},{s:'حارس',p:'حراس'},{s:'منقذ',p:'منقذون'},
                {s:'رائد',p:'رواد'},{s:'مخترع',p:'مخترعون'},{s:'مكتشف',p:'مكتشفون'},{s:'فيلسوف',p:'فلاسفة'},{s:'مؤرخ',p:'مؤرخون'},
            ]
        },
        {
            id: 5,
            name: 'مملكة الحكمة',
            subtitle: 'مفردات غنية ومتقدمة',
            icon: '🌟',
            mapIcon: '👑',
            color: '#8e44ad',
            colorDark: '#6c3483',
            gradient: 'linear-gradient(135deg,#6c3483,#8e44ad)',
            gradientFull: 'linear-gradient(135deg, #6c3483 0%, #8e44ad 60%, #9b59b6 100%)',
            bgLight: '#fdf0ff',
            gem: '💜',
            medal: '🏆',
            unlockMsg: 'سبحان الله! وصلتِ لمملكة الحكمة — أصعب وأغنى مستوى. البطلة الحقيقية هنا!',
            words: [
                {s:'عاطفة',p:'عواطف'},{s:'حزن',p:'أحزان'},{s:'فرح',p:'أفراح'},{s:'أمل',p:'آمال'},{s:'حلم',p:'أحلام'},
                {s:'ذكرى',p:'ذكريات'},{s:'تجربة',p:'تجارب'},{s:'خبرة',p:'خبرات'},{s:'مهارة',p:'مهارات'},{s:'موهبة',p:'مواهب'},
                {s:'قدرة',p:'قدرات'},{s:'طاقة',p:'طاقات'},{s:'إرادة',p:'إرادات'},{s:'شجاعة',p:'شجاعات'},{s:'حكمة',p:'حِكم'},
                {s:'عقل',p:'عقول'},{s:'فكر',p:'أفكار'},{s:'رأي',p:'آراء'},{s:'موقف',p:'مواقف'},{s:'قيمة',p:'قيم'},
                {s:'مبدأ',p:'مبادئ'},{s:'هوية',p:'هويات'},{s:'انتماء',p:'انتماءات'},{s:'ثقافة',p:'ثقافات'},{s:'تراث',p:'تراثات'},
                {s:'عادة',p:'عادات'},{s:'تقليد',p:'تقاليد'},{s:'موروث',p:'موروثات'},{s:'فنّ',p:'فنون'},{s:'أسلوب',p:'أساليب'},
                {s:'شكل',p:'أشكال'},{s:'نمط',p:'أنماط'},{s:'طراز',p:'طرازات'},{s:'ظاهرة',p:'ظواهر'},{s:'حادثة',p:'حوادث'},
                {s:'واقعة',p:'وقائع'},{s:'قضية',p:'قضايا'},{s:'أزمة',p:'أزمات'},{s:'إنجاز',p:'إنجازات'},{s:'تحدٍّ',p:'تحديات'},
                {s:'عقبة',p:'عقبات'},{s:'فرصة',p:'فرص'},{s:'مبادرة',p:'مبادرات'},{s:'استراتيجية',p:'استراتيجيات'},{s:'آلية',p:'آليات'},
                {s:'وسيلة',p:'وسائل'},{s:'أداة',p:'أدوات'},{s:'تقنية',p:'تقنيات'},{s:'علم',p:'علوم'},{s:'فلسفة',p:'فلسفات'},
                {s:'أدب',p:'آداب'},{s:'لغة',p:'لغات'},{s:'لهجة',p:'لهجات'},{s:'نص',p:'نصوص'},{s:'مقالة',p:'مقالات'},
                {s:'ملاحظة',p:'ملاحظات'},{s:'خلاصة',p:'خلاصات'},{s:'مقدمة',p:'مقدمات'},{s:'خاتمة',p:'خواتم'},{s:'فهرس',p:'فهارس'},
                {s:'مكوّن',p:'مكونات'},{s:'عنصر',p:'عناصر'},{s:'جزء',p:'أجزاء'},{s:'قسم',p:'أقسام'},{s:'طبقة',p:'طبقات'},
                {s:'مرحلة',p:'مراحل'},{s:'مستوى',p:'مستويات'},{s:'تطور',p:'تطورات'},{s:'تحول',p:'تحولات'},{s:'إصلاح',p:'إصلاحات'},
                {s:'ثورة',p:'ثورات'},{s:'نهضة',p:'نهضات'},{s:'حركة',p:'حركات'},{s:'تيار',p:'تيارات'},{s:'مجال',p:'مجالات'},
                {s:'ميدان',p:'ميادين'},{s:'حقبة',p:'حقب'},{s:'عصر',p:'عصور'},{s:'قرن',p:'قرون'},{s:'حضارة',p:'حضارات'},
                {s:'أمة',p:'أمم'},{s:'شعب',p:'شعوب'},{s:'قبيلة',p:'قبائل'},{s:'عشيرة',p:'عشائر'},{s:'جيل',p:'أجيال'},
            ]
        }
    ];

    const STORAGE_KEY = 'pluralsAdventureV2';
    const MAX_LIVES   = 5;

    // ── BADGE DEFINITIONS ──────────────────────────────────────────
    const BADGES = [
        { id: 'first_step',  icon: '🌱', label: 'الخطوة الأولى',   desc: 'أكملتِ أول جلسة تعلّم!',         cond: p => p.totalPlayed >= 1 },
        { id: 'learner',     icon: '📖', label: 'المتعلمة',        desc: 'تعلّمتِ 50 كلمة!',               cond: p => p.masteredWords >= 50 },
        { id: 'explorer',    icon: '🗺️', label: 'المستكشفة',      desc: 'فتحتِ 3 ممالك!',                 cond: p => p.unlockedKingdoms >= 3 },
        { id: 'warrior',     icon: '⚔️', label: 'الفارسة',        desc: 'أكملتِ 100 كلمة مُتقَنة!',       cond: p => p.masteredWords >= 100 },
        { id: 'champion',    icon: '🏆', label: 'البطلة',          desc: 'أكملتِ 250 كلمة مُتقَنة!',       cond: p => p.masteredWords >= 250 },
        { id: 'professor',   icon: '🎓', label: 'الأستاذة',        desc: 'أتقنتِ جميع الـ 500 كلمة!',     cond: p => p.masteredWords >= 500 },
        { id: 'streak3',     icon: '🔥', label: 'السلسلة الذهبية', desc: '3 إجابات صحيحة متتالية!',       cond: p => p.maxStreak >= 3 },
        { id: 'perfectquiz', icon: '💯', label: 'درجة مثالية',     desc: 'أجبتِ 20 سؤالاً بدون أخطاء!',   cond: p => p.perfectQuizzes >= 1 },
        { id: 'conqueror',   icon: '👑', label: 'فاتحة الممالك',   desc: 'أكملتِ جميع الممالك الخمس!',    cond: p => p.unlockedKingdoms >= 5 },
    ];

    // ── STATE ─────────────────────────────────────────────────────
    let st = {
        container:   null,
        kingdomId:   1,
        mode:        'map',      // map | kingdom_lobby | flashcard | quiz | speed | match | results
        cardIdx:     0,
        flipped:     false,
        score:       0,
        total:       0,
        queue:       [],
        matchState:  null,
        lives:       MAX_LIVES,
        streak:      0,
        progress:    {},         // { kingdomId: { stars, highScore, played, masteredSet:[] } }
        newBadges:   [],
    };

    // ── HELPERS ───────────────────────────────────────────────────
    function loadProgress() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            st.progress = raw ? JSON.parse(raw) : {};
        } catch(e) { st.progress = {}; }
    }

    function saveProgress(kingdomId, stars, score, masteredWords) {
        if (!st.progress[kingdomId]) {
            st.progress[kingdomId] = { stars: 0, highScore: 0, played: 0, masteredSet: [] };
        }
        const p = st.progress[kingdomId];
        p.stars     = Math.max(p.stars, stars);
        p.highScore = Math.max(p.highScore, score);
        p.played    = (p.played || 0) + 1;
        // Merge mastered words
        if (masteredWords && masteredWords.length) {
            const set = new Set(p.masteredSet || []);
            masteredWords.forEach(w => set.add(w));
            p.masteredSet = [...set];
        }
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st.progress)); } catch(e) {}
        checkBadges();
    }

    function globalProgress() {
        let totalMastered = 0, totalPlayed = 0, unlockedKingdoms = 0, maxStreak = 0, perfectQuizzes = 0;
        KINGDOMS.forEach(k => {
            const p = st.progress[k.id];
            if (!p) return;
            totalMastered  += (p.masteredSet || []).length;
            totalPlayed    += (p.played || 0);
            if ((p.stars || 0) >= 1) unlockedKingdoms++;
        });
        try {
            const meta = JSON.parse(localStorage.getItem(STORAGE_KEY + '_meta') || '{}');
            maxStreak     = meta.maxStreak     || 0;
            perfectQuizzes= meta.perfectQuizzes|| 0;
        } catch(e) {}
        return { masteredWords: totalMastered, totalPlayed, unlockedKingdoms, maxStreak, perfectQuizzes };
    }

    let _pendingTimers = [];

    function _schedule(fn, ms) {
        const id = setTimeout(() => {
            _pendingTimers = _pendingTimers.filter(t => t !== id);
            fn();
        }, ms);
        _pendingTimers.push(id);
        return id;
    }

    function _clearPendingTimers() {
        _pendingTimers.forEach(id => clearTimeout(id));
        _pendingTimers = [];
    }

    function _readBadges() {
        try {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY + '_badges') || '[]');
            return Array.isArray(parsed) ? parsed : [];
        } catch(e) {
            return [];
        }
    }

    function checkBadges() {
        const gp = globalProgress();
        const earned = _readBadges();
        st.newBadges = [];
        BADGES.forEach(b => {
            if (!earned.includes(b.id) && b.cond(gp)) {
                earned.push(b.id);
                st.newBadges.push(b);
            }
        });
        if (st.newBadges.length) {
            try { localStorage.setItem(STORAGE_KEY + '_badges', JSON.stringify(earned)); } catch(e) {}
        }
    }

    function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }

    function currentKingdom() { return KINGDOMS.find(k => k.id === st.kingdomId) || KINGDOMS[0]; }

    function render(html) { if (st.container) st.container.innerHTML = html; }

    function pctToStars(pct) { return pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0; }

    function distractors(correct, allWords, n) {
        const pool = allWords.filter(w => w !== correct);
        return shuffle(pool).slice(0, n);
    }

    function isKingdomUnlocked(id) {
        if (id === 1) return true;
        const prev = st.progress[id - 1];
        return prev && (prev.stars || 0) >= 1;
    }

    function livesHTML() {
        let h = '';
        for (let i = 0; i < MAX_LIVES; i++) {
            h += `<span class="pg-heart ${i < st.lives ? 'alive' : 'lost'}">❤️</span>`;
        }
        return `<div class="pg-lives">${h}</div>`;
    }

    function streakHTML() {
        if (st.streak < 2) return '';
        return `<div class="pg-streak">🔥 ${st.streak}</div>`;
    }

    // ── INIT ──────────────────────────────────────────────────────
    function init(container) {
        cleanup();
        st.container = container;
        loadProgress();
        showMap();
    }

    function cleanup() {
        _clearSpeedTimer();
        _clearPendingTimers();
        st.mode = 'map';
    }

    // ═══════════════════════════════════════════════════════════════
    //  A D V E N T U R E   M A P
    // ═══════════════════════════════════════════════════════════════
    function showMap() {
        _clearSpeedTimer();
        _clearPendingTimers();
        st.mode = 'map';
        const gp         = globalProgress();
        const totalWords  = KINGDOMS.reduce((s, k) => s + k.words.length, 0);
        const masteredPct = Math.round((gp.masteredWords / totalWords) * 100);
        const earnedBadges= _readBadges();
        const totalStars  = KINGDOMS.reduce((s, k) => s + (st.progress[k.id]?.stars || 0), 0);

        render(`
        <div class="pg-map-container">
            <!-- Header -->
            <div class="pg-map-header">
                <div class="pg-map-title-area">
                    <div class="pg-map-badge-icon">🗺️</div>
                    <div>
                        <h1 class="pg-map-title">مغامرة الكنوز اللغوية</h1>
                        <p class="pg-map-subtitle">رحلة ميرنا مع المفرد والجمع — ${totalWords} كلمة عربية في ٥ ممالك</p>
                    </div>
                </div>
                <div class="pg-map-stats-row">
                    <div class="pg-stat-pill gold">⭐ ${totalStars} / ${KINGDOMS.length * 3} نجمة</div>
                    <div class="pg-stat-pill purple">📖 ${gp.masteredWords} / ${totalWords} كلمة</div>
                    <div class="pg-stat-pill green">${masteredPct}% إتقان</div>
                </div>
                <!-- Master progress bar -->
                <div class="pg-master-bar-wrap">
                    <div class="pg-master-bar">
                        <div class="pg-master-fill" style="width:${masteredPct}%"></div>
                        <span class="pg-master-pct">${masteredPct}%</span>
                    </div>
                </div>
            </div>

            <!-- Kingdom Path -->
            <div class="pg-kingdoms-path">
                ${KINGDOMS.map((k, idx) => {
                    const unlocked = isKingdomUnlocked(k.id);
                    const pr       = st.progress[k.id] || {};
                    const stars    = pr.stars || 0;
                    const mastered = (pr.masteredSet || []).length;
                    const pct      = Math.round((mastered / k.words.length) * 100);
                    const complete = stars >= 3;

                    return `
                    <div class="pg-kingdom-row ${idx % 2 === 0 ? 'row-ltr' : 'row-rtl'}">
                        ${idx < KINGDOMS.length - 1 ? '<div class="pg-path-arrow">↓</div>' : ''}
                        <button class="pg-kingdom-card ${unlocked ? 'unlocked' : 'locked'} ${complete ? 'complete' : ''}"
                            style="--kclr: ${k.color}; --kclrd: ${k.colorDark};"
                            onclick="${unlocked ? `PluralsGame._enterKingdom(${k.id})` : ''}"
                            ${unlocked ? '' : 'disabled'}>

                            <div class="pg-kc-glow"></div>
                            <div class="pg-kc-left">
                                <div class="pg-kc-map-icon">${unlocked ? k.mapIcon : '🔒'}</div>
                                <div class="pg-kc-info">
                                    <div class="pg-kc-name">${k.name}</div>
                                    <div class="pg-kc-subtitle">${k.subtitle}</div>
                                    <div class="pg-kc-meta">
                                        <span class="pg-kc-pill">📖 ${k.words.length} كلمة</span>
                                        ${unlocked ? `<span class="pg-kc-pill prog">✅ ${mastered} مُتقَنة</span>` : '<span class="pg-kc-pill lock">مقفلة 🔒</span>'}
                                    </div>
                                </div>
                            </div>
                            <div class="pg-kc-right">
                                ${unlocked ? `
                                    <div class="pg-kc-stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
                                    <div class="pg-kc-pct-bar">
                                        <div class="pg-kc-pct-fill" style="width:${pct}%;background:${k.color};"></div>
                                    </div>
                                    <div class="pg-kc-pct-txt">${pct}% إتقان</div>
                                    ${complete ? '<div class="pg-kc-complete-badge">مكتملة 🏆</div>' : '<div class="pg-kc-enter-cta">ادخلي ↗</div>'}
                                ` : `<div class="pg-kc-lock-text">أكملي المملكة السابقة لفتحها</div>`}
                            </div>
                        </button>
                    </div>`;
                }).join('')}
            </div>

            <!-- Badges Section -->
            ${earnedBadges.length ? `
            <div class="pg-badges-section">
                <div class="pg-badges-title">🎖️ أوسمة ميرنا</div>
                <div class="pg-badges-row">
                    ${BADGES.filter(b => earnedBadges.includes(b.id)).map(b => `
                    <div class="pg-badge-pill" title="${b.desc}">
                        <span>${b.icon}</span>
                        <span>${b.label}</span>
                    </div>`).join('')}
                </div>
            </div>` : ''}

            <!-- Encouragement tip -->
            <div class="pg-map-tip">
                <span class="pg-tip-star">💡</span>
                <span>كل مملكة بها 4 ألعاب ممتعة — تعلّمي، تحدّي، طابقي، وتسابقي في السرعة! اجمعي النجوم لتفتحي الممالك التالية ⭐</span>
            </div>
        </div>`);
    }

    // ═══════════════════════════════════════════════════════════════
    //  K I N G D O M   L O B B Y
    // ═══════════════════════════════════════════════════════════════
    function _enterKingdom(id) {
        st.kingdomId = id;
        st.lives     = MAX_LIVES;
        st.streak    = 0;
        const k  = currentKingdom();
        const pr = st.progress[id] || {};
        const mastered = (pr.masteredSet || []).length;
        const pct      = Math.round((mastered / k.words.length) * 100);

        render(`
        <div class="pg-klob-container" style="--kclr:${k.color};--kclrd:${k.colorDark};">
            <div class="pg-nav">
                <button class="pg-back" onclick="PluralsGame._showMap()">🗺️ الخريطة</button>
                <div class="pg-nav-title" style="color:${k.color};">${k.icon} ${k.name}</div>
                <div class="pg-nav-stars">${'⭐'.repeat(pr.stars || 0)}</div>
            </div>

            <!-- Kingdom header banner -->
            <div class="pg-klob-banner" style="background:${k.gradientFull};">
                <div class="pg-klob-banner-icon">${k.mapIcon}</div>
                <div class="pg-klob-banner-info">
                    <div class="pg-klob-name">${k.name}</div>
                    <div class="pg-klob-subtitle">${k.subtitle} · ${k.words.length} كلمة</div>
                    <div class="pg-klob-progress">
                        <div class="pg-klob-pbar">
                            <div class="pg-klob-pbar-fill" style="width:${pct}%;"></div>
                        </div>
                        <span class="pg-klob-pct">${mastered} / ${k.words.length} مُتقَنة (${pct}%)</span>
                    </div>
                </div>
                <div class="pg-klob-gem">${k.gem}</div>
            </div>

            <!-- 4 Game Mode Buttons -->
            <div class="pg-modes-grid">
                <button class="pg-mode-card flashcard-card" onclick="PluralsGame._startFlashcard()">
                    <div class="pg-mc-icon">🃏</div>
                    <div class="pg-mc-label">باب التعرّف</div>
                    <div class="pg-mc-desc">بطاقات ذكية — تعلّمي الكلمات بالتقليب</div>
                    <div class="pg-mc-pill">بدون وقت · كل الكلمات</div>
                </button>

                <button class="pg-mode-card quiz-card" onclick="PluralsGame._startQuiz()">
                    <div class="pg-mc-icon">⚡</div>
                    <div class="pg-mc-label">باب التحدي</div>
                    <div class="pg-mc-desc">اختاري الجواب الصحيح من 4 خيارات</div>
                    <div class="pg-mc-pill">❤️ 5 حياة · 20 سؤالاً</div>
                </button>

                <button class="pg-mode-card speed-card" onclick="PluralsGame._startSpeed()">
                    <div class="pg-mc-icon">🏎️</div>
                    <div class="pg-mc-label">باب السرعة ⚡</div>
                    <div class="pg-mc-desc">أجيبي بسرعة قبل انتهاء الوقت!</div>
                    <div class="pg-mc-pill">⏱ 10 ثوانٍ / سؤال</div>
                </button>

                <button class="pg-mode-card match-card" onclick="PluralsGame._startMatch()">
                    <div class="pg-mc-icon">🎯</div>
                    <div class="pg-mc-label">باب المطابقة</div>
                    <div class="pg-mc-desc">صلي كل مفرد بجمعه الصحيح</div>
                    <div class="pg-mc-pill">10 أزواج · تنافسي</div>
                </button>
            </div>

            <!-- Word preview chips -->
            <div class="pg-word-preview">
                <div class="pg-wp-title">نماذج من كلمات هذه المملكة:</div>
                <div class="pg-wp-chips">
                    ${shuffle(k.words).slice(0, 10).map(w =>
                        `<div class="pg-wp-chip"><span class="pg-wpc-s">${w.s}</span><span class="pg-wpc-arr">←</span><span class="pg-wpc-p">${w.p}</span></div>`
                    ).join('')}
                </div>
            </div>

            ${pr.highScore ? `<div class="pg-klob-hs">🏆 أفضل نتيجة: ${pr.highScore}%</div>` : ''}
        </div>`);
    }

    // ═══════════════════════════════════════════════════════════════
    //  M O D E  1 :  F L A S H C A R D S
    // ═══════════════════════════════════════════════════════════════
    function _startFlashcard() {
        st.mode    = 'flashcard';
        st.queue   = shuffle(currentKingdom().words);
        st.cardIdx = 0;
        st.flipped = false;
        _showFlashcard();
    }

    function _showFlashcard() {
        const k    = currentKingdom();
        const word = st.queue[st.cardIdx];
        const tot  = st.queue.length;
        const isLast = st.cardIdx === tot - 1;
        const pct = Math.round(((st.cardIdx) / tot) * 100);

        render(`
        <div class="pg-fc-container" style="--kclr:${k.color};">
            <div class="pg-nav">
                <button class="pg-back" onclick="PluralsGame._enterKingdom(${k.id})">← رجوع</button>
                <div class="pg-nav-title">🃏 ${st.cardIdx + 1} / ${tot}</div>
                <div class="pg-nav-title" style="color:${k.color};">${k.icon}</div>
            </div>
            <div class="pg-progress-bar"><div class="pg-pb-fill" style="width:${pct}%;background:${k.color};"></div></div>

            <div class="pg-fc-hint-top">انقري على البطاقة لترى الجمع 👆</div>

            <div class="pg-card-scene" onclick="PluralsGame._flipCard()">
                <div class="pg-card ${st.flipped ? 'pg-flipped' : ''}" id="pg-flip-card">
                    <div class="pg-card-front" style="border-color:${k.color};">
                        <div class="pg-cf-num">${st.cardIdx + 1}</div>
                        <div class="pg-cf-label">المفرد:</div>
                        <div class="pg-cf-word">${word.s}</div>
                        <div class="pg-cf-tap">👆 انقري</div>
                    </div>
                    <div class="pg-card-back" style="background:${k.gradient};border-color:${k.color};">
                        <div class="pg-cb-label">الجمع:</div>
                        <div class="pg-cb-word">${word.p}</div>
                        <div class="pg-cb-pair">${word.s} ↔ ${word.p}</div>
                    </div>
                </div>
            </div>

            <div class="pg-fc-actions">
                ${st.cardIdx > 0 ? `<button class="pg-fc-btn prev" onclick="PluralsGame._fcPrev()">← السابقة</button>` : '<span></span>'}
                <button class="pg-fc-btn flip" style="background:${k.color};" onclick="PluralsGame._flipCard()">
                    ${st.flipped ? '🔄 أخفِ' : '👁 أظهر الجمع'}
                </button>
                ${!isLast
                    ? `<button class="pg-fc-btn next" style="background:${k.color};" onclick="PluralsGame._fcNext()">التالية ←</button>`
                    : `<button class="pg-fc-btn done" onclick="PluralsGame._startQuiz()">🚀 ابدئي التحدي!</button>`}
            </div>
        </div>`);
    }

    function _flipCard() {
        st.flipped = !st.flipped;
        const card = document.getElementById('pg-flip-card');
        if (card) card.classList.toggle('pg-flipped', st.flipped);
        const btn = document.querySelector('.pg-fc-btn.flip');
        if (btn) btn.textContent = st.flipped ? '🔄 أخفِ' : '👁 أظهر الجمع';
    }
    function _fcPrev() { if (st.cardIdx > 0) { st.cardIdx--; st.flipped = false; _showFlashcard(); } }
    function _fcNext() { if (st.cardIdx < st.queue.length - 1) { st.cardIdx++; st.flipped = false; _showFlashcard(); } }

    // ═══════════════════════════════════════════════════════════════
    //  M O D E  2 :  Q U I Z  (with lives)
    // ═══════════════════════════════════════════════════════════════
    function _startQuiz() {
        const k    = currentKingdom();
        st.mode    = 'quiz';
        st.queue   = shuffle(k.words).slice(0, 20);
        st.cardIdx = 0;
        st.score   = 0;
        st.total   = st.queue.length;
        st.lives   = MAX_LIVES;
        st.streak  = 0;
        _showQuizQ();
    }

    function _showQuizQ() {
        const k    = currentKingdom();
        const word = st.queue[st.cardIdx];
        const allP = k.words.map(w => w.p);
        const wrong= distractors(word.p, allP, 3);
        const opts = shuffle([word.p, ...wrong]);
        const qNum = st.cardIdx + 1;

        render(`
        <div class="pg-quiz-container" style="--kclr:${k.color};">
            <div class="pg-nav">
                <button class="pg-back" onclick="PluralsGame._enterKingdom(${k.id})">← رجوع</button>
                <div style="display:flex;gap:8px;align-items:center;">
                    ${livesHTML()}
                    ${streakHTML()}
                </div>
                <div class="pg-nav-score">✅ ${st.score} / ${qNum - 1}</div>
            </div>
            <div class="pg-progress-bar">
                <div class="pg-pb-fill" style="width:${((st.cardIdx) / st.total) * 100}%;background:${k.color};"></div>
            </div>
            <div class="pg-quiz-counter">${qNum} / ${st.total}</div>

            <div class="pg-quiz-card" style="border-color:${k.color};">
                <div class="pg-qc-label">ما جمع هذه الكلمة؟</div>
                <div class="pg-qc-word">${word.s}</div>
            </div>

            <div class="pg-quiz-opts" id="pg-opts">
                ${opts.map((o, i) => `
                <button class="pg-opt" data-answer="${o}" data-correct="${o === word.p}"
                    onclick="PluralsGame._answerQuiz(this,'${o}','${word.p}')">
                    <span class="pg-opt-letter">${['أ','ب','ج','د'][i]}</span>
                    <span>${o}</span>
                </button>`).join('')}
            </div>
        </div>`);
    }

    function _answerQuiz(btn, chosen, correct) {
        const isRight = chosen === correct;
        document.querySelectorAll('#pg-opts .pg-opt').forEach(b => b.disabled = true);

        if (isRight) {
            btn.classList.add('pg-correct');
            st.score++;
            st.streak++;
            updateMetaStreak(st.streak);
            try { Utils.playSound('correct-sound'); } catch(e) {}
            if (st.streak >= 3) {
                btn.insertAdjacentHTML('afterend', '<div class="pg-streak-pop">🔥 سلسلة!</div>');
            }
        } else {
            btn.classList.add('pg-wrong');
            document.querySelectorAll('#pg-opts .pg-opt').forEach(b => {
                if (b.dataset.correct === 'true') b.classList.add('pg-correct');
            });
            st.streak = 0;
            st.lives  = Math.max(0, st.lives - 1);
            try { Utils.playSound('wrong-sound'); } catch(e) {}
        }

        _schedule(() => {
            if (st.mode !== 'quiz') return;
            st.cardIdx++;
            if (st.lives <= 0) {
                _showQuizResults(true); // died
            } else if (st.cardIdx < st.total) {
                _showQuizQ();
            } else {
                _showQuizResults(false);
            }
        }, isRight ? 850 : 1400);
    }

    function updateMetaStreak(streak) {
        try {
            const meta = JSON.parse(localStorage.getItem(STORAGE_KEY + '_meta') || '{}');
            meta.maxStreak = Math.max(meta.maxStreak || 0, streak);
            localStorage.setItem(STORAGE_KEY + '_meta', JSON.stringify(meta));
        } catch(e) {}
    }

    function _showQuizResults(died) {
        const k   = currentKingdom();
        const pct = st.total > 0 ? Math.round((st.score / st.total) * 100) : 0;
        const stars = pctToStars(pct);
        const masteredWords = st.queue.slice(0, st.cardIdx)
            .filter((_, i) => {
                // simplified: track correct words from queue
                return true; // We'll save all attempted at 70%+
            })
            .map(w => w.s);

        if (!died) {
            saveProgress(k.id, stars, pct, pct >= 70 ? masteredWords : []);
            if (pct === 100 && st.total >= 15) {
                try {
                    const meta = JSON.parse(localStorage.getItem(STORAGE_KEY + '_meta') || '{}');
                    meta.perfectQuizzes = (meta.perfectQuizzes || 0) + 1;
                    localStorage.setItem(STORAGE_KEY + '_meta', JSON.stringify(meta));
                    checkBadges();
                } catch(e) {}
            }
        }

        const emoji = died ? '💔' : pct >= 90 ? '🏆' : pct >= 70 ? '🌟' : '💪';
        const title = died
            ? 'انتهت الحياة — حاولي مجدداً!'
            : pct >= 90 ? 'إجابات مثالية!' : pct >= 70 ? 'أداء رائع!' : pct >= 50 ? 'جيد! راجعي البطاقات' : 'واصلي التدريب';

        if (!died && stars >= 2) { try { Utils.triggerConfetti(); } catch(e) {} }
        if (!died) { try { Utils.playSound('correct-sound'); } catch(e) {} }

        // Check if next kingdom unlocked
        const nextKingdom = KINGDOMS.find(kk => kk.id === k.id + 1);
        const justUnlocked = !died && stars >= 1 && nextKingdom && !isKingdomUnlocked(nextKingdom.id);

        render(`
        <div class="pg-results-container" style="--kclr:${k.color};--kgrad:${k.gradientFull};">
            <div class="pg-res-emoji">${emoji}</div>
            <h2 class="pg-res-title">${title}</h2>
            <div class="pg-res-score-card">
                <div class="pg-res-big">${st.score} / ${st.total}</div>
                <div class="pg-res-pct">${pct}%</div>
                <div class="pg-res-stars">${stars > 0 ? '⭐'.repeat(stars) + '☆'.repeat(3 - stars) : '☆☆☆'}</div>
                <div class="pg-res-lives">الحياة المتبقية: ${'❤️'.repeat(st.lives)}${'🖤'.repeat(MAX_LIVES - st.lives)}</div>
            </div>

            ${st.newBadges.length ? `
            <div class="pg-new-badges">
                <div class="pg-nb-title">🎉 وسام جديد حصلتِ عليه!</div>
                ${st.newBadges.map(b => `
                <div class="pg-nb-item">
                    <span class="pg-nb-icon">${b.icon}</span>
                    <div>
                        <div class="pg-nb-label">${b.label}</div>
                        <div class="pg-nb-desc">${b.desc}</div>
                    </div>
                </div>`).join('')}
            </div>` : ''}

            ${justUnlocked ? `
            <div class="pg-unlock-banner">
                🎊 مبروك! فتحتِ مملكة جديدة: <strong>${nextKingdom.name} ${nextKingdom.icon}</strong>
            </div>` : ''}

            <div class="pg-res-actions">
                ${died
                    ? `<button class="pg-ra-btn primary" onclick="PluralsGame._startQuiz()">🔄 حاولي مجدداً</button>
                       <button class="pg-ra-btn" onclick="PluralsGame._startFlashcard()">🃏 راجعي البطاقات</button>`
                    : `<button class="pg-ra-btn primary" style="background:${k.color};" onclick="PluralsGame._startQuiz()">🔄 العب مجدداً</button>
                       <button class="pg-ra-btn" onclick="PluralsGame._startSpeed()">🏎️ جربي السرعة!</button>
                       <button class="pg-ra-btn" onclick="PluralsGame._startMatch()">🎯 المطابقة</button>`
                }
                <button class="pg-ra-btn map-btn" onclick="PluralsGame._showMap()">🗺️ الخريطة</button>
                ${justUnlocked ? `<button class="pg-ra-btn next-btn" onclick="PluralsGame._enterKingdom(${nextKingdom.id})">👑 ${nextKingdom.name} ←</button>` : ''}
            </div>
        </div>`);
    }

    // ═══════════════════════════════════════════════════════════════
    //  M O D E  3 :  S P E E D   R U N  (timed)
    // ═══════════════════════════════════════════════════════════════
    let _speedTimer = null;

    function _startSpeed() {
        const k    = currentKingdom();
        st.mode    = 'speed';
        st.queue   = shuffle(k.words).slice(0, 15);
        st.cardIdx = 0;
        st.score   = 0;
        st.total   = st.queue.length;
        st.lives   = 3;
        st.streak  = 0;
        if (_speedTimer) clearInterval(_speedTimer);
        _showSpeedQ(10);
    }

    function _showSpeedQ(timeLeft) {
        if (st.mode !== 'speed') return;
        const k    = currentKingdom();
        const word = st.queue[st.cardIdx];
        const allP = k.words.map(w => w.p);
        const wrong= distractors(word.p, allP, 3);
        const opts = shuffle([word.p, ...wrong]);
        const pct  = ((timeLeft) / 10) * 100;

        render(`
        <div class="pg-speed-container" style="--kclr:${k.color};">
            <div class="pg-nav">
                <button class="pg-back" onclick="PluralsGame._clearSpeedTimer(); PluralsGame._enterKingdom(${k.id});">← رجوع</button>
                <div style="display:flex;gap:6px;align-items:center;">
                    ${livesHTML()}
                    ${streakHTML()}
                </div>
                <div class="pg-nav-score">✅ ${st.score}</div>
            </div>

            <!-- Timer bar -->
            <div class="pg-timer-wrap">
                <div class="pg-timer-bar">
                    <div class="pg-timer-fill ${timeLeft <= 3 ? 'danger' : ''}" style="width:${pct}%;background:${timeLeft <= 3 ? '#e74c3c' : k.color};"></div>
                </div>
                <div class="pg-timer-num ${timeLeft <= 3 ? 'danger' : ''}">⏱ ${timeLeft}</div>
            </div>

            <div class="pg-quiz-counter">${st.cardIdx + 1} / ${st.total}</div>

            <div class="pg-quiz-card speed-card-q" style="border-color:${k.color};">
                <div class="pg-qc-label">ما جمع هذه الكلمة؟</div>
                <div class="pg-qc-word">${word.s}</div>
            </div>

            <div class="pg-quiz-opts speed-opts" id="pg-speed-opts">
                ${opts.map((o, i) => `
                <button class="pg-opt" data-answer="${o}" data-correct="${o === word.p}"
                    onclick="PluralsGame._answerSpeed(this,'${o}','${word.p}')">
                    <span class="pg-opt-letter">${['أ','ب','ج','د'][i]}</span>
                    <span>${o}</span>
                </button>`).join('')}
            </div>
        </div>`);

        if (_speedTimer) clearInterval(_speedTimer);
        let t = timeLeft;
        _speedTimer = setInterval(() => {
            t--;
            const bar = document.querySelector('.pg-timer-fill');
            const num = document.querySelector('.pg-timer-num');
            if (bar) {
                bar.style.width = (t / 10 * 100) + '%';
                bar.style.background = t <= 3 ? '#e74c3c' : currentKingdom().color;
                bar.classList.toggle('danger', t <= 3);
            }
            if (num) {
                num.textContent = `⏱ ${t}`;
                num.classList.toggle('danger', t <= 3);
            }
            if (t <= 0) {
                _clearSpeedTimer();
                // Time's up — count as wrong
                st.lives--;
                st.streak = 0;
                try { Utils.playSound('wrong-sound'); } catch(e) {}
                _schedule(() => {
                    if (st.mode !== 'speed') return;
                    st.cardIdx++;
                    if (st.lives <= 0 || st.cardIdx >= st.total) {
                        _showSpeedResults();
                    } else {
                        _showSpeedQ(10);
                    }
                }, 500);
            }
        }, 1000);
    }

    function _answerSpeed(btn, chosen, correct) {
        _clearSpeedTimer();
        const isRight = chosen === correct;
        document.querySelectorAll('#pg-speed-opts .pg-opt').forEach(b => b.disabled = true);

        if (isRight) {
            btn.classList.add('pg-correct');
            st.score++;
            st.streak++;
            updateMetaStreak(st.streak);
            try { Utils.playSound('correct-sound'); } catch(e) {}
        } else {
            btn.classList.add('pg-wrong');
            document.querySelectorAll('#pg-speed-opts .pg-opt').forEach(b => {
                if (b.dataset.correct === 'true') b.classList.add('pg-correct');
            });
            st.streak = 0;
            st.lives  = Math.max(0, st.lives - 1);
            try { Utils.playSound('wrong-sound'); } catch(e) {}
        }

        _schedule(() => {
            if (st.mode !== 'speed') return;
            st.cardIdx++;
            if (st.lives <= 0 || st.cardIdx >= st.total) {
                _showSpeedResults();
            } else {
                _showSpeedQ(10);
            }
        }, isRight ? 700 : 1200);
    }

    function _clearSpeedTimer() {
        if (_speedTimer) { clearInterval(_speedTimer); _speedTimer = null; }
    }

    function _showSpeedResults() {
        _clearSpeedTimer();
        const k   = currentKingdom();
        const pct = Math.round((st.score / st.total) * 100);
        const stars = pctToStars(pct);
        saveProgress(k.id, stars, pct, []);
        if (stars >= 2) { try { Utils.triggerConfetti(); } catch(e) {} }

        const emoji = pct >= 90 ? '⚡🏆' : pct >= 70 ? '🚀🌟' : '💪⏱️';

        render(`
        <div class="pg-results-container" style="--kclr:${k.color};--kgrad:${k.gradientFull};">
            <div class="pg-res-emoji">${emoji}</div>
            <h2 class="pg-res-title">نتيجة السرعة</h2>
            <div class="pg-res-score-card">
                <div class="pg-res-big">${st.score} / ${st.total}</div>
                <div class="pg-res-pct">${pct}%</div>
                <div class="pg-res-stars">${stars > 0 ? '⭐'.repeat(stars) + '☆'.repeat(3 - stars) : '☆☆☆'}</div>
            </div>
            <div class="pg-res-actions">
                <button class="pg-ra-btn primary" style="background:${k.color};" onclick="PluralsGame._startSpeed()">🔄 مجدداً بسرعة!</button>
                <button class="pg-ra-btn" onclick="PluralsGame._startQuiz()">⚡ التحدي العادي</button>
                <button class="pg-ra-btn map-btn" onclick="PluralsGame._showMap()">🗺️ الخريطة</button>
            </div>
        </div>`);
    }

    // ═══════════════════════════════════════════════════════════════
    //  M O D E  4 :  M A T C H I N G
    // ═══════════════════════════════════════════════════════════════
    function _startMatch() {
        const k = currentKingdom();
        st.mode = 'match';
        const pairs = shuffle(k.words).slice(0, 10);
        st.matchState = {
            pairs,
            leftSel:     null,
            rightSel:    null,
            matched:     new Set(),
            wrongs:      0,
            rightOrder:  shuffle([...Array(pairs.length).keys()]),
            startTime:   Date.now(),
        };
        st.score = 0;
        st.total = pairs.length;
        _showMatch();
    }

    function _showMatch() {
        const k  = currentKingdom();
        const ms = st.matchState;
        const done = ms.matched.size === ms.pairs.length;
        const elapsed = Math.round((Date.now() - ms.startTime) / 1000);

        render(`
        <div class="pg-match-container" style="--kclr:${k.color};">
            <div class="pg-nav">
                <button class="pg-back" onclick="PluralsGame._enterKingdom(${k.id})">← رجوع</button>
                <div class="pg-nav-title">🎯 المطابقة</div>
                <div class="pg-nav-score">✅ ${ms.matched.size} / ${ms.pairs.length}</div>
            </div>

            <div class="pg-match-hint">صلي كل مفرد (يمين) بجمعه (يسار)!</div>

            <div class="pg-match-grid">
                <!-- Left: singular -->
                <div class="pg-match-col left-col">
                    ${ms.pairs.map((w, i) => {
                        const matched  = ms.matched.has(i);
                        const selected = ms.leftSel === i;
                        return `<button class="pg-match-chip left ${matched ? 'matched' : ''} ${selected ? 'selected' : ''}"
                            data-idx="${i}"
                            ${matched ? 'disabled' : ''}
                            onclick="PluralsGame._selectLeft(${i})"
                            style="${selected ? `border-color:${k.color};background:${k.color}22;` : ''}${matched ? 'border-color:#27ae60;background:#27ae6022;opacity:0.6;' : ''}"
                        >${matched ? '✓ ' : ''}${w.s}</button>`;
                    }).join('')}
                </div>

                <!-- Right: plural (shuffled) -->
                <div class="pg-match-col right-col">
                    ${ms.rightOrder.map(ri => {
                        const w        = ms.pairs[ri];
                        const matched  = ms.matched.has(ri);
                        const selected = ms.rightSel === ri;
                        return `<button class="pg-match-chip right ${matched ? 'matched' : ''} ${selected ? 'selected' : ''}"
                            data-idx="${ri}"
                            ${matched ? 'disabled' : ''}
                            onclick="PluralsGame._selectRight(${ri})"
                            style="${selected ? `border-color:${k.color};background:${k.color}22;` : ''}${matched ? 'border-color:#27ae60;background:#27ae6022;opacity:0.6;' : ''}"
                        >${matched ? '✓ ' : ''}${w.p}</button>`;
                    }).join('')}
                </div>
            </div>

            <div class="pg-match-footer">أخطاء: ${ms.wrongs} ❌</div>

            ${done ? `
            <div class="pg-match-done" style="--kclr:${k.color};">
                <div>🎉 ما شاء الله! أكملتِ المطابقة في ${elapsed} ثانية!</div>
                <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px;">
                    <button class="pg-ra-btn primary" style="background:${k.color};" onclick="PluralsGame._startMatch()">🔄 جولة أخرى</button>
                    <button class="pg-ra-btn" onclick="PluralsGame._startQuiz()">⚡ التحدي</button>
                    <button class="pg-ra-btn map-btn" onclick="PluralsGame._showMap()">🗺️ الخريطة</button>
                </div>
            </div>` : ''}
        </div>`);
    }

    function _selectLeft(idx) {
        const ms = st.matchState;
        if (ms.matched.has(idx)) return;
        ms.leftSel = ms.leftSel === idx ? null : idx;
        if (ms.leftSel !== null && ms.rightSel !== null) _checkMatch();
        else _showMatch();
    }

    function _selectRight(idx) {
        const ms = st.matchState;
        if (ms.matched.has(idx)) return;
        ms.rightSel = ms.rightSel === idx ? null : idx;
        if (ms.leftSel !== null && ms.rightSel !== null) _checkMatch();
        else _showMatch();
    }

    function _checkMatch() {
        const ms = st.matchState;
        const k  = currentKingdom();
        const li = ms.leftSel;
        const ri = ms.rightSel;
        const ok = li === ri;

        if (ok) {
            ms.matched.add(li);
            ms.leftSel  = null;
            ms.rightSel = null;
            st.score++;
            try { Utils.playSound('correct-sound'); } catch(e) {}
            if (ms.matched.size === ms.pairs.length) {
                const stars = ms.wrongs === 0 ? 3 : ms.wrongs <= 3 ? 2 : 1;
                saveProgress(k.id, stars, 100, ms.pairs.map(w => w.s));
                try { if (stars >= 2) Utils.triggerConfetti(); } catch(e) {}
            }
        } else {
            ms.wrongs++;
            try { Utils.playSound('wrong-sound'); } catch(e) {}
            _showMatch();
            _schedule(() => { if (st.mode === 'match') { ms.leftSel = null; ms.rightSel = null; _showMatch(); } }, 800);
            return;
        }
        _showMatch();
    }

    // ── PUBLIC API ─────────────────────────────────────────────────
    function _showMap() {
        _clearSpeedTimer();
        showMap();
    }

    return {
        init, cleanup,
        _showMap, _enterKingdom,
        _startFlashcard, _flipCard, _fcPrev, _fcNext,
        _startQuiz, _answerQuiz,
        _startSpeed, _answerSpeed, _clearSpeedTimer,
        _startMatch, _selectLeft, _selectRight,
    };

})();
