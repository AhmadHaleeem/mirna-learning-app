// Main Application Controller

const app = {
    state: {
        stars: 0,
        level: 1,           // Global character level (based on XP)
        xp: 0,
        unlockedLevels: {
            spelling: 1,
            grammar: 1,
            reading: 1,
            readingWord: 1,
            fallingWords: 1
        },
        unlockedMathWorlds: {
            4: true,
            6: false,
            7: false,
            8: false,
            master: false
        },
        currentCategory: null,
        currentPlayingLevelId: 1,
        userName: null,
        streak: 0,
        lastLoginDate: null,
        lastPlayedGame: null,   // { key, label, icon } for "continue" banner
        avatar: '👧🏽',
        achievements: {
            first_star: false,
            streak3: false,
            streak7: false,
            stars50: false,
            stars100: false,
            level5: false,
            level10: false,
            hunterFound: false,
        },
        dailyChallenge: null,   // { gameKey, date, completed }
        activeGameKey: null,
    },
    isMuted: false,
    activeGameInstance: null,
    _shellBooted: false,
    _deepLinkHandled: false,
    _modulesReady: false,
    _pendingLaunch: null,
    
    mathState: {
        stars: 0
    },

    AVATARS: ['👧🏽','👩🏽‍🎓','🦸🏽‍♀️','🧚🏽‍♀️','👸🏽','🦊','🐱','🌸'],

    GAME_CONFIGS: [
        { key: 'spelling',    label: 'تحدي الإملاء',         icon: '🔤', action: () => app.loadCategoryMap('spelling') },
        { key: 'grammar',     label: 'لعبة الجمل',           icon: '🧩', action: () => app.loadCategoryMap('grammar') },
        { key: 'reading',     label: 'تحدي قراءة الجمل',     icon: '🎤', action: () => app.loadCategoryMap('reading') },
        { key: 'readingWord', label: 'تحدي قراءة الكلمات',   icon: '⭐', action: () => app.loadCategoryMap('readingWord') },
        { key: 'fallingWords',label: 'الكلمات المتساقطة',     icon: '🌧️', action: () => app.loadCategoryMap('fallingWords') },
        { key: 'math',        label: 'مملكة جداول الضرب السحرية (١ ← ١٠)', icon: '✨', action: () => app.loadMathMap() },
        { key: 'verticalMath',label: 'الجمع والطرح الرأسي',  icon: '➕', action: () => app.startVerticalMath() },
        { key: 'builder_num', label: 'بنّاءة الأرقام',        icon: '🧱', action: () => app.startNumberBuilder() },
        { key: 'islamic',     label: 'رحلة ميرنا الإيمانية', icon: '🕌', action: () => app.startIslamicQuiz() },
        { key: 'clock',       label: 'أكاديمية الساعة الذكية', icon: '🕰️⏳', action: () => app.startClockGame() },
        { key: 'shop',        label: 'دُكّان ميرنا',           icon: '🛒', action: () => app.startMirnasShop() },
        { key: 'board',       label: 'السبورة السحرية',       icon: '🖍️', action: () => app.startMagicBoard() },
        { key: 'mosaic',      label: 'الفسيفساء السحرية',     icon: '🧩', action: () => app.startMagicMosaic() },
        { key: 'builder',     label: 'باني الأشكال',          icon: '🤖', action: () => app.startShapeBuilder() },
        { key: 'spotlight',      label: 'قارئة الأضواء',         icon: '📖✨', action: () => app.startSpotlightReader() },
        { key: 'wordHunt',       label: 'صيد الكلمات',           icon: '🔍',  action: () => app.startWordHunt() },
        { key: 'cannon',         label: 'رامية الأرقام',          icon: '🎯',  action: () => app.startNumberCannon() },
        { key: 'fractions',      label: 'طباخة الكسور',           icon: '🍕',  action: () => app.startFractionKitchen() },
        { key: 'listeningQuiz',  label: 'مسابقة الاستماع والقراءة', icon: '🎧',  action: () => app.startListeningQuiz() },
        { key: 'speedReading',   label: 'القارئة السريعة',         icon: '⚡',  action: () => app.startSpeedReading() },
        { key: 'dictation',      label: 'رحلة الإملاء العربية',    icon: '✍️',  action: () => app.startDictation() },
        { key: 'arabicKingdom',  label: 'مملكة لغتي الجميلة',      icon: '📚',  action: () => app.loadArabicKingdom() },
        { key: 'pastVerb',       label: 'مغامرة الفعل الماضي',     icon: '⏳',  action: () => app.startPastVerb() },
        { key: 'quranJourney',   label: 'رِحْلَةُ السُّوَرِ القَصِيرَة', icon: '📖',  action: () => app.startQuranJourney() },
        { key: 'quranDictation', label: 'إملاء سورة الشرح (الجديد)', icon: '🌟', action: () => app.startQuranDictation('alsharh') },
        { key: 'quranAlaq',      label: 'إملاء سورة العلق',         icon: '☽',   action: () => app.startQuranDictation('alalaq') },
        { key: 'pluralsGame',    label: 'المفرد والجمع',          icon: '📚',  action: () => app.startPluralsGame() },
        { key: 'pluralFactory',  label: 'عصا المفرد والجمع',      icon: '🪄',  action: () => app.startPluralFactory() },
        { key: 'prophetStory',   label: 'سيرة نبينا محمد ﷺ',     icon: '🌙',  action: () => app.startProphetStory() },
        { key: 'placeValue',     label: 'مملكة الخانات والقيمة المكانية', icon: '🏰', action: () => app.startPlaceValueGame() },
        { key: 'arabicRules',    label: 'قواعد لغتي الجميلة',     icon: '🌴', action: () => app.startArabicRules() },
        { key: 'arabicTenses',   label: 'رحلة الماضي والمضارع', icon: '⏳🌱', action: () => app.startArabicTenses() },
        { key: 'animalCare',     label: 'واحة العلوم: رعاية الصغار', icon: '🌿🐾', action: () => app.startAnimalCare() },
        { key: 'potionLab',      label: 'مختبر الجرعات السحرية',     icon: '🧪✨', action: () => app.startPotionLab() },
        { key: 'puzzleStudio',   label: 'استوديو بازل العجائب',      icon: '🧩🎨', action: () => app.startPuzzleStudio() },
        { key: 'frenchClub',     label: 'نادي اللغة الفرنسية',       icon: '🥐🇫🇷', action: () => app.startFrenchClub() },
        { key: 'xoArena',        label: 'ساحة إكس-أو الذكية',        icon: '❌⭕', action: () => app.startXoArena() },
        { key: 'englishStudio',  label: 'أبطال الإنجليزية',         icon: '🇬🇧✨', action: () => app.startEnglishStudio() },
        { key: 'arabicLab',      label: 'مختبر القواعد التفاعلي',    icon: '🧪⚡', action: () => app.startArabicLab() },
        { key: 'arabWorld',      label: 'أطلس العالم العربي',        icon: '🌍🗺️', action: () => app.startArabWorld() },
        { key: 'wordProblems',   label: 'مختبر مسائل الجمع والطرح', icon: '➕➖', action: () => app.startWordProblems() },
        { key: 'geometryLab',    label: 'مملكة الهندسة والأشكال',   icon: '📐✨', action: () => app.startGeometryLab() },
        { key: 'geometryAtelier',label: 'مغامرة النور والورق (الهندسة بالصوت)', icon: '🔦🦋', action: () => app.startGeometryAtelier() },
        { key: 'wordDetective',  label: 'وكالة ميرنا لفك الشيفرات وكنز الكلمات', icon: '🕵️‍♀️💎', action: () => app.startWordDetective() },
        { key: 'sentenceTheater',label: 'مسرح المخرجة ميرنا (الجملة الفعلية وحروف الجر)', icon: '🎭👑', action: () => app.startSentenceTheater() },
        { key: 'scienceExam',    label: 'مختبر العلوم والمغناطيس', icon: '🔬🧲', action: () => app.startScienceExam() },
        { key: 'songGarden',     label: 'حديقة أنشودة الفيحاء', icon: '🌼🎤', action: () => app.startSongGarden() },
        { key: 'tunnelBreaker',  label: 'مغامرة نفق المكعبات المضيء', icon: '🕳️💎', action: () => app.startTunnelBreaker() },
        { key: 'snakesLadders',  label: 'السلم والثعبان أونلاين', icon: '🪜🎲', action: () => app.startSnakesLadders() },
        { key: 'connect4Online', label: 'أربع كرات في صف أونلاين', icon: '🔴🟡', action: () => app.startConnect4Online() },
        { key: 'bingoDuel',      label: 'بينغو الأرقام السري أونلاين', icon: '🎯✨', action: () => app.startBingoDuel() },
    ],

    bootShell: () => {
        if (app._shellBooted) return;
        app._shellBooted = true;

        // Load state from local storage
        app.state.stars = Utils.storage.get('stars', 0);
        app.state.level = Utils.storage.get('level', 1);
        app.state.xp = Utils.storage.get('xp', 0);
        app.state.streak = Utils.storage.get('streak', 0);
        app.state.lastLoginDate = Utils.storage.get('lastLoginDate', null);
        app.state.lastPlayedGame = Utils.storage.get('lastPlayedGame', null);
        app.state.avatar = Utils.storage.get('avatar', '👧🏽');
        app.state.achievements = { ...app.state.achievements, ...(Utils.storage.get('achievements', {}) || {}) };
        app.state.dailyChallenge = Utils.storage.get('dailyChallenge', null);

        const savedUnlocked = Utils.storage.get('unlockedLevels', null);
        if (savedUnlocked && typeof savedUnlocked === 'object') {
            app.state.unlockedLevels = { ...app.state.unlockedLevels, ...savedUnlocked };
        }

        const savedMathUnlocked = Utils.storage.get('unlockedMathWorlds', null);
        if (savedMathUnlocked && typeof savedMathUnlocked === 'object') {
            app.state.unlockedMathWorlds = { ...app.state.unlockedMathWorlds, ...savedMathUnlocked };
        }
        
        app.mathState.stars = Utils.storage.get('mathStars', 0);
        app.isMuted = Boolean(Utils.storage.get('isMuted', false));
        app.state.userName = Utils.storage.get('userName', 'ميرنا');

        AudioCoordinator.init(document.getElementById('bg-music'), app.isMuted);
        AudioCoordinator.setMuted(app.isMuted);
        LearningEngine.init();

        app.updateStreak();
        app.ensureDailyChallenge();

        if (typeof AcademyOS !== 'undefined' && typeof AcademyOS.init === 'function') {
            AcademyOS.init();
        }

        if (!app.state.userName) {
            app.openProfileEditor();
        } else {
            app.updateUI();
            app.updateContinueBanner();
            app.updateDailyChallengeCard();
        }

        app.setupEventListeners();

        if (typeof AcademyPWA !== 'undefined' && typeof AcademyPWA.init === 'function') {
            AcademyPWA.init();
        }
    },

    handleDeepLink: () => {
        if (app._deepLinkHandled) return;
        app._deepLinkHandled = true;
        app._modulesReady = true;

        // Safety activation for any async stylesheets that finished before onload attached
        if (typeof document !== 'undefined' && typeof document.querySelectorAll === 'function') {
            document.querySelectorAll('link[rel="stylesheet"][media="print"]').forEach(link => {
                if (link.sheet) link.media = 'all';
            });
        }

        // Execute any early user click queued while deferred game modules finished parsing
        if (typeof app._pendingLaunch === 'function') {
            const fn = app._pendingLaunch;
            app._pendingLaunch = null;
            fn();
            return;
        }

        // Handle direct deep-linking via URL param or hash
        const urlParams = new URLSearchParams(window.location.search);
        const gameParam = urlParams.get('game') || (window.location.hash ? window.location.hash.replace('#', '') : null);
        const pageParam = parseInt(urlParams.get('page'), 10);
        if (gameParam === 'dictation' || gameParam === 'spelling' || gameParam === 'aiSpelling' || gameParam === 'aiSpellingMap') {
            app.startDictation();
        } else if (gameParam === 'grammar' || gameParam === 'sentences' || gameParam === 'sentenceMap') {
            app.startGrammarMap(pageParam || null);
        } else if (gameParam === 'prophetStory' || gameParam === 'prophet-story') {
            app.startProphetStory(pageParam || 1);
        } else if (gameParam === 'quranJourney' || gameParam === 'quran-journey' || gameParam === 'quran' || gameParam === 'surahs' || gameParam === 'shortSurahs') {
            const surahChoice = urlParams.get('surah') || null;
            const verseChoice = urlParams.get('verse') ? parseInt(urlParams.get('verse'), 10) - 1 : null;
            app.startQuranJourney(surahChoice, verseChoice);
        } else if (gameParam === 'quranDictation' || gameParam === 'alsharh' || gameParam === 'al-sharh' || gameParam === 'sharh' || gameParam === 'alalaq') {
            const surahChoice = urlParams.get('surah') || (gameParam === 'alalaq' ? 'alalaq' : 'alsharh');
            app.startQuranDictation(surahChoice);
        } else if (gameParam === 'pluralsGame') {
            app.startPluralsGame();
        } else if (gameParam === 'verticalMath' || gameParam === 'vertical-math') {
            app.startVerticalMath();
        } else if (gameParam === 'wordProblems' || gameParam === 'word-problems') {
            app.startWordProblems(urlParams.get('tab'));
        } else if (gameParam === 'geometryLab' || gameParam === 'geometry' || gameParam === 'geo') {
            app.startGeometryLab(urlParams.get('tab'));
        } else if (gameParam === 'geometryAtelier' || gameParam === 'geometry-atelier' || gameParam === 'atelier' || gameParam === 'origami') {
            app.startGeometryAtelier(urlParams.get('station') || urlParams.get('tab'));
        } else if (gameParam === 'wordDetective' || gameParam === 'word-detective' || gameParam === 'detective' || gameParam === 'codes') {
            app.startWordDetective(urlParams.get('mode') || urlParams.get('tab'));
        } else if (gameParam === 'sentenceTheater' || gameParam === 'sentence-theater' || gameParam === 'svo' || gameParam === 'theater' || gameParam === 'jar' || gameParam === 'prepositions') {
            const defaultMode = (gameParam === 'jar' || gameParam === 'prepositions') ? 'level3' : null;
            app.startSentenceTheater(urlParams.get('mode') || urlParams.get('tab') || defaultMode);
        } else if (gameParam === 'clock' || gameParam === 'time') {
            app.startClockGame(urlParams.get('mode') || urlParams.get('tab'));
        } else if (gameParam === 'multiplication' || gameParam === 'tables' || gameParam === 'math') {
            const tbl = urlParams.get('table') ? parseInt(urlParams.get('table'), 10) : null;
            app.loadMathMap(urlParams.get('mode') || urlParams.get('tab'), tbl);
        } else if (gameParam === 'scienceExam' || gameParam === 'science-exam' || gameParam === 'magnet') {
            app.startScienceExam(urlParams.get('tab'));
        } else if (gameParam === 'songGarden' || gameParam === 'fayhaa' || gameParam === 'song') {
            app.startSongGarden();
        } else if (gameParam === 'placeValue' || gameParam === 'place-value') {
            app.startPlaceValueGame();
        } else if (gameParam === 'arabicRules' || gameParam === 'arabic-rules') {
            app.startArabicRules();
        } else if (gameParam === 'pluralFactory' || gameParam === 'plural-factory') {
            app.startPluralFactory();
        } else if (gameParam === 'pastVerb' || gameParam === 'past-verb') {
            app.startPastVerb();
        } else if (gameParam === 'arabicTenses' || gameParam === 'arabic-tenses' || gameParam === 'past-present') {
            app.startArabicTenses();
        } else if (gameParam === 'arabicKingdom' || gameParam === 'arabic-kingdom') {
            app.loadArabicKingdom();
        } else if (gameParam === 'animalCare' || gameParam === 'animal-care' || gameParam === 'science') {
            app.startAnimalCare();
        } else if (gameParam === 'potionLab' || gameParam === 'potion' || gameParam === 'logic') {
            app.startPotionLab();
        } else if (gameParam === 'tunnelBreaker' || gameParam === 'tunnel-breaker' || gameParam === 'breakout' || gameParam === 'bricks' || gameParam === 'tunnel') {
            const lvlParam = urlParams.get('level') ? Math.max(0, parseInt(urlParams.get('level'), 10) - 1) : 0;
            app.startTunnelBreaker(lvlParam);
        } else if (gameParam === 'snakes' || gameParam === 'snakesLadders' || gameParam === 'snakes-ladders' || gameParam === 'ladders') {
            app.startSnakesLadders(urlParams.get('room') || '');
        } else if (gameParam === 'connect4' || gameParam === 'connect4Online' || gameParam === 'connect-4' || gameParam === 'four' || gameParam === 'c4') {
            app.startConnect4Online(urlParams.get('room') || '');
        } else if (gameParam === 'bingo' || gameParam === 'bingoDuel' || gameParam === 'bingo-duel') {
            app.startBingoDuel(urlParams.get('room') || '');
        } else if (gameParam === 'puzzle' || gameParam === 'puzzleStudio' || gameParam === 'jigsaw' || gameParam === 'laserMaze') {
            app.startPuzzleStudio();
        } else if (gameParam === 'french' || gameParam === 'frenchClub' || gameParam === 'fr' || gameParam === 'frenchNumbers' || gameParam === 'frenchLetters' || gameParam === 'alphabet') {
            const tab = urlParams.get('tab') || (gameParam === 'frenchNumbers' ? 'numbers' : (gameParam === 'frenchLetters' || gameParam === 'alphabet' ? 'letters' : null));
            app.startFrenchClub(tab);
        } else if (gameParam === 'xo' || gameParam === 'xoArena' || gameParam === 'xo-arena' || gameParam === 'tictactoe') {
            app.startXoArena();
        } else if (gameParam === 'english' || gameParam === 'englishStudio' || gameParam === 'haveGot' || gameParam === 'en' || gameParam === 'pronouns' || gameParam === 'possessives') {
            const engTab = urlParams.get('tab') || ((gameParam === 'pronouns' || gameParam === 'possessives') ? 'pronouns' : null);
            app.startEnglishStudio(engTab);
        } else if (gameParam === 'arabicLab' || gameParam === 'arabic-lab' || gameParam === 'rulesLab' || gameParam === 'hamza' || gameParam === 'synonyms' || gameParam === 'antonyms' || gameParam === 'nasb' || gameParam === 'jazm') {
            const tabChoice = urlParams.get('tab') || (gameParam === 'hamza' ? 'hamza' : gameParam === 'synonyms' ? 'synonyms' : gameParam === 'antonyms' ? 'antonyms' : gameParam === 'nasb' ? 'nasb' : gameParam === 'jazm' ? 'jazm' : 'hamza');
            const indexChoice = urlParams.get('index') !== null ? parseInt(urlParams.get('index'), 10) : null;
            app.startArabicLab(tabChoice, indexChoice);
        } else if (gameParam === 'arabWorld' || gameParam === 'arab-world' || gameParam === 'countries' || gameParam === 'flags' || gameParam === 'capitals' || gameParam === 'atlas') {
            const tabChoice = urlParams.get('tab') || (gameParam === 'capitals' ? 'capitals' : gameParam === 'flags' ? 'flags' : 'atlas');
            app.startArabWorld(tabChoice);
        }
    },

    init: () => {
        app.bootShell();
        app.handleDeepLink();
    },

    updateStreak: () => {
        const today = new Date().toDateString();
        const last = app.state.lastLoginDate;

        if (last === today) return; // Already logged in today

        if (last) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            if (last === yesterday.toDateString()) {
                // Consecutive day
                app.state.streak++;
            } else {
                // Streak broken
                app.state.streak = 1;
            }
        } else {
            app.state.streak = 1;
        }

        app.state.lastLoginDate = today;
        Utils.storage.set('streak', app.state.streak);
        Utils.storage.set('lastLoginDate', app.state.lastLoginDate);

        // Streak achievements & bonuses
        if (app.state.streak >= 3 && !app.state.achievements.streak3) {
            app.state.achievements.streak3 = true;
            Utils.storage.set('achievements', app.state.achievements);
            setTimeout(() => {
                Utils.showToast('🔥 ٣ أيام متتالية! مكافأة ١٠ نجوم!', 'achievement');
                app.addReward(10, 20);
            }, 2000);
        }
        if (app.state.streak >= 7 && !app.state.achievements.streak7) {
            app.state.achievements.streak7 = true;
            Utils.storage.set('achievements', app.state.achievements);
            setTimeout(() => {
                Utils.showToast('🔥🔥 ٧ أيام متتالية! مكافأة ٣٠ نجمة!', 'achievement');
                app.addReward(30, 50);
            }, 2500);
        }
    },

    ensureDailyChallenge: () => {
        const today = new Date().toDateString();
        const dc = app.state.dailyChallenge;
        if (!dc || dc.date !== today) {
            // Pick a random game
            const games = app.GAME_CONFIGS.filter(g => g.key !== 'wordHunt');
            const pick = games[Math.floor(Math.random() * games.length)];
            app.state.dailyChallenge = { gameKey: pick.key, date: today, completed: false };
            Utils.storage.set('dailyChallenge', app.state.dailyChallenge);
        }
    },

    setGameIconContent: (iconEl, iconStr) => {
        if (!iconEl) return;
        if (!iconStr) {
            iconEl.innerHTML = '';
            return;
        }
        let glyphs = [];
        if (typeof Intl !== 'undefined' && Intl.Segmenter) {
            const segmenter = new Intl.Segmenter('ar', { granularity: 'grapheme' });
            glyphs = Array.from(segmenter.segment(iconStr)).map(x => x.segment).filter(x => x && x.trim().length > 0);
        } else {
            glyphs = Array.from(iconStr).filter(x => x && x.trim().length > 0);
        }

        if (glyphs.length > 1) {
            iconEl.classList.add('dual-icon');
            iconEl.innerHTML = glyphs.map(g => `<span class="icon-glyph">${g}</span>`).join('');
        } else {
            iconEl.classList.remove('dual-icon');
            iconEl.innerHTML = `<span class="icon-glyph">${iconStr}</span>`;
        }
    },

    updateDailyChallengeCard: () => {
        const card = document.getElementById('daily-challenge-card');
        if (!card) return;
        const dc = app.state.dailyChallenge;
        if (!dc) return;

        const config = app.GAME_CONFIGS.find(g => g.key === dc.gameKey);
        if (!config) return;

        const nameEl = card.querySelector('#dc-game-name');
        const iconEl = card.querySelector('#dc-game-icon');
        const statusEl = card.querySelector('#dc-status');

        if (nameEl) nameEl.textContent = config.label;
        if (iconEl) app.setGameIconContent(iconEl, config.icon);
        if (statusEl) {
            statusEl.textContent = dc.completed ? '✅ أنجزتِه اليوم!' : 'مكافأة ×٢ ⚡';
            statusEl.className = dc.completed ? 'dc-status dc-done' : 'dc-status dc-active';
        }

        card.onclick = () => {
            config.action();
        };
    },

    completeDailyChallenge: () => {
        const dc = app.state.dailyChallenge;
        if (dc && !dc.completed) {
            dc.completed = true;
            Utils.storage.set('dailyChallenge', dc);
            Utils.showToast('🎯 أنجزتِ تحدي اليوم! ×٢ نجوم!', 'achievement');
            app.updateDailyChallengeCard();
        }
    },

    spawnParticles: () => {
        // Intentionally disabled in Academy OS for cleaner focus and faster mobile rendering
    },

    updateContinueBanner: () => {
        const banner = document.getElementById('continue-banner');
        if (!banner) return;
        const lp = app.state.lastPlayedGame;
        if (!lp) {
            banner.classList.add('hidden');
            return;
        }
        const nameEl = banner.querySelector('#continue-game-name');
        const iconEl = banner.querySelector('#continue-game-icon');
        if (nameEl) nameEl.textContent = lp.label;
        if (iconEl) app.setGameIconContent(iconEl, lp.icon);

        banner.classList.remove('hidden');
        banner.onclick = () => {
            const config = app.GAME_CONFIGS.find(g => g.key === lp.key);
            if (config) config.action();
        };
    },

    trackLastPlayed: (gameKey, completeOnOpen = false) => {
        app.state.activeGameKey = gameKey;
        const config = app.GAME_CONFIGS.find(g => g.key === gameKey);
        if (!config) return;
        app.state.lastPlayedGame = { key: config.key, label: config.label, icon: config.icon };
        Utils.storage.set('lastPlayedGame', app.state.lastPlayedGame);

        if (typeof AcademyOS !== 'undefined' && typeof AcademyOS.onActivityPlayed === 'function') {
            AcademyOS.onActivityPlayed(gameKey);
        }

        // Only complete on open if explicitly requested (rewards normally complete + double stars in addReward)
        const dc = app.state.dailyChallenge;
        if (completeOnOpen && dc && dc.gameKey === gameKey && !dc.completed) {
            app.completeDailyChallenge();
        }
    },

    completeDailyChallengeFor: (gameKey) => {
        const dc = app.state.dailyChallenge;
        if (dc && dc.gameKey === gameKey && !dc.completed) app.completeDailyChallenge();
    },

    openProfileEditor: () => {
        if (app.activeGameInstance && typeof app.activeGameInstance.cleanup === 'function') {
            app.activeGameInstance.cleanup();
        }
        app.activeGameInstance = null;
        app.state.activeGameKey = null;
        AudioCoordinator.stopAllForNavigation();

        const topBar = document.querySelector('.top-bar');
        const progress = document.querySelector('.progress-container');
        if (topBar) topBar.style.display = 'none';
        if (progress) progress.style.display = 'none';

        const nameInput = document.getElementById('player-name-input');
        if (nameInput && app.state.userName) {
            nameInput.value = app.state.userName;
        }
        document.querySelectorAll('.avatar-picker-option').forEach(opt => {
            opt.classList.toggle('selected', opt.textContent.trim() === app.state.avatar);
        });
        app.switchView('view-welcome');
    },

    saveNameAndStart: () => {
        const nameInputEl = document.getElementById('player-name-input');
        const nameInput = nameInputEl ? nameInputEl.value.trim() : '';
        if (!nameInput) {
            Utils.playSound('wrong-sound');
            return;
        }

        app.state.userName = nameInput;
        Utils.storage.set('userName', app.state.userName);

        // Save selected avatar
        const selectedAvatar = document.querySelector('.avatar-picker-option.selected');
        if (selectedAvatar) {
            app.state.avatar = selectedAvatar.textContent.trim();
            Utils.storage.set('avatar', app.state.avatar);
        }

        // Restore header
        const topBar = document.querySelector('.top-bar');
        const progress = document.querySelector('.progress-container');
        if (topBar) topBar.style.display = 'flex';
        if (progress) progress.style.display = 'block';

        app.switchView('view-home');

        Utils.triggerConfetti();
        Utils.playSound('correct-sound');
        app.updateUI();
        app.updateContinueBanner();
        app.updateDailyChallengeCard();

        // First star achievement
        if (!app.state.achievements.first_star) {
            app.state.achievements.first_star = true;
            Utils.storage.set('achievements', app.state.achievements);
            setTimeout(() => Utils.showToast('🌟 أهلاً بكِ! بدأتِ رحلتكِ!', 'success'), 1500);
        }
    },

    setupEventListeners: () => {
        const muteBtn = document.getElementById('mute-btn');
        if (muteBtn) {
            muteBtn.textContent = app.isMuted ? '🔇' : '🔊';
            muteBtn.setAttribute('aria-pressed', String(app.isMuted));
            muteBtn.addEventListener('click', () => {
                app.isMuted = !app.isMuted;
                Utils.storage.set('isMuted', app.isMuted);
                muteBtn.textContent = app.isMuted ? '🔇' : '🔊';
                muteBtn.setAttribute('aria-pressed', String(app.isMuted));
                AudioCoordinator.setMuted(app.isMuted);
            });
        }

        const editProfileBtn = document.getElementById('edit-profile-btn');
        if (editProfileBtn) {
            editProfileBtn.addEventListener('click', app.openProfileEditor);
        }

        // Avatar picker on welcome screen
        document.querySelectorAll('.avatar-picker-option').forEach(opt => {
            opt.addEventListener('click', () => {
                document.querySelectorAll('.avatar-picker-option').forEach(o => o.classList.remove('selected'));
                opt.classList.add('selected');
                app.state.avatar = opt.textContent.trim();
            });
        });

        // Keyboard accessibility (Enter / Space) for custom [role="button"] elements
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            const target = e.target;
            if (target && target.getAttribute && target.getAttribute('role') === 'button' && target.tagName !== 'BUTTON') {
                e.preventDefault();
                target.click();
            }
        });

        // Dashboard open/close
        const dashBtn = document.getElementById('dashboard-btn');
        if (dashBtn) dashBtn.addEventListener('click', app.openDashboard);
        const dashClose = document.getElementById('dashboard-close');
        if (dashClose) dashClose.addEventListener('click', app.closeDashboard);
    },

    updateUI: () => {
        if (app.state.userName) {
            const hour = new Date().getHours();
            let greeting;
            if (hour < 12)       greeting = '☀️ صباح الخير';
            else if (hour < 17)  greeting = '🌤️ مساء النور';
            else                 greeting = '🌙 مساء الخير';
            document.getElementById('greeting-text').textContent = `${greeting} يا ${app.state.userName}!`;
        }
        document.getElementById('stars-display').textContent = app.state.stars;
        document.getElementById('level-display').textContent = app.state.level;
        
        const xpPercentage = (app.state.xp % 100) + '%';
        document.getElementById('xp-bar').style.width = xpPercentage;

        // Update avatar
        const avatarEl = document.getElementById('avatar');
        if (avatarEl) avatarEl.textContent = app.state.avatar;

        // Update streak display
        const streakEl = document.getElementById('streak-display');
        if (streakEl) {
            streakEl.textContent = app.state.streak;
            const streakBadge = document.getElementById('streak-badge');
            if (streakBadge) {
                streakBadge.classList.toggle('streak-on-fire', app.state.streak >= 3);
            }
        }

        if (typeof AcademyOS !== 'undefined' && typeof AcademyOS.updateChromeState === 'function') {
            AcademyOS.updateChromeState();
        }
    },

    addReward: (starsEarned, xpEarned) => {
        const baseStars = Math.max(0, Number(starsEarned) || 0);
        const baseXp = Math.max(0, Number(xpEarned) || 0);
        let finalStars = baseStars;

        // Apply real 2x star bonus when earning stars in today's Daily Challenge game
        const dc = app.state.dailyChallenge;
        if (baseStars > 0 && dc && !dc.completed && app.state.activeGameKey && dc.gameKey === app.state.activeGameKey) {
            finalStars = baseStars * 2;
            app.completeDailyChallenge();
        }

        app.state.stars += finalStars;
        app.state.xp += baseXp;
        
        const oldLevel = app.state.level;
        app.state.level = Math.floor(app.state.xp / 100) + 1;

        Utils.storage.set('stars', app.state.stars);
        Utils.storage.set('xp', app.state.xp);
        Utils.storage.set('level', app.state.level);

        app.updateUI();

        if (app.state.level > oldLevel) {
            Utils.triggerConfetti();
            Utils.playLevelUp();
            Utils.showFeedback(true, `رائع! لقد وصلتِ إلى مستوى شخصية ${app.state.level}! 🎉`);
        }

        // Check achievements
        if (app.state.stars >= 1 && !app.state.achievements.first_star) {
            app.state.achievements.first_star = true;
            Utils.storage.set('achievements', app.state.achievements);
            setTimeout(() => Utils.showToast('🌟 أول نجمة! بدأتِ رحلتكِ بنجاح!', 'achievement'), 400);
        }
        if (app.state.stars >= 50 && !app.state.achievements.stars50) {
            app.state.achievements.stars50 = true;
            Utils.storage.set('achievements', app.state.achievements);
            setTimeout(() => Utils.showToast('🏆 ٥٠ نجمة! أنتِ بطلة!', 'achievement'), 500);
        }
        if (app.state.stars >= 100 && !app.state.achievements.stars100) {
            app.state.achievements.stars100 = true;
            Utils.storage.set('achievements', app.state.achievements);
            setTimeout(() => Utils.showToast('👑 ١٠٠ نجمة! ملكة التعلم!', 'achievement'), 600);
        }
        if (app.state.level >= 5 && !app.state.achievements.level5) {
            app.state.achievements.level5 = true;
            Utils.storage.set('achievements', app.state.achievements);
            setTimeout(() => Utils.showToast('⚡ وصلتِ للمستوى ٥! استمري يا بطلة!', 'achievement'), 700);
        }
        if (app.state.level >= 10 && !app.state.achievements.level10) {
            app.state.achievements.level10 = true;
            Utils.storage.set('achievements', app.state.achievements);
            setTimeout(() => Utils.showToast('🌟 وصلتِ للمستوى ١٠! إنجاز أسطوري!', 'achievement'), 800);
        }
    },

    // --- Dashboard ---
    openDashboard: () => {
        const overlay = document.getElementById('dashboard-overlay');
        if (!overlay) return;

        // Populate stats
        document.getElementById('db-stars').textContent = app.state.stars;
        document.getElementById('db-level').textContent = app.state.level;
        document.getElementById('db-streak').textContent = app.state.streak + ' 🔥';
        document.getElementById('db-xp').textContent = app.state.xp;
        document.getElementById('db-xp-bar').style.width = (app.state.xp % 100) + '%';

        // Achievements
        const achData = [
            { key: 'first_star',  icon: '🌟', label: 'البداية' },
            { key: 'streak3',     icon: '🔥', label: '٣ أيام متتالية' },
            { key: 'streak7',     icon: '🔥🔥', label: '٧ أيام متتالية' },
            { key: 'stars50',     icon: '💎', label: '٥٠ نجمة' },
            { key: 'stars100',    icon: '👑', label: '١٠٠ نجمة' },
            { key: 'level5',      icon: '⚡', label: 'مستوى ٥' },
            { key: 'level10',     icon: '🏆', label: 'مستوى ١٠' },
            { key: 'hunterFound', icon: '🔍', label: 'صياد الكلمات' },
        ];

        const achContainer = document.getElementById('db-achievements');
        if (achContainer) {
            achContainer.innerHTML = '';
            achData.forEach(ach => {
                const badge = document.createElement('div');
                badge.className = `achievement-badge ${app.state.achievements[ach.key] ? 'unlocked' : 'locked'}`;
                badge.innerHTML = `<span class="ach-icon">${ach.icon}</span><span class="ach-label">${ach.label}</span>`;
                achContainer.appendChild(badge);
            });
        }

        overlay.classList.remove('hidden');
        overlay.classList.add('visible');
    },

    closeDashboard: () => {
        const overlay = document.getElementById('dashboard-overlay');
        if (overlay) {
            overlay.classList.remove('visible');
            setTimeout(() => overlay.classList.add('hidden'), 300);
        }
    },

    // --- Category Map ---
    loadCategoryMap: (category) => {
        app.state.currentCategory = category;
        app.trackLastPlayed(category);
        
        if (category === 'spelling') {
            app.startDictation();
            return;
        }

        if (category === 'grammar') {
            app.startGrammarMap();
            return;
        }

        if (category === 'fallingWords') {
            app.startLevel(1);
            return;
        }

        app.switchView('view-map');

        const mapTitles = {
            'spelling': 'خريطة الإملاء 🔤',
            'grammar': 'خريطة الجمل 🧩',
            'reading': 'خريطة قراءة الجمل 🎤',
            'readingWord': 'خريطة قراءة الكلمات ⭐',
            'fallingWords': 'خريطة الكلمات المتساقطة 🌧️'
        };
        document.getElementById('map-title').textContent = mapTitles[category];

        app.renderJourneyMap();
    },

    renderJourneyMap: () => {
        const container = document.getElementById('journey-map-container');
        container.innerHTML = '';

        const categoryData = LevelsData[app.state.currentCategory];
        const highestUnlocked = app.state.unlockedLevels[app.state.currentCategory];

        categoryData.forEach(levelData => {
            const isUnlocked = levelData.levelId <= highestUnlocked;
            const isCompleted = levelData.levelId < highestUnlocked;
            
            const node = document.createElement('div');
            node.className = `journey-node ${isCompleted ? 'completed' : ''} ${isUnlocked && !isCompleted ? 'unlocked' : ''}`;
            
            if (isCompleted) {
                node.textContent = '⭐';
            } else if (isUnlocked) {
                node.textContent = levelData.levelId;
                node.onclick = () => app.startLevel(levelData.levelId);
            } else {
                node.textContent = '🔒';
            }

            const title = document.createElement('div');
            title.className = 'node-title';
            title.textContent = isUnlocked ? levelData.title : 'مغلق';
            node.appendChild(title);

            container.appendChild(node);
        });
    },

    startLevel: (levelId) => {
        app.state.currentPlayingLevelId = levelId;
        const categoryData = LevelsData[app.state.currentCategory];
        let challengeData;
        if (app.state.currentCategory === 'fallingWords') {
            challengeData = categoryData;
        } else {
            challengeData = categoryData.find(l => l.levelId === levelId);
        }
        
        app.switchView('view-game');

        const container = document.getElementById('game-container');
        container.innerHTML = ''; 
        
        switch(app.state.currentCategory) {
            case 'spelling':
                SpellingBee.init(container, challengeData);
                app.activeGameInstance = SpellingBee;
                break;
            case 'grammar':
                GrammarFun.init(container, challengeData);
                app.activeGameInstance = GrammarFun;
                break;
            case 'reading':
                ReadingComp.init(container, challengeData);
                app.activeGameInstance = ReadingComp;
                break;
            case 'readingWord':
                ReadingWord.init(container, challengeData);
                app.activeGameInstance = ReadingWord;
                break;
            case 'fallingWords':
                FallingWords.init(container, challengeData);
                app.activeGameInstance = FallingWords;
                break;
        }
    },

    // --- Listening Quiz ---
    startListeningQuiz: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('listeningQuiz');
        app.switchView('view-listening-quiz');
        const c = document.getElementById('listening-quiz-container');
        if (c) c.innerHTML = '';
        ListeningQuiz.init();
        app.activeGameInstance = ListeningQuiz;
    },

    // --- Speed Reading ---
    startSpeedReading: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('speedReading');
        app.switchView('view-speed-reading');
        const c = document.getElementById('speed-reading-container');
        if (c) c.innerHTML = '';
        SpeedReading.init();
        app.activeGameInstance = SpeedReading;
    },

    challengeCompleted: (stars, xp) => {
        app.addReward(stars, xp);
        
        Utils.triggerConfetti();
        
        const highestUnlocked = app.state.unlockedLevels[app.state.currentCategory];
        if (app.state.currentPlayingLevelId === highestUnlocked) {
            app.state.unlockedLevels[app.state.currentCategory]++;
            Utils.storage.set('unlockedLevels', app.state.unlockedLevels);
        }
        
        Utils.showFeedback(true, `أنجزتِ المستوى بنجاح! 🏆`, () => {
            app.renderJourneyMap();
            app.goToMap();
        });
    },

    _cleanupActiveGame: () => {
        if (app.activeGameInstance && typeof app.activeGameInstance.cleanup === 'function') {
            try { app.activeGameInstance.cleanup(); } catch (e) { console.warn('Game cleanup error:', e); }
        }
        app.activeGameInstance = null;
        AudioCoordinator.stopAllForNavigation();
    },

    goToMap: () => {
        app._cleanupActiveGame();
        const gc = document.getElementById('game-container');
        if (gc) gc.innerHTML = '';
        app.switchView('view-map');
    },

    switchView: (viewId) => {
        document.querySelectorAll('section.view').forEach(view => {
            view.classList.remove('active');
            view.classList.add('hidden');
        });
        const target = document.getElementById(viewId);
        if (target) {
            target.classList.remove('hidden');
            target.classList.add('active');
        }
        if (typeof AcademyOS !== 'undefined' && typeof AcademyOS.onViewSwitched === 'function') {
            AcademyOS.onViewSwitched(viewId);
        }
        window.scrollTo(0, 0);
    },

    goHome: () => {
        app.state.openedFromArabicKingdom = false;
        app.state.activeGameKey = null;
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = '';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = '';

        app._cleanupActiveGame();
        app.switchView('view-home');
        app.updateContinueBanner();
        app.updateDailyChallengeCard();
        app.state.currentCategory = null;
        LearningEngine.renderCoach();
    },

    filterCategory: (category = 'all') => {
        app.state.selectedCategoryFilter = category;
        if (typeof AcademyOS !== 'undefined') {
            if (!category || category === 'all') {
                AcademyOS.goTab('faculties');
            } else {
                AcademyOS.openFaculty(category);
            }
        }
    },

    searchHomeGames: (rawQuery = '') => {
        if (typeof AcademyOS !== 'undefined' && typeof AcademyOS.search === 'function') {
            AcademyOS.search(rawQuery);
        }
    },

    clearHomeSearch: () => {
        if (typeof AcademyOS !== 'undefined' && typeof AcademyOS.clearSearch === 'function') {
            AcademyOS.clearSearch();
        }
    },

    // --- Mirna's 3D Multiplication Architects Studio (1..10) ---

    loadMathMap: (initialMode, tableNum) => {
        app._cleanupActiveGame();
        app.trackLastPlayed('math', false);
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';

        app.switchView('view-math-map');
        const container = document.getElementById('multiplication-studio-container') || document.getElementById('view-math-map');
        if (typeof MultiplicationStudio !== 'undefined' && typeof MultiplicationStudio.init === 'function') {
            MultiplicationStudio.init(container, initialMode, tableNum);
            app.activeGameInstance = MultiplicationStudio;
        }
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    },

    renderMathMap: () => {
        // Rendered dynamically by MultiplicationStudio inside #view-math-map
    },

    goToMathMap: () => {
        app.loadMathMap('hub');
    },

    exitMultiplicationStudio: () => {
        if (typeof MultiplicationStudio !== 'undefined' && typeof MultiplicationStudio.cleanup === 'function') {
            MultiplicationStudio.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    startMathWorld: (worldId) => {
        if (worldId === 'master') {
            app.loadMathMap('memory');
            return;
        }
        const n = Number(worldId);
        if (n >= 1 && n <= 10) {
            app.loadMathMap('world', n);
            return;
        }
        app.loadMathMap('hub');
    },

    unlockNextMathWorld: (currentWorldId) => {
        if (currentWorldId === 4) app.state.unlockedMathWorlds[6] = true;
        if (currentWorldId === 6) app.state.unlockedMathWorlds[7] = true;
        if (currentWorldId === 7) app.state.unlockedMathWorlds[8] = true;
        if (currentWorldId === 8) app.state.unlockedMathWorlds['master'] = true;

        Utils.storage.set('unlockedMathWorlds', app.state.unlockedMathWorlds);
        Utils.storage.set('mathStars', app.mathState.stars);
    },

    resetProgress: () => {
        if (confirm("هل أنتِ متأكدة من مسح جميع التقدم والنجوم والعودة للمستوى الأول؟")) {
            Utils.storage.clearAppKeys();
            location.reload();
        }
    },

    // --- Islamic Quiz Methods ---
    startIslamicQuiz: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('islamic');
        app.switchView('view-islamic-quiz');
        IslamicQuiz.init();
        app.activeGameInstance = IslamicQuiz;
    },

    exitIslamicQuiz: () => {
        app.goHome();
    },

    // --- Mirna's Smart Clock & Time Studio ---
    startClockGame: (initialMode) => {
        app._cleanupActiveGame();
        app.trackLastPlayed('clock', false);
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';

        app.switchView('view-clock-game');
        ClockGame.init(initialMode);
        app.activeGameInstance = ClockGame;
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    },

    exitClockGame: () => {
        if (typeof ClockGame !== 'undefined' && typeof ClockGame.cleanup === 'function') {
            ClockGame.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Mirnas Shop Methods ---
    startMirnasShop: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('shop');
        app.switchView('view-mirnas-shop');

        const container = document.getElementById('mirnas-shop-container');
        if (container) {
            container.innerHTML = '';
            MirnasShop.init(container);
        } else {
            MirnasShop.init(document.getElementById('view-mirnas-shop'));
        }
        app.activeGameInstance = MirnasShop;
    },

    exitMirnasShop: () => {
        app.goHome();
    },

    // --- Smart AI Dictation / Spelling Map Methods ---
    startDictation: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('dictation', false);
        app.switchView('view-dictation');
        const container = document.getElementById('ai-spelling-container');
        if (container && typeof AISpellingMap !== 'undefined') {
            container.innerHTML = '';
            AISpellingMap.init(container);
            app.activeGameInstance = AISpellingMap;
        } else if (document.getElementById('dictation-container') && typeof SmartDictation !== 'undefined') {
            const legacyContainer = document.getElementById('dictation-container');
            legacyContainer.innerHTML = '';
            SmartDictation.init(legacyContainer);
            app.activeGameInstance = SmartDictation;
        }
    },

    exitDictation: () => {
        if (typeof AISpellingMap !== 'undefined' && AISpellingMap.cleanup) {
            AISpellingMap.cleanup();
        } else if (typeof SmartDictation !== 'undefined' && SmartDictation.cleanup) {
            SmartDictation.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Smart Sentence Map (خريطة الجمل الذكية) Methods ---
    startGrammarMap: (levelId) => {
        app._cleanupActiveGame();
        app.state.currentCategory = 'grammar';
        app.trackLastPlayed('grammar', false);
        app.switchView('view-grammar');
        const container = document.getElementById('grammar-container');
        if (container && typeof GrammarFun !== 'undefined') {
            container.innerHTML = '';
            GrammarFun.init(container, levelId ? { levelId: parseInt(levelId, 10) } : null);
            app.activeGameInstance = GrammarFun;
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    exitGrammarMap: () => {
        if (typeof GrammarFun !== 'undefined' && GrammarFun.cleanup) {
            GrammarFun.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Quran Journey (Short Surahs - 19 Surahs) ---
    startQuranJourney: (surahId = null, verseIndex = null) => {
        app._cleanupActiveGame();
        app.trackLastPlayed('quranJourney');
        app.switchView('view-quran-journey');
        const container = document.getElementById('quran-journey-container');
        if (container && typeof QuranJourney !== 'undefined') {
            container.innerHTML = '';
            QuranJourney.init(container, surahId, verseIndex);
        }
        app.activeGameInstance = QuranJourney;
    },

    exitQuranJourney: () => {
        if (typeof QuranJourney !== 'undefined' && QuranJourney.cleanup) {
            QuranJourney.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Quran Dictation (Surah Al-Sharh & Surah Al-Alaq) ---
    startQuranDictation: (surah = 'alsharh') => {
        app._cleanupActiveGame();
        const gameKey = surah === 'alalaq' ? 'quranAlaq' : 'quranDictation';
        app.trackLastPlayed(gameKey);
        app.switchView('view-quran-dictation');
        const container = document.getElementById('quran-dictation-container');
        if (container) {
            container.innerHTML = '';
            QuranDictation.init(container, surah);
        }
        app.activeGameInstance = QuranDictation;
    },

    exitQuranDictation: () => {
        if (typeof QuranDictation !== 'undefined' && QuranDictation.cleanup) {
            QuranDictation.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Plurals & Singles Game ---
    startPluralsGame: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('pluralsGame');
        app.switchView('view-plurals-game');
        const container = document.getElementById('plurals-game-container');
        if (container) {
            container.innerHTML = '';
            PluralsGame.init(container);
        }
        app.activeGameInstance = PluralsGame;
    },

    exitPluralsGame: () => {
        if (typeof PluralsGame !== 'undefined') {
            if (PluralsGame._clearSpeedTimer) PluralsGame._clearSpeedTimer();
            if (PluralsGame.cleanup) PluralsGame.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Prophet Stories (Mohammad ﷺ) ---
    startProphetStory: (initialPage = 1) => {
        app._cleanupActiveGame();
        app.trackLastPlayed('prophetStory');
        app.switchView('view-prophet-story');
        const container = document.getElementById('prophet-story-container');
        if (container) {
            container.innerHTML = '';
            ProphetStory.init(container, initialPage);
        }
        app.activeGameInstance = ProphetStory;
    },

    exitProphetStory: () => {
        if (typeof ProphetStory !== 'undefined' && ProphetStory.cleanup) {
            ProphetStory.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Magic Board Methods ---
    startMagicBoard: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('board');
        app.switchView('view-magic-board');
        if (typeof MagicBoard !== 'undefined') {
            MagicBoard.init();
            app.activeGameInstance = MagicBoard;
        }
    },

    exitMagicBoard: () => {
        app.goHome();
    },

    // --- Magic Mosaic Methods ---
    startMagicMosaic: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('mosaic');
        app.switchView('view-magic-mosaic');
        if (typeof MagicMosaic !== 'undefined') {
            MagicMosaic.init();
            app.activeGameInstance = MagicMosaic;
        }
    },

    exitMagicMosaic: () => {
        app.goHome();
    },

    // --- Shape Builder Methods ---
    startShapeBuilder: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('builder');
        app.switchView('view-shape-builder');
        if (typeof ShapeBuilder !== 'undefined') {
            ShapeBuilder.init();
            app.activeGameInstance = ShapeBuilder;
        }
    },

    exitShapeBuilder: () => {
        app.goHome();
    },

    // --- Spotlight Reader Methods (replaces Adventure Library) ---
    startSpotlightReader: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('spotlight');
        app.switchView('view-spotlight-reader');
        if (typeof SpotlightReader !== 'undefined') {
            SpotlightReader.init();
            app.activeGameInstance = SpotlightReader;
        }
    },

    exitSpotlightReader: () => {
        app.goHome();
    },

    // --- Number Cannon Methods ---
    startNumberCannon: () => {
        app._cleanupActiveGame();
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'flex';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'block';
        app.trackLastPlayed('cannon');
        app.switchView('view-number-cannon');
        if (typeof NumberCannon !== 'undefined') {
            const container = document.getElementById('cannon-game-area');
            NumberCannon.init(container);
            app.activeGameInstance = NumberCannon;
        }
    },

    exitNumberCannon: () => {
        app.goToMathMap();
    },

    // --- Fraction Kitchen Methods ---
    startFractionKitchen: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('fractions');
        app.switchView('view-fraction-kitchen');
        if (typeof FractionKitchen !== 'undefined') {
            FractionKitchen.init();
            app.activeGameInstance = FractionKitchen;
        }
    },

    exitFractionKitchen: () => {
        app.goToMathMap();
    },

    // --- Number Builder Methods ---
    startNumberBuilder: () => {
        app._cleanupActiveGame();
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'flex';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'block';
        app.trackLastPlayed('builder_num');
        app.switchView('view-number-builder');
        if (typeof NumberBuilder !== 'undefined') {
            NumberBuilder.init();
            app.activeGameInstance = NumberBuilder;
        }
    },

    exitNumberBuilder: () => {
        app.goToMathMap();
    },

    // --- Vertical Math (SplashMath Addition & Subtraction) Methods ---
    startVerticalMath: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('verticalMath');
        app.switchView('view-vertical-math');
        if (typeof VerticalMath !== 'undefined') {
            VerticalMath.init();
            app.activeGameInstance = VerticalMath;
        }
    },

    exitVerticalMath: () => {
        app.goToMathMap();
    },

    // --- Place Value Master (مملكة الخانات والقيمة المكانية) Methods ---
    startPlaceValueGame: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('placeValue');
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';

        app.switchView('view-place-value');
        if (typeof PlaceValueMaster !== 'undefined') {
            PlaceValueMaster.init();
            app.activeGameInstance = PlaceValueMaster;
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    exitPlaceValueGame: () => {
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'flex';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'block';

        app.goToMathMap();
    },

    // --- Arabic Rules Master (واحة قواعد لغتي الجميلة: اللام الشمسية والقمرية والفعل الماضي) Methods ---
    startArabicRules: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('arabicRules');
        app.switchView('view-arabic-rules');
        if (typeof ArabicRulesMaster !== 'undefined') {
            ArabicRulesMaster.init();
            app.activeGameInstance = ArabicRulesMaster;
        }
    },

    exitArabicRules: () => {
        app._cleanupActiveGame();
        if (app.state.openedFromArabicKingdom) {
            app.loadArabicKingdom();
        } else {
            app.goHome();
        }
    },

    // --- Arabic Lab (مختبر قواعد لغتي التفاعلي: همزة الوصل والقطع، المرادفات، العكوس، وأدوات النصب) Methods ---
    startArabicLab: (tab, initialIndex = null) => {
        app._cleanupActiveGame();
        app.trackLastPlayed('arabicLab');
        app.switchView('view-arabic-lab');
        if (typeof ArabicLab !== 'undefined') {
            ArabicLab.init(tab || 'hamza', initialIndex);
            app.activeGameInstance = ArabicLab;
        }
    },

    exitArabicLab: () => {
        app._cleanupActiveGame();
        if (window.history && window.history.replaceState && window.location.search) {
            try {
                const url = new URL(window.location.href);
                url.searchParams.delete('game');
                url.searchParams.delete('tab');
                window.history.replaceState({}, document.title, url.pathname + (url.search ? url.search : ''));
            } catch (e) {}
        }
        if (app.state.openedFromArabicKingdom) {
            app.loadArabicKingdom();
        } else {
            app.goHome();
        }
    },

    // --- Arabic Kingdom (مملكة لغتي الجميلة والقراءة والقواعد) Methods ---
    loadArabicKingdom: () => {
        app._cleanupActiveGame();
        app.state.openedFromArabicKingdom = true;
        app.trackLastPlayed('arabicKingdom');
        app.switchView('view-arabic-kingdom');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    exitArabicKingdom: () => {
        app.state.openedFromArabicKingdom = false;
        app.goHome();
    },

    exitMap: () => {
        app._cleanupActiveGame();
        if (app.state.openedFromArabicKingdom) {
            app.loadArabicKingdom();
        } else {
            app.goHome();
        }
    },

    // --- Past Verb Master (مملكة الفعل الماضي) Methods ---
    startPastVerb: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('pastVerb');
        app.switchView('view-past-verb');
        if (typeof PastVerbMaster !== 'undefined') {
            PastVerbMaster.init();
            app.activeGameInstance = PastVerbMaster;
        }
    },

    exitPastVerb: () => {
        app._cleanupActiveGame();
        if (app.state.openedFromArabicKingdom) {
            app.loadArabicKingdom();
        } else {
            app.goHome();
        }
    },

    // --- Arabic Past & Present Journey ---
    startArabicTenses: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('arabicTenses', false);
        app.switchView('view-arabic-tenses');
        if (typeof ArabicTenseJourney !== 'undefined') {
            ArabicTenseJourney.init();
            app.activeGameInstance = ArabicTenseJourney;
        }
    },

    exitArabicTenses: () => {
        app._cleanupActiveGame();
        if (app.state.openedFromArabicKingdom) {
            app.loadArabicKingdom();
        } else {
            app.goHome();
        }
    },

    // --- Plural Factory (مصنع الجمع السحري) Methods ---
    startPluralFactory: () => {
        app._cleanupActiveGame();
        app.state.openedFromArabicKingdom = true;
        app.trackLastPlayed('pluralFactory');
        app.switchView('view-plural-factory');
        if (typeof PluralFactory !== 'undefined') {
            PluralFactory.init(document.getElementById('plural-factory-container'));
            app.activeGameInstance = PluralFactory;
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    exitPluralFactory: () => {
        app._cleanupActiveGame();
        app.loadArabicKingdom();
    },

    // --- Word Hunt Methods ---
    startWordHunt: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('wordHunt');
        app.switchView('view-word-hunt');
        const container = document.getElementById('word-hunt-game-container');
        if (container && typeof WordHunt !== 'undefined') {
            WordHunt.init(container);
            app.activeGameInstance = WordHunt;
        }
    },

    exitWordHunt: () => {
        const foundAny = typeof WordHunt !== 'undefined' && typeof WordHunt.hasFoundAnyWord === 'function' && WordHunt.hasFoundAnyWord();
        if (foundAny && !app.state.achievements.hunterFound) {
            app.state.achievements.hunterFound = true;
            Utils.storage.set('achievements', app.state.achievements);
            Utils.showToast('🔍 حصلتِ على شارة الصياد!', 'achievement');
        }
        app.goHome();
    },

    // --- Science Oasis (واحة العلوم: كيف تعتني الحيوانات بصغارها) Methods ---
    startAnimalCare: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('animalCare');
        app.switchView('view-animal-care');
        if (typeof AnimalCareGame !== 'undefined') {
            AnimalCareGame.init();
            app.activeGameInstance = AnimalCareGame;
        }
    },

    exitAnimalCare: () => {
        if (typeof AnimalCareGame !== 'undefined' && AnimalCareGame.cleanup) {
            AnimalCareGame.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Mirna's Magic Potion Lab (مختبر الجرعات السحرية) Methods ---
    startPotionLab: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('potionLab');
        app.switchView('view-potion-lab');
        if (typeof PotionLabGame !== 'undefined') {
            PotionLabGame.init();
            app.activeGameInstance = PotionLabGame;
        }
    },

    exitPotionLab: () => {
        if (typeof PotionLabGame !== 'undefined' && PotionLabGame.cleanup) {
            PotionLabGame.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Mirna's Wonders Puzzle Studio (استوديو بازل العجائب) Methods ---
    startPuzzleStudio: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('puzzleStudio');
        app.switchView('view-puzzle-studio');
        const container = document.getElementById('puzzle-studio-container');
        if (typeof PuzzleStudio !== 'undefined') {
            PuzzleStudio.init(container);
            app.activeGameInstance = PuzzleStudio;
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    exitPuzzleStudio: () => {
        if (typeof PuzzleStudio !== 'undefined' && PuzzleStudio.cleanup) {
            PuzzleStudio.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Mirna's French Club (نادي اللغة الفرنسية لميرنا) Methods ---
    startFrenchClub: (tabParam = null) => {
        app._cleanupActiveGame();
        app.trackLastPlayed('frenchClub');
        app.switchView('view-french-club');
        if (typeof FrenchClub !== 'undefined') {
            FrenchClub.init(tabParam);
            app.activeGameInstance = FrenchClub;
        }
    },

    exitFrenchClub: () => {
        if (typeof FrenchClub !== 'undefined' && FrenchClub.cleanup) {
            FrenchClub.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Mirna's XO Arena (ساحة تحدي إكس-أو الذكية) Methods ---
    startXoArena: () => {
        app._cleanupActiveGame();
        app.trackLastPlayed('xoArena');
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';

        app.switchView('view-xo-arena');
        const container = document.getElementById('xo-arena-container');
        if (typeof XoArena !== 'undefined') {
            XoArena.init(container);
            app.activeGameInstance = XoArena;
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    exitXoArena: () => {
        if (typeof XoArena !== 'undefined' && XoArena.cleanup) {
            XoArena.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Mirna's English Champions Studio (استوديو أبطال الإنجليزية لميرنا) ---
    startEnglishStudio: (initialTab) => {
        app._cleanupActiveGame();
        app.trackLastPlayed('englishStudio');
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';

        app.switchView('view-english-studio');
        const container = document.getElementById('english-studio-container');
        if (typeof EnglishStudio !== 'undefined') {
            EnglishStudio.init(container, initialTab);
            app.activeGameInstance = EnglishStudio;
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    exitEnglishStudio: () => {
        if (typeof EnglishStudio !== 'undefined' && EnglishStudio.cleanup) {
            EnglishStudio.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Mirna's Arab World Explorer (أطلس العالم العربي وجواز سفر ميرنا) ---
    startArabWorld: (initialTab) => {
        app._cleanupActiveGame();
        app.trackLastPlayed('arabWorld');
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';

        app.switchView('view-arab-world');
        const container = document.getElementById('arab-world-container');
        const explorer = (typeof ArabWorldExplorer !== 'undefined') ? ArabWorldExplorer : (typeof window !== 'undefined' ? window.ArabWorldExplorer : null);
        if (explorer && typeof explorer.init === 'function') {
            explorer.init(container, initialTab);
            app.activeGameInstance = explorer;
        } else {
            console.error('ArabWorldExplorer module not found or not initialized!');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    exitArabWorld: () => {
        const explorer = (typeof ArabWorldExplorer !== 'undefined') ? ArabWorldExplorer : (typeof window !== 'undefined' ? window.ArabWorldExplorer : null);
        if (explorer && typeof explorer.cleanup === 'function') {
            explorer.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Mirna's Word Problems & Division 3D Lab (مختبر حل المسائل والقسمة 3D) ---
    startWordProblems: (initialTab) => {
        app._cleanupActiveGame();
        app.trackLastPlayed('wordProblems', false);
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';

        app.switchView('view-word-problems');
        const container = document.getElementById('word-problems-container');
        const lab = (typeof WordProblemsLab !== 'undefined') ? WordProblemsLab : (typeof window !== 'undefined' ? window.WordProblemsLab : null);
        if (lab && typeof lab.init === 'function') {
            lab.init(container, initialTab);
            app.activeGameInstance = lab;
        } else {
            console.error('WordProblemsLab module not found or not initialized!');
        }
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    },

    exitWordProblems: () => {
        const lab = (typeof WordProblemsLab !== 'undefined') ? WordProblemsLab : (typeof window !== 'undefined' ? window.WordProblemsLab : null);
        if (lab && typeof lab.cleanup === 'function') {
            lab.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Mirna's Magic Geometry Kingdom (مملكة الهندسة السحرية لميرنا: الأشكال والخطوط) ---
    startGeometryLab: (initialTab) => {
        app._cleanupActiveGame();
        app.trackLastPlayed('geometryLab', false);
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';

        app.switchView('view-geometry-lab');
        const container = document.getElementById('geometry-lab-container');
        const lab = (typeof GeometryLab !== 'undefined') ? GeometryLab : (typeof window !== 'undefined' ? window.GeometryLab : null);
        if (lab && typeof lab.init === 'function') {
            lab.init(container, initialTab);
            app.activeGameInstance = lab;
        } else {
            console.error('GeometryLab module not found or not initialized!');
        }
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    },

    exitGeometryLab: () => {
        const lab = (typeof GeometryLab !== 'undefined') ? GeometryLab : (typeof window !== 'undefined' ? window.GeometryLab : null);
        if (lab && typeof lab.cleanup === 'function') {
            lab.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Mirna's Geometry Origami & Architect Atelier (مرسم الأوريغامي والمعمارية الصغيرة — سبر الهندسة ٣٥/٣٥) ---
    startGeometryAtelier: (initialStation) => {
        app._cleanupActiveGame();
        app.trackLastPlayed('geometryAtelier', false);
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';

        app.switchView('view-geometry-atelier');
        const container = document.getElementById('geometry-atelier-container');
        const atelier = (typeof GeometryAtelier !== 'undefined') ? GeometryAtelier : (typeof window !== 'undefined' ? window.GeometryAtelier : null);
        if (atelier && typeof atelier.init === 'function') {
            atelier.init(container, initialStation);
            app.activeGameInstance = atelier;
        } else {
            console.error('GeometryAtelier module not found!');
        }
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    },

    exitGeometryAtelier: () => {
        const atelier = (typeof GeometryAtelier !== 'undefined') ? GeometryAtelier : (typeof window !== 'undefined' ? window.GeometryAtelier : null);
        if (atelier && typeof atelier.cleanup === 'function') {
            atelier.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Mirna's Word-Detective Agency (وكالة ميرنا لفك الشيفرات وكنز الكلمات) ---
    startWordDetective: (initialMode) => {
        app._cleanupActiveGame();
        app.trackLastPlayed('wordDetective', false);
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';

        app.switchView('view-word-detective');
        const container = document.getElementById('word-detective-container');
        const mod = (typeof WordDetective !== 'undefined') ? WordDetective : (typeof window !== 'undefined' ? window.WordDetective : null);
        if (mod && typeof mod.init === 'function') {
            mod.init(container, initialMode);
            app.activeGameInstance = mod;
        } else {
            console.error('WordDetective module not found!');
        }
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    },

    exitWordDetective: () => {
        const mod = (typeof WordDetective !== 'undefined') ? WordDetective : (typeof window !== 'undefined' ? window.WordDetective : null);
        if (mod && typeof mod.cleanup === 'function') {
            mod.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Mirna's Story-Director Theater (مسرح المخرجة ميرنا: الفعل والفاعل والمفعول به) ---
    startSentenceTheater: (initialMode) => {
        app._cleanupActiveGame();
        app.trackLastPlayed('sentenceTheater', false);
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';

        app.switchView('view-sentence-theater');
        const container = document.getElementById('sentence-theater-container');
        const mod = (typeof SentenceTheater !== 'undefined') ? SentenceTheater : (typeof window !== 'undefined' ? window.SentenceTheater : null);
        if (mod && typeof mod.init === 'function') {
            mod.init(container, initialMode);
            app.activeGameInstance = mod;
        } else {
            console.error('SentenceTheater module not found!');
        }
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    },

    exitSentenceTheater: () => {
        const mod = (typeof SentenceTheater !== 'undefined') ? SentenceTheater : (typeof window !== 'undefined' ? window.SentenceTheater : null);
        if (mod && typeof mod.cleanup === 'function') {
            mod.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    startSongGarden: () => {
        if (app.activeGameInstance && typeof app.activeGameInstance.cleanup === 'function') app.activeGameInstance.cleanup();
        AudioCoordinator.stopAllForNavigation();
        app.trackLastPlayed('songGarden', false);
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';
        app.switchView('view-song-garden');
        SongGarden.init(document.getElementById('song-garden-container'), { onExit: () => app.goHome() });
        app.activeGameInstance = SongGarden;
    },

    // --- Mirna's Science Exam Master (مختبر العلوم والمغناطيس العجيب: مراجعة امتحان الغد) ---
    startScienceExam: (initialTab) => {
        app._cleanupActiveGame();
        app.trackLastPlayed('scienceExam', false);
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';

        app.switchView('view-science-exam');
        const container = document.getElementById('science-exam-container');
        const master = (typeof ScienceExamMaster !== 'undefined') ? ScienceExamMaster : (typeof window !== 'undefined' ? window.ScienceExamMaster : null);
        if (master && typeof master.init === 'function') {
            master.init(container, initialTab);
            app.activeGameInstance = master;
        } else {
            console.error('ScienceExamMaster module not found or not initialized!');
        }
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    },

    exitScienceExam: () => {
        const master = (typeof ScienceExamMaster !== 'undefined') ? ScienceExamMaster : (typeof window !== 'undefined' ? window.ScienceExamMaster : null);
        if (master && typeof master.cleanup === 'function') {
            master.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Mirna's Tunnel Breaker Arcade (مغامرة نفق المكعبات المضيء) ---
    startTunnelBreaker: (initialLevel = 0) => {
        app._cleanupActiveGame();
        app.trackLastPlayed('tunnelBreaker', false);
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';

        app.switchView('view-tunnel-breaker');
        const container = document.getElementById('tunnel-breaker-container');
        const mod = (typeof TunnelBreaker !== 'undefined') ? TunnelBreaker : (typeof window !== 'undefined' ? window.TunnelBreaker : null);
        if (mod && typeof mod.init === 'function') {
            mod.init(container, initialLevel);
            app.activeGameInstance = mod;
        } else {
            console.error('TunnelBreaker module not found!');
        }
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    },

    exitTunnelBreaker: () => {
        const mod = (typeof TunnelBreaker !== 'undefined') ? TunnelBreaker : (typeof window !== 'undefined' ? window.TunnelBreaker : null);
        if (mod && typeof mod.cleanup === 'function') {
            mod.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Mirna's Snakes & Ladders Online Studio (السلم والثعبان أونلاين) ---
    startSnakesLadders: (initialRoomCode = '') => {
        app._cleanupActiveGame();
        app.trackLastPlayed('snakesLadders', false);
        const slCss = document.querySelector('link[href*="snakesladders.css"]');
        if (slCss && slCss.media !== 'all') slCss.media = 'all';
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';

        app.switchView('view-snakes-ladders');
        const container = document.getElementById('snakes-ladders-container');
        const mod = (typeof SnakesLadders !== 'undefined') ? SnakesLadders : (typeof window !== 'undefined' ? window.SnakesLadders : null);
        if (mod && typeof mod.init === 'function') {
            mod.init(container, initialRoomCode);
            app.activeGameInstance = mod;
        } else {
            console.error('SnakesLadders module not found!');
        }
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    },

    exitSnakesLadders: () => {
        const mod = (typeof SnakesLadders !== 'undefined') ? SnakesLadders : (typeof window !== 'undefined' ? window.SnakesLadders : null);
        if (mod && typeof mod.cleanup === 'function') {
            mod.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Mirna's Connect 4 Online Studio (أربع كرات في صف أونلاين) ---
    startConnect4Online: (initialRoomCode = '') => {
        app._cleanupActiveGame();
        app.trackLastPlayed('connect4Online', false);
        const c4Css = document.querySelector('link[href*="connect4online.css"]');
        if (c4Css && c4Css.media !== 'all') c4Css.media = 'all';
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';

        app.switchView('view-connect4-online');
        const container = document.getElementById('connect4-online-container');
        const mod = (typeof Connect4Online !== 'undefined') ? Connect4Online : (typeof window !== 'undefined' ? window.Connect4Online : null);
        if (mod && typeof mod.init === 'function') {
            mod.init(container, initialRoomCode);
            app.activeGameInstance = mod;
        } else {
            console.error('Connect4Online module not found!');
        }
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    },

    exitConnect4Online: () => {
        const mod = (typeof Connect4Online !== 'undefined') ? Connect4Online : (typeof window !== 'undefined' ? window.Connect4Online : null);
        if (mod && typeof mod.cleanup === 'function') {
            mod.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    },

    // --- Mirna's Secret BINGO Duel Online Studio (بينغو الأرقام السري أونلاين) ---
    startBingoDuel: (initialRoomCode = '') => {
        app._cleanupActiveGame();
        app.trackLastPlayed('bingoDuel', false);
        const bgCss = document.querySelector('link[href*="bingoduel.css"]');
        if (bgCss && bgCss.media !== 'all') bgCss.media = 'all';
        const globalTopBar = document.querySelector('.top-bar');
        if (globalTopBar) globalTopBar.style.display = 'none';
        const globalProgress = document.querySelector('.progress-container');
        if (globalProgress) globalProgress.style.display = 'none';

        app.switchView('view-bingo-duel');
        const container = document.getElementById('bingo-duel-container');
        const mod = (typeof BingoDuel !== 'undefined') ? BingoDuel : (typeof window !== 'undefined' ? window.BingoDuel : null);
        if (mod && typeof mod.init === 'function') {
            mod.init(container, initialRoomCode);
            app.activeGameInstance = mod;
        } else {
            console.error('BingoDuel module not found!');
        }
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    },

    exitBingoDuel: () => {
        const mod = (typeof BingoDuel !== 'undefined') ? BingoDuel : (typeof window !== 'undefined' ? window.BingoDuel : null);
        if (mod && typeof mod.cleanup === 'function') {
            mod.cleanup();
        }
        app.activeGameInstance = null;
        app.goHome();
    }
};

if (typeof window !== 'undefined') {
    window.app = app;
    window.startArabWorld = (tab) => app.startArabWorld(tab);
    window.startWordProblems = (tab) => app.startWordProblems(tab);
    window.startGeometryLab = (tab) => app.startGeometryLab(tab);
    window.startScienceExam = (tab) => app.startScienceExam(tab);
}

if (typeof document !== 'undefined') {
    if (document.readyState === 'interactive' || document.readyState === 'complete') {
        app.bootShell();
        if (document.readyState === 'complete') {
            app.handleDeepLink();
        } else {
            document.addEventListener('DOMContentLoaded', app.handleDeepLink, { once: true });
        }
    } else {
        document.addEventListener('DOMContentLoaded', app.init, { once: true });
    }
}
