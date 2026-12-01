// Utility functions for Mirna's App

let sharedAudioContext = null;

function getSharedAudioContext() {
    if (sharedAudioContext) return sharedAudioContext;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    sharedAudioContext = new AudioContextClass();
    return sharedAudioContext;
}

const Utils = {
    // Play a sound by ID (with instant Web Audio synthesized chime)
    playSound: (id) => {
        if (id === 'correct-sound') {
            Utils.playCorrectTone();
        } else if (id === 'wrong-sound') {
            Utils.playWrongTone();
        }
        try {
            const audio = document.getElementById(id);
            if (audio) {
                audio.currentTime = 0;
                const p = audio.play();
                if (p && typeof p.catch === 'function') p.catch(() => {});
            }
        } catch(e) {}
    },

    // Cheerful, instant success chime via Web Audio API
    playCorrectTone: () => {
        try {
            const ctx = getSharedAudioContext();
            if (!ctx) return;
            if (ctx.state === 'suspended') ctx.resume();
            const now = ctx.currentTime;
            // Harmonic major chord arpeggio: C5 -> E5 -> G5 -> C6
            const notes = [
                { f: 523.25, t: 0,    d: 0.16, v: 0.28 },
                { f: 659.25, t: 0.08, d: 0.18, v: 0.32 },
                { f: 783.99, t: 0.16, d: 0.22, v: 0.35 },
                { f: 1046.50, t: 0.24, d: 0.45, v: 0.40 }
            ];
            notes.forEach(n => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(n.f, now + n.t);
                gain.gain.setValueAtTime(n.v, now + n.t);
                gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now + n.t);
                osc.stop(now + n.t + n.d);
            });
        } catch(e) {}
    },

    // Gentle soft tone for wrong answers via Web Audio API
    playWrongTone: () => {
        try {
            const ctx = getSharedAudioContext();
            if (!ctx) return;
            if (ctx.state === 'suspended') ctx.resume();
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(220, now);
            osc.frequency.exponentialRampToValueAtTime(130, now + 0.22);
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.24);
        } catch(e) {}
    },

    // Play a quick tick/click sound via Web Audio API (no external CDN needed)
    playTick: () => {
        try {
            const ctx = getSharedAudioContext();
            if (!ctx) return;
            if (ctx.state === 'suspended') ctx.resume();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.08);
            gain.gain.setValueAtTime(0.15, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.1);
        } catch(e) {}
    },

    // Play a level-up fanfare via Web Audio API
    playLevelUp: () => {
        try {
            const ctx = getSharedAudioContext();
            if (!ctx) return;
            if (ctx.state === 'suspended') ctx.resume();
            const notes = [523, 659, 784, 1047]; // C E G C
            notes.forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'triangle';
                osc.frequency.value = freq;
                gain.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.12);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.25);
                osc.start(ctx.currentTime + i * 0.12);
                osc.stop(ctx.currentTime + i * 0.12 + 0.3);
            });
        } catch(e) {}
    },

    // Web Speech API for Arabic TTS
    speakArabic: (text, options = {}) => AudioCoordinator.speak(text, {
        lang: 'ar-SA',
        rate: 0.8,
        pitch: 1.1,
        ...options,
    }),

    // Trigger Confetti Effect
    triggerConfetti: () => {
        if (typeof confetti === 'function') {
            const duration = 3000;
            const animationEnd = Date.now() + duration;
            const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 2000 };

            function randomInRange(min, max) {
                return Math.random() * (max - min) + min;
            }

            const interval = setInterval(function() {
                const timeLeft = animationEnd - Date.now();

                if (timeLeft <= 0) {
                    return clearInterval(interval);
                }

                const particleCount = 50 * (timeLeft / duration);
                confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
                confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } } ));
            }, 250);
        }
    },

    // Local Storage Wrapper
    storage: {
        get: (key, defaultValue) => {
            try {
                const val = localStorage.getItem(`mirna_app_${key}`);
                return val !== null ? JSON.parse(val) : defaultValue;
            } catch (error) {
                console.warn(`تعذر قراءة البيانات المحفوظة: ${key}`, error);
                return defaultValue;
            }
        },
        set: (key, value) => {
            try {
                localStorage.setItem(`mirna_app_${key}`, JSON.stringify(value));
                return true;
            } catch (error) {
                console.warn(`تعذر حفظ البيانات: ${key}`, error);
                return false;
            }
        }
    },

    // Show Custom Feedback Modal
    showFeedback: (isCorrect, message, onContinue) => {
        const modal = document.getElementById('feedback-modal');
        const icon = document.getElementById('feedback-icon');
        const title = document.getElementById('feedback-title');
        const msgEl = document.getElementById('feedback-message');
        const btn = document.getElementById('feedback-btn');

        if (isCorrect) {
            icon.textContent = '🌟';
            title.textContent = 'أحسنتِ يا بطلة!';
            title.style.color = 'var(--color-success)';
            Utils.playSound('correct-sound');
        } else {
            icon.textContent = '💡';
            title.textContent = 'محاولة جيدة يا ميرنا!';
            title.style.color = 'var(--color-error)';
            Utils.playSound('wrong-sound');
        }

        msgEl.textContent = message;
        modal.classList.remove('hidden');

        // Clean up previous event listeners to avoid multiple triggers
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);

        newBtn.addEventListener('click', () => {
            modal.classList.add('hidden');
            if (onContinue) onContinue();
        });
    },

    // Toast Notifications — non-blocking motivational messages
    showToast: (message, type = 'success') => {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;

        container.appendChild(toast);

        // Trigger animation
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                toast.classList.add('toast-visible');
            });
        });

        // Auto-remove after 3s
        setTimeout(() => {
            toast.classList.remove('toast-visible');
            toast.addEventListener('transitionend', () => toast.remove(), { once: true });
        }, 3000);
    }
};
