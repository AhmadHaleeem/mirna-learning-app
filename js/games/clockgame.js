/* ==========================================================================
   Mirna's Dutch Clock & Time Studio (أَكادِيمِيَّةُ السّاعَةِ الهُولَنْدِيَّةِ — مَصْنَعُ الوَقْتِ)
   Inspired by Dutch Basisschool Klokkijken pedagogy:
     - Color-coded "و" (over) & "إلّا" (voor) clock sectors + 5-min jump ring
     - Mechanically geared continuous hour hand (de kleine wijzer wandelt mee!)
     - 6 Structured Klokdiploma Mastery Levels (Hele → Halve → Kwartieren →
       Sprongen van 5 → Analoog↔Digitaal 24h → Tijdsduur Elapsed Time)
     - Beat-the-Clock Arcade Blitz with live circular ring timer & streak bonus
     - Dutch NS Railway Station Clock (NS Stationsklok) elapsed-time game
     - Real working Dutch Classroom Visual Time Timer (shrinking wedge)
   ========================================================================== */

(function (globalScope) {
    'use strict';

    const STORAGE_KEY = 'mirna_dutch_clock_v1';

    // ── 1. ARABIC & DUTCH PEDAGOGY DATA ─────────────────────────────────────

    const HOUR_NAMES = {
        1: 'الواحِدَةُ',
        2: 'الثّانِيَةُ',
        3: 'الثّالِثَةُ',
        4: 'الرّابِعَةُ',
        5: 'الخامِسَةُ',
        6: 'السّادِسَةُ',
        7: 'السّابِعَةُ',
        8: 'الثّامِنَةُ',
        9: 'التّاسِعَةُ',
        10: 'العاشِرَةُ',
        11: 'الحادِيَةَ عَشْرَةَ',
        12: 'الثّانِيَةَ عَشْرَةَ'
    };

    const LEVELS = [
        {
            id: 1, icon: '🕐', title: 'السّاعاتُ الكامِلَةُ', dutch: 'Hele uren',
            desc: 'العَقْرَبُ الطَّويلُ عَلى ١٢، وَالقَصيرُ يَدُلُّ عَلى السّاعَةِ تَماماً!',
            showZones: true, showFives: true, require24h: false
        },
        {
            id: 2, icon: '🕧', title: 'السّاعاتُ وَالنِّصْفُ', dutch: 'Halve uren',
            desc: 'عِنْدَ «وَالنِّصْفِ» يَقِفُ الطَّويلُ عَلى ٦ وَيَمْشي القَصيرُ في مُنْتَصَفِ الطَّريق!',
            showZones: true, showFives: true, require24h: false
        },
        {
            id: 3, icon: '🕒', title: 'وَرُبْعٌ وَإِلّا رُبْعاً', dutch: 'Kwartieren',
            desc: 'الأَخْضَرُ «وَرُبْع» (١٥) — وَالبُرْتُقالِيُّ «إِلّا رُبْعاً» قَبْلَ السّاعَةِ التّالِيَةِ (٤٥)!',
            showZones: true, showFives: true, require24h: false
        },
        {
            id: 4, icon: '🐾', title: 'قَفَزاتُ الـ ٥ دَقائِق', dutch: 'Sprongen van 5',
            desc: 'اِقْفِزي خَمْساً خَمْساً (٥، ١٠، ١٥، ٢٠...) وَأَتْقِني وَثُلْثاً وَإِلّا عَشْراً!',
            showZones: true, showFives: true, require24h: false
        },
        {
            id: 5, icon: '📟', title: 'الرَّقْمِيَّةُ وَ ٢٤ ساعَة', dutch: 'Analoog ⇄ Digitaal',
            desc: 'اِرْبِطي ساعَةَ العَقارِبِ بِالسّاعَةِ الرَّقْمِيَّةِ (مِثْلَ ١٦:٤٥ = ٤:٤٥ مَساءً)!',
            showZones: false, showFives: false, require24h: true
        },
        {
            id: 6, icon: '⏳', title: 'حِسابُ الفَرْقِ الزَّمَنِيّ', dutch: 'Tijdsduur',
            desc: 'كَمْ تَكونُ السّاعَةُ بَعْدَ ٢٠ أَو ٣٠ أَو ٤٥ دَقيقَة؟ شاهِدي قَوْسَ الوَقْتِ المُلَوَّن!',
            showZones: false, showFives: true, require24h: false
        }
    ];

    // 8 Dutch NS Railway Station Clock Stories (NS Stationsklok)
    const TRAIN_MISSIONS = [
        {
            id: 'tr1', kind: 'countdown', train: 'قِطارُ حَديقَةِ التّوليب 🌷', platform: 'رَصيف ٢',
            nowH: 9, nowM: 15, depH: 9, depM: 30,
            prompt: 'السّاعَةُ الآنَ ٩:١٥، وَيُغادِرُ القِطارُ السّاعَةَ ٩:٣٠. كَمْ دَقيقَةً بَقِيَتْ؟',
            options: ['١٥ دَقيقَة', '٣٠ دَقيقَة', '٤٥ دَقيقَة', '١٠ دَقائِق'], answer: '١٥ دَقيقَة',
            explain: 'مِنْ ٩:١٥ إِلى ٩:٣٠ نَقْفِزُ ٣ قَفَزاتٍ مِن ٥ دَقائِق = ١٥ دَقيقَة!'
        },
        {
            id: 'tr2', kind: 'set', train: 'قِطارُ دِمَشْقَ وَالياسَمين 🌸', platform: 'رَصيف ٤',
            nowH: 10, nowM: 0, addMins: 25, targetH: 10, targetM: 25,
            prompt: 'يَنْطَلِقُ القِطارُ السّاعَةَ ١٠:٠٠ وَتَسْتَغْرِقُ الرِّحْلَةُ ٢٥ دَقيقَة. اِضْبِطي ساعَةَ الوُصول!',
            explain: '١٠:٠٠ + ٢٥ دَقيقَة = ١٠:٢٥!'
        },
        {
            id: 'tr3', kind: 'countdown', train: 'قِطارُ مَتْحَفِ العُلوم 🔬', platform: 'رَصيف ١',
            nowH: 11, nowM: 40, depH: 12, depM: 0,
            prompt: 'السّاعَةُ الآنَ ١١:٤٠ (الثّانِيَةَ عَشْرَةَ إِلّا ثُلْثاً)، وَيُغادِرُ القِطارُ ١٢:٠٠. كَمْ دَقيقَةً بَقِيَتْ؟',
            options: ['٢٠ دَقيقَة', '٤٠ دَقيقَة', '١٥ دَقيقَة', '٢٥ دَقيقَة'], answer: '٢٠ دَقيقَة',
            explain: 'مِنْ ٤٠ إِلى ٦٠ يُوجَدُ ٢٠ دَقيقَة فَقَط حَتّى تَمامِ الثّانِيَةَ عَشْرَةَ!'
        },
        {
            id: 'tr4', kind: 'set', train: 'قِطارُ مَصْنَعِ الشّوكولاتَة 🍫', platform: 'رَصيف ٥',
            nowH: 14, nowM: 30, addMins: 45, targetH: 15, targetM: 15,
            prompt: 'يُغادِرُ القِطارُ ٢:٣٠ بَعْدَ الظُّهْرِ وَالرِّحْلَةُ مُدَّتُها ٤٥ دَقيقَة. اِضْبِطي وَقْتَ الوُصول!',
            explain: '٢:٣٠ + ٣٠ دَقيقَة = ٣:٠٠، ثُمَّ + ١٥ دَقيقَة = ٣:١٥ (الثّالِثَة وَالرُّبْع)!'
        },
        {
            id: 'tr5', kind: 'countdown', train: 'قِطارُ المَكْتَبَةِ الكُبْرى 📚', platform: 'رَصيف ٣',
            nowH: 15, nowM: 45, depH: 16, depM: 15,
            prompt: 'السّاعَةُ الآنَ ٣:٤٥، وَيَصِلُ القِطارُ السّاعَةَ ٤:١٥. كَمْ دَقيقَةً نَنْتَظِرُ؟',
            options: ['٣٠ دَقيقَة', '١٥ دَقيقَة', '٤٥ دَقيقَة', '٢٠ دَقيقَة'], answer: '٣٠ دَقيقَة',
            explain: '١٥ دَقيقَة حَتّى ٤:٠٠ + ١٥ دَقيقَة بَعْدَها = ٣٠ دَقيقَة (نِصْفُ ساعَة)!'
        },
        {
            id: 'tr6', kind: 'set', train: 'قِطارُ الطّواحينِ الهُولَنْدِيَّة 🌬️', platform: 'رَصيف ٦',
            nowH: 16, nowM: 50, addMins: 20, targetH: 17, targetM: 10,
            prompt: 'يَنْطَلِقُ القِطارُ ٤:٥٠ وَتَسْتَغْرِقُ الرِّحْلَةُ ٢٠ دَقيقَة. اِضْبِطي ساعَةَ الوُصول!',
            explain: '٤:٥٠ + ١٠ دَقائِق = ٥:٠٠، ثُمَّ + ١٠ دَقائِق = ٥:١٠!'
        },
        {
            id: 'tr7', kind: 'countdown', train: 'قِطارُ مَرْصَدِ النُّجوم 🔭', platform: 'رَصيف ٧',
            nowH: 19, nowM: 10, depH: 19, depM: 55,
            prompt: 'السّاعَةُ الآنَ ٧:١٠ مَساءً، وَتَبْدَأُ رِحْلَةُ النُّجومِ ٧:٥٥. كَمْ دَقيقَةً بَقِيَتْ؟',
            options: ['٤٥ دَقيقَة', '٣٥ دَقيقَة', '٥٥ دَقيقَة', '٤٠ دَقيقَة'], answer: '٤٥ دَقيقَة',
            explain: '٥٥ − ١٠ = ٤٥ دَقيقَة (ثَلاثَةُ أَرْباعِ السّاعَة)!'
        },
        {
            id: 'tr8', kind: 'set', train: 'قِطارُ القَمَرِ السَّريع 🌙', platform: 'رَصيف ٨',
            nowH: 20, nowM: 20, addMins: 40, targetH: 21, targetM: 0,
            prompt: 'يُغادِرُ القِطارُ ٨:٢٠ مَساءً وَتَسْتَغْرِقُ الرِّحْلَةُ ٤٠ دَقيقَة. اِضْبِطي ساعَةَ الوُصول!',
            explain: '٢٠ + ٤٠ = ٦٠ دَقيقَة (ساعَةٌ كامِلَةٌ) ← نَصِلُ التّاسِعَةَ تَماماً (٩:٠٠)!'
        }
    ];

    const MAGIC_DAY_TIMES = [
        { label: '🌅 الاِسْتِيقاظ', h: 7, m: 0 },
        { label: '🎒 المَدْرَسَة', h: 8, m: 0 },
        { label: '🍎 الاِسْتِراحَة', h: 10, m: 15 },
        { label: '🍽️ الغَداء', h: 14, m: 30 },
        { label: '🎨 اللَّعِب', h: 16, m: 45 },
        { label: '🌙 النَّوْم', h: 20, m: 30 }
    ];

    // ── 2. PURE TIME MATH & DIAGNOSTIC ENGINE (EXPORTED FOR TESTS) ──────────

    function toAr(n) {
        return String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
    }

    function pad2(n) {
        return String(n).padStart(2, '0');
    }

    function normalizeTime(hour24, minute) {
        const total = (((Math.round(Number(hour24) || 0) * 60) + Math.round(Number(minute) || 0)) % 1440 + 1440) % 1440;
        return { hour24: Math.floor(total / 60), minute: total % 60 };
    }

    function addMinutes(hour24, minute, delta) {
        return normalizeTime(hour24, (Number(minute) || 0) + (Number(delta) || 0));
    }

    function to12Hour(hour24) {
        const h = ((Number(hour24) || 0) % 12 + 12) % 12;
        return h === 0 ? 12 : h;
    }

    function computeHandAngles(hour24, minute) {
        const t = normalizeTime(hour24, minute);
        const h12 = t.hour24 % 12;
        return {
            hourDeg: h12 * 30 + t.minute * 0.5,
            minuteDeg: t.minute * 6
        };
    }

    function getSkyPeriod(hour24) {
        const h = normalizeTime(hour24, 0).hour24;
        if (h >= 5 && h < 8)  return { id: 'dawn',  cls: 'ck-sky-dawn',  icon: '🌅', label: 'فَجْراً / صَباحاً باكِراً', ampm: 'صَباحاً' };
        if (h >= 8 && h < 12) return { id: 'day',   cls: 'ck-sky-day',   icon: '☀️', label: 'صَباحاً',                 ampm: 'صَباحاً' };
        if (h >= 12 && h < 16) return { id: 'day',  cls: 'ck-sky-day',   icon: '🌤️', label: 'ظُهْراً / بَعْدَ الظُّهْر', ampm: 'مَساءً' };
        if (h >= 16 && h < 19) return { id: 'eve',  cls: 'ck-sky-eve',   icon: '🌇', label: 'عَصْراً / قَبْلَ المَغْرِب', ampm: 'مَساءً' };
        return { id: 'night', cls: 'ck-sky-night', icon: '🌙', label: 'مَساءً / لَيْلاً', ampm: h < 5 ? 'فَجْراً' : 'مَساءً' };
    }

    function formatDigitalTime(hour24, minute, use24h) {
        const t = normalizeTime(hour24, minute);
        if (use24h) return `${pad2(t.hour24)}:${pad2(t.minute)}`;
        const h12 = to12Hour(t.hour24);
        return `${pad2(h12)}:${pad2(t.minute)}`;
    }

    function formatArabicTime(hour24, minute) {
        const t = normalizeTime(hour24, minute);
        const h12 = to12Hour(t.hour24);
        const nextH12 = (h12 % 12) + 1;
        const curName = HOUR_NAMES[h12];
        const nextName = HOUR_NAMES[nextH12];
        const m = t.minute;

        if (m === 0)  return `${curName} تَماماً`;
        if (m === 5)  return `${curName} وَخَمْسُ دَقائِق`;
        if (m === 10) return `${curName} وَعَشْرُ دَقائِق`;
        if (m === 15) return `${curName} وَالرُّبْع`;
        if (m === 20) return `${curName} وَالثُّلْث`;
        if (m === 25) return `${curName} وَالنِّصْفُ إِلّا خَمْساً`;
        if (m === 30) return `${curName} وَالنِّصْف`;
        if (m === 35) return `${curName} وَالنِّصْفُ وَخَمْسٌ`;
        if (m === 40) return `${nextName} إِلّا ثُلْثاً`;
        if (m === 45) return `${nextName} إِلّا رُبْعاً`;
        if (m === 50) return `${nextName} إِلّا عَشْرَ دَقائِق`;
        if (m === 55) return `${nextName} إِلّا خَمْسَ دَقائِق`;
        return `${curName} وَ ${toAr(m)} دَقيقَة`;
    }

    // Intelligent Dutch-pedagogy diagnostic feedback for Set-the-Hands tasks
    function diagnoseClockAttempt(targetH24, targetM, actualH24, actualM, require24h) {
        const tgt = normalizeTime(targetH24, targetM);
        const act = normalizeTime(actualH24, actualM);
        const sameFace = (tgt.hour24 % 12 === act.hour24 % 12) && (tgt.minute === act.minute);

        if (require24h) {
            if (tgt.hour24 === act.hour24 && tgt.minute === act.minute) {
                return { ok: true, code: 'exact', msg: `بَطَلَة! السّاعَةُ ${formatDigitalTime(tgt.hour24, tgt.minute, true)} (${formatArabicTime(tgt.hour24, tgt.minute)}) تَماماً! ✨` };
            }
            if (sameFace) {
                const wantPm = tgt.hour24 >= 12;
                return {
                    ok: false, code: 'ampm',
                    msg: wantPm
                        ? `العَقارِبُ صَحيحَةٌ! بَقيَ تَحْويلُ السَّماءِ إِلى «مَساءً» (١٢ + ${toAr(to12Hour(tgt.hour24))} = ${toAr(tgt.hour24)})!`
                        : `العَقارِبُ صَحيحَةٌ! اِضْغَطي عَلى زِرِّ السَّماءِ لِتُصْبِحَ «صَباحاً»!`
                };
            }
        } else if (sameFace) {
            return { ok: true, code: 'exact', msg: `رائِعَة يا ميرنا! ${formatArabicTime(tgt.hour24, tgt.minute)} (${formatDigitalTime(tgt.hour24, tgt.minute, false)}) ✨` };
        }

        // Classic "إلّا ربع / إلّا عشر / إلّا ثلث" next-hour trap!
        if (tgt.minute >= 40 && act.minute === tgt.minute && ((tgt.hour24 + 1) % 12 === act.hour24 % 12)) {
            return {
                ok: false, code: 'voor_trap',
                msg: `اِنْتَبِهي لِفَخِّ «إِلّا»! عِنْدَ ${formatArabicTime(tgt.hour24, tgt.minute)} نَكونُ قَبْلَ ${HOUR_NAMES[to12Hour(tgt.hour24 + 1)]} وَلَيْسَ بَعْدَها — أَرْجِعي السّاعَةَ خُطْوَةً لِلْخَلْف!`
            };
        }

        // Swapped Hour & Minute hands detection
        const actH12 = to12Hour(act.hour24);
        const tgtH12 = to12Hour(tgt.hour24);
        if (act.minute === (tgtH12 % 12) * 5 && (actH12 % 12) === Math.round(tgt.minute / 5) % 12) {
            return {
                ok: false, code: 'swapped_hands',
                msg: 'اِنْتَبِهي! تَبادَلَ العَقْرَبانِ: الأَزْرَقُ القَصيرُ لِلسّاعاتِ، وَالبُرْتُقالِيُّ الطَّويلُ لِلدَّقائِق!'
            };
        }

        // Right hour, wrong minute
        if (tgt.hour24 % 12 === act.hour24 % 12 && tgt.minute !== act.minute) {
            return {
                ok: false, code: 'wrong_minute',
                msg: `عَقْرَبُ السّاعاتِ الأَزْرَقُ مُمْتازٌ! حَرِّكي عَقْرَبَ الدَّقائِقِ البُرْتُقالِيَّ إِلى الدَّقيقَةِ ${toAr(tgt.minute)} (بِقَفَزاتِ ٥).`
            };
        }

        // Right minute, wrong hour
        if (tgt.minute === act.minute && tgt.hour24 % 12 !== act.hour24 % 12) {
            return {
                ok: false, code: 'wrong_hour',
                msg: `عَقْرَبُ الدَّقائِقِ صَحيحٌ! لٰكِنْ عَقْرَبُ السّاعاتِ يَجِبُ أَنْ يَكونَ عِنْدَ ${HOUR_NAMES[tgtH12]}.`
            };
        }

        return {
            ok: false, code: 'retry',
            msg: `قَريبَةٌ! جَرِّبي ضَبْطَ السّاعَةِ عَلى ${formatArabicTime(tgt.hour24, tgt.minute)} (${formatDigitalTime(tgt.hour24, tgt.minute, !!require24h)}).`
        };
    }

    function buildLevelTasks(levelId) {
        if (levelId === 1) {
            return [
                { kind: 'set',  h: 3,  m: 0,  prompt: 'اِضْبِطي السّاعَةَ عَلى: الثّالِثَةُ تَماماً' },
                { kind: 'read', h: 7,  m: 0,  prompt: 'كَمِ السّاعَةُ الآنَ؟' },
                { kind: 'set',  h: 10, m: 0,  prompt: 'اِضْبِطي السّاعَةَ عَلى: العاشِرَةُ تَماماً' },
                { kind: 'read', h: 5,  m: 0,  prompt: 'كَمِ السّاعَةُ الآنَ؟' },
                { kind: 'set',  h: 12, m: 0,  prompt: 'اِضْبِطي السّاعَةَ عَلى: الثّانِيَةَ عَشْرَةَ تَماماً' },
                { kind: 'read', h: 8,  m: 0,  prompt: 'كَمِ السّاعَةُ الآنَ؟' }
            ];
        }
        if (levelId === 2) {
            return [
                { kind: 'set',  h: 4,  m: 30, prompt: 'اِضْبِطي السّاعَةَ عَلى: الرّابِعَةُ وَالنِّصْف' },
                { kind: 'read', h: 9,  m: 30, prompt: 'كَمِ السّاعَةُ الآنَ؟' },
                { kind: 'set',  h: 1,  m: 30, prompt: 'اِضْبِطي السّاعَةَ عَلى: الواحِدَةُ وَالنِّصْف' },
                { kind: 'read', h: 6,  m: 30, prompt: 'كَمِ السّاعَةُ الآنَ؟' },
                { kind: 'set',  h: 11, m: 30, prompt: 'اِضْبِطي السّاعَةَ عَلى: الحادِيَةَ عَشْرَةَ وَالنِّصْف' },
                { kind: 'read', h: 2,  m: 30, prompt: 'كَمِ السّاعَةُ الآنَ؟' }
            ];
        }
        if (levelId === 3) {
            return [
                { kind: 'set',  h: 3,  m: 15, prompt: 'اِضْبِطي السّاعَةَ عَلى: الثّالِثَةُ وَالرُّبْع' },
                { kind: 'read', h: 7,  m: 15, prompt: 'كَمِ السّاعَةُ الآنَ؟' },
                { kind: 'set',  h: 3,  m: 45, prompt: 'اِضْبِطي السّاعَةَ عَلى: الرّابِعَةُ إِلّا رُبْعاً (اِنْتَبِهي لِفَخِّ إِلّا!)' },
                { kind: 'read', h: 8,  m: 45, prompt: 'كَمِ السّاعَةُ الآنَ؟ (اُنْظُري لِلْقِسْمِ البُرْتُقالِيّ «إِلّا»!)' },
                { kind: 'set',  h: 10, m: 45, prompt: 'اِضْبِطي السّاعَةَ عَلى: الحادِيَةَ عَشْرَةَ إِلّا رُبْعاً' },
                { kind: 'read', h: 5,  m: 15, prompt: 'كَمِ السّاعَةُ الآنَ؟' }
            ];
        }
        if (levelId === 4) {
            return [
                { kind: 'set',  h: 2,  m: 10, prompt: 'اِضْبِطي السّاعَةَ عَلى: الثّانِيَةُ وَعَشْرُ دَقائِق' },
                { kind: 'read', h: 6,  m: 20, prompt: 'كَمِ السّاعَةُ الآنَ؟ (اِقْفِزي ٥، ١٠، ١٥، ٢٠!)' },
                { kind: 'set',  h: 4,  m: 40, prompt: 'اِضْبِطي السّاعَةَ عَلى: الخامِسَةُ إِلّا ثُلْثاً (٤:٤٠)' },
                { kind: 'read', h: 9,  m: 50, prompt: 'كَمِ السّاعَةُ الآنَ؟' },
                { kind: 'set',  h: 7,  m: 25, prompt: 'اِضْبِطي السّاعَةَ عَلى: السّابِعَةُ وَالنِّصْفُ إِلّا خَمْساً (٧:٢٥)' },
                { kind: 'read', h: 11, m: 55, prompt: 'كَمِ السّاعَةُ الآنَ؟' }
            ];
        }
        if (levelId === 5) {
            return [
                { kind: 'set',  h: 14, m: 0,  prompt: 'اِضْبِطي السّاعَةَ الرَّقْمِيَّةَ: 14:00 (الثّانِيَةُ ظُهْراً)', require24h: true },
                { kind: 'read', h: 15, m: 30, prompt: 'السّاعَةُ مَساءً 🌇 — أَيُّ وَقْتٍ رَقْمِيٍّ (٢٤ ساعَة) يُطابِقُها؟', require24h: true },
                { kind: 'set',  h: 16, m: 45, prompt: 'اِضْبِطي السّاعَةَ عَلى: 16:45 (الخامِسَةُ إِلّا رُبْعاً مَساءً)', require24h: true },
                { kind: 'read', h: 20, m: 15, prompt: 'السّاعَةُ لَيْلاً 🌙 — أَيُّ وَقْتٍ رَقْمِيٍّ (٢٤ ساعَة) يُطابِقُها؟', require24h: true },
                { kind: 'set',  h: 9,  m: 20, prompt: 'اِضْبِطي السّاعَةَ عَلى: 09:20 (التّاسِعَةُ وَالثُّلْثُ صَباحاً)', require24h: true },
                { kind: 'read', h: 18, m: 0,  prompt: 'السّاعَةُ مَساءً 🌇 — أَيُّ وَقْتٍ رَقْمِيٍّ (٢٤ ساعَة) يُطابِقُها؟', require24h: true }
            ];
        }
        // Level 6: Elapsed Time (Tijdsduur)
        return [
            { kind: 'set', h: 2,  m: 45, baseH: 2,  baseM: 15, addMins: 30, prompt: 'الآنَ السّاعَةُ ٢:١٥ — كَمْ تَكونُ بَعْدَ ٣٠ دَقيقَة؟' },
            { kind: 'set', h: 5,  m: 0,  baseH: 4,  baseM: 45, addMins: 15, prompt: 'الآنَ السّاعَةُ ٤:٤٥ — كَمْ تَكونُ بَعْدَ ١٥ دَقيقَة؟' },
            { kind: 'set', h: 7,  m: 15, baseH: 6,  baseM: 30, addMins: 45, prompt: 'الآنَ السّاعَةُ ٦:٣٠ — كَمْ تَكونُ بَعْدَ ٤٥ دَقيقَة؟' },
            { kind: 'set', h: 10, m: 10, baseH: 9,  baseM: 50, addMins: 20, prompt: 'الآنَ السّاعَةُ ٩:٥٠ — كَمْ تَكونُ بَعْدَ ٢٠ دَقيقَة؟' },
            { kind: 'set', h: 3,  m: 35, baseH: 3,  baseM: 10, addMins: 25, prompt: 'الآنَ السّاعَةُ ٣:١٠ — كَمْ تَكونُ بَعْدَ ٢٥ دَقيقَة؟' },
            { kind: 'set', h: 12, m: 0,  baseH: 11, baseM: 20, addMins: 40, prompt: 'الآنَ السّاعَةُ ١١:٢٠ — كَمْ تَكونُ بَعْدَ ٤٠ دَقيقَة؟' }
        ];
    }

    function createEmptyProgress() {
        return {
            levelsDone: {},
            trainsDone: {},
            bestBlitz: 0,
            starsAwarded: {}
        };
    }

    function cleanProgress(raw) {
        const base = createEmptyProgress();
        if (!raw || typeof raw !== 'object') return base;
        if (raw.levelsDone && typeof raw.levelsDone === 'object') {
            LEVELS.forEach(l => { if (raw.levelsDone[l.id] === true) base.levelsDone[l.id] = true; });
        }
        if (raw.trainsDone && typeof raw.trainsDone === 'object') {
            TRAIN_MISSIONS.forEach(t => { if (raw.trainsDone[t.id] === true) base.trainsDone[t.id] = true; });
        }
        const best = Number(raw.bestBlitz);
        base.bestBlitz = Number.isFinite(best) && best >= 0 && best < 10000 ? Math.round(best) : 0;
        if (raw.starsAwarded && typeof raw.starsAwarded === 'object') {
            Object.keys(raw.starsAwarded).forEach(k => { if (raw.starsAwarded[k] === true) base.starsAwarded[k] = true; });
        }
        return base;
    }

    // ── 3. STATE, AUDIO & SVG CLOCK ARTISTS ─────────────────────────────────

    let containerEl = null;
    let audioCtx = null;
    let progress = createEmptyProgress();
    let dragState = null;
    let blitzInterval = null;
    let classroomTimerInterval = null;

    let ui = {
        mode: 'hub',        // hub | lab | levels | play-level | blitz | train | timer | diploma
        autoVoice: true,

        // Interactive Clock State (used in lab, play-level set, train set)
        hour24: 10,
        minute: 15,
        use24h: false,
        showZones: true,
        showFives: true,

        // Level Play State
        levelId: 1,
        levelTasks: [],
        taskIdx: 0,
        taskSolved: false,
        taskFeedback: null,

        // Blitz Arcade State
        blitzDuration: 60,
        blitzDifficulty: 'easy', // easy | pro
        blitzRunning: false,
        blitzEnded: false,
        blitzLeft: 60,
        blitzScore: 0,
        blitzStreak: 0,
        blitzQ: null,
        blitzFlash: null,

        // Dutch NS Train Station State
        trainIdx: 0,
        trainSolvedNow: false,
        trainFeedback: null,

        // Real Visual Dutch Classroom Time Timer
        timerTotalSec: 300,   // default 5 minutes
        timerLeftSec: 300,
        timerRunning: false,
        timerFinished: false
    };

    function esc(v) {
        return String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    }

    function loadProgress() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            progress = raw ? cleanProgress(JSON.parse(raw)) : createEmptyProgress();
        } catch (e) {
            progress = createEmptyProgress();
        }
    }

    function saveProgress() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch (e) {}
    }

    function awardOnce(key, stars) {
        if (progress.starsAwarded[key]) return;
        progress.starsAwarded[key] = true;
        saveProgress();
        if (typeof app !== 'undefined' && typeof app.addReward === 'function') {
            try { app.addReward(stars); } catch (e) {}
        }
    }

    function playTone(kind) {
        if (typeof Utils !== 'undefined' && typeof Utils.isMuted === 'function' && Utils.isMuted()) return;
        if (typeof window === 'undefined') return;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        try {
            if (!audioCtx || audioCtx.state === 'closed') audioCtx = new AudioCtx();
            if (audioCtx.state === 'suspended') {
                const p = audioCtx.resume();
                if (p && typeof p.catch === 'function') p.catch(() => {});
            }
            const now = audioCtx.currentTime;
            if (kind === 'success' || kind === 'celebrate' || kind === 'bell') {
                const notes = kind === 'bell' ? [659.25, 880, 1046.5, 1318.5] : kind === 'celebrate' ? [523.25, 659.25, 783.99, 1046.5] : [523.25, 659.25, 783.99];
                notes.forEach((f, i) => {
                    const o = audioCtx.createOscillator();
                    const g = audioCtx.createGain();
                    o.type = kind === 'bell' ? 'sine' : 'triangle';
                    o.frequency.setValueAtTime(f, now + i * 0.09);
                    g.gain.setValueAtTime(0.15, now + i * 0.09);
                    g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.35);
                    o.connect(g); g.connect(audioCtx.destination);
                    o.start(now + i * 0.09); o.stop(now + i * 0.09 + 0.35);
                });
                return;
            }
            const o = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            o.connect(g); g.connect(audioCtx.destination);
            if (kind === 'tick') {
                o.type = 'triangle';
                o.frequency.setValueAtTime(640, now);
                o.frequency.exponentialRampToValueAtTime(340, now + 0.045);
                g.gain.setValueAtTime(0.09, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
                o.start(now); o.stop(now + 0.05);
            } else {
                o.type = 'sine';
                o.frequency.setValueAtTime(280, now);
                o.frequency.exponentialRampToValueAtTime(200, now + 0.2);
                g.gain.setValueAtTime(0.13, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
                o.start(now); o.stop(now + 0.22);
            }
        } catch (e) {}
    }

    function speakArabic(text, force) {
        if (!text) return;
        if (!force && !ui.autoVoice) return;
        if (typeof Utils !== 'undefined' && typeof Utils.isMuted === 'function' && Utils.isMuted()) return;
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
        try {
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(String(text));
            u.lang = 'ar-SA';
            u.rate = 0.85;
            u.pitch = 1.05;
            const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
            const ar = voices.find(v => /^ar/i.test(v.lang));
            if (ar) u.voice = ar;
            window.speechSynthesis.speak(u);
        } catch (e) {}
    }

    function polarToXY(cx, cy, r, degFrom12) {
        const rad = (degFrom12 - 90) * Math.PI / 180;
        return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
    }

    function pieWedgePath(cx, cy, r, startDeg, sweepDeg) {
        const s = Math.max(0, Math.min(359.9, sweepDeg));
        if (s <= 0.1) return '';
        const p1 = polarToXY(cx, cy, r, startDeg);
        const p2 = polarToXY(cx, cy, r, startDeg + s);
        const large = s > 180 ? 1 : 0;
        return `M ${cx} ${cy} L ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} Z`;
    }

    // Master Dutch Teaching Clock SVG (used in Lab, Levels, Blitz, Train!)
    function renderClockSVG(opts) {
        const h24 = opts.hour24 ?? ui.hour24;
        const min = opts.minute ?? ui.minute;
        const showZones = opts.showZones ?? true;
        const showFives = opts.showFives ?? true;
        const draggable = !!opts.draggable;
        const mini = !!opts.mini;
        const elapsedStartM = opts.elapsedStartM;
        const elapsedSweepM = opts.elapsedSweepM;

        const cx = 160, cy = 160, faceR = 122;
        const { hourDeg, minuteDeg } = computeHandAngles(h24, min);

        // Dutch color-coded zones: Right = "و" (over, emerald), Left = "إلّا" (voor, coral)
        const zonesSvg = showZones ? `
            <path d="${pieWedgePath(cx, cy, faceR - 4, 0, 180)}" fill="#0f766e" fill-opacity="0.10" />
            <path d="${pieWedgePath(cx, cy, faceR - 4, 180, 180)}" fill="#d95d39" fill-opacity="0.11" />
            ${!mini ? `
                <text x="195" y="122" text-anchor="middle" font-size="14" font-weight="900" fill="#0f766e" opacity="0.72">وَ ↻</text>
                <text x="125" y="122" text-anchor="middle" font-size="14" font-weight="900" fill="#b8432e" opacity="0.75">إِلّا ↺</text>
            ` : ''}
        ` : '';

        // Shaded Elapsed-Time Arc for Level 6 & Dutch NS Train Station!
        const elapsedSvg = (typeof elapsedStartM === 'number' && typeof elapsedSweepM === 'number' && elapsedSweepM > 0)
            ? `<path d="${pieWedgePath(cx, cy, faceR - 8, elapsedStartM * 6, Math.min(359, elapsedSweepM * 6))}" fill="#f59e0b" fill-opacity="0.30" stroke="#d97706" stroke-width="2" />`
            : '';

        // 60 Crisp Tick Marks
        let ticks = '';
        for (let i = 0; i < 60; i++) {
            const major = i % 5 === 0;
            const pOut = polarToXY(cx, cy, faceR - 3, i * 6);
            const pIn = polarToXY(cx, cy, major ? faceR - 14 : faceR - 9, i * 6);
            ticks += `<line x1="${pIn.x.toFixed(1)}" y1="${pIn.y.toFixed(1)}" x2="${pOut.x.toFixed(1)}" y2="${pOut.y.toFixed(1)}" stroke="${major ? '#334155' : '#94a3b8'}" stroke-width="${major ? 3 : 1.4}" stroke-linecap="round" />`;
        }

        // Hour numbers 1..12 + optional Outer 5-minute beads
        let nums = '';
        let fives = '';
        for (let h = 1; h <= 12; h++) {
            const deg = h * 30;
            const p = polarToXY(cx, cy, faceR - 30, deg);
            const activeH = to12Hour(h24) === h;
            nums += `<text x="${p.x.toFixed(1)}" y="${(p.y + 7).toFixed(1)}" text-anchor="middle" font-size="${mini ? 20 : 21}" font-weight="900" fill="${activeH && !mini ? '#1d4e89' : '#1e293b'}">${h}</text>`;
            if (showFives && !mini) {
                const mVal = (h * 5) % 60;
                const pf = polarToXY(cx, cy, faceR + 17, deg);
                const activeM = min === mVal;
                fives += `
                    <circle cx="${pf.x.toFixed(1)}" cy="${pf.y.toFixed(1)}" r="12" fill="${activeM ? '#d95d39' : '#fffdf8'}" stroke="${activeM ? '#d95d39' : '#d6c6a5'}" stroke-width="1.6" />
                    <text x="${pf.x.toFixed(1)}" y="${(pf.y + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="900" fill="${activeM ? '#fff' : '#4b5563'}">${pad2(mVal)}</text>`;
            }
        }

        const hrTip = polarToXY(cx, cy, 66, hourDeg);
        const mnTip = polarToXY(cx, cy, 102, minuteDeg);
        const mnKnob = polarToXY(cx, cy, 108, minuteDeg);

        return `
        <svg class="ck-svg-clock ${draggable ? 'draggable' : ''}" ${draggable ? 'data-ck-dial="1"' : ''} viewBox="0 0 320 320" role="img" aria-label="ساعة تعليمية ${formatArabicTime(h24, min)}">
            <!-- Outer Wooden Bezel -->
            <circle cx="${cx}" cy="${cy}" r="${faceR + 6}" fill="#fffdf8" stroke="#6b4c2e" stroke-width="10" />
            <circle cx="${cx}" cy="${cy}" r="${faceR + 1}" fill="#fffdf8" stroke="#d4a24c" stroke-width="2" />
            ${zonesSvg}
            ${elapsedSvg}
            ${ticks}
            ${nums}
            ${fives}

            <!-- Short Hour Hand (Oxford Blue — Geared Continuous Motion) -->
            <line x1="${cx}" y1="${cy}" x2="${hrTip.x.toFixed(1)}" y2="${hrTip.y.toFixed(1)}" stroke="#1d4e89" stroke-width="10" stroke-linecap="round" />

            <!-- Long Minute Hand (Dutch Signal Coral + Tactile Grab Handle) -->
            <line x1="${cx}" y1="${cy}" x2="${mnTip.x.toFixed(1)}" y2="${mnTip.y.toFixed(1)}" stroke="#d95d39" stroke-width="6.5" stroke-linecap="round" />
            ${draggable ? `<circle cx="${mnKnob.x.toFixed(1)}" cy="${mnKnob.y.toFixed(1)}" r="11" fill="#d95d39" stroke="#fffdf8" stroke-width="3" />` : ''}

            <!-- Brass Center Cap -->
            <circle cx="${cx}" cy="${cy}" r="10" fill="#c98821" stroke="#fffdf8" stroke-width="3" />
        </svg>`;
    }

    // Real Dutch Classroom Visual Time Timer SVG (shrinking red/coral wedge!)
    function renderVisualTimerSVG(leftSec, totalSec) {
        const cx = 160, cy = 160, r = 122;
        const minsLeft = Math.max(0, leftSec / 60);
        const sweepDeg = Math.min(359.9, (minsLeft / 60) * 360);
        let ticks = '';
        let labels = '';
        for (let m = 0; m < 60; m += 5) {
            const deg = m * 6;
            const p1 = polarToXY(cx, cy, r - 12, deg);
            const p2 = polarToXY(cx, cy, r - 2, deg);
            ticks += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="#334155" stroke-width="3" stroke-linecap="round" />`;
            const pl = polarToXY(cx, cy, r + 18, deg);
            labels += `<text x="${pl.x.toFixed(1)}" y="${(pl.y + 5).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="900" fill="#1e293b">${m}</text>`;
        }
        return `
        <svg class="ck-svg-clock" viewBox="0 0 320 320" role="img" aria-label="مؤقت بصري">
            <circle cx="${cx}" cy="${cy}" r="${r + 6}" fill="#fffdf8" stroke="#334155" stroke-width="8" />
            <circle cx="${cx}" cy="${cy}" r="${r - 2}" fill="#f8f4ea" />
            ${sweepDeg > 0.2 ? `<path d="${pieWedgePath(cx, cy, r - 6, 0, sweepDeg)}" fill="#e05a3a" fill-opacity="0.86" />` : ''}
            ${ticks}
            ${labels}
            <circle cx="${cx}" cy="${cy}" r="14" fill="#fffdf8" stroke="#334155" stroke-width="3.5" />
        </svg>`;
    }

    // ── 4. BLITZ QUESTION GENERATOR ─────────────────────────────────────────

    function nextBlitzQuestion() {
        const easyMins = [0, 15, 30, 45];
        const proMins = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
        const pool = ui.blitzDifficulty === 'pro' ? proMins : easyMins;
        const h = ui.blitzDifficulty === 'pro' ? Math.floor(Math.random() * 24) : (Math.floor(Math.random() * 12) + 1);
        const m = pool[Math.floor(Math.random() * pool.length)];
        const type = Math.random() < 0.55 ? 'clock-to-text' : 'text-to-clock';

        const distractors = [];
        const seen = new Set([`${h % 12}:${m}`]);
        let guard = 0;
        while (distractors.length < (type === 'clock-to-text' ? 3 : 2) && guard < 40) {
            guard++;
            const dh = (h + (guard % 2 === 0 ? 1 : (Math.floor(Math.random() * 10) + 1))) % 24;
            const dm = pool[Math.floor(Math.random() * pool.length)];
            const key = `${dh % 12}:${dm}`;
            if (!seen.has(key)) {
                seen.add(key);
                distractors.push({ h: dh, m: dm });
            }
        }

        const options = [{ h, m, correct: true }, ...distractors.map(d => ({ ...d, correct: false }))]
            .sort(() => Math.random() - 0.5);

        ui.blitzQ = { type, h, m, use24h: ui.blitzDifficulty === 'pro', options };
    }

    // ── 5. RENDERING ALL STUDIO WORLDS ──────────────────────────────────────

    function renderHUD() {
        const seals = Object.keys(progress.levelsDone).length;
        return `
        <header class="ck-hud">
            <div class="ck-hud-group">
                ${ui.mode === 'hub'
                    ? `<button type="button" class="ck-hud-btn" data-ck-action="exit-app">🏛️ المكتبة</button>`
                    : `<button type="button" class="ck-hud-btn" data-ck-action="go-mode" data-ck-val="hub">🕰️ الأكاديمية</button>`}
                <button type="button" class="ck-hud-btn ${ui.autoVoice ? 'is-voice-on' : ''}" data-ck-action="toggle-voice">
                    ${ui.autoVoice ? '🔊 الصوت' : '🔇 صامت'}
                </button>
            </div>

            <div class="ck-hud-pill">⚡ أَفْضَلُ سِباق: ${toAr(progress.bestBlitz)}</div>

            <div class="ck-hud-group">
                <button type="button" class="ck-hud-btn is-diploma" data-ck-action="go-mode" data-ck-val="diploma">
                    🎓 دبلوم الساعة (${toAr(seals)}/٦)
                </button>
            </div>
        </header>`;
    }

    function renderHub() {
        const seals = Object.keys(progress.levelsDone).length;
        const trains = Object.keys(progress.trainsDone).length;
        return `
        <section class="ck-hero">
            <div class="ck-hero-top">
                <div>
                    <h1 class="ck-hero-title">🕰️ أَكادِيمِيَّةُ السّاعَةِ الهُولَنْدِيَّةِ — مَصْنَعُ الوَقْتِ</h1>
                    <p class="ck-hero-sub">حَرِّكي العَقارِبَ بِيَدِكِ، تَعَلَّمي «و» وَ«إِلّا» بِالأَلْوان، تَسَابَقي مَعَ التّايمَر، قودي قِطارَ المَواعيد، وَاحْصُلي عَلى دِبْلومِ السّاعَة!</p>
                </div>
                <button type="button" class="ck-ear-btn" data-ck-action="speak" data-ck-val="أَهْلاً بِكِ يا ميرنا في أَكادِيمِيَّةِ السّاعَةِ الهُولَنْدِيَّة! اِخْتاري اللُّعْبَةَ الَّتي تُحِبِّينَها وَلْنَبْدَأ!">🔊</button>
            </div>

            <div class="ck-diploma-ribbon">
                <div>
                    <strong style="color:#78350f;font-size:0.98rem;">🎓 خَتْمُ دِبْلومِ السّاعَة (Klokdiploma — ٦ مُسْتَوَيات):</strong>
                    <div class="ck-seals-row" style="margin-top:6px;">
                        ${LEVELS.map(lv => `
                            <button type="button" class="ck-seal ${progress.levelsDone[lv.id] ? 'done' : ''}" data-ck-action="start-level" data-ck-val="${lv.id}">
                                <span>${progress.levelsDone[lv.id] ? '⭐' : lv.icon}</span>
                                <span>${toAr(lv.id)}. ${lv.title}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>
                <button type="button" class="ck-btn ck-btn-teal" data-ck-action="go-mode" data-ck-val="lab">🔧 اِفْتَحي المَعْمَلَ الحَيّ</button>
            </div>
        </section>

        <div class="ck-worlds-grid">
            <button type="button" class="ck-world-card" style="--wk-accent:#0f766e;--wk-soft:#e6f6f3;" data-ck-action="go-mode" data-ck-val="lab">
                <div class="ck-world-head">
                    <span class="ck-world-ico">🔧</span>
                    <span class="ck-world-badge">اِكْتِشافٌ بِاللَّمْس</span>
                </div>
                <h3>١. مَعْمَلُ التُّروسِ وَالشَّمْسِ</h3>
                <p>دَوِّري العَقارِبَ بِإِصْبَعِكِ وَشاهِدي كَيْفَ يَمْشي عَقْرَبُ السّاعاتِ وَتَتَغَيَّرُ السَّماءُ مِنْ الصَّباحِ لِلَّيْل!</p>
            </button>

            <button type="button" class="ck-world-card" style="--wk-accent:#1d4e89;--wk-soft:#eaf2fc;" data-ck-action="go-mode" data-ck-val="levels">
                <div class="ck-world-head">
                    <span class="ck-world-ico">🎯</span>
                    <span class="ck-world-badge">${toAr(seals)} / ٦ مُسْتَوَيات</span>
                </div>
                <h3>٢. مُغامَرَةُ دِبْلومِ السّاعَة (٦ مُسْتَوَيات)</h3>
                <p>مِنَ السّاعاتِ الكامِلَةِ حَتّى النِّصْفِ وَالرُّبْعِ وَقَفَزاتِ الـ ٥ وَنِظامِ ٢٤ ساعَة وَالفَرْقِ الزَّمَنِيّ!</p>
            </button>

            <button type="button" class="ck-world-card" style="--wk-accent:#d95d39;--wk-soft:#fdefea;" data-ck-action="go-mode" data-ck-val="blitz">
                <div class="ck-world-head">
                    <span class="ck-world-ico">⚡</span>
                    <span class="ck-world-badge">أَفْضَلُ رَقْم: ${toAr(progress.bestBlitz)}</span>
                </div>
                <h3>٣. سِباقُ السّاعَةِ مَعَ التّايمَر</h3>
                <p>تَحَدّي السُّرْعَةِ مَعَ مُؤَقِّتٍ دائِرِيٍّ حَيّ! كُلُّ ٣ إِجاباتٍ مُتَتالِيَةٍ تَمْنَحُكِ +٣ ثَوانٍ إِضافِيَّة!</p>
            </button>

            <button type="button" class="ck-world-card" style="--wk-accent:#003082;--wk-soft:#fef6df;" data-ck-action="go-mode" data-ck-val="train">
                <div class="ck-world-head">
                    <span class="ck-world-ico">🚂</span>
                    <span class="ck-world-badge">${toAr(trains)} / ${toAr(TRAIN_MISSIONS.length)} قِطارات</span>
                </div>
                <h3>٤. مَحَطَّةُ القِطارِ الهُولَنْدِيَّة (NS)</h3>
                <p>أَنْتِ مُديرَةُ المَحَطَّة! اِحْسِبي مَوْعِدَ مُغادَرَةِ وَوُصولِ القِطاراتِ بِقَوْسِ الوَقْتِ المُلَوَّن!</p>
            </button>

            <button type="button" class="ck-world-card" style="--wk-accent:#c97d14;--wk-soft:#fef6df;" data-ck-action="go-mode" data-ck-val="timer">
                <div class="ck-world-head">
                    <span class="ck-world-ico">⏳</span>
                    <span class="ck-world-badge">Time Timer حَقيقي</span>
                </div>
                <h3>٥. مُؤَقِّتُ ميرنا البَصَرِيّ</h3>
                <p>نَفْسُ المُؤَقِّتِ المُلَوَّنِ في مَدارِسِ هولَندا! شاهِدي الوَقْتَ يَتَناقَصُ أَمامَ عَيْنَيْكِ أَثْناءَ الدِّراسَةِ أَو القِراءَة!</p>
            </button>
        </div>`;
    }

    // World 1: Dutch Interactive Gear & Sky Sandbox Lab
    function renderLab() {
        const sky = getSkyPeriod(ui.hour24);
        const phrase = formatArabicTime(ui.hour24, ui.minute);
        const dig = formatDigitalTime(ui.hour24, ui.minute, ui.use24h);

        return `
        <section class="ck-stage">
            <div class="ck-stage-head">
                <div>
                    <h2 class="ck-stage-title">🔧 مَعْمَلُ التُّروسِ وَالشَّمْسِ الحَيّ</h2>
                    <p class="ck-stage-sub">اِسْحَبي عَقْرَبَ الدَّقائِقِ البُرْتُقالِيَّ بِإِصْبَعِكِ وَلاحِظي كَيْفَ يَتَحَرَّكُ العَقْرَبُ الأَزْرَقُ مَعَهُ!</p>
                </div>
                <button type="button" class="ck-btn ck-btn-amber" data-ck-action="go-mode" data-ck-val="levels">🎯 اِبْدَئي المُسْتَوَيات ←</button>
            </div>

            <div class="ck-split">
                <div class="ck-clock-wrap">
                    ${renderClockSVG({ hour24: ui.hour24, minute: ui.minute, showZones: ui.showZones, showFives: ui.showFives, draggable: true })}
                    <div class="ck-step-strip">
                        <button type="button" class="ck-step-btn" data-ck-action="nudge-time" data-ck-val="-15">−١٥ د</button>
                        <button type="button" class="ck-step-btn" data-ck-action="nudge-time" data-ck-val="-5">−٥ د</button>
                        <button type="button" class="ck-step-btn" data-ck-action="nudge-time" data-ck-val="5">+٥ د</button>
                        <button type="button" class="ck-step-btn" data-ck-action="nudge-time" data-ck-val="15">+١٥ د</button>
                        <button type="button" class="ck-step-btn" data-ck-action="nudge-time" data-ck-val="60">+١ س</button>
                    </div>
                </div>

                <div>
                    <div class="ck-sky-card ${sky.cls}">
                        <div>
                            <div style="font-size:0.86rem;font-weight:800;opacity:0.9;">وَقْتُ اليَوْمِ في السَّماءِ:</div>
                            <div style="font-size:1.25rem;font-weight:900;">${sky.icon} ${sky.label}</div>
                        </div>
                        <button type="button" class="ck-btn ck-btn-soft" style="min-height:40px;" data-ck-action="nudge-time" data-ck-val="720">☀️⇄🌙 تَبْديل ص/م</button>
                    </div>

                    <div class="ck-digital-box">
                        <div style="font-size:0.82rem;color:#93c5fd;font-weight:800;margin-bottom:2px;">السّاعَةُ الرَّقْمِيَّةُ (${ui.use24h ? 'نِظام ٢٤ ساعَة' : 'نِظام ١٢ ساعَة'})</div>
                        <div class="ck-digital-time">${dig} ${ui.use24h ? '' : `<span style="font-size:1.05rem;font-family:'Cairo',sans-serif;">${sky.ampm}</span>`}</div>
                    </div>

                    <div class="ck-arabic-readout">
                        <div>
                            <div style="font-size:0.82rem;color:#4b5563;font-weight:800;">نَقْرَؤُها بِالعَرَبِيَّةِ:</div>
                            <div class="ck-arabic-phrase">${phrase}</div>
                        </div>
                        <button type="button" class="ck-ear-btn" data-ck-action="speak" data-ck-val="${esc('السّاعَةُ الآنَ ' + phrase + ' ' + sky.ampm)}">🔊</button>
                    </div>

                    <div class="ck-toggles-row">
                        <button type="button" class="ck-btn ck-btn-soft ${ui.showZones ? 'active' : ''}" style="min-height:40px;font-size:0.86rem;" data-ck-action="toggle-zones">🎨 أَلْوان (و / إِلّا)</button>
                        <button type="button" class="ck-btn ck-btn-soft ${ui.showFives ? 'active' : ''}" style="min-height:40px;font-size:0.86rem;" data-ck-action="toggle-fives">🐾 قَفَزات الـ ٥</button>
                        <button type="button" class="ck-btn ck-btn-soft ${ui.use24h ? 'active' : ''}" style="min-height:40px;font-size:0.86rem;" data-ck-action="toggle-24h">📟 ٢٤ ساعَة</button>
                    </div>

                    <div style="font-size:0.86rem;font-weight:800;color:#4b5563;margin-bottom:6px;">✨ أَوْقاتٌ مِنْ يَوْمِ ميرنا:</div>
                    <div style="display:flex;flex-wrap:wrap;gap:6px;">
                        ${MAGIC_DAY_TIMES.map(mt => `
                            <button type="button" class="ck-step-btn" data-ck-action="jump-time" data-ck-h="${mt.h}" data-ck-m="${mt.m}">${mt.label}</button>
                        `).join('')}
                    </div>
                </div>
            </div>
        </section>`;
    }

    // World 2A: 6-Level Selector
    function renderLevelsMenu() {
        return `
        <section class="ck-stage">
            <div class="ck-stage-head">
                <div>
                    <h2 class="ck-stage-title">🎯 مُسْتَوَياتُ دِبْلومِ السّاعَة (٦ مُسْتَوَيات هُولَنْدِيَّة)</h2>
                    <p class="ck-stage-sub">أَتْمِمي كُلَّ مُسْتَوىً لِتَحْصُلي عَلى خَتْمِهِ الذَّهَبِيِّ في دِبْلومِكِ الخاصّ!</p>
                </div>
            </div>

            <div class="ck-levels-grid">
                ${LEVELS.map(lv => {
                    const done = !!progress.levelsDone[lv.id];
                    return `
                    <button type="button" class="ck-level-tile ${done ? 'done' : ''}" data-ck-action="start-level" data-ck-val="${lv.id}">
                        <div style="display:flex;align-items:center;justify-content:space-between;">
                            <span style="font-size:1.9rem;">${lv.icon}</span>
                            <span class="ck-world-badge">${done ? '⭐ مُتْقَن' : `مُسْتَوى ${toAr(lv.id)}`}</span>
                        </div>
                        <strong style="font-size:1.1rem;">${lv.title}</strong>
                        <span style="font-size:0.78rem;color:#0f766e;font-weight:800;">${lv.dutch}</span>
                        <span style="font-size:0.86rem;color:#4b5563;font-weight:600;line-height:1.5;">${lv.desc}</span>
                    </button>`;
                }).join('')}
            </div>
        </section>`;
    }

    // World 2B: Active Level Play (Set-the-Hands OR Read-the-Clock)
    function renderPlayLevel() {
        const lv = LEVELS.find(x => x.id === ui.levelId) || LEVELS[0];
        const task = ui.levelTasks[ui.taskIdx];
        if (!task) return renderLevelsMenu();

        const isSet = task.kind === 'set';
        const showH = isSet ? ui.hour24 : task.h;
        const showM = isSet ? ui.minute : task.m;
        const sky = getSkyPeriod(showH);

        // Build deterministic 4 choices for Read tasks
        let readChoices = [];
        if (!isSet) {
            const correctTxt = task.require24h
                ? formatDigitalTime(task.h, task.m, true)
                : `${formatArabicTime(task.h, task.m)} (${formatDigitalTime(task.h, task.m, false)})`;
            const deltas = task.require24h
                ? [{ dh: -12, dm: 0 }, { dh: 1, dm: 0 }, { dh: 0, dm: 15 }]
                : (task.m === 45 ? [{ dh: 1, dm: 0 }, { dh: 0, dm: -30 }, { dh: 2, dm: 0 }] : [{ dh: 1, dm: 0 }, { dh: -1, dm: 15 }, { dh: 2, dm: 0 }]);
            const set = new Set([correctTxt]);
            readChoices.push({ label: correctTxt, ok: true });
            deltas.forEach(d => {
                const nt = normalizeTime(task.h + d.dh, task.m + d.dm);
                const lbl = task.require24h
                    ? formatDigitalTime(nt.hour24, nt.minute, true)
                    : `${formatArabicTime(nt.hour24, nt.minute)} (${formatDigitalTime(nt.hour24, nt.minute, false)})`;
                if (!set.has(lbl)) { set.add(lbl); readChoices.push({ label: lbl, ok: false }); }
            });
            readChoices.sort((a, b) => a.label.localeCompare(b.label, 'ar'));
        }

        return `
        <section class="ck-stage">
            <div class="ck-stage-head">
                <div>
                    <h2 class="ck-stage-title">${lv.icon} المُسْتَوى ${toAr(lv.id)}: ${lv.title}</h2>
                    <p class="ck-stage-sub">${lv.desc}</p>
                </div>
                <div class="ck-dots">
                    ${ui.levelTasks.map((_, i) => `<span class="ck-dot ${i < ui.taskIdx || (i === ui.taskIdx && ui.taskSolved) ? 'done' : i === ui.taskIdx ? 'now' : ''}"></span>`).join('')}
                </div>
            </div>

            <div class="ck-split">
                <div class="ck-clock-wrap">
                    ${renderClockSVG({
                        hour24: showH,
                        minute: showM,
                        showZones: lv.showZones,
                        showFives: lv.showFives,
                        draggable: isSet && !ui.taskSolved,
                        elapsedStartM: task.baseM,
                        elapsedSweepM: task.addMins
                    })}
                    ${isSet ? `
                        <div class="ck-step-strip">
                            <button type="button" class="ck-step-btn" data-ck-action="nudge-time" data-ck-val="-15">−١٥ د</button>
                            <button type="button" class="ck-step-btn" data-ck-action="nudge-time" data-ck-val="-5">−٥ د</button>
                            <button type="button" class="ck-step-btn" data-ck-action="nudge-time" data-ck-val="5">+٥ د</button>
                            <button type="button" class="ck-step-btn" data-ck-action="nudge-time" data-ck-val="15">+١٥ د</button>
                            <button type="button" class="ck-step-btn" data-ck-action="nudge-time" data-ck-val="60">+١ س</button>
                            ${task.require24h ? `<button type="button" class="ck-step-btn" style="background:#fef6df;border-color:#c97d14;" data-ck-action="nudge-time" data-ck-val="720">${sky.icon} ${sky.ampm}</button>` : ''}
                        </div>` : ''}
                </div>

                <div>
                    <div class="ck-mission-box">
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                            <span class="ck-world-badge">${isSet ? '✋ حَرِّكي العَقارِبَ' : '👁️ اِقْرَئي السّاعَةَ'} • ${toAr(ui.taskIdx + 1)} / ${toAr(ui.levelTasks.length)}</span>
                            <button type="button" class="ck-ear-btn" data-ck-action="speak" data-ck-val="${esc(task.prompt)}">🔊</button>
                        </div>
                        <div class="ck-mission-target">${esc(task.prompt)}</div>
                        ${isSet && task.require24h ? `<div style="font-weight:800;color:#4b5563;font-size:0.9rem;">ساعَتُكِ الآنَ: <strong dir="ltr">${formatDigitalTime(ui.hour24, ui.minute, true)}</strong> (${sky.icon} ${sky.ampm})</div>` : ''}
                    </div>

                    ${isSet ? `
                        <div class="ck-btn-row" style="justify-content:flex-start;">
                            <button type="button" class="ck-btn ck-btn-teal" data-ck-action="level-check-set">✅ تَحَقَّقي مِنْ ساعَتي!</button>
                            <button type="button" class="ck-btn ck-btn-soft" data-ck-action="go-mode" data-ck-val="levels">📋 المُسْتَوَيات</button>
                        </div>` : `
                        <div class="ck-choices-grid">
                            ${readChoices.map(ch => `
                                <button type="button" class="ck-choice-btn" data-ck-action="level-pick-read" data-ck-val="${ch.ok ? '1' : '0'}">${esc(ch.label)}</button>
                            `).join('')}
                        </div>`}

                    ${ui.taskFeedback ? `
                        <div class="ck-banner ${ui.taskFeedback.ok ? 'ok' : 'warn'}">
                            <span>${ui.taskFeedback.ok ? '🌟 ' + esc(ui.taskFeedback.msg) : '💡 ' + esc(ui.taskFeedback.msg)}</span>
                            ${ui.taskSolved ? `
                                <button type="button" class="ck-btn ck-btn-coral" data-ck-action="level-next">
                                    ${ui.taskIdx < ui.levelTasks.length - 1 ? 'المُهِمَّةُ التّالِيَة ←' : '🎓 اِسْتَلِمي خَتْمَ المُسْتَوى! ←'}
                                </button>` : ''}
                        </div>` : ''}
                </div>
            </div>
        </section>`;
    }

    // World 3: Speed Blitz Arcade with Live Circular Countdown Ring Timer
    function renderBlitz() {
        if (!ui.blitzRunning && !ui.blitzEnded) {
            return `
            <section class="ck-stage" style="text-align:center;">
                <div style="font-size:3rem;margin-bottom:6px;">⚡⏱️</div>
                <h2 class="ck-stage-title" style="justify-content:center;">سِباقُ السّاعَةِ مَعَ التّايمَر!</h2>
                <p class="ck-stage-sub" style="margin-bottom:18px;">أَجيبي عَلى أَكْبَرِ عَدَدٍ مِنَ السّاعاتِ قَبْلَ اِنْتِهاءِ الوَقْت! كُلُّ ٣ إِجاباتٍ صَحيحَةٍ مُتَتالِيَةٍ تَزيدُ +٣ ثَوانٍ 🔥</p>

                <div style="margin-bottom:14px;">
                    <strong style="display:block;margin-bottom:8px;">⏱️ مُدَّةُ السِّباق:</strong>
                    <div class="ck-btn-row" style="margin-top:0;">
                        ${[45, 60, 90].map(sec => `
                            <button type="button" class="ck-btn ck-btn-soft ${ui.blitzDuration === sec ? 'active' : ''}" data-ck-action="blitz-dur" data-ck-val="${sec}">${toAr(sec)} ثانِيَة</button>
                        `).join('')}
                    </div>
                </div>

                <div style="margin-bottom:20px;">
                    <strong style="display:block;margin-bottom:8px;">🎯 مُسْتَوى التَّحَدّي:</strong>
                    <div class="ck-btn-row" style="margin-top:0;">
                        <button type="button" class="ck-btn ck-btn-soft ${ui.blitzDifficulty === 'easy' ? 'active' : ''}" data-ck-action="blitz-diff" data-ck-val="easy">🌱 مُبْتَدِئَة (كامِل، نِصْف، رُبْع)</button>
                        <button type="button" class="ck-btn ck-btn-soft ${ui.blitzDifficulty === 'pro' ? 'active' : ''}" data-ck-action="blitz-diff" data-ck-val="pro">🚀 مُحْتَرِفَة (قَفَزات ٥ + ٢٤ ساعَة)</button>
                    </div>
                </div>

                <button type="button" class="ck-btn ck-btn-coral" style="min-height:54px;padding:0 32px;font-size:1.12rem;" data-ck-action="blitz-start">▶ اِبْدَئي السِّباقَ الآن!</button>
            </section>`;
        }

        if (ui.blitzEnded) {
            return `
            <section class="ck-stage" style="text-align:center;">
                <div style="font-size:3.2rem;">🏆⚡🎉</div>
                <h2 class="ck-stage-title">اِنْتَهى الوَقْتُ يا بَطَلَة!</h2>
                <div style="font-size:2.4rem;font-weight:900;color:#0f766e;margin:10px 0;">${toAr(ui.blitzScore)} إِجابَة صَحيحَة!</div>
                <p class="ck-stage-sub">أَفْضَلُ رَقْمٍ قِياسِيٍّ لَدَيْكِ: <strong>${toAr(progress.bestBlitz)}</strong></p>
                <div class="ck-btn-row" style="margin-top:18px;">
                    <button type="button" class="ck-btn ck-btn-coral" data-ck-action="blitz-start">🔄 سِباقٌ جَديد!</button>
                    <button type="button" class="ck-btn ck-btn-soft" data-ck-action="go-mode" data-ck-val="hub">🕰️ الأكاديمية</button>
                </div>
            </section>`;
        }

        const q = ui.blitzQ;
        const pct = Math.max(0, Math.min(1, ui.blitzLeft / ui.blitzDuration));
        const circ = 2 * Math.PI * 24;
        const offset = circ * (1 - pct);
        const ringColor = ui.blitzLeft <= 10 ? '#dc2626' : ui.blitzLeft <= 20 ? '#d97706' : '#0f766e';

        return `
        <section class="ck-stage">
            <div class="ck-blitz-bar">
                <div class="ck-ring-timer">
                    <svg width="58" height="58" viewBox="0 0 58 58" aria-label="الوقت المتبقي">
                        <circle cx="29" cy="29" r="24" fill="none" stroke="#e5dac3" stroke-width="6" />
                        <circle cx="29" cy="29" r="24" fill="none" stroke="${ringColor}" stroke-width="6" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 29 29)" stroke-linecap="round" />
                        <text x="29" y="34" text-anchor="middle" font-size="16" font-weight="900" fill="${ringColor}">${toAr(ui.blitzLeft)}</text>
                    </svg>
                    <strong>ثانِيَة</strong>
                </div>
                <div class="ck-hud-group">
                    <span class="ck-blitz-stat">⭐ ${toAr(ui.blitzScore)}</span>
                    <span class="ck-blitz-stat" style="color:#d95d39;">🔥 ${toAr(ui.blitzStreak)}</span>
                    <button type="button" class="ck-btn ck-btn-soft" style="min-height:40px;" data-ck-action="blitz-stop">⏹ إِيقاف</button>
                </div>
            </div>

            ${q.type === 'clock-to-text' ? `
                <div class="ck-split">
                    <div class="ck-clock-wrap">
                        ${renderClockSVG({ hour24: q.h, minute: q.m, showZones: !q.use24h, showFives: !q.use24h, draggable: false })}
                    </div>
                    <div>
                        <div class="ck-mission-box" style="text-align:center;">
                            <div class="ck-mission-target">كَمِ السّاعَةُ بِسُرْعَة؟ ${q.use24h ? getSkyPeriod(q.h).icon : ''}</div>
                        </div>
                        <div class="ck-choices-grid">
                            ${q.options.map((opt, i) => `
                                <button type="button" class="ck-choice-btn" data-ck-action="blitz-pick" data-ck-val="${opt.correct ? '1' : '0'}">
                                    ${q.use24h ? formatDigitalTime(opt.h, opt.m, true) : formatArabicTime(opt.h, opt.m)}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                </div>` : `
                <div class="ck-mission-box" style="text-align:center;">
                    <div class="ck-mission-target">اِخْتاري السّاعَةَ الصَّحيحَةَ: ${q.use24h ? formatDigitalTime(q.h, q.m, true) : formatArabicTime(q.h, q.m)}</div>
                </div>
                <div class="ck-mini-clocks-grid">
                    ${q.options.map(opt => `
                        <button type="button" class="ck-mini-clock-btn" data-ck-action="blitz-pick" data-ck-val="${opt.correct ? '1' : '0'}">
                            ${renderClockSVG({ hour24: opt.h, minute: opt.m, showZones: false, showFives: false, draggable: false, mini: true })}
                        </button>
                    `).join('')}
                </div>`}

            ${ui.blitzFlash ? `<div class="ck-banner ${ui.blitzFlash.ok ? 'ok' : 'warn'}"><span>${esc(ui.blitzFlash.msg)}</span></div>` : ''}
        </section>`;
    }

    // World 4: Dutch NS Railway Station Clock (NS Stationsklok)
    function renderTrain() {
        const m = TRAIN_MISSIONS[ui.trainIdx] || TRAIN_MISSIONS[0];
        const isCountdown = m.kind === 'countdown';
        const sweepMins = isCountdown
            ? (((m.depH * 60 + m.depM) - (m.nowH * 60 + m.nowM)) + 1440) % 1440
            : m.addMins;

        return `
        <section class="ck-stage">
            <div class="ck-stage-head">
                <div>
                    <h2 class="ck-stage-title">🚂 مَحَطَّةُ القِطارِ الهُولَنْدِيَّةِ (NS Stationsklok)</h2>
                    <p class="ck-stage-sub">اِسْتَخْدِمي قَوْسَ الوَقْتِ الذَّهَبِيَّ لِتَحْسِبي مَواعيدَ القِطاراتِ بِذَكاء!</p>
                </div>
                <div class="ck-dots">
                    ${TRAIN_MISSIONS.map((tr, i) => `<span class="ck-dot ${progress.trainsDone[tr.id] ? 'done' : i === ui.trainIdx ? 'now' : ''}"></span>`).join('')}
                </div>
            </div>

            <div class="ck-ns-board">
                <div class="ck-ns-header">
                    <span class="ck-ns-badge">NS 🚆 لَوْحَةُ المَواعيد • ${m.platform}</span>
                    <button type="button" class="ck-ear-btn" data-ck-action="speak" data-ck-val="${esc(m.train + '. ' + m.prompt)}">🔊</button>
                </div>
                <div class="ck-ns-row">
                    <span>${m.train}</span>
                    <span class="ck-ns-time-pill">${isCountdown ? `${formatDigitalTime(m.nowH, m.nowM, true)} → ${formatDigitalTime(m.depH, m.depM, true)}` : `${formatDigitalTime(m.nowH, m.nowM, true)} + ${m.addMins}m`}</span>
                </div>
            </div>

            <div class="ck-split">
                <div class="ck-clock-wrap">
                    ${renderClockSVG({
                        hour24: isCountdown ? m.nowH : ui.hour24,
                        minute: isCountdown ? m.nowM : ui.minute,
                        showZones: false,
                        showFives: true,
                        draggable: !isCountdown && !ui.trainSolvedNow,
                        elapsedStartM: m.nowM,
                        elapsedSweepM: sweepMins
                    })}
                    ${!isCountdown ? `
                        <div class="ck-step-strip">
                            <button type="button" class="ck-step-btn" data-ck-action="nudge-time" data-ck-val="-15">−١٥ د</button>
                            <button type="button" class="ck-step-btn" data-ck-action="nudge-time" data-ck-val="-5">−٥ د</button>
                            <button type="button" class="ck-step-btn" data-ck-action="nudge-time" data-ck-val="5">+٥ د</button>
                            <button type="button" class="ck-step-btn" data-ck-action="nudge-time" data-ck-val="15">+١٥ د</button>
                            <button type="button" class="ck-step-btn" data-ck-action="nudge-time" data-ck-val="60">+١ س</button>
                        </div>` : ''}
                </div>

                <div>
                    <div class="ck-mission-box">
                        <div style="font-size:1.15rem;font-weight:900;line-height:1.65;">${esc(m.prompt)}</div>
                    </div>

                    ${isCountdown ? `
                        <div class="ck-choices-grid">
                            ${m.options.map(opt => `
                                <button type="button" class="ck-choice-btn" data-ck-action="train-pick" data-ck-val="${esc(opt)}">${esc(opt)}</button>
                            `).join('')}
                        </div>` : `
                        <button type="button" class="ck-btn ck-btn-teal" data-ck-action="train-check-set">🚆 أَطْلِقي القِطارَ الآن!</button>`}

                    ${ui.trainFeedback ? `
                        <div class="ck-banner ${ui.trainFeedback.ok ? 'ok' : 'warn'}">
                            <span>${ui.trainFeedback.ok ? '🚂✨ ' + esc(ui.trainFeedback.msg) : '💡 ' + esc(ui.trainFeedback.msg)}</span>
                            ${ui.trainSolvedNow ? `
                                <button type="button" class="ck-btn ck-btn-coral" data-ck-action="train-next">
                                    ${ui.trainIdx < TRAIN_MISSIONS.length - 1 ? 'القِطارُ التّالي ←' : '🏆 أَتْمَمْتِ كُلَّ القِطارات! ←'}
                                </button>` : ''}
                        </div>` : ''}
                </div>
            </div>
        </section>`;
    }

    // World 5: Real Working Dutch Classroom Visual Time Timer
    function renderVisualTimer() {
        const mins = Math.floor(ui.timerLeftSec / 60);
        const secs = ui.timerLeftSec % 60;
        const selectedMins = Math.max(1, Math.round(ui.timerTotalSec / 60));

        return `
        <section class="ck-stage">
            <div class="ck-stage-head">
                <div>
                    <h2 class="ck-stage-title">⏳ مُؤَقِّتُ ميرنا البَصَرِيُّ</h2>
                    <p class="ck-stage-sub">نَفْسُ المُؤَقِّتِ الهُولَنْدِيِّ المَشْهورِ (<span dir="ltr">Time Timer</span>) — اِخْتاري عَدَدَ الدَّقائِقِ وَشاهِدي المِساحَةَ الحَمْراءَ تَتَناقَصُ بِهُدوء!</p>
                </div>
            </div>

            <div class="ck-timer-layout">
                <div class="ck-clock-wrap">
                    ${renderVisualTimerSVG(ui.timerLeftSec, ui.timerTotalSec)}
                </div>

                <div>
                    <div class="ck-timer-readout">${pad2(mins)}:${pad2(secs)}</div>

                    <label style="display:block;font-weight:900;color:#4b5563;margin-bottom:4px;">اِخْتاري المُدَّةَ (${toAr(selectedMins)} دَقيقَة):</label>
                    <input type="range" class="ck-range" min="1" max="60" value="${selectedMins}" data-ck-range="timer" ${ui.timerRunning ? 'disabled' : ''} aria-label="مدة المؤقت بالدقائق" />

                    <div class="ck-btn-row" style="justify-content:flex-start;margin-bottom:14px;">
                        ${[1, 5, 10, 15, 25].map(m => `
                            <button type="button" class="ck-step-btn" data-ck-action="timer-preset" data-ck-val="${m}">${toAr(m)} د</button>
                        `).join('')}
                    </div>

                    <div class="ck-btn-row" style="justify-content:flex-start;">
                        ${ui.timerRunning
                            ? `<button type="button" class="ck-btn ck-btn-amber" data-ck-action="timer-pause">⏸️ إِيقافٌ مُؤَقَّت</button>`
                            : `<button type="button" class="ck-btn ck-btn-teal" data-ck-action="timer-start">▶ اِبْدَئي المُؤَقِّت</button>`}
                        <button type="button" class="ck-btn ck-btn-soft" data-ck-action="timer-reset">🔄 إِعادَة</button>
                    </div>

                    ${ui.timerFinished ? `<div class="ck-banner ok"><span>🔔 اِنْتَهى الوَقْتُ! أَحْسَنْتِ يا ميرنا عَلى التَّرْكيزِ الرّائِع! 🌟</span></div>` : ''}
                </div>
            </div>
        </section>`;
    }

    // World 6: Printable Dutch Klokdiploma
    function renderDiploma() {
        const seals = Object.keys(progress.levelsDone).length;
        return `
        <section class="ck-stage">
            <div class="ck-diploma-cert">
                <div style="font-size:2.8rem;">🎓🕰️👑</div>
                <h2 style="font-family:'Amiri','Cairo',serif;font-size:2rem;color:#0f766e;margin:8px 0;">شَهادَةُ دِبْلومِ السّاعَةِ الهُولَنْدِيَّةِ (Klokdiploma)</h2>
                <p style="font-size:1.08rem;font-weight:800;color:#1e293b;">تُشْهَدُ أَكادِيمِيَّةُ السّاعَةِ أَنَّ البَطَلَةَ <strong>ميرنا</strong> أَتْمَمَتْ <strong>${toAr(seals)} / ٦</strong> مُسْتَوَياتٍ وَسَجَّلَتْ <strong>${toAr(progress.bestBlitz)}</strong> في سِباقِ الوَقْت!</p>

                <div class="ck-seals-row" style="justify-content:center;margin:18px 0;">
                    ${LEVELS.map(lv => `
                        <span class="ck-seal ${progress.levelsDone[lv.id] ? 'done' : ''}">
                            ${progress.levelsDone[lv.id] ? '⭐' : '🔒'} ${lv.title}
                        </span>
                    `).join('')}
                </div>

                <div class="ck-btn-row">
                    <button type="button" class="ck-btn ck-btn-amber" data-ck-action="print-diploma">🖨️ طِباعَةُ الدِّبْلوم</button>
                    <button type="button" class="ck-btn ck-btn-teal" data-ck-action="go-mode" data-ck-val="levels">🎯 أَكْمِلي الأَخْتام</button>
                </div>
            </div>
        </section>`;
    }

    function render() {
        if (!containerEl) return;
        let body = '';
        if (ui.mode === 'hub') body = renderHub();
        else if (ui.mode === 'lab') body = renderLab();
        else if (ui.mode === 'levels') body = renderLevelsMenu();
        else if (ui.mode === 'play-level') body = renderPlayLevel();
        else if (ui.mode === 'blitz') body = renderBlitz();
        else if (ui.mode === 'train') body = renderTrain();
        else if (ui.mode === 'timer') body = renderVisualTimer();
        else if (ui.mode === 'diploma') body = renderDiploma();

        containerEl.innerHTML = `<div class="ck-shell">${renderHUD()}${body}</div>`;
    }

    // ── 6. INTERACTION, POINTER DRAG & TIMERS ───────────────────────────────

    function stopIntervals() {
        if (blitzInterval) { clearInterval(blitzInterval); blitzInterval = null; }
        if (classroomTimerInterval) { clearInterval(classroomTimerInterval); classroomTimerInterval = null; }
        ui.blitzRunning = false;
        ui.timerRunning = false;
    }

    function enterMode(mode) {
        if (mode !== 'blitz' && blitzInterval) { clearInterval(blitzInterval); blitzInterval = null; ui.blitzRunning = false; }
        if (mode !== 'timer' && classroomTimerInterval) { clearInterval(classroomTimerInterval); classroomTimerInterval = null; ui.timerRunning = false; }
        const valid = ['hub', 'lab', 'levels', 'play-level', 'blitz', 'train', 'timer', 'diploma'];
        ui.mode = valid.includes(mode) ? mode : 'hub';
        if (ui.mode === 'blitz') { ui.blitzEnded = false; ui.blitzFlash = null; }
        if (ui.mode === 'train') setupTrain(ui.trainIdx);
        playTone('tick');
        render();
    }

    function startLevel(levelId) {
        const id = Number(levelId) || 1;
        ui.levelId = id;
        ui.levelTasks = buildLevelTasks(id);
        ui.taskIdx = 0;
        setupCurrentLevelTask();
        ui.mode = 'play-level';
        playTone('tick');
        render();
        if (ui.levelTasks[0]) speakArabic(ui.levelTasks[0].prompt);
    }

    function setupCurrentLevelTask() {
        const task = ui.levelTasks[ui.taskIdx];
        ui.taskSolved = false;
        ui.taskFeedback = null;
        if (!task) return;
        if (typeof task.baseH === 'number') {
            ui.hour24 = task.baseH;
            ui.minute = task.baseM || 0;
        } else {
            ui.hour24 = 12;
            ui.minute = 0;
        }
    }

    function setupTrain(idx) {
        ui.trainIdx = idx % TRAIN_MISSIONS.length;
        const m = TRAIN_MISSIONS[ui.trainIdx];
        ui.trainSolvedNow = false;
        ui.trainFeedback = null;
        ui.hour24 = m.nowH;
        ui.minute = m.nowM;
    }

    function handleClick(e) {
        const btn = e.target.closest('[data-ck-action]');
        if (!btn) return;
        const action = btn.dataset.ckAction;
        const val = btn.dataset.ckVal;

        if (action === 'exit-app') {
            if (typeof app !== 'undefined' && typeof app.exitClockGame === 'function') app.exitClockGame();
            return;
        }
        if (action === 'go-mode') { enterMode(val); return; }
        if (action === 'toggle-voice') {
            ui.autoVoice = !ui.autoVoice;
            if (!ui.autoVoice && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                try { window.speechSynthesis.cancel(); } catch (err) {}
            }
            playTone('tick'); render(); return;
        }
        if (action === 'speak') { speakArabic(val, true); return; }
        if (action === 'print-diploma' && typeof window !== 'undefined') { window.print(); return; }

        // Clock controls (shared by Lab, Level Set, Train Set)
        if (action === 'nudge-time') {
            const nt = addMinutes(ui.hour24, ui.minute, Number(val) || 0);
            ui.hour24 = nt.hour24;
            ui.minute = nt.minute;
            playTone('tick');
            render();
            return;
        }
        if (action === 'jump-time') {
            ui.hour24 = Number(btn.dataset.ckH) || 0;
            ui.minute = Number(btn.dataset.ckM) || 0;
            playTone('tick');
            render();
            speakArabic(formatArabicTime(ui.hour24, ui.minute));
            return;
        }
        if (action === 'toggle-zones') { ui.showZones = !ui.showZones; playTone('tick'); render(); return; }
        if (action === 'toggle-fives') { ui.showFives = !ui.showFives; playTone('tick'); render(); return; }
        if (action === 'toggle-24h')   { ui.use24h = !ui.use24h; playTone('tick'); render(); return; }

        // Levels
        if (action === 'start-level') { startLevel(val); return; }
        if (action === 'level-check-set') {
            const task = ui.levelTasks[ui.taskIdx];
            if (!task) return;
            const res = diagnoseClockAttempt(task.h, task.m, ui.hour24, ui.minute, !!task.require24h);
            ui.taskFeedback = res;
            if (res.ok) {
                ui.taskSolved = true;
                playTone('success');
                speakArabic(res.msg);
            } else {
                playTone('nudge');
                speakArabic(res.msg);
            }
            render();
            return;
        }
        if (action === 'level-pick-read') {
            const task = ui.levelTasks[ui.taskIdx];
            if (val === '1') {
                ui.taskSolved = true;
                ui.taskFeedback = { ok: true, msg: `مُمْتازَة! ${formatArabicTime(task.h, task.m)} (${formatDigitalTime(task.h, task.m, !!task.require24h)}) ✨` };
                playTone('success');
                speakArabic(ui.taskFeedback.msg);
            } else {
                ui.taskFeedback = { ok: false, msg: 'اُنْظُري لِلْعَقْرَبِ الأَزْرَقِ لِلسّاعاتِ وَالبُرْتُقالِيِّ لِلدَّقائِقِ وَحاوِلي ثانِيَةً!' };
                playTone('nudge');
                speakArabic(ui.taskFeedback.msg);
            }
            render();
            return;
        }
        if (action === 'level-next') {
            if (ui.taskIdx < ui.levelTasks.length - 1) {
                ui.taskIdx += 1;
                setupCurrentLevelTask();
                playTone('tick');
                render();
                speakArabic(ui.levelTasks[ui.taskIdx].prompt);
            } else {
                progress.levelsDone[ui.levelId] = true;
                saveProgress();
                awardOnce('clock_level_' + ui.levelId, 4);
                playTone('celebrate');
                speakArabic(`بَطَلَة! حَصَلْتِ عَلى خَتْمِ المُسْتَوى ${toAr(ui.levelId)} في دِبْلومِ السّاعَة!`);
                enterMode('levels');
            }
            return;
        }

        // Blitz Speed Arcade
        if (action === 'blitz-dur')  { ui.blitzDuration = Number(val) || 60; playTone('tick'); render(); return; }
        if (action === 'blitz-diff') { ui.blitzDifficulty = val === 'pro' ? 'pro' : 'easy'; playTone('tick'); render(); return; }
        if (action === 'blitz-start') {
            if (blitzInterval) clearInterval(blitzInterval);
            ui.blitzRunning = true;
            ui.blitzEnded = false;
            ui.blitzLeft = ui.blitzDuration;
            ui.blitzScore = 0;
            ui.blitzStreak = 0;
            ui.blitzFlash = null;
            nextBlitzQuestion();
            playTone('success');
            render();
            blitzInterval = setInterval(() => {
                ui.blitzLeft -= 1;
                if (ui.blitzLeft <= 0) {
                    clearInterval(blitzInterval);
                    blitzInterval = null;
                    ui.blitzRunning = false;
                    ui.blitzEnded = true;
                    if (ui.blitzScore > progress.bestBlitz) {
                        progress.bestBlitz = ui.blitzScore;
                        saveProgress();
                    }
                    if (ui.blitzScore >= 5) awardOnce('blitz_5', 5);
                    playTone('bell');
                }
                render();
            }, 1000);
            return;
        }
        if (action === 'blitz-stop') {
            if (blitzInterval) { clearInterval(blitzInterval); blitzInterval = null; }
            ui.blitzRunning = false;
            ui.blitzEnded = true;
            if (ui.blitzScore > progress.bestBlitz) { progress.bestBlitz = ui.blitzScore; saveProgress(); }
            render();
            return;
        }
        if (action === 'blitz-pick') {
            if (!ui.blitzRunning) return;
            if (val === '1') {
                ui.blitzScore += 1;
                ui.blitzStreak += 1;
                if (ui.blitzStreak > 0 && ui.blitzStreak % 3 === 0) {
                    ui.blitzLeft = Math.min(ui.blitzDuration, ui.blitzLeft + 3);
                    ui.blitzFlash = { ok: true, msg: '🔥 سِلْسِلَةٌ رائِعَة! +٣ ثَوانٍ إِضافِيَّة!' };
                    playTone('celebrate');
                } else {
                    ui.blitzFlash = { ok: true, msg: '⚡ سَريعَة وَصَحيحَة!' };
                    playTone('success');
                }
                nextBlitzQuestion();
            } else {
                ui.blitzStreak = 0;
                ui.blitzFlash = { ok: false, msg: 'حاوِلي بِسُرْعَةٍ في السّاعَةِ التّالِيَة!' };
                playTone('nudge');
            }
            render();
            return;
        }

        // Dutch NS Railway Station
        if (action === 'train-pick') {
            const m = TRAIN_MISSIONS[ui.trainIdx];
            if (val === m.answer) {
                ui.trainSolvedNow = true;
                progress.trainsDone[m.id] = true;
                saveProgress();
                if (Object.keys(progress.trainsDone).length >= 4) awardOnce('train_4', 5);
                ui.trainFeedback = { ok: true, msg: m.explain };
                playTone('celebrate');
                speakArabic(m.explain);
            } else {
                ui.trainFeedback = { ok: false, msg: 'عُدّي قَفَزاتِ الـ ٥ دَقائِق داخِلَ القَوْسِ الذَّهَبِيِّ وَحاوِلي ثانِيَةً!' };
                playTone('nudge');
                speakArabic(ui.trainFeedback.msg);
            }
            render();
            return;
        }
        if (action === 'train-check-set') {
            const m = TRAIN_MISSIONS[ui.trainIdx];
            const res = diagnoseClockAttempt(m.targetH, m.targetM, ui.hour24, ui.minute, false);
            if (res.ok) {
                ui.trainSolvedNow = true;
                progress.trainsDone[m.id] = true;
                saveProgress();
                if (Object.keys(progress.trainsDone).length >= 4) awardOnce('train_4', 5);
                ui.trainFeedback = { ok: true, msg: m.explain };
                playTone('celebrate');
                speakArabic(m.explain);
            } else {
                ui.trainFeedback = res;
                playTone('nudge');
                speakArabic(res.msg);
            }
            render();
            return;
        }
        if (action === 'train-next') {
            if (ui.trainIdx < TRAIN_MISSIONS.length - 1) {
                setupTrain(ui.trainIdx + 1);
                playTone('tick');
                render();
                speakArabic(TRAIN_MISSIONS[ui.trainIdx].prompt);
            } else {
                enterMode('hub');
            }
            return;
        }

        // Real Visual Dutch Classroom Time Timer
        if (action === 'timer-preset') {
            if (classroomTimerInterval) { clearInterval(classroomTimerInterval); classroomTimerInterval = null; }
            const sec = (Number(val) || 5) * 60;
            ui.timerTotalSec = sec;
            ui.timerLeftSec = sec;
            ui.timerRunning = false;
            ui.timerFinished = false;
            playTone('tick');
            render();
            return;
        }
        if (action === 'timer-start') {
            if (ui.timerLeftSec <= 0) ui.timerLeftSec = ui.timerTotalSec;
            ui.timerRunning = true;
            ui.timerFinished = false;
            if (classroomTimerInterval) clearInterval(classroomTimerInterval);
            classroomTimerInterval = setInterval(() => {
                ui.timerLeftSec = Math.max(0, ui.timerLeftSec - 1);
                if (ui.timerLeftSec === 0) {
                    clearInterval(classroomTimerInterval);
                    classroomTimerInterval = null;
                    ui.timerRunning = false;
                    ui.timerFinished = true;
                    playTone('bell');
                    speakArabic('اِنْتَهى وَقْتُ المُؤَقِّتِ يا ميرنا! أَحْسَنْتِ!');
                }
                render();
            }, 1000);
            playTone('tick');
            render();
            return;
        }
        if (action === 'timer-pause') {
            if (classroomTimerInterval) { clearInterval(classroomTimerInterval); classroomTimerInterval = null; }
            ui.timerRunning = false;
            playTone('tick');
            render();
            return;
        }
        if (action === 'timer-reset') {
            if (classroomTimerInterval) { clearInterval(classroomTimerInterval); classroomTimerInterval = null; }
            ui.timerRunning = false;
            ui.timerFinished = false;
            ui.timerLeftSec = ui.timerTotalSec;
            playTone('tick');
            render();
            return;
        }
    }

    function handleInput(e) {
        if (e.target && e.target.dataset && e.target.dataset.ckRange === 'timer') {
            const sec = (Number(e.target.value) || 5) * 60;
            ui.timerTotalSec = sec;
            ui.timerLeftSec = sec;
            ui.timerFinished = false;
            render();
        }
    }

    // Smooth Mechanically Geared Hand Dragging (finger or mouse)
    function updateDialFromPointer(rect, clientX, clientY) {
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        let deg = (Math.atan2(clientY - cy, clientX - cx) * 180 / Math.PI) + 90;
        if (deg < 0) deg += 360;
        // Snap cleanly to 5-minute steps (Dutch Sprongen van 5)
        const nextM = (Math.round(deg / 30) * 5) % 60;
        if (nextM === ui.minute) return;

        let nextH = ui.hour24;
        if (ui.minute >= 45 && nextM <= 15) nextH = (ui.hour24 + 1) % 24;
        else if (ui.minute <= 15 && nextM >= 45) nextH = (ui.hour24 + 23) % 24;

        ui.hour24 = nextH;
        ui.minute = nextM;
        playTone('tick');
        render();
    }

    function handlePointerDown(e) {
        const dial = e.target.closest('[data-ck-dial]');
        if (!dial) return;
        const rect = dial.getBoundingClientRect();
        dragState = { rect };
        updateDialFromPointer(rect, e.clientX, e.clientY);
    }

    function handlePointerMove(e) {
        if (!dragState) return;
        updateDialFromPointer(dragState.rect, e.clientX, e.clientY);
    }

    function handlePointerUp() {
        dragState = null;
    }

    // ── 7. LIFECYCLE ────────────────────────────────────────────────────────

    function init(initialMode) {
        cleanup();
        containerEl = typeof document !== 'undefined' ? document.getElementById('view-clock-game') : null;
        loadProgress();
        const valid = ['hub', 'lab', 'levels', 'blitz', 'train', 'timer', 'diploma'];
        ui.mode = valid.includes(initialMode) ? initialMode : 'hub';
        ui.hour24 = 10;
        ui.minute = 15;
        if (!containerEl) return;
        containerEl.addEventListener('click', handleClick);
        containerEl.addEventListener('input', handleInput);
        containerEl.addEventListener('pointerdown', handlePointerDown);
        if (typeof window !== 'undefined') {
            window.addEventListener('pointermove', handlePointerMove);
            window.addEventListener('pointerup', handlePointerUp);
            window.addEventListener('pointercancel', handlePointerUp);
        }
        render();
    }

    function cleanup() {
        dragState = null;
        stopIntervals();
        if (containerEl) {
            containerEl.removeEventListener('click', handleClick);
            containerEl.removeEventListener('input', handleInput);
            containerEl.removeEventListener('pointerdown', handlePointerDown);
        }
        if (typeof window !== 'undefined') {
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', handlePointerUp);
            window.removeEventListener('pointercancel', handlePointerUp);
            if ('speechSynthesis' in window) {
                try { window.speechSynthesis.cancel(); } catch (e) {}
            }
        }
        if (audioCtx) {
            try {
                if (audioCtx.state !== 'closed') {
                    const p = audioCtx.close();
                    if (p && typeof p.catch === 'function') p.catch(() => {});
                }
            } catch (e) {}
            audioCtx = null;
        }
        containerEl = null;
    }

    const ClockGame = {
        init,
        cleanup,
        LEVELS,
        TRAIN_MISSIONS,
        normalizeTime,
        addMinutes,
        computeHandAngles,
        getSkyPeriod,
        formatDigitalTime,
        formatArabicTime,
        diagnoseClockAttempt,
        buildLevelTasks,
        cleanProgress
    };

    if (typeof module !== 'undefined' && module.exports) module.exports = ClockGame;
    if (globalScope) globalScope.ClockGame = ClockGame;
})(typeof window !== 'undefined' ? window : globalThis);
