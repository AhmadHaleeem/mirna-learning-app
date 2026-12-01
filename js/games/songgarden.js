/* The same small, dependency-free activity runs in the app and on the shareable offline page. */
const SongGarden = (() => {
    'use strict';
    const Data = typeof SongGardenData !== 'undefined' ? SongGardenData : require('../data/songgardendata.js');
    const { PHRASES, SECTIONS, KEY } = Data;
    const ar = value => String(value).replace(/\d/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);
    const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
    let container, ui, audio, preview, recordingCard, options, rootURL, progress, state;
    let active = false, playId = 0, frame = 0, cancelSegment = null;
    let recordingId = 0, recorder = null, stream = null, recordingTimer = null, recordingURL = '', recordingBlob = null;
    let workerPromise = null, offlineId = 0, recordFilename = '';

    const button = (action, text, primary = false, value = '', disabled = false) =>
        `<button type="button" data-sg="${action}" data-value="${esc(value)}" ${primary ? 'class="sg-primary"' : ''} ${disabled ? 'disabled' : ''}>${text}</button>`;
    const assetURL = path => new URL(path, rootURL).href;
    const current = () => PHRASES[progress.cursor];
    const isLesson = () => state.screen === 'lesson';

    function scene(picture, small = false) {
        const art = {
            city: '<path d="M45 145V95h40v50m10 0V70h45v75m20 0V100h55v45m25 0V85h40v60" fill="#edcfa2"/><path d="M102 70q15-35 30 0M120 43V24" fill="#72aaa0"/><path d="M60 115h10m40-20h10m60 25h10m65-15h10" stroke="#996f4c" stroke-width="8"/><path d="M135 57c-25-35-55 0 0 32 55-32 25-67 0-32" transform="translate(85 -20) scale(.5)" fill="#d67688" stroke="none"/>',
            mountain: '<path d="M20 148 110 35l75 113M120 148l95-93 90 93" fill="#84b2a1"/><path d="m88 63 22-28 25 37-24-9-13 9" fill="#fff"/><path d="M30 147h255" stroke="#4f8663"/><g fill="#4a8f64"><circle cx="238" cy="115" r="20"/><circle cx="275" cy="122" r="17"/></g><path d="M238 134v20m37-15v15" stroke="#926744" stroke-width="6"/>',
            castle: '<path d="M65 150V70h25V52h25v18h25v80m40 0V70h25V52h25v18h25v80M95 95h130v55H95" fill="#e1bd81"/><path d="M141 150v-30a20 20 0 0 1 40 0v30" fill="#8e7054"/><path d="M78 90v16m25-16v16m90-16v16m27-16v16" stroke="#957650" stroke-width="6"/>',
            flower: '<path d="M160 153V84m0 43q-45-40-62-12 30 35 62 12m0 10q45-40 62-12-30 35-62 12" fill="#7ea677"/><g fill="#fff" stroke="#c7ae70" stroke-width="2"><ellipse cx="160" cy="61" rx="14" ry="31"/><ellipse cx="160" cy="61" rx="14" ry="31" transform="rotate(72 160 80)"/><ellipse cx="160" cy="61" rx="14" ry="31" transform="rotate(144 160 80)"/><ellipse cx="160" cy="61" rx="14" ry="31" transform="rotate(216 160 80)"/><ellipse cx="160" cy="61" rx="14" ry="31" transform="rotate(288 160 80)"/></g><circle cx="160" cy="80" r="12" fill="#e4b54d" stroke="none"/>',
            moon: '<path d="M174 35a43 43 0 1 0 40 62 40 40 0 0 1-40-62" fill="#efcf70"/><ellipse cx="160" cy="141" rx="108" ry="18" fill="#94cdd0" stroke="none"/><path d="M138 137h45m-58 9h70" stroke="#fff4b5" stroke-width="4"/><path d="m75 52 3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#e4be61" stroke="none"/>',
            fountain: '<ellipse cx="160" cy="146" rx="112" ry="17" fill="#a5d6d3"/><path d="M75 132q85 60 170 0M160 129V67m0 10q-56-65-76-10m76 10q56-65 76-10m-76 25q-36-32-53-5m53 5q36-32 53-5" fill="none" stroke="#58a7b2" stroke-width="6"/><path d="M142 129h36v17h-36" fill="#dfc18d"/>',
            people: '<g fill="#e1ae80"><circle cx="95" cy="67" r="19"/><circle cx="160" cy="55" r="20"/><circle cx="225" cy="67" r="19"/></g><path d="M65 145v-40q30-30 60 0v40" fill="#8db49d"/><path d="M130 145V92q30-30 60 0v53" fill="#d58b98"/><path d="M195 145v-40q30-30 60 0v40" fill="#d5b76d"/><path d="m267 44 14-4v30m0-16-14 4" stroke="#6b977e" stroke-width="5"/><circle cx="261" cy="61" r="6" fill="#6b977e"/>',
            heart: '<path d="M160 64C105 0 24 83 160 156 296 83 215 0 160 64" fill="#d68191"/><path d="m88 105 48 30q24 15 48 0l48-30" fill="none" stroke="#f6dac2" stroke-width="15"/><path d="M105 67h15m80 0h15" stroke="#fff" stroke-width="4"/>',
            pen: '<path d="M75 55h160v100H75z" fill="#fff" stroke="#b3c9b8"/><path d="M98 81h100m-100 22h100m-100 22h65" stroke="#a9c5b7" stroke-width="3"/><path d="m154 119 73-81 18 16-73 81-26 10z" fill="#deb75e"/><path d="m154 119-8 26 26-10" fill="#77715e"/>'
        };
        return `<svg class="sg-scene" viewBox="0 0 320 180" aria-hidden="true" focusable="false">
            ${small ? '' : '<ellipse cx="160" cy="94" rx="147" ry="79" fill="#eef5e5"/>'}
            <g stroke="#537d6b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${art[picture] || art.city}</g></svg>`;
    }

    function save() {
        try {
            localStorage.setItem(KEY, JSON.stringify(progress));
        } catch (error) {
            console.warn('Song progress could not be saved:', error);
            state.storageError = 'تعذّر حفظ تقدمكِ على هذا الجهاز. يمكنكِ المتابعة الآن، لكن قد نبدأ من جديد عند إغلاق الصفحة.';
        }
    }

    function setError(message, error) {
        if (error) console.warn('Song garden:', error);
        state.error = message;
        if (active) render(false);
    }

    function render(focus = true) {
        if (!active) return;
        const oldAction = document.activeElement?.dataset.sg;
        const oldValue = document.activeElement?.dataset.value;
        const opened = [...ui.querySelectorAll('details[open] > summary')].map(element => element.textContent.trim());
        ui.innerHTML = `
            ${!isLesson() ? `<header class="sg-top"><h1>🌼 حديقة ميرنا للأناشيد</h1>
                ${options.onExit ? button('exit', 'الرئيسية') : ''}</header>` : ''}
            ${state.storageError ? `<p class="sg-error" role="alert">${esc(state.storageError)}</p>` : ''}
            ${state.error ? `<p class="sg-error" role="alert">${esc(state.error)}</p>` : ''}
            ${isLesson() ? renderLesson() : renderHome()}
            ${renderRecording()}
            <p class="sg-status" role="status">${esc(state.message)}</p>
        `;
        ui.querySelectorAll('details > summary').forEach(element => {
            if (opened.includes(element.textContent.trim())) element.parentElement.open = true;
        });
        if (!focus) {
            const previous = [...ui.querySelectorAll('[data-sg]')].find(element => element.dataset.sg === oldAction && element.dataset.value === oldValue && !element.disabled);
            previous?.focus({ preventScroll: true });
        } else {
            ui.querySelector('#sg-title')?.focus();
        }
        syncRecording();
    }

    function renderHome() {
        const recommended = Data.recommendation(progress);
        return `<section class="sg-card sg-hero">
            <p class="sg-kicker">الفيحاء • جملة صغيرة في كل مرة</p>
            <h2 id="sg-title" tabindex="-1">دوري ودوركِ يا ميرنا 🌸</h2>
            ${scene('city')}
            <p>اسمعي المغنّي، ثم يأتي دوركِ. نكرّر بهدوء حتى نستطيع الغناء بلا كلمات.</p>
            <div class="sg-actions">${button('begin', recommended.review ? '🌙 مراجعة صغيرة من ذاكرتي' : recommended.resume && progress.round ? '▶ نكمل من حيث توقّفنا' : '▶ نبدأ معاً', true)}</div>
            <div class="sg-garden" aria-label="${ar(progress.completed.length)} من ${ar(PHRASES.length)} جملة تدرّبتِ عليها">
                ${PHRASES.map((phrase, index) => `<span aria-hidden="true" class="sg-petal ${progress.completed.includes(index) ? 'is-grown' : ''}">🌼</span>`).join('')}
            </div>
            <p class="sg-note">زهور المحاولة: ${ar(progress.completed.length)} من ${ar(PHRASES.length)}. ليست علامة على إتقان الحفظ.</p>
        </section>
        <details class="sg-tools"><summary>🎧 أسمع الأنشودة كاملة</summary>
            <p>هذا هو التسجيل المرسل، باللحن والتكرار الأصليين.</p>
            <div class="sg-actions">${button('full', '▶ شغّلي الأنشودة', true)}${button('stop', '⏹ إيقاف')}</div>
            <p class="sg-status" id="sg-play-status" role="status">${state.playing ? 'المغنّي يغنّي الآن…' : ''}</p>
            <div class="sg-lyrics">${PHRASES.map((phrase, index) => `<div class="sg-line" data-line="${index}">${phrase.text}</div>`).join('')}</div>
        </details>
        <details class="sg-tools"><summary>🗺️ أختار جملة أو مقطعاً</summary>
            ${SECTIONS.map((section, sectionIndex) => `<h3>${section.icon} ${section.name}</h3>
                <div class="sg-map">${PHRASES.map((phrase, index) => phrase.section === sectionIndex
                    ? button('select', `${ar(index + 1)}. ${phrase.cue}<small>${Data.reviewStatus(progress, index).label}</small>`, false, index) : '').join('')}</div>`).join('')}
        </details>
        <details class="sg-tools"><summary>📲 أحفظ الأنشودة وأشارك الرابط</summary>
            <div class="sg-actions">
                <a class="sg-link" href="${assetURL('audio/songs/al-fayhaa.m4a')}" download="al-fayhaa.m4a">⬇ تنزيل صوت الأنشودة</a>
                ${button('offline', state.offlineBusy ? 'نحفظ الصفحة والصوت…' : '📥 جهّزي التدريب بلا إنترنت', false, '', state.offlineBusy)}
                ${button('share-link', '🔗 مشاركة رابط التدريب')}
            </div>
            <p class="sg-note">نزّلي الصوت للاستماع إليه في أي وقت. للتدريب بلا إنترنت، افتحي صفحة الأنشودة الخاصة واحفظيها بهذا الزر وأضيفيها إلى المفضلة.</p>
            ${!options.standalone ? `<a class="sg-link" href="${assetURL('songs/al-fayhaa.html')}">افتحي صفحة الأنشودة الخاصة ←</a>` : ''}
            ${state.offlineReady ? '<p class="sg-status">✓ حُفظت صفحة التدريب والصوت على هذا المتصفح. افتحي الرابط نفسه عند انقطاع الإنترنت.</p>' : ''}
            ${state.shareURL ? `<textarea class="sg-share-input" readonly aria-label="نص للمشاركة" rows="3">${esc(state.shareURL)}</textarea>` : ''}
        </details>
        <details class="sg-tools"><summary>💌 كيف أطمئن بابا إلى تقدمي؟</summary>
            <p>يمكنكِ حفظ تسجيل بصوتكِ وإرساله إلى بابا. التسجيل اختياري، ولا يُرسل تلقائياً لأي جهة.</p>
            ${button('share-report', 'مشاركة ملخّص محاولاتي')}
            <p class="sg-note">التقدم محفوظ على هذا المتصفح فقط، ولا يظهر تلقائياً على جهاز بابا. مسح بيانات المتصفح يمسح التقدم والنسخة المحفوظة.</p>
            <p class="sg-note">«ردّدتها وحدي» تقييم ميرنا لنفسها، وليس تصحيحاً آلياً للكلمات. المراجعة في يوم آخر تساعدنا على ملاحظة التذكّر، ولا تضمن الحفظ الكامل.</p>
        </details>
        <p class="sg-source">الكلمات: جمال أبو سمرة. التسجيل المرسل: كوراليما؛ موسيقى رياض مرعشلي، وفق بيانات الفيديو المرفق. الكلمات مجمّعة بحسب الجمل المغنّاة؛ رموز الوقف تساعد على التذكّر.</p>`;
    }

    function phraseWords(index, level) {
        const phrase = PHRASES[index];
        if (level === 'picture') return `<span class="sg-visually-hidden">صورة تذكّرنا بـ ${phrase.cue}</span>`;
        if (level === 'gaps') {
            const words = phrase.text.split(/\s+/);
            return words.map((word, i) => words.length === 1 || i % 2
                ? '<span class="sg-gap" aria-label="كلمة مخفية">…</span>' : esc(word)).join(' ');
        }
        return phrase.text;
    }

    function renderLesson() {
        const phrase = current(), phase = progress.phase;
        const chain = Data.sectionIndexes(progress.cursor);
        const title = phase === 'done' ? 'زهرة جديدة لمحاولتكِ!' :
            phase === 'recall' ? 'الآن من ذاكرتكِ 🌸' :
            phase === 'chain' ? 'نربط الجمل معاً 🔗' :
            state.turn ? 'دوركِ يا ميرنا 🎤' : 'دور المغنّي 🎧';
        const level = phase === 'recall' || phase === 'chain' ? 'picture' :
            state.turn && progress.round === 1 ? 'gaps' : 'full';
        return `<section class="sg-card sg-lesson">
            <div class="sg-lesson-top">${button('home', '🌼 استراحة / حديقتي')}
                <span class="sg-note">${SECTIONS[phrase.section].icon} الجملة ${ar(progress.cursor + 1)} من ${ar(PHRASES.length)}</span></div>
            <h2 id="sg-title" tabindex="-1">${title}</h2>
            ${phase === 'chain' ? `<div class="sg-chain-pictures">${chain.map(index => `<div>${scene(PHRASES[index].picture, true)}<span>${PHRASES[index].cue}</span></div>`).join('')}</div>` : scene(phrase.picture)}
            ${phase !== 'done' && phase !== 'chain' ? `<div class="sg-words" data-line="${progress.cursor}">${phraseWords(progress.cursor, level)}</div>` : ''}
            ${phase === 'listen' ? `
                <p class="sg-turn">${state.turn ? (progress.round ? 'أكملي الكلمات المخفية بصوتكِ.' : 'ردّدي الجملة وغنّي مع الحركة.') : 'اضغطي لتسمعي جملة واحدة، ثم يتوقف الصوت ويأتي دوركِ.'}</p>
                <p class="sg-note">${phrase.gesture}</p>
                ${state.turn ? `<div class="sg-actions">${button('echo-next', progress.round ? '🌸 الآن أجرّب بلا كلمات' : 'ردّدتُها، نخبّئ بعض الكلمات', true)}${button('listen', '🔁 اسمعي ثانية')}</div>` :
                    button(state.playing ? 'stop' : 'listen', state.playing ? '⏹ أوقفي الصوت' : '▶ اسمعي الجملة', true)}
                <details class="sg-help-row"><summary>💡 ماذا تعني الجملة؟</summary><p>${phrase.meaning}</p></details>
            ` : ''}
            ${phase === 'recall' ? `
                <p class="sg-turn">غنّي الجملة للصورة وحدها. خذي وقتكِ، ولا بأس أن تطلبي مساعدة.</p>
                ${state.showWords ? `<div class="sg-words">${phrase.text}</div>` : ''}
                <div class="sg-actions">${button('recall-yes', '🌸 غنّيتُها، نكمل', true, '', state.playing)}${button('recall-no', 'أحتاج تدريباً أكثر', false, '', state.playing)}</div>
                <div class="sg-actions">${button('hint', '🎧 أسمع تلميحاً', false, '', state.playing)}${button('words', '👀 أظهري الكلمات')}</div>
                ${progress.assisted ? '<p class="sg-note">المساعدة جميلة؛ نحفظ هذه المحاولة على أنها بمساعدة.</p>' : ''}
            ` : ''}
            ${phase === 'chain' ? `
                <p class="sg-turn">${state.turn ? 'دوركِ: غنّي الجمل بالترتيب من الصور.' : 'اسمعي الجمل التي وصلنا إليها متتابعة، ثم يأتي دوركِ.'}</p>
                ${state.turn ? `<div class="sg-actions">${button('chain-done', 'غنّيتُها، أزرع زهرتي 🌼', true)}${button('listen', '🔁 اسمعي الربط ثانية')}</div>` :
                    button(state.playing ? 'stop' : 'listen', state.playing ? '⏹ إيقاف' : '▶ اسمعي الجمل معاً', true)}
            ` : ''}
            ${phase === 'done' ? `
                <p>أحسنتِ المحاولة! الزهرة للاجتهاد، وليست حكماً على صحة الكلمات.</p>
                <p class="sg-note">نعود في يوم آخر لنجرّب من الذاكرة. يمكنكِ الآن أخذ استراحة أو متابعة جملة صغيرة.</p>
                <div class="sg-actions">${button('home', '🌼 أرتاح في حديقتي', true)}
                    ${progress.cursor + 1 < PHRASES.length ? button('select', 'الجملة التالية ←', false, progress.cursor + 1) : ''}</div>
            ` : ''}
        </section>`;
    }

    function renderRecording() {
        return `<details class="sg-tools" ${state.recording || state.pendingRecording ? 'open' : ''}>
            <summary>🎤 أسجّل صوتي وأسمعه أو أرسله لبابا</summary>
            <p class="sg-note">اختياري تماماً. الصوت لا يغادر جهازكِ إلا إذا اخترتِ إرساله. التسجيل لا يصحّح الكلمات تلقائياً.</p>
            ${button('record', state.recording ? '⏹ أنهي التسجيل' : state.pendingRecording ? 'ننتظر إذن الميكروفون…' : '🎤 أسجّل بصوتي', false, '', state.pendingRecording || state.stoppingRecording)}
            <p class="${state.recording ? 'sg-record-indicator' : 'sg-note'}" role="status">${esc(state.recordStatus)}</p>
            <p class="sg-note">يمكنكِ المتابعة دون ميكروفون. أي تسجيل غير منزّل يُفقد عند إغلاق الصفحة. الحد الأقصى للتسجيل ٩٠ ثانية.</p>
        </details>`;
    }

    function stopPlayback() {
        playId++;
        cancelAnimationFrame(frame);
        frame = 0;
        if (cancelSegment) { cancelSegment(false); cancelSegment = null; }
        audio?.pause();
        if (state) state.playing = false;
        ui?.querySelectorAll('.is-singing').forEach(element => element.classList.remove('is-singing'));
    }

    function highlight(index) {
        ui?.querySelectorAll('[data-line]').forEach(element => {
            element.classList.toggle('is-singing', Number(element.dataset.line) === index);
        });
    }

    function playSegment(start, end, token) {
        return new Promise(resolve => {
            let settled = false, timer;
            const finish = result => {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                audio.removeEventListener('loadedmetadata', begin);
                audio.removeEventListener('error', failed);
                audio.removeEventListener('timeupdate', tick);
                audio.removeEventListener('ended', ended);
                cancelAnimationFrame(frame);
                audio.pause();
                if (cancelSegment === finish) cancelSegment = null;
                resolve(result);
            };
            const failed = () => {
                finish(false);
                setError('تعذّر تحميل صوت الأنشودة. تحقّقي من الاتصال أو جهّزي النسخة المحفوظة.');
            };
            const tick = () => {
                if (token !== playId || !active) return finish(false);
                if (!audio.seeking && audio.currentTime >= end - 0.035) return finish(true);
                if (state.fullSong) {
                    const cue = Data.CUES.find(item => audio.currentTime >= item.start && audio.currentTime <= item.end);
                    highlight(cue ? cue.index : -1);
                }
                cancelAnimationFrame(frame);
                frame = requestAnimationFrame(tick);
            };
            const ended = () => finish(audio.currentTime >= end - 0.15);
            const begin = () => {
                if (token !== playId || !active) return finish(false);
                clearTimeout(timer);
                timer = setTimeout(() => {
                    finish(false);
                    setError('توقف تحميل الصوت. أعيدي التشغيل عندما يصبح الاتصال أفضل، أو استخدمي النسخة المحفوظة.');
                }, (end - start + 25) * 1000);
                try {
                    audio.currentTime = start;
                    audio.playbackRate = 1;
                    const playing = audio.play();
                    playing.catch(error => {
                        if (token !== playId) return finish(false);
                        finish(false);
                        setError('لم يبدأ الصوت. اضغطي على التشغيل ثانية، وتحقّقي من صوت الجهاز والاتصال.', error);
                    });
                    audio.addEventListener('timeupdate', tick);
                    audio.addEventListener('ended', ended);
                    tick();
                } catch (error) {
                    finish(false);
                    setError('تعذّر تشغيل هذا الجزء من الأنشودة. جرّبي إعادة التشغيل.', error);
                }
            };
            cancelSegment = finish;
            audio.addEventListener('error', failed, { once: true });
            timer = setTimeout(() => {
                finish(false);
                setError('الصوت يحتاج اتصالاً أو نسخة محفوظة. أعيدي المحاولة أو نزّلي الأنشودة عندما يعود الإنترنت.');
            }, 20000);
            if (audio.readyState >= 1) begin();
            else {
                audio.addEventListener('loadedmetadata', begin, { once: true });
                audio.load();
            }
        });
    }

    async function playQueue(indexes, fullSong = false) {
        if (state.recording || state.pendingRecording || state.stoppingRecording) {
            setError('أنهي تسجيلكِ أولاً حتى لا يدخل صوت المغنّي في تسجيلكِ.');
            return;
        }
        stopPlayback();
        preview.pause();
        if (typeof AudioCoordinator !== 'undefined') AudioCoordinator.stopAllForNavigation();
        state.error = '';
        state.playing = true;
        state.turn = false;
        state.fullSong = fullSong;
        const token = playId;
        const phase = progress.phase;
        render(false);
        let success = true;
        try {
            if (fullSong) {
                success = await playSegment(0, 113.774875, token);
            } else {
                for (const index of indexes) {
                    if (token !== playId || !active) return;
                    highlight(index);
                    success = await playSegment(PHRASES[index].start, PHRASES[index].end, token);
                    if (!success) break;
                }
            }
        } catch (error) {
            if (token === playId && active) setError('تعذّر تحميل صوت الأنشودة. تأكدي من الإنترنت أو جهّزي النسخة المحفوظة أولاً.', error);
            success = false;
        }
        if (token !== playId || !active) return;
        state.playing = false;
        state.fullSong = false;
        highlight(-1);
        if (success && !fullSong && phase !== 'recall') state.turn = true;
        render(success && !fullSong);
    }

    function begin(index, review = false, resume = false) {
        if (!Data.validIndex(index)) return;
        stopPlayback();
        stopRecording();
        if (!resume) {
            progress.cursor = index;
            progress.round = review ? 2 : 0;
            progress.phase = review ? 'recall' : 'listen';
            progress.assisted = false;
        }
        state.screen = 'lesson';
        state.turn = false;
        state.showWords = false;
        state.recordedAttempt = false;
        state.error = '';
        state.message = '';
        save();
        render();
    }

    function recordAttempt(recalled) {
        if (state.recordedAttempt) return;
        const at = Date.now();
        const sameDay = progress.records.some(record => record.index === progress.cursor &&
            Math.floor(record.at / Data.DAY) === Math.floor(at / Data.DAY));
        if (!sameDay) progress.records.push({ index: progress.cursor, recalled, assisted: !!progress.assisted, at });
        progress.records = progress.records.slice(-400);
        state.recordedAttempt = true;
        save();
    }

    function completeLesson() {
        stopRecording();
        if (!progress.completed.includes(progress.cursor)) progress.completed.push(progress.cursor);
        progress.phase = 'done';
        save();
        if (typeof app !== 'undefined' && typeof app.completeDailyChallengeFor === 'function') app.completeDailyChallengeFor('songGarden');
        render();
    }

    function syncRecording() {
        if (!recordingCard) return;
        recordingCard.hidden = !recordingBlob;
        const download = recordingCard.querySelector('[data-record-download]');
        if (recordingBlob) {
            download.href = recordingURL;
            download.download = recordFilename;
        }
    }

    function releaseStream() {
        stream?.getTracks().forEach(track => track.stop());
        stream = null;
        clearTimeout(recordingTimer);
    }

    function stopRecording(discard = false) {
        recordingId++;
        if (!state) return;
        state.pendingRecording = false;
        if (recorder) {
            if (discard) {
                recorder.ondataavailable = null;
                recorder.onstop = null;
                recorder.onerror = null;
            } else if (recorder.state !== 'inactive') {
                state.stoppingRecording = true;
            }
            if (recorder.state !== 'inactive') recorder.stop();
        }
        if (discard) recorder = null;
        state.recording = false;
        releaseStream();
    }

    async function toggleRecording() {
        if (state.recording) {
            stopRecording();
            render(false);
            return;
        }
        if (state.pendingRecording || state.stoppingRecording) return;
        if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder !== 'function') {
            state.recordStatus = 'الميكروفون يحتاج متصفحاً يدعم التسجيل ورابط HTTPS. يمكنكِ الغناء والمتابعة دون تسجيل.';
            render(false);
            return;
        }
        stopPlayback();
        preview.pause();
        const token = ++recordingId;
        state.pendingRecording = true;
        state.recordStatus = 'اسمحي للميكروفون فقط إذا رغبتِ في تسجيل صوتكِ.';
        state.error = '';
        render(false);
        try {
            const acquired = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (!active || token !== recordingId) {
                acquired.getTracks().forEach(track => track.stop());
                return;
            }
            stream = acquired;
            const mimeType = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(type => MediaRecorder.isTypeSupported(type));
            const instance = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
            recorder = instance;
            const chunks = [];
            instance.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
            instance.onerror = event => {
                console.warn('Song voice recording failed:', event.error);
                stopRecording(true);
                state.recordStatus = 'توقف التسجيل بسبب مشكلة في الميكروفون. يمكنكِ المحاولة ثانية أو الغناء دون تسجيل.';
                state.stoppingRecording = false;
                if (active) render(false);
            };
            instance.onstop = () => {
                releaseStream();
                recorder = null;
                state.recording = false;
                state.stoppingRecording = false;
                if (!active) return;
                if (!chunks.length) {
                    state.recordStatus = 'لم نحصل على صوت مسجّل. حاولي ثانية وتحقّقي من الميكروفون.';
                    render(false);
                    return;
                }
                if (recordingURL) URL.revokeObjectURL(recordingURL);
                recordingBlob = new Blob(chunks, { type: instance.mimeType || chunks[0].type || 'audio/webm' });
                recordingURL = URL.createObjectURL(recordingBlob);
                recordFilename = `mirna-al-fayhaa-${new Date().toISOString().slice(0, 10)}.${recordingBlob.type.includes('mp4') ? 'm4a' : 'webm'}`;
                preview.src = recordingURL;
                state.recordStatus = 'تسجيلكِ جاهز! اسمعيه، ثم احفظيه أو اختاري إرساله لبابا.';
                render(false);
            };
            instance.start();
            state.pendingRecording = false;
            state.recording = true;
            state.recordStatus = '🔴 نسجّل الآن… غنّي بصوتكِ. لا تحتاجين أن تكوني مثالية.';
            recordingTimer = setTimeout(() => {
                if (!active || instance !== recorder) return;
                stopRecording();
                state.recordStatus = 'وصلنا إلى ٩٠ ثانية، فأوقفنا التسجيل وحضّرناه للاستماع.';
                render(false);
            }, 90000);
            render(false);
        } catch (error) {
            if (!active || token !== recordingId) return;
            releaseStream();
            recorder = null;
            state.pendingRecording = false;
            state.stoppingRecording = false;
            console.warn('Song microphone unavailable:', error);
            state.recordStatus = error.name === 'NotAllowedError'
                ? 'لم يُسمح بالميكروفون. لا مشكلة؛ يمكنكِ الغناء والمتابعة، أو السماح به من إعدادات المتصفح.'
                : 'لم نجد ميكروفوناً جاهزاً. تحقّقي من الجهاز، أو تابعي دون تسجيل.';
            render(false);
        }
    }

    async function share(text, url = '') {
        try {
            if (navigator.share) {
                await navigator.share({ title: 'حديقة ميرنا — الفيحاء', text, ...(url ? { url } : {}) });
            } else if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(url ? `${text}\n${url}` : text);
                state.message = 'نُسخ النص. الصقيه في الرسالة التي تريدين إرسالها.';
            } else {
                state.shareURL = url || text;
                state.message = 'انسخي النص الظاهر وأرسليه في رسالة.';
            }
        } catch (error) {
            if (error.name !== 'AbortError') {
                console.warn('Song sharing failed:', error);
                state.shareURL = url || text;
                state.message = 'تعذّرت المشاركة المباشرة. انسخي النص الظاهر وأرسليه في رسالة.';
            }
        }
        if (active) render(false);
    }

    async function shareRecording() {
        if (!recordingBlob) return;
        preview.pause();
        const file = new File([recordingBlob], recordFilename, { type: recordingBlob.type });
        try {
            if (navigator.canShare?.({ files: [file] }) && navigator.share) {
                await navigator.share({ files: [file], title: 'محاولتي في أنشودة الفيحاء' });
            } else {
                state.message = 'المشاركة الصوتية غير متاحة هنا. اضغطي «حفظ تسجيلي»، ثم أرسلي الملف إلى بابا في تطبيق الرسائل.';
            }
        } catch (error) {
            if (error.name !== 'AbortError') {
                console.warn('Song recording sharing failed:', error);
                state.message = 'تعذّر إرسال التسجيل من المتصفح. احفظي الملف وأرسليه من تطبيق الرسائل.';
            }
        }
        if (active) render(false);
    }

    function registerWorker() {
        if (!workerPromise) {
            workerPromise = navigator.serviceWorker.register(assetURL('songs/song-sw.js'), { scope: assetURL('songs/') })
                .catch(error => { workerPromise = null; throw error; });
        }
        return workerPromise;
    }

    async function saveOffline() {
        if (!window.isSecureContext || !('serviceWorker' in navigator) || !('caches' in window)) {
            setError('حفظ التدريب بلا إنترنت يحتاج رابط HTTPS ومتصفحاً يدعمه. يمكنكِ دائماً تنزيل ملف الصوت من الزر المجاور.');
            return;
        }
        if (!options.standalone) {
            state.message = 'افتحي صفحة الأنشودة الخاصة، ثم اضغطي زر الحفظ هناك.';
            state.shareURL = assetURL('songs/al-fayhaa.html');
            render(false);
            return;
        }
        state.offlineBusy = true;
        state.error = '';
        render(false);
        const token = ++offlineId;
        try {
            const registration = await registerWorker();
            const worker = registration.active || registration.waiting || registration.installing;
            if (!worker) throw new Error('Song worker unavailable');
            if (worker.state !== 'activated') await new Promise((resolve, reject) => {
                const timer = setTimeout(() => { worker.removeEventListener('statechange', changed); reject(new Error('Worker activation timed out')); }, 15000);
                const changed = () => {
                    if (worker.state === 'activated') { clearTimeout(timer); worker.removeEventListener('statechange', changed); resolve(); }
                    else if (worker.state === 'redundant') { clearTimeout(timer); worker.removeEventListener('statechange', changed); reject(new Error('Worker activation failed')); }
                };
                worker.addEventListener('statechange', changed);
                changed();
            });
            await new Promise((resolve, reject) => {
                const channel = new MessageChannel();
                const timer = setTimeout(() => { channel.port1.close(); reject(new Error('Offline save timed out')); }, 45000);
                channel.port1.onmessage = event => {
                    clearTimeout(timer);
                    channel.port1.close();
                    if (event.data?.ok) resolve(); else reject(new Error(event.data?.error || 'Offline save failed'));
                };
                worker.postMessage({ type: 'CACHE_SONG' }, [channel.port2]);
            });
            if (!active || token !== offlineId) return;
            state.offlineReady = true;
            state.message = 'حُفظت صفحة التدريب والصوت. أضيفي هذا الرابط إلى المفضلة وافتحيه في المتصفح نفسه.';
        } catch (error) {
            if (!active || token !== offlineId) return;
            console.warn('Song offline save failed:', error);
            state.error = 'لم يكتمل الحفظ بلا إنترنت. تحقّقي من الاتصال والمساحة ثم أعيدي المحاولة. تنزيل الصوت يبقى متاحاً.';
        }
        if (active && token === offlineId) {
            state.offlineBusy = false;
            render(false);
        }
    }

    async function onClick(event) {
        const control = event.target.closest('[data-sg]');
        if (!control || !container.contains(control) || control.disabled) return;
        const action = control.dataset.sg, value = Number(control.dataset.value);
        if (action === 'exit') { options.onExit?.(); return; }
        if (action === 'home') {
            stopPlayback(); stopRecording(); state.screen = 'home'; state.message = ''; render(); return;
        }
        if (action === 'begin') {
            const next = Data.recommendation(progress);
            begin(next.index, next.review, next.resume);
        } else if (action === 'select') begin(value);
        else if (action === 'listen' && isLesson()) playQueue(progress.phase === 'chain' ? Data.sectionIndexes(progress.cursor) : [progress.cursor]);
        else if (action === 'full') playQueue([], true);
        else if (action === 'stop') { stopPlayback(); state.message = 'توقف الصوت. اضغطي التشغيل عندما تكونين جاهزة.'; render(false); }
        else if (action === 'echo-next' && state.turn && progress.phase === 'listen' && !state.playing) {
            stopRecording();
            state.turn = false;
            progress.round++;
            if (progress.round === 2) { progress.phase = 'recall'; progress.assisted = false; }
            save(); render();
        } else if ((action === 'hint' || action === 'words') && progress.phase === 'recall') {
            progress.assisted = true; save();
            if (action === 'hint') playQueue([progress.cursor]);
            else { state.showWords = true; render(false); }
        } else if (action === 'recall-yes' && progress.phase === 'recall' && !state.playing) {
            stopPlayback();
            stopRecording();
            recordAttempt(true);
            if (Data.sectionIndexes(progress.cursor).length > 1) {
                progress.phase = 'chain'; state.turn = false; save(); render();
            } else completeLesson();
        } else if (action === 'recall-no' && progress.phase === 'recall' && !state.playing) {
            stopRecording();
            recordAttempt(false);
            progress.assisted = true; progress.round = 0; progress.phase = 'listen';
            state.turn = false; state.message = 'نعود إلى الصوت والكلمات. طلب المساعدة خطوة جميلة في التعلّم.';
            save(); render();
        } else if (action === 'chain-done' && progress.phase === 'chain' && state.turn && !state.playing) completeLesson();
        else if (action === 'record') toggleRecording();
        else if (action === 'share-recording') shareRecording();
        else if (action === 'delete-recording') {
            preview.pause(); preview.removeAttribute('src'); preview.load();
            if (recordingURL) URL.revokeObjectURL(recordingURL);
            recordingURL = ''; recordingBlob = null;
            state.recordStatus = 'حُذف التسجيل من هذه الجلسة.'; render(false);
        } else if (action === 'share-link') {
            const url = assetURL('songs/al-fayhaa.html');
            if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) || location.protocol === 'file:') {
                state.shareURL = url;
                state.message = 'هذا رابط محلي لا يفتح في بلد آخر. يجب نشر ملفات التطبيق على موقع HTTPS أولاً، ثم مشاركة رابط الصفحة المنشورة.';
                render(false);
            } else share('تعالي نغنّي الفيحاء، جملة صغيرة في كل مرة 🌸', url);
        } else if (action === 'share-report') {
            const recalled = PHRASES.filter((phrase, index) => progress.records.some(record => record.index === index && record.recalled && !record.assisted)).length;
            share(`محاولات ميرنا في الفيحاء 🌼\nتدرّبت على ${ar(progress.completed.length)} من ${ar(PHRASES.length)} جملة.\nقالت إنها رددت ${ar(recalled)} جملة دون كلمات أو تلميح في محاولة مسجلة بالتقدم.\nهذا تقييم ذاتي وليس تصحيحاً آلياً؛ استمع إلى تسجيلها لتلاحظ الكلمات والترتيب.`);
        } else if (action === 'offline') saveOffline();
    }

    function onVisibility(event) {
        if (!document.hidden && event.type !== 'pagehide') return;
        const wasPlaying = state.playing;
        stopPlayback();
        stopRecording();
        if (wasPlaying) state.message = 'أوقفنا الصوت عند مغادرة الصفحة. أعيدي التشغيل عندما تعودين.';
        render(false);
    }

    function onPreviewPlay() {
        stopPlayback();
        if (state.recording || state.pendingRecording || state.stoppingRecording) {
            preview.pause();
            setError('أنهي تسجيلكِ أولاً قبل الاستماع حتى لا يدخل صوت آخر في التسجيل.');
        }
    }

    function init(target, config = {}) {
        cleanup();
        container = target;
        options = config;
        rootURL = new URL(config.standalone ? '../' : './', location.href);
        state = { screen: 'home', error: '', storageError: '', message: '', turn: false,
            playing: false, fullSong: false, pendingRecording: false, recording: false,
            stoppingRecording: false, recordStatus: '', offlineBusy: false, offlineReady: false };
        progress = Data.blankProgress();
        try {
            const raw = localStorage.getItem(KEY);
            if (raw) progress = Data.cleanProgress(JSON.parse(raw));
        } catch (error) {
            console.warn('Saved song progress could not be read:', error);
            state.storageError = 'تعذّرت قراءة التقدم المحفوظ. نبدأ جلسة جديدة، ويمكنكِ اختيار أي جملة من الخريطة.';
        }
        if (!container) throw new Error('Song garden container is missing');
        container.classList.add('song-garden');
        container.innerHTML = `<div class="sg-shell"><div data-song-ui></div>
            <section class="sg-card sg-player" data-recording-card hidden>
                <h2>🎧 هذا صوتكِ</h2><audio controls preload="metadata" aria-label="الاستماع إلى تسجيلي"></audio>
                <div class="sg-actions"><a class="sg-link" data-record-download>⬇ حفظ تسجيلي</a>
                    ${button('share-recording', '💌 أرسله لبابا')}${button('delete-recording', 'حذف التسجيل')}</div>
                <p class="sg-note">لا يُحفظ هذا الصوت تلقائياً. نزّليه قبل إغلاق الصفحة إذا أردتِ الاحتفاظ به.</p>
            </section></div>`;
        ui = container.querySelector('[data-song-ui]');
        recordingCard = container.querySelector('[data-recording-card]');
        preview = recordingCard.querySelector('audio');
        preview.addEventListener('play', onPreviewPlay);
        audio = new Audio(assetURL('audio/songs/al-fayhaa.m4a'));
        audio.preload = 'metadata';
        active = true;
        container.addEventListener('click', onClick);
        document.addEventListener('visibilitychange', onVisibility);
        window.addEventListener('pagehide', onVisibility);
        render(false);
    }

    function cleanup() {
        active = false;
        offlineId++;
        if (audio) { stopPlayback(); audio.removeAttribute('src'); audio.load(); audio = null; }
        stopRecording(true);
        if (preview) { preview.pause(); preview.removeEventListener('play', onPreviewPlay); preview.removeAttribute('src'); preview.load(); }
        if (recordingURL) URL.revokeObjectURL(recordingURL);
        recordingURL = ''; recordingBlob = null;
        container?.removeEventListener('click', onClick);
        document.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('pagehide', onVisibility);
        container = null; ui = null; preview = null; recordingCard = null;
        workerPromise = null;
    }

    return { init, cleanup };
})();
if (typeof window !== 'undefined') window.SongGarden = SongGarden;
