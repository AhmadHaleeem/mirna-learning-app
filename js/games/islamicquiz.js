// ============================================================
// رحلة ميرنا الإيمانية — Premium Islamic Journey
// Beautiful starfield UI · 3 categories · Streak system
// Gentle wrong-answer modal · Confetti finish
// ============================================================

const IslamicQuiz = {

    // ---- Question Bank (30 questions across 3 categories) ----
    CATEGORIES: [
        {
            id: 'prophets',
            label: 'الأنبياء والرسل',
            icon: '🌟',
            color: '#f1c40f',
            questions: [
                { q: 'مَنِ النَّبِيُّ خَلِيلُ اللهِ؟', icon: '🕋', a: 'إِبْرَاهِيمُ', wrong: ['مُوسَى','عِيسَى'] },
                { q: 'مَنِ النَّبِيُّ كَلِيمُ اللهِ؟', icon: '🏔️', a: 'مُوسَى', wrong: ['يُونُسُ','يُوسُفُ'] },
                { q: 'مَنْ بَنَى سَفِينَةً كَبِيرَةً لِيَنْجُوَ مِنَ الطُّوفَانِ؟', icon: '⛵', a: 'نُوحُ', wrong: ['دَاوُدُ','سُلَيْمَانُ'] },
                { q: 'أَيْنَ وُلِدَ نَبِيُّنَا مُحَمَّدٌ ﷺ؟', icon: '🌴', a: 'مَكَّةُ', wrong: ['الْمَدِينَةُ','الطَّائِفُ'] },
                { q: 'مَنِ النَّبِيُّ الَّذِي كَانَ يُحِبُّهُ الطَّيْرُ وَيُسَبِّحُ مَعَهُ؟', icon: '🐦', a: 'دَاوُدُ', wrong: ['سُلَيْمَانُ','إِدْرِيسُ'] },
                { q: 'مَنِ النَّبِيُّ الَّذِي تَكَلَّمَ فِي الْمَهْدِ؟', icon: '👶', a: 'عِيسَى', wrong: ['يَحْيَى','يُوسُفُ'] },
                { q: 'مَنِ النَّبِيُّ الَّذِي صَبَرَ عَلَى الْمَرَضِ كَثِيرًا؟', icon: '💪', a: 'أَيُّوبُ', wrong: ['يُونُسُ','يُوسُفُ'] },
                { q: 'مَنِ النَّبِيُّ الَّذِي ابْتَلَعَهُ الْحُوتُ؟', icon: '🐋', a: 'يُونُسُ', wrong: ['مُوسَى','نُوحُ'] },
                { q: 'مَنْ هُوَ أَبُو الأَنْبِيَاءِ؟', icon: '🌙', a: 'إِبْرَاهِيمُ', wrong: ['آدَمُ','نُوحُ'] },
                { q: 'مَنْ هُوَ خَاتَمُ الأَنْبِيَاءِ وَالْمُرْسَلِينَ؟', icon: '💎', a: 'مُحَمَّدٌ ﷺ', wrong: ['عِيسَى','مُوسَى'] },
            ]
        },
        {
            id: 'quran',
            label: 'القرآن الكريم',
            icon: '📖',
            color: '#00b894',
            questions: [
                { q: 'مَا هِيَ أَطْوَلُ سُورَةٍ فِي الْقُرْآنِ؟', icon: '📖', a: 'الْبَقَرَةُ', wrong: ['النِّسَاءُ','يَاسِين'] },
                { q: 'مَا هِيَ أَقْصَرُ سُورَةٍ فِي الْقُرْآنِ؟', icon: '✨', a: 'الْكَوْثَرُ', wrong: ['الإِخْلَاصُ','النَّاسُ'] },
                { q: 'مَا هِيَ أُمُّ الْكِتَابِ؟', icon: '📗', a: 'الْفَاتِحَةُ', wrong: ['الْبَقَرَةُ','الْكَهْفُ'] },
                { q: 'كَمْ عَدَدُ سُوَرِ الْقُرْآنِ الْكَرِيمِ؟', icon: '📚', a: '١١٤', wrong: ['١٢٠','١٠٠'] },
                { q: 'مَا الْبِسْمَلَةُ؟', icon: '🌿', a: 'بِسْمِ اللهِ الرَّحْمَنِ الرَّحِيمِ', wrong: ['الْحَمْدُ للهِ','سُبْحَانَ اللهِ'] },
                { q: 'مَاذَا نُسَمِّي مَنْ يَحْفَظُ الْقُرْآنَ كَامِلاً؟', icon: '🏆', a: 'حَافِظٌ', wrong: ['قَارِئٌ','عَالِمٌ'] },
                { q: 'أَيُّ سُورَةٍ تُقْرَأُ كُلَّ جُمُعَةٍ؟', icon: '🕌', a: 'الْكَهْفُ', wrong: ['يَاسِين','الرَّحْمَنُ'] },
                { q: 'فِي أَيِّ شَهْرٍ أُنْزِلَ الْقُرْآنُ؟', icon: '🌙', a: 'رَمَضَانُ', wrong: ['شَعْبَانُ','مُحَرَّمُ'] },
            ]
        },
        {
            id: 'deen',
            label: 'أركان الإسلام',
            icon: '🕌',
            color: '#a29bfe',
            questions: [
                { q: 'مَا دِينُنَا الحَقُّ؟', icon: '🕌', a: 'الإِسْلَامُ', wrong: ['الْمَسِيحِيَّةُ','الْيَهُودِيَّةُ'] },
                { q: 'مَنْ خَلَقَ الكَوْنَ وَكُلَّ شَيْءٍ؟', icon: '🌍', a: 'اللهُ', wrong: ['النَّاسُ','الطَّبِيعَةُ'] },
                { q: 'مَا كِتَابُنَا الْمُقَدَّسُ؟', icon: '📗', a: 'الْقُرْآنُ', wrong: ['الإِنْجِيلُ','التَّوْرَاةُ'] },
                { q: 'كَمْ صَلَاةً نُصَلِّي فِي الْيَوْمِ؟', icon: '🤲', a: 'خَمْسُ صَلَوَاتٍ', wrong: ['ثَلَاثُ صَلَوَاتٍ','أَرْبَعُ صَلَوَاتٍ'] },
                { q: 'مَا هُوَ الرُّكْنُ الثَّانِي مِنَ الإِسْلَامِ؟', icon: '🙏', a: 'الصَّلَاةُ', wrong: ['الزَّكَاةُ','الصَّوْمُ'] },
                { q: 'فِي أَيِّ شَهْرٍ نَصُومُ؟', icon: '🌙', a: 'رَمَضَانُ', wrong: ['شَوَّالُ','ذُو الْحِجَّةِ'] },
                { q: 'مَا هِيَ قِبْلَةُ الْمُسْلِمِينَ؟', icon: '🕋', a: 'الْكَعْبَةُ الْمُشَرَّفَةُ', wrong: ['الْمَدِينَةُ','الأَقْصَى'] },
                { q: 'مَاذَا نَقُولُ قَبْلَ الطَّعَامِ؟', icon: '🍽️', a: 'بِسْمِ اللهِ', wrong: ['الْحَمْدُ للهِ','مَاشَاءَ اللهُ'] },
                { q: 'كَمْ مَرَّةً نَحُجُّ فِي الْعُمُرِ؟', icon: '🕋', a: 'مَرَّةً وَاحِدَةً', wrong: ['مَرَّتَيْنِ','ثَلَاثَ مَرَّاتٍ'] },
                { q: 'مَاذَا نَقُولُ عِنْدَ الْعُطَاسِ؟', icon: '🤧', a: 'الْحَمْدُ للهِ', wrong: ['سُبْحَانَ اللهِ','بِسْمِ اللهِ'] },
            ]
        },
    ],

    // ---- State ----
    container:     null,
    catIdx:        0,
    qIdx:          0,
    score:         0,
    streak:        0,
    wrongCount:    0,
    shuffledQs:    [],
    _timers:       [],
    _active:       false,

    _schedule: (fn, ms) => {
        const id = setTimeout(() => {
            IslamicQuiz._timers = IslamicQuiz._timers.filter(t => t !== id);
            if (!IslamicQuiz._active) return;
            fn();
        }, ms);
        IslamicQuiz._timers.push(id);
        return id;
    },

    _clearTimers: () => {
        IslamicQuiz._timers.forEach(id => clearTimeout(id));
        IslamicQuiz._timers = [];
    },

    cleanup: () => {
        IslamicQuiz._active = false;
        IslamicQuiz._clearTimers();
        if (typeof Utils !== 'undefined' && typeof Utils.stopSpeech === 'function') {
            Utils.stopSpeech();
        } else if ('speechSynthesis' in window) {
            try { window.speechSynthesis.cancel(); } catch (e) {}
        }
        document.querySelectorAll('.is-streak-toast').forEach(el => el.remove());
    },

    // ============================================================
    init: () => {
        IslamicQuiz.cleanup();
        IslamicQuiz._active   = true;
        IslamicQuiz.container = document.getElementById('view-islamic-quiz');
        IslamicQuiz.score     = 0;
        IslamicQuiz.streak    = 0;
        IslamicQuiz.wrongCount = 0;
        IslamicQuiz.renderCategorySelector();
    },

    // ============================================================
    //  CATEGORY SELECTOR
    // ============================================================
    renderCategorySelector: () => {
        IslamicQuiz._clearTimers();
        IslamicQuiz.container.innerHTML = `
            <div class="is-ornament">☪ ✦ بِسْمِ اللهِ ✦ ☪</div>

            <div class="is-hud">
                <button class="is-back-btn" onclick="app.exitIslamicQuiz()">🔙 العودة</button>
            </div>

            <div class="is-game-area" style="text-align:center; padding-top:10px;">
                <div style="font-size:1.8rem;font-weight:900;color:rgba(255,255,255,0.9);margin-bottom:8px;">
                    رحلة ميرنا الإيمانية
                </div>
                <div style="font-size:1rem;color:rgba(255,255,255,0.5);margin-bottom:28px;">
                    اختاري فئة لتبدأي رحلتك!
                </div>

                <div style="display:flex;flex-direction:column;gap:14px;">
                    ${IslamicQuiz.CATEGORIES.map((cat, i) => `
                        <div onclick="IslamicQuiz.startCategory(${i})" style="
                            background: rgba(255,255,255,0.07);
                            backdrop-filter: blur(10px);
                            border: 2px solid rgba(255,255,255,0.15);
                            border-radius: 22px;
                            padding: 20px 24px;
                            display: flex;
                            align-items: center;
                            gap: 16px;
                            cursor: pointer;
                            transition: all 0.25s;
                            text-align: right;
                            direction: rtl;
                            animation: isOptIn 0.4s ${i * 0.1}s both;
                        " onmouseover="this.style.background='rgba(255,255,255,0.14)';this.style.transform='translateX(-4px)'"
                           onmouseout="this.style.background='rgba(255,255,255,0.07)';this.style.transform=''">
                            <div style="font-size:2.8rem;">${cat.icon}</div>
                            <div>
                                <div style="font-size:1.4rem;font-weight:900;color:${cat.color};">${cat.label}</div>
                                            <div style="font-size:0.85rem;color:rgba(255,255,255,0.45);margin-top:2px;">${cat.questions.length} سؤال</div>
                            </div>
                            <div style="margin-right:auto;font-size:1.4rem;color:rgba(255,255,255,0.3);">▶</div>
                        </div>
                    `).join('')}
                </div>

                ${IslamicQuiz.score > 0 ? `
                    <div style="margin-top:20px;font-size:1rem;color:rgba(255,255,255,0.5);">
                        ⭐ مجموع نقاطك: ${IslamicQuiz.score}
                    </div>
                ` : ''}
            </div>
        `;
    },

    startCategory: (catIdx) => {
        IslamicQuiz._clearTimers();
        IslamicQuiz.catIdx  = catIdx;
        IslamicQuiz.qIdx    = 0;
        IslamicQuiz.wrongCount = 0;
        IslamicQuiz.shuffledQs = [...IslamicQuiz.CATEGORIES[catIdx].questions]
            .sort(() => Math.random() - 0.5);
        IslamicQuiz.renderQuizUI();
        IslamicQuiz.loadQuestion();
    },

    // ============================================================
    //  QUIZ UI SHELL
    // ============================================================
    renderQuizUI: () => {
        const cat = IslamicQuiz.CATEGORIES[IslamicQuiz.catIdx];
        IslamicQuiz.container.innerHTML = `
            <div class="is-ornament">☪ ✦ ${cat.label} ✦ ☪</div>

            <div class="is-hud">
                <button class="is-back-btn" onclick="IslamicQuiz.renderCategorySelector()">🔙 فئة أخرى</button>
                <div class="is-progress-wrap">
                    <div class="is-progress-track">
                        <div class="is-progress-fill" id="is-progress" style="width:0%;"></div>
                    </div>
                    <div class="is-progress-label" id="is-progress-label">سؤال ١ من ${IslamicQuiz.shuffledQs.length}</div>
                </div>
                <div class="is-score-badge">⭐ <span id="is-score">0</span></div>
            </div>

            <div class="is-game-area" id="is-game-area"></div>

            <!-- Gentle wrong modal -->
            <div class="is-gentle-modal hidden" id="is-modal">
                <div class="is-gentle-modal-box">
                    <div class="is-modal-emoji">😊</div>
                    <div class="is-modal-title">حاولي مرة أخرى!</div>
                    <div class="is-modal-msg">لا بأس، التَّعَلُّمُ يحتاج للمحاولة.</div>
                    <div class="is-modal-correct-label">الإجابة الصحيحة:</div>
                    <div class="is-modal-correct-word" id="is-modal-correct"></div>
                    <button class="is-action-btn" onclick="IslamicQuiz.hideModal()">مستعدة! ✨</button>
                </div>
            </div>
        `;
    },

    // ============================================================
    //  LOAD QUESTION
    // ============================================================
    loadQuestion: () => {
        const cat = IslamicQuiz.CATEGORIES[IslamicQuiz.catIdx];
        if (IslamicQuiz.qIdx >= IslamicQuiz.shuffledQs.length) {
            IslamicQuiz.showFinish();
            return;
        }

        const total = IslamicQuiz.shuffledQs.length;
        const pct   = (IslamicQuiz.qIdx / total) * 100;

        const prog  = document.getElementById('is-progress');
        const label = document.getElementById('is-progress-label');
        const scoreEl = document.getElementById('is-score');
        if (prog)  prog.style.width  = pct + '%';
        if (label) label.textContent = `سؤال ${IslamicQuiz.toAr(IslamicQuiz.qIdx + 1)} من ${IslamicQuiz.toAr(total)}`;
        if (scoreEl) scoreEl.textContent = IslamicQuiz.score;

        const qData   = IslamicQuiz.shuffledQs[IslamicQuiz.qIdx];
        const options = [qData.a, ...qData.wrong].sort(() => Math.random() - 0.5);

        const area = document.getElementById('is-game-area');
        if (!area) return;

        area.innerHTML = `
            <div class="is-category-pill">${cat.icon} ${cat.label}</div>

            <div class="is-question-card">
                <span class="is-q-icon">${qData.icon}</span>
                <div class="is-q-text">${qData.q}</div>
                <button class="is-speak-btn" onclick="IslamicQuiz.speak('${qData.q.replace(/'/g,"\\'")}')">🔊</button>
            </div>

            <div class="is-options-grid" id="is-opts">
                ${options.map(opt => `
                    <button class="is-option-btn"
                        onclick="IslamicQuiz.answer(this,'${opt.replace(/'/g,"\\'")}','${qData.a.replace(/'/g,"\\'")}')">
                        ${opt}
                    </button>
                `).join('')}
            </div>
        `;

        // Auto-speak question
        IslamicQuiz._schedule(() => IslamicQuiz.speak(qData.q), 400);
    },

    // ============================================================
    //  ANSWER
    // ============================================================
    answer: (btn, chosen, correct) => {
        document.querySelectorAll('.is-option-btn').forEach(b => b.disabled = true);

        if (chosen === correct) {
            btn.classList.add('correct');
            IslamicQuiz.streak++;
            IslamicQuiz.score += (IslamicQuiz.streak >= 3 ? 20 : 10); // streak bonus
            Utils.playSound('correct-sound');

            const toastMsg = IslamicQuiz.streak >= 5 ? `🔥 ${IslamicQuiz.toAr(IslamicQuiz.streak)} إجابات صح!`
                           : IslamicQuiz.streak >= 3 ? '💫 سلسلة رائعة!'
                           : '✅ إجابة صحيحة!';
            IslamicQuiz.showToast(toastMsg);

            // Update score display
            const se = document.getElementById('is-score');
            if (se) se.textContent = IslamicQuiz.score;

            IslamicQuiz._schedule(() => {
                IslamicQuiz.qIdx++;
                IslamicQuiz.loadQuestion();
            }, 1100);

        } else {
            btn.classList.add('wrong');
            IslamicQuiz.streak    = 0;
            IslamicQuiz.wrongCount++;
            Utils.playSound('wrong-sound');

            // Show correct answer highlight
            document.querySelectorAll('.is-option-btn').forEach(b => {
                if (b.textContent.trim() === correct) b.classList.add('correct');
            });

            // Show gentle modal after delay
            IslamicQuiz._schedule(() => {
                const el = document.getElementById('is-modal-correct');
                if (el) el.textContent = correct;
                const modal = document.getElementById('is-modal');
                if (modal) modal.classList.remove('hidden');
            }, 1000);
        }
    },

    hideModal: () => {
        const modal = document.getElementById('is-modal');
        if (modal) modal.classList.add('hidden');
        IslamicQuiz.qIdx++;
        IslamicQuiz.loadQuestion();
    },

    // ============================================================
    //  FINISH SCREEN
    // ============================================================
    showFinish: () => {
        const total = IslamicQuiz.shuffledQs.length;
        const correct = total - IslamicQuiz.wrongCount;
        const stars   = IslamicQuiz.wrongCount === 0 ? 3
                      : IslamicQuiz.wrongCount <= 2  ? 2 : 1;

        // Update progress to 100%
        const prog = document.getElementById('is-progress');
        if (prog) prog.style.width = '100%';

        Utils.triggerConfetti();
        Utils.playSound('correct-sound');
        if (window.app?.addReward) app.addReward(stars * 10, stars * 30);

        const area = document.getElementById('is-game-area');
        if (!area) return;
        area.innerHTML = `
            <div class="is-finish-card">
                <div style="font-size:5rem;animation:isIconBounce 0.8s ease;">🕌</div>
                <div class="is-finish-title">ما شاء الله!</div>
                <div class="is-finish-stars">${'⭐'.repeat(stars)}</div>
                <div class="is-finish-msg">
                    أجبتِ على ${IslamicQuiz.toAr(correct)} من ${IslamicQuiz.toAr(total)} سؤال بشكل صحيح<br>
                    ⭐ مجموع نقاطك: ${IslamicQuiz.score}
                </div>
                <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
                    <button class="is-action-btn" onclick="IslamicQuiz.startCategory(${IslamicQuiz.catIdx})">🔄 العب مجدداً</button>
                    <button class="is-action-btn ghost" onclick="IslamicQuiz.renderCategorySelector()">📋 فئة أخرى</button>
                </div>
            </div>
        `;
    },

    // ============================================================
    //  UTILITIES
    // ============================================================
    speak: (text) => {
        const clean = text.replace(/[^\u0600-\u06FF\u0020-\u007E\s]/g, '');
        if (typeof Utils !== 'undefined' && typeof Utils.speakArabic === 'function') {
            Utils.speakArabic(clean, { rate: 0.82, pitch: 1.1 });
            return;
        }
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        const utt   = new SpeechSynthesisUtterance(clean);
        utt.lang = 'ar-SA'; utt.rate = 0.8; utt.pitch = 1.1;
        window.speechSynthesis.speak(utt);
    },

    showToast: (msg) => {
        const t = document.createElement('div');
        t.className = 'is-streak-toast';
        t.textContent = msg;
        document.body.appendChild(t);
        IslamicQuiz._schedule(() => t.remove(), 2100);
    },

    toAr: (n) => {
        const m = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
        return String(n).split('').map(d => m[parseInt(d)] ?? d).join('');
    },
};
