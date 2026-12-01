/* Short geometry missions. Practice, independent answers, and delayed recall are separate evidence. */
const GeometryJourney = (() => {
    'use strict';
    const KEY = 'mirna_geometry_journey_v1';
    const DAY = 86400000;
    const LESSONS = [
        { id: 'point', name: 'النقطة', icon: '✏️', rule: 'لمسة رأس القلم تمثل نقطة. النقطة تحدد مكاناً.', play: 'المسي الورقة لتضعي النقطة م.', home: 'ضعي نقطة على ورقة وسمّيها بحرف.' },
        { id: 'segment', name: 'القطعة المستقيمة', icon: '📏', rule: 'القطعة المستقيمة بين نقطتين. لها طرفان ويمكن قياس طولها.', play: 'المسي النقطتين لتصلي بينهما.', home: 'ارسمي قطعة، ثم ضعي صفر المسطرة عند أحد طرفيها وقيسيها.' },
        { id: 'ray', name: 'نصف المستقيم', icon: '🔦', rule: 'يبدأ من نقطة ويمتد في اتجاه واحد بلا نهاية. السهم يدل على الامتداد.', play: 'أضيئي المصباح ثم مدّي الشعاع.', home: 'ارسمي نقطة وسهماً في اتجاه واحد. أين نقطة البداية؟' },
        { id: 'line', name: 'المستقيم', icon: '🚀', rule: 'يمتد في الاتجاهين بلا نهاية. نرسم سهمين، وليس له طرفان نهائيان.', play: 'مدّي الخط من الجهتين. سيبقى ممتداً في الاتجاهين.', home: 'ارسمي مستقيماً مائلاً بسهمين. هل تغيّر نوعه عندما مال؟' },
        { id: 'angle', name: 'الزاوية', icon: '📐', rule: 'نصفا مستقيمين يلتقيان في نقطة واحدة. هذه النقطة هي رأس الزاوية.', play: 'المسي النقطة التي يلتقي عندها الضلعان، ثم غيّري الفتحة.', home: 'افتحي كتاباً قليلاً ثم أكثر. أشيري إلى موضع التقاء جانبيه.' },
        { id: 'open_curve', name: 'الخط المنحني المفتوح', icon: '🌊', rule: 'خط منحني طرفاه غير متصلين. توجد فتحة بينهما.', play: 'افتحي الحلقة بفصل طرفيها.', home: 'ضعي خيطاً منحنياً على الطاولة واتركي طرفيه منفصلين.' },
        { id: 'closed_curve', name: 'الخط المنحني المغلق', icon: '⭕', rule: 'خط منحني متصل ومغلق. نستطيع تحديد داخله وخارجه.', play: 'صلي طرفي الخط لتغلقي الحلقة.', home: 'اصنعي حلقة بخيط. ضعي زرّاً داخلها وآخر خارجها.' },
        { id: 'broken_line', name: 'الخط المنكسر', icon: '⚡', rule: 'قطع مستقيمة متتابعة تتصل وتغيّر اتجاهها، وليست منحنى ناعماً.', play: 'أضيفي ثلاث قطع مستقيمة لتبني طريق الجبل.', home: 'ارسمي طريقاً من ثلاث قطع مستقيمة متصلة وغيّري الاتجاه عند كل وصلة.' }
    ];
    const lessonFor = id => LESSONS.find(lesson => lesson.id === id);
    const ar = value => String(value).replace(/\d/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);
    const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
    const shuffle = (items, rng = Math.random) => {
        const result = [...items];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(rng() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    };
    const emptyProgress = () => ({ version: 1, completed: [], records: [] });
    let progress = emptyProgress();
    let state = {};
    let callbacks = {};
    let svgId = 0;
    let storageError = '';

    function cleanProgress(raw) {
        if (!raw || raw.version !== 1) throw new Error('Unsupported geometry progress');
        return {
            version: 1,
            completed: [...new Set((Array.isArray(raw.completed) ? raw.completed : []).filter(id => lessonFor(id)))],
            records: (Array.isArray(raw.records) ? raw.records : []).filter(record =>
                record && lessonFor(record.skill) && ['identify', 'property'].includes(record.kind) &&
                Number.isInteger(record.variant) && record.variant >= 0 && record.variant < 4 &&
                typeof record.correct === 'boolean' && typeof record.assisted === 'boolean' &&
                Number.isFinite(record.at) && record.at > 0
            ).slice(-512)
        };
    }

    function save() {
        try {
            localStorage.setItem(KEY, JSON.stringify(progress));
        } catch (error) {
            console.warn('Geometry journey progress could not be saved:', error);
            storageError = 'تعذّر حفظ التقدم على هذا الجهاز. سيبقى تقدم هذه الجلسة فقط.';
        }
    }

    function init(options = {}) {
        callbacks = options || {};
        progress = emptyProgress();
        state = { screen: 'home', session: null };
        storageError = '';
        try {
            const raw = localStorage.getItem(KEY);
            if (raw) progress = cleanProgress(JSON.parse(raw));
        } catch (error) {
            console.warn('Geometry journey progress could not be read:', error);
            storageError = 'تعذّرت قراءة التقدم المحفوظ. نبدأ جلسة جديدة؛ لا نعتبر البيانات القديمة دليلاً على الفهم.';
        }
    }

    function evidence(skill, now = Date.now(), source = progress) {
        const records = source.records.filter(record => record.skill === skill && record.at <= now);
        const independent = records.filter(record => record.correct && !record.assisted);
        const has = kind => independent.some(record => record.kind === kind);
        const firstPairAt = has('identify') && has('property')
            ? Math.max(...['identify', 'property'].map(kind => independent.find(record => record.kind === kind).at)) : 0;
        const recalled = firstPairAt > 0 && ['identify', 'property'].every(kind =>
            independent.some(record => record.kind === kind && record.at >= firstPairAt + DAY));
        const needsPractice = ['identify', 'property'].some(kind => {
            const latest = records.filter(record => record.kind === kind).at(-1);
            return !!latest && (!latest.correct || latest.assisted);
        });
        return {
            independent, recalled, needsPractice, firstPairAt,
            due: firstPairAt > 0 && !recalled && now >= firstPairAt + DAY,
            label: needsPractice ? 'نراجع بهدوء' : recalled ? 'تذكّرت بعد يوم' : firstPairAt ? 'أجابت وحدها الآن' :
                records.length || source.completed.includes(skill) ? 'تتدرّب' : 'لم تبدأ بعد',
            helped: records.filter(record => record.assisted).length,
            wrong: records.filter(record => !record.correct).length
        };
    }

    function createQuestion(skill, kind, variant = 0, rng = Math.random) {
        const lesson = lessonFor(skill);
        if (!lesson || !['identify', 'property'].includes(kind)) throw new Error('Unknown geometry question');
        let question = { skill, kind, variant, id: `${skill}:${kind}:${variant}`, diagram: skill };
        if (kind === 'identify') {
            const distractors = {
                point: ['segment', 'angle'], segment: ['ray', 'line'], ray: ['segment', 'line'],
                line: ['segment', 'ray'], angle: ['broken_line', 'ray'],
                open_curve: ['closed_curve', 'broken_line'], closed_curve: ['open_curve', 'broken_line'],
                broken_line: ['open_curve', 'segment']
            };
            return { ...question, text: `أين ${lesson.name}؟ اختاري الرسم.`,
                options: shuffle([skill, ...distractors[skill]], rng).map(value => ({ value, diagram: value })),
                correct: skill };
        }
        const facts = {
            point: ['ماذا تحدد النقطة؟', ['مكاناً', 'طول خط', 'فتحة زاوية'], 'مكاناً'],
            segment: ['كم طرفاً نهائياً لهذه القطعة؟', ['طرفان', 'طرف واحد', 'بلا أطراف نهائية'], 'طرفان'],
            ray: ['أين يبدأ نصف المستقيم في الرسم؟', ['عند م', 'عند و', 'عند السهم'], 'عند م'],
            line: ['ماذا يعني السهمان في الرسم؟', ['يمتد في الاتجاهين', 'يتوقف عند النقطتين', 'يمتد في اتجاه واحد'], 'يمتد في الاتجاهين'],
            angle: ['ما رأس هذه الزاوية؟', ['هـ', 'ن', 'و'], 'هـ'],
            open_curve: ['هل طرفا هذا الخط متصلان؟', ['لا، توجد فتحة', 'نعم، هو مغلق'], 'لا، توجد فتحة'],
            closed_curve: ['أي وصف يناسب هذا الخط؟', ['مغلق وله داخل وخارج', 'مفتوح وله طرفان منفصلان', 'مكوّن من قطع مستقيمة'], 'مغلق وله داخل وخارج'],
            broken_line: ['ممّ يتكون هذا الخط؟', ['قطع مستقيمة متصلة', 'منحنى ناعم', 'نقطة واحدة'], 'قطع مستقيمة متصلة']
        };
        const symbols = {
            segment: ['ما رمز القطعة بين أ و د؟', ['[أ د]', '(أ د)', '[أ د)'], '[أ د]'],
            ray: ['ما رمز نصف المستقيم الذي يبدأ عند م ويمرّ بـ و؟', ['[م و)', '[م و]', '(م و)'], '[م و)'],
            line: ['ما رمز المستقيم المارّ بـ س و ع؟', ['(س ع)', '[س ع]', '[س ع)'], '(س ع)'],
            angle: ['في اسم الزاوية ن هـ و، أين نكتب حرف الرأس؟', ['في الوسط', 'في الأول دائماً', 'في الأخير دائماً'], 'في الوسط']
        };
        const applications = {
            point: ['هل النقطة وحدها قطعة لها طول؟', ['لا، تحدد مكاناً فقط', 'نعم، لها طرفان'], 'لا، تحدد مكاناً فقط'],
            segment: ['ما طول القطعة بوحدات هذه المسطرة الافتراضية؟', ['٣ وحدات', '٤ وحدات', '٥ وحدات'], '٣ وحدات'],
            ray: ['هل النقطة و هي نهاية نصف المستقيم؟', ['لا، يستمر بعدها', 'نعم، يتوقف عندها'], 'لا، يستمر بعدها'],
            line: ['هل يمكن قياس طول المستقيم كله بالمسطرة؟', ['لا، يمتد بلا نهاية', 'نعم، بين النقطتين فقط'], 'لا، يمتد بلا نهاية'],
            angle: ['ممّ تتكون الزاوية؟', ['نصفي مستقيمين لهما رأس مشترك', 'نقطة وحدها', 'خط منحني مغلق'], 'نصفي مستقيمين لهما رأس مشترك'],
            open_curve: ['هل نستطيع الخروج عبر فتحة هذا الخط دون عبوره؟', ['نعم، لأن طرفيه منفصلان', 'لا، لأنه مغلق'], 'نعم، لأن طرفيه منفصلان'],
            closed_curve: ['أين النقطة م بالنسبة إلى الخط؟', ['داخل الخط', 'خارج الخط', 'على الخط'], 'داخل الخط'],
            broken_line: ['كم قطعة مستقيمة في هذا الخط؟', ['٣ قطع', 'قطعتان', 'قطعة واحدة'], '٣ قطع']
        };
        const [text, options, correct] = variant === 2 ? applications[skill] : variant % 2 && symbols[skill] ? symbols[skill] : facts[skill];
        if (skill === 'segment' && variant === 2) question.settings = { length: 3 };
        if (skill === 'closed_curve' && variant === 2) question.settings = { insidePoint: true };
        return { ...question, text, correct, options: shuffle(options, rng).map(value => ({ value, text: value })) };
    }

    function drawingDescription(type, labels = false) {
        return {
            point: labels ? 'نقطة منفردة، اسمها م.' : 'نقطة منفردة.',
            segment: labels ? 'خط مستقيم بين نقطتين: أ و د.' : 'خط مستقيم تنتهي كل جهة منه بنقطة.',
            ray: labels ? 'نقطة م عند بداية خط مستقيم، والنقطة و على مساره، ثم سهم يدل على الاستمرار.' : 'خط مستقيم عند إحدى جهتيه نقطة، وعند الجهة الأخرى سهم.',
            line: labels ? 'خط مستقيم له سهم في كل جهة. النقطتان س و ع على مساره.' : 'خط مستقيم له سهم في كل جهة.',
            angle: labels ? 'ضلعان يلتقيان عند هـ. النقطة ن على أحدهما، وو على الآخر.' : 'ضلعان مستقيمان بسهمين، يلتقيان في نقطة مشتركة.',
            open_curve: 'خط منحني ناعم طرفاه متباعدان وتوجد فتحة بينهما.',
            closed_curve: 'خط منحني متصل يشكل حلقة بلا فتحة.',
            broken_line: 'ثلاث قطع مستقيمة متصلة تتغير اتجاهاتها عند الوصلات.'
        }[type];
    }

    function drawing(type, variant = 0, labels = false, settings = {}) {
        const marker = `gj-arrow-${++svgId}`;
        const angle = [0, -22, 22, 180][variant % 4];
        const rotation = settings.length || type === 'angle' ? 0 : angle;
        const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#fff" stroke="currentColor" stroke-width="3"/>`;
        const text = (x, y, value) => `<text x="${x}" y="${y}" transform="rotate(${-rotation} ${x} ${y})" text-anchor="middle" fill="#f8fafc" stroke="none" font-size="17" font-family="Cairo">${value}</text>`;
        const arrow = `marker-end="url(#${marker})"`;
        let shape = '';
        if (type === 'point') shape = dot(160, 85) + (labels ? text(160, 120, 'م') : '');
        if (type === 'segment') {
            const end = settings.length ? 55 + settings.length * 35 : 265;
            shape = `<path d="M55 85 H${end}"/>${dot(55, 85)}${dot(end, 85)}`;
            if (labels) shape += text(55, 117, 'أ') + text(end, 117, 'د');
        }
        if (type === 'ray') {
            shape = `<path d="M55 85 H${settings.beamLength || 270}" ${arrow}/>${dot(55, 85)}`;
            if (labels) shape += dot(145, 85) + text(55, 117, 'م') + text(145, 117, 'و');
        }
        if (type === 'line') {
            shape = `<path d="M${settings.left ?? 30} 85 H${settings.right ?? 290}" marker-start="url(#${marker})" ${arrow}/>`;
            if (labels) shape += dot(105, 85) + dot(215, 85) + text(105, 117, 'س') + text(215, 117, 'ع');
        }
        if (type === 'angle') {
            const radians = (settings.opening || [50, 75, 35, 60][variant % 4]) * Math.PI / 180;
            const start = variant < 2 ? 95 : 225, direction = variant < 2 ? 1 : -1;
            const x = start + direction * Math.cos(radians) * 110, y = 135 - Math.sin(radians) * 110;
            shape = `<path d="M${start} 135 H${start + direction * 175}" ${arrow}/><path d="M${start} 135 L${x} ${y}" ${arrow}/>${dot(start, 135)}`;
            if (labels) {
                const nx = start + (x - start) * 0.65, ny = 135 + (y - 135) * 0.65;
                shape += dot(nx, ny) + dot(start + direction * 110, 135) +
                    text(start - direction * 20, 159, 'هـ') + text(nx + direction * 18, ny - 8, 'ن') + text(start + direction * 110, 162, 'و');
            }
        }
        if (type === 'open_curve') shape = '<path d="M55 120 C75 25 245 25 265 120"/>' + dot(55, 120) + dot(265, 120);
        if (type === 'closed_curve') {
            shape = '<path d="M55 120 C75 25 245 25 265 120 C230 155 90 155 55 120 Z"/>';
            if (settings.insidePoint) shape += dot(160, 90) + text(160, 118, 'م');
        }
        if (type === 'broken_line') {
            const points = ['45,125', '120,50', '200,125', '275,50'].slice(0, (settings.pieces ?? 3) + 1);
            shape = `<polyline points="${points.join(' ')}"/>`;
        }
        const ruler = settings.length ? `<g fill="#fde68a" stroke="#fde68a" stroke-width="1">
            <path d="M55 145 H265"/>${Array.from({ length: 7 }, (_, i) =>
                `<path d="M${55 + i * 35} 140 V150"/><text x="${55 + i * 35}" y="170" text-anchor="middle" stroke="none" font-size="12">${ar(i)}</text>`).join('')}</g>` : '';
        return `<svg viewBox="0 0 320 185" aria-hidden="true" focusable="false">
            <defs><marker id="${marker}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="currentColor"/></marker></defs>
            <g transform="rotate(${rotation} 160 85)" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${shape}</g>${ruler}
        </svg>`;
    }

    const button = (action, text, value = '', extra = '') =>
        `<button type="button" class="gj-button" data-gj="${action}" data-value="${esc(value)}" ${extra}>${text}</button>`;

    function redraw(action, value) {
        callbacks.render();
        const previous = action && [...document.querySelectorAll('[data-gj]')].find(element =>
            element.dataset.gj === action && element.dataset.value === value && !element.disabled);
        if (previous) { previous.focus({ preventScroll: true }); return; }
        const title = document.getElementById('gj-title');
        if (title) title.focus();
    }

    function currentQuestion() {
        return state.session?.questions[state.session.index];
    }

    function noteHelp() {
        if (state.session?.stage === 'check' && !state.session.answered) state.session.assisted = true;
    }

    function start(skill, review = false) {
        const lesson = lessonFor(skill);
        if (!lesson) throw new Error('Unknown geometry lesson');
        const questions = ['identify', 'property'].map(kind => {
            const previous = progress.records.filter(record => record.skill === skill && record.kind === kind);
            const variant = previous.length ? (previous.at(-1).variant + 1) % 4 : 0;
            return createQuestion(skill, kind, variant);
        });
        state.screen = 'mission';
        state.session = { skill, review, stage: review ? 'check' : 'watch', index: 0, questions,
            attempted: false, assisted: false, answered: false, feedback: '', firstCorrect: 0,
            play: { taps: [], count: 0, length: 2, opening: 50, done: false, message: '' } };
        redraw();
    }

    function play(value) {
        const session = state.session, activity = session.play;
        const skill = session.skill;
        activity.message = '';
        if (skill === 'point') activity.done = true;
        if (skill === 'segment') {
            if (['أ', 'د'].includes(value) && !activity.taps.includes(value)) activity.taps.push(value);
            if (activity.taps.length === 2 && ['longer', 'shorter'].includes(value)) {
                activity.length = Math.max(2, Math.min(6, activity.length + (value === 'longer' ? 1 : -1)));
                activity.done = activity.length === 4;
            }
        }
        if (skill === 'ray') activity.done = ++activity.count >= 2;
        if (skill === 'line') {
            if (['left', 'right'].includes(value) && !activity.taps.includes(value)) activity.taps.push(value);
            activity.done = activity.taps.length === 2;
        }
        if (skill === 'angle') {
            if (value === 'هـ') activity.taps = ['هـ'];
            else if (['ن', 'و'].includes(value)) activity.message = 'ابحثي عن النقطة المشتركة بين الضلعين.';
            else if (activity.taps.length && ['wider', 'narrower'].includes(value)) {
                activity.opening = Math.max(30, Math.min(110, activity.opening + (value === 'wider' ? 15 : -15)));
                activity.done = true;
            }
        }
        if (['open_curve', 'closed_curve'].includes(skill)) activity.done = true;
        if (skill === 'broken_line') activity.done = ++activity.count >= 3;
    }

    function answer(value) {
        const session = state.session, question = currentQuestion();
        if (!session || session.stage !== 'check' || session.answered || !question.options.some(option => option.value === value)) return;
        const correct = value === question.correct;
        if (!session.attempted) {
            const now = Date.now();
            // Reopening the same item on the same day cannot erase a wrong first attempt.
            const duplicate = progress.records.some(record => record.skill === question.skill &&
                record.kind === question.kind && record.variant === question.variant && Math.floor(record.at / DAY) === Math.floor(now / DAY));
            if (!duplicate) progress.records.push({ skill: question.skill, kind: question.kind,
                variant: question.variant, correct, assisted: session.assisted, at: now });
            progress.records = progress.records.slice(-512);
            if (correct && !session.assisted && !duplicate) session.firstCorrect++;
            session.attempted = true;
            save();
        }
        session.answered = correct;
        session.feedback = correct ? 'أحسنتِ! لاحظتِ الخاصية المهمة.' : `لا بأس، نجرّب بهدوء. ${lessonFor(question.skill).rule}`;
        if (!correct) session.assisted = true;
    }

    function handle(action, value = '') {
        if (action === 'start' || action === 'review') { state.audioError = ''; return start(value, action === 'review'); }
        if (action === 'home') { noteHelp(); state.audioError = ''; state.screen = 'home'; return redraw(); }
        const session = state.session;
        if (!session) return;
        if (action === 'listen') {
            state.audioError = '';
            const instruction = session.stage === 'check' ? currentQuestion().text :
                session.stage === 'play' ? playInstruction() : `${lessonFor(session.skill).name}. ${lessonFor(session.skill).rule}`;
            const choices = session.stage === 'check' && currentQuestion().kind === 'property'
                ? '. الخيارات: ' + currentQuestion().options.map(option => option.text).join('، ') : '';
            if (typeof callbacks.speak === 'function') {
                callbacks.speak(instruction + choices, () => {
                    if (state.session !== session) return;
                    state.audioError = 'تعذّر تشغيل الصوت. يمكنكِ متابعة الرسوم والتعليمات المكتوبة مع ولي الأمر.';
                    if (typeof callbacks.render === 'function') callbacks.render();
                });
            }
            return;
        }
        if (action === 'try' && session.stage === 'watch') session.stage = 'play';
        if (action === 'play' && session.stage === 'play') play(value);
        if (action === 'check' && session.stage === 'play' && session.play.done) session.stage = 'check';
        if (action === 'help' && session.stage === 'check' && !session.answered) {
            noteHelp();
            session.feedback = `لنلاحظ معاً: ${lessonFor(session.skill).rule}`;
        }
        if (action === 'answer') answer(value);
        if (action === 'next' && session.stage === 'check' && session.answered) {
            if (session.index + 1 < session.questions.length) {
                session.index++;
                session.assisted = false;
                session.attempted = false;
                session.answered = false;
                session.feedback = '';
            } else {
                if (!progress.completed.includes(session.skill)) {
                    progress.completed.push(session.skill);
                    save();
                    callbacks.reward(3);
                }
                session.stage = 'done';
            }
        }
        redraw(['play', 'help', 'answer'].includes(action) ? action : '', value);
    }

    function playInstruction() {
        const session = state.session, activity = session.play;
        if (session.skill === 'segment' && activity.taps.length === 2) return 'اجعلي الطرف الثاني فوق العدد ٤ على المسطرة الافتراضية. البداية عند الصفر.';
        if (session.skill === 'angle' && activity.taps.length) return 'غيّري الفتحة. لاحظي: يبقى الرأس في مكانه.';
        if (session.skill === 'ray' && activity.count) return 'مدّي الشعاع مرة أخرى. نقطة البداية ثابتة والسهم يعني أنه يستمر.';
        return lessonFor(session.skill).play;
    }

    function renderPlay() {
        const session = state.session, activity = session.play, skill = session.skill;
        let controls = '', visual = drawing(skill, 0, true);
        if (skill === 'point') {
            visual = activity.done ? drawing('point', 0, true) : '<div class="gj-empty-paper">ورقتكِ جاهزة</div>';
            controls = button('play', '✏️ ضعي نقطة', 'stamp');
        }
        if (skill === 'segment') {
            visual = activity.taps.length < 2 ? `<div class="gj-endpoints">${['أ', 'د'].map(letter =>
                button('play', `● ${letter}`, letter, `aria-pressed="${activity.taps.includes(letter)}"`)).join('')}</div>` :
                drawing('segment', 0, true, { length: activity.length });
            if (activity.taps.length === 2) controls = button('play', '− أقصر', 'shorter') + button('play', '+ أطول', 'longer');
        }
        if (skill === 'ray') {
            visual = activity.count ? drawing('ray', 0, true, { beamLength: activity.count === 1 ? 190 : 270 }) : drawing('point', 0, true);
            controls = button('play', activity.count ? 'مدّي الشعاع ←' : '🔦 أضيئي المصباح', 'extend');
        }
        if (skill === 'line') {
            visual = drawing('line', 0, false, { left: activity.taps.includes('left') ? 30 : 100, right: activity.taps.includes('right') ? 290 : 220 });
            controls = button('play', '← مدّي من هنا', 'left', `aria-pressed="${activity.taps.includes('left')}"`) +
                button('play', 'مدّي من هنا →', 'right', `aria-pressed="${activity.taps.includes('right')}"`);
        }
        if (skill === 'angle') {
            visual = drawing('angle', 0, true, { opening: activity.opening });
            controls = activity.taps.length ? button('play', 'وسّعي الفتحة', 'wider') + button('play', 'ضيّقي الفتحة', 'narrower') :
                ['ن', 'هـ', 'و'].map(letter => button('play', `النقطة ${letter}`, letter)).join('');
        }
        if (skill === 'open_curve' || skill === 'closed_curve') {
            visual = drawing(activity.done ? skill : skill === 'open_curve' ? 'closed_curve' : 'open_curve');
            controls = button('play', skill === 'open_curve' ? 'افصلي الطرفين' : 'صلي الطرفين', 'toggle');
        }
        if (skill === 'broken_line') {
            visual = drawing('broken_line', 0, false, { pieces: activity.count });
            controls = button('play', `أضيفي قطعة (${ar(Math.min(activity.count, 3))} / ٣)`, 'add');
        }
        return `<p class="gj-instruction">${playInstruction()}</p>
            <div class="gj-board" role="group" aria-label="لوحة تجربة ${lessonFor(skill).name}">${visual}</div>
            <div class="gj-controls">${activity.done ? '' : controls}</div>
            ${skill === 'segment' && activity.taps.length === 2 ? '<p class="gj-note">هذه مسطرة افتراضية، وليست سنتيمترات حقيقية على الشاشة.</p>' : ''}
            <p class="gj-feedback" role="status">${activity.done ? '🌟 نجحت التجربة! الآن جرّبي سؤالين بنفسكِ.' : activity.message}</p>
            ${activity.done ? button('check', '🎯 أجرّب وحدي') : ''}`;
    }

    function renderQuestion() {
        const session = state.session, question = currentQuestion();
        return `<p class="gj-note">السؤال ${ar(session.index + 1)} من ٢ • خذي وقتكِ</p>
            <p class="gj-instruction" id="gj-question">${esc(question.text)}</p>
            ${question.kind === 'property' ? `<div class="gj-board" role="img" aria-label="${drawingDescription(question.diagram, true)}">${drawing(question.diagram, question.variant, true, question.settings)}</div>` : ''}
            <div class="gj-choices" role="group" aria-labelledby="gj-question">${question.options.map((option, index) =>
                `<button type="button" class="gj-choice" data-gj="answer" data-value="${esc(option.value)}"
                    ${session.answered ? 'disabled' : ''} ${option.diagram ? `aria-label="الرسم ${ar(index + 1)}: ${drawingDescription(option.diagram)}"` : ''}>
                    ${option.diagram ? `${drawing(option.diagram, question.variant)}<span>الرسم ${ar(index + 1)}</span>` : `<bdi dir="auto">${esc(option.text)}</bdi>`}
                </button>`).join('')}</div>
            <p class="gj-feedback" role="status">${esc(session.feedback)}</p>
            ${session.answered ? button('next', session.index ? '🌟 نهاية المهمة' : 'السؤال الثاني ←') : button('help', '💡 ساعديني')}
            ${session.assisted ? '<p class="gj-note">المساعدة جزء من التعلّم، ولا نحسب هذا السؤال إجابة مستقلة.</p>' : ''}`;
    }

    function renderParent() {
        return `<details class="gj-parent"><summary>👨‍👧 لولي الأمر: ماذا فهمت ميرنا فعلاً؟</summary>
            <p>النجوم للمشاركة وليست مقياساً للإتقان. نسجل المحاولة الأولى فقط؛ التصحيح بعد الخطأ أو المساعدة ليس نجاحاً مستقلاً. سماع السؤال وحده ليس مساعدة.</p>
            <p>«أجابت وحدها الآن» تتطلب تمييز الرسم وفهم خاصيته دون مساعدة. «تذكّرت بعد يوم» تتطلب إجابتين مستقلتين جديدتين بعد ٢٤ ساعة على الأقل. هذا دليل محدود، وليس ضماناً للفهم الكامل.</p>
            <div class="gj-parent-grid">${LESSONS.map(lesson => {
                const info = evidence(lesson.id);
                return `<article><h4>${lesson.name}: ${info.label}</h4>
                    <p>تمييز الرسم: ${info.independent.some(record => record.kind === 'identify') ? 'ظهر دون مساعدة' : 'نحتاج دليلاً'}.
                    الخاصية / الرمز: ${info.independent.some(record => record.kind === 'property') ? 'ظهرت دون مساعدة' : 'نحتاج دليلاً'}.</p>
                    <p>محاولات بمساعدة: ${ar(info.helped)} • محاولات أولى غير صحيحة: ${ar(info.wrong)}</p>
                    <p>جرّبا خارج الشاشة: ${lesson.home}</p>
                    ${button(info.due ? 'review' : 'start', info.due ? 'مراجعة مستحقة' : 'تدرّبي على هذا المفهوم', lesson.id)}</article>`;
            }).join('')}</div>
            <p>بعد بضع دقائق توقّفا وهي مستمتعة. اسأليها «كيف عرفتِ؟» وراقبي الرسم والشرح بكلماتها، ثم عودي في يوم آخر. التقدم محفوظ على هذا المتصفح فقط، وليس متزامناً بين الأجهزة.</p>
        </details>`;
    }

    function renderHome() {
        const next = LESSONS.find(lesson => !progress.completed.includes(lesson.id));
        const review = LESSONS.find(lesson => evidence(lesson.id).needsPractice || evidence(lesson.id).due);
        const recommended = review || next || LESSONS[0];
        return `<div class="gj-home">
            <section class="gj-card">
                <p class="gj-note">لعبة صغيرة • فكرة واحدة • بلا مؤقّت</p>
                <h3 id="gj-title" tabindex="-1">أهلاً ميرنا! نبني مملكتكِ خطوة خطوة 🏰</h3>
                <p>نشاهد، نلعب، ثم نجرّب سؤالين. لا بأس أن نحتاج مساعدة.</p>
                ${button(review && evidence(review.id).due ? 'review' : 'start', `${review ? '🔄 نراجع' : next ? '▶ نبدأ' : '🎮 نلعب مجدداً'}: ${recommended.name}`, recommended.id)}
                <p class="gj-note">مهام تدرّبتِ عليها: ${ar(progress.completed.length)} من ٨. لا تعني إتقان المفاهيم بعد.</p>
            </section>
            <details class="gj-map"><summary>🗺️ اختاري محطة أخرى</summary>
                <div class="gj-map-grid">${LESSONS.map((lesson, index) => button('start',
                    `${lesson.icon} ${ar(index + 1)}. ${lesson.name}<small>${evidence(lesson.id).label}</small>`, lesson.id)).join('')}</div>
            </details>
            ${renderParent()}
        </div>`;
    }

    function render() {
        const session = state.session;
        const warning = (storageError ? `<p class="gj-warning" role="alert">${storageError}</p>` : '') +
            (state.audioError ? `<p class="gj-warning" role="alert">${state.audioError}</p>` : '');
        if (state.screen === 'home' || !session) return `<div class="geo-journey">${warning}${renderHome()}</div>`;
        const lesson = lessonFor(session.skill);
        const stages = { watch: '١. نشاهد', play: '٢. نلعب', check: '٣. أجرّب وحدي', done: 'انتهت المهمة' };
        let content = '';
        if (session.stage === 'watch') {
            const symbol = { segment: '[أ د]', ray: '[م و)', line: '(س ع)', angle: '∠ ن هـ و' }[lesson.id];
            content = `<div class="gj-board" role="img" aria-label="رسم ${lesson.name}">${drawing(lesson.id, 0, true)}</div>
                <p class="gj-instruction">${lesson.rule}</p>
                ${symbol ? `<p class="gj-note">📖 في دفتر المدرسة: <bdi dir="ltr">${symbol}</bdi></p>
                    <details><summary>كيف أقرأ الاسم؟</summary>
                    <p>${lesson.id === 'angle' ? 'ن هـ و: حرف الرأس هـ في الوسط.' : 'نسمي الشكل بالحرفين في الرسم. قوس مربع عند الطرف المحدد، وقوس دائري عند الامتداد.'}</p>
                    <p>هذا هو الترميز المستخدم في هذا الدرس المدرسي.</p></details>` : ''}
                ${button('try', '🎮 الآن ألعب')}`;
        }
        if (session.stage === 'play') content = renderPlay();
        if (session.stage === 'check') content = renderQuestion();
        if (session.stage === 'done') {
            const info = evidence(lesson.id);
            content = `<div class="gj-celebration">🌟</div><p class="gj-instruction">أكملتِ مهمة ${lesson.name}!</p>
                <p>إجابات جديدة صحيحة من أول محاولة دون مساعدة: ${ar(session.firstCorrect)} من ٢.</p>
                <p>${info.recalled ? 'تذكّرتِ الفكرة في يوم آخر. رائع!' : 'نعود لاحقاً برسم مختلف لنتأكد من تذكّر الفكرة.'}</p>
                <p class="gj-note">لعبة خارج الشاشة: ${lesson.home}</p>${button('home', '🏰 أعود إلى الخريطة وأرتاح')}`;
        }
        return `<div class="geo-journey">${warning}<section class="gj-card">
            <div class="gj-mission-top">${button('home', 'الخريطة / استراحة')}<span>${stages[session.stage]}</span></div>
            <h3 id="gj-title" tabindex="-1">${lesson.icon} ${lesson.name}</h3>
            ${session.stage !== 'done' ? button('listen', '🔊 اسمعي التعليمات') : ''}${content}
        </section></div>`;
    }

    function cleanup() {
        callbacks = {};
        state = { screen: 'home', session: null };
    }

    return { init, render, handle, noteHelp, cleanup, LESSONS, cleanProgress, evidence, createQuestion };
})();

if (typeof window !== 'undefined') window.GeometryJourney = GeometryJourney;
if (typeof module !== 'undefined' && module.exports) module.exports = GeometryJourney;
