/* Concept-first word problems. Completion is not evidence of independent mastery. */
const WordProblemsCoach = (() => {
    'use strict';
    const KEY = 'mirnaWordProblemsMasteryV1';
    const DAY = 86400000;
    // Future multiplication/division lessons are paused, not deleted.
    // twoStep is paused too: its first step needs multiplication.
    const CURRICULUM = Object.freeze({
        id: 'addition-subtraction',
        operations: Object.freeze(['+', '-']),
        skillIds: Object.freeze(['whole', 'part', 'start', 'change', 'compare'])
    });
    const SKILLS = [
        { id: 'whole', icon: '🧩', name: 'أجد الكل', rule: 'نعرف جزأين ونبحث عن الكل؛ نضم الجزأين.', example: 'في المكتبة ١٢٠ قصة و٨٠ كتاب علوم. عدد الكتب = ١٢٠ + ٨٠ = ٢٠٠ كتاب.', model: 'parts' },
        { id: 'part', icon: '🍎', name: 'أجد الجزء الباقي', rule: 'نعرف الكل وجزءاً منه ونبحث عن الجزء الآخر.', example: 'كان لدينا ٣٥ تفاحة وأكلنا ١٢. الباقي = ٣٥ − ١٢ = ٢٣ تفاحة.', model: 'parts' },
        { id: 'start', icon: '🔎', name: 'أكتشف العدد في البداية', rule: 'المجهول قد يكون في البداية! ما بقي وما أُنفق جزآن من المبلغ الأصلي.', example: 'بقي ٢٠٠ بعد إنفاق ٣٠٠. المبلغ الأصلي = ٢٠٠ + ٣٠٠ = ٥٠٠ ليرة، رغم وجود «بقي».', model: 'parts' },
        { id: 'change', icon: '🌱', name: 'أكتشف مقدار التغيّر', rule: 'نعرف العدد قبل التغيّر وبعده؛ نبحث عن مقدار الزيادة أو النقص لا عن العدد النهائي.', example: 'كانت الأشجار ١٤٠ وأصبحت ١٨٠. الأشجار الجديدة = ١٨٠ − ١٤٠ = ٤٠ شجرة.', model: 'parts' },
        { id: 'compare', icon: '⚖️', name: 'أفهم المقارنة', rule: 'الأكبر = الأصغر + الفرق. حددي أولاً: هل المجهول الأكبر، أم الأصغر، أم الفرق؟', example: 'مع سارة ٤٠ ملصقاً، وهي أقل من ميرنا بـ١٠. مع ميرنا = ٤٠ + ١٠ = ٥٠؛ «أقل» لا تعني دائماً الطرح.', model: 'compare' },
        { id: 'multiply', icon: '🌸', name: 'أجد مجموع المجموعات', rule: 'نعرف عدد المجموعات ونصيب كل مجموعة؛ نبحث عن الكل.', example: 'في ٤ صحون ٥ قطع في كل صحن بالتساوي. الكل = ٤ × ٥ = ٢٠ قطعة؛ هذه مسألة ضرب.', model: 'groups' },
        { id: 'share', icon: '🎁', name: 'أجد نصيب المجموعة', rule: 'نعرف الكل وعدد المجموعات المتساوية؛ نبحث عن نصيب كل مجموعة.', example: '٢٤ قلماً في ٤ علب متساوية. في كل علبة = ٢٤ ÷ ٤ = ٦ أقلام.', model: 'groups' },
        { id: 'groups', icon: '🧺', name: 'أجد عدد المجموعات', rule: 'نعرف الكل ونصيب كل مجموعة؛ نبحث عن عدد المجموعات.', example: '٢٤ قلماً، نضع ٦ في كل علبة. عدد العلب = ٢٤ ÷ ٦ = ٤ علب.', model: 'groups' },
        { id: 'remainder', icon: '⭐', name: 'أفهم الناتج والباقي', rule: 'المقسوم = المقسوم عليه × الناتج + الباقي. الباقي أصغر من المقسوم عليه.', example: '٢٣ قطعة في ٥ أكياس: ٤ لكل كيس والباقي ٣، لأن ٥ × ٤ + ٣ = ٢٣. لا يكفي الباقي لجولة كاملة.', model: 'groups' },
        { id: 'twoStep', icon: '🚀', name: 'تحدٍّ إضافي: خطوتان', rule: 'نقسم السؤال إلى خطوتين ونكتب ناتج الخطوة الأولى قبل استخدامه في الثانية.', example: '٣ علب في كل منها ٦ أقلام، أُعطيت منها ٥. أولاً ٣ × ٦ = ١٨، ثم ١٨ − ٥ = ١٣ قلماً.', model: 'groups', optional: true }
    ];
    const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const skillFor = id => SKILLS.find(s => s.id === id);
    const isSkillEnabled = id => CURRICULUM.skillIds.includes(id);
    const isOperationEnabled = op => CURRICULUM.operations.includes(op);
    const activeSkills = () => SKILLS.filter(s => isSkillEnabled(s.id));
    const normalize = s => String(s ?? '').trim().replace(/[٠-٩]/g, c => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[۰-۹]/g, c => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)));
    const number = s => /^\d{1,6}$/.test(normalize(s)) ? Number(normalize(s)) : null;
    const rand = (min, max, rng) => min + Math.floor(rng() * (max - min + 1));
    const shuffle = (items, rng = Math.random) => {
        const out = [...items];
        for (let i = out.length - 1; i > 0; i--) {
            const j = Math.floor(rng() * (i + 1));
            [out[i], out[j]] = [out[j], out[i]];
        }
        return out;
    };

    // Each problem carries its mathematical relationship, not a keyword rule.
    function createProblem(skill, rng = Math.random, variant, largeNumbers = false) {
        const a = largeNumbers ? rand(1200, 6500, rng) : rand(12, 78, rng) * 10;
        const b = largeNumbers ? rand(120, 1800, rng) : rand(3, 29, rng) * 10;
        const g = rand(3, 9, rng);
        const e = rand(2, 9, rng);
        const r = rand(1, g - 1, rng);
        const v = variant ?? rand(0, 2, rng);
        let p;
        switch (skill) {
            case 'whole':
                p = { text: `في مكتبة المدرسة ${ar(a)} قصة و${ar(b)} كتاب علوم. كم كتاباً فيها؟`, n1: a, n2: b, op: '+', answer: a + b, unit: 'كتاباً', reason: 'القصص وكتب العلوم جزآن؛ المطلوب عدد الكتب كلها.', model: { whole: null, parts: [a, b] } };
                if (v === 2) {
                    p.text = `في مكتبة المدرسة ${ar(a)} قصة و${ar(b)} كتاب علوم على ${ar(g)} رفوف. كم كتاباً فيها؟`;
                    p.reason += ' عدد الرفوف معلومة إضافية لا نحتاجها لحساب عدد الكتب.';
                }
                break;
            case 'part':
                p = v % 2 ? { text: `طول طريق ${ar(a + b)} متراً. قطعت ميرنا ${ar(a)} متراً. ما المسافة التي لم تقطعها؟`, n1: a + b, n2: a, op: '-', answer: b, unit: 'متراً', reason: 'المسافة الكلية تتكون من مسافة مقطوعة ومسافة لم تُقطع.', model: { whole: a + b, parts: [a, null] } } :
                    { text: `في المستودع ${ar(a + b)} حقيبة. وُزّعت ${ar(b)} حقيبة على المدارس. كم حقيبة بقيت؟`, n1: a + b, n2: b, op: '-', answer: a, unit: 'حقيبة', reason: 'نعرف الكل والجزء الموزع؛ نطرح الجزء الموزع لنجد الجزء الباقي.', model: { whole: a + b, parts: [b, null] } };
                break;
            case 'start':
                p = v % 2 ? { text: `أُضيفت ${ar(b)} قصة إلى المكتبة فأصبح فيها ${ar(a + b)} قصة. كم قصة كانت فيها قبل الإضافة؟`, n1: a + b, n2: b, op: '-', answer: a, unit: 'قصة', reason: 'العدد النهائي يشمل القديم والجديد؛ نزيل الجزء المضاف لنعرف البداية.', model: { whole: a + b, parts: [null, b] } } :
                    { text: `بقي مع ميرنا ${ar(a)} ليرة بعد أن أنفقت ${ar(b)} ليرة. كم ليرة كان معها قبل الإنفاق؟`, n1: a, n2: b, op: '+', answer: a + b, unit: 'ليرة', reason: 'ما بقي وما أُنفق جزآن من المبلغ الأصلي؛ نبحث عن الكل رغم كلمة «بقي».', model: { whole: null, parts: [a, b] } };
                break;
            case 'change':
                p = { text: `كان في البستان ${ar(a)} شجرة. غرس البستاني أشجاراً جديدة فأصبح فيه ${ar(a + b)} شجرة. كم شجرة غرس؟`, n1: a + b, n2: a, op: '-', answer: b, unit: 'شجرة', reason: 'نبحث عن مقدار الزيادة، لا العدد النهائي؛ الجديد هو الفرق بين العددين.', model: { whole: a + b, parts: [a, null] } };
                break;
            case 'compare':
                if (v === 0) p = { text: `مع سارة ${ar(a)} ملصقاً، وهذا أقل مما مع ميرنا بـ${ar(b)} ملصقاً. كم ملصقاً مع ميرنا؟`, n1: a, n2: b, op: '+', answer: a + b, reason: 'ميرنا معها العدد الأكبر؛ نضيف الفرق إلى عدد سارة.', model: { large: null, small: a, difference: b } };
                else if (v === 1) p = { text: `مع ميرنا ${ar(a + b)} ملصقاً، وهذا أكثر مما مع سارة بـ${ar(b)} ملصقاً. كم ملصقاً مع سارة؟`, n1: a + b, n2: b, op: '-', answer: a, reason: 'سارة معها العدد الأصغر؛ نطرح الفرق من العدد الأكبر.', model: { large: a + b, small: null, difference: b } };
                else p = { text: `مع ميرنا ${ar(a + b)} ملصقاً ومع سارة ${ar(a)} ملصقاً. بكم يزيد عدد ملصقات ميرنا على سارة؟`, n1: a + b, n2: a, op: '-', answer: b, reason: 'نعرف العددين ونبحث عن الفرق بينهما، لا مجموعهما.', model: { large: a + b, small: a, difference: null } };
                p.unit = 'ملصقاً';
                break;
            case 'multiply':
                p = { text: `رتبت ميرنا ${ar(g)} صحون، في كل صحن ${ar(e)} قطع حلوى بالتساوي. كم قطعة حلوى رتبت؟`, n1: g, n2: e, op: '×', answer: g * e, unit: 'قطعة حلوى', reason: 'عدد الصحون ونصيب كل صحن معلومان؛ المطلوب الكل، فنضرب رغم «بالتساوي».', model: { groups: g, each: e, total: null } };
                break;
            case 'share':
                p = { text: `وزعت المعلمة ${ar(g * e)} قلماً على ${ar(g)} طالبات بالتساوي. كم قلماً أخذت كل طالبة؟`, n1: g * e, n2: g, op: '÷', answer: e, unit: 'قلماً لكل طالبة', reason: 'نعرف العدد الكلي وعدد الطالبات؛ نبحث عن نصيب الطالبة الواحدة.', model: { groups: g, each: null, total: g * e } };
                break;
            case 'groups':
                p = { text: `لدى البائع ${ar(g * e)} تفاحة. يضع ${ar(e)} تفاحات في كل سلة. كم سلة يحتاج؟`, n1: g * e, n2: e, op: '÷', answer: g, unit: 'سلة', reason: 'نعرف الكل وحجم كل مجموعة؛ نبحث عن عدد السلال، لا عدد التفاحات في السلة.', model: { groups: null, each: e, total: g * e } };
                break;
            case 'remainder':
                p = { text: `مع ميرنا ${ar(g * e + r)} ملصقاً. توزعها على ${ar(g)} صديقات بالتساوي دون تقسيم الملصق. كم ملصقاً لكل صديقة؟ وكم ملصقاً يبقى؟`, n1: g * e + r, n2: g, op: '÷', answer: e, remainder: r, unit: 'ملصقاً لكل صديقة', reason: 'نوزع جولات كاملة. ما يبقى لا يكفي لجولة أخرى، ويجب أن يكون أصغر من عدد الصديقات.', model: { groups: g, each: null, total: g * e + r } };
                break;
            case 'twoStep': {
                const used = rand(1, g * e - 1, rng);
                p = { text: `في ${ar(g)} علب ${ar(e)} أقلام في كل علبة. أُعطي منها ${ar(used)} قلماً. كم قلماً بقي؟ اكتبي أولاً عدد الأقلام قبل إعطائها.`, n1: g * e, n2: used, op: '-', answer: g * e - used, intermediate: g * e, unit: 'قلماً', reason: `أولاً نحسب كل الأقلام (${ar(g)} × ${ar(e)})، ثم نطرح الأقلام التي أُعطيت.`, model: { groups: g, each: e, total: null } };
                break;
            }
            default: throw new Error('Unknown word-problem skill');
        }
        p.skill = skill;
        // Different decorative wording must not turn the same calculation into fresh evidence.
        p.id = `${skill}:${p.op}:${p.n1}:${p.n2}:${p.answer}`;
        const inverse = {
            '+': `${p.answer} − ${p.n2} = ${p.n1}`,
            '-': `${p.answer} + ${p.n2} = ${p.n1}`,
            '×': `${p.answer} ÷ ${p.n2} = ${p.n1}`,
            '÷': `${p.n2} × ${p.answer} = ${p.n1}`
        };
        p.check = p.remainder === undefined ? inverse[p.op] : `${p.n2} × ${p.answer} + ${p.remainder} = ${p.n1}`;
        const distractorUnits = shuffle(['ليرة', 'متراً', 'كتاباً', 'شجرة'].filter(u => u !== p.unit)).slice(0, 3);
        p.units = shuffle([p.unit, ...distractorUnits]);
        return p;
    }

    function gradeAnswer(p, input) {
        const a = number(input.n1), b = number(input.n2), result = number(input.answer);
        if (a === null || b === null || result === null || !['+', '-', '×', '÷'].includes(input.op) || !input.unit ||
            (p.remainder !== undefined && number(input.remainder) === null) || (p.intermediate !== undefined && number(input.intermediate) === null)) {
            return { correct: false, category: 'missing', message: 'أكملي الأعداد والعملية والوحدة. اكتبي الباقي أيضاً إن طُلب؛ الصفر إجابة وليس خانة فارغة.' };
        }
        if (p.intermediate !== undefined && number(input.intermediate) !== p.intermediate) return { correct: false, category: 'reasoning', message: 'راجعي الخطوة الأولى: كم قلماً في جميع العلب قبل إعطائها؟' };
        const operands = (a === p.n1 && b === p.n2) || (['+', '×'].includes(p.op) && a === p.n2 && b === p.n1);
        // Accept an equivalent missing-addend equation, not only the canonical subtraction.
        const missingPart = p.op === '-' && input.op === '+' && result === p.n1 && ((a === p.n2 && b === p.answer) || (a === p.answer && b === p.n2));
        if (!missingPart && (input.op !== p.op || !operands)) return { correct: false, category: 'reasoning', message: 'راجعي العلاقة بين الكميات: أي عدد هو الكل؟ وأي كمية نبحث عنها؟ لا تختاري العملية بسبب كلمة واحدة.' };
        if (!missingPart && result !== p.answer) return { correct: false, category: 'calculation', message: 'العلاقة والأعداد مناسبان. راجعي الحساب بهدوء ثم استخدمي العملية العكسية.' };
        if (p.remainder !== undefined && (number(input.remainder) !== p.remainder || number(input.remainder) >= p.n2)) return { correct: false, category: 'remainder', message: 'راجعي الباقي: هل المقسوم عليه × الناتج + الباقي يساوي العدد الكلي؟ وهل الباقي أصغر من المقسوم عليه؟' };
        if (input.unit !== p.unit) return { correct: false, category: 'unit', message: 'راجعي الوحدة: هل السؤال عن نقود، أم مسافة، أم عدد أشياء؟' };
        if ((missingPart || normalize(input.final) !== '') && number(input.final) !== p.answer) return { correct: false, category: 'answer', message: 'جملتكِ مناسبة، لكن راجعي جواب السؤال في خانة «جواب المسألة». الجواب هو قيمة الكمية المجهولة.' };
        return { correct: true, category: 'correct', message: 'أحسنتِ! فهمتِ العلاقة، وحسبتِ الجواب وكتبتِ وحدته.' };
    }

    const emptyProgress = () => ({ version: 1, records: [], seen: [], rewarded: [], exams: [], delayedReviews: [], reviewAt: 0 });
    let progress = emptyProgress();
    let state = { session: null, level: 'guide', selected: 'whole', draft: {}, help: false, model: false, modelChoice: '', modelJoined: false, example: false, errors: 0, answered: false, feedback: '', finished: false };

    function load() {
        progress = emptyProgress();
        try {
            const p = JSON.parse(localStorage.getItem(KEY) || 'null');
            if (p?.version !== 1) return;
            progress.records = (Array.isArray(p.records) ? p.records : []).filter(r => r && skillFor(r.skill) && typeof r.id === 'string' && typeof r.correct === 'boolean' && typeof r.independent === 'boolean' && Number.isFinite(r.at)).slice(-600);
            progress.seen = [...new Set((Array.isArray(p.seen) ? p.seen : []).filter(s => typeof s === 'string'))].slice(-1500);
            progress.rewarded = [...new Set((Array.isArray(p.rewarded) ? p.rewarded : []).filter(s => typeof s === 'string'))];
            progress.exams = (Array.isArray(p.exams) ? p.exams : []).filter(e => e && Number.isInteger(e.score) && e.score >= 0 && e.score <= 12 && Number.isFinite(e.at)).slice(-20);
            progress.delayedReviews = (Array.isArray(p.delayedReviews) ? p.delayedReviews : []).filter(e => e && Number.isInteger(e.score) && e.score >= 0 && e.score <= 6 && Number.isFinite(e.at)).slice(-20);
            progress.reviewAt = Number.isFinite(p.reviewAt) && p.reviewAt > 0 ? p.reviewAt : 0;
        } catch (e) { console.warn('Word problems mastery could not be loaded', e); }
    }
    function save() {
        try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch (e) { console.warn('Word problems mastery could not be saved', e); }
    }
    function reward(id, stars) {
        if (progress.rewarded.includes(id)) return;
        progress.rewarded.push(id);
        save();
        if (typeof app !== 'undefined' && app.addReward) app.addReward(stars, stars * 5);
    }
    function markSeen(p) {
        if (!progress.seen.includes(p.id)) progress.seen.push(p.id);
        progress.seen = progress.seen.slice(-1500);
        save();
    }
    function freshProblem(skill, used = new Set(), largeNumbers = false, variant) {
        for (let i = 0; i < 250; i++) {
            const p = createProblem(skill, Math.random, variant, largeNumbers);
            if (!progress.seen.includes(p.id) && !used.has(p.id)) return p;
        }
        // Honest fallback: a repeated item is never counted as fresh mastery evidence.
        const p = createProblem(skill, Math.random, variant, largeNumbers);
        p.repeated = true;
        return p;
    }
    function current() { return state.session?.questions[state.session.index]; }
    function resetQuestion() {
        Object.assign(state, { draft: {}, help: state.level === 'guide', model: false, modelChoice: '', modelJoined: false, example: false, errors: 0, answered: false, feedback: '' });
    }
    function begin(kind, skill = state.selected) {
        const core = activeSkills().filter(s => !s.optional).map(s => s.id);
        if (!isSkillEnabled(skill)) skill = core[0];
        state.selected = skill;
        const weakest = [...core].sort((a, b) => accuracy(a) - accuracy(b));
        let ids = new Array(6).fill(skill);
        if (kind === 'exam') {
            // All five taught skills, three comparison forms, twelve questions.
            ids = [...core, ...core];
            for (const id of ['compare', 'start']) {
                if (ids.length < 12 && isSkillEnabled(id)) ids.push(id);
            }
            while (ids.length < 12) ids.push(core[ids.length % core.length]);
            ids = shuffle(ids.slice(0, 12));
        }
        if (kind === 'review') ids = [...weakest.slice(0, 3), ...weakest.slice(0, 3)];
        const used = new Set();
        const variants = new Map();
        const questions = ids.map((id, i) => {
            const larger = (kind !== 'practice' || state.level !== 'guide') && i % 2 === 1;
            const variantCount = ['start', 'part'].includes(id) ? 2 : 3;
            if (!variants.has(id)) variants.set(id, rand(0, variantCount - 1, Math.random));
            const variant = variants.get(id);
            variants.set(id, (variant + 1) % variantCount);
            const p = freshProblem(id, used, larger, variant);
            used.add(p.id);
            return p;
        });
        state.session = { kind, curriculum: CURRICULUM.id, questions, index: 0, outcomes: [], first: 0, assisted: 0, at: Date.now(), delayed: kind === 'review' && progress.reviewAt > 0 && Date.now() >= progress.reviewAt };
        if (kind !== 'practice') state.level = 'solo';
        state.finished = false;
        resetQuestion();
        markSeen(current());
    }
    function independentRecords(skill) {
        return [...new Map(progress.records.filter(r => isSkillEnabled(r.skill) && r.independent && !r.assisted && (!skill || r.skill === skill)).map(r => [r.id, r])).values()];
    }
    function accuracy(skill) {
        const rows = independentRecords(skill).slice(-6);
        return rows.length ? rows.filter(r => r.correct).length / rows.length : -1;
    }
    function status(skill) {
        const rows = independentRecords(skill).slice(-6);
        const correct = rows.filter(r => r.correct).length;
        return { count: rows.length, correct, strong: rows.length === 6 && correct >= 5 };
    }
    function solution(p) {
        return `<div class="wpc-solution"><p>${esc(p.reason)}</p><p><bdi dir="ltr">${ar(p.n1)} ${p.op} ${ar(p.n2)} = ${ar(p.answer)}${p.remainder !== undefined ? ` (${ar(p.remainder)} باقٍ)` : ''}</bdi></p><p>الجواب: ${ar(p.answer)} ${esc(p.unit)}${p.remainder !== undefined ? `، والباقي ${ar(p.remainder)} ملصقاً` : ''}.</p><p>أتحقق: <bdi dir="ltr">${ar(p.check)}</bdi></p></div>`;
    }
    function renderHome() {
        const independent = independentRecords();
        const enabled = activeSkills();
        const strong = enabled.filter(s => !s.optional && status(s.id).strong).length;
        const due = progress.reviewAt && Date.now() >= progress.reviewAt;
        if (!isSkillEnabled(state.selected)) state.selected = enabled[0].id;
        const selected = skillFor(state.selected);
        const exams = progress.exams.filter(e => e.curriculum === CURRICULUM.id);
        const reviews = progress.delayedReviews.filter(e => e.curriculum === CURRICULUM.id);
        return `<section class="wpc-home" aria-labelledby="wpc-title">
            <div class="wpc-welcome"><span class="wpc-mascot" aria-hidden="true">🦉</span><div><h3 id="wpc-title" tabindex="-1">أفهم الفكرة… ثم أحلّ أي صياغة مشابهة</h3><p>ليست هناك كلمة سحرية تحدد العملية. نكتشف المعلوم والمجهول والعلاقة بينهما.</p></div></div>
            <p class="wpc-note">رحلتنا الآن في الجمع والطرح فقط (+ و −): الكل، والجزء، والبداية، والتغيّر، والمقارنة.</p>
            <div class="wpc-metrics"><span>🌟 ${ar(strong)} / ${ar(enabled.length)} مهارات قوية</span><span>✍️ ${ar(independent.filter(r => r.correct).length)} / ${ar(independent.length)} صحيحة مستقلة من أول محاولة</span></div>
            <p class="wpc-note">التعلّم والتلميحات لا يُحسبان إتقاناً مستقلاً. «مهارة قوية» = ٥ من آخر ٦ مسائل جديدة مستقلة على الأقل، وليست ضماناً لنتيجة الامتحان.</p>
            <div class="wpc-path">${enabled.map((s, i) => { const st = status(s.id); return `<button class="wpc-skill ${state.selected === s.id ? 'is-selected' : ''}" data-wpc="select" data-value="${s.id}" aria-pressed="${state.selected === s.id}"><span class="wpc-skill-icon" aria-hidden="true">${s.icon}</span><strong>${ar(i + 1)}. ${s.name}</strong><small>${s.optional ? 'اختياري — حسب المنهاج' : st.strong ? '🌟 أداء مستقل قوي' : `${ar(st.correct)} / ${ar(st.count)} في آخر المحاولات المستقلة`}</small></button>`; }).join('')}</div>
            <div class="wpc-launch"><h4>${selected.icon} ${selected.name}</h4><p>${selected.rule}</p><div class="wpc-levels" aria-label="مقدار المساعدة">${[['guide', '🌈 أتعلّم', 'مثال ونموذج عند الطلب'], ['practice', '🛠️ أتدرّب', 'أحاول ثم أطلب المساعدة'], ['solo', '🦋 أحلّ وحدي', 'أسئلة جديدة بلا تلميحات ظاهرة']].map(([id, title, sub]) => `<button data-wpc="level" data-value="${id}" aria-pressed="${state.level === id}" class="${state.level === id ? 'is-selected' : ''}"><strong>${title}</strong><small>${sub}</small></button>`).join('')}</div><button class="wpl-action-btn" data-wpc="begin">ابدئي مهمة من ٦ مسائل ✨</button></div>
            <div class="wpc-assessments">
                <div>
                    <h4>📝 تحدّي الامتحان</h4>
                    <p>١٢ مسألة جديدة ومختلطة في الجمع والطرح تشمل المهارات الخمس. لا تلميحات، ولا تصحيح حتى النهاية. الدرجة ١٠/١٢ مؤشر جيد، لا ضمان. يمكنكِ استعمال ورقة للحساب.</p>
                    <button class="wpl-action-btn" data-wpc="exam">ابدئي تحدّياً جديداً</button>
                </div>
                <div>
                    <h4>🌿 مراجعة تثبّت الفهم</h4>
                    <p>${due ? 'حان موعد مراجعة قصيرة بأعداد جديدة!' : progress.reviewAt ? `موعد المراجعة التالية: ${new Date(progress.reviewAt).toLocaleDateString('ar')}` : 'بعد إتمام مهمة مستقلة أو امتحان، تظهر مراجعة مؤجلة بعد ٣ أيام.'}</p>
                    <p>٦ أسئلة تركّز على المهارات الأكثر حاجة للتدريب. المراجعة المبكرة تدريب وليست دليلاً على الاحتفاظ بعد أيام.</p>
                    <button class="wpl-action-btn" data-wpc="review">${due ? 'ابدئي المراجعة المؤجلة' : 'تدرّبي على نقاط التحسين'}</button>
                </div>
            </div>
            ${exams.length ? `<div class="wpc-note">آخر تحدٍّ للجمع والطرح: ${ar(exams.at(-1).score)} / ١٢ · ${new Date(exams.at(-1).at).toLocaleDateString('ar')} — جرّبي مسائل بصياغات مختلفة ثم راجعي بعد أيام.</div>` : ''}
            ${reviews.length ? `<p class="wpc-note">آخر مراجعة بعد الانتظار: ${ar(reviews.at(-1).score)} / ٦ — ${new Date(reviews.at(-1).at).toLocaleDateString('ar')}. هذه نتيجة المراجعة، وليست شهادة دائمة بالإتقان.</p>` : ''}
        </section>`;
    }
    function renderModel(p) {
        const type = skillFor(p.skill).model;
        if (!state.model) return '';
        const picked = state.modelChoice === type;
        const label = n => n === null ? '؟' : ar(n);
        const m = p.model;
        let bars = '';
        if (picked && type === 'parts') bars = `<div class="wpc-bar whole">الكل: ${label(m.whole)}</div><div class="wpc-bar-parts ${state.modelJoined ? 'is-joined' : ''}">${m.parts.map((n, i) => `<div class="wpc-bar">الجزء ${ar(i + 1)}: ${label(n)}</div>`).join('')}</div>`;
        if (picked && type === 'compare') bars = `<div class="wpc-bar whole">الأكبر: ${label(m.large)}</div><div class="wpc-bar-parts ${state.modelJoined ? 'is-joined' : ''}"><div class="wpc-bar">الأصغر: ${label(m.small)}</div><div class="wpc-bar difference">الفرق: ${label(m.difference)}</div></div>`;
        if (picked && type === 'groups') bars = `<div class="wpc-bar whole">الكل: ${label(m.total)}</div><div class="wpc-group-model ${state.modelJoined ? 'is-joined' : ''}">${Array.from({ length: m.groups ?? 3 }, () => `<div class="wpc-bar">${label(m.each)}</div>`).join('')}</div><p>عدد المجموعات: ${label(m.groups)} · نصيب كل مجموعة: ${label(m.each)}${m.groups === null ? ' — المربعات أمثلة فقط، وليست عدد المجموعات المطلوب.' : ''}</p>`;
        const models = [['parts', 'كل وأجزاء'], ['compare', 'مقارنة'], ['groups', 'مجموعات متساوية']].filter(([id]) => activeSkills().some(s => s.model === id));
        return `<div class="wpc-model"><h4>🔭 اختاري النموذج قبل تشغيله</h4><div class="wpc-model-choices">${models.map(([id, name]) => `<button data-wpc="model-choice" data-value="${id}" aria-pressed="${state.modelChoice === id}">${name}</button>`).join('')}</div>${state.modelChoice && !picked ? '<p role="status">أعيدي قراءة السؤال: هل الكميات كل وأجزاء، أم نقارن بينها؟ جرّبي نموذجاً آخر.</p>' : ''}${picked ? `<p>${esc(p.reason)}</p><div class="wpc-bars">${bars}</div><button data-wpc="join">${state.modelJoined ? '↔️ افصلي الأجزاء' : '✨ قرّبي الأجزاء وشاهدي العلاقة'}</button><small>رسم تخطيطي غير مقياسي؛ علامة ؟ هي الكمية المجهولة ولا نكشفها قبل الحل.</small>` : ''}</div>`;
    }
    function field(name, label) {
        return `<label class="wpc-field">${label}<input name="${name}" inputmode="numeric" autocomplete="off" maxlength="6" value="${esc(state.draft[name] || '')}" aria-label="${label}"></label>`;
    }
    function renderQuestion() {
        const s = state.session, p = current(), exam = s.kind === 'exam';
        const locked = state.answered;
        return `<section class="wpc-question" aria-labelledby="wpc-question-title"><div class="wpc-question-top"><span>${exam ? '📝 تحدّي الامتحان' : s.kind === 'review' ? '🌿 مراجعة الفهم' : state.level === 'solo' ? '🦋 أحلّ وحدي' : '🌈 رحلة الفهم'} · ${ar(s.index + 1)} / ${ar(s.questions.length)}</span><button data-wpc="leave">إنهاء المهمة والعودة</button></div><progress max="${s.questions.length}" value="${s.index}">${ar(s.index)} / ${ar(s.questions.length)}</progress>
            <h3 id="wpc-question-title" tabindex="-1">${exam ? 'اقرئي وحددي المطلوب بنفسكِ' : 'ما المعلوم؟ وما الكمية التي أبحث عنها؟'}</h3><div class="wpl-story-box">${esc(p.text)}</div>
            ${!exam ? `<div class="wpc-tools"><button data-wpc="speak">🔊 استمعي إلى النص فقط</button>${!locked ? '<button data-wpc="help">💡 أحتاج تلميحاً (تُسجّل المساعدة)</button><button data-wpc="model">🔭 افتحي النموذج (تُسجّل المساعدة)</button>' : ''}${state.level === 'guide' && !locked ? '<button data-wpc="example">📖 مثال محلول مشابه</button>' : ''}</div>` : '<p class="wpc-note">الإجابات تُصحّح بعد السؤال الأخير. يمكنكِ الحساب على الورق. لا تُعرض هنا مهارة السؤال أو عمليته.</p>'}
            ${state.example && !exam ? `<div class="wpc-note">${skillFor(p.skill).example}</div>` : ''}
            ${state.help && !exam && !locked ? `<div class="wpc-note"><strong>فكّري في العلاقة:</strong> ${skillFor(p.skill).rule}<br>اشرحي لنفسكِ لماذا هذه الكمية هي المجهول. لا تختاري العملية من كلمة واحدة.</div>` : ''}
            ${!exam ? renderModel(p) : ''}
            <form class="wpc-answer" onsubmit="return false"><fieldset ${locked ? 'disabled' : ''}><legend>اكتبي جملتكِ العددية والجواب</legend>${p.intermediate !== undefined ? field('intermediate', 'الخطوة الأولى: عدد الأقلام كلها') : ''}<div class="wpc-equation" dir="ltr">${field('n1', 'العدد الأول')}<label class="wpc-field">العملية<select name="op" aria-label="العملية"><option value="">؟</option>${CURRICULUM.operations.map(op => `<option value="${op}" ${state.draft.op === op ? 'selected' : ''}>${op}</option>`).join('')}</select></label>${field('n2', 'العدد الثاني')}<span aria-label="يساوي">=</span>${field('answer', 'الناتج')}</div>${p.remainder !== undefined ? field('remainder', 'الباقي (اكتبي ٠ إذا لم يبقَ شيء)') : ''}<div class="wpc-answer-end"><label class="wpc-field">وحدة الجواب<select name="unit" aria-label="وحدة الجواب"><option value="">اختاري الوحدة</option>${p.units.map(u => `<option value="${esc(u)}" ${state.draft.unit === u ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select></label>${field('final', 'جواب المسألة (للجملة ذات الجزء المجهول)')}</div><small>إذا كتبتِ جملة مكافئة مثل: جزء + ؟ = الكل، ضعي قيمة الجزء المجهول في الجملة، ثم اكتبي جواب السؤال في الخانة الأخيرة. مع الجملة المباشرة تكفي خانة الناتج.</small><button type="button" class="wpl-action-btn" data-wpc="submit">${exam ? 'ثبّتي الإجابة' : 'تحققي من الحل'}</button></fieldset></form>
            <div class="wpc-feedback" role="status" aria-live="polite" tabindex="-1">${esc(state.feedback)}</div>
            ${locked ? `${!exam ? solution(p) : ''}<button class="wpl-action-btn wpc-next" data-wpc="next">${s.index + 1 === s.questions.length ? 'شاهدي نتيجة المهمة 🏁' : 'المسألة التالية ←'}</button>` : ''}
        </section>`;
    }
    function renderResults() {
        const s = state.session;
        const weak = [...new Set(s.outcomes.filter(o => !o.correct || o.assisted).map(o => o.p.skill))];
        return `<section class="wpc-results"><div class="wpc-result-medal" aria-hidden="true">${s.first === s.questions.length && !s.assisted ? '🏆' : '🌟'}</div><h3 tabindex="-1" id="wpc-question-title">${s.kind === 'exam' ? 'نتيجة تحدّي الامتحان' : 'كل محاولة تبني فهمكِ'}</h3><div class="wpc-metrics"><span>من أول محاولة: ${ar(s.first)} / ${ar(s.questions.length)}</span><span>أسئلة استُخدمت فيها المساعدة: ${ar(s.assisted)}</span></div><p>${s.kind === 'exam' ? s.first >= 10 ? 'أداء جيد في هذه العينة الجديدة! ثبّتيه بمراجعة بعد أيام وحل أسئلة المدرسة على الورق.' : 'اكتشفنا ما يحتاج تدريباً. هذا ليس حكماً على قدرتكِ؛ تعلّمي الأفكار التالية ثم جرّبي تحدّياً جديداً.' : 'التصحيح بعد التلميح نجاح في التعلّم، لكنه لا يتحول إلى إجابة مستقلة من أول محاولة.'}</p>${weak.length ? `<div class="wpc-review-links">${weak.map(id => `<button data-wpc="repair" data-value="${id}">تدرّبي: ${skillFor(id).name}</button>`).join('')}</div>` : '<p>غيّري الصياغة والأعداد في المهمة التالية، ولا تكتفي بتذكر الإجابات.</p>'}<p class="wpc-note">المراجعة المؤجلة متاحة بعد ٣ أيام. لا نعدكِ بالكمال؛ نقيس فهماً مستقلاً في مهارات محددة.</p>
            <div class="wpc-review-list">${s.outcomes.map((o, i) => `<details><summary>${ar(i + 1)}. ${o.correct ? '✅' : '🌱'} ${skillFor(o.p.skill).name} — ${o.category === 'correct' ? o.assisted ? 'مع مساعدة' : 'صحيحة من أول محاولة' : ({ reasoning: 'راجعي فهم العلاقة', calculation: 'راجعي الحساب', remainder: 'راجعي الباقي', unit: 'راجعي الوحدة أو الجواب' }[o.category] || 'تحتاج مراجعة')}</summary><p>${esc(o.p.text)}</p><p>إجابتكِ الأولى: <bdi dir="ltr">${esc(o.input.n1)} ${esc(o.input.op)} ${esc(o.input.n2)} = ${esc(o.input.answer)}</bdi>${o.p.remainder !== undefined ? ` · الباقي: ${esc(o.input.remainder)}` : ''} · ${esc(o.input.unit)}</p>${solution(o.p)}</details>`).join('')}</div><button class="wpl-action-btn" data-wpc="home">العودة لخريطة الفهم</button><button data-wpc="retry">مهمة جديدة بأعداد مختلفة</button></section>`;
    }
    function render() {
        if (state.session?.questions.some(p => !isSkillEnabled(p.skill))) cleanup();
        if (!state.session) return renderHome();
        return state.finished ? renderResults() : renderQuestion();
    }
    function capture(root) {
        if (!root || !state.session || state.finished) return;
        root.querySelectorAll('.wpc-answer [name]').forEach(el => { state.draft[el.name] = el.value; });
    }
    function useHelp() {
        if (!current() || state.answered || isExamActive()) return;
        state.help = true;
        const outcome = state.session.outcomes[state.session.index];
        if (outcome && !outcome.assisted) {
            outcome.assisted = true;
            state.session.assisted++;
        }
    }
    function submit() {
        if (state.answered || state.finished) return;
        const p = current(), s = state.session, result = gradeAnswer(p, state.draft);
        if (result.category === 'missing') { state.feedback = result.message; return; }
        if (!state.errors) {
            const assisted = state.help || state.model || state.example;
            const independent = state.level === 'solo' && !assisted && !p.repeated;
            const outcome = { p, input: { ...state.draft }, correct: result.correct, assisted, category: result.category };
            s.outcomes.push(outcome);
            if (result.correct) s.first++;
            if (assisted) s.assisted++;
            progress.records.push({ id: p.id, skill: p.skill, correct: result.correct, independent, assisted, category: result.category, at: Date.now() });
            progress.records = progress.records.slice(-600);
            save();
        }
        state.errors++;
        if (s.kind === 'exam') {
            state.answered = true;
            state.feedback = 'حُفظت إجابتكِ. نراجع الحلول بعد نهاية التحدّي.';
        } else if (result.correct) {
            state.answered = true;
            state.feedback = state.errors === 1 ? result.message : 'أحسنتِ التصحيح! تُسجّل هذه المسألة كتعلّم بعد المحاولة الأولى.';
            if (typeof Utils !== 'undefined') Utils.playSound('correct-sound');
        } else {
            state.feedback = `${result.message}${state.errors >= 2 ? ' يمكنكِ طلب تلميح أو فتح النموذج لفهم العلاقة.' : ''}`;
        }
    }
    function finish() {
        if (state.finished) return;
        const s = state.session;
        state.finished = true;
        const now = Date.now();
        const allFresh = s.questions.every(p => !p.repeated);
        if (s.kind === 'exam') {
            progress.exams.push({ score: s.first, at: now, curriculum: CURRICULUM.id });
            progress.exams = progress.exams.slice(-20);
            if (s.first >= 10 && allFresh) reward(`exam-pass:${CURRICULUM.id}`, 5);
        }
        if (s.delayed) {
            progress.delayedReviews.push({ score: s.first, at: now, curriculum: CURRICULUM.id });
            progress.delayedReviews = progress.delayedReviews.slice(-20);
        }
        if (s.first === s.questions.length && !s.assisted && state.level === 'solo' && allFresh) reward(`independent:${s.kind === 'practice' ? s.questions[0].skill : s.kind}`, 3);
        if (state.level === 'solo') {
            if (!progress.reviewAt || (s.kind === 'review' && now >= progress.reviewAt)) progress.reviewAt = now + 3 * DAY;
            if (s.first >= Math.ceil(s.questions.length * 0.8) && !s.assisted && allFresh && typeof app !== 'undefined' && app.completeDailyChallengeFor) app.completeDailyChallengeFor('wordProblems');
        }
        save();
    }
    function speak(text) {
        if (typeof AudioCoordinator !== 'undefined') AudioCoordinator.speak(text, { lang: 'ar-SA', rate: 0.88 });
    }
    function handleClick(event, rerender) {
        const btn = event.target.closest('[data-wpc]');
        if (!btn) return false;
        const root = btn.closest('.wpl-container');
        const host = root.parentElement;
        capture(root);
        const action = btn.dataset.wpc, value = btn.dataset.value;
        const activeExam = state.session?.kind === 'exam' && !state.finished;
        if (activeExam && ['help', 'model', 'example', 'speak'].includes(action)) return true;
        if (['select', 'repair'].includes(action) && !isSkillEnabled(value)) return true;
        if (action === 'select' && isSkillEnabled(value)) state.selected = value;
        else if (action === 'level' && ['guide', 'practice', 'solo'].includes(value)) state.level = value;
        else if (action === 'begin') begin('practice');
        else if (action === 'exam') begin('exam');
        else if (action === 'review') begin('review');
        else if (action === 'help' || action === 'model' || action === 'example') {
            if (!current() || state.answered) return true;
            useHelp();
            if (action === 'model') state.model = true;
            if (action === 'example') state.example = true;
        } else if (action === 'model-choice') state.modelChoice = value;
        else if (action === 'join') state.modelJoined = !state.modelJoined;
        else if (action === 'speak') { speak(current().text); return true; }
        else if (action === 'submit') submit();
        else if (action === 'next' && state.answered) {
            if (state.session.index + 1 === state.session.questions.length) finish();
            else { state.session.index++; resetQuestion(); markSeen(current()); }
        } else if (action === 'repair' && isSkillEnabled(value)) { state.selected = value; state.level = 'practice'; begin('practice', value); }
        else if (action === 'retry') begin(state.session.kind, state.session.questions[0].skill);
        else if (action === 'home' || action === 'leave') {
            if (action === 'leave' && !window.confirm('العودة للخريطة؟ تُحفظ المحاولات المسجّلة، لكن نتيجة المهمة غير المكتملة لا تُمنح.')) return true;
            state.session = null; state.finished = false;
        }
        rerender();
        let target = [...host.querySelectorAll('[data-wpc]')].find(el => el.dataset.wpc === action && el.dataset.value === value);
        if (action === 'submit') target = host.querySelector('.wpc-feedback');
        if (['begin', 'exam', 'review', 'next', 'repair', 'retry'].includes(action)) target = host.querySelector('#wpc-question-title');
        if (action === 'home' || action === 'leave') target = host.querySelector('#wpc-title');
        if (target) { target.focus({ preventScroll: true }); target.scrollIntoView({ block: 'nearest', behavior: 'auto' }); }
        return true;
    }
    function init() {
        load(); state.session = null; state.finished = false;
        if (!isSkillEnabled(state.selected)) state.selected = CURRICULUM.skillIds[0];
    }
    function cleanup() { state.session = null; }
    function isExamActive() { return state.session?.kind === 'exam' && !state.finished; }
    return { init, cleanup, render, handleClick, capture, useHelp, isExamActive, createProblem, gradeAnswer, SKILLS, normalize, CURRICULUM, isSkillEnabled, isOperationEnabled };
})();
if (typeof window !== 'undefined') window.WordProblemsCoach = WordProblemsCoach;
if (typeof module !== 'undefined' && module.exports) module.exports = WordProblemsCoach;

