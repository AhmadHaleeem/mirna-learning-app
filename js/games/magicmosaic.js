// js/games/magicMosaic.js
const MagicMosaic = {
    currentLevelIndex: 0,
    placedCount: 0,
    draggingPiece: null,
    startX: 0,
    startY: 0,
    
    levels: [
        // Level 1: General
        {
            image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?ixlib=rb-4.0.3&auto=format&fit=crop&w=360&h=240&q=80',
            data: [
                { id: 1, question: "عَكْسُ صَبَاح", answer: "مَسَاء", bgPosition: "0% 0%" },
                { id: 2, question: "٦ × ٧", answer: "٤٢", bgPosition: "50% 0%" },
                { id: 3, question: "أَوَّلُ سُورَةٍ", answer: "الْفَاتِحَة", bgPosition: "100% 0%" },
                { id: 4, question: "عَاصِمَةُ مِصْر", answer: "الْقَاهِرَة", bgPosition: "0% 100%" },
                { id: 5, question: "نِصْفُ ١٠٠", answer: "٥٠", bgPosition: "50% 100%" },
                { id: 6, question: "كَلِمَةٌ بِهَا مَدّ", answer: "كِتَابٌ", bgPosition: "100% 100%" }
            ]
        },
        // Level 2: Math (Multiplication)
        {
            image: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=360&h=240&q=80',
            data: [
                { id: 1, question: "٥ × ٥", answer: "٢٥", bgPosition: "0% 0%" },
                { id: 2, question: "٩ × ٣", answer: "٢٧", bgPosition: "50% 0%" },
                { id: 3, question: "٤ × ٨", answer: "٣٢", bgPosition: "100% 0%" },
                { id: 4, question: "٧ × ٧", answer: "٤٩", bgPosition: "0% 100%" },
                { id: 5, question: "٦ × ٦", answer: "٣٦", bgPosition: "50% 100%" },
                { id: 6, question: "٨ × ٩", answer: "٧٢", bgPosition: "100% 100%" }
            ]
        },
        // Level 3: Arabic (Antonyms - الأضداد)
        {
            image: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?ixlib=rb-4.0.3&auto=format&fit=crop&w=360&h=240&q=80',
            data: [
                { id: 1, question: "عَكْسُ طَوِيل", answer: "قَصِير", bgPosition: "0% 0%" },
                { id: 2, question: "عَكْسُ سَرِيع", answer: "بَطِيء", bgPosition: "50% 0%" },
                { id: 3, question: "عَكْسُ بَارِد", answer: "حَارّ", bgPosition: "100% 0%" },
                { id: 4, question: "عَكْسُ قَوِيّ", answer: "ضَعِيف", bgPosition: "0% 100%" },
                { id: 5, question: "عَكْسُ نَائِم", answer: "مُسْتَيْقِظ", bgPosition: "50% 100%" },
                { id: 6, question: "عَكْسُ كَثِير", answer: "قَلِيل", bgPosition: "100% 100%" }
            ]
        },
        // Level 4: Islamic Knowledge
        {
            image: 'https://images.unsplash.com/photo-1452827073306-6e6e6e1b6571?ixlib=rb-4.0.3&auto=format&fit=crop&w=360&h=240&q=80',
            data: [
                { id: 1, question: "خَاتَمُ الأَنْبِيَاء", answer: "مُحَمَّد", bgPosition: "0% 0%" },
                { id: 2, question: "أَرْكَانُ الإِسْلَام", answer: "خَمْسَة", bgPosition: "50% 0%" },
                { id: 3, question: "أَقْصَرُ سُورَة", answer: "الكَوْثَر", bgPosition: "100% 0%" },
                { id: 4, question: "شَهْرُ الصِّيَام", answer: "رَمَضَان", bgPosition: "0% 100%" },
                { id: 5, question: "كِتَابُ المُسْلِمِين", answer: "القُرْآن", bgPosition: "50% 100%" },
                { id: 6, question: "عَدَدُ الصَّلَوَات", answer: "خَمْس", bgPosition: "100% 100%" }
            ]
        },
        // Level 5: Math (Addition & Subtraction)
        {
            image: 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?ixlib=rb-4.0.3&auto=format&fit=crop&w=360&h=240&q=80',
            data: [
                { id: 1, question: "١٥ + ١٥", answer: "٣٠", bgPosition: "0% 0%" },
                { id: 2, question: "٥٠ - ٢٥", answer: "٢٥", bgPosition: "50% 0%" },
                { id: 3, question: "٩٩ + ١", answer: "١٠٠", bgPosition: "100% 0%" },
                { id: 4, question: "٢٠ + ٣٠", answer: "٥٠", bgPosition: "0% 100%" },
                { id: 5, question: "١٠٠ - ٢٠", answer: "٨٠", bgPosition: "50% 100%" },
                { id: 6, question: "٧ + ٨", answer: "١٥", bgPosition: "100% 100%" }
            ]
        },
        // Level 6: Arabic (Plurals - الجموع)
        {
            image: 'https://images.unsplash.com/photo-1472491235688-bdc81a63246e?ixlib=rb-4.0.3&auto=format&fit=crop&w=360&h=240&q=80',
            data: [
                { id: 1, question: "جَمْعُ كِتَاب", answer: "كُتُب", bgPosition: "0% 0%" },
                { id: 2, question: "جَمْعُ مَدْرَسَة", answer: "مَدَارِس", bgPosition: "50% 0%" },
                { id: 3, question: "جَمْعُ طَالِب", answer: "طُلَّاب", bgPosition: "100% 0%" },
                { id: 4, question: "جَمْعُ عُصْفُور", answer: "عَصَافِير", bgPosition: "0% 100%" },
                { id: 5, question: "جَمْعُ شَجَرَة", answer: "أَشْجَار", bgPosition: "50% 100%" },
                { id: 6, question: "جَمْعُ وَلَد", answer: "أَوْلَاد", bgPosition: "100% 100%" }
            ]
        },
        // Level 7: Animals
        {
            image: 'https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?ixlib=rb-4.0.3&auto=format&fit=crop&w=360&h=240&q=80',
            data: [
                { id: 1, question: "مَلِكُ الغَابَة", answer: "الأَسَد", bgPosition: "0% 0%" },
                { id: 2, question: "أَطْوَلُ رَقَبَة", answer: "الزَّرَافَة", bgPosition: "50% 0%" },
                { id: 3, question: "يُعْطِينَا الحَلِيب", answer: "البَقَرَة", bgPosition: "100% 0%" },
                { id: 4, question: "يُغَطِّيهِ الرِّيش", answer: "العُصْفُور", bgPosition: "0% 100%" },
                { id: 5, question: "أَضْخَمُ حَيَوَان", answer: "الحُوت", bgPosition: "50% 100%" },
                { id: 6, question: "حَيَوَانٌ صَحْرَاوِيّ", answer: "الجَمَل", bgPosition: "100% 100%" }
            ]
        },
        // Level 8: Geography
        {
            image: 'https://images.unsplash.com/photo-1495360010541-f48722b34f7d?ixlib=rb-4.0.3&auto=format&fit=crop&w=360&h=240&q=80',
            data: [
                { id: 1, question: "عَاصِمَةُ السُّعُودِيَّة", answer: "الرِّيَاض", bgPosition: "0% 0%" },
                { id: 2, question: "أَطْوَلُ نَهْر", answer: "النِّيل", bgPosition: "50% 0%" },
                { id: 3, question: "بَلَدُ الأَهْرَامَات", answer: "مِصْر", bgPosition: "100% 0%" },
                { id: 4, question: "عَاصِمَةُ فِلَسْطِين", answer: "القُدْس", bgPosition: "0% 100%" },
                { id: 5, question: "بِحَارُ الأَرْض", answer: "مَالِحَة", bgPosition: "50% 100%" },
                { id: 6, question: "كَوْكَبُنَا", answer: "الأَرْض", bgPosition: "100% 100%" }
            ]
        },
        // Level 9: Arabic (Synonyms - المرادفات)
        {
            image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?ixlib=rb-4.0.3&auto=format&fit=crop&w=360&h=240&q=80',
            data: [
                { id: 1, question: "مَعْنَى جَمِيل", answer: "وَسِيم", bgPosition: "0% 0%" },
                { id: 2, question: "مَعْنَى سَعِيد", answer: "فَرْحَان", bgPosition: "50% 0%" },
                { id: 3, question: "مَعْنَى رَكَضَ", answer: "جَرَى", bgPosition: "100% 0%" },
                { id: 4, question: "مَعْنَى أَبْصَرَ", answer: "رَأَى", bgPosition: "0% 100%" },
                { id: 5, question: "مَعْنَى شُجَاع", answer: "بَطَل", bgPosition: "50% 100%" },
                { id: 6, question: "مَعْنَى وَالِد", answer: "أَب", bgPosition: "100% 100%" }
            ]
        },
        // Level 10: Math (Division)
        {
            image: 'https://images.unsplash.com/photo-1461301214746-1e109215d6d3?ixlib=rb-4.0.3&auto=format&fit=crop&w=360&h=240&q=80',
            data: [
                { id: 1, question: "٢٠ ÷ ٤", answer: "٥", bgPosition: "0% 0%" },
                { id: 2, question: "١٨ ÷ ٦", answer: "٣", bgPosition: "50% 0%" },
                { id: 3, question: "١٠٠ ÷ ١٠", answer: "١٠", bgPosition: "100% 0%" },
                { id: 4, question: "٤٩ ÷ ٧", answer: "٧", bgPosition: "0% 100%" },
                { id: 5, question: "١٢ ÷ ٢", answer: "٦", bgPosition: "50% 100%" },
                { id: 6, question: "٨١ ÷ ٩", answer: "٩", bgPosition: "100% 100%" }
            ]
        },
        // Level 11: Islamic (Prophets)
        {
            image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=360&h=240&q=80',
            data: [
                { id: 1, question: "أَبُو الأَنْبِيَاء", answer: "إِبْرَاهِيم", bgPosition: "0% 0%" },
                { id: 2, question: "أَوَّلُ البَشَر", answer: "آدَم", bgPosition: "50% 0%" },
                { id: 3, question: "كَلِيمُ اللَّه", answer: "مُوسَى", bgPosition: "100% 0%" },
                { id: 4, question: "بَنَى السَّفِينَة", answer: "نُوح", bgPosition: "0% 100%" },
                { id: 5, question: "أُلْقِيَ فِي البِئْر", answer: "يُوسُف", bgPosition: "50% 100%" },
                { id: 6, question: "نَبِيٌّ وَمَلِك", answer: "سُلَيْمَان", bgPosition: "100% 100%" }
            ]
        },
        // Level 12: General Knowledge
        {
            image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=360&h=240&q=80',
            data: [
                { id: 1, question: "يُضِيءُ لَيْلًا", answer: "القَمَر", bgPosition: "0% 0%" },
                { id: 2, question: "تُشْرِقُ صَبَاحًا", answer: "الشَّمْس", bgPosition: "50% 0%" },
                { id: 3, question: "يَنْزِلُ مِنَ الغَيْم", answer: "المَطَر", bgPosition: "100% 0%" },
                { id: 4, question: "فَصْلُ الحَرّ", answer: "الصَّيْف", bgPosition: "0% 100%" },
                { id: 5, question: "فَصْلُ البَرْد", answer: "الشِّتَاء", bgPosition: "50% 100%" },
                { id: 6, question: "لَوْنُ السَّمَاء", answer: "أَزْرَق", bgPosition: "100% 100%" }
            ]
        },
        // Level 13: Arabic (Feminine/Masculine)
        {
            image: 'https://images.unsplash.com/photo-1555169062-013468b47731?ixlib=rb-4.0.3&auto=format&fit=crop&w=360&h=240&q=80',
            data: [
                { id: 1, question: "مُؤَنَّثُ مُعَلِّم", answer: "مُعَلِّمَة", bgPosition: "0% 0%" },
                { id: 2, question: "مُذَكَّرُ طَبِيبَة", answer: "طَبِيب", bgPosition: "50% 0%" },
                { id: 3, question: "مُؤَنَّثُ كَبِير", answer: "كَبِيرَة", bgPosition: "100% 0%" },
                { id: 4, question: "مُذَكَّرُ جَمِيلَة", answer: "جَمِيل", bgPosition: "0% 100%" },
                { id: 5, question: "مُؤَنَّثُ صَغِير", answer: "صَغِيرَة", bgPosition: "50% 100%" },
                { id: 6, question: "مُذَكَّرُ ذَكِيَّة", answer: "ذَكِيّ", bgPosition: "100% 100%" }
            ]
        },
        // Level 14: Math (Missing Numbers)
        {
            image: 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?ixlib=rb-4.0.3&auto=format&fit=crop&w=360&h=240&q=80',
            data: [
                { id: 1, question: "١٠ + ؟ = ١٥", answer: "٥", bgPosition: "0% 0%" },
                { id: 2, question: "٢٠ - ؟ = ١٠", answer: "١٠", bgPosition: "50% 0%" },
                { id: 3, question: "؟ × ٢ = ٨", answer: "٤", bgPosition: "100% 0%" },
                { id: 4, question: "؟ ÷ ٥ = ٥", answer: "٢٥", bgPosition: "0% 100%" },
                { id: 5, question: "١٠٠ - ؟ = ٠", answer: "١٠٠", bgPosition: "50% 100%" },
                { id: 6, question: "؟ + ٧ = ١٤", answer: "٧", bgPosition: "100% 100%" }
            ]
        },
        // Level 15: Ultimate Mix
        {
            image: 'https://images.unsplash.com/photo-1506744626753-1fa44df31c2f?ixlib=rb-4.0.3&auto=format&fit=crop&w=360&h=240&q=80',
            data: [
                { id: 1, question: "مَنْ أَنْتِ؟", answer: "عَبْقَرِيَّة", bgPosition: "0% 0%" },
                { id: 2, question: "أَكْبَرُ مِن ٩٩", answer: "١٠٠", bgPosition: "50% 0%" },
                { id: 3, question: "عَكْسُ نِهَايَة", answer: "بِدَايَة", bgPosition: "100% 0%" },
                { id: 4, question: "أَوَّلُ الصَّلَوَات", answer: "الفَجْر", bgPosition: "0% 100%" },
                { id: 5, question: "شَهْرٌ بَعْدَ رَمَضَان", answer: "شَوَّال", bgPosition: "50% 100%" },
                { id: 6, question: "مَا اسْمُكِ؟", answer: "مِيرْنَا", bgPosition: "100% 100%" }
            ]
        }
    ],

    init: () => {
        // Find existing progress or start at 0
        MagicMosaic.currentLevelIndex = 0;
        MagicMosaic.loadLevel();
    },

    loadLevel: () => {
        MagicMosaic.placedCount = 0;
        
        const nextBtn = document.getElementById('mosaic-next-btn');
        if (nextBtn) {
            nextBtn.classList.add('hidden');
            nextBtn.textContent = (MagicMosaic.currentLevelIndex >= MagicMosaic.levels.length - 1) ? "إنهاء اللعبة 🏆" : "المستوى التالي ➡️";
            nextBtn.onclick = MagicMosaic.onNextLevelClick;
        }

        const title = document.querySelector('.mosaic-subtitle');
        if (title) {
            title.textContent = `المستوى ${MagicMosaic.currentLevelIndex + 1} من ${MagicMosaic.levels.length}: طابقي الإجابة مع السؤال للكشف عن الصورة!`;
        }

        const board = document.getElementById('mosaic-board');
        if (board) board.classList.remove('won');
        
        MagicMosaic.buildBoard();
        MagicMosaic.buildPieces();
    },

    buildBoard: () => {
        const board = document.getElementById('mosaic-board');
        board.innerHTML = '';
        
        const levelData = MagicMosaic.levels[MagicMosaic.currentLevelIndex].data;
        levelData.forEach(item => {
            const slot = document.createElement('div');
            slot.className = 'mosaic-slot';
            slot.dataset.id = item.id;
            slot.textContent = item.question;
            board.appendChild(slot);
        });
    },

    buildPieces: () => {
        const container = document.getElementById('mosaic-pieces-container');
        container.innerHTML = '';
        
        const levelData = MagicMosaic.levels[MagicMosaic.currentLevelIndex].data;
        const levelImage = MagicMosaic.levels[MagicMosaic.currentLevelIndex].image;

        // Shuffle the pieces
        const shuffled = [...levelData].sort(() => Math.random() - 0.5);
        
        shuffled.forEach(item => {
            const piece = document.createElement('div');
            piece.className = 'mosaic-piece';
            piece.dataset.id = item.id;
            piece.style.backgroundImage = `url('${levelImage}')`;
            piece.style.backgroundPosition = item.bgPosition;
            
            const text = document.createElement('div');
            text.className = 'mosaic-piece-text';
            text.textContent = item.answer;
            piece.appendChild(text);
            
            piece.addEventListener('pointerdown', MagicMosaic.onPointerDown);
            
            container.appendChild(piece);
        });
    },

    onPointerDown: (e) => {
        const piece = e.currentTarget;
        if (piece.classList.contains('won')) return;

        MagicMosaic.draggingPiece = piece;
        piece.classList.add('dragging');
        piece.setPointerCapture(e.pointerId);
        
        MagicMosaic.startX = e.clientX;
        MagicMosaic.startY = e.clientY;
        
        piece.style.transform = `translate(0px, 0px) scale(1.1)`;
        
        piece.addEventListener('pointermove', MagicMosaic.onPointerMove);
        piece.addEventListener('pointerup', MagicMosaic.onPointerUp);
        piece.addEventListener('pointercancel', MagicMosaic.onPointerUp);
    },

    onPointerMove: (e) => {
        if (!MagicMosaic.draggingPiece) return;
        const piece = MagicMosaic.draggingPiece;
        
        const dx = e.clientX - MagicMosaic.startX;
        const dy = e.clientY - MagicMosaic.startY;
        
        piece.style.transform = `translate(${dx}px, ${dy}px) scale(1.1)`;
        
        MagicMosaic.checkHover(e.clientX, e.clientY);
    },

    onPointerUp: (e) => {
        if (!MagicMosaic.draggingPiece) return;
        const piece = MagicMosaic.draggingPiece;
        
        piece.removeEventListener('pointermove', MagicMosaic.onPointerMove);
        piece.removeEventListener('pointerup', MagicMosaic.onPointerUp);
        piece.removeEventListener('pointercancel', MagicMosaic.onPointerUp);
        piece.releasePointerCapture(e.pointerId);
        piece.classList.remove('dragging');
        
        MagicMosaic.clearHoverStates();

        const droppedSlot = MagicMosaic.getHoveredSlot(e.clientX, e.clientY);
        
        if (droppedSlot) {
            if (droppedSlot.dataset.id === piece.dataset.id) {
                MagicMosaic.snapPieceToSlot(piece, droppedSlot);
                return;
            } else {
                Utils.playSound('wrong-sound');
            }
        }
        
        piece.style.transform = '';
        MagicMosaic.draggingPiece = null;
    },

    checkHover: (x, y) => {
        const slots = document.querySelectorAll('.mosaic-slot');
        slots.forEach(slot => {
            const rect = slot.getBoundingClientRect();
            if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
                slot.classList.add('hovered');
            } else {
                slot.classList.remove('hovered');
            }
        });
    },

    clearHoverStates: () => {
        const slots = document.querySelectorAll('.mosaic-slot');
        slots.forEach(slot => slot.classList.remove('hovered'));
    },

    getHoveredSlot: (x, y) => {
        const slots = document.querySelectorAll('.mosaic-slot');
        for (let slot of slots) {
            const rect = slot.getBoundingClientRect();
            if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
                if (slot.children.length === 0) {
                    return slot;
                }
            }
        }
        return null;
    },

    snapPieceToSlot: (piece, slot) => {
        slot.appendChild(piece);
        
        piece.style.position = 'absolute';
        piece.style.left = '0';
        piece.style.top = '0';
        piece.style.width = '100%';
        piece.style.height = '100%';
        piece.style.transform = '';
        
        piece.classList.add('won');
        
        Utils.playSound('correct-sound');
        
        MagicMosaic.draggingPiece = null;
        MagicMosaic.placedCount++;
        
        const levelData = MagicMosaic.levels[MagicMosaic.currentLevelIndex].data;
        if (MagicMosaic.placedCount === levelData.length) {
            MagicMosaic.triggerWin();
        }
    },

    _timers: [],

    triggerWin: () => {
        const t1 = setTimeout(() => {
            const board = document.getElementById('mosaic-board');
            if (board) board.classList.add('won');
            
            Utils.triggerConfetti();
            Utils.playSound('correct-sound'); 
            
            const nextBtn = document.getElementById('mosaic-next-btn');
            if (nextBtn) nextBtn.classList.remove('hidden');
            
            const t2 = setTimeout(() => {
                if (typeof Utils !== 'undefined' && typeof Utils.showFeedback === 'function') {
                    Utils.showFeedback(true, 'أَنْتِ عَبْقَرِيَّةٌ يَا مِيرْنَا! 🌟');
                }
            }, 800);
            MagicMosaic._timers.push(t2);
            
            if (typeof app !== 'undefined' && app.addReward) {
                app.addReward(5, 25);
            }
        }, 300);
        MagicMosaic._timers.push(t1);
    },

    onNextLevelClick: () => {
        MagicMosaic.currentLevelIndex++;
        if (MagicMosaic.currentLevelIndex >= MagicMosaic.levels.length) {
            // Completed all levels!
            const t = setTimeout(() => {
                if (typeof Utils !== 'undefined' && typeof Utils.showFeedback === 'function') {
                    Utils.showFeedback(true, 'أَنْهَيْتِ جَمِيعَ المُسْتَوَيَات! أَنْتِ بَطَلَة! 🏆', () => {
                        if (typeof app !== 'undefined' && app.exitMagicMosaic) app.exitMagicMosaic();
                    });
                } else if (typeof app !== 'undefined' && app.exitMagicMosaic) {
                    app.exitMagicMosaic();
                }
            }, 500);
            MagicMosaic._timers.push(t);
        } else {
            MagicMosaic.loadLevel();
        }
    },

    cleanup: () => {
        MagicMosaic._timers.forEach(id => clearTimeout(id));
        MagicMosaic._timers = [];
        MagicMosaic.draggingPiece = null;
    }
};
