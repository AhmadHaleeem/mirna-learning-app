const ReadingWord = {
    currentChallenge: null,
    container: null,
    recognition: null,
    isRecording: false,
    _feedbackTimer: null,

    init: (containerEl, challengeData) => {
        ReadingWord.cleanup();
        ReadingWord.container = containerEl;
        ReadingWord.currentChallenge = challengeData;
        ReadingWord.setupRecognition();
        ReadingWord.render();
    },

    setupRecognition: () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            ReadingWord.recognition = new SpeechRecognition();
            ReadingWord.recognition.lang = 'ar-SA';
            ReadingWord.recognition.continuous = false;
            ReadingWord.recognition.interimResults = false;

            ReadingWord.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                ReadingWord.handleTranscript(transcript);
            };

            ReadingWord.recognition.onerror = (event) => {
                console.error("Speech recognition error", event.error);
                ReadingWord.stopRecording();
                if (event.error === 'not-allowed') {
                    if (typeof Utils !== 'undefined' && typeof Utils.showToast === 'function') {
                        Utils.showToast("يرجى السماح باستخدام الميكروفون للعب هذه اللعبة.", 'error');
                    }
                } else {
                    const el = document.getElementById('transcript-text');
                    if (el) el.textContent = "لم أسمعك جيداً، حاولي مرة أخرى.";
                }
            };

            ReadingWord.recognition.onend = () => {
                ReadingWord.stopRecording();
            };
        } else if (typeof Utils !== 'undefined' && typeof Utils.showToast === 'function') {
            Utils.showToast("متصفحك لا يدعم التعرف على الصوت. يرجى استخدام Google Chrome.", 'error');
        }
    },

    render: () => {
        const word = ReadingWord.currentChallenge;

        ReadingWord.container.innerHTML = `
            <div class="reading-game" style="text-align: center; width: 100%;">
                <h2 style="margin-bottom: 10px; color: var(--color-mint);">تحدي قراءة الكلمات</h2>
                <p style="color: var(--text-light); margin-bottom: 30px;">اضغطي على الميكروفون واقرئي هذه الكلمة.</p>
                
                <div class="sentence-display" style="font-size: 5rem; color: var(--color-purple); text-shadow: 2px 2px 0px rgba(0,0,0,0.1);">
                    ${word.word}
                </div>

                <button id="mic-btn" class="mic-btn" onclick="ReadingWord.toggleRecording()">🎤</button>
                
                <div class="transcript-display">
                    <span id="transcript-text"></span>
                </div>
            </div>
        `;
    },

    toggleRecording: () => {
        if (!ReadingWord.recognition) return;

        if (ReadingWord.isRecording) {
            ReadingWord.recognition.stop();
        } else {
            ReadingWord.recognition.start();
            ReadingWord.isRecording = true;
            const micBtn = document.getElementById('mic-btn');
            if (micBtn) micBtn.classList.add('recording');
            const tx = document.getElementById('transcript-text');
            if (tx) tx.textContent = "أنا أستمع لكِ...";
        }
    },

    stopRecording: () => {
        ReadingWord.isRecording = false;
        const micBtn = document.getElementById('mic-btn');
        if (micBtn) {
            micBtn.classList.remove('recording');
        }
    },

    handleTranscript: (transcript) => {
        const displayEl = document.getElementById('transcript-text');
        if (displayEl) {
            displayEl.textContent = `سمعتك تقولين: "${transcript}"`;
            displayEl.style.color = 'var(--text-main)';
        }

        // Simple normalization for Arabic text matching
        const normalize = (str) => {
            return String(str || '').replace(/[أإآ]/g, 'ا')
                      .replace(/[ة]/g, 'ه')
                      .replace(/[\u064B-\u065F]/g, '') // Remove tashkeel
                      .replace(/\s+/g, '')
                      .trim()
                      .toLowerCase();
        };

        const targetText = normalize(ReadingWord.currentChallenge.text || ReadingWord.currentChallenge.word);
        const spokenText = normalize(transcript);
        const minLen = Math.max(2, Math.ceil(targetText.length * 0.7));
        const isMatch = spokenText.length > 0 && (
            spokenText === targetText ||
            spokenText.includes(targetText) ||
            (spokenText.length >= minLen && targetText.includes(spokenText))
        );

        if (ReadingWord._feedbackTimer) clearTimeout(ReadingWord._feedbackTimer);
        if (isMatch) {
            ReadingWord._feedbackTimer = setTimeout(() => {
                ReadingWord._feedbackTimer = null;
                Utils.showFeedback(true, 'قراءة ممتازة! الكلمة صحيحة تماماً.', () => {
                    app.challengeCompleted(1, 10); // 1 star, 10 XP for single words
                });
            }, 1000);
        } else {
            ReadingWord._feedbackTimer = setTimeout(() => {
                ReadingWord._feedbackTimer = null;
                Utils.showFeedback(false, 'اقتربتِ جداً! حاولي قراءة الكلمة مرة أخرى ببطء.', () => {
                    if (displayEl) displayEl.textContent = "";
                });
            }, 1000);
        }
    },

    cleanup: () => {
        if (ReadingWord._feedbackTimer) {
            clearTimeout(ReadingWord._feedbackTimer);
            ReadingWord._feedbackTimer = null;
        }
        if (ReadingWord.isRecording && ReadingWord.recognition) {
            try { ReadingWord.recognition.stop(); } catch (e) {}
        }
        ReadingWord.isRecording = false;
    }
};
