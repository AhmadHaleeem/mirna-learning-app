// ============================================================
// تحدي الإملاء — Premium Spelling Bee
// Tap Arabic letter buttons to spell the word letter by letter.
// 3 lives | Hint button | Sparkle on correct | Shake on wrong
// ============================================================

const SpellingBee = {
    container:    null,
    challenge:    null,
    targetWord:   '',   // text without harakat (what to spell)
    displayWord:  '',   // word with harakat (shown in hint)
    letters:      [],   // Array.from(targetWord)
    currentSlot:  0,
    lives:        3,
    score:        0,
    wrongCount:   0,

    // ---- Emoji map ----
    EMOJIS: {
        'قطة':'🐱','شمس':'☀️','كلب':'🐶','مدرسة':'🏫','كتاب':'📚',
        'عصفور':'🐦','سيارة':'🚗','أصدقاء':'👫','مستقبل':'🔮','استيقظ':'⏰',
        'قمر':'🌙','بحر':'🌊','ورده':'🌹','ورد':'🌹','تفاحه':'🍎',
        'حقيبه':'🎒','مفتاح':'🔑','نافذه':'🪟','سرير':'🛏️','طبيب':'👨‍⚕️',
        'طائره':'✈️','حاسوب':'💻','رياضه':'⚽','مكتبه':'📖','ممرضه':'👩‍⚕️',
        'عائله':'👨‍👩‍👧','نجم':'⭐','جبل':'🏔️','شجره':'🌳','زهره':'🌸',
        'سماء':'🌤️','ارض':'🌍','طائر':'🦜','سمكه':'🐟','بقره':'🐄',
        'حصان':'🐴','مكتب':'🖊️','كتاب':'📖','قلم':'✏️','قصه':'📕',
        'معلم':'👨‍🏫','تلميذ':'🎒','تفاحه':'🍎','برتقال':'🍊','دراجه':'🚲',
        'قطار':'🚂','سفينه':'🚢','هاتف':'📱','مدينه':'🏙️','حديقه':'🌳',
        'مستشفي':'🏥','اصدقاء':'👫','تلفاز':'📺','مسؤوليه':'💪',
    },

    ARABIC_POOL: ['ا','ب','ت','ث','ج','ح','خ','د','ذ','ر','ز','س','ش','ص',
                  'ض','ط','ظ','ع','غ','ف','ق','ك','ل','م','ن','ه','و','ي',
                  'ة','ء','أ','إ','ى','ئ','ؤ'],

    // ============================================================
    init: (containerEl, challengeData) => {
        SpellingBee.container   = containerEl;
        SpellingBee.challenge   = challengeData;
        SpellingBee.targetWord  = challengeData.text;
        SpellingBee.displayWord = challengeData.word;
        SpellingBee.letters     = Array.from(challengeData.text);
        SpellingBee.currentSlot = 0;
        SpellingBee.lives       = 3;
        SpellingBee.score       = 0;
        SpellingBee.wrongCount  = 0;

        // Route to appropriate mode
        if (challengeData.dictation) {
            SpellingBee.renderDictation();
        } else if (challengeData.context) {
            SpellingBee.renderContext();
        } else {
            SpellingBee.render();
            setTimeout(() => SpellingBee.playWord(), 700);
        }
    },

    // ============================================================
    render: () => {
        const ch      = SpellingBee.challenge;
        const emoji   = SpellingBee.EMOJIS[ch.text] || '✨';
        const wordArr = Array.from(SpellingBee.targetWord);

        // Build button pool: word letters + distractors
        const distractors = SpellingBee.ARABIC_POOL
            .filter(l => !wordArr.includes(l))
            .sort(() => Math.random() - 0.5)
            .slice(0, Math.min(5, 14 - wordArr.length));
        const buttonLetters = [...wordArr, ...distractors].sort(() => Math.random() - 0.5);

        SpellingBee.container.innerHTML = `
            <div class="spelling-shell" id="spelling-shell">

                <!-- HUD -->
                <div class="sp-hud">
                    <div id="sp-lives">❤️❤️❤️</div>
                    <div class="sp-score" id="sp-score">⭐ 0</div>
                    <button class="sp-sound-btn" onclick="SpellingBee.playWord()" title="استمعي للكلمة">🔊</button>
                </div>

                <!-- Hint card: emoji + harakated word + hint text -->
                <div class="sp-hint-card">
                    <div class="sp-hint-emoji">${emoji}</div>
                    <div class="sp-hint-body">
                        <div class="sp-harakated-word">${ch.word}</div>
                        <div class="sp-hint-text">💡 ${ch.hint}</div>
                    </div>
                </div>

                <!-- Letter slots -->
                <div class="sp-slots" id="sp-slots">
                    ${wordArr.map((_, i) => `
                        <div class="sp-slot ${i === 0 ? 'active-slot' : ''}" id="sp-slot-${i}"></div>
                    `).join('')}
                </div>

                <!-- Action buttons -->
                <div class="sp-actions-row">
                    <button class="sp-hint-btn" onclick="SpellingBee.useHint()">💡 مساعدة</button>
                    <button class="sp-clear-btn" onclick="SpellingBee.resetGame()">↩ مسح الكل</button>
                </div>

                <!-- Letter keyboard -->
                <div class="sp-letter-buttons" id="sp-letter-buttons">
                    ${buttonLetters.map(l =>
                        `<button class="sp-letter-btn" data-letter="${l}" onclick="SpellingBee.tapLetter(this)">${l}</button>`
                    ).join('')}
                </div>

            </div>
        `;
    },

    // ============================================================
    tapLetter: (btn) => {
        if (btn.classList.contains('used')) return;
        if (SpellingBee.currentSlot >= SpellingBee.letters.length) return;

        const letter   = btn.dataset.letter;
        const expected = SpellingBee.letters[SpellingBee.currentSlot];

        if (letter === expected) {
            // ✅ Correct!
            btn.classList.add('used', 'correct-flash');
            setTimeout(() => btn.classList.remove('correct-flash'), 300);

            const slot = document.getElementById(`sp-slot-${SpellingBee.currentSlot}`);
            if (slot) {
                slot.textContent = letter;
                slot.classList.remove('active-slot');
                slot.classList.add('filled');
                SpellingBee.spawnSparkles(slot);
            }

            SpellingBee.currentSlot++;
            SpellingBee.score += 15;

            // Activate next slot
            const nextSlot = document.getElementById(`sp-slot-${SpellingBee.currentSlot}`);
            if (nextSlot) nextSlot.classList.add('active-slot');

            const scoreEl = document.getElementById('sp-score');
            if (scoreEl) scoreEl.textContent = `⭐ ${SpellingBee.score}`;

            if (SpellingBee.currentSlot >= SpellingBee.letters.length) {
                setTimeout(SpellingBee.win, 700);
            }

        } else {
            // ❌ Wrong!
            SpellingBee.wrongCount++;
            SpellingBee.lives = Math.max(0, SpellingBee.lives - 1);

            btn.classList.add('wrong-flash');
            setTimeout(() => btn.classList.remove('wrong-flash'), 400);

            const slot = document.getElementById(`sp-slot-${SpellingBee.currentSlot}`);
            if (slot) {
                slot.classList.add('error');
                setTimeout(() => slot.classList.remove('error'), 500);
            }

            SpellingBee.updateLives();
            if (SpellingBee.lives <= 0) setTimeout(SpellingBee.gameOver, 600);
        }
    },

    // ============================================================
    useHint: () => {
        if (SpellingBee.lives <= 0 || SpellingBee.currentSlot >= SpellingBee.letters.length) return;
        const expected = SpellingBee.letters[SpellingBee.currentSlot];

        // Find first unused button with the correct letter and flash it
        let found = false;
        document.querySelectorAll('.sp-letter-btn:not(.used)').forEach(btn => {
            if (!found && btn.dataset.letter === expected) {
                found = true;
                btn.style.background    = 'linear-gradient(135deg, #fdcb6e, #e17055)';
                btn.style.color         = 'white';
                btn.style.borderColor   = '#e17055';
                btn.style.transform     = 'scale(1.25)';
                btn.style.zIndex        = '10';
                btn.style.boxShadow     = '0 0 0 4px rgba(253,203,110,0.4), 0 4px 0 #b86a2d';
                setTimeout(() => {
                    btn.style.background  = '';
                    btn.style.color       = '';
                    btn.style.borderColor = '';
                    btn.style.transform   = '';
                    btn.style.zIndex      = '';
                    btn.style.boxShadow   = '';
                }, 2200);
            }
        });

        SpellingBee.lives--;
        SpellingBee.updateLives();
        if (SpellingBee.lives <= 0) setTimeout(SpellingBee.gameOver, 2500);
    },

    // ============================================================
    resetGame: () => {
        SpellingBee.currentSlot = 0;
        SpellingBee.lives       = 3;
        SpellingBee.wrongCount  = 0;
        SpellingBee.score       = 0;

        Array.from(SpellingBee.targetWord).forEach((_, i) => {
            const slot = document.getElementById(`sp-slot-${i}`);
            if (slot) {
                slot.textContent = '';
                slot.className   = `sp-slot ${i === 0 ? 'active-slot' : ''}`;
            }
        });

        document.querySelectorAll('.sp-letter-btn').forEach(btn => {
            btn.className = 'sp-letter-btn';
            btn.style = '';
        });

        const scoreEl = document.getElementById('sp-score');
        if (scoreEl) scoreEl.textContent = '⭐ 0';
        SpellingBee.updateLives();
    },

    // ============================================================
    updateLives: () => {
        const el = document.getElementById('sp-lives');
        if (el) {
            const full  = '❤️'.repeat(Math.max(0, SpellingBee.lives));
            const empty = '🖤'.repeat(Math.max(0, 3 - SpellingBee.lives));
            el.innerHTML = full + empty;
        }
    },

    // ============================================================
    spawnSparkles: (elem) => {
        const shell = document.getElementById('spelling-shell');
        if (!shell || !elem) return;
        const rect      = elem.getBoundingClientRect();
        const shellRect = shell.getBoundingClientRect();
        const cx = rect.left - shellRect.left + rect.width  / 2;
        const cy = rect.top  - shellRect.top  + rect.height / 2;
        const colors = ['#a29bfe','#fd79a8','#55efc4','#fdcb6e','#74b9ff'];

        for (let i = 0; i < 12; i++) {
            const p = document.createElement('div');
            p.className  = 'sp-sparkle';
            const size   = Math.random() * 9 + 4;
            const angle  = (Math.random() * Math.PI * 2);
            const dist   = Math.random() * 48 + 16;
            p.style.cssText = `
                width:${size}px; height:${size}px;
                background:${colors[i % colors.length]};
                left:${cx}px; top:${cy}px;
                --dx:${(Math.cos(angle) * dist).toFixed(1)}px;
                --dy:${(Math.sin(angle) * dist).toFixed(1)}px;
            `;
            shell.appendChild(p);
            setTimeout(() => p.remove(), 720);
        }
    },

    // ============================================================
    win: () => {
        const stars = SpellingBee.wrongCount === 0 ? 3
                    : SpellingBee.wrongCount <= 2  ? 2 : 1;
        Utils.triggerConfetti();
        Utils.playSound('correct-sound');

        const shell = document.getElementById('spelling-shell');
        if (!shell) return;

        const win = document.createElement('div');
        win.className = 'sp-win-screen';
        win.innerHTML = `
            <div style="font-size:5rem; animation: iconBounce 0.8s ease infinite;">🎉</div>
            <div style="font-size:2rem; font-weight:900; color:#1a8a4a; font-family:'Cairo',sans-serif;">إملاء ممتاز!</div>
            <div style="font-size:3rem; font-weight:900; color:#2c3e50; direction:rtl; letter-spacing:5px; font-family:'Cairo',sans-serif;">${SpellingBee.challenge.word}</div>
            <div style="font-size:2.8rem; letter-spacing:5px;">${'⭐'.repeat(stars)}</div>
            <div style="font-size:1.1rem; color:#555; font-family:'Cairo',sans-serif;">⭐ ${SpellingBee.score} نقطة</div>
            <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
                <button class="sp-action-btn" onclick="app.challengeCompleted(${stars}, ${SpellingBee.score * 2})">
                    التالي ➡️
                </button>
                <button class="sp-action-btn secondary" onclick="SpellingBee.init(SpellingBee.container, SpellingBee.challenge)">
                    🔄 مرة أخرى
                </button>
            </div>
        `;
        shell.appendChild(win);
    },

    // ============================================================
    gameOver: () => {
        const shell = document.getElementById('spelling-shell');
        if (!shell) return;
        Utils.playSound('wrong-sound');

        const over = document.createElement('div');
        over.className = 'sp-over-screen';
        over.innerHTML = `
            <div style="font-size:4rem;">😔</div>
            <div style="font-size:1.9rem; font-weight:900; color:#c0392b; font-family:'Cairo',sans-serif;">انتهت الحياة!</div>
            <div style="font-size:1.1rem; color:#777; font-family:'Cairo',sans-serif;">الكلمة الصحيحة هي:</div>
            <div class="sp-word-reveal" id="sp-word-reveal"></div>
            <div style="font-size:1.8rem; font-weight:900; color:#5a3fc0; direction:rtl; font-family:'Cairo',sans-serif;">${SpellingBee.challenge.word}</div>
            <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center; margin-top:6px;">
                <button class="sp-action-btn" onclick="SpellingBee.init(SpellingBee.container, SpellingBee.challenge)">🔄 مرة أخرى</button>
                <button class="sp-action-btn secondary" onclick="app.goToMap()">📋 الخريطة</button>
            </div>
        `;
        shell.appendChild(over);

        // Animate letter reveal
        const revealEl = document.getElementById('sp-word-reveal');
        if (revealEl) {
            Array.from(SpellingBee.challenge.text).forEach((letter, i) => {
                const div = document.createElement('div');
                div.className = 'sp-word-reveal-letter';
                div.style.animationDelay = `${i * 0.1}s`;
                div.textContent = letter;
                revealEl.appendChild(div);
            });
        }
    },

    // ============================================================
    playWord: () => {
        const text = SpellingBee.challenge.word || SpellingBee.challenge.text;
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utt = new SpeechSynthesisUtterance(text);
            utt.lang  = 'ar-SA';
            utt.rate  = 0.7;
            utt.pitch = 1.1;
            window.speechSynthesis.speak(utt);
        }
    },

    // ============================================================
    // DICTATION MODE (levels 36-40)
    // ============================================================
    renderDictation: () => {
        const ch = SpellingBee.challenge;
        SpellingBee.container.innerHTML = `
            <div class="spelling-shell" id="spelling-shell">
                <div class="sp-hud">
                    <div class="sp-level-badge" style="background:linear-gradient(135deg,#e17055,#fab1a0);color:white;padding:6px 16px;border-radius:50px;font-weight:800;">${ch.title}</div>
                    <button class="sp-sound-btn" onclick="SpellingBee.playWord()" title="استمعي للجملة">🔊</button>
                </div>

                <div class="sp-hint-card" style="background:linear-gradient(135deg,#fff5f0,#ffe8df);border:2px solid rgba(225,112,85,0.3);">
                    <div class="sp-hint-emoji">✍️</div>
                    <div class="sp-hint-body">
                        <div class="sp-harakated-word" style="font-size:1.1rem;">إملاء جملي</div>
                        <div class="sp-hint-text">💡 استمعي للجملة ثم اكتبيها بالتشكيل المناسب</div>
                    </div>
                </div>

                <div style="width:100%;max-width:520px;text-align:center;">
                    <button class="lq-audio-btn" style="margin:0 auto 12px;" onclick="SpellingBee.playWord()">🔊</button>
                    <div style="font-size:0.9rem;color:#888;margin-bottom:14px;">اضغطي للاستماع أكثر من مرة</div>
                    <textarea id="sp-dict-input" rows="3"
                        style="width:100%;padding:14px;border-radius:16px;border:2.5px solid #fab1a0;font-family:'Cairo',sans-serif;font-size:1.2rem;text-align:center;direction:rtl;outline:none;resize:none;background:white;color:#2d3436;"
                        placeholder="اكتبي الجملة هنا..."></textarea>
                    <button onclick="SpellingBee.checkDictation()"
                        style="margin-top:14px;padding:14px 40px;border-radius:50px;border:none;background:linear-gradient(135deg,#e17055,#fab1a0);color:white;font-family:'Cairo',sans-serif;font-size:1.1rem;font-weight:800;cursor:pointer;box-shadow:0 6px 20px rgba(225,112,85,0.3);">
                        ✔ تحقق
                    </button>
                </div>

                <div id="sp-dict-feedback" style="width:100%;max-width:520px;margin-top:14px;"></div>
            </div>
        `;

        // Auto-play on open
        setTimeout(() => SpellingBee.playWord(), 600);
    },

    checkDictation: () => {
        const ch    = SpellingBee.challenge;
        const input = document.getElementById('sp-dict-input');
        const fb    = document.getElementById('sp-dict-feedback');
        if (!input || !input.value.trim()) return;
        input.disabled = true;

        const typed   = SpellingBee.normalizeDictation(input.value.trim());
        const answer  = SpellingBee.normalizeDictation(ch.text);
        const sim     = SpellingBee.dictationSimilarity(typed, answer);
        const correct = sim >= 0.70;

        if (fb) {
            if (correct) {
                fb.innerHTML = `
                    <div style="background:#d4f8dc;border:2px solid #2ecc71;border-radius:16px;padding:14px;color:#27ae60;font-weight:700;">
                        🌟 رائعة! كتبتِ الجملة بشكل صحيح! (${Math.round(sim * 100)}٪)
                    </div>
                    <div style="text-align:center;margin-top:14px;">
                        <button onclick="app.challengeCompleted(3, 60)"
                            style="padding:12px 32px;border-radius:50px;border:none;background:linear-gradient(135deg,#6c5ce7,#a29bfe);color:white;font-family:'Cairo',sans-serif;font-size:1rem;font-weight:800;cursor:pointer;">
                            التالي ←
                        </button>
                    </div>`;
                Utils.playSound('correct-sound');
                Utils.triggerConfetti();
            } else {
                fb.innerHTML = `
                    <div style="background:#ffeaa7;border:2px solid #fdcb6e;border-radius:16px;padding:14px;color:#d35400;font-weight:700;">
                        💡 الجملة الصحيحة: <strong>${ch.word}</strong>
                    </div>
                    <div style="text-align:center;margin-top:14px;">
                        <button onclick="SpellingBee.renderDictation()"
                            style="padding:12px 28px;border-radius:50px;border:none;background:linear-gradient(135deg,#e17055,#fab1a0);color:white;font-family:'Cairo',sans-serif;font-size:1rem;font-weight:800;cursor:pointer;">
                            🔄 حاولي مجدداً
                        </button>
                        <button onclick="app.challengeCompleted(1, 15)"
                            style="margin-right:10px;padding:12px 28px;border-radius:50px;border:2px solid #e17055;background:transparent;color:#e17055;font-family:'Cairo',sans-serif;font-size:1rem;font-weight:800;cursor:pointer;">
                            التالي ←
                        </button>
                    </div>`;
                Utils.playSound('wrong-sound');
            }
        }
    },

    normalizeDictation: (str) => str
        .replace(/[أإآ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/[\u064B-\u065F]/g, '')
        .replace(/\s+/g, ' ')
        .trim(),

    dictationSimilarity: (a, b) => {
        const aW = a.split(' ').filter(Boolean);
        const bW = b.split(' ').filter(Boolean);
        if (!bW.length) return 0;
        const matched = aW.filter(aw => bW.some(bw =>
            bw === aw ||
            (aw.length > 2 && (bw.includes(aw) || aw.includes(bw)))
        ));
        return matched.length / bW.length;
    },

    // ============================================================
    // CONTEXT MODE (levels 41-50)
    // ============================================================
    renderContext: () => {
        const ch = SpellingBee.challenge;
        const contextDisplay = ch.context.replace('_____', '<span style="background:#ffe082;padding:2px 8px;border-radius:8px;font-weight:900;">_____</span>');

        SpellingBee.container.innerHTML = `
            <div class="spelling-shell" id="spelling-shell">
                <div class="sp-hud">
                    <div class="sp-level-badge" style="background:linear-gradient(135deg,#00b894,#55efc4);color:white;padding:6px 16px;border-radius:50px;font-weight:800;">${ch.title}</div>
                    <button class="sp-sound-btn" onclick="SpellingBee.playWord()" title="استمعي للكلمة">🔊</button>
                </div>

                <div class="sp-hint-card" style="background:linear-gradient(135deg,#f0fff4,#d4f8dc);border:2px solid rgba(0,184,148,0.3);">
                    <div class="sp-hint-emoji">🧩</div>
                    <div class="sp-hint-body">
                        <div class="sp-harakated-word" style="font-size:1rem;line-height:2;">${contextDisplay}</div>
                        <div class="sp-hint-text">💡 ${ch.hint}</div>
                    </div>
                </div>

                <div style="width:100%;max-width:480px;text-align:center;">
                    <input type="text" id="sp-ctx-input" dir="rtl" autocomplete="off"
                        placeholder="اكتبي الكلمة الناقصة..."
                        style="width:100%;padding:14px 20px;border-radius:16px;border:2.5px solid #55efc4;font-family:'Cairo',sans-serif;font-size:1.4rem;text-align:center;direction:rtl;outline:none;background:white;color:#2d3436;"
                        onkeypress="if(event.key==='Enter') SpellingBee.checkContext()">
                    <button onclick="SpellingBee.checkContext()"
                        style="margin-top:14px;padding:14px 40px;border-radius:50px;border:none;background:linear-gradient(135deg,#00b894,#55efc4);color:white;font-family:'Cairo',sans-serif;font-size:1.1rem;font-weight:800;cursor:pointer;box-shadow:0 6px 20px rgba(0,184,148,0.3);">
                        ✔ تحقق
                    </button>
                </div>

                <div id="sp-ctx-feedback" style="width:100%;max-width:480px;margin-top:14px;"></div>
            </div>
        `;

        setTimeout(() => document.getElementById('sp-ctx-input')?.focus(), 300);
    },

    checkContext: () => {
        const ch    = SpellingBee.challenge;
        const input = document.getElementById('sp-ctx-input');
        const fb    = document.getElementById('sp-ctx-feedback');
        if (!input || !input.value.trim()) return;
        input.disabled = true;

        const typed   = SpellingBee.normalizeDictation(input.value.trim());
        const answer  = SpellingBee.normalizeDictation(ch.text);
        const correct = typed === answer || answer.includes(typed) || typed.includes(answer);

        if (fb) {
            if (correct) {
                fb.innerHTML = `
                    <div style="background:#d4f8dc;border:2px solid #2ecc71;border-radius:16px;padding:14px;color:#27ae60;font-weight:700;">
                        🌟 إجابة صحيحة! أنتِ ذكية يا ميرنا!
                    </div>
                    <div style="text-align:center;margin-top:14px;">
                        <button onclick="app.challengeCompleted(3, 60)"
                            style="padding:12px 32px;border-radius:50px;border:none;background:linear-gradient(135deg,#00b894,#55efc4);color:white;font-family:'Cairo',sans-serif;font-size:1rem;font-weight:800;cursor:pointer;">
                            التالي ←
                        </button>
                    </div>`;
                Utils.playSound('correct-sound');
                Utils.triggerConfetti();
            } else {
                fb.innerHTML = `
                    <div style="background:#ffeaa7;border:2px solid #fdcb6e;border-radius:16px;padding:14px;color:#d35400;font-weight:700;">
                        💡 الكلمة الصحيحة هي: <strong>${ch.word}</strong>
                    </div>
                    <div style="text-align:center;margin-top:14px;">
                        <button onclick="SpellingBee.renderContext()"
                            style="padding:12px 28px;border-radius:50px;border:none;background:linear-gradient(135deg,#fdcb6e,#ffeaa7);color:#7b4f00;font-family:'Cairo',sans-serif;font-size:1rem;font-weight:800;cursor:pointer;">
                            🔄 حاولي مجدداً
                        </button>
                        <button onclick="app.challengeCompleted(1, 15)"
                            style="margin-right:10px;padding:12px 28px;border-radius:50px;border:2px solid #fdcb6e;background:transparent;color:#d35400;font-family:'Cairo',sans-serif;font-size:1rem;font-weight:800;cursor:pointer;">
                            التالي ←
                        </button>
                    </div>`;
                Utils.playSound('wrong-sound');
            }
        }
    },

    cleanup: () => {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    },
};

