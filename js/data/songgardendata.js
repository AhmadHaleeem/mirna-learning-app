/* Phrase windows follow the supplied video's lyric captions, with breathing room at both ends. */
const SongGardenData = (() => {
    'use strict';
    const DAY = 86400000;
    const KEY = 'mirna_fayhaa_v1';
    const PHRASES = [
        { id: 'longing', section: 0, text: 'دِمَشْقُ... وَيَمْتَدُّ فِينَا الحَنِينْ', cue: 'دمشق والحنين', picture: 'city', gesture: 'ضعي يدكِ على قلبكِ.', meaning: 'الحنين: الشوق إلى مكان نحبه.', start: 2.2, end: 7.5 },
        { id: 'orchards', section: 0, text: 'فَمِنْ قَاسِيُونَ إِلَى الغُوطَتَيْنْ', cue: 'جبل ثم بساتين', picture: 'mountain', gesture: 'اصنعي جبلاً بيديكِ ثم افتحيهما كالبساتين.', meaning: 'قاسيون جبل في دمشق، والغوطتان بساتين حولها.', start: 7.4, end: 11.9 },
        { id: 'castle', section: 0, text: 'إِلَى قَلْعَةٍ عُمْرُهَا المَجْدُ', cue: 'قلعة دمشق', picture: 'castle', gesture: 'ارفعي ذراعيكِ مثل برجي قلعة.', meaning: 'المجد: النبل والشرف. القلعة تذكّرنا بتاريخ المدينة.', start: 35.2, end: 39.0 },
        { id: 'jasmine', section: 0, text: 'وَاليَاسَمِينْ', cue: 'زهرة الياسمين', picture: 'flower', gesture: 'تخيّلي أنكِ تشمّين زهرة.', meaning: 'الياسمين زهرة عطرة تشتهر بها دمشق.', start: 38.6, end: 42.0 },
        { id: 'moon', section: 1, text: 'دِمَشْقُ... وَيَسْبَحُ فِيهَا القَمَرْ', cue: 'القمر فوق الماء', picture: 'moon', gesture: 'ارسمي دائرة بيديكِ ثم حرّكيهما مثل الماء.', meaning: 'نتخيّل صورة القمر منعكسة على الماء.', start: 63.4, end: 68.2 },
        { id: 'fountain', section: 1, text: 'بِبَحْرَةِ مَاءٍ وَنَافُورَةٍ', cue: 'بحرة ونافورة', picture: 'fountain', gesture: 'ارفعي أصابعكِ ثم أنزليها مثل ماء النافورة.', meaning: 'البحرة حوض ماء، والنافورة تدفع الماء إلى أعلى.', start: 69.3, end: 73.3 },
        { id: 'people', section: 1, text: 'وَيُغَنِّي البَشَرْ', cue: 'أناس يغنّون', picture: 'people', gesture: 'ابتسمي وافتحي يديكِ كأنكِ تغنّين مع أصدقاء.', meaning: 'البشر: الناس.', start: 73.1, end: 77.7 },
        { id: 'mother', section: 2, text: 'لِتَبْقَ دِمَشْقُ كَأُمٍّ حَنُونْ', cue: 'حضن دافئ', picture: 'heart', gesture: 'ضمّي ذراعيكِ كأنكِ تعطين حضناً.', meaning: 'يشبّه الشاعر دمشق بأم عطوفة.', start: 87.3, end: 91.4 },
        { id: 'perfume', section: 2, text: 'تُكَحِّلُ بِالعِطْرِ كُلَّ العُيُونْ', cue: 'عطر وزهور', picture: 'flower', gesture: 'مرّري يديكِ في الهواء كأنكِ تنشرين عطراً، بعيداً عن عينيكِ.', meaning: 'صورة شعرية لجمال المدينة وعطرها، وليست دعوة لوضع العطر في العين.', start: 91.2, end: 95.7 },
        { id: 'glory', section: 2, text: 'تُسَطِّرُ بِالمَجْدِ مَعْنَى الحَيَاةْ', cue: 'قلم يكتب', picture: 'pen', gesture: 'اكتبي بإصبعكِ في الهواء.', meaning: 'تسطّر: تكتب. نتخيّل تاريخ المدينة صفحات من المجد.', start: 99.1, end: 103.5 },
        { id: 'guardian', section: 2, text: 'وَيَحْرُسُهَا شَامِخاً قَاسِيُونْ', cue: 'جبل يحرس المدينة', picture: 'mountain', gesture: 'قفي باعتزاز وارفعي يديكِ مثل جبل.', meaning: 'شامخاً: فخوراً ومرتفعاً.', start: 103.4, end: 107.9 }
    ];
    const SECTIONS = [
        { name: 'دمشق والياسمين', icon: '🌼' },
        { name: 'القمر والنافورة', icon: '🌙' },
        { name: 'مدينة كحضن أم', icon: '💗' }
    ];
    const CUES = [
        ...PHRASES.slice(0, 2).map((phrase, index) => ({ index, start: phrase.start, end: phrase.end })),
        { index: 0, start: 11.9, end: 17.6 }, { index: 1, start: 17.6, end: 23.5 },
        { index: 0, start: 23.5, end: 29.4 }, { index: 1, start: 29.4, end: 35.2 },
        ...PHRASES.slice(2).map((phrase, index) => ({ index: index + 2, start: phrase.start, end: phrase.end }))
    ];
    const blankProgress = () => ({ version: 1, cursor: 0, round: 0, phase: 'listen', assisted: false, completed: [], records: [] });
    const validIndex = index => Number.isInteger(index) && index >= 0 && index < PHRASES.length;
    function cleanProgress(raw) {
        if (!raw || raw.version !== 1) throw new Error('Unsupported song progress');
        const round = [0, 1, 2].includes(raw.round) ? raw.round : 0;
        const phase = ['listen', 'recall', 'chain', 'done'].includes(raw.phase) ? raw.phase : 'listen';
        return {
            version: 1,
            cursor: validIndex(raw.cursor) ? raw.cursor : 0,
            round: phase === 'listen' ? Math.min(round, 1) : 2,
            phase,
            assisted: raw.assisted === true,
            completed: [...new Set((Array.isArray(raw.completed) ? raw.completed : []).filter(validIndex))],
            records: (Array.isArray(raw.records) ? raw.records : []).filter(record =>
                record && validIndex(record.index) && typeof record.recalled === 'boolean' &&
                typeof record.assisted === 'boolean' && Number.isFinite(record.at) && record.at > 0
            ).slice(-400)
        };
    }
    function sectionIndexes(index) {
        if (!validIndex(index)) throw new Error('Unknown song phrase');
        return PHRASES.map((phrase, i) => i <= index && phrase.section === PHRASES[index].section ? i : -1).filter(i => i >= 0);
    }
    function reviewStatus(progress, index, now = Date.now()) {
        const records = progress.records.filter(record => record.index === index && record.at <= now);
        const latest = records.at(-1);
        const first = records.find(record => record.recalled && !record.assisted);
        const delayed = !!first && records.some(record => record.recalled && !record.assisted && record.at >= first.at + DAY);
        return {
            due: !!first && !delayed && now >= first.at + DAY,
            needsHelp: !!latest && (!latest.recalled || latest.assisted),
            label: !latest ? (progress.completed.includes(index) ? 'تدرّبتِ عليها' : 'نبدأ معاً') :
                !latest.recalled || latest.assisted ? 'نراجع مع مساعدة' : delayed ? 'قلتِ: تذكّرتها في يوم آخر' : 'قلتِ: رددتها وحدي'
        };
    }
    function recommendation(progress, now = Date.now()) {
        if (progress.phase !== 'done') return { index: progress.cursor, resume: true };
        const due = PHRASES.findIndex((phrase, index) => reviewStatus(progress, index, now).due);
        if (due >= 0) return { index: due, review: true };
        const next = PHRASES.findIndex((phrase, index) => !progress.completed.includes(index));
        if (next >= 0) return { index: next, review: false };
        const help = PHRASES.findIndex((phrase, index) => reviewStatus(progress, index, now).needsHelp);
        return { index: help >= 0 ? help : 0, review: true };
    }
    return { KEY, DAY, PHRASES, SECTIONS, CUES, blankProgress, cleanProgress, validIndex, sectionIndexes, reviewStatus, recommendation };
})();
if (typeof window !== 'undefined') window.SongGardenData = SongGardenData;
if (typeof module !== 'undefined' && module.exports) module.exports = SongGardenData;
