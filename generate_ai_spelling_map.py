import json

with open('scratch_curriculum.json', 'r', encoding='utf-8') as f:
    curriculum = json.load(f)

curriculum_json_str = json.dumps(curriculum, ensure_ascii=False, indent=4)

js_content = f'''// ==========================================================================
// AI SMART SPELLING MAP & STUDIO (خريطة الإملاء الذكي بالذكاء الاصطناعي)
// Specially engineered for Mirna (Grade 3 Syrian Curriculum & Child Pedagogy)
// Features: 6 Major Educational Parts, 8 Progressive Levels Per Part (48 Levels Total),
// Progressive Difficulty, OpenAI High-Fidelity Studio Voice, Tactile 3D Buttons
// ==========================================================================

(() => {{
    'use strict';

    const STORAGE_KEY = 'mirna_ai_spelling_progress_v3';

    // ── 1. THE 6 MAJOR PARTS WITH 8 PROGRESSIVE LEVELS EACH (48 LEVELS TOTAL) ──
    const PARTS = {curriculum_json_str};

    // ── 2. STATE ──────────────────────────────────────────────────────────
    let state = {{
        unlockedPart: 1, // 1 to 6
        partProgress: {{
            1: {{ unlockedLevel: 1, completedLevels: [], levelStars: {{}} }},
            2: {{ unlockedLevel: 1, completedLevels: [], levelStars: {{}} }},
            3: {{ unlockedLevel: 1, completedLevels: [], levelStars: {{}} }},
            4: {{ unlockedLevel: 1, completedLevels: [], levelStars: {{}} }},
            5: {{ unlockedLevel: 1, completedLevels: [], levelStars: {{}} }},
            6: {{ unlockedLevel: 1, completedLevels: [], levelStars: {{}} }},
        }},
        currentPartId: 1,
        currentLevelId: 1,
        currentWordIndex: 0,
        stars: 0,
        masteredCount: 0,
        activeView: 'parts', // 'parts' | 'levels' | 'studio'
        lives: 3,
        currentInput: '',
        isSpeaking: false,
    }};

    let containerElement = null;
    let audioCtx = null;

    function getAudioContext() {{
        if (!audioCtx) {{
            const AudioClass = window.AudioContext || window.webkitAudioContext;
            if (AudioClass) audioCtx = new AudioClass();
        }}
        if (audioCtx && audioCtx.state === 'suspended') {{
            audioCtx.resume();
        }}
        return audioCtx;
    }}

    // High-tech AI Sound Chimes (Synthesizer cues)
    function playRobotChime(type = 'chime') {{
        const ctx = getAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.connect(gain);
        gain.connect(ctx.destination);

        if (type === 'chime') {{
            osc.type = 'sine';
            osc.frequency.setValueAtTime(587.33, now); // D5
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.12); // A5
            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
            osc.start(now);
            osc.stop(now + 0.28);
        }} else if (type === 'scan') {{
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.linearRampToValueAtTime(659.25, now + 0.08);
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
            osc.start(now);
            osc.stop(now + 0.2);
        }} else if (type === 'success') {{
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(523.25, now); // C5
            osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
            osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
            osc.frequency.setValueAtTime(1046.5, now + 0.24); // C6
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
            osc.start(now);
            osc.stop(now + 0.45);
        }} else if (type === 'warning') {{
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(329.63, now); // E4
            osc.frequency.setValueAtTime(261.63, now + 0.12); // C4
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
            osc.start(now);
            osc.stop(now + 0.32);
        }}
    }}

    // ── 3. HIGH-FIDELITY OPENAI AI VOICE ENGINE (STUDIO VOICE) ────────────
    const DEFAULT_OPENAI_KEY = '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';

    let openAISettings = {{
        apiKey: localStorage.getItem('mirna_openai_api_key') || DEFAULT_OPENAI_KEY,
        model: localStorage.getItem('mirna_openai_model') || 'gpt-4o-mini-tts',
        voice: localStorage.getItem('mirna_openai_voice') || 'marin',
        enabled: localStorage.getItem('mirna_openai_enabled') !== 'false'
    }};

    const audioBlobCache = new Map();
    let currentAudioElement = null;

    function stopAllAudio() {{
        if (currentAudioElement) {{
            try {{
                currentAudioElement.pause();
                currentAudioElement.currentTime = 0;
            }} catch (e) {{}}
            currentAudioElement = null;
        }}
        if ('speechSynthesis' in window) {{
            window.speechSynthesis.cancel();
        }}
        state.isSpeaking = false;
        updateVoiceIndicator('ready');
    }}

    function updateVoiceIndicator(statusText) {{
        const pill = document.getElementById('ai-voice-status-pill');
        if (!pill) return;
        if (statusText === 'speaking') {{
            pill.className = 'ai-voice-status-pill speaking';
            pill.innerHTML = '<span class=\"ai-voice-wave\"></span> روبو يتحدث الآن (OpenAI)...';
            pill.style.display = 'inline-flex';
        }} else if (statusText === 'loading') {{
            pill.className = 'ai-voice-status-pill loading';
            pill.innerHTML = '⚡ جاري تحضير صوت الذكاء الاصطناعي...';
            pill.style.display = 'inline-flex';
        }} else {{
            pill.style.display = 'none';
        }}
    }}

    async function streamOpenAIAudio(text) {{
        if (!openAISettings.enabled || !openAISettings.apiKey) {{
            throw new Error('OpenAI Voice disabled or missing key');
        }}

        const cacheKey = `${{openAISettings.voice}}_${{text.trim()}}`;
        if (audioBlobCache.has(cacheKey)) {{
            return audioBlobCache.get(cacheKey);
        }}

        const response = await fetch('https://api.openai.com/v1/audio/speech', {{
            method: 'POST',
            headers: {{
                'Authorization': `Bearer ${{openAISettings.apiKey}}`,
                'Content-Type': 'application/json'
            }},
            body: JSON.stringify({{
                model: openAISettings.model || 'gpt-4o-mini-tts',
                voice: openAISettings.voice || 'marin',
                input: text,
                speed: 0.92
            }})
        }});

        if (!response.ok) {{
            throw new Error(`OpenAI TTS Error: ${{response.status}}`);
        }}

        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        audioBlobCache.set(cacheKey, blobUrl);
        return blobUrl;
    }}

    const AIVoice = {{
        speak: async (text, onEnd) => {{
            stopAllAudio();
            state.isSpeaking = true;
            updateVoiceIndicator('loading');

            try {{
                const audioUrl = await streamOpenAIAudio(text);
                updateVoiceIndicator('speaking');
                const audio = new Audio(audioUrl);
                currentAudioElement = audio;

                audio.onended = () => {{
                    state.isSpeaking = false;
                    updateVoiceIndicator('ready');
                    if (onEnd) onEnd();
                }};
                audio.onerror = () => {{
                    AIVoice.fallbackBrowserSpeech(text, onEnd);
                }};

                await audio.play();
            }} catch (err) {{
                console.warn('OpenAI TTS fallback to browser synthesis', err);
                AIVoice.fallbackBrowserSpeech(text, onEnd);
            }}
        }},

        fallbackBrowserSpeech: (text, onEnd) => {{
            if (!('speechSynthesis' in window)) {{
                if (onEnd) onEnd();
                return;
            }}
            window.speechSynthesis.cancel();
            updateVoiceIndicator('speaking');

            const cleanText = text.replace(/[،,.]/g, ' ');
            const utterance = new SpeechSynthesisUtterance(cleanText);
            utterance.lang = 'ar-SA';
            utterance.rate = 0.88;
            utterance.pitch = 1.05;

            const voices = window.speechSynthesis.getVoices();
            const arabicVoice = voices.find(v => v.lang.startsWith('ar') && (v.name.includes('Maged') || v.name.includes('Laila') || v.name.includes('Tarik') || v.name.includes('Arabic')));
            if (arabicVoice) utterance.voice = arabicVoice;

            utterance.onend = () => {{
                state.isSpeaking = false;
                updateVoiceIndicator('ready');
                if (onEnd) onEnd();
            }};
            utterance.onerror = () => {{
                state.isSpeaking = false;
                updateVoiceIndicator('ready');
                if (onEnd) onEnd();
            }};

            window.speechSynthesis.speak(utterance);
        }},

        speakWord: (wordObj) => {{
            const phrase = `الْكَلِمَةُ هِيَ: ${{wordObj.word}}.`;
            AIVoice.speak(phrase);
        }},

        speakSyllables: (wordObj) => {{
            const phrase = `التَّقْطِيعُ الصَّوْتِيُّ: ${{wordObj.syllablesSpoken || wordObj.syllables.join(' ... ')}}.`;
            AIVoice.speak(phrase);
        }},

        speakHint: (wordObj) => {{
            const phrase = `السِّرُّ الْإِمْلَائِيُّ الذَّكِيُّ: ${{wordObj.hint}}`;
            AIVoice.speak(phrase);
        }},

        speakSuccess: (wordObj) => {{
            const phrase = `مُمْتَازٌ يَا مِيرْنَا! كَلِمَةُ ${{wordObj.word}} صَحِيحَةٌ مِئَةً بِالْمِئَةِ! أَنْتِ بَطَلَةٌ رَائِعَةٌ!`;
            AIVoice.speak(phrase);
        }},

        speakLevelPassed: (levelObj) => {{
            const phrase = `أَحْسَنْتِ يَا مِيرْنَا يَا بَطَلَةَ الْإِمْلَاءِ! لَقَدْ أَتْمَمْتِ ${{levelObj.title}} بِنَجَاحٍ بَاهِرٍ وَاسْتَحْقَقْتِ النُّجُومَ!`;
            AIVoice.speak(phrase);
        }},

        speakPartPassed: (partObj) => {{
            const phrase = `مَبْرُوكٌ يَا مِيرْنَا! لَقَدْ أَنْجَزْتِ جَمِيعَ مُسْتَوَيَاتِ ${{partObj.title}} بِكَامِلِهَا، وَحَصَلْتِ عَلَى وِسَامِ إِتْقَانِ الْمَحَطَّةِ!`;
            AIVoice.speak(phrase);
        }}
    }};

    // ── 4. PROGRESS PERSISTENCE (LOCAL STORAGE) ───────────────────────────
    function loadProgress() {{
        try {{
            const data = localStorage.getItem(STORAGE_KEY);
            if (data) {{
                const parsed = JSON.parse(data);
                state.unlockedPart = parsed.unlockedPart || 1;
                state.stars = parsed.stars || 0;
                state.masteredCount = parsed.masteredCount || 0;
                if (parsed.partProgress) {{
                    state.partProgress = parsed.partProgress;
                }}
            }}
        }} catch (e) {{
            console.warn('Could not load AI spelling progress', e);
        }}

        // Ensure all 6 parts have initialized progress objects
        for (let i = 1; i <= 6; i++) {{
            if (!state.partProgress[i]) {{
                state.partProgress[i] = {{
                    unlockedLevel: 1,
                    completedLevels: [],
                    levelStars: {{}}
                }};
            }}
        }}
    }}

    function saveProgress() {{
        try {{
            localStorage.setItem(STORAGE_KEY, JSON.stringify({{
                unlockedPart: state.unlockedPart,
                partProgress: state.partProgress,
                stars: state.stars,
                masteredCount: state.masteredCount,
            }}));
        }} catch (e) {{
            console.warn('Could not save AI spelling progress', e);
        }}
    }}

    // ── 5. AI DIAGNOSTIC ENGINE ───────────────────────────────────────────
    function cleanArabic(str) {{
        if (!str) return '';
        return str.trim()
            .replace(/[\\u064B-\\u065F\\u0670]/g, '') // remove tashkeel
            .replace(/[ـ]/g, '')                   // remove tatweel
            .replace(/[،,.]/g, '')                 // remove punctuation
            .toLowerCase();
    }}

    function diagnoseInput(inputRaw, wordObj) {{
        const input = cleanArabic(inputRaw);
        const target = cleanArabic(wordObj.text);

        if (input === target) {{
            return {{
                isCorrect: true,
                title: 'تحليل الذكاء الاصطناعي: إتقان تام ١٠٠٪! 🎉',
                message: 'أحسنتِ يا ميرنا يا بطلة! كتبتِ الكلمة بجميع حروفها وقواعدها الإملائية بشكل رائع وصحيح!'
            }};
        }}

        // Specific AI diagnostics
        // 1. Ta Marbouta vs Maftouha vs Haa
        if (target.endsWith('ة') && (input.endsWith('ت') || input.endsWith('ه'))) {{
            return {{
                isCorrect: false,
                title: 'رادار الأخطاء: قاعدة التاء المربوطة (ـة) 💡',
                message: 'انتبهي يا ميرنا! جربي نطق الكلمة عند الوقف بالسكون: إذا تحولت لهاء فهي تاء مربوطة (ـة/ة) وليست تاء مفتوحة (ت)!'
            }};
        }}
        if (target.endsWith('ت') && (input.endsWith('ة') || input.endsWith('ه'))) {{
            return {{
                isCorrect: false,
                title: 'رادار الأخطاء: قاعدة التاء المفتوحة (ت) 💡',
                message: 'هذه تاء أصلية أو تاء تأنيث مفتوحة، تظل تاء عند الوقف بالسكون (تْ)، لذلك نكتب تاء مفتوحة!'
            }};
        }}
        if (target.endsWith('ه') && input.endsWith('ة')) {{
            return {{
                isCorrect: false,
                title: 'رادار الأخطاء: الهاء الأصلية بدون نقاط 💡',
                message: 'حرف الهاء ينطق هاءً في الوصل والوقف مثل (مياه)، لا نضع نقطتين فوقه!'
            }};
        }}

        // 2. Noon vs Tanween (النون الكاذبة)
        if (input.endsWith('ن') && !target.endsWith('ن')) {{
            return {{
                isCorrect: false,
                title: 'كشف النون الكاذبة! 🚨',
                message: 'احذري النون الكاذبة يا ميرنا! التنوين صوت نون زائد يختفي عند الوقف، لا تكتبي حرف النون بل ضعي تنويناً!'
            }};
        }}

        // 3. Solar Lam Omission (الـ الشمسية)
        if (target.startsWith('ال') && !input.startsWith('ال')) {{
            return {{
                isCorrect: false,
                title: 'كاشف اللام الشمسية الخفية! ☀️',
                message: 'تذكري يا ميرنا: اللام الشمسية تُكتب دائماً وإن كانت تُدغم في الحرف التالي دون أن تُلفظ!'
            }};
        }}

        // 4. Missing Long Vowels (Madd)
        if (target.includes('ا') && !input.includes('ا') && input.length < target.length) {{
            return {{
                isCorrect: false,
                title: 'فحص المدود: مد الألف مفقود! 🔎',
                message: 'استمعي جيداً للصوت الممدود، هناك حركة طويلة بالألف (ا) في الكلمة وليست مجرد فتحة قصيرة!'
            }};
        }}
        if (target.includes('و') && !input.includes('و') && input.length < target.length) {{
            return {{
                isCorrect: false,
                title: 'فحص المدود: مد الواو مفقود! 🔎',
                message: 'هناك مد بالواو (و) طويل في الكلمة، مدّي شفتيكِ واكتبي حرف الواو!'
            }};
        }}
        if (target.includes('ي') && !input.includes('ي') && input.length < target.length) {{
            return {{
                isCorrect: false,
                title: 'فحص المدود: مد الياء مفقود! 🔎',
                message: 'هناك مد بالياء (ي) مكسور وممدود في الكلمة، استمعي لنغمة الياء واكتبيها!'
            }};
        }}

        // 5. Hamza Form Errors
        if (target.includes('أ') && (input.includes('ا') || input.includes('إ'))) {{
            return {{
                isCorrect: false,
                title: 'فحص الهمزات: همزة القطع (أ) 💡',
                message: 'الهمزة هنا همزة قطع مفتوحة فوق الألف (أ)، وليست ألفاً مجردة من الهمزة!'
            }};
        }}
        if (target.includes('ؤ') && !input.includes('ؤ')) {{
            return {{
                isCorrect: false,
                title: 'فحص الهمزة المتوسطة على الواو (ؤ) 💡',
                message: 'الهمزة مضمومة أو مسبوقة بضمة، وقوة الضمة تجعلها تُكتب على واو (ؤ)!'
            }};
        }}
        if (target.includes('ئ') && !input.includes('ئ')) {{
            return {{
                isCorrect: false,
                title: 'فحص الهمزة على نبرة / ياء (ئ) 💡',
                message: 'الكسرة أقوى الحركات وتناسبها النبرة (ئ)، تفقدي موضع الهمزة واكتبيها بدقة!'
            }};
        }}

        // 6. Generic Missing / Excess Characters
        if (input.length < target.length) {{
            return {{
                isCorrect: false,
                title: 'تحليل الحروف: ينقص الكلمة بعض الحروف 🔍',
                message: `الكلمة تتكون من ${{target.length}} أحرف، كتبتِ منها ${{input.length}} فقط. استمعي للمقاطع وحاولي مجدداً!`
            }};
        }}

        return {{
            isCorrect: false,
            title: 'تحليل الذكاء الاصطناعي: مراجعة ترتيب الحروف 💡',
            message: 'راجعي حروف الكلمة ومخارج الأصوات بالضغط على زر التقطيع الصوتي لمعرفة الحرف الذي يحتاج تعديلاً!'
        }};
    }}

    // ── 6. RENDERERS: 1) MAIN 6 PARTS VIEW ─────────────────────────────────
    function renderPartsView() {{
        state.activeView = 'parts';
        stopAllAudio();

        if (!containerElement) return;

        let totalCompletedLevels = 0;
        for (let i = 1; i <= 6; i++) {{
            totalCompletedLevels += (state.partProgress[i]?.completedLevels?.length || 0);
        }}

        containerElement.innerHTML = `
            <div class=\"ai-spelling-wrapper\">
                <!-- Top Nav Bar -->
                <div class=\"ai-spelling-nav-bar\">
                    <button class=\"ai-spelling-back-btn\" onclick=\"app.goHome()\">
                        <span>← العودة للأقسام الرئيسية</span>
                    </button>
                    <div class=\"ai-spelling-stats-strip\">
                        <span class=\"ai-stat-badge gold\">⭐ ${{state.stars}} نجمة إملائية</span>
                        <span class=\"ai-stat-badge purple\">أنجزتِ ${{totalCompletedLevels}} من 48 مستوى</span>
                        <span class=\"ai-voice-badge-tag\">🎙️ صوت OpenAI Marin نشط</span>
                    </div>
                </div>

                <!-- Hero AI Assistant Header -->
                <div class=\"ai-map-hero\">
                    <div class=\"ai-map-hero-text\">
                        <div class=\"ai-hero-pill-badge\">
                            <span>🤖 خريطة الإملاء الذكي • 6 محطات كبرى • 8 مستويات لكل محطة</span>
                        </div>
                        <h2 class=\"ai-map-hero-title\">خريطة الإملاء الذكي مع روبو</h2>
                        <p class=\"ai-map-hero-desc\">
                            أهلاً بكِ يا ميرنا! تتكون رحلتنا من 6 محطات تعليمية كبرى، وفي كل محطة 8 مستويات متدرجة من السهل إلى الصعب (48 مستوى إملائياً شاملاً). اختاري محطتكِ وابدئي التحدي!
                        </p>
                    </div>
                    <div class=\"ai-map-hero-avatar\">
                        <span class=\"ai-hero-robo-face\">🤖</span>
                        <span class=\"ai-hero-robo-badge\">⚡</span>
                    </div>
                </div>

                <!-- 6 Major Parts Pathway -->
                <div class=\"ai-levels-pathway-container\">
                    ${{PARTS.map(part => {{
                        const isUnlocked = part.id <= state.unlockedPart;
                        const partData = state.partProgress[part.id] || {{ unlockedLevel: 1, completedLevels: [] }};
                        const completedLevelsCount = partData.completedLevels ? partData.completedLevels.length : 0;
                        const isCompleted = completedLevelsCount === 8;
                        const isCurrent = part.id === state.unlockedPart && !isCompleted;

                        let statusClass = 'locked';
                        let actionLabel = '<span>🔒</span> <span>مغلق</span>';
                        let btnClass = 'disabled';

                        if (isCompleted) {{
                            statusClass = 'completed';
                            actionLabel = '<span>مكتمل بنجاح</span> <span>⭐ مراجعة</span>';
                            btnClass = 'completed';
                        }} else if (isCurrent) {{
                            statusClass = 'active-current unlocked';
                            actionLabel = '<span>استكشاف المستويات الـ 8</span> <span>🚀</span>';
                            btnClass = 'primary';
                        }} else if (isUnlocked) {{
                            statusClass = 'unlocked';
                            actionLabel = '<span>دخول المحطة</span> <span>←</span>';
                            btnClass = 'primary';
                        }}

                        const progressPercent = Math.round((completedLevelsCount / 8) * 100);

                        return `
                            <div class=\"ai-level-card ${{statusClass}}\"
                                 data-part-id=\"${{part.id}}\"
                                 onclick=\"AISpellingMap.openPart(${{part.id}})\">
                                <div class=\"ai-level-left\">
                                    <div class=\"ai-level-icon-badge\">
                                        <span>${{part.icon}}</span>
                                    </div>
                                    <div class=\"ai-level-info\">
                                        <div class=\"ai-level-title-row\">
                                            <h3 class=\"ai-level-title\">المحطة ${{part.id}}: ${{part.title}}</h3>
                                            <span class=\"ai-diff-tag diff-elem\">8 مستويات متدرجة 🎯</span>
                                        </div>
                                        <p class=\"ai-level-subtitle\">${{part.subtitle}} • ${{part.desc}}</p>
                                        <div class=\"ai-level-progress-bar-wrap\">
                                            <div class=\"ai-level-progress-fill\" style=\"width: ${{progressPercent}}%\"></div>
                                        </div>
                                        <div style=\"font-size: 0.8rem; font-weight: 800; color: #8b5cf6; margin-top: 4px;\">
                                            المستويات المنجزة: ${{completedLevelsCount}} من 8 (${{progressPercent}}%)
                                        </div>
                                    </div>
                                </div>
                                <div class=\"ai-level-right\">
                                    <div class=\"ai-stars-row\">
                                        ${{isCompleted ? '⭐⭐⭐' : (completedLevelsCount > 0 ? '⭐☆☆' : '☆☆☆')}}
                                    </div>
                                    <button class=\"ai-level-btn ${{btnClass}}\">
                                        ${{actionLabel}}
                                    </button>
                                </div>
                            </div>
                        `;
                    }}).join('')}}
                </div>
            </div>
        `;
    }}

    // ── 7. RENDERERS: 2) PART'S 8 PROGRESSIVE LEVELS VIEW ──────────────────
    function renderLevelsView(partId) {{
        state.activeView = 'levels';
        state.currentPartId = partId;
        stopAllAudio();

        if (!containerElement) return;

        const part = PARTS.find(p => p.id === partId) || PARTS[0];
        const partData = state.partProgress[partId] || {{ unlockedLevel: 1, completedLevels: [] }};
        const completedCount = partData.completedLevels ? partData.completedLevels.length : 0;

        containerElement.innerHTML = `
            <div class=\"ai-spelling-wrapper\">
                <!-- Top Nav Bar -->
                <div class=\"ai-spelling-nav-bar\">
                    <button class=\"ai-spelling-back-btn\" onclick=\"AISpellingMap.returnToParts()\">
                        <span>← العودة للمحطات الست الكبرى</span>
                    </button>
                    <div class=\"ai-spelling-stats-strip\">
                        <span class=\"ai-stat-badge gold\">⭐ ${{state.stars}} نجمة</span>
                        <span class=\"ai-stat-badge purple\">المحطة ${{part.id}} من 6</span>
                        <span class=\"ai-stat-badge\">أنجزتِ ${{completedCount}} من 8 مستويات</span>
                    </div>
                </div>

                <!-- Part Hero Header -->
                <div class=\"ai-map-hero\">
                    <div class=\"ai-map-hero-text\">
                        <div class=\"ai-hero-pill-badge\">
                            <span>${{part.icon}} ${{part.title}} • 8 مستويات متدرجة الصعوبة</span>
                        </div>
                        <h2 class=\"ai-map-hero-title\">مستويات: ${{part.title}}</h2>
                        <p class=\"ai-map-hero-desc\">
                            أهلاً بكِ يا ميرنا في ${{part.title}}! أمامكِ 8 مستويات تبدأ من السهل وصولاً إلى التحدي النهائي والإتقان. كل مستوى يضم كلمات جديدة لتطوير مهارتكِ خطوة بخطوة! 🌟
                        </p>
                    </div>
                    <div class=\"ai-map-hero-avatar\">
                        <span class=\"ai-hero-robo-face\">${{part.icon}}</span>
                        <span class=\"ai-hero-robo-badge\">8</span>
                    </div>
                </div>

                <!-- 8 Progressive Levels Cards -->
                <div class=\"ai-levels-pathway-container\">
                    ${{part.levels.map(level => {{
                        const isUnlocked = level.id <= partData.unlockedLevel;
                        const isCompleted = partData.completedLevels && partData.completedLevels.includes(level.id);
                        const isCurrent = level.id === partData.unlockedLevel && !isCompleted;

                        let statusClass = 'locked';
                        let actionLabel = '<span>🔒</span> <span>مغلق</span>';
                        let btnClass = 'disabled';

                        if (isCompleted) {{
                            statusClass = 'completed';
                            actionLabel = '<span>مكتمل</span> <span>⭐ مراجعة</span>';
                            btnClass = 'completed';
                        }} else if (isCurrent) {{
                            statusClass = 'active-current unlocked';
                            actionLabel = '<span>ابدئي التحدي الآن</span> <span>🚀</span>';
                            btnClass = 'primary';
                        }} else if (isUnlocked) {{
                            statusClass = 'unlocked';
                            actionLabel = '<span>دخول المستوى</span> <span>←</span>';
                            btnClass = 'primary';
                        }}

                        return `
                            <div class=\"ai-level-card ${{statusClass}}\"
                                 data-level-id=\"${{level.id}}\"
                                 onclick=\"AISpellingMap.startLevel(${{part.id}}, ${{level.id}})\">
                                <div class=\"ai-level-left\">
                                    <div class=\"ai-level-icon-badge\">
                                        <span>${{level.icon}}</span>
                                    </div>
                                    <div class=\"ai-level-info\">
                                        <div class=\"ai-level-title-row\">
                                            <h3 class=\"ai-level-title\">المستوى ${{level.id}}: ${{level.title}}</h3>
                                            <span class=\"ai-diff-tag ${{level.diffClass}}\">${{level.diffLabel}}</span>
                                            <span style=\"font-size: 0.78rem; font-weight: 800; color: #64748b; background: #f1f5f9; padding: 2px 10px; border-radius: 999px;\">
                                                ${{level.words.length}} كلمات جديدة 📝
                                            </span>
                                        </div>
                                        <p class=\"ai-level-subtitle\">${{level.subtitle}} • ${{level.desc}}</p>
                                        <div class=\"ai-level-progress-bar-wrap\">
                                            <div class=\"ai-level-progress-fill\" style=\"width: ${{isCompleted ? 100 : (isCurrent ? 35 : 0)}}%\"></div>
                                        </div>
                                    </div>
                                </div>
                                <div class=\"ai-level-right\">
                                    <div class=\"ai-stars-row\">
                                        ${{isCompleted ? '⭐⭐⭐' : (isCurrent ? '⭐☆☆' : '☆☆☆')}}
                                    </div>
                                    <button class=\"ai-level-btn ${{btnClass}}\">
                                        ${{actionLabel}}
                                    </button>
                                </div>
                            </div>
                        `;
                    }}).join('')}}
                </div>
            </div>
        `;
    }}

    // ── 8. RENDERERS: 3) AI SPELLING STUDIO WORKSPACE ──────────────────────
    function renderStudioView(partId, levelId) {{
        state.activeView = 'studio';
        state.currentPartId = partId;
        state.currentLevelId = levelId;
        stopAllAudio();

        const part = PARTS.find(p => p.id === partId) || PARTS[0];
        const level = part.levels.find(l => l.id === levelId) || part.levels[0];
        const currentWord = level.words[state.currentWordIndex] || level.words[0];
        const targetClean = cleanArabic(currentWord.text);
        const targetArr = targetClean.split('');

        // Prepare letter pool for keyboard
        const alphabet = ['ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي', 'ة', 'أ', 'إ', 'آ', 'ؤ', 'ئ', 'ء', 'ى'];
        const wordLetters = Array.from(new Set(targetArr));
        const distractors = alphabet.filter(l => !wordLetters.includes(l)).slice(0, 10);
        const keyboardTiles = [...wordLetters, ...distractors].sort(() => Math.random() - 0.5);

        containerElement.innerHTML = `
            <div class=\"ai-spelling-wrapper\">
                <!-- Top Nav Bar -->
                <div class=\"ai-spelling-nav-bar\">
                    <button class=\"ai-spelling-back-btn\" onclick=\"AISpellingMap.returnToLevels()\">
                        <span>← العودة لمستويات المحطة (${{part.title}})</span>
                    </button>
                    <div class=\"ai-spelling-stats-strip\">
                        <span class=\"ai-stat-badge gold\">⭐ ${{state.stars}} نجمة</span>
                        <span class=\"ai-stat-badge purple\">المحطة ${{part.id}} • المستوى ${{level.id}} من 8 (${{level.diffLabel}})</span>
                    </div>
                </div>

                <!-- AI Spelling Studio Workspace -->
                <div class=\"ai-studio-card\">

                    <!-- Studio Header Bar -->
                    <div class=\"ai-studio-header\">
                        <div class=\"ai-studio-title-group\">
                            <div class=\"ai-studio-icon\"><span>${{level.icon}}</span></div>
                            <div>
                                <h3 class=\"ai-studio-title\">${{level.title}}</h3>
                                <p class=\"ai-studio-subtitle\">${{part.title}} • ${{level.subtitle}}</p>
                            </div>
                        </div>
                        <div class=\"ai-studio-meta\">
                            <span class=\"ai-word-counter-pill\">الكلمة ${{state.currentWordIndex + 1}} من ${{level.words.length}}</span>
                            <span class=\"ai-lives-pill\" id=\"ai-lives-display\">❤️❤️❤️</span>
                        </div>
                    </div>

                    <!-- Robo AI Tutor Card -->
                    <div class=\"ai-tutor-card\">
                        <div class=\"ai-tutor-avatar-wrap\">
                            <div class=\"ai-tutor-avatar\">
                                <span class=\"ai-robo-face\">🤖</span>
                                <span class=\"ai-robo-badge\">⚡</span>
                            </div>
                            <span class=\"ai-tutor-tag\">روبو الذكي 🤖</span>
                        </div>
                        <div class=\"ai-tutor-speech-bubble\">
                            <p class=\"ai-speech-text\" id=\"ai-speech-bubble-text\">
                                مرحباً يا ميرنا! استمعي للكلمة جيداً بصوت الذكاء الاصطناعي (OpenAI Marin)، ثم اكتبيها بحروفها الصحيحة! 🎧✨
                            </p>
                            <div class=\"ai-voice-status-pill\" id=\"ai-voice-status-pill\" style=\"display:none;\"></div>
                        </div>
                    </div>

                    <!-- AI Audio Control Deck -->
                    <div class=\"ai-audio-deck\">
                        <button class=\"ai-sound-btn btn-ai-speak\" onclick=\"AISpellingMap.playCurrentWord()\">
                            <span>🔊 نطق الذكاء الاصطناعي (OpenAI)</span>
                        </button>
                        <button class=\"ai-sound-btn btn-ai-syllables\" onclick=\"AISpellingMap.playSyllables()\">
                            <span>🔬 التقطيع الصوتي الذكي</span>
                        </button>
                        <button class=\"ai-sound-btn btn-ai-hint\" onclick=\"AISpellingMap.playHint()\">
                            <span>💡 السر الإملائي الذكي</span>
                        </button>
                    </div>

                    <!-- Visual Letter Slots -->
                    <div class=\"ai-slots-container\" id=\"ai-letter-slots\">
                        ${{targetArr.map((_, i) => `<div class=\"ai-letter-slot\" id=\"ai-slot-${{i}}\"></div>`).join('')}}
                    </div>

                    <!-- Live Text Input Row -->
                    <div class=\"ai-input-row\">
                        <input type=\"text\"
                               id=\"ai-word-input-field\"
                               class=\"ai-word-input\"
                               placeholder=\"اكتبي الكلمة هنا يا ميرنا...\"
                               autocomplete=\"off\"
                               autocorrect=\"off\"
                               autocapitalize=\"off\"
                               spellcheck=\"false\"
                               oninput=\"AISpellingMap.onInputChange(this.value)\"
                               onkeydown=\"if(event.key==='Enter') AISpellingMap.submitWord()\" />
                        <button class=\"ai-clear-btn\" onclick=\"AISpellingMap.clearInput()\">↩ مسح</button>
                    </div>

                    <!-- On-Screen Smart Arabic Keyboard Tiles -->
                    <div class=\"ai-keyboard-section\">
                        <div class=\"ai-keyboard-title\">لوحة الحروف الذكية للضغط باللمس ⌨️</div>
                        <div class=\"ai-keyboard-grid\">
                            ${{keyboardTiles.map(letter => `
                                <button class=\"ai-key-btn\" onclick=\"AISpellingMap.appendLetter('${{letter}}')\">${{letter}}</button>
                            `).join('')}}
                            <button class=\"ai-key-btn special-key\" onclick=\"AISpellingMap.backspace()\">⌫ حذف</button>
                            <button class=\"ai-key-btn special-key space-key\" onclick=\"AISpellingMap.appendLetter(' ')\">مسافة</button>
                        </div>
                    </div>

                    <!-- AI Diagnostic Alert Card -->
                    <div class=\"ai-diagnostic-card\" id=\"ai-diagnostic-card\" style=\"display: none;\">
                        <div class=\"ai-diag-icon\" id=\"ai-diag-icon\">💡</div>
                        <div class=\"ai-diag-content\">
                            <h4 class=\"ai-diag-title\" id=\"ai-diag-title\">تحليل الذكاء الاصطناعي</h4>
                            <p class=\"ai-diag-text\" id=\"ai-diag-text\"></p>
                        </div>
                    </div>

                    <!-- Action Footer with Tactile 3D Buttons -->
                    <div class=\"ai-studio-footer\">
                        <button class=\"ai-check-submit-btn\" id=\"ai-submit-btn\" onclick=\"AISpellingMap.submitWord()\">
                            <span>فحص الإملاء بالذكاء الاصطناعي</span>
                            <span>✨</span>
                        </button>
                        <button class=\"ai-next-word-btn\" id=\"ai-next-btn\" style=\"display: none;\" onclick=\"AISpellingMap.nextWord()\">
                            <span>الكلمة التالية</span>
                            <span>🚀←</span>
                        </button>
                    </div>

                </div>
            </div>
        `;

        // Automatically pronounce word when loaded
        setTimeout(() => {{
            AIVoice.speakWord(currentWord);
            const inputEl = document.getElementById('ai-word-input-field');
            if (inputEl) inputEl.focus();
        }}, 350);
    }}

    // ── 9. INTERACTIVE INPUT & DIAGNOSTIC HANDLERS ─────────────────────────
    function onInputChange(val) {{
        state.currentInput = val;
        const clean = cleanArabic(val);
        const chars = clean.split('');

        const slots = document.querySelectorAll('.ai-letter-slot');
        slots.forEach((slot, idx) => {{
            if (chars[idx]) {{
                slot.textContent = chars[idx];
                slot.classList.add('filled');
            }} else {{
                slot.textContent = '';
                slot.classList.remove('filled');
            }}
        }});
    }}

    function appendLetter(char) {{
        const inputEl = document.getElementById('ai-word-input-field');
        if (!inputEl) return;
        inputEl.value += char;
        onInputChange(inputEl.value);
        inputEl.focus();
    }}

    function backspace() {{
        const inputEl = document.getElementById('ai-word-input-field');
        if (!inputEl) return;
        inputEl.value = inputEl.value.slice(0, -1);
        onInputChange(inputEl.value);
        inputEl.focus();
    }}

    function clearInput() {{
        const inputEl = document.getElementById('ai-word-input-field');
        if (inputEl) {{
            inputEl.value = '';
            onInputChange('');
            inputEl.focus();
        }}
        const diagCard = document.getElementById('ai-diagnostic-card');
        if (diagCard) diagCard.style.display = 'none';
    }}

    function playCurrentWord() {{
        const part = PARTS.find(p => p.id === state.currentPartId) || PARTS[0];
        const level = part.levels.find(l => l.id === state.currentLevelId) || part.levels[0];
        const currentWord = level.words[state.currentWordIndex];
        if (currentWord) {{
            const speechBubble = document.getElementById('ai-speech-bubble-text');
            if (speechBubble) {{
                speechBubble.innerHTML = `🎧 استمعي لنطق الكلمة بدقة: <span class=\"ai-speech-highlight\">${{currentWord.word}}</span>`;
            }}
            AIVoice.speakWord(currentWord);
        }}
    }}

    function playSyllables() {{
        const part = PARTS.find(p => p.id === state.currentPartId) || PARTS[0];
        const level = part.levels.find(l => l.id === state.currentLevelId) || part.levels[0];
        const currentWord = level.words[state.currentWordIndex];
        if (currentWord) {{
            const speechBubble = document.getElementById('ai-speech-bubble-text');
            if (speechBubble) {{
                speechBubble.innerHTML = `🔬 التحليل الصوتي للمقاطع: <span class=\"ai-speech-highlight\">${{currentWord.syllables.join(' + ')}}</span>`;
            }}
            AIVoice.speakSyllables(currentWord);
        }}
    }}

    function playHint() {{
        const part = PARTS.find(p => p.id === state.currentPartId) || PARTS[0];
        const level = part.levels.find(l => l.id === state.currentLevelId) || part.levels[0];
        const currentWord = level.words[state.currentWordIndex];
        if (currentWord) {{
            const speechBubble = document.getElementById('ai-speech-bubble-text');
            if (speechBubble) {{
                speechBubble.innerHTML = `💡 السر الإملائي: <span class=\"ai-speech-highlight\">${{currentWord.hint}}</span>`;
            }}
            AIVoice.speakHint(currentWord);
        }}
    }}

    function submitWord() {{
        const inputEl = document.getElementById('ai-word-input-field');
        const userText = inputEl ? inputEl.value : state.currentInput;
        if (!userText || !userText.trim()) {{
            playRobotChime('warning');
            AIVoice.speak('اكتبي الكلمة أولاً يا ميرنا في الخانة المخصصة لنقوم بفحصها!');
            return;
        }}

        const part = PARTS.find(p => p.id === state.currentPartId) || PARTS[0];
        const level = part.levels.find(l => l.id === state.currentLevelId) || part.levels[0];
        const currentWord = level.words[state.currentWordIndex];
        const result = diagnoseInput(userText, currentWord);

        const diagCard = document.getElementById('ai-diagnostic-card');
        const diagIcon = document.getElementById('ai-diag-icon');
        const diagTitle = document.getElementById('ai-diag-title');
        const diagText = document.getElementById('ai-diag-text');
        const speechBubble = document.getElementById('ai-speech-bubble-text');
        const submitBtn = document.getElementById('ai-submit-btn');
        const nextBtn = document.getElementById('ai-next-btn');

        if (result.isCorrect) {{
            // 🎉 SUCCESS
            playRobotChime('success');
            if (typeof Utils !== 'undefined' && Utils.triggerConfetti) Utils.triggerConfetti();

            state.stars += 3;
            state.masteredCount++;
            saveProgress();

            if (diagCard) {{
                diagCard.className = 'ai-diagnostic-card success';
                diagCard.style.display = 'flex';
            }}
            if (diagIcon) diagIcon.textContent = '🎉';
            if (diagTitle) diagTitle.textContent = result.title;
            if (diagText) diagText.textContent = result.message;
            if (speechBubble) speechBubble.innerHTML = `رائع يا ميرنا! <span class=\"ai-speech-highlight\">${{currentWord.word}}</span> صحيحة ١٠٠٪! تابعي تقدمكِ المذهل! 🌟`;

            if (nextBtn) nextBtn.style.display = 'inline-flex';
            if (submitBtn) submitBtn.style.display = 'none';

            // High-fidelity voice response
            AIVoice.speakSuccess(currentWord);

        }} else {{
            // ❌ MISTAKE / DIAGNOSTIC WARNING
            playRobotChime('warning');
            if (diagCard) {{
                diagCard.className = 'ai-diagnostic-card warning';
                diagCard.style.display = 'flex';
            }}
            if (diagIcon) diagIcon.textContent = '🚨';
            if (diagTitle) diagTitle.textContent = result.title;
            if (diagText) diagText.textContent = result.message;
            if (speechBubble) speechBubble.textContent = result.message;

            // Highlight slots wrong
            const slots = document.querySelectorAll('.ai-letter-slot');
            slots.forEach(s => s.classList.add('wrong'));
            setTimeout(() => slots.forEach(s => s.classList.remove('wrong')), 600);

            AIVoice.speak(result.message);
        }}
    }}

    function nextWord() {{
        const part = PARTS.find(p => p.id === state.currentPartId) || PARTS[0];
        const level = part.levels.find(l => l.id === state.currentLevelId) || part.levels[0];

        if (state.currentWordIndex + 1 < level.words.length) {{
            state.currentWordIndex++;
            state.currentInput = '';
            renderStudioView(state.currentPartId, state.currentLevelId);
        }} else {{
            // Completed All Words in this Level!
            completeLevel(part, level);
        }}
    }}

    function completeLevel(part, level) {{
        playRobotChime('success');
        if (typeof Utils !== 'undefined' && Utils.triggerConfetti) Utils.triggerConfetti();

        const partProg = state.partProgress[part.id] || {{ unlockedLevel: 1, completedLevels: [] }};

        // Mark level completed if not already marked
        if (!partProg.completedLevels.includes(level.id)) {{
            partProg.completedLevels.push(level.id);
        }}

        // Unlock next level within this part
        if (partProg.unlockedLevel <= level.id && level.id < 8) {{
            partProg.unlockedLevel = level.id + 1;
        }}

        state.stars += 10;
        saveProgress();

        // Check if all 8 levels of this part are completed!
        if (level.id === 8 || partProg.completedLevels.length === 8) {{
            triggerPartVictory(part);
            return;
        }}

        // Level Victory Overlay
        const overlay = document.createElement('div');
        overlay.className = 'ai-victory-overlay';
        overlay.innerHTML = `
            <div class=\"ai-victory-box\">
                <div class=\"ai-trophy-icon\">🎉⭐</div>
                <h2 class=\"ai-victory-title\">أحسنتِ يا ميرنا يا بطلة! 🌟</h2>
                <div class=\"ai-victory-badge\">أكملتِ ${{level.title}} بنجاح وتفوق! ⭐⭐⭐</div>
                <p class=\"ai-victory-desc\">
                    لقد أتقنتِ جميع كلمات هذا المستوى الإملائي بذكاء وبراعة. والآن فُتح لكِ المستوى ${{level.id + 1}} من أصل 8 مستويات في ${{part.title}}!
                </p>
                <div style=\"display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin-top: 18px;\">
                    <button class=\"ai-victory-btn\" onclick=\"AISpellingMap.startLevel(${{part.id}}, ${{level.id + 1}})\">
                        <span>المستوى التالي (${{level.id + 1}}) 🚀←</span>
                    </button>
                    <button class=\"ai-victory-btn\" style=\"background: linear-gradient(135deg, #475569, #334155);\" onclick=\"AISpellingMap.returnToLevels()\">
                        <span>خريطة المستويات 🗺️</span>
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        AIVoice.speakLevelPassed(level);
    }}

    function triggerPartVictory(part) {{
        playRobotChime('success');
        if (typeof Utils !== 'undefined' && Utils.triggerConfetti) Utils.triggerConfetti();

        // Unlock next part if available!
        if (state.unlockedPart <= part.id && part.id < 6) {{
            state.unlockedPart = part.id + 1;
            if (!state.partProgress[part.id + 1]) {{
                state.partProgress[part.id + 1] = {{ unlockedLevel: 1, completedLevels: [] }};
            }}
        }}

        state.stars += 25; // Big bonus for finishing a full part!
        saveProgress();

        const overlay = document.createElement('div');
        overlay.className = 'ai-victory-overlay';
        overlay.innerHTML = `
            <div class=\"ai-victory-box\">
                <div class=\"ai-trophy-icon\">🏆👑</div>
                <h2 class=\"ai-victory-title\">تتويج بطلة الإملاء: ميرنا! 🌟</h2>
                <div class=\"ai-victory-badge\" style=\"background: linear-gradient(135deg, #f59e0b, #d97706); color: #fff;\">
                    أنجزتِ كافة المستويات الـ 8 في ${{part.title}} بالكامل! 🏆
                </div>
                <p class=\"ai-victory-desc\">
                    مبروك يا ميرنا! لقد أثبتتِ قدرة فائقة على إتقان جميع المهارات الإملائية المتدرجة في هذه المحطة كاملةً، وحصلتِ على وسام الإتقان وفُتحت لكِ المحطة التالية!
                </p>
                <div style=\"display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin-top: 18px;\">
                    ${{part.id < 6 ? `
                        <button class=\"ai-victory-btn\" onclick=\"AISpellingMap.openPart(${{part.id + 1}})\">
                            <span>الانتقال للمحطة التالية (${{part.id + 1}}) 🚀←</span>
                        </button>
                    ` : `
                        <button class=\"ai-victory-btn\" onclick=\"AISpellingMap.returnToParts()\">
                            <span>تاج عبقرية الإملاء الكامل 👑</span>
                        </button>
                    `}}
                    <button class=\"ai-victory-btn\" style=\"background: linear-gradient(135deg, #475569, #334155);\" onclick=\"AISpellingMap.returnToParts()\">
                        <span>خريطة المحطات 🗺️</span>
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        AIVoice.speakPartPassed(part);
    }}

    function onVictoryDismiss() {{
        const overlay = document.querySelector('.ai-victory-overlay');
        if (overlay) overlay.remove();
        state.currentWordIndex = 0;
        state.currentInput = '';
        renderLevelsView(state.currentPartId);
    }}

    function openPart(partId) {{
        if (partId > state.unlockedPart) {{
            playRobotChime('warning');
            AIVoice.speak('أكملي المحطات السابقة أولاً يا ميرنا لتفتحي هذه المحطة المتقدمة!');
            return;
        }}
        const overlay = document.querySelector('.ai-victory-overlay');
        if (overlay) overlay.remove();
        state.currentPartId = partId;
        renderLevelsView(partId);
    }}

    function returnToParts() {{
        const overlay = document.querySelector('.ai-victory-overlay');
        if (overlay) overlay.remove();
        stopAllAudio();
        renderPartsView();
    }}

    function startLevel(partId, levelId) {{
        const partData = state.partProgress[partId] || {{ unlockedLevel: 1, completedLevels: [] }};
        if (levelId > partData.unlockedLevel) {{
            playRobotChime('warning');
            AIVoice.speak('أكملي المستويات السابقة في هذه المحطة أولاً لتفتحي هذا المستوى يا ميرنا!');
            return;
        }}
        const overlay = document.querySelector('.ai-victory-overlay');
        if (overlay) overlay.remove();
        state.currentPartId = partId;
        state.currentLevelId = levelId;
        state.currentWordIndex = 0;
        state.currentInput = '';
        renderStudioView(partId, levelId);
    }}

    function returnToLevels() {{
        const overlay = document.querySelector('.ai-victory-overlay');
        if (overlay) overlay.remove();
        stopAllAudio();
        renderLevelsView(state.currentPartId || 1);
    }}

    function returnToPathway() {{
        if (state.activeView === 'studio') {{
            returnToLevels();
        }} else {{
            returnToParts();
        }}
    }}

    // ── 10. GUARANTEED TACTILE 3D BUTTON STYLES INJECTION ───────────────────
    function injectButtonStyles() {{
        let styleEl = document.getElementById('ai-spelling-dynamic-button-styles');
        if (!styleEl) {{
            styleEl = document.createElement('style');
            styleEl.id = 'ai-spelling-dynamic-button-styles';
            document.head.appendChild(styleEl);
        }}
        styleEl.textContent = `
/* ─── AI SPELLING GUARANTEED BUTTON STYLES ─── */
.ai-level-btn,
.ai-level-action-btn {{
    padding: 12px 28px !important;
    border-radius: 999px !important;
    font-size: 1.02rem !important;
    font-weight: 900 !important;
    font-family: 'Cairo', sans-serif !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 8px !important;
    white-space: nowrap !important;
    transition: all 0.22s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
    outline: none !important;
    user-select: none !important;
    text-decoration: none !important;
    position: relative !important;
}}

/* 🚀 'ابدئي التحدي الآن 🚀' */
.ai-level-btn.primary,
.ai-level-card.active-current .ai-level-btn,
.ai-level-card.active-current .ai-level-action-btn {{
    background: linear-gradient(135deg, #7c3aed 0%, #a855f7 48%, #c026d3 100%) !important;
    color: #ffffff !important;
    border: 2px solid rgba(255, 255, 255, 0.65) !important;
    box-shadow: 0 5px 0 #581c87, 0 10px 22px rgba(124, 58, 237, 0.45) !important;
    cursor: pointer !important;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.25) !important;
    animation: startLevelPulse 2.4s infinite ease-in-out !important;
}}

.ai-level-btn.primary:hover,
.ai-level-card.active-current .ai-level-btn:hover {{
    transform: translateY(-2px) scale(1.03) !important;
    background: linear-gradient(135deg, #6d28d9 0%, #9333ea 50%, #d946ef 100%) !important;
    box-shadow: 0 7px 0 #581c87, 0 14px 28px rgba(124, 58, 237, 0.6) !important;
}}

.ai-level-btn.primary:active,
.ai-level-card.active-current .ai-level-btn:active {{
    transform: translateY(3px) !important;
    box-shadow: 0 1px 0 #581c87, 0 4px 10px rgba(124, 58, 237, 0.3) !important;
}}

/* 🔒 '🔒 مغلق' */
.ai-level-btn.disabled,
.ai-level-card.locked .ai-level-btn,
.ai-level-card.locked .ai-level-action-btn {{
    background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%) !important;
    color: #475569 !important;
    border: 1.5px solid #cbd5e1 !important;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8) !important;
    cursor: not-allowed !important;
    opacity: 1 !important;
    font-weight: 800 !important;
    font-size: 0.95rem !important;
}}

.ai-level-btn.disabled:hover,
.ai-level-card.locked .ai-level-btn:hover {{
    transform: none !important;
    background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%) !important;
    border-color: #94a3b8 !important;
    color: #334155 !important;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.9) !important;
}}

/* ⭐ 'مكتمل بنجاح ⭐ مراجعة' */
.ai-level-btn.completed,
.ai-level-card.completed .ai-level-btn {{
    background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%) !important;
    color: #047857 !important;
    border: 1.8px solid #6ee7b7 !important;
    box-shadow: 0 3px 0 #059669, 0 4px 12px rgba(16, 185, 129, 0.2) !important;
    cursor: pointer !important;
    font-weight: 900 !important;
}}

.ai-level-card.completed .ai-level-btn:hover {{
    background: linear-gradient(135deg, #10b981 0%, #059669 100%) !important;
    color: #ffffff !important;
    transform: translateY(-2px) !important;
    box-shadow: 0 5px 0 #047857, 0 8px 18px rgba(16, 185, 129, 0.35) !important;
}}

/* ✨ 'فحص الإملاء بالذكاء الاصطناعي ✨' */
.ai-check-submit-btn,
.ai-submit-scan-btn {{
    padding: 16px 46px !important;
    min-height: 58px !important;
    border-radius: 999px !important;
    border: 2.5px solid rgba(255, 255, 255, 0.7) !important;
    background: linear-gradient(135deg, #059669 0%, #10b981 45%, #06b6d4 100%) !important;
    color: #ffffff !important;
    font-size: 1.25rem !important;
    font-weight: 900 !important;
    font-family: 'Cairo', sans-serif !important;
    cursor: pointer !important;
    box-shadow: 0 6px 0 #047857, 0 12px 28px rgba(16, 185, 129, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.4) !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 12px !important;
    white-space: nowrap !important;
    transition: all 0.22s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
    outline: none !important;
    user-select: none !important;
    position: relative !important;
    overflow: hidden !important;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.35) !important;
    animation: aiCheckBtnPulse 2.4s infinite ease-in-out !important;
}}

.ai-check-submit-btn:hover {{
    transform: translateY(-2px) scale(1.02) !important;
    background: linear-gradient(135deg, #047857 0%, #059669 45%, #0891b2 100%) !important;
    box-shadow: 0 8px 0 #047857, 0 16px 36px rgba(16, 185, 129, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.5) !important;
}}

.ai-check-submit-btn:active {{
    transform: translateY(4px) scale(0.98) !important;
    box-shadow: 0 2px 0 #047857, 0 6px 14px rgba(16, 185, 129, 0.35) !important;
}}

/* 🚀 'الكلمة التالية 🚀←' */
.ai-next-word-btn {{
    padding: 16px 48px !important;
    min-height: 58px !important;
    border-radius: 999px !important;
    border: 2.5px solid rgba(255, 255, 255, 0.7) !important;
    background: linear-gradient(135deg, #7c3aed 0%, #6366f1 45%, #ec4899 100%) !important;
    color: #ffffff !important;
    font-size: 1.25rem !important;
    font-weight: 900 !important;
    font-family: 'Cairo', sans-serif !important;
    cursor: pointer !important;
    box-shadow: 0 6px 0 #4c1d95, 0 12px 28px rgba(124, 58, 237, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.4) !important;
    display: none;
    align-items: center !important;
    justify-content: center !important;
    gap: 12px !important;
    white-space: nowrap !important;
    transition: all 0.22s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
    outline: none !important;
    user-select: none !important;
    position: relative !important;
    overflow: hidden !important;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.35) !important;
    animation: nextWordPulse 1.6s infinite ease-in-out !important;
}}

.ai-next-word-btn:hover {{
    transform: translateY(-2px) scale(1.03) !important;
    background: linear-gradient(135deg, #6d28d9 0%, #4f46e5 45%, #db2777 100%) !important;
    box-shadow: 0 8px 0 #4c1d95, 0 16px 36px rgba(124, 58, 237, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.5) !important;
}}

.ai-next-word-btn:active {{
    transform: translateY(4px) scale(0.98) !important;
    box-shadow: 0 2px 0 #4c1d95, 0 6px 14px rgba(124, 58, 237, 0.35) !important;
}}

@keyframes startLevelPulse {{
    0%, 100% {{
        box-shadow: 0 5px 0 #581c87, 0 10px 22px rgba(124, 58, 237, 0.45);
    }}
    50% {{
        box-shadow: 0 5px 0 #581c87, 0 12px 26px rgba(124, 58, 237, 0.6), 0 0 0 8px rgba(168, 85, 247, 0.2);
    }}
}}

@keyframes aiCheckBtnPulse {{
    0%, 100% {{
        box-shadow: 0 6px 0 #047857, 0 12px 28px rgba(16, 185, 129, 0.45);
    }}
    50% {{
        box-shadow: 0 6px 0 #047857, 0 16px 34px rgba(16, 185, 129, 0.65), 0 0 0 8px rgba(16, 185, 129, 0.15);
    }}
}}

@keyframes nextWordPulse {{
    0%, 100% {{
        transform: translateY(0) scale(1);
        box-shadow: 0 6px 0 #4c1d95, 0 12px 28px rgba(124, 58, 237, 0.5);
    }}
    50% {{
        transform: translateY(-3px) scale(1.03);
        box-shadow: 0 6px 0 #4c1d95, 0 16px 34px rgba(124, 58, 237, 0.7), 0 0 0 8px rgba(124, 58, 237, 0.2);
    }}
}}
        `;
    }}

    // ── 11. PUBLIC ENGINE INTERFACE ────────────────────────────────────────
    const AISpellingMap = {{
        init: (container) => {{
            containerElement = container;
            injectButtonStyles();
            loadProgress();
            renderPartsView();
        }},

        openPart: (partId) => {{
            openPart(partId);
        }},

        returnToParts: () => {{
            returnToParts();
        }},

        startLevel: (partId, levelId) => {{
            startLevel(partId, levelId);
        }},

        returnToLevels: () => {{
            returnToLevels();
        }},

        returnToPathway: () => {{
            returnToPathway();
        }},

        playCurrentWord: () => {{
            playCurrentWord();
        }},

        playSyllables: () => {{
            playSyllables();
        }},

        playHint: () => {{
            playHint();
        }},

        submitWord: () => {{
            submitWord();
        }},

        nextWord: () => {{
            nextWord();
        }},

        appendLetter: (letter) => {{
            appendLetter(letter);
        }},

        backspace: () => {{
            backspace();
        }},

        clearInput: () => {{
            clearInput();
        }},

        onInputChange: (val) => {{
            onInputChange(val);
        }},

        onVictoryDismiss: () => {{
            onVictoryDismiss();
        }},

        getState: () => state,
        getParts: () => PARTS
    }};

    window.AISpellingMap = AISpellingMap;

}})();
'''

with open('/Users/ahmadabdelhaleem/test_content/mirna-learning-app copy/js/games/aiSpellingMap.js', 'w', encoding='utf-8') as f:
    f.write(js_content)

print('Updated js/games/aiSpellingMap.js successfully with 6 parts x 8 levels!')
