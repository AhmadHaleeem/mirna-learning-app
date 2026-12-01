// ============================================================
// تحدي قراءة الجمل — Premium Reading Studio
// Word-pill display | Mic recording | Word-by-word highlighting
// 3 attempts | Stars by attempt | Read-along preview
// ============================================================

const ReadingComp = {
    container:    null,
    challenge:    null,
    recognition:  null,
    isRecording:  false,
    attempts:     0,
    maxAttempts:  3,
    _previewTimer: null,
    _compAnswered: false,

    // ============================================================
    init: (containerEl, challengeData) => {
        ReadingComp.container   = containerEl;
        ReadingComp.challenge   = challengeData;
        ReadingComp.attempts    = 0;
        ReadingComp.isRecording = false;
        clearTimeout(ReadingComp._previewTimer);
        ReadingComp.setupRecognition();
        ReadingComp.render();
    },

    // ============================================================
    //  RENDER
    // ============================================================
    render: () => {
        const ch           = ReadingComp.challenge;
        const displayWords = ch.sentence.split(' ');
        const wordCount    = displayWords.length;

        ReadingComp.container.innerHTML = `
            <div class="reading-shell" id="reading-shell">

                <!-- HUD -->
                <div class="rd-hud">
                    <span class="rd-title">🎤 تحدي قراءة الجمل</span>
                    <span class="rd-attempt-badge" id="rd-attempt-badge">المحاولة ١ من ٣</span>
                    <span class="rd-level-badge">${ch.title}</span>
                </div>

                <!-- Instruction -->
                <div class="rd-instruction">
                    اضغطي على 🔊 للاستماع أولاً، ثم اقرئي الجملة بصوتك الجميل 🌟
                </div>

                <!-- Listen button -->
                <button class="rd-listen-btn" id="rd-listen-btn" onclick="ReadingComp.listenAndPreview()">
                    🔊 استمعي للجملة
                </button>

                <!-- Sentence card — word pills -->
                <div class="rd-sentence-card">
                    <div class="rd-words-row" id="rd-words-row">
                        ${displayWords.map((word, i) => `
                            <div class="rd-word-pill" id="rd-word-${i}">${word}</div>
                        `).join('')}
                    </div>
                </div>

                <!-- Progress bar -->
                <div class="rd-progress-wrap">
                    <div class="rd-progress-label-row">
                        <span>التقدم</span>
                        <span id="rd-progress-text">٠ من ${ReadingComp.toArabicNum(wordCount)} كلمة</span>
                    </div>
                    <div class="rd-progress-bar">
                        <div class="rd-progress-fill" id="rd-progress-fill" style="width:0%;"></div>
                    </div>
                </div>

                <!-- Transcript display -->
                <div class="rd-transcript" id="rd-transcript">
                    اضغطي على الميكروفون لبدء القراءة...
                </div>

                <!-- Mic area -->
                <div class="rd-mic-area">
                    <button class="rd-mic-btn" id="rd-mic-btn" onclick="ReadingComp.toggleRecording()">🎤</button>
                    <div class="rd-mic-label" id="rd-mic-label">اضغطي للقراءة</div>
                </div>

                <!-- Result area — rendered dynamically -->
                <div class="rd-result-area" id="rd-result-area"></div>

            </div>
        `;
    },

    // ============================================================
    //  LISTEN + WORD-BY-WORD PREVIEW ANIMATION
    // ============================================================
    listenAndPreview: () => {
        clearTimeout(ReadingComp._previewTimer);
        const ch           = ReadingComp.challenge;
        const displayWords = ch.sentence.split(' ');

        // Reset all pills to neutral first
        displayWords.forEach((_, i) => {
            const pill = document.getElementById(`rd-word-${i}`);
            if (pill && !pill.classList.contains('correct')) {
                pill.className = 'rd-word-pill';
            }
        });

        // TTS
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utt = new SpeechSynthesisUtterance(ch.sentence);
            utt.lang  = 'ar-SA';
            utt.rate  = 0.65;
            utt.pitch = 1.0;
            window.speechSynthesis.speak(utt);
        }

        // Word-by-word guide animation (times roughly with TTS)
        const msPer = Math.max(500, Math.min(900, 6000 / displayWords.length));
        let idx = 0;

        const stepGuide = () => {
            if (idx > 0) {
                const prev = document.getElementById(`rd-word-${idx - 1}`);
                if (prev && !prev.classList.contains('correct')) prev.className = 'rd-word-pill';
            }
            if (idx < displayWords.length) {
                const curr = document.getElementById(`rd-word-${idx}`);
                if (curr && !curr.classList.contains('correct')) curr.classList.add('guide');
                idx++;
                ReadingComp._previewTimer = setTimeout(stepGuide, msPer);
            }
        };
        stepGuide();
    },

    // ============================================================
    //  SPEECH RECOGNITION
    // ============================================================
    setupRecognition: () => {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) { ReadingComp.recognition = null; return; }

        ReadingComp.recognition = new SR();
        ReadingComp.recognition.lang            = 'ar-SA';
        ReadingComp.recognition.continuous       = false;
        ReadingComp.recognition.interimResults   = false;

        ReadingComp.recognition.onresult = (e) => {
            const transcript = e.results[0][0].transcript;
            ReadingComp.handleTranscript(transcript);
        };

        ReadingComp.recognition.onerror = (e) => {
            ReadingComp.stopRecording();
            const el = document.getElementById('rd-transcript');
            if (e.error === 'not-allowed') {
                if (el) el.textContent = '⚠️ يرجى السماح باستخدام الميكروفون في إعدادات المتصفح.';
            } else {
                if (el) el.textContent = '😕 لم أسمعك جيداً، حاولي مرة أخرى.';
            }
        };

        ReadingComp.recognition.onend = () => ReadingComp.stopRecording();
    },

    toggleRecording: () => {
        // Stop preview animation
        clearTimeout(ReadingComp._previewTimer);
        const displayWords = ReadingComp.challenge.sentence.split(' ');
        displayWords.forEach((_, i) => {
            const pill = document.getElementById(`rd-word-${i}`);
            if (pill) pill.classList.remove('guide');
        });

        if (!ReadingComp.recognition) {
            ReadingComp.showFallbackInput();
            return;
        }

        if (ReadingComp.isRecording) {
            ReadingComp.recognition.stop();
            return;
        }

        try {
            ReadingComp.recognition.start();
            ReadingComp.isRecording = true;
            const micBtn   = document.getElementById('rd-mic-btn');
            const micLabel = document.getElementById('rd-mic-label');
            const trans    = document.getElementById('rd-transcript');
            if (micBtn)   { micBtn.classList.add('recording'); micBtn.textContent = '🎙️'; }
            if (micLabel) micLabel.textContent = 'أنا أستمع لكِ... 👂';
            if (trans)    { trans.textContent = '🎙️ جاري التسجيل...'; trans.classList.add('listening'); }
        } catch (e) {
            console.warn('Speech recognition error:', e);
        }
    },

    stopRecording: () => {
        ReadingComp.isRecording = false;
        const micBtn   = document.getElementById('rd-mic-btn');
        const micLabel = document.getElementById('rd-mic-label');
        const trans    = document.getElementById('rd-transcript');
        if (micBtn)   { micBtn.classList.remove('recording'); micBtn.textContent = '🎤'; }
        if (micLabel) micLabel.textContent = 'اضغطي للقراءة';
        if (trans)    trans.classList.remove('listening');
    },

    // ============================================================
    //  WORD MATCHING
    // ============================================================
    normalize: (str) => str
        .replace(/[أإآ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/[\u064B-\u065F]/g, '')  // strip harakat
        .replace(/\s+/g, ' ')
        .trim(),

    matchWords: (transcript) => {
        const targetWords = ReadingComp.challenge.text.split(' ')
                                .map(w => ReadingComp.normalize(w));
        const spoken      = ReadingComp.normalize(transcript).split(' ');

        return targetWords.map(tw => {
            if (!tw) return false;
            return spoken.some(sw => {
                if (!sw) return false;
                const nTw = tw, nSw = sw;
                // Exact match
                if (nTw === nSw) return true;
                // Partial overlap (for long words)
                if (nTw.length > 2 && nSw.length > 2) {
                    if (nTw.includes(nSw) || nSw.includes(nTw)) return true;
                }
                return false;
            });
        });
    },

    // ============================================================
    //  HANDLE TRANSCRIPT
    // ============================================================
    handleTranscript: (transcript) => {
        ReadingComp.attempts++;

        const trans = document.getElementById('rd-transcript');
        if (trans) trans.textContent = `سمعتكِ تقولين: "${transcript}"`;

        const matched      = ReadingComp.matchWords(transcript);
        const correctCount = matched.filter(Boolean).length;
        const totalCount   = matched.length;
        const pct          = Math.round((correctCount / totalCount) * 100);

        // Highlight word pills
        ReadingComp.challenge.sentence.split(' ').forEach((_, i) => {
            const pill = document.getElementById(`rd-word-${i}`);
            if (pill) {
                pill.classList.remove('correct', 'partial', 'guide');
                if (matched[i]) pill.classList.add('correct');
            }
        });

        // Update progress
        const bar = document.getElementById('rd-progress-fill');
        const txt = document.getElementById('rd-progress-text');
        if (bar) bar.style.width = pct + '%';
        if (txt) txt.textContent = `${ReadingComp.toArabicNum(correctCount)} من ${ReadingComp.toArabicNum(totalCount)} كلمة`;

        // Update attempt badge
        if (ReadingComp.attempts < ReadingComp.maxAttempts) {
            const badge = document.getElementById('rd-attempt-badge');
            if (badge) badge.textContent = `المحاولة ${ReadingComp.toArabicNum(ReadingComp.attempts + 1)} من ٣`;
        }

        // Show result after short delay
        setTimeout(() => ReadingComp.showResult(correctCount, totalCount, pct), 600);
    },

    showResult: (correctCount, totalCount, pct) => {
        const area    = document.getElementById('rd-result-area');
        if (!area) return;

        const isSuccess  = pct >= 75;
        const cN         = ReadingComp.toArabicNum(correctCount);
        const tN         = ReadingComp.toArabicNum(totalCount);

        if (isSuccess) {
            const stars = ReadingComp.attempts === 1 ? 3
                        : ReadingComp.attempts === 2 ? 2 : 1;
            Utils.triggerConfetti();
            Utils.playSound('correct-sound');

            // Check if this level has a comprehension question
            const hasComp = ReadingComp.challenge && ReadingComp.challenge.comprehension;

            area.innerHTML = `
                <div class="rd-result-banner success">
                    🌟 قراءة رائعة! قرأتِ ${cN} من ${tN} كلمة بشكل صحيح!
                </div>
                <div class="rd-stars">${'⭐'.repeat(stars)}</div>
                ${hasComp ? `
                <div id="rd-comp-area" class="rd-comp-area">
                    <div class="rd-comp-question">
                        <div class="rd-comp-icon">🧠</div>
                        <div class="rd-comp-q-text">${ReadingComp.challenge.comprehension.question}</div>
                        <div class="rd-comp-opts">
                            ${ReadingComp.challenge.comprehension.options.map((opt, i) => `
                                <button class="rd-comp-opt" id="rd-comp-opt-${i}"
                                    onclick="ReadingComp.answerComprehension(${i}, ${ReadingComp.challenge.comprehension.correct}, ${stars})">
                                    ${opt}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                </div>
                ` : `
                <div class="rd-action-row">
                    <button class="rd-btn rd-btn-primary" onclick="app.challengeCompleted(${stars}, ${30 * stars})">
                        التالي ➡️
                    </button>
                    <button class="rd-btn rd-btn-secondary" onclick="ReadingComp.retryLevel()">
                        🔄 مرة أخرى
                    </button>
                </div>
                `}
            `;

        } else if (ReadingComp.attempts >= ReadingComp.maxAttempts) {
            area.innerHTML = `
                <div class="rd-result-banner fail">
                    💪 قرأتِ ${cN} من ${tN} كلمة. حاولي مرة أخرى بعد الاستماع!
                </div>
                <div class="rd-action-row">
                    <button class="rd-btn rd-btn-primary" onclick="ReadingComp.retryLevel()">
                        🔄 ابدئي من جديد
                    </button>
                    <button class="rd-btn rd-btn-secondary" onclick="app.goToMap()">
                        📋 الخريطة
                    </button>
                </div>
            `;

        } else {
            const left = ReadingComp.toArabicNum(ReadingComp.maxAttempts - ReadingComp.attempts);
            area.innerHTML = `
                <div class="rd-result-banner partial">
                    💡 قرأتِ ${cN} من ${tN} كلمة. لديكِ ${left} محاولة أخرى!
                </div>
                <div class="rd-action-row">
                    <button class="rd-btn rd-btn-primary" onclick="ReadingComp.resetForRetry()">
                        🔄 حاولي مجدداً
                    </button>
                    <button class="rd-btn rd-btn-secondary" onclick="ReadingComp.listenAndPreview()">
                        🔊 استمعي مرة أخرى
                    </button>
                </div>
            `;
        }
    },

    // ============================================================
    //  COMPREHENSION QUESTION HANDLER
    // ============================================================
    answerComprehension: (chosenIndex, correctIndex, stars) => {
        if (ReadingComp._compAnswered) return;
        ReadingComp._compAnswered = true;

        const isCorrect = (chosenIndex === correctIndex);
        const allOpts   = document.querySelectorAll('.rd-comp-opt');

        allOpts.forEach((btn, i) => {
            btn.disabled = true;
            if (i === correctIndex) btn.classList.add('rd-comp-correct');
            else if (i === chosenIndex && !isCorrect) btn.classList.add('rd-comp-wrong');
        });

        const compArea = document.getElementById('rd-comp-area');
        const bonusStars = isCorrect ? stars + 1 : stars;
        const bonusXp    = isCorrect ? 30 * stars + 15 : 30 * stars;

        setTimeout(() => {
            if (compArea) {
                compArea.insertAdjacentHTML('beforeend', `
                    <div class="rd-comp-feedback ${isCorrect ? 'success' : 'neutral'}">
                        ${isCorrect ? '🌟 إجابة صحيحة! نجمة إضافية لكِ!' : '💡 الإجابة الصحيحة هي: ' + ReadingComp.challenge.comprehension.options[correctIndex]}
                    </div>
                    <div class="rd-action-row" style="margin-top:12px;">
                        <button class="rd-btn rd-btn-primary" onclick="app.challengeCompleted(${bonusStars}, ${bonusXp})">
                            التالي ➡️
                        </button>
                        <button class="rd-btn rd-btn-secondary" onclick="ReadingComp.retryLevel()">
                            🔄 مرة أخرى
                        </button>
                    </div>
                `);
            }
            if (isCorrect) {
                Utils.playSound('correct-sound');
                Utils.triggerConfetti();
            }
        }, 400);
    },

    // ============================================================
    //  RETRY — clear highlights, clear result, keep attempt count
    // ============================================================
    resetForRetry: () => {
        const area = document.getElementById('rd-result-area');
        if (area) area.innerHTML = '';

        ReadingComp.challenge.sentence.split(' ').forEach((_, i) => {
            const pill = document.getElementById(`rd-word-${i}`);
            if (pill) pill.className = 'rd-word-pill';
        });

        const bar = document.getElementById('rd-progress-fill');
        const txt = document.getElementById('rd-progress-text');
        if (bar) bar.style.width = '0%';
        if (txt) txt.textContent = `٠ من ${ReadingComp.toArabicNum(ReadingComp.challenge.sentence.split(' ').length)} كلمة`;

        const trans = document.getElementById('rd-transcript');
        if (trans) trans.textContent = 'اضغطي على الميكروفون لبدء القراءة...';
    },

    // Full level retry (resets attempts)
    retryLevel: () => {
        ReadingComp._compAnswered = false;
        ReadingComp.init(ReadingComp.container, ReadingComp.challenge);
    },

    // ============================================================
    //  FALLBACK: No speech recognition — type instead
    // ============================================================
    showFallbackInput: () => {
        const area = document.getElementById('rd-result-area');
        if (!area) return;
        area.innerHTML = `
            <div style="color:#777;font-size:0.95rem;text-align:center;font-family:'Cairo',sans-serif;">
                متصفحك لا يدعم التسجيل الصوتي. يمكنكِ كتابة الجملة:
            </div>
            <input type="text" class="rd-fallback-input" id="rd-fallback-input"
                placeholder="اكتبي الجملة هنا..." dir="rtl" autocomplete="off">
            <div class="rd-action-row">
                <button class="rd-btn rd-btn-primary" onclick="ReadingComp.checkTyped()">تحقق ✓</button>
            </div>
        `;
        const inp = document.getElementById('rd-fallback-input');
        if (inp) {
            inp.focus();
            inp.addEventListener('keypress', (e) => { if (e.key === 'Enter') ReadingComp.checkTyped(); });
        }
    },

    checkTyped: () => {
        const inp = document.getElementById('rd-fallback-input');
        if (!inp || !inp.value.trim()) return;
        ReadingComp.handleTranscript(inp.value.trim());
    },

    // ============================================================
    //  UTILITY
    // ============================================================
    toArabicNum: (n) => {
        const map = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
        return String(n).split('').map(d => map[parseInt(d)] ?? d).join('');
    },

    cleanup: () => {
        clearTimeout(ReadingComp._previewTimer);
        if (ReadingComp.isRecording && ReadingComp.recognition) {
            try { ReadingComp.recognition.stop(); } catch(e) {}
        }
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    },
};
