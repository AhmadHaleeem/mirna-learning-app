// js/games/adventureLibrary.js
const AdventureLibrary = {
    gameData: {
        levels: [
            {
                levelId: 1,
                title: "الْبَحْثُ عَنِ الْكَنْزِ (مُبْتَدِئ)",
                nodes: {
                    start: {
                        emoji: "🗺️",
                        text: "وَجَدَتْ مِيرْنَا خَرِيطَةً قَدِيمَةً. هَلْ تَذْهَبُ إِلَى الْبَحْرِ أَمْ إِلَى الْجَبَلِ؟",
                        audioFile: "assets/audio/lib_l1_start.mp3",
                        choices: [
                            { text: "أَذْهَبُ إِلَى الْبَحْرِ", next: "sea" },
                            { text: "أَذْهَبُ إِلَى الْجَبَلِ", next: "mountain" }
                        ]
                    },
                    sea: { emoji: "🌊", text: "فِي الْبَحْرِ، وَجَدَتْ مِيرْنَا صُنْدُوقًا مَلِيئًا بِالذَّهَبِ! لَقَدْ فَزْتِ!", audioFile: "assets/audio/lib_l1_sea.mp3", isEnd: true, isWin: true },
                    mountain: { emoji: "⛰️", text: "فِي الْجَبَلِ، كَانَ الْجَوُّ بَارِدًا جِدًّا وَلَمْ تَجِدْ شَيْئًا. حَاوِلِي مَرَّةً أُخْرَى!", audioFile: "assets/audio/lib_l1_mountain.mp3", isEnd: true, isWin: false }
                }
            },
            {
                levelId: 2,
                title: "لُغْزُ الْغَابَةِ السِّحْرِيَّةِ (مُتَوَسِّط)",
                nodes: {
                    start: {
                        emoji: "🌲",
                        text: "فِي يَوْمٍ مُشْمِسٍ، دَخَلَتْ مِيرْنَا غَابَةً أَشْجَارُهَا زَرْقَاءُ اللَّوْنِ. فَجْأَةً، ظَهَرَ أَرْنَبٌ يَتَكَلَّمُ وَطَلَبَ الْمُسَاعَدَةَ.",
                        audioFile: "assets/audio/lib_l2_start.mp3",
                        choices: [
                            { text: "أُسَاعِدُ الْأَرْنَبَ اللَّطِيفَ", next: "help_rabbit" },
                            { text: "أَتَجَاهَلُهُ وَأُكْمِلُ طَرِيقِي", next: "ignore" },
                            { text: "أَسْأَلُهُ عَنِ اسْمِهِ أَوَّلًا", next: "ask_name" }
                        ]
                    },
                    help_rabbit: { emoji: "🗝️", text: "شَكَرَكِ الْأَرْنَبُ وَأَعْطَاكِ مِفْتَاحًا سِحْرِيًّا ذَهَبِيًّا. فَتَحْتِ بِهِ بَابَ الْقَلْعَةِ وَأَصْبَحْتِ أَمِيرَةَ الْغَابَةِ! لَقَدْ فَزْتِ!", audioFile: "assets/audio/lib_l2_help.mp3", isEnd: true, isWin: true },
                    ignore: { emoji: "😔", text: "ضِعْتِ فِي الْغَابَةِ لِأَنَّكِ لَمْ تَسْأَلِي عَنِ الطَّرِيقِ. الرِّفْقُ بِالْحَيَوَانِ مُهِمٌّ. حَاوِلِي مَرَّةً أُخْرَى!", audioFile: "assets/audio/lib_l2_ignore.mp3", isEnd: true, isWin: false },
                    ask_name: { 
                        emoji: "🐰", 
                        text: "قَالَ: اسْمِي زُقْزُق! هَلْ تُرِيدِينَ جَزَرَةً أَمْ تُفَّاحَةً؟", 
                        audioFile: "assets/audio/lib_l2_ask.mp3",
                        choices: [
                            { text: "أُرِيدُ جَزَرَةً", next: "carrot" },
                            { text: "أُرِيدُ تُفَّاحَةً", next: "apple" }
                        ]
                    },
                    carrot: { emoji: "🥕", text: "أَكَلْتِ الْجَزَرَةَ فَأَصْبَحَ نَظَرُكِ قَوِيًّا جِدًّا! رَأَيْتِ كَنْزًا مَخْفِيًّا، لَقَدْ فَزْتِ!", audioFile: "assets/audio/lib_l2_carrot.mp3", isEnd: true, isWin: true },
                    apple: { emoji: "🍎", text: "كَانَتِ التُّفَّاحَةُ مُنَوِّمَةً، فَنِمْتِ نَوْمًا عَمِيقًا تَحْتَ الشَّجَرَةِ. حَاوِلِي مَرَّةً أُخْرَى!", audioFile: "assets/audio/lib_l2_apple.mp3", isEnd: true, isWin: false }
                }
            },
            {
                levelId: 3,
                title: "إِنْقَاذُ كَوْكَبِ الْأَلْوَانِ (مُتَقَدِّم)",
                nodes: {
                    start: {
                        emoji: "🪐",
                        text: "عِنْدَمَا حَلَّ اللَّيْلُ، هَبَطَ صَحْنٌ طَائِرٌ صَغِيرٌ فِي حَدِيقَةِ الْمَنْزِلِ. خَرَجَ مِنْهُ كَائِنٌ فَضَائِيٌّ يَبْكِي لِأَنَّ كَوْكَبَهُ فَقَدَ كُلَّ أَلْوَانِهِ الْجَمِيلَةِ، وَيَحْتَاجُ إِلَى فَنَّانَةٍ عَبْقَرِيَّةٍ لِتُسَاعِدَهُ.",
                        audioFile: "assets/audio/lib_l3_start.mp3",
                        choices: [
                            { text: "أُسَافِرُ مَعَهُ إِلَى الْفَضَاءِ", next: "travel" },
                            { text: "أَخَافُ وَأَهْرُبُ إِلَى غُرْفَتِي", next: "run_away" },
                            { text: "أُعْطِيهِ عُلْبَةَ الْأَلْوَانِ فَقَطْ", next: "give_colors" }
                        ]
                    },
                    travel: { 
                        emoji: "🚀", 
                        text: "رَكِبْتِ الصَّحْنَ الطَّائِرَ وَوَصَلْتِ لِكَوْكَبٍ رَمَادِيٍّ كَئِيبٍ! مَاذَا تُلَوِّنِينَ أَوَّلًا؟", 
                        audioFile: "assets/audio/lib_l3_travel.mp3",
                        choices: [
                            { text: "أُلَوِّنُ السَّمَاءَ بِالْأَزْرَقِ", next: "color_sky" },
                            { text: "أُلَوِّنُ الْأَشْجَارَ بِالْأَخْضَرِ", next: "color_trees" }
                        ]
                    },
                    run_away: { emoji: "🛏️", text: "اخْتَبَأْتِ فِي السَّرِيرِ، وَطَارَ الْفَضَائِيُّ حَزِينًا جِدًّا. حَاوِلِي مَرَّةً أُخْرَى وَكُونِي شُجَاعَةً!", audioFile: "assets/audio/lib_l3_run.mp3", isEnd: true, isWin: false },
                    give_colors: { emoji: "🎨", text: "شَكَرَكِ وَذَهَبَ لِيُلَوِّنَ كَوْكَبَهُ بِنَفْسِهِ. عَمَلٌ جَيِّدٌ، لَكِنَّ الْمُغَامَرَةَ فَاتَتْكِ! حَاوِلِي مَرَّةً أُخْرَى!", audioFile: "assets/audio/lib_l3_give.mp3", isEnd: true, isWin: false },
                    color_sky: { emoji: "☀️", text: "أَصْبَحَتِ السَّمَاءُ زَرْقَاءَ جَمِيلَةً، فَظَهَرَتِ الشَّمْسُ مُشْرِقَةً. كُلُّ الْكَائِنَاتِ فَرِحَتْ بِكِ! لَقَدْ فَزْتِ!", audioFile: "assets/audio/lib_l3_sky.mp3", isEnd: true, isWin: true },
                    color_trees: { emoji: "🌳", text: "أَصْبَحَتِ الْأَشْجَارُ خَضْرَاءَ، فَخَرَجَتِ الْعَصَافِيرُ تُغَنِّي. الْكَوْكَبُ نَبَضَ بِالْحَيَاةِ! لَقَدْ فَزْتِ!", audioFile: "assets/audio/lib_l3_trees.mp3", isEnd: true, isWin: true }
                }
            },
            {
                levelId: 4,
                title: "رِحْلَةٌ إِلَى أَعْمَاقِ الْمُحِيطِ (مُتَقَدِّم)",
                nodes: {
                    start: {
                        emoji: "🤿",
                        text: "لَبِسْتِ بِدْلَةَ الْغَوْصِ وَنَزَلْتِ إِلَى أَعْمَاقِ الْمُحِيطِ الْأَزْرَقِ. رَأَيْتِ غَوَّاصَةً مُعَطَّلَةً وَبِدَاخِلِهَا عُلَمَاءُ.",
                        audioFile: "assets/audio/lib_l4_start.mp3",
                        choices: [
                            { text: "أُصْلِحُ الْغَوَّاصَةَ بِمُعِدَّاتِي", next: "fix_sub" },
                            { text: "أَسْبَحُ بَعِيدًا لِأُشَاهِدَ الْأَسْمَاكَ", next: "swim_away" }
                        ]
                    },
                    fix_sub: { 
                        emoji: "🔧", 
                        text: "أَصْلَحْتِ الْغَوَّاصَةَ بِشَجَاعَةٍ! شَكَرَكِ الْعُلَمَاءُ وَدَعَوْكِ لِاِسْتِكْشَافِ مَدِينَةٍ أَثَرِيَّةٍ غَارِقَةٍ.", 
                        audioFile: "assets/audio/lib_l4_fix.mp3",
                        choices: [
                            { text: "أَدْخُلُ الْمَدِينَةَ الْغَارِقَةَ مَعَهُمْ", next: "enter_city" },
                            { text: "أَصْعَدُ إِلَى السَّطْحِ لِأَرْسُمَ الْبَحْرَ", next: "go_up" }
                        ]
                    },
                    swim_away: { emoji: "🦈", text: "سَبَحْتِ بَعِيدًا فَظَهَرَتْ سَمَكَةُ قِرْشٍ كَبِيرَةٌ، فَاضْطُرِرْتِ لِلْهُرُوبِ إِلَى الشَّاطِئِ. حَاوِلِي مَرَّةً أُخْرَى!", audioFile: "assets/audio/lib_l4_swim.mp3", isEnd: true, isWin: false },
                    go_up: { emoji: "🎨", text: "رَسَمْتِ لَوْحَةً رَائِعَةً لِلْبَحْرِ، لَكِنَّ الْمُغَامَرَةَ الْحَقِيقِيَّةَ كَانَتْ فِي الْأَسْفَلِ! حَاوِلِي مَرَّةً أُخْرَى!", audioFile: "assets/audio/lib_l4_up.mp3", isEnd: true, isWin: false },
                    enter_city: { emoji: "🏛️", text: "فِي الْمَدِينَةِ الْأَثَرِيَّةِ، اكْتَشَفْتِ مَكْتَبَةً مَلِيئَةً بِالْكُتُبِ السِّحْرِيَّةِ الْمُضِيئَةِ. لَقَدْ أَصْبَحْتِ بَطَلَةَ الْمُحِيطِ! لَقَدْ فَزْتِ!", audioFile: "assets/audio/lib_l4_city.mp3", isEnd: true, isWin: true }
                }
            },
            {
                levelId: 5,
                title: "مَدِينَةُ الْأَلْعَابِ الطَّائِرَةِ (مُحْتَرِف)",
                nodes: {
                    start: {
                        emoji: "🎡",
                        text: "ذَاتَ لَيْلَةٍ، حَلَّقَ بِكِ بِسَاطٌ سِحْرِيٌّ إِلَى مَدِينَةِ أَلْعَابٍ تَطِيرُ بَيْنَ الْغُيُومِ. وَجَدْتِ عَجَلَةً ضَخْمَةً مُتَوَقِّفَةً عَنِ الْعَمَلِ.",
                        audioFile: "assets/audio/lib_l5_start.mp3",
                        choices: [
                            { text: "أُشَغِّلُهَا بِاسْتِخْدَامِ عَصَايَا السِّحْرِيَّةِ", next: "magic_wand" },
                            { text: "أَذْهَبُ لِأَكُلَ غَزْلَ الْبَنَاتِ", next: "eat_candy" }
                        ]
                    },
                    magic_wand: { 
                        emoji: "✨", 
                        text: "ضَرَبْتِ بِعَصَاكِ، فَدَارَتِ الْعَجَلَةُ، وَأَضَاءَتِ الْمَدِينَةُ بِأَلْوَانٍ قَوْسِ قُزَحَ! ظَهَرَ مَلِكُ الْأَلْعَابِ وَقَدَّمَ لَكِ هَدِيَّةً.", 
                        audioFile: "assets/audio/lib_l5_wand.mp3",
                        choices: [
                            { text: "أَفْتَحُ الْهَدِيَّةَ الصَّغِيرَةَ الْمُشِعَّةَ", next: "small_gift" },
                            { text: "أَفْتَحُ الصُّنْدُوقَ الْكَبِيرَ الثَّقِيلَ", next: "big_gift" }
                        ]
                    },
                    eat_candy: { emoji: "🍭", text: "كَانَ غَزْلُ الْبَنَاتِ لَذِيذًا، لَكِنَّ الْمَدِينَةَ بَقِيَتْ مُظْلِمَةً وَحَزِينَةً، فَعُدْتِ إِلَى الْمَنْزِلِ. حَاوِلِي مَرَّةً أُخْرَى!", audioFile: "assets/audio/lib_l5_candy.mp3", isEnd: true, isWin: false },
                    big_gift: { emoji: "📦", text: "الْهَدِيَّةُ الْكَبِيرَةُ كَانَتْ ثَقِيلَةً جِدًّا، وَوَقَعَتْ مِنْكِ، فَانْكَسَرَتْ لُعْبَةٌ دَاخِلَهَا. حَاوِلِي مَرَّةً أُخْرَى لاخْتِيَارٍ أَذْكَى!", audioFile: "assets/audio/lib_l5_big.mp3", isEnd: true, isWin: false },
                    small_gift: { emoji: "👑", text: "الْهَدِيَّةُ الصَّغِيرَةُ كَانَتْ تَاجَ حِكْمَةٍ وَخَيَالٍ! لَبِسْتِ التَّاجَ وَأَصْبَحْتِ مَلِكَةَ قِصَصِ الْمُغَامَرَاتِ إِلَى الْأَبَدِ! لَقَدْ فَزْتِ بِالْجَائِزَةِ الْكُبْرَى!", audioFile: "assets/audio/lib_l5_small.mp3", isEnd: true, isWin: true }
                }
            }
        ]
    },

    currentLevelId: null,
    currentNodeId: null,
    wordIndices: [],
    speechSynthesis: window.speechSynthesis,
    utterance: null,
    currentAudio: null, // Holds the real audio object if available

    init: () => {
        AdventureLibrary.stopSpeech();
        AdventureLibrary.showLobby();
    },

    getUnlockedLevel: () => {
        return parseInt(localStorage.getItem('mirna_reading_level')) || 1;
    },

    setUnlockedLevel: (levelId) => {
        const currentUnlocked = AdventureLibrary.getUnlockedLevel();
        if (levelId > currentUnlocked) {
            localStorage.setItem('mirna_reading_level', levelId);
        }
    },

    showLobby: () => {
        document.getElementById('library-lobby').classList.remove('hidden');
        document.getElementById('library-story-view').classList.add('hidden');
        
        const mapContainer = document.getElementById('library-map');
        mapContainer.innerHTML = '';
        
        const unlockedLevel = AdventureLibrary.getUnlockedLevel();

        AdventureLibrary.gameData.levels.forEach(level => {
            const isLocked = level.levelId > unlockedLevel;
            
            const card = document.createElement('div');
            card.className = `level-card ${isLocked ? 'locked' : ''}`;
            
            const titleSpan = document.createElement('span');
            titleSpan.textContent = `مُسْتَوَى ${level.levelId}: ${level.title}`;
            card.appendChild(titleSpan);

            if (isLocked) {
                const lockIcon = document.createElement('span');
                lockIcon.className = 'lock-icon';
                lockIcon.textContent = '🔒';
                card.appendChild(lockIcon);
            } else {
                card.onclick = () => AdventureLibrary.openLevel(level.levelId);
            }
            
            mapContainer.appendChild(card);
        });
    },

    openLevel: (levelId) => {
        AdventureLibrary.currentLevelId = levelId;
        AdventureLibrary.currentNodeId = 'start';
        
        const levelData = AdventureLibrary.gameData.levels.find(l => l.levelId === levelId);
        document.getElementById('story-level-title').textContent = levelData.title;
        
        document.getElementById('library-lobby').classList.add('hidden');
        document.getElementById('library-story-view').classList.remove('hidden');
        
        document.getElementById('tts-btn').onclick = AdventureLibrary.playTTS;
        
        AdventureLibrary.renderNode();
    },

    renderNode: () => {
        AdventureLibrary.stopSpeech(); 
        
        const levelData = AdventureLibrary.gameData.levels.find(l => l.levelId === AdventureLibrary.currentLevelId);
        const node = levelData.nodes[AdventureLibrary.currentNodeId];
        
        document.getElementById('story-emoji').textContent = node.emoji;
        
        AdventureLibrary.wordIndices = [];
        let currentIdx = 0;
        
        const tokens = node.text.split(/(\s+)/);
        const html = tokens.map(token => {
            if (token.trim() === "") {
                currentIdx += token.length;
                return token;
            } else {
                AdventureLibrary.wordIndices.push({
                    startIndex: currentIdx,
                    elementIndex: AdventureLibrary.wordIndices.length
                });
                currentIdx += token.length;
                return `<span class="story-word" id="word-${AdventureLibrary.wordIndices.length - 1}">${token}</span>`;
            }
        }).join('');
        
        const textContainer = document.getElementById('story-text');
        textContainer.innerHTML = html;
        textContainer.dataset.rawText = node.text; 
        // Store audiofile path directly on the container for the play button
        if(node.audioFile) {
            textContainer.dataset.audioFile = node.audioFile;
        } else {
            textContainer.removeAttribute('data-audio-file');
        }
        
        const choicesContainer = document.getElementById('story-choices');
        choicesContainer.innerHTML = '';
        
        if (node.isEnd) {
            const finishBtn = document.createElement('button');
            finishBtn.className = 'choice-btn';
            
            if (node.isWin) {
                finishBtn.textContent = "🏆 حَقَّقْتِ النَّجَاح! (عَوْدَة)";
                finishBtn.style.background = "#2ecc71";
                finishBtn.style.boxShadow = "0 4px 0 #27ae60";
                
                Utils.triggerConfetti();
                Utils.playSound('correct-sound');
                
                if (AdventureLibrary.currentLevelId < AdventureLibrary.gameData.levels.length) {
                    AdventureLibrary.setUnlockedLevel(AdventureLibrary.currentLevelId + 1);
                }
                
                if (app && app.addReward) app.addReward(15, 100);
            } else {
                finishBtn.textContent = "🔄 حَاوِلِي مَرَّةً أُخْرَى";
                finishBtn.style.background = "#e74c3c";
                finishBtn.style.boxShadow = "0 4px 0 #c0392b";
                Utils.playSound('wrong-sound');
            }
            
            finishBtn.onclick = () => {
                AdventureLibrary.showLobby();
            };
            choicesContainer.appendChild(finishBtn);
            
        } else {
            node.choices.forEach(choice => {
                const btn = document.createElement('button');
                btn.className = 'choice-btn';
                btn.textContent = choice.text;
                btn.onclick = () => {
                    AdventureLibrary.currentNodeId = choice.next;
                    AdventureLibrary.renderNode();
                };
                choicesContainer.appendChild(btn);
            });
        }
    },

    playTTS: () => {
        AdventureLibrary.stopSpeech();
        
        const textContainer = document.getElementById('story-text');
        const rawText = textContainer.dataset.rawText;
        const audioFile = textContainer.dataset.audioFile;

        if (!rawText) return;

        // --- 1. ATTEMPT REAL AUDIO PLAYBACK FIRST ---
        // If the user places an MP3 at the specified path, it will play.
        // If the file is missing (404), it catches the error and falls back to TTS.
        if (audioFile) {
            AdventureLibrary.currentAudio = new Audio(audioFile);
            
            AdventureLibrary.currentAudio.play().then(() => {
                // If real audio plays successfully, we skip Karaoke highlighting 
                // because we can't sync word charIndex with MP3 playback without an external timed VTT file.
                // We just highlight the whole sentence instead.
                document.querySelectorAll('.story-word').forEach(el => el.classList.add('highlight'));
                
                AdventureLibrary.currentAudio.onended = () => {
                    document.querySelectorAll('.story-word').forEach(el => el.classList.remove('highlight'));
                };
            }).catch((err) => {
                // 404 Not Found or file missing: FALLBACK TO BROWSER TTS
                console.warn("Real audio file not found, falling back to Browser TTS", err);
                AdventureLibrary.playBrowserTTS(rawText);
            });
        } else {
            // No audio path specified, fallback to TTS
            AdventureLibrary.playBrowserTTS(rawText);
        }
    },

    playBrowserTTS: (rawText) => {
        // --- 2. FALLBACK: NATIVE BROWSER TTS WITH KARAOKE ---
        AdventureLibrary.utterance = new SpeechSynthesisUtterance(rawText);
        AdventureLibrary.utterance.lang = 'ar-SA';
        AdventureLibrary.utterance.rate = 0.80; // Slowed down for clarity and better voweling pronunciation
        
        const voices = AdventureLibrary.speechSynthesis.getVoices();
        const arabicVoice = voices.find(v => v.lang.startsWith('ar') && v.name.toLowerCase().includes('female'));
        if (arabicVoice) {
            AdventureLibrary.utterance.voice = arabicVoice;
        } else {
            const anyArabic = voices.find(v => v.lang.startsWith('ar'));
            if(anyArabic) AdventureLibrary.utterance.voice = anyArabic;
        }

        AdventureLibrary.utterance.onboundary = (event) => {
            if (event.name !== 'word') return;
            const charIndex = event.charIndex;
            
            const wordObj = AdventureLibrary.wordIndices.find(w => w.startIndex === charIndex || Math.abs(w.startIndex - charIndex) <= 1);
            
            if (wordObj) {
                document.querySelectorAll('.story-word').forEach(el => el.classList.remove('highlight'));
                const el = document.getElementById(`word-${wordObj.elementIndex}`);
                if (el) {
                    el.classList.add('highlight');
                }
            }
        };

        AdventureLibrary.utterance.onend = () => {
            document.querySelectorAll('.story-word').forEach(el => el.classList.remove('highlight'));
        };

        AdventureLibrary.speechSynthesis.speak(AdventureLibrary.utterance);
    },

    stopSpeech: () => {
        if (AdventureLibrary.speechSynthesis.speaking) {
            AdventureLibrary.speechSynthesis.cancel();
        }
        if (AdventureLibrary.currentAudio) {
            AdventureLibrary.currentAudio.pause();
            AdventureLibrary.currentAudio.currentTime = 0;
        }
        document.querySelectorAll('.story-word').forEach(el => el.classList.remove('highlight'));
    },

    cleanup: () => {
        AdventureLibrary.stopSpeech();
    }
};
