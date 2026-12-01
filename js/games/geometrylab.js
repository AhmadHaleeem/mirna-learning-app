// ==========================================================================
// MIRNA'S MAGIC GEOMETRY KINGDOM — مَمْلَكَةُ الهَنْدَسَةِ السِّحْرِيَّةِ لِمِيرْنا
// Designed for 8-9 year old Mirna (Grade 3 Elementary Geometry Curriculum)
// Covers all concepts from the school lesson whiteboard:
// 1. المستقيم (Straight Line): ليس له بداية ولا نهاية (س ع)
// 2. نصف المستقيم / الشعاع (Ray): له بداية وليس له نهاية [م و)
// 3. القطعة المستقيمة (Line Segment): لها بداية ولها نهاية [أ د] (تقاس بالمسطرة)
// 4. الخط المنحني المفتوح (Open Curve)
// 5. الخط المنحني المغلق (Closed Curve)
// 6. الخط المنكسر (Broken Line)
// 7. الزاوية (Angle): التقاء نصفي مستقيمين في نقطة مشتركة (الزاوية ن هـ و)
// 8. النقطة (Point): أثر رأس القلم على ورقة (النقطة م)
// ==========================================================================

const GeometryLab = (() => {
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
                if (type === 'fanfare') {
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
                    return;
                }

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
                } else if (type === 'laser') {
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(990, now);
                    osc.frequency.exponentialRampToValueAtTime(150, now + 0.3);
                    gain.gain.setValueAtTime(0.2, now);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
                    osc.start(now);
                    osc.stop(now + 0.3);
                } else {
                    // Click
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(700, now);
                    gain.gain.setValueAtTime(0.15, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
                    osc.start(now);
                    osc.stop(now + 0.08);
                }
            } catch (e) {
                console.warn('Audio error:', e);
            }
        },
        speak(text, onError) {
            const reportError = event => {
                if (['canceled', 'interrupted'].includes(event.error)) return;
                console.warn('Geometry speech could not play:', event.error);
                if (onError) onError();
            };
            if (typeof AudioCoordinator !== 'undefined') {
                AudioCoordinator.speak(text, { lang: 'ar-SA', rate: 0.88, onerror: reportError });
                return;
            }
            if (!('speechSynthesis' in window)) {
                reportError({ error: 'not-supported' });
                return;
            }
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'ar-SA';
            utterance.rate = 0.92;
            utterance.pitch = 1.05;
            utterance.onerror = reportError;
            window.speechSynthesis.speak(utterance);
        }
    };

    // ── 2. CURRICULUM DATA: THE 8 HEROES OF GEOMETRY ─────────────────────
    const HEROES = [
        {
            id: 'point',
            name: 'النقطة',
            subtitle: 'أصغر بطلة في الهندسة',
            reading: 'النقطة م',
            symbol: 'م •',
            properties: 'أثر رأس القلم على ورقة! ليس لها طول ولا عرض.',
            story: 'عندما تلمسين الورقة بطرف قلمكِ الجميل ✏️، تتركين نقطة! كل الأشكال والخطوط في الدنيا تبدأ من النقطة.',
            hasStart: false,
            hasEnd: false,
            canMeasure: false,
            startLabel: 'موقع محدد',
            endLabel: 'موقع محدد',
            color: '#ec4899',
            badgeBg: 'rgba(236,72,153,0.15)',
            icon: '🔴',
            svgType: 'point'
        },
        {
            id: 'line',
            name: 'المستقيم',
            subtitle: 'صاروخ الفضاء اللانهائي',
            reading: 'المستقيم (س ع) أو (ع س)',
            symbol: '(س ع) ⟵——⟶',
            properties: 'ليس له بداية ❌ وليس له نهاية ❌! يمتد من الطرفين إلى ما لا نهاية.',
            story: 'يمتلك سهمين في طرفيه ⟵ ⟶! يطير إلى اليمين بلا نهاية، ويطير إلى اليسار بلا نهاية! لذلك لا يمكن قياس طوله بالمسطرة أبداً!',
            hasStart: false,
            hasEnd: false,
            canMeasure: false,
            startLabel: '❌ ليس له بداية',
            endLabel: '❌ ليس له نهاية',
            color: '#ef4444',
            badgeBg: 'rgba(239,68,68,0.15)',
            icon: '🚀',
            svgType: 'line'
        },
        {
            id: 'ray',
            name: 'نصف المستقيم (الشعاع)',
            subtitle: 'شعاع الليزر والمصباح',
            reading: 'نصف مستقيم [م و)',
            symbol: '[م و) •——⟶',
            properties: 'له بداية ✅ وليس له نهاية ❌! يبدأ عند م ويمر بالنقطة و ثم يستمر بلا نهاية.',
            story: 'تخيلي مصباحاً يدويّاً 🔦 أو شعاع شمس ☀️! المصباح هو نقطة البداية، ونور الليزر ينطلق في الفضاء إلى ما لا نهاية! القوس المربع [ يمسك البداية، والقوس الدائري ) يترك السهم ينطلق!',
            hasStart: true,
            hasEnd: false,
            canMeasure: false,
            startLabel: '✅ له بداية (نقطة م)',
            endLabel: '❌ ليس له نهاية (سهم ممتد)',
            color: '#f59e0b',
            badgeBg: 'rgba(245,158,11,0.15)',
            icon: '🔦',
            svgType: 'ray'
        },
        {
            id: 'segment',
            name: 'القطعة المستقيمة',
            subtitle: 'عصا المسطرة الذهبية',
            reading: 'القطعة المستقيمة [أ د]',
            symbol: '[أ د] •——•',
            properties: 'لها بداية ✅ ولها نهاية ✅! يمكن قياس طولها بالمسطرة بالسنتيمتر 📏.',
            story: 'مثل قلم الرصاص ✏️ أو حبل القفز! يقف حارس بنقطة عند البداية وحارس بنقطة عند النهاية، والأقواس المربعة [أ د] تحرسها من الطرفين! نستطيع قياس طولها بالمسطرة بدقة (مثلاً ٦ سم)!',
            hasStart: true,
            hasEnd: true,
            canMeasure: true,
            startLabel: '✅ لها بداية (نقطة أ)',
            endLabel: '✅ لها نهاية (نقطة د)',
            color: '#3b82f6',
            badgeBg: 'rgba(59,130,246,0.15)',
            icon: '📏',
            svgType: 'segment'
        },
        {
            id: 'angle',
            name: 'الزاوية',
            subtitle: 'فم التمساح ومقص الأبطال',
            reading: 'الزاوية ن هـ و (الرأس هـ ^)',
            symbol: '∠ ن هـ و',
            properties: 'التقاء نصفي مستقيمين في نقطة مشتركة تسمى (رأس الزاوية).',
            story: 'مثل فم التمساح 🐊 أو مقص الخياطة ✂️ أو عقارب الساعة ⏰! يلتقي نصفا مستقيمين عند نقطة واحدة اسمها "رأس الزاوية"، وبينهما فتحة الزاوية السحرية!',
            hasStart: true,
            hasEnd: false,
            canMeasure: false,
            startLabel: 'رأس الزاوية (نقطة هـ)',
            endLabel: 'ضلعا الزاوية (نصفا مستقيم)',
            color: '#10b981',
            badgeBg: 'rgba(16,185,129,0.15)',
            icon: '📐',
            svgType: 'angle'
        },
        {
            id: 'open_curve',
            name: 'الخط المنحني المفتوح',
            subtitle: 'النهر الجاري والثعبان',
            reading: 'خط منحني مفتوح',
            symbol: '〰️ مفتوح',
            properties: 'خط متعرج ناعم طرفاه متباعدان وغير متصلين (لا يحبس ما بداخله).',
            story: 'مثل نهر يجري بين الجبال 🌊 أو حبل ملقى على العشب! طرفاه مفتوحان ولا يلتقيان أبداً.',
            hasStart: true,
            hasEnd: true,
            canMeasure: false,
            startLabel: 'طرف أول',
            endLabel: 'طرف ثانٍ (متباعدان)',
            color: '#06b6d4',
            badgeBg: 'rgba(6,182,212,0.15)',
            icon: '🌊',
            svgType: 'open_curve'
        },
        {
            id: 'closed_curve',
            name: 'الخط المنحني المغلق',
            subtitle: 'طوق الهولا هوب والبحيرة',
            reading: 'خط منحني مغلق',
            symbol: '⭕ مغلق',
            properties: 'خط منحني يلتقي طرفاه تماماً، فيحبس ما بداخله ويقسم السطح إلى داخل وخارج.',
            story: 'مثل طوق الهولا هوب 🛟 أو إسوارة يد جميلة! نرسم خطاً مغلقاً ونضع نقطة داخله وأخرى خارجه.',
            hasStart: false,
            hasEnd: false,
            canMeasure: false,
            startLabel: 'مغلق تماماً',
            endLabel: 'يحبس ما بداخله',
            color: '#8b5cf6',
            badgeBg: 'rgba(139,92,246,0.15)',
            icon: '🛟',
            svgType: 'closed_curve'
        },
        {
            id: 'broken_line',
            name: 'الخط المنكسر',
            subtitle: 'صاعقة البرق وقمم الجبال',
            reading: 'خط منكسر',
            symbol: '⚡ منكسر',
            properties: 'خط مكون من عدة قطع مستقيمة متتابعة تنكسر وتغير اتجاهها.',
            story: 'مثل صاعقة البرق في السماء ⚡ أو مسار تسلق الجبال 🧗‍♀️! قطع مستقيمة تتصل ببعضها في زوايا منكسرة.',
            hasStart: true,
            hasEnd: true,
            canMeasure: false,
            startLabel: 'طرف البداية',
            endLabel: 'طرف النهاية',
            color: '#d97706',
            badgeBg: 'rgba(217,119,6,0.15)',
            icon: '⚡',
            svgType: 'broken_line'
        }
    ];

    // ── 3. DETECTIVE QUIZ CHALLENGES (12 QUESTIONS) ───────────────────────
    const QUIZ_QUESTIONS = [
        {
            id: 1,
            q: 'خط ليس له بداية ❌ وليس له نهاية ❌ ويمتد بسهمين.. فمن أكون؟',
            icon: '🚀',
            options: ['المستقيم', 'نصف المستقيم', 'القطعة المستقيمة', 'الزاوية'],
            correct: 'المستقيم',
            clue: 'المستقيم سهمان من الطرفين يطيران في الفضاء بلا بداية ولا نهاية!'
        },
        {
            id: 2,
            q: 'خط له بداية بنقطة محددة ✅ ولكن ليس له نهاية ❌.. فمن أكون؟',
            icon: '🔦',
            options: ['القطعة المستقيمة', 'نصف المستقيم (الشعاع)', 'المستقيم', 'النقطة'],
            correct: 'نصف المستقيم (الشعاع)',
            clue: 'نصف المستقيم مثل ليزر المصباح، ينطلق من يدكِ بلا نهاية!'
        },
        {
            id: 3,
            q: 'خط له بداية ✅ وله نهاية ✅ ويمكن لميرنا قياس طوله بالمسطرة 📏.. فمن أكون؟',
            icon: '📏',
            options: ['المستقيم', 'نصف المستقيم', 'القطعة المستقيمة', 'الخط المنكسر'],
            correct: 'القطعة المستقيمة',
            clue: 'القطعة المستقيمة محصورة بين نقطتين، ولذلك يمكننا قياسها بالسنتيمتر!'
        },
        {
            id: 4,
            q: 'أثر رأس القلم الجميل على الورقة ✏️.. فمن أكون؟',
            icon: '🔴',
            options: ['الزاوية', 'النقطة', 'المستقيم', 'القطعة المستقيمة'],
            correct: 'النقطة',
            clue: 'النقطة هي مجرد لمسة برأس القلم على الورقة!'
        },
        {
            id: 5,
            q: 'ينتج عن التقاء نصفي مستقيمين في نقطة مشتركة تسمى (الرأس).. فمن أكون؟',
            icon: '📐',
            options: ['الزاوية', 'الخط المنكسر', 'النقطة', 'المستقيم'],
            correct: 'الزاوية',
            clue: 'الزاوية مثل فم التمساح أو المقص، تتكون من نصفي مستقيمين يلتقيان في رأس الزاوية!'
        },
        {
            id: 6,
            q: 'كيف نكتب رمز القطعة المستقيمة بين النقطتين (أ) و (د)؟',
            icon: '📝',
            options: ['[أ د]', '(أ د)', '[أ د)', 'أ د'],
            correct: '[أ د]',
            clue: 'الأقواس المربعة [ ] تحرس نقطة البداية ونقطة النهاية!'
        },
        {
            id: 7,
            q: 'كيف نكتب رمز نصف المستقيم الذي يبدأ عند (م) ويمتد عند (و)؟',
            icon: '🔤',
            options: ['[م و)', '(م و)', '[م و]', 'م و'],
            correct: '[م و)',
            clue: 'قوس مربع [ عند نقطة البداية (م)، وقوس دائري ) عند السهم الممتد (و)!'
        },
        {
            id: 8,
            q: 'خط منحني يلتقي طرفاه تماماً ويحبس ما بداخله مثل الطوق أو البحيرة.. فمن أكون؟',
            icon: '🛟',
            options: ['خط منحني مغلق', 'خط منحني مفتوح', 'خط منكسر', 'مستقيم'],
            correct: 'خط منحني مغلق',
            clue: 'الخط المنحني المغلق مقفل من كل جانب مثل الحلقة الدائرية!'
        },
        {
            id: 9,
            q: 'خط مكون من عدة قطع مستقيمة متتابعة تنكسر مثل البرق ⚡.. فمن أكون؟',
            icon: '⚡',
            options: ['الخط المنكسر', 'الخط المنحني', 'القطعة المستقيمة', 'الشعاع'],
            correct: 'الخط المنكسر',
            clue: 'الخط المنكسر ينكسر في زوايا حادة ومنفرجة مثل صاعقة البرق!'
        },
        {
            id: 10,
            q: 'في الزاوية (ن هـ و)، ما هو الحرف الذي يمثل رأس الزاوية؟',
            icon: '🎯',
            options: ['الحرف هـ (الأوسط)', 'الحرف ن', 'الحرف و', 'كل الحروف'],
            correct: 'الحرف هـ (الأوسط)',
            clue: 'رأس الزاوية هو دائماً الحرف الذي في المنتصف (هـ) وفوقه علامة الزاوية ^!'
        },
        {
            id: 11,
            q: 'أي من الأشكال التالية نستطيع قياس طوله بدقة بالمسطرة المدرسية؟',
            icon: '📏',
            options: ['القطعة المستقيمة فقط', 'المستقيم فقط', 'نصف المستقيم فقط', 'كل ما سبق'],
            correct: 'القطعة المستقيمة فقط',
            clue: 'فقط القطعة المستقيمة لأن لها بداية ونهاية محددتين!'
        },
        {
            id: 12,
            q: 'خط مثل النهر الجاري 🌊 طرفاه متباعدان ولا يلتقيان.. فمن أكون؟',
            icon: '〰️',
            options: ['خط منحني مفتوح', 'خط منحني مغلق', 'مستقيم', 'زاوية'],
            correct: 'خط منحني مفتوح',
            clue: 'الخط المنحني المفتوح له طرفان حران لا يغلقان على شيء!'
        }
    ];

    // ── 4. OFFICIAL SCHOOL PAPER EXAM (20 MARKS) ──────────────────────────
    const PAPER_EXAM = {
        school: 'مدرسة مناهل الخيرات الابتدائية',
        stage: 'الصف الثالث الأساسي — الفصل الدراسي الأول',
        subject: 'الرياضيات • مادة الهندسة والأشكال الهندسية',
        title: 'ورقة الامتحان التجريبي في الهندسة',
        totalMarks: 20,
        parts: [
            {
                id: 'part1',
                title: 'السؤال الأول: اختر الإجابة الصحيحة بالخصائص الهندسية',
                marks: 5,
                instruction: 'ضعي دائرة حول الإجابة الصحيحة لكل خاصية هندسية:',
                items: [
                    { id: 1, text: '١. خط ليس له بداية وليس له نهاية:', options: ['المستقيم', 'نصف المستقيم', 'القطعة المستقيمة'], correct: 'المستقيم', clue: 'المستقيم يمتد من الطرفين بلا توقف!' },
                    { id: 2, text: '٢. خط له بداية وليس له نهاية:', options: ['القطعة المستقيمة', 'نصف المستقيم', 'المستقيم'], correct: 'نصف المستقيم', clue: 'نصف المستقيم يبدأ بنقطة ويمتد للأبد!' },
                    { id: 3, text: '٣. خط لها بداية ولها نهاية ويمكن قياسها بالمسطرة:', options: ['القطعة المستقيمة', 'المستقيم', 'الشعاع'], correct: 'القطعة المستقيمة', clue: 'القطعة المستقيمة محددة الطرفين بالمسطرة!' },
                    { id: 4, text: '٤. أثر رأس القلم على الورقة هو:', options: ['النقطة', 'المستقيم', 'الزاوية'], correct: 'النقطة', clue: 'النقطة هي أثر لمسة القلم على الورقة!' },
                    { id: 5, text: '٥. ناتجة عن التقاء نصفي مستقيمين في نقطة مشتركة:', options: ['الزاوية', 'الخط المنكسر', 'النقطة'], correct: 'الزاوية', clue: 'نصفا مستقيمين يلتقيان في نقطة مشتركة = زاوية!' }
                ]
            },
            {
                id: 'part2',
                title: 'السؤال الثاني: قراءة الرموز الهندسية وكتابتها',
                marks: 5,
                instruction: 'صلي أو اختاري الرمز المناسب لكل شكل هندسي:',
                items: [
                    { id: 1, text: '١. رمز القطعة المستقيمة بين النقطتين أ و د هو:', options: ['[أ د]', '(أ د)', '[أ د)'], correct: '[أ د]', clue: 'أقواس مربعة [ ] تحرس الطرفين!' },
                    { id: 2, text: '٢. رمز نصف المستقيم الذي يبدأ عند م ويمتد عند و هو:', options: ['[م و)', '[م و]', '(م و)'], correct: '[م و)', clue: 'قوس مربع عند البداية وقوس دائري عند الامتداد!' },
                    { id: 3, text: '٣. رمز المستقيم المار بالنقطتين س و ع هو:', options: ['(س ع)', '[س ع]', '[س ع)'], correct: '(س ع)', clue: 'أقواس دائرية ( ) تدل على الامتداد اللانهائي!' },
                    { id: 4, text: '٤. في الزاوية ن هـ و، رأس الزاوية هو:', options: ['النقطة هـ', 'النقطة ن', 'النقطة و'], correct: 'النقطة هـ', clue: 'الحرف الأوسط هو دائماً رأس الزاوية!' },
                    { id: 5, text: '٥. الشكل (•——•) يمثل:', options: ['قطعة مستقيمة', 'مستقيم', 'شعاع'], correct: 'قطعة مستقيمة', clue: 'نقطتان على الطرفين = قطعة مستقيمة!' }
                ]
            },
            {
                id: 'part3',
                title: 'السؤال الثالث: تصنيف أنواع الخطوط (مفتوح - مغلق - منكسر)',
                marks: 5,
                instruction: 'حددي نوع كل خط من الخطوط التالية بدقة:',
                items: [
                    { id: 1, text: '١. خط متموج ناعم طرفاه متباعدان لا يلتقيان:', options: ['خط منحني مفتوح', 'خط منحني مغلق', 'خط منكسر'], correct: 'خط منحني مفتوح', clue: 'طرفاه متباعدان = مفتوح!' },
                    { id: 2, text: '٢. خط يلتقي طرفاه تماماً ويحبس ما بداخله:', options: ['خط منحني مغلق', 'خط منحني مفتوح', 'خط مستقيم'], correct: 'خط منحني مغلق', clue: 'ملتف ومقفل مثل الدائرة = مغلق!' },
                    { id: 3, text: '٣. خط يشبه صاعقة البرق ⚡ مكون من قطع مستقيمة متصلة:', options: ['خط منكسر', 'خط منحني', 'قطعة مستقيمة'], correct: 'خط منكسر', clue: 'قطع مستقيمة تنكسر في زوايا = خط منكسر!' },
                    { id: 4, text: '٤. هل يمكن قياس طول المستقيم بالمسطرة؟', options: ['لا يمكن أبداً', 'نعم يمكن', 'أحياناً'], correct: 'لا يمكن أبداً', clue: 'لأنه يمتد إلى ما لا نهاية بلا توقف!' },
                    { id: 5, text: '٥. هل للخط المنحني المغلق بداية ونهاية ظاهرتان؟', options: ['لا، لأنه متصل ومقفل', 'نعم له بداية فقط', 'نعم له نهاية فقط'], correct: 'لا، لأنه متصل ومقفل', clue: 'الخط المغلق متصل تماماً!' }
                ]
            },
            {
                id: 'part4',
                title: 'السؤال الرابع: صح أم خطأ في قواعد الهندسة',
                marks: 5,
                instruction: 'حددي صح (✔️) أو خطأ (❌) لكل عبارة هندسية:',
                items: [
                    { id: 1, text: '١. القطعة المستقيمة لها بداية ولها نهاية ويمكن قياسها بالمسطرة.', options: ['صح ✔️', 'خطأ ❌'], correct: 'صح ✔️', clue: 'صحيح ١٠٠٪ لأن طرفيها محصوران بين نقطتين!' },
                    { id: 2, text: '٢. نصف المستقيم له بداية وله نهاية.', options: ['خطأ ❌', 'صح ✔️'], correct: 'خطأ ❌', clue: 'خطأ! نصف المستقيم له بداية ولكن ليس له نهاية!' },
                    { id: 3, text: '٣. المستقيم ليس له بداية وليس له نهاية.', options: ['صح ✔️', 'خطأ ❌'], correct: 'صح ✔️', clue: 'صحيح ١٠٠٪! يمتد من كلا الطرفين بلا حدود.' },
                    { id: 4, text: '٤. الزاوية تتكون من التقاء قطعتين مستقيمتين فقط دون رأس.', options: ['خطأ ❌', 'صح ✔️'], correct: 'خطأ ❌', clue: 'خطأ! الزاوية هي التقاء نصفي مستقيمين في نقطة مشتركة تسمى الرأس.' },
                    { id: 5, text: '٥. النقطة هي أثر رأس القلم على الورقة.', options: ['صح ✔️', 'خطأ ❌'], correct: 'صح ✔️', clue: 'صحيح ١٠٠٪! هذا هو التعريف الدقيق للنقطة.' }
                ]
            }
        ]
    };

    // ── 5. STATE MANAGEMENT ───────────────────────────────────────────────
    const state = {
        activeTab: 'journey',
        selectedHero: 'segment',
        stars: 0,
        rewarded: [],
        storageWarning: '',
        // Sandbox state
        sandboxTool: 'segment', // 'segment', 'line', 'ray', 'angle', 'curve_open', 'curve_closed', 'broken'
        angleDegrees: 55,
        segmentLengthCm: 7,
        // Quiz state
        quizIndex: 0,
        quizScore: 0,
        quizStreak: 0,
        quizFeedback: null,
        quizFinished: false,
        // Symbols Game state
        symbolMatches: {}, // shapeId -> selectedSymbol
        symbolFeedback: null,
        // Paper Exam state
        examAnswers: {
            part1: {},
            part2: {},
            part3: {},
            part4: {}
        },
        examGraded: false,
        examScore: 0,
        examMessage: '',
        showModelAnswers: false,
        showCertificate: false
    };

    function saveRewards() {
        try {
            localStorage.setItem('mirna_geo_stars', String(state.stars));
            localStorage.setItem('mirna_geo_rewards', JSON.stringify(state.rewarded));
        } catch (error) {
            console.warn('Geometry rewards could not be saved:', error);
            state.storageWarning = 'تعذّر حفظ النجوم على هذا الجهاز.';
        }
    }

    function awardOnce(key, stars) {
        if (state.rewarded.includes(key)) return;
        state.rewarded.push(key);
        state.stars += stars;
        saveRewards();
        if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
            app.addReward(stars, stars * 10);
        }
    }

    function handleJourneyClick(event) {
        const button = event.target.closest('[data-gj]');
        if (button && domContainer.contains(button)) GeometryJourney.handle(button.dataset.gj, button.dataset.value);
    }

    let shapeSvgCounter = 0;

    // ── 6. SVG SHAPE GENERATOR HELPER ─────────────────────────────────────
    function renderShapeSVG(type, width = 280, height = 110, animated = true) {
        const uid = ++shapeSvgCounter;
        if (type === 'point') {
            return `
                <svg width="${width}" height="${height}" viewBox="0 0 280 110" class="geo-svg-preview">
                    <defs>
                        <radialGradient id="ptGlow-${uid}" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stop-color="#ec4899" stop-opacity="1"/>
                            <stop offset="70%" stop-color="#db2777" stop-opacity="0.8"/>
                            <stop offset="100%" stop-color="#db2777" stop-opacity="0"/>
                        </radialGradient>
                    </defs>
                    <!-- Ripple wave -->
                    <circle cx="140" cy="55" r="28" fill="none" stroke="#ec4899" stroke-width="1.5" opacity="0.4" class="${animated ? 'geo-anim-pulse' : ''}"/>
                    <!-- Outer ring -->
                    <circle cx="140" cy="55" r="16" fill="rgba(236,72,153,0.2)" stroke="#f472b6" stroke-width="2"/>
                    <!-- Core dot -->
                    <circle cx="140" cy="55" r="9" fill="#fdf2f8" stroke="#ec4899" stroke-width="3"/>
                    <text x="140" y="94" font-size="14" font-weight="900" fill="#f472b6" text-anchor="middle" font-family="Cairo">النقطة م</text>
                </svg>
            `;
        }
        if (type === 'line') {
            return `
                <svg width="${width}" height="${height}" viewBox="0 0 280 110" class="geo-svg-preview">
                    <defs>
                        <marker id="arrLeft-${uid}" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                            <path d="M 10 0 L 0 5 L 10 10 z" fill="#ef4444"/>
                        </marker>
                        <marker id="arrRight-${uid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444"/>
                        </marker>
                    </defs>
                    <!-- Main Line with arrows on both ends -->
                    <line x1="25" y1="50" x2="255" y2="50" stroke="#ef4444" stroke-width="4.5" stroke-linecap="round" marker-start="url(#arrLeft-${uid})" marker-end="url(#arrRight-${uid})"/>
                    <!-- Points on line -->
                    <circle cx="85" cy="50" r="5.5" fill="#ffffff" stroke="#ef4444" stroke-width="2.5"/>
                    <text x="85" y="76" font-size="13" font-weight="900" fill="#fca5a5" text-anchor="middle" font-family="Cairo">س</text>
                    
                    <circle cx="195" cy="50" r="5.5" fill="#ffffff" stroke="#ef4444" stroke-width="2.5"/>
                    <text x="195" y="76" font-size="13" font-weight="900" fill="#fca5a5" text-anchor="middle" font-family="Cairo">ع</text>

                    <!-- Indicators -->
                    <text x="32" y="32" font-size="10" font-weight="800" fill="#f87171" text-anchor="middle" font-family="Cairo">بلا بداية ⟵</text>
                    <text x="248" y="32" font-size="10" font-weight="800" fill="#f87171" text-anchor="middle" font-family="Cairo">⟶ بلا نهاية</text>
                </svg>
            `;
        }
        if (type === 'ray') {
            return `
                <svg width="${width}" height="${height}" viewBox="0 0 280 110" class="geo-svg-preview">
                    <defs>
                        <marker id="rayArr-${uid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill="#f59e0b"/>
                        </marker>
                    </defs>
                    <!-- Ray from Start Point to infinite arrow -->
                    <line x1="45" y1="50" x2="255" y2="50" stroke="#f59e0b" stroke-width="4.5" stroke-linecap="round" marker-end="url(#rayArr-${uid})"/>
                    
                    <!-- Fixed Start Point -->
                    <circle cx="45" cy="50" r="8" fill="#ffffff" stroke="#d97706" stroke-width="3.5"/>
                    <text x="45" y="78" font-size="13" font-weight="900" fill="#fde68a" text-anchor="middle" font-family="Cairo">م (البداية)</text>
                    
                    <!-- Floating point on ray -->
                    <circle cx="170" cy="50" r="5.5" fill="#ffffff" stroke="#f59e0b" stroke-width="2.5"/>
                    <text x="170" y="78" font-size="13" font-weight="900" fill="#fde68a" text-anchor="middle" font-family="Cairo">و</text>
                    
                    <text x="245" y="32" font-size="10" font-weight="800" fill="#fbbf24" text-anchor="middle" font-family="Cairo">⟶ بلا نهاية</text>
                </svg>
            `;
        }
        if (type === 'segment') {
            return `
                <svg width="${width}" height="${height}" viewBox="0 0 280 110" class="geo-svg-preview">
                    <!-- Segment line between 2 fixed points -->
                    <line x1="45" y1="50" x2="235" y2="50" stroke="#3b82f6" stroke-width="5" stroke-linecap="round"/>
                    
                    <!-- Endpoint A -->
                    <circle cx="45" cy="50" r="7.5" fill="#ffffff" stroke="#1d4ed8" stroke-width="3.5"/>
                    <text x="45" y="78" font-size="13" font-weight="900" fill="#93c5fd" text-anchor="middle" font-family="Cairo">أ (بداية)</text>
                    
                    <!-- Endpoint D -->
                    <circle cx="235" cy="50" r="7.5" fill="#ffffff" stroke="#1d4ed8" stroke-width="3.5"/>
                    <text x="235" y="78" font-size="13" font-weight="900" fill="#93c5fd" text-anchor="middle" font-family="Cairo">د (نهاية)</text>

                    <!-- Ruler dimension tag -->
                    <line x1="45" y1="28" x2="235" y2="28" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="3,3"/>
                    <text x="140" y="24" font-size="11" font-weight="900" fill="#60a5fa" text-anchor="middle" font-family="Cairo">📏 طول محدد (٧ سم)</text>
                </svg>
            `;
        }
        if (type === 'angle') {
            return `
                <svg width="${width}" height="${height}" viewBox="0 0 280 110" class="geo-svg-preview">
                    <defs>
                        <marker id="angArr-${uid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981"/>
                        </marker>
                    </defs>
                    <!-- Horizontal Ray -->
                    <line x1="80" y1="85" x2="250" y2="85" stroke="#10b981" stroke-width="4" marker-end="url(#angArr-${uid})"/>
                    <circle cx="190" cy="85" r="5" fill="#ffffff" stroke="#10b981" stroke-width="2"/>
                    <text x="190" y="103" font-size="12" font-weight="900" fill="#a7f3d0" text-anchor="middle" font-family="Cairo">و</text>

                    <!-- Slanted Ray -->
                    <line x1="80" y1="85" x2="220" y2="18" stroke="#10b981" stroke-width="4" marker-end="url(#angArr-${uid})"/>
                    <circle cx="170" cy="42" r="5" fill="#ffffff" stroke="#10b981" stroke-width="2"/>
                    <text x="160" y="32" font-size="12" font-weight="900" fill="#a7f3d0" text-anchor="middle" font-family="Cairo">ن</text>

                    <!-- Common Vertex H -->
                    <circle cx="80" cy="85" r="8" fill="#ffffff" stroke="#047857" stroke-width="3.5"/>
                    <text x="60" y="92" font-size="13" font-weight="900" fill="#34d399" text-anchor="middle" font-family="Cairo">هـ (الرأس)</text>

                    <!-- Angle Arc -->
                    <path d="M 125 85 A 45 45 0 0 0 115 62" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
                    <text x="140" y="68" font-size="10" font-weight="900" fill="#fde68a" font-family="Cairo">زاوية ∠</text>
                </svg>
            `;
        }
        if (type === 'open_curve') {
            return `
                <svg width="${width}" height="${height}" viewBox="0 0 280 110" class="geo-svg-preview">
                    <!-- Smooth flowing wave -->
                    <path d="M 30 70 C 70 10, 110 100, 150 40 S 210 90, 250 30" fill="none" stroke="#06b6d4" stroke-width="4.5" stroke-linecap="round"/>
                    <circle cx="30" cy="70" r="5.5" fill="#ffffff" stroke="#0891b2" stroke-width="2"/>
                    <circle cx="250" cy="30" r="5.5" fill="#ffffff" stroke="#0891b2" stroke-width="2"/>
                    <text x="140" y="98" font-size="12" font-weight="800" fill="#67e8f9" text-anchor="middle" font-family="Cairo">طرفان متباعدان (مفتوح 🌊)</text>
                </svg>
            `;
        }
        if (type === 'closed_curve') {
            return `
                <svg width="${width}" height="${height}" viewBox="0 0 280 110" class="geo-svg-preview">
                    <!-- Closed organic loop -->
                    <path d="M 140 20 C 200 15, 240 45, 230 75 C 220 100, 160 98, 120 95 C 70 90, 45 65, 60 40 C 75 15, 110 22, 140 20 Z" 
                          fill="rgba(139,92,246,0.15)" stroke="#8b5cf6" stroke-width="4" stroke-linejoin="round"/>
                    <circle cx="140" cy="58" r="14" fill="#a78bfa" opacity="0.3"/>
                    <text x="140" y="63" font-size="13" text-anchor="middle">🦢</text>
                    <text x="140" y="104" font-size="11" font-weight="800" fill="#c4b5fd" text-anchor="middle" font-family="Cairo">مقفل تماماً يحبس ما بداخله ⭕</text>
                </svg>
            `;
        }
        if (type === 'broken_line') {
            return `
                <svg width="${width}" height="${height}" viewBox="0 0 280 110" class="geo-svg-preview">
                    <!-- Lightning zig-zag segments -->
                    <polyline points="35,80 85,25 140,85 195,30 245,75" fill="none" stroke="#d97706" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="miter"/>
                    <circle cx="35" cy="80" r="5" fill="#ffffff" stroke="#d97706" stroke-width="2"/>
                    <circle cx="85" cy="25" r="5" fill="#ffffff" stroke="#d97706" stroke-width="2"/>
                    <circle cx="140" cy="85" r="5" fill="#ffffff" stroke="#d97706" stroke-width="2"/>
                    <circle cx="195" cy="30" r="5" fill="#ffffff" stroke="#d97706" stroke-width="2"/>
                    <circle cx="245" cy="75" r="5" fill="#ffffff" stroke="#d97706" stroke-width="2"/>
                    <text x="140" y="103" font-size="11" font-weight="800" fill="#fcd34d" text-anchor="middle" font-family="Cairo">قطع مستقيمة متتابعة منكسرة ⚡</text>
                </svg>
            `;
        }
        return '';
    }

    // ── 7. MAIN RENDER FUNCTION ───────────────────────────────────────────
    function render() {
        if (!domContainer) return;

        domContainer.innerHTML = `
            <div class="geo-shell" dir="rtl">
                <!-- Top Brand & Navigation Header -->
                <div class="geo-nav-bar">
                    <button class="geo-back-btn" onclick="app.exitGeometryLab()">
                        <span>🔙 العودة للرئيسية</span>
                    </button>

                    <div class="geo-brand">
                        <div class="geo-brand-icon">📐</div>
                        <div class="geo-brand-text">
                            <h2>مملكة الهندسة السحرية</h2>
                            <p>فكرة واحدة في كل مرة • نلعب ونتعلّم بلا استعجال</p>
                        </div>
                    </div>

                    <div class="geo-nav-stats">
                        <div class="geo-star-chip">
                            <span>⭐</span>
                            <span id="geo-star-count">${state.stars}</span>
                            <span>نجمة مشاركة</span>
                        </div>
                    </div>
                </div>

                ${state.storageWarning ? `<p class="gj-warning" role="alert">${state.storageWarning}</p>` : ''}
                <nav class="geo-tabs-dock" aria-label="أنشطة الهندسة">
                    <button class="geo-tab-btn ${state.activeTab === 'journey' ? 'active' : ''}" onclick="GeometryLab.setTab('journey')" ${state.activeTab === 'journey' ? 'aria-current="page"' : ''}>
                        <span>🗺️ رحلتي خطوة خطوة</span>
                    </button>
                    <details class="geo-extras" ${state.activeTab !== 'journey' ? 'open' : ''}>
                    <summary>🧰 أنشطة إضافية بعد اللعب</summary>
                    <div class="geo-extra-buttons">
                    <button class="geo-tab-btn ${state.activeTab === 'heroes' ? 'active' : ''}" onclick="GeometryLab.setTab('heroes')">
                        <span>🏰 بطاقات الشرح</span>
                    </button>
                    <button class="geo-tab-btn ${state.activeTab === 'sandbox' ? 'active' : ''}" onclick="GeometryLab.setTab('sandbox')">
                        <span>🧪 مختبر التجربة</span>
                    </button>
                    <button class="geo-tab-btn ${state.activeTab === 'quiz' ? 'active' : ''}" onclick="GeometryLab.setTab('quiz')">
                        <span>🎮 محققة الهندسة</span>
                    </button>
                    <button class="geo-tab-btn ${state.activeTab === 'symbols' ? 'active' : ''}" onclick="GeometryLab.setTab('symbols')">
                        <span>🔤 دليل الرموز</span>
                    </button>
                    <button class="geo-tab-btn ${state.activeTab === 'exam' ? 'active' : ''} geo-tab-exam-btn" onclick="GeometryLab.setTab('exam')">
                        <span>📄 ورقة تدريب اختيارية</span>
                    </button>
                    </div>
                    </details>
                </nav>

                <!-- Tab Content Body -->
                <div class="geo-content-area">
                    ${renderActiveTab()}
                </div>

                <!-- Certificate Modal -->
                ${renderCertificateModal()}
            </div>
        `;
    }

    function renderActiveTab() {
        switch (state.activeTab) {
            case 'journey': return GeometryJourney.render();
            case 'heroes': return renderHeroesTab();
            case 'sandbox': return renderSandboxTab();
            case 'quiz': return renderQuizTab();
            case 'symbols': return renderSymbolsTab();
            case 'exam': return renderExamTab();
            default: return GeometryJourney.render();
        }
    }

    // ── 8. TAB 1: HEROES SHOWCASE (الشرح والقصة السحرية) ───────────────────
    function renderHeroesTab() {
        const selected = HEROES.find(h => h.id === state.selectedHero) || HEROES[3];

        return `
            <div class="geo-heroes-panel">
                <!-- Welcome Banner Card -->
                <div class="geo-welcome-banner">
                    <div class="geo-wb-badge">💡 سر التفوق في الهندسة للصف الثالث</div>
                    <h3 class="geo-wb-title">أهلاً بكِ يا مهندستنا الذكية ميرنا! 🌸📐</h3>
                    <p class="geo-wb-desc">
                        خذي وقتكِ، ولا بأس أن تحتاجي مساعدة. هذه بطاقات للرجوع إليها؛ ابدئي بالرحلة خطوة خطوة إذا بدت كثيرة.
                    </p>
                </div>

                <!-- 8 Interactive Hero Cards Grid -->
                <div class="geo-heroes-grid">
                    ${HEROES.map(h => {
                        const isSelected = h.id === state.selectedHero;
                        return `
                            <div class="geo-hero-card ${isSelected ? 'selected' : ''}" role="button" tabindex="0"
                                 onkeydown="if (event.target === this && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); GeometryLab.selectHero('${h.id}'); }"
                                 onclick="GeometryLab.selectHero('${h.id}')"
                                 style="--hero-col: ${h.color}; --hero-bg: ${h.badgeBg};">
                                <div class="geo-card-top">
                                    <span class="geo-card-icon">${h.icon}</span>
                                    <span class="geo-card-badge">${h.reading}</span>
                                </div>
                                <h4 class="geo-card-name">${h.name}</h4>
                                <div class="geo-card-svg-wrap">
                                    ${renderShapeSVG(h.svgType, 220, 80, false)}
                                </div>
                                <p class="geo-card-summary">${h.properties}</p>
                                <button class="geo-mini-audio-btn" onclick="event.stopPropagation(); GeometryLab.speakHero('${h.id}')" title="استمعي للنطق">
                                    <span>🔊 اسمعي</span>
                                </button>
                            </div>
                        `;
                    }).join('')}
                </div>

                <!-- Deep Dive Spotlight Card -->
                <div class="geo-spotlight-card" style="--spot-col: ${selected.color};">
                    <div class="geo-spotlight-header">
                        <div class="geo-spotlight-title-group">
                            <span class="geo-spotlight-icon-big">${selected.icon}</span>
                            <div>
                                <span class="geo-spotlight-tag">البطل المُختار:</span>
                                <h3 class="geo-spotlight-title">${selected.name} (${selected.subtitle})</h3>
                                <div class="geo-spotlight-reading">طريقة القراءة والكتابة: <strong>${selected.reading}</strong> • الرمز: <strong>${selected.symbol}</strong></div>
                            </div>
                        </div>
                        <button class="geo-voice-btn" onclick="GeometryLab.speakHero('${selected.id}')">
                            <span>🔊 استمعي للقصة والشرح بصوت المعلمة</span>
                        </button>
                    </div>

                    <div class="geo-spotlight-body">
                        <!-- Big Interactive Illustration -->
                        <div class="geo-spotlight-drawing-box">
                            <div class="geo-drawing-label">الرسم التوضيحي المتحرك:</div>
                            ${renderShapeSVG(selected.svgType, 360, 130, true)}
                        </div>

                        <!-- Story Metaphor & Definition -->
                        <div class="geo-spotlight-info-box">
                            <div class="geo-rule-bubble">
                                <strong>التعريف والخاصية الأساسية:</strong><br>
                                ${selected.properties}
                            </div>
                            <div class="geo-story-bubble">
                                <strong>🌟 قصة البطل في خيال ميرنا:</strong><br>
                                ${selected.story}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Golden Comparison Matrix Table (المقارنة الذهبية الثلاثية) -->
                <div class="geo-matrix-card">
                    <div class="geo-matrix-head">
                        <span class="geo-matrix-badge">⭐ جدول الامتحان الذهبي</span>
                        <h3 class="geo-matrix-title">نقارن بين المستقيم ونصف المستقيم والقطعة المستقيمة</h3>
                    </div>

                    <div class="geo-table-responsive">
                        <table class="geo-comparison-table">
                            <thead>
                                <tr>
                                    <th>الشكل الهندسي</th>
                                    <th>الرسم الهندسي</th>
                                    <th>طريقة القراءة والرمز</th>
                                    <th>هل له بداية؟</th>
                                    <th>هل له نهاية؟</th>
                                    <th>هل يمكن قياس طوله بالمسطرة؟</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr class="row-line">
                                    <td><strong>المستقيم</strong> 🚀</td>
                                    <td>⟵—— س — ع ——⟶</td>
                                    <td>المستقيم (س ع)</td>
                                    <td><span class="pill-no">❌ ليس له بداية</span></td>
                                    <td><span class="pill-no">❌ ليس له نهاية</span></td>
                                    <td><span class="pill-no">❌ لا يمكن قياسه</span></td>
                                </tr>
                                <tr class="row-ray">
                                    <td><strong>نصف المستقيم (الشعاع)</strong> 🔦</td>
                                    <td>• م ———— و ———⟶</td>
                                    <td>نصف مستقيم [م و)</td>
                                    <td><span class="pill-yes">✅ له بداية (نقطة م)</span></td>
                                    <td><span class="pill-no">❌ ليس له نهاية</span></td>
                                    <td><span class="pill-no">❌ لا يمكن قياسه كاملاً</span></td>
                                </tr>
                                <tr class="row-segment">
                                    <td><strong>القطعة المستقيمة</strong> 📏</td>
                                    <td>• أ ——————— د •</td>
                                    <td>القطعة المستقيمة [أ د]</td>
                                    <td><span class="pill-yes">✅ لها بداية (نقطة أ)</span></td>
                                    <td><span class="pill-yes">✅ لها نهاية (نقطة د)</span></td>
                                    <td><span class="pill-yes">✅ نعم تقاس بالمسطرة 📏</span></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    }

    // ── 9. TAB 2: INTERACTIVE SANDBOX (مختبر الرسم السحري) ─────────────────
    function renderSandboxTab() {
        const tool = state.sandboxTool;

        return `
            <div class="geo-sandbox-panel">
                <div class="geo-sandbox-header">
                    <div>
                        <h3 class="geo-sb-title">🧪 مختبر المهندسة ميرنا للرسم والتجربة</h3>
                        <p class="geo-sb-sub">اختاري أداة هندسية، وجرّبي تحريكها ورؤية خواصها الهندسية بنفسكِ!</p>
                    </div>
                    <div class="geo-tool-selector">
                        <button class="geo-tool-btn ${tool === 'segment' ? 'active' : ''}" onclick="GeometryLab.setSandboxTool('segment')">
                            <span>📏 قطعة مستقيمة</span>
                        </button>
                        <button class="geo-tool-btn ${tool === 'line' ? 'active' : ''}" onclick="GeometryLab.setSandboxTool('line')">
                            <span>🚀 مستقيم لانهائي</span>
                        </button>
                        <button class="geo-tool-btn ${tool === 'ray' ? 'active' : ''}" onclick="GeometryLab.setSandboxTool('ray')">
                            <span>🔦 نصف مستقيم</span>
                        </button>
                        <button class="geo-tool-btn ${tool === 'angle' ? 'active' : ''}" onclick="GeometryLab.setSandboxTool('angle')">
                            <span>📐 زاوية متغيرة</span>
                        </button>
                        <button class="geo-tool-btn ${tool === 'curve_open' ? 'active' : ''}" onclick="GeometryLab.setSandboxTool('curve_open')">
                            <span>🌊 منحني مفتوح</span>
                        </button>
                        <button class="geo-tool-btn ${tool === 'curve_closed' ? 'active' : ''}" onclick="GeometryLab.setSandboxTool('curve_closed')">
                            <span>⭕ منحني مغلق</span>
                        </button>
                        <button class="geo-tool-btn ${tool === 'broken' ? 'active' : ''}" onclick="GeometryLab.setSandboxTool('broken')">
                            <span>⚡ خط منكسر</span>
                        </button>
                    </div>
                </div>

                <!-- Sandbox Live Canvas Arena -->
                <div class="geo-sandbox-arena">
                    ${renderSandboxStage(tool)}
                </div>

                <!-- Live Control Toggles -->
                <div class="geo-sandbox-controls">
                    ${renderSandboxControls(tool)}
                </div>
            </div>
        `;
    }

    function renderSandboxStage(tool) {
        if (tool === 'segment') {
            const lengthPx = state.segmentLengthCm * 24;
            return `
                <div class="geo-stage-box">
                    <div class="geo-stage-tag">📏 رسم القطعة المستقيمة [أ د] وقياسها بالمسطرة</div>
                    <svg width="100%" height="220" viewBox="0 0 500 200" class="geo-stage-svg">
                        <!-- Line segment -->
                        <line x1="80" y1="90" x2="${80 + lengthPx}" y2="90" stroke="#3b82f6" stroke-width="6" stroke-linecap="round"/>
                        <!-- Start Point A -->
                        <circle cx="80" cy="90" r="9" fill="#ffffff" stroke="#1d4ed8" stroke-width="4"/>
                        <text x="80" y="125" font-size="16" font-weight="900" fill="#93c5fd" text-anchor="middle" font-family="Cairo">أ (نقطة البداية)</text>
                        <!-- End Point D -->
                        <circle cx="${80 + lengthPx}" cy="90" r="9" fill="#ffffff" stroke="#1d4ed8" stroke-width="4"/>
                        <text x="${80 + lengthPx}" y="125" font-size="16" font-weight="900" fill="#93c5fd" text-anchor="middle" font-family="Cairo">د (نقطة النهاية)</text>
                        <!-- Ruler Visual under line -->
                        <rect x="70" y="145" width="${lengthPx + 20}" height="32" rx="4" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
                        <text x="${80 + lengthPx / 2}" y="166" font-size="14" font-weight="900" fill="#b45309" text-anchor="middle" font-family="Cairo">طول القطعة = ${state.segmentLengthCm} سم 📏</text>
                    </svg>
                    <div class="geo-stage-fact">
                        💡 <strong>الاستنتاج لميرنا:</strong> القطعة المستقيمة لها بداية [أ] ولها نهاية [د]، لذلك نستطيع إمساك المسطرة وقياس طولها بالسنتيمتر!
                        هذا تمثيل افتراضي؛ لا تقيسي الشاشة بمسطرة حقيقية.
                    </div>
                </div>
            `;
        }
        if (tool === 'line') {
            return `
                <div class="geo-stage-box">
                    <div class="geo-stage-tag">🚀 إطلاق المستقيم (س ع) في الفضاء اللانهائي</div>
                    <svg width="100%" height="200" viewBox="0 0 500 180" class="geo-stage-svg">
                        <defs>
                            <marker id="sbArrL" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                                <path d="M 10 0 L 0 5 L 10 10 z" fill="#ef4444"/>
                            </marker>
                            <marker id="sbArrR" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                                <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444"/>
                            </marker>
                        </defs>
                        <!-- Infinite glowing beam with double arrows -->
                        <line x1="20" y1="80" x2="480" y2="80" stroke="#ef4444" stroke-width="6" stroke-linecap="round" marker-start="url(#sbArrL)" marker-end="url(#sbArrR)"/>
                        <!-- Point S -->
                        <circle cx="150" cy="80" r="7" fill="#ffffff" stroke="#ef4444" stroke-width="3"/>
                        <text x="150" y="115" font-size="16" font-weight="900" fill="#fca5a5" text-anchor="middle" font-family="Cairo">س</text>
                        <!-- Point Ain -->
                        <circle cx="350" cy="80" r="7" fill="#ffffff" stroke="#ef4444" stroke-width="3"/>
                        <text x="350" y="115" font-size="16" font-weight="900" fill="#fca5a5" text-anchor="middle" font-family="Cairo">ع</text>
                        <text x="40" y="55" font-size="12" font-weight="800" fill="#f87171" font-family="Cairo">⟵ بلا بداية</text>
                        <text x="450" y="55" font-size="12" font-weight="800" fill="#f87171" text-anchor="end" font-family="Cairo">بلا نهاية ⟶</text>
                    </svg>
                    <div class="geo-stage-fact">
                        💡 <strong>الاستنتاج لميرنا:</strong> المستقيم لا يتوقف أبداً! يمر بالنقطتين س و ع ويطير في الفضاء يميناً ويساراً إلى الأبد!
                    </div>
                </div>
            `;
        }
        if (tool === 'ray') {
            return `
                <div class="geo-stage-box">
                    <div class="geo-stage-tag">🔦 إطلاق نصف المستقيم [م و) من نقطة البداية</div>
                    <svg width="100%" height="200" viewBox="0 0 500 180" class="geo-stage-svg">
                        <defs>
                            <marker id="sbRayArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                                <path d="M 0 0 L 10 5 L 0 10 z" fill="#f59e0b"/>
                            </marker>
                        </defs>
                        <!-- Ray beam -->
                        <line x1="60" y1="80" x2="475" y2="80" stroke="#f59e0b" stroke-width="6" stroke-linecap="round" marker-end="url(#sbRayArr)"/>
                        <!-- Start Point M -->
                        <circle cx="60" cy="80" r="10" fill="#ffffff" stroke="#d97706" stroke-width="4"/>
                        <text x="60" y="120" font-size="16" font-weight="900" fill="#fde68a" text-anchor="middle" font-family="Cairo">م (البداية 🔦)</text>
                        <!-- Point W -->
                        <circle cx="280" cy="80" r="7" fill="#ffffff" stroke="#f59e0b" stroke-width="3"/>
                        <text x="280" y="115" font-size="16" font-weight="900" fill="#fde68a" text-anchor="middle" font-family="Cairo">و</text>
                        <text x="450" y="55" font-size="12" font-weight="800" fill="#fbbf24" text-anchor="end" font-family="Cairo">بلا نهاية ⟶</text>
                    </svg>
                    <div class="geo-stage-fact">
                        💡 <strong>الاستنتاج لميرنا:</strong> نصف المستقيم يبدأ عند م ويمر بالنقطة و ويستمر بعدها. النقطة و ليست نهاية!
                    </div>
                </div>
            `;
        }
        if (tool === 'angle') {
            const rad = (state.angleDegrees * Math.PI) / 180;
            const armLen = 110;
            const x2 = 140 + Math.cos(rad) * armLen;
            const y2 = 140 - Math.sin(rad) * armLen;

            return `
                <div class="geo-stage-box">
                    <div class="geo-stage-tag">📐 فتح وإغلاق الزاوية ن هـ و (${state.angleDegrees} درجة)</div>
                    <svg width="100%" height="220" viewBox="0 0 500 200" class="geo-stage-svg">
                        <defs>
                            <marker id="sbAngArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                                <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981"/>
                            </marker>
                        </defs>
                        <!-- Base ray -->
                        <line x1="140" y1="140" x2="380" y2="140" stroke="#10b981" stroke-width="5" marker-end="url(#sbAngArr)"/>
                        <text x="320" y="165" font-size="15" font-weight="900" fill="#a7f3d0" font-family="Cairo">و</text>
                        <!-- Moving ray -->
                        <line x1="140" y1="140" x2="${x2}" y2="${y2}" stroke="#10b981" stroke-width="5" marker-end="url(#sbAngArr)"/>
                        <text x="${x2 - 15}" y="${y2 - 10}" font-size="15" font-weight="900" fill="#a7f3d0" font-family="Cairo">ن</text>
                        <!-- Common Vertex H -->
                        <circle cx="140" cy="140" r="10" fill="#ffffff" stroke="#047857" stroke-width="4"/>
                        <text x="100" y="148" font-size="17" font-weight="900" fill="#34d399" font-family="Cairo">هـ (الرأس)</text>
                        <!-- Angle Arc -->
                        <path d="M 195 140 A 55 55 0 0 0 ${140 + Math.cos(rad) * 55} ${140 - Math.sin(rad) * 55}" fill="none" stroke="#f59e0b" stroke-width="3"/>
                        <text x="210" y="125" font-size="13" font-weight="900" fill="#fde68a" font-family="Cairo">${state.angleDegrees}°</text>
                    </svg>
                    <div class="geo-stage-fact">
                        💡 <strong>الاستنتاج لميرنا:</strong> الزاوية تتكون من التقاء نصفي مستقيمين عند نقطة مشتركة تسمى (رأس الزاوية هـ)!
                    </div>
                </div>
            `;
        }
        if (tool === 'curve_open') {
            return `
                <div class="geo-stage-box">
                    <div class="geo-stage-tag">🌊 الخط المنحني المفتوح: النهر الجاري المفتوح</div>
                    <svg width="100%" height="200" viewBox="0 0 500 180" class="geo-stage-svg">
                        <path d="M 40 120 C 120 20, 200 160, 280 60 S 400 150, 460 50" fill="none" stroke="#06b6d4" stroke-width="6" stroke-linecap="round"/>
                        <circle cx="40" cy="120" r="8" fill="#ffffff" stroke="#0891b2" stroke-width="3"/>
                        <circle cx="460" cy="50" r="8" fill="#ffffff" stroke="#0891b2" stroke-width="3"/>
                        <text x="250" y="160" font-size="15" font-weight="900" fill="#67e8f9" text-anchor="middle" font-family="Cairo">طرفا الخط متباعدان وغير متصلين = خط منحني مفتوح 🌊</text>
                    </svg>
                    <div class="geo-stage-fact">
                        💡 <strong>الاستنتاج لميرنا:</strong> الخط المنحني المفتوح لا يحبس شيئاً بداخله لأن بدايته ونهايته متباعدتان!
                    </div>
                </div>
            `;
        }
        if (tool === 'curve_closed') {
            return `
                <div class="geo-stage-box">
                    <div class="geo-stage-tag">⭕ الخط المنحني المغلق: البحيرة المقفلة الحابسة</div>
                    <svg width="100%" height="200" viewBox="0 0 500 180" class="geo-stage-svg">
                        <path d="M 250 30 C 370 20, 440 65, 420 120 C 400 165, 300 165, 230 160 C 120 150, 70 110, 95 65 C 120 25, 180 35, 250 30 Z" 
                              fill="rgba(139,92,246,0.18)" stroke="#8b5cf6" stroke-width="6" stroke-linejoin="round"/>
                        <circle cx="250" cy="95" r="24" fill="#a78bfa" opacity="0.3"/>
                        <text x="250" y="102" font-size="20" text-anchor="middle">🦆</text>
                        <text x="250" y="140" font-size="13" font-weight="900" fill="#ddd6fe" text-anchor="middle" font-family="Cairo">نحدد داخل الخط وخارجه</text>
                    </svg>
                    <div class="geo-stage-fact">
                        💡 <strong>الاستنتاج لميرنا:</strong> الخط المنحني المغلق يلتقي طرفاه تماماً، فيقسم الورقة إلى (داخل الخط) و(خارج الخط)!
                    </div>
                </div>
            `;
        }
        if (tool === 'broken') {
            return `
                <div class="geo-stage-box">
                    <div class="geo-stage-tag">⚡ الخط المنكسر: صاعقة البرق المتعرجة</div>
                    <svg width="100%" height="200" viewBox="0 0 500 180" class="geo-stage-svg">
                        <polyline points="50,130 140,40 230,130 320,45 420,120" fill="none" stroke="#d97706" stroke-width="6" stroke-linecap="round" stroke-linejoin="miter"/>
                        <circle cx="50" cy="130" r="7" fill="#ffffff" stroke="#d97706" stroke-width="3"/>
                        <circle cx="140" cy="40" r="7" fill="#ffffff" stroke="#d97706" stroke-width="3"/>
                        <circle cx="230" cy="130" r="7" fill="#ffffff" stroke="#d97706" stroke-width="3"/>
                        <circle cx="320" cy="45" r="7" fill="#ffffff" stroke="#d97706" stroke-width="3"/>
                        <circle cx="420" cy="120" r="7" fill="#ffffff" stroke="#d97706" stroke-width="3"/>
                        <text x="250" y="165" font-size="14" font-weight="900" fill="#fcd34d" text-anchor="middle" font-family="Cairo">عدة قطع مستقيمة متصلة تنكسر وتغير اتجاهها = خط منكسر ⚡</text>
                    </svg>
                    <div class="geo-stage-fact">
                        💡 <strong>الاستنتاج لميرنا:</strong> الخط المنكسر ليس منحنياً، بل هو قطع مستقيمة تتصل ببعضها في رؤوس منكسرة!
                    </div>
                </div>
            `;
        }
        return '';
    }

    function renderSandboxControls(tool) {
        if (tool === 'segment') {
            return `
                <div class="geo-control-row">
                    <span class="geo-ctl-label">غيّري طول القطعة المستقيمة:</span>
                    <button class="geo-step-btn" onclick="GeometryLab.changeSegmentLength(-1)">➖ أقصر (-١ سم)</button>
                    <span class="geo-val-badge">📏 ${state.segmentLengthCm} سم</span>
                    <button class="geo-step-btn" onclick="GeometryLab.changeSegmentLength(1)">➕ أطول (+١ سم)</button>
                </div>
            `;
        }
        if (tool === 'angle') {
            return `
                <div class="geo-control-row">
                    <span class="geo-ctl-label">تحكمي في فتحة الزاوية ن هـ و:</span>
                    <button class="geo-step-btn" onclick="GeometryLab.changeAngle(-15)">📐 ضيّقي الزاوية (-١٥°)</button>
                    <span class="geo-val-badge">فتح الزاوية: ${state.angleDegrees}°</span>
                    <button class="geo-step-btn" onclick="GeometryLab.changeAngle(15)">📐 وسّعي الزاوية (+١٥°)</button>
                </div>
            `;
        }
        return `
            <div class="geo-control-row">
                <button class="geo-step-btn" onclick="GeometryLab.playToolAudio('${tool}')">
                    <span>🔊 استمعي لشرح هذا الشكل التفاعلي</span>
                </button>
            </div>
        `;
    }

    // ── 10. TAB 3: DETECTIVE QUIZ (لعبة محققة الهندسة الذكية) ──────────────
    function renderQuizTab() {
        if (state.quizFinished) return `
            <section class="gj-card">
                <h3>🌟 انتهت جولة المحققة!</h3>
                <p>إجابات صحيحة من أول محاولة: ${state.quizScore} من ${QUIZ_QUESTIONS.length}.</p>
                <p>هذه لعبة تدريب. لمتابعة الفهم والمراجعة، عودي إلى رحلتكِ.</p>
                <button class="geo-next-btn" onclick="GeometryLab.setTab('journey')">رحلتي خطوة خطوة</button>
                <button class="geo-restart-btn" onclick="GeometryLab.restartQuiz()">ألعب مجدداً</button>
            </section>`;
        const item = QUIZ_QUESTIONS[state.quizIndex % QUIZ_QUESTIONS.length];
        const total = QUIZ_QUESTIONS.length;

        return `
            <div class="geo-quiz-panel">
                <div class="geo-quiz-header">
                    <div class="geo-quiz-icon-badge">${item.icon}</div>
                    <div class="geo-quiz-title-wrap">
                        <span class="geo-quiz-tag">نتدرّب على مهل 🕵️‍♀️</span>
                        <h3 class="geo-quiz-title">محققة الهندسة الذكية: من أنا؟</h3>
                        <div class="geo-quiz-meta">السؤال ${state.quizIndex + 1} من ${total} • النقاط: ⭐ <strong>${state.quizScore}</strong></div>
                    </div>
                </div>

                <!-- Riddle Box -->
                <div class="geo-riddle-card">
                    <div class="geo-riddle-bubble">
                        <span class="riddle-quote">💬</span>
                        <h4 class="geo-riddle-text">${item.q}</h4>
                    </div>

                    <!-- Options Grid -->
                    <div class="geo-quiz-options-grid">
                        ${item.options.map(opt => {
                            const isSelected = state.quizFeedback && state.quizFeedback.choice === opt;
                            const isCorrectOpt = opt === item.correct;
                            let btnStateClass = '';
                            if (state.quizFeedback) {
                                if (isCorrectOpt) btnStateClass = 'opt-correct';
                                else if (isSelected) btnStateClass = 'opt-wrong';
                            }
                            return `
                                <button class="geo-quiz-opt-btn ${btnStateClass}" 
                                        onclick="GeometryLab.answerQuiz('${opt}')" ${state.quizFeedback ? 'disabled' : ''}>
                                    <span class="opt-bullet">✨</span>
                                    <span class="opt-text">${opt}</span>
                                </button>
                            `;
                        }).join('')}
                    </div>

                    <!-- Feedback Banner -->
                    ${state.quizFeedback ? `
                        <div class="geo-quiz-feedback ${state.quizFeedback.isCorrect ? 'fb-pass' : 'fb-fail'}">
                            <div class="fb-icon">${state.quizFeedback.isCorrect ? '🎉' : '🌸'}</div>
                            <div class="fb-text-wrap">
                                <strong>${state.quizFeedback.msg}</strong>
                                <small>${item.clue}</small>
                            </div>
                            <button class="geo-next-btn" onclick="GeometryLab.nextQuiz()">
                                <span>${state.quizIndex === total - 1 ? 'نهاية الجولة 🌟' : 'السؤال التالي ➔'}</span>
                            </button>
                        </div>
                    ` : ''}

                    <div class="geo-quiz-actions">
                        <button class="geo-restart-btn" onclick="GeometryLab.restartQuiz()">
                            <span>🔄 إعادة اللعبة من البداية</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // ── 11. TAB 4: SYMBOL DECODER (صائد الرموز والقراءة) ───────────────────
    function renderSymbolsTab() {
        const symbolCards = [
            { id: 'seg_ad', shapeName: 'القطعة المستقيمة [أ د]', symbol: '[أ د]', meaning: 'قطعة مستقيمة لها بداية (أ) ونهاية (د)', color: '#3b82f6', icon: '📏' },
            { id: 'ray_mw', shapeName: 'نصف المستقيم [م و)', symbol: '[م و)', meaning: 'له بداية (م) وليس له نهاية ويمتد عند (و)', color: '#f59e0b', icon: '🔦' },
            { id: 'line_sa', shapeName: 'المستقيم (س ع)', symbol: '(س ع)', meaning: 'ليس له بداية وليس له نهاية يمتد بسهمين', color: '#ef4444', icon: '🚀' },
            { id: 'angle_nho', shapeName: 'الزاوية ن هـ و', symbol: '∠ ن هـ و', meaning: 'التقاء نصفي مستقيمين والرأس هو هـ الأوسط', color: '#10b981', icon: '📐' }
        ];

        return `
            <div class="geo-symbols-panel">
                <div class="geo-symbols-header">
                    <span class="geo-sym-badge">🔤 جدول القراءة في السبورة المدرسية</span>
                    <h3 class="geo-sym-title">كيف نقرأ الرموز الهندسية ونكتبها كالأبطال؟</h3>
                    <p class="geo-sym-sub">
                        لاحظي الأقواس جيداً يا ميرنا! فالأقواس هي السر السحري الذي يكشف نوع كل خط فوراً!
                    </p>
                </div>

                <div class="geo-symbols-cards-grid">
                    ${symbolCards.map(sc => `
                        <div class="geo-sym-card" style="border-color:${sc.color};">
                            <div class="geo-sym-head" style="background:${sc.color};">
                                <span class="sym-icon">${sc.icon}</span>
                                <span class="sym-name">${sc.shapeName}</span>
                            </div>
                            <div class="geo-sym-body">
                                <div class="geo-sym-display">${sc.symbol}</div>
                                <div class="geo-sym-meaning">
                                    <strong>طريقة القراءة والمعنى:</strong><br>
                                    ${sc.meaning}
                                </div>
                                <button class="geo-mini-audio-btn" onclick="GeometryLab.speakText('${sc.shapeName}. يكتب: ${sc.symbol}. معناه: ${sc.meaning}')">
                                    <span>🔊 اسمعي القراءة</span>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <!-- Magic Brackets Secret Box -->
                <div class="geo-brackets-secret">
                    <h4 class="geo-secret-title">🪄 السر الذهبي للأقواس في مادة الهندسة:</h4>
                    <div class="geo-brackets-grid">
                        <div class="bracket-item">
                            <span class="brk-char">[   ]</span>
                            <strong>قوسان مربعان</strong>
                            <p>يحرسان البداية والنهاية = <strong>قطعة مستقيمة [أ د]</strong> لها بداية ولها نهاية!</p>
                        </div>
                        <div class="bracket-item">
                            <span class="brk-char">[   )</span>
                            <strong>قوس مربع وقوس دائري</strong>
                            <p>مربع للبداية ودائري للسهم الممتد = <strong>نصف مستقيم [م و)</strong> له بداية وليس له نهاية!</p>
                        </div>
                        <div class="bracket-item">
                            <span class="brk-char">(   )</span>
                            <strong>قوسان دائريان</strong>
                            <p>دائريان مفتوحان من الطرفين = <strong>مستقيم (س ع)</strong> ليس له بداية ولا نهاية!</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // ── 12. TAB 5: OFFICIAL PAPER EXAM (ورقة الامتحان المدرسي) ─────────────
    function calculatePaperScore() {
        let score = 0;
        PAPER_EXAM.parts.forEach(part => {
            part.items.forEach(it => {
                if (state.examAnswers[part.id] && state.examAnswers[part.id][it.id] === it.correct) {
                    score++;
                }
            });
        });
        return score;
    }

    function renderExamTab() {
        const currentScore = calculatePaperScore();
        const totalMarks = PAPER_EXAM.totalMarks;
        const answeredCount = PAPER_EXAM.parts.reduce((count, part) => count + part.items.filter(item => state.examAnswers[part.id][item.id]).length, 0);
        const percent = Math.round(((state.examGraded ? currentScore : answeredCount) / totalMarks) * 100);

        return `
            <div class="geo-exam-panel">
                <!-- Authentic School Exam Sheet Paper -->
                <div class="geo-paper-sheet" id="geo-paper-sheet-printable">
                    <!-- School Header -->
                    <div class="geo-paper-header">
                        <div class="geo-paper-crest">🏫📐</div>
                        <div class="geo-paper-titles">
                            <h3 class="geo-school-name">${PAPER_EXAM.school}</h3>
                            <div class="geo-school-stage">${PAPER_EXAM.stage}</div>
                            <h2 class="geo-exam-title">📄 ${PAPER_EXAM.title}</h2>
                        </div>
                        <div class="geo-paper-seal">
                            <span class="geo-seal-text">تدريب منزلي<br>اختياري</span>
                        </div>
                    </div>

                    <!-- Student Info Box -->
                    <div class="geo-student-info-grid">
                        <div class="geo-info-item">
                            <span class="info-label">اسم التلميذة:</span>
                            <strong class="info-val">ميرنا ⭐</strong>
                        </div>
                        <div class="geo-info-item">
                            <span class="info-label">الصف والمرحلة:</span>
                            <strong class="info-val">الصف الثالث الابتدائي</strong>
                        </div>
                        <div class="geo-info-item">
                            <span class="info-label">المادة والموضوع:</span>
                            <strong class="info-val">الرياضيات • الهندسة والأشكال</strong>
                        </div>
                        <div class="geo-info-item">
                            <span class="info-label">الدرجة الكلية:</span>
                            <strong class="info-val">٢٠ درجة</strong>
                        </div>
                    </div>

                    <!-- Quick Action Bar -->
                    <div class="geo-paper-actions-bar">
                        <div class="geo-actions-left">
                            <button class="geo-action-btn btn-gold" onclick="GeometryLab.solveExam100()" title="عرض الحلول النموذجية كاملة">
                                <span>📖 عرض نموذج للتعلّم (ليس نتيجة)</span>
                            </button>
                            <button class="geo-action-btn btn-reset" onclick="GeometryLab.resetExam()">
                                <span>🔄 مسح الورقة للتدرب ثانية</span>
                            </button>
                            <button class="geo-action-btn btn-print" onclick="GeometryLab.printCertificate()">
                                <span>🖨️ طباعة الورقة / PDF</span>
                            </button>
                        </div>
                        ${state.examGraded && !state.showModelAnswers && currentScore === 20 ? `
                            <button class="geo-action-btn btn-cert" onclick="GeometryLab.openCertificate()">
                                <span>🏆 عرض شهادة التميز الملكية الذهبية!</span>
                            </button>
                        ` : ''}
                    </div>
                    <p class="geo-exam-note">ورقة تدريب، وليست امتحاناً رسمياً أو دليلاً على الإتقان. عرض النموذج لا يمنح نجوماً أو شهادة.</p>
                    ${state.showModelAnswers ? '<p class="geo-exam-note" role="status">أنتِ تشاهدين الحل النموذجي. هذه ليست إجابات مستقلة. امسحي الورقة لبدء تدريب جديد.</p>' : ''}
                    ${state.examMessage ? `<p class="geo-exam-note" role="alert">${state.examMessage}</p>` : ''}

                    <!-- Exam Progress Bar -->
                    <div class="geo-exam-progress-wrap">
                        <div class="geo-ep-meta">
                            <span>${state.examGraded ? (state.showModelAnswers ? 'نموذج الإجابة، لا نتيجة للتلميذة' : `نتيجة هذه المحاولة: ${currentScore} من ${totalMarks}`) : `أسئلة أُجيب عنها: ${answeredCount} من ${totalMarks}`}</span>
                            <span>${state.examGraded ? 'انتهت المراجعة ✔️' : '✍️ خذي وقتكِ'}</span>
                        </div>
                        <div class="geo-ep-track">
                            <div class="geo-ep-fill" style="width: ${percent}%;"></div>
                        </div>
                    </div>

                    <!-- 4 EXAM PARTS -->
                    ${PAPER_EXAM.parts.map((part, pIdx) => `
                        <div class="geo-exam-section">
                            <div class="geo-sec-head">
                                <span class="geo-sec-badge">القسم ${pIdx + 1}</span>
                                <div class="geo-sec-meta">
                                    <h4 class="geo-sec-title">${part.title}</h4>
                                    <span class="geo-sec-marks">(${part.marks} درجات)</span>
                                </div>
                            </div>
                            <p class="geo-sec-instr">${part.instruction}</p>

                            <div class="geo-questions-list">
                                ${part.items.map(it => {
                                    const userAns = state.examAnswers[part.id] ? state.examAnswers[part.id][it.id] : null;
                                    const isCorrect = userAns === it.correct;
                                    return `
                                        <div class="geo-q-row ${state.examGraded ? (isCorrect ? 'row-pass' : 'row-fail') : ''}">
                                            <div class="geo-q-text">
                                                <span>${it.text}</span>
                                            </div>
                                            <div class="geo-q-options">
                                                ${it.options.map(opt => `
                                                    <button class="geo-opt-pill ${userAns === opt ? 'selected' : ''}"
                                                            onclick="GeometryLab.setExamAnswer('${part.id}', ${it.id}, '${opt}')" ${state.examGraded ? 'disabled' : ''}>
                                                        <span>${opt}</span>
                                                    </button>
                                                `).join('')}
                                            </div>
                                            ${state.examGraded ? `
                                                <div class="geo-teacher-mark ${isCorrect ? 'mark-tick' : 'mark-cross'}">
                                                    <span class="mark-icon">${isCorrect ? '✔️ +١ درجة' : '❌ ٠ درجة'}</span>
                                                    <span class="mark-note">${isCorrect ? 'إجابة نموذجية ممتازة!' : `تنبيه المعلمة: ${it.clue}`}</span>
                                                </div>
                                            ` : ''}
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                        </div>
                    `).join('')}

                    <!-- Exam Footer & Grade Submit -->
                    <div class="geo-paper-footer">
                        <div class="geo-paper-total-box">
                            <span class="total-label">نتيجة التدريب المنزلي:</span>
                            <span class="total-val">${state.showModelAnswers ? 'حل نموذجي للمراجعة فقط' : state.examGraded ? `النتيجة: ${currentScore} / ${totalMarks} (${percent}%)` : 'تظهر النتيجة بعد تسليم جميع الإجابات'}</span>
                        </div>
                        ${!state.examGraded ? `<button class="geo-grade-submit-btn" onclick="GeometryLab.gradeExam()">
                            <span>📝 تسليم التدريب وتصحيحه</span>
                        </button>` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    // ── 13. ROYAL CERTIFICATE MODAL ───────────────────────────────────────
    function renderCertificateModal() {
        if (!state.showCertificate) return '';

        return `
            <div class="geo-modal-overlay" onclick="GeometryLab.closeCertificate()">
                <div class="geo-cert-card" onclick="event.stopPropagation()">
                    <div class="geo-cert-ribbon">🏆 بطاقة إنجاز في تدريب الهندسة 🌟</div>
                    <div class="geo-cert-school">مملكة ميرنا • الصف الثالث الأساسي</div>
                    <div class="geo-cert-subtitle">تشجيع من التطبيق، وليست شهادة مدرسية رسمية</div>

                    <div class="geo-cert-recipient">
                        <span class="geo-cert-present">تُمنح هذه الشهادة الملكية الذهبية بكل فخر للتلميذة البطلة:</span>
                        <h2 class="geo-cert-name">مِيرْنا الغالِيَة ⭐</h2>
                    </div>

                    <div class="geo-cert-body">
                        احتفالاً بإنهائها هذه الورقة التدريبية وتحقيقها
                        <strong>العلامة الكاملة ٢٠ من ٢٠ (١٠٠٪)</strong> 
                        دون عرض الحل النموذجي في هذه المحاولة. نعود لاحقاً بأسئلة ورسومات جديدة؛ هذه النتيجة وحدها لا تثبت الإتقان الكامل.
                    </div>

                    <div class="geo-cert-stamp-row">
                        <div class="geo-cert-stamp">
                            <span>💯 ٢٠ / ٢٠</span>
                            <small>درجة كاملة</small>
                        </div>
                        <div class="geo-cert-stamp">
                            <span>👑 امتياز</span>
                            <small>مهندسة المستقبل</small>
                        </div>
                    </div>

                    <div class="geo-cert-sig-row">
                        <div class="geo-sig-box">
                            <span class="sig-name">خطوة جميلة في التعلّم</span>
                            <span class="sig-sub">نفهم ثم نراجع</span>
                        </div>
                        <div class="geo-sig-box">
                            <span class="sig-name">مملكة ميرنا التعليمية</span>
                            <span class="sig-sub">بطاقة تشجيع منزلية</span>
                        </div>
                    </div>

                    <div class="geo-cert-actions">
                        <button class="geo-cert-btn btn-print" onclick="GeometryLab.printCertificate()">
                            <span>🖨️ طباعة الشهادة / حفظ PDF</span>
                        </button>
                        <button class="geo-cert-btn" onclick="GeometryLab.closeCertificate()">
                            <span>🎉 مبارك يا ميرنا! إغلاق</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // ── 14. CONFETTI EFFECT ───────────────────────────────────────────────
    function triggerConfetti() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const colors = ['#ec4899', '#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ef4444'];
        const shell = domContainer ? domContainer.querySelector('.geo-shell') : document.body;
        if (!shell) return;

        for (let i = 0; i < 40; i++) {
            const particle = document.createElement('div');
            particle.style.position = 'absolute';
            particle.style.width = Math.random() * 8 + 6 + 'px';
            particle.style.height = Math.random() * 8 + 6 + 'px';
            particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            particle.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
            particle.style.left = '50%';
            particle.style.top = '35%';
            particle.style.pointerEvents = 'none';
            particle.style.zIndex = '999';

            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * 280 + 120;
            const tx = Math.cos(angle) * velocity;
            const ty = Math.sin(angle) * velocity - 70;

            particle.animate([
                { transform: 'translate(0, 0) scale(1)', opacity: 1 },
                { transform: `translate(${tx}px, ${ty}px) scale(0)`, opacity: 0 }
            ], {
                duration: Math.random() * 700 + 800,
                easing: 'cubic-bezier(0.25, 1, 0.5, 1)'
            });

            shell.appendChild(particle);
            setTimeout(() => particle.remove(), 1500);
        }
    }

    // ── 15. PUBLIC EVENT HANDLERS ─────────────────────────────────────────
    function setTab(tab) {
        if (!['journey', 'heroes', 'sandbox', 'quiz', 'symbols', 'exam'].includes(tab)) return;
        if (tab !== 'journey') GeometryJourney.noteHelp();
        sound.playChime('click');
        state.activeTab = tab;
        render();
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }

    function selectHero(heroId) {
        sound.playChime('click');
        state.selectedHero = heroId;
        const hero = HEROES.find(h => h.id === heroId);
        if (hero) {
            sound.speak(hero.name);
        }
        render();
    }

    function speakHero(heroId) {
        const hero = HEROES.find(h => h.id === heroId);
        if (hero) {
            sound.playChime('click');
            sound.speak(`${hero.name}. ${hero.properties}. ${hero.story}`);
        }
    }

    function speakText(text) {
        sound.playChime('click');
        sound.speak(text);
    }

    function setSandboxTool(tool) {
        sound.playChime('click');
        state.sandboxTool = tool;
        render();
    }

    function changeSegmentLength(delta) {
        sound.playChime('click');
        state.segmentLengthCm = Math.max(3, Math.min(12, state.segmentLengthCm + delta));
        render();
    }

    function changeAngle(delta) {
        sound.playChime('click');
        state.angleDegrees = Math.max(20, Math.min(150, state.angleDegrees + delta));
        render();
    }

    function playToolAudio(tool) {
        sound.playChime('laser');
        const hero = HEROES.find(h => h.id === tool || (tool === 'curve_open' && h.id === 'open_curve') || (tool === 'curve_closed' && h.id === 'closed_curve') || (tool === 'broken' && h.id === 'broken_line'));
        if (hero) {
            sound.speak(`${hero.name}: ${hero.properties}`);
        }
    }

    function answerQuiz(choice) {
        if (state.quizFeedback || state.quizFinished) return;
        const item = QUIZ_QUESTIONS[state.quizIndex];
        if (!item.options.includes(choice)) return;
        const isCorrect = choice === item.correct;

        if (isCorrect) {
            sound.playChime('correct');
            awardOnce(`quiz:${item.id}`, 2);
            state.quizScore++;
            state.quizStreak++;
            state.quizFeedback = {
                isCorrect: true,
                choice,
                msg: 'أحسنتِ يا ميرنا! إجابة هندسية صحيحة وذكية جداً! 🎯🌟'
            };
        } else {
            sound.playChime('wrong');
            state.quizStreak = 0;
            state.quizFeedback = {
                isCorrect: false,
                choice,
                msg: 'نتعلّم من المحاولة. لاحظي الإجابة والشرح، ثم جرّبي سؤالاً آخر. 🌸'
            };
        }
        render();
    }

    function nextQuiz() {
        if (!state.quizFeedback || state.quizFinished) return;
        sound.playChime('click');
        if (state.quizIndex + 1 === QUIZ_QUESTIONS.length) state.quizFinished = true;
        else state.quizIndex++;
        state.quizFeedback = null;
        render();
    }

    function restartQuiz() {
        sound.playChime('click');
        state.quizIndex = 0;
        state.quizScore = 0;
        state.quizStreak = 0;
        state.quizFeedback = null;
        state.quizFinished = false;
        render();
    }

    function setExamAnswer(partId, qId, val) {
        if (state.examGraded) return;
        const item = PAPER_EXAM.parts.find(part => part.id === partId)?.items.find(question => question.id === qId);
        if (!item || !item.options.includes(val)) return;
        sound.playChime('click');
        if (!state.examAnswers[partId]) state.examAnswers[partId] = {};
        state.examAnswers[partId][qId] = val;
        state.examMessage = '';
        render();
    }

    function solveExam100() {
        sound.playChime('click');
        PAPER_EXAM.parts.forEach(part => {
            if (!state.examAnswers[part.id]) state.examAnswers[part.id] = {};
            part.items.forEach(it => {
                state.examAnswers[part.id][it.id] = it.correct;
            });
        });
        state.examGraded = true;
        state.examScore = 20;
        state.showModelAnswers = true;
        state.showCertificate = false;
        state.examMessage = '';
        render();
    }

    function gradeExam() {
        if (state.examGraded || state.showModelAnswers) return;
        if (PAPER_EXAM.parts.some(part => part.items.some(item => !state.examAnswers[part.id][item.id]))) {
            state.examMessage = 'بقيت أسئلة بلا إجابة. أكمليها على مهلكِ قبل التصحيح.';
            render();
            return;
        }
        const score = calculatePaperScore();
        state.examGraded = true;
        state.examScore = score;

        if (score === 20) {
            sound.playChime('fanfare');
            awardOnce('exam:complete', 20);
            state.showCertificate = true;
        } else if (score >= 14) {
            sound.playChime('correct');
            awardOnce('exam:complete', 8);
        } else {
            sound.playChime('wrong');
            awardOnce('exam:complete', 3);
        }
        render();
        if (score === 20) triggerConfetti();
    }

    function resetExam() {
        sound.playChime('click');
        state.examAnswers = { part1: {}, part2: {}, part3: {}, part4: {} };
        state.examGraded = false;
        state.examScore = 0;
        state.examMessage = '';
        state.showModelAnswers = false;
        state.showCertificate = false;
        render();
    }

    function openCertificate() {
        if (!state.examGraded || state.showModelAnswers || calculatePaperScore() !== PAPER_EXAM.totalMarks) return;
        sound.playChime('fanfare');
        state.showCertificate = true;
        render();
        triggerConfetti();
    }

    function closeCertificate() {
        state.showCertificate = false;
        render();
    }

    function printCertificate() {
        window.print();
    }

    // ── 16. INIT & CLEANUP ────────────────────────────────────────────────
    function init(container, initialTab) {
        if (domContainer) domContainer.removeEventListener('click', handleJourneyClick);
        domContainer = container;
        state.stars = 0;
        state.rewarded = [];
        state.storageWarning = '';
        state.showCertificate = false;
        state.quizIndex = 0;
        state.quizScore = 0;
        state.quizStreak = 0;
        state.quizFeedback = null;
        state.quizFinished = false;
        state.examAnswers = { part1: {}, part2: {}, part3: {}, part4: {} };
        state.examGraded = false;
        state.examScore = 0;
        state.examMessage = '';
        state.showModelAnswers = false;
        try {
            const stars = Number(localStorage.getItem('mirna_geo_stars') || 0);
            if (Number.isSafeInteger(stars) && stars >= 0) state.stars = stars;
            const rewarded = JSON.parse(localStorage.getItem('mirna_geo_rewards') || '[]');
            if (!Array.isArray(rewarded)) throw new Error('Invalid geometry reward data');
            state.rewarded = rewarded.filter(key => typeof key === 'string');
        } catch (error) {
            console.warn('Geometry rewards could not be read:', error);
            state.storageWarning = 'تعذّرت قراءة النجوم المحفوظة.';
        }
        GeometryJourney.init({ render, speak: (text, onError) => sound.speak(text, onError), reward: stars => {
            state.stars += stars;
            saveRewards();
            if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
                app.addReward(stars, stars * 10);
            }
        } });
        if (domContainer) domContainer.addEventListener('click', handleJourneyClick);
        try {
            const urlParams = new URLSearchParams(window.location.search);
            const reqTab = initialTab || urlParams.get('tab');
            if (reqTab && ['journey', 'heroes', 'sandbox', 'quiz', 'symbols', 'exam'].includes(reqTab)) {
                state.activeTab = reqTab;
            } else {
                state.activeTab = 'journey';
            }
            if (urlParams.get('solve') === 'geo') {
                state.activeTab = 'exam';
                solveExam100();
            }
        } catch (e) {
            console.warn('URL parsing in GeometryLab:', e);
        }
        render();
    }

    function cleanup() {
        if (domContainer) domContainer.removeEventListener('click', handleJourneyClick);
        GeometryJourney.cleanup();
        domContainer = null;
        if (audioCtx) {
            try { audioCtx.close(); } catch (e) {}
            audioCtx = null;
        }
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
    }

    return {
        init,
        cleanup,
        setTab,
        selectHero,
        speakHero,
        speakText,
        setSandboxTool,
        changeSegmentLength,
        changeAngle,
        playToolAudio,
        answerQuiz,
        nextQuiz,
        restartQuiz,
        setExamAnswer,
        solveExam100,
        gradeExam,
        resetExam,
        openCertificate,
        closeCertificate,
        printCertificate
    };
})();

if (typeof window !== 'undefined') {
    window.GeometryLab = GeometryLab;
}
