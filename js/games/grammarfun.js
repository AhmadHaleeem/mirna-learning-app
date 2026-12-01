// ==========================================================================
// خريطة الجمل الذكية واستوديو بناء وكتابة الجمل 🧩
// Smart Sentence Map & Live Studio for Mirna (Grade 3 Syrian Curriculum)
// 3 Tracks: 4 Words -> 5 Words -> 6 Words • 30 Progressive Levels
// Features: Dual Mode (3D Blocks & Live Writing), OpenAI Marin Voice,
// Grammar Role Color Coding, Tactile 3D Buttons, Tablet & Phone Responsive
// ==========================================================================

const GrammarFun = (() => {
    'use strict';

    const STORAGE_KEY = 'mirna_sentence_map_progress_v2';
    const OPEN_KEY = '';

    // ── 1. STATE ──────────────────────────────────────────────────────────
    let state = {
        unlockedLevel: 1, // 1 to 30
        completedLevels: [],
        levelStars: {}, // levelId -> stars (1-3)
        activeTrack: 1, // 1 (4 words), 2 (5 words), 3 (6 words)
        currentLevel: null,
        activeView: 'map', // 'map' | 'studio'
        mode: 'writing', // 'writing' (Blocks mode commented out per user request: writing only)
        slots: [], // array of placed words in blocks mode
        writtenWords: [], // array of typed words in writing mode
        lives: 3,
        shuffledPool: [],
        isSolved: false
    };

    let containerElement = null;
    const audioBlobCache = new Map();
    let currentAudioElement = null;
    let sharedAudioCtx = null;
    let audioSessionToken = 0;

    function safeGetStorage(key, fallback) {
        try {
            const val = localStorage.getItem(key);
            return val !== null ? val : fallback;
        } catch (e) {
            return fallback;
        }
    }

    // ── 2. AUDIO & OPENAI SYNTHESIS ──────────────────────────────────────
    function stopAllAudio() {
        audioSessionToken++;
        if (currentAudioElement) {
            try {
                currentAudioElement.pause();
                currentAudioElement.currentTime = 0;
            } catch (e) {}
            currentAudioElement = null;
        }
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
    }

    async function streamOpenAIAudio(text) {
        const apiKey = (safeGetStorage('mirna_openai_api_key', OPEN_KEY) || '').trim();
        if (!apiKey) {
            throw new Error('OpenAI API key not configured');
        }
        const voice = safeGetStorage('mirna_openai_voice', 'marin') || 'marin';
        const cacheKey = `${voice}_${text.trim()}`;

        if (audioBlobCache.has(cacheKey)) {
            return audioBlobCache.get(cacheKey);
        }

        const response = await fetch('https://api.openai.com/v1/audio/speech', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini-tts',
                voice: voice,
                input: text,
                speed: 0.92
            })
        });

        if (!response.ok) {
            throw new Error(`OpenAI TTS Error: ${response.status}`);
        }

        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        audioBlobCache.set(cacheKey, blobUrl);
        return blobUrl;
    }

    async function speakSentence(text, onEnd) {
        stopAllAudio();
        const myToken = audioSessionToken;
        try {
            const blobUrl = await streamOpenAIAudio(text);
            if (myToken !== audioSessionToken) return;
            const audio = new Audio(blobUrl);
            currentAudioElement = audio;
            if (onEnd) audio.onended = onEnd;
            audio.play().catch(e => {
                if (myToken !== audioSessionToken) return;
                console.warn('Audio play prevented', e);
                speakFallback(text, onEnd);
            });
        } catch (e) {
            if (myToken !== audioSessionToken) return;
            speakFallback(text, onEnd);
        }
    }

    function speakFallback(text, onEnd) {
        if (typeof Utils !== 'undefined' && typeof Utils.speakArabic === 'function') {
            Utils.speakArabic(text, { rate: 0.88, onEnd });
            return;
        }
        if (!('speechSynthesis' in window)) return;
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'ar-SA';
        utterance.rate = 0.88;
        if (onEnd) utterance.onend = onEnd;
        window.speechSynthesis.speak(utterance);
    }

    function playTone(type) {
        if (typeof Utils !== 'undefined' && typeof Utils.isMuted === 'function' && Utils.isMuted()) return;
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        try {
            if (!sharedAudioCtx) {
                sharedAudioCtx = new AudioContextClass();
            }
            if (sharedAudioCtx.state === 'suspended') {
                sharedAudioCtx.resume();
            }
            const ctx = sharedAudioCtx;
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);

            if (type === 'tap') {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(523.25, now); // C5
                gain.gain.setValueAtTime(0.12, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
                osc.start(now);
                osc.stop(now + 0.12);
            } else if (type === 'correct') {
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(523.25, now); // C5
                osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
                osc.frequency.setValueAtTime(783.99, now + 0.2); // G5
                osc.frequency.setValueAtTime(1046.50, now + 0.3); // C6
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
                osc.start(now);
                osc.stop(now + 0.6);
            } else if (type === 'wrong') {
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(329.63, now); // E4
                osc.frequency.setValueAtTime(261.63, now + 0.15); // C4
                gain.gain.setValueAtTime(0.18, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
                osc.start(now);
                osc.stop(now + 0.35);
            }
        } catch (e) {}
    }

    // ── 3. LOCAL STORAGE & PROGRESS ───────────────────────────────────────
    function loadProgress() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                state.unlockedLevel = parsed.unlockedLevel || 1;
                state.completedLevels = parsed.completedLevels || [];
                state.levelStars = parsed.levelStars || {};
            }
        } catch (e) {
            console.warn('Could not load sentence progress', e);
        }

        // Auto-select track based on highest unlocked level
        if (state.unlockedLevel > 20) {
            state.activeTrack = 3;
        } else if (state.unlockedLevel > 10) {
            state.activeTrack = 2;
        } else {
            state.activeTrack = 1;
        }
    }

    function saveProgress() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                unlockedLevel: state.unlockedLevel,
                completedLevels: state.completedLevels,
                levelStars: state.levelStars
            }));
        } catch (e) {}
    }

    function getTotalStars() {
        return Object.values(state.levelStars).reduce((a, b) => a + b, 0);
    }

    // ── 4. RENDERERS: ROADMAP / MAP VIEW ─────────────────────────────────
    function renderMap() {
        state.activeView = 'map';
        stopAllAudio();
        if (!containerElement) return;

        const data = window.SentenceMapData;
        if (!data) return;

        const totalStars = getTotalStars();
        const totalCompleted = state.completedLevels.length;

        containerElement.innerHTML = `
            <div class="sm-shell" id="sm-shell">
                <!-- Top Nav Bar -->
                <div class="sm-nav-bar">
                    <button class="sm-back-btn" onclick="app.goHome()">
                        <span>← العودة للأقسام الرئيسية</span>
                    </button>
                    <div class="sm-stats-strip">
                        <span class="sm-stat-badge gold">⭐ ${totalStars} نجمة</span>
                        <span class="sm-stat-badge blue">أنجزتِ ${totalCompleted} من 30 مستوى</span>
                        <span class="sm-stat-badge green">🎙️ صوت OpenAI Marin نشط</span>
                    </div>
                </div>

                <!-- Hero Header -->
                <div class="sm-hero">
                    <div class="sm-hero-content">
                        <div class="sm-hero-pill">
                            <span>🧩 مهندسة الجمل العربية • 3 مسارات كبرى • 30 مستوى متدرج</span>
                        </div>
                        <h2 class="sm-hero-title">خريطة الجمل الذكية مع روبو</h2>
                        <p class="sm-hero-desc">
                            أهلاً بكِ يا ميرنا! ابدئي رحلة بناء الجمل العربية السليمة خطوة بخطوة: نبدأ بجمل الـ 4 كلمات، ثم نرتقي لجمل الـ 5 كلمات، حتى نصل إلى قمة البلاغة مع جمل الـ 6 كلمات المتكاملة!
                        </p>
                    </div>
                    <div class="sm-hero-avatar">
                        <span>🤖</span>
                    </div>
                </div>

                <!-- 3 Tracks Cards -->
                <div class="sm-tracks-grid">
                    ${data.tracks.map(track => {
                        const trackLevels = data.levels.filter(l => l.track === track.id);
                        const completedInTrack = trackLevels.filter(l => state.completedLevels.includes(l.id)).length;
                        const percent = Math.round((completedInTrack / trackLevels.length) * 100);
                        const isTrackUnlocked = track.levelsRange[0] <= state.unlockedLevel;
                        const isActive = state.activeTrack === track.id;

                        return `
                            <div class="sm-track-card track-${track.id} ${isActive ? 'active' : ''}"
                                 onclick="GrammarFun.selectTrack(${track.id})">
                                <div class="sm-track-top">
                                    <div class="sm-track-icon">${track.icon}</div>
                                    <div class="sm-track-meta">
                                        <span class="sm-track-badge">${track.badge}</span>
                                        <h3 class="sm-track-title">${track.shortTitle}</h3>
                                    </div>
                                </div>
                                <p class="sm-track-desc">${track.subtitle}</p>
                                <div class="sm-track-progress-wrap">
                                    <div class="sm-track-progress-fill" style="width: ${percent}%;"></div>
                                </div>
                                <div class="sm-track-stats-row">
                                    <span>${completedInTrack} من 10 منجز</span>
                                    <span>${isTrackUnlocked ? `${percent}%` : '🔒 مغلق'}</span>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>

                <!-- Levels for the Active Track -->
                <div class="sm-levels-header">
                    <h3 class="sm-levels-header-title">
                        <span>${data.tracks[state.activeTrack - 1].icon}</span>
                        <span>مستويات: ${data.tracks[state.activeTrack - 1].title}</span>
                    </h3>
                    <span class="sm-levels-header-badge">
                        ${data.tracks[state.activeTrack - 1].badge} • 10 مستويات
                    </span>
                </div>

                <div class="sm-levels-grid">
                    ${data.levels.filter(l => l.track === state.activeTrack).map(level => {
                        const isUnlocked = level.id <= state.unlockedLevel;
                        const isCompleted = state.completedLevels.includes(level.id);
                        const isCurrent = level.id === state.unlockedLevel && !isCompleted;
                        const starsCount = state.levelStars[level.id] || 0;
                        const starsStr = isCompleted ? '⭐'.repeat(Math.max(1, starsCount)) : '☆☆☆';

                        let statusClass = 'locked';
                        let btnLabel = '<span>🔒</span> <span>مغلق</span>';
                        let btnClass = 'locked';

                        if (isCompleted) {
                            statusClass = 'completed';
                            btnLabel = '<span>⭐ إعادة</span>';
                            btnClass = 'replay';
                        } else if (isCurrent) {
                            statusClass = 'active-current unlocked';
                            btnLabel = '<span>ابدئي التحدي 🚀</span>';
                            btnClass = 'primary';
                        } else if (isUnlocked) {
                            statusClass = 'unlocked';
                            btnLabel = '<span>دخول 🚀</span>';
                            btnClass = 'primary';
                        }

                        return `
                            <div class="sm-level-card ${statusClass}">
                                <div class="sm-level-info">
                                    <h4 class="sm-level-title">${level.title}</h4>
                                    <div class="sm-level-subtitle">
                                        <span>${level.icon}</span>
                                        <span>${level.wordCount} كلمات</span>
                                        <span>•</span>
                                        <span class="sm-level-stars">${starsStr}</span>
                                    </div>
                                </div>
                                <button class="sm-level-action-btn ${btnClass}"
                                        ${isUnlocked ? `onclick="GrammarFun.startLevel(${level.id})"` : 'disabled'}>
                                    ${btnLabel}
                                </button>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    // ── 5. RENDERERS: SENTENCE STUDIO VIEW ─────────────────────────────────
    function renderStudio() {
        state.activeView = 'studio';
        stopAllAudio();
        if (!containerElement || !state.currentLevel) return;

        const level = state.currentLevel;
        const isBlocks = state.mode === 'blocks';

        containerElement.innerHTML = `
            <div class="sm-shell" id="sm-shell">
                <!-- Top Nav Bar -->
                <div class="sm-nav-bar">
                    <button class="sm-back-btn" onclick="GrammarFun.returnToMap()">
                        <span>← العودة لخريطة الجمل</span>
                    </button>
                    <div class="sm-stats-strip">
                        <div class="sm-mode-switch-wrap">
                            <!-- 🧩 نمط المكعبات (معطّل لتركيز ميرنا الكامل على الكتابة)
                            <button class="sm-mode-btn" onclick="GrammarFun.switchMode('blocks')">
                                <span>🧩 نمط المكعبات</span>
                            </button>
                            -->
                            <button class="sm-mode-btn active" style="cursor: default;">
                                <span>✍️ نمط الكتابة الذكية</span>
                            </button>
                        </div>
                        <span class="sm-stat-badge gold">⭐ ${getTotalStars()} نجمة</span>
                    </div>
                </div>

                <!-- Studio HUD -->
                <div class="sm-studio-hud">
                    <div class="sm-studio-lives">
                        ${'❤️'.repeat(Math.max(0, state.lives))}${state.lives < 3 ? '🖤'.repeat(3 - Math.max(0, state.lives)) : ''}
                    </div>
                    <div class="sm-studio-level-badge">
                        <span>المسار ${level.track} • ${level.title} (${level.wordCount} كلمات)</span>
                    </div>
                    <div style="font-weight: 800; color: #64748b; font-size: 0.9rem;">
                        ${level.icon} جملة من ${level.wordCount} كلمات
                    </div>
                </div>

                <!-- Robo Assistant Prompt Box -->
                <div class="sm-robo-box">
                    <div class="sm-robo-msg-wrap">
                        <div class="sm-robo-icon">🤖</div>
                        <div class="sm-robo-text" id="sm-robo-text">
                            ${state.isSolved ? `أحسنتِ يا ميرنا! ${level.meaning}` : `اكتبي الكلمات الـ ${level.wordCount} بالترتيب النحوي الصحيح لتكوين جملة مفيدة!`}
                        </div>
                    </div>
                    <div class="sm-robo-tools">
                        <button class="sm-tool-btn audio" onclick="GrammarFun.playCurrentSentence()">
                            <span>🔊 استمعي للجملة</span>
                        </button>
                        <button class="sm-tool-btn hint" onclick="GrammarFun.useHint()">
                            <span>💡 السر النحوي</span>
                        </button>
                    </div>
                </div>

                <!-- Sentence Target Canvas (Writing Mode) -->
                <div class="sm-sentence-canvas">
                    <!-- نمط المكعبات معطّل: ميرنا تكتب مباشرة في الخانات
                    ${/* isBlocks ? renderBlocksSlotsHtml() : */ ''}
                    -->
                    ${renderWritingSlotsHtml()}

                    <!-- Actions -->
                    <div class="sm-actions-bar">
                        <button class="sm-submit-btn" id="sm-submit-btn" onclick="GrammarFun.checkAnswer()">
                            <span>✨ فحص الجملة بالذكاء الاصطناعي</span>
                        </button>
                        <button class="sm-clear-btn" onclick="GrammarFun.clearAll()">
                            <span>↩ مسح وإعادة الكتابة</span>
                        </button>
                    </div>

                    <!-- Available Word Pool (Blocks Mode) - معطّل ليكون التركيز على الكتابة فقط
                    /*
                    <div class="sm-pool-container">
                        <div class="sm-pool-label">
                            <span>👇 اضغطي على الكلمة لتستقر في الخانة:</span>
                        </div>
                        <div class="sm-pool-words" id="sm-pool-words">
                            ...
                        </div>
                    </div>
                    */
                    -->
                    <div style="font-size: 0.95rem; color: #475569; font-weight: 700; text-align: center; margin-top: 6px;">
                        ✍️ اكتبي كل كلمة في خانتها، ثم اضغطي زر «✨ فحص الجملة بالذكاء الاصطناعي»!
                    </div>
                </div>

                <!-- Dynamic Victory Overlay (if solved) -->
                ${state.isSolved ? renderVictoryOverlayHtml() : ''}
            </div>
        `;

        if (!state.isSolved) {
            setTimeout(() => {
                const firstEmpty = state.writtenWords.findIndex(w => !w);
                const targetIdx = firstEmpty !== -1 ? firstEmpty : 0;
                const el = document.getElementById(`sm-input-${targetIdx}`);
                if (el) el.focus();
            }, 100);
        }
    }

    // [نمط المكعبات مُعطّل - ميرنا تكتب فقط]
    /*
    function renderBlocksSlotsHtml() {
        const level = state.currentLevel;
        return `
            <div class="sm-slots-row" id="sm-slots-row">
                ${state.slots.map((word, i) => {
                    const isFilled = word !== null;
                    const roleClass = state.isSolved && level.roles[i] ? `role-${level.roles[i]}` : '';
                    const roleLabel = state.isSolved && level.roleLabels[i] ? level.roleLabels[i] : '';

                    return `
                        <div class="sm-slot ${isFilled ? 'filled' : 'empty'} ${roleClass}"
                             id="sm-slot-${i}"
                             onclick="GrammarFun.removeSlotWord(${i})">
                            <span class="sm-slot-index">${i + 1}</span>
                            <span>${word || ''}</span>
                            ${roleLabel ? `<span class="sm-grammar-role-badge">${roleLabel}</span>` : ''}
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }
    */

    function renderWritingSlotsHtml() {
        const level = state.currentLevel;
        return `
            <div class="sm-writing-slots-row" id="sm-writing-slots-row">
                ${Array.from({ length: level.wordCount }, (_, i) => {
                    const val = state.writtenWords[i] || '';
                    const roleClass = state.isSolved && level.roles && level.roles[i] ? `role-${level.roles[i]}` : '';
                    const roleLabel = state.isSolved && level.roleLabels && level.roleLabels[i] ? level.roleLabels[i] : '';
                    const displayVal = state.isSolved ? (level.diacritizedWords ? level.diacritizedWords[i] : val) : val;

                    return `
                        <div class="sm-word-input-box ${roleClass}">
                            <span class="sm-slot-index" style="${state.isSolved ? 'background: #10b981;' : ''}">${i + 1}</span>
                            <input type="text"
                                   class="sm-word-input ${state.isSolved ? 'correct' : ''}"
                                   id="sm-input-${i}"
                                   placeholder="كلمة ${i + 1}"
                                   value="${displayVal}"
                                   ${state.isSolved ? 'readonly' : ''}
                                   autocomplete="off"
                                   autocorrect="off"
                                   autocapitalize="off"
                                   spellcheck="false"
                                   oninput="GrammarFun.onInputChange(${i}, this.value)"
                                   onkeydown="GrammarFun.onInputKeyDown(${i}, event)" />
                            ${roleLabel ? `<span class="sm-grammar-role-badge">${roleLabel}</span>` : ''}
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    function renderVictoryOverlayHtml() {
        const level = state.currentLevel;
        const isTrackMaster = level.id % 10 === 0;

        return `
            <div class="sm-win-overlay">
                <div class="sm-win-stars">⭐⭐⭐</div>
                <h3 style="font-size: 1.6rem; font-weight: 900; color: #065f46; margin: 0;">
                    ${isTrackMaster ? `👑 تتويج عبقرية المسار ${level.track}!` : 'ممتازة يا ميرنا! جملة رائعة! 🎉'}
                </h3>
                <div class="sm-win-sentence-card">
                    <p class="sm-win-sentence-text">${level.fullSentence}</p>
                    <p class="sm-win-meaning-text">${level.meaning}</p>
                </div>
                <div style="display: flex; gap: 12px; flex-wrap: wrap; justify-content: center;">
                    ${level.id < 30 ? `
                        <button class="sm-next-level-btn" onclick="GrammarFun.nextLevel()">
                            <span>المستوى التالي ${level.id + 1} 🚀←</span>
                        </button>
                    ` : `
                        <button class="sm-next-level-btn" onclick="GrammarFun.returnToMap()">
                            <span>👑 عودة للخريطة وتتويج التاج النهائي</span>
                        </button>
                    `}
                    <button class="sm-back-btn" onclick="GrammarFun.returnToMap()">
                        <span>خريطة المستويات</span>
                    </button>
                </div>
            </div>
        `;
    }

    // ── 6. GAME LOGIC & INTERACTIONS ──────────────────────────────────────
    function selectTrack(trackId) {
        state.activeTrack = trackId;
        renderMap();
    }

    function startLevel(levelId) {
        const data = window.SentenceMapData;
        if (!data) return;

        const level = data.levels.find(l => l.id === levelId);
        if (!level) return;

        state.currentLevel = level;
        state.slots = new Array(level.wordCount).fill(null);
        state.writtenWords = new Array(level.wordCount).fill('');
        state.shuffledPool = [...level.words].sort(() => Math.random() - 0.5);
        state.lives = 3;
        state.isSolved = false;

        renderStudio();

        // Speak the sentence with OpenAI Marin to provide audio immersion
        speakSentence(level.fullSentence);
    }

    function switchMode(newMode) {
        state.mode = newMode;
        // Sync block words to written words if available
        if (newMode === 'writing') {
            state.writtenWords = state.slots.map(w => w || '');
        } else {
            state.slots = state.writtenWords.map(w => w || null);
        }
        renderStudio();
    }

    function tapWord(word, pillIndex) {
        if (state.isSolved) return;

        // Find first empty slot
        const emptyIdx = state.slots.findIndex(s => s === null);
        if (emptyIdx === -1) return; // All slots full

        state.slots[emptyIdx] = word;
        playTone('tap');

        // Update view
        renderStudio();
    }

    function removeSlotWord(slotIndex) {
        if (state.isSolved) return;
        if (state.slots[slotIndex] === null) return;

        state.slots[slotIndex] = null;
        playTone('tap');
        renderStudio();
    }

    function onInputChange(index, val) {
        state.writtenWords[index] = val;
    }

    function onInputKeyDown(index, evt) {
        if (evt.key === ' ' || evt.key === 'Enter') {
            evt.preventDefault();
            // Advance focus to next input
            const next = document.getElementById(`sm-input-${index + 1}`);
            if (next) {
                next.focus();
            } else {
                checkAnswer();
            }
        }
    }

    function checkAnswer() {
        if (state.isSolved || !state.currentLevel) return;

        const level = state.currentLevel;
        let currentWords = [];

        if (state.mode === 'blocks') {
            currentWords = state.slots;
        } else {
            currentWords = state.writtenWords.map(w => (w || '').trim());
        }

        // Check if any slot is empty
        const hasEmpty = currentWords.some(w => !w);
        if (hasEmpty) {
            const roboText = document.getElementById('sm-robo-text');
            if (roboText) {
                roboText.innerHTML = `⚠️ هناك خانات فارغة! ضعي جميع الكلمات الـ ${level.wordCount} أولاً!`;
            }
            playTone('wrong');
            return;
        }

        // Normalize text for forgiving matching
        const clean = (s) => (s || '').replace(/[\u064B-\u065F\u0670]/g, '').trim();
        const expectedClean = level.words.map(clean);
        const currentClean = currentWords.map(clean);

        let allMatch = true;
        for (let i = 0; i < level.wordCount; i++) {
            if (currentClean[i] !== expectedClean[i]) {
                allMatch = false;
                break;
            }
        }

        if (allMatch) {
            // SUCCESS!
            state.isSolved = true;
            playTone('correct');

            // Update progress
            if (!state.completedLevels.includes(level.id)) {
                state.completedLevels.push(level.id);
            }
            state.levelStars[level.id] = 3;

            // Unlock next level
            if (level.id === state.unlockedLevel && state.unlockedLevel < 30) {
                state.unlockedLevel = level.id + 1;
            }

            saveProgress();

            // Re-render to display grammar colors and overlay
            renderStudio();

            // Speak diacritized sentence
            speakSentence(level.fullSentence);

            // Sync with global app stars if app exists
            if (window.app && app.state) {
                app.state.stars = (app.state.stars || 0) + 3;
                app.saveState();
            }
        } else {
            // ERROR SHAKE
            state.lives = Math.max(0, state.lives - 1);
            playTone('wrong');

            // Find first error
            let firstErrIdx = currentClean.findIndex((w, i) => w !== expectedClean[i]);
            const roboText = document.getElementById('sm-robo-text');
            if (roboText) {
                roboText.innerHTML = `❌ انتبهي يا ميرنا! الخانة رقم ${firstErrIdx + 1} تحتاج تعديلاً. ${level.hint}`;
            }

            // Highlight the wrong slot
            const slotEl = document.getElementById(`sm-slot-${firstErrIdx}`);
            if (slotEl) {
                slotEl.classList.add('wrong');
                setTimeout(() => slotEl.classList.remove('wrong'), 800);
            }
            const inputEl = document.getElementById(`sm-input-${firstErrIdx}`);
            if (inputEl) {
                inputEl.classList.add('wrong');
                setTimeout(() => inputEl.classList.remove('wrong'), 800);
            }
        }
    }

    function useHint() {
        if (!state.currentLevel) return;
        const level = state.currentLevel;
        const roboText = document.getElementById('sm-robo-text');
        if (roboText) {
            roboText.innerHTML = `💡 نصيحة روبو: ${level.hint}`;
        }
        playCurrentSentence();
    }

    function clearAll() {
        if (!state.currentLevel || state.isSolved) return;
        state.slots = new Array(state.currentLevel.wordCount).fill(null);
        state.writtenWords = new Array(state.currentLevel.wordCount).fill('');
        renderStudio();
    }

    function playCurrentSentence() {
        if (!state.currentLevel) return;
        speakSentence(state.currentLevel.fullSentence);
    }

    function returnToMap() {
        stopAllAudio();
        renderMap();
    }

    function nextLevel() {
        if (!state.currentLevel) return;
        const nextId = state.currentLevel.id + 1;
        if (nextId <= 30) {
            startLevel(nextId);
        } else {
            returnToMap();
        }
    }

    // ── 7. PUBLIC INTERFACE ───────────────────────────────────────────────
    return {
        init: (containerEl, challengeData) => {
            containerElement = containerEl;
            loadProgress();

            if (challengeData && challengeData.levelId) {
                startLevel(challengeData.levelId);
            } else {
                renderMap();
            }
        },

        openMap: (containerEl) => {
            if (containerEl) containerElement = containerEl;
            loadProgress();
            renderMap();
        },

        selectTrack: (trackId) => selectTrack(trackId),
        startLevel: (levelId) => startLevel(levelId),
        switchMode: (mode) => switchMode(mode),
        tapWord: (word, pillIndex) => tapWord(word, pillIndex),
        removeSlotWord: (slotIndex) => removeSlotWord(slotIndex),
        onInputChange: (index, val) => onInputChange(index, val),
        onInputKeyDown: (index, evt) => onInputKeyDown(index, evt),
        checkAnswer: () => checkAnswer(),
        useHint: () => useHint(),
        clearAll: () => clearAll(),
        playCurrentSentence: () => playCurrentSentence(),
        returnToMap: () => returnToMap(),
        nextLevel: () => nextLevel(),
        cleanup: () => {
            stopAllAudio();
            audioBlobCache.forEach(url => {
                try { URL.revokeObjectURL(url); } catch (e) {}
            });
            audioBlobCache.clear();
            if (sharedAudioCtx) {
                try { sharedAudioCtx.close(); } catch (e) {}
                sharedAudioCtx = null;
            }
        }
    };
})();

if (typeof window !== 'undefined') {
    window.GrammarFun = GrammarFun;
}
