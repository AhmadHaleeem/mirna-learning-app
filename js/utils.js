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
    isMuted: () => typeof AudioCoordinator !== 'undefined' && typeof AudioCoordinator.isMuted === 'function' && AudioCoordinator.isMuted(),

    // Safe HTML escaping to prevent attribute breakout / XSS in templates
    escapeHtml: (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[ch])),

    // Unbiased Fisher-Yates shuffle (returns a new shuffled copy)
    shuffle: (items) => {
        const arr = Array.from(items || []);
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    },

    // Shared Arabic normalizer (strips diacritics/tatweel, unifies hamza/taa-marbuta/alif-maqsura)
    normalizeArabic: (text) => String(text || '')
        .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
        .replace(/[أإآ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي')
        .replace(/\s+/g, ' ')
        .trim(),

    // Play a sound by ID (instant Web Audio synthesized chime, respecting mute state)
    playSound: (id) => {
        if (Utils.isMuted()) return;
        if (id === 'correct-sound') {
            Utils.playCorrectTone();
            return;
        }
        if (id === 'wrong-sound') {
            Utils.playWrongTone();
            return;
        }
        try {
            const audio = document.getElementById(id);
            if (audio && audio.src) {
                audio.currentTime = 0;
                const p = audio.play();
                if (p && typeof p.catch === 'function') p.catch(() => {});
            }
        } catch(e) {}
    },

    // Cheerful, instant success chime via Web Audio API
    playCorrectTone: () => {
        if (Utils.isMuted()) return;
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
        if (Utils.isMuted()) return;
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
        if (Utils.isMuted()) return;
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
        if (Utils.isMuted()) return;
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

    _confettiInterval: null,

    // Trigger Confetti Effect (respecting prefers-reduced-motion)
    triggerConfetti: () => {
        if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }
        if (typeof confetti === 'function') {
            if (Utils._confettiInterval) {
                clearInterval(Utils._confettiInterval);
                Utils._confettiInterval = null;
            }
            const duration = 3000;
            const animationEnd = Date.now() + duration;
            const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 2000 };

            function randomInRange(min, max) {
                return Math.random() * (max - min) + min;
            }

            Utils._confettiInterval = setInterval(function() {
                const timeLeft = animationEnd - Date.now();

                if (timeLeft <= 0) {
                    clearInterval(Utils._confettiInterval);
                    Utils._confettiInterval = null;
                    return;
                }

                const particleCount = 50 * (timeLeft / duration);
                confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
                confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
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
        },
        remove: (key) => {
            try {
                localStorage.removeItem(`mirna_app_${key}`);
                return true;
            } catch (error) {
                console.warn(`تعذر حذف البيانات: ${key}`, error);
                return false;
            }
        },
        clearAppKeys: () => {
            try {
                const prefixes = ['mirna_', 'fw_pb_', 'plurals_game_', 'verticalMath_', 'dictation_scores', 'quran_dict_'];
                const keysToRemove = [];
                for (let i = 0; i < localStorage.length; i++) {
                    const k = localStorage.key(i);
                    if (k && prefixes.some(p => k.startsWith(p))) {
                        keysToRemove.push(k);
                    }
                }
                keysToRemove.forEach(k => localStorage.removeItem(k));
                return true;
            } catch (error) {
                console.warn('تعذر مسح بيانات التطبيق', error);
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
        if (!modal || !icon || !title || !msgEl || !btn) {
            if (onContinue) onContinue();
            return;
        }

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
