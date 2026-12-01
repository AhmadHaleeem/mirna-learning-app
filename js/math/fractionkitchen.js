// ============================================================
// طباخة الكسور — Fraction Kitchen
// Visual fraction intro: Chef Mirna serves fraction portions!
// ============================================================

const FractionKitchen = (() => {

    const LEVELS = [
        { label: '½', num: 1, den: 2, foodEmoji: '🍕', foodName: 'بيتزا', totalPieces: 2, correctPieces: 1, desc: 'نِصْف (½)' },
        { label: '¼', num: 1, den: 4, foodEmoji: '🎂', foodName: 'كَعْكَة', totalPieces: 4, correctPieces: 1, desc: 'رُبْع (¼)' },
        { label: '¾', num: 3, den: 4, foodEmoji: '🍫', foodName: 'شُوكُولَاتَة', totalPieces: 4, correctPieces: 3, desc: 'ثَلَاثَة أَرْبَاع (¾)' },
        { label: '⅓', num: 1, den: 3, foodEmoji: '🥐', foodName: 'كُرُوَاسَان', totalPieces: 3, correctPieces: 1, desc: 'ثُلُث (⅓)' },
        { label: '⅔', num: 2, den: 3, foodEmoji: '🥗', foodName: 'سَلَطَة', totalPieces: 3, correctPieces: 2, desc: 'ثُلُثَان (⅔)' },
        { label: '¼', num: 1, den: 4, foodEmoji: '🍰', foodName: 'تَارت', totalPieces: 4, correctPieces: 1, desc: 'رُبْع (¼)' },
        { label: '½', num: 1, den: 2, foodEmoji: '🫓', foodName: 'خُبْز', totalPieces: 2, correctPieces: 1, desc: 'نِصْف (½)' },
        { label: '¾', num: 3, den: 4, foodEmoji: '🍩', foodName: 'دُونَت', totalPieces: 4, correctPieces: 3, desc: 'ثَلَاثَة أَرْبَاع (¾)' },
    ];

    // All unique fractions for multiple choice options
    const ALL_FRACTIONS = [
        { num: 1, den: 2, label: '½' },
        { num: 1, den: 4, label: '¼' },
        { num: 3, den: 4, label: '¾' },
        { num: 1, den: 3, label: '⅓' },
        { num: 2, den: 3, label: '⅔' },
    ];

    let state = {
        levelIndex: 0,
        score: 0,
        selectedPieces: 0,
        answered: false,
    };

    function getContainer() { return document.getElementById('fraction-kitchen-area'); }

    function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }

    function init() {
        state.levelIndex = 0;
        state.score = 0;
        renderLevel();
    }

    function renderLevel() {
        const c = getContainer();
        c.innerHTML = '';

        if (state.levelIndex >= LEVELS.length) {
            renderFinish();
            return;
        }

        const level = LEVELS[state.levelIndex];
        state.selectedPieces = 0;
        state.answered = false;

        // Header
        const header = document.createElement('div');
        header.className = 'fk-header';
        header.innerHTML = `
            <h2>🍳 طَبَّاخَةُ الْكُسُور</h2>
            <div class="fk-score-row">
                <span>السؤال ${state.levelIndex + 1} / ${LEVELS.length}</span>
                <span>⭐ <span class="fk-score-val">${state.score}</span></span>
            </div>
        `;
        c.appendChild(header);

        // Order card
        const order = document.createElement('div');
        order.className = 'fk-order-card';
        order.innerHTML = `
            <div class="fk-chef-says">👩‍🍳 الضَّيْفُ يَطْلُب:</div>
            <div class="fk-order-text">
                <span>أُرِيدُ</span>
                <div class="fk-fraction-display">
                    <span class="num">${level.num}</span>
                    <div class="frac-line"></div>
                    <span class="den">${level.den}</span>
                </div>
                <span>مِن الـ${level.foodName} ${level.foodEmoji}</span>
            </div>
        `;
        c.appendChild(order);

        // Visual food pieces — tap to select
        const foodLabel = document.createElement('div');
        foodLabel.className = 'fk-options-label';
        foodLabel.innerHTML = `اضغطي على <strong>${level.correctPieces}</strong> قِطَع لِتَخْدِمِيه:`;
        c.appendChild(foodLabel);

        const foodVisual = document.createElement('div');
        foodVisual.className = 'fk-food-visual';
        foodVisual.id = 'fk-food-visual';

        for (let i = 0; i < level.totalPieces; i++) {
            const piece = document.createElement('div');
            piece.className = 'fk-food-item';
            piece.textContent = level.foodEmoji;
            piece.dataset.idx = i;
            piece.dataset.selected = '0';

            piece.addEventListener('click', () => {
                if (state.answered) return;
                const isSelected = piece.dataset.selected === '1';
                if (isSelected) {
                    piece.dataset.selected = '0';
                    piece.classList.remove('selected');
                    state.selectedPieces--;
                } else {
                    if (state.selectedPieces >= level.correctPieces) {
                        // Deselect one first
                        const prevSelected = foodVisual.querySelector('[data-selected="1"]');
                        if (prevSelected) {
                            prevSelected.dataset.selected = '0';
                            prevSelected.classList.remove('selected');
                            state.selectedPieces--;
                        }
                    }
                    piece.dataset.selected = '1';
                    piece.classList.add('selected');
                    state.selectedPieces++;
                }

                // Auto-check when right count selected
                if (state.selectedPieces === level.correctPieces) {
                    checkFoodAnswer(level, true);
                }
            });
            foodVisual.appendChild(piece);
        }
        c.appendChild(foodVisual);

        // OR pick the fraction label
        const sepLabel = document.createElement('div');
        sepLabel.className = 'fk-options-label';
        sepLabel.innerHTML = '— أَو اخْتَارِي الْكَسْرَ الصَّحِيحَ:';
        c.appendChild(sepLabel);

        const optGrid = document.createElement('div');
        optGrid.className = 'fk-options-grid';
        optGrid.id = 'fk-opt-grid';

        // Build choices: correct + 3 distractors
        const distractors = ALL_FRACTIONS.filter(f => !(f.num === level.num && f.den === level.den));
        const shuffled = shuffle(distractors).slice(0, 3);
        const options = shuffle([...shuffled, { num: level.num, den: level.den, label: level.label }]);

        options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'fk-option-btn';
            btn.innerHTML = `
                <span class="fk-opt-num">${opt.num}</span>
                <div class="fk-opt-line"></div>
                <span class="fk-opt-den">${opt.den}</span>
                <span class="fk-opt-label">${opt.label}</span>
            `;
            const isCorrect = (opt.num === level.num && opt.den === level.den);
            btn.addEventListener('click', () => checkFractionAnswer(btn, isCorrect, level));
            optGrid.appendChild(btn);
        });
        c.appendChild(optGrid);
    }

    let _advanceTimer = null;

    function checkFoodAnswer(level, correct) {
        if (state.answered) return;
        state.answered = true;

        document.querySelectorAll('.fk-food-item[data-selected="1"]').forEach(el => {
            el.classList.add('correct-piece');
        });

        if (correct) {
            Utils.playSound('correct-sound');
            state.score += 10;
            Utils.showToast(`🎉 ممتاز! ${level.desc}`, 'success');
            clearTimeout(_advanceTimer);
            _advanceTimer = setTimeout(() => { _advanceTimer = null; advanceLevel(); }, 1200);
        }
    }

    function checkFractionAnswer(btn, isCorrect, level) {
        if (state.answered) return;
        state.answered = true;

        const allBtns = document.querySelectorAll('.fk-option-btn');
        allBtns.forEach(b => b.style.pointerEvents = 'none');

        if (isCorrect) {
            btn.classList.add('correct');
            state.score += 10;
            Utils.playSound('correct-sound');
            Utils.showToast(`🎉 ممتاز! ${level.desc}`, 'success');
            clearTimeout(_advanceTimer);
            _advanceTimer = setTimeout(() => { _advanceTimer = null; advanceLevel(); }, 1000);
        } else {
            btn.classList.add('wrong');
            // Highlight correct
            allBtns.forEach(b => {
                const n = b.querySelector('.fk-opt-num').textContent;
                const d = b.querySelector('.fk-opt-den').textContent;
                if (parseInt(n) === level.num && parseInt(d) === level.den) b.classList.add('correct');
            });
            Utils.playSound('wrong-sound');
            Utils.showToast(`الصحيح: ${level.desc} 💡`);
            clearTimeout(_advanceTimer);
            _advanceTimer = setTimeout(() => { _advanceTimer = null; advanceLevel(); }, 1800);
        }
    }

    function advanceLevel() {
        state.levelIndex++;
        renderLevel();
    }

    function renderFinish() {
        const c = getContainer();
        if (!c) return;
        c.innerHTML = '';
        const starsEarned = Math.min(3, Math.floor(state.score / 25));
        if (typeof app !== 'undefined' && app.addReward) app.addReward(starsEarned, state.score * 2);
        Utils.triggerConfetti();

        c.innerHTML = `
            <div class="fk-finish-screen">
                <div style="font-size:5rem;">👩‍🍳</div>
                <h2 style="font-size:2.5rem; color:#7b2c00; margin:16px 0;">طَبَّاخَةٌ بَارِعَة!</h2>
                <p style="font-size:1.3rem; color:#475569; margin-bottom:12px;">أَتْقَنْتِ الْكُسُورَ كُلَّهَا!</p>
                <div style="font-size:2rem; margin:10px 0;">${'⭐'.repeat(starsEarned)}</div>
                <p style="font-size:1.5rem; color:#e17055; font-weight:800; margin:10px 0;">النقاط: ${state.score}</p>
                <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap; margin-top:20px;">
                    <button class="primary-btn" onclick="app.exitFractionKitchen()">العودة للرياضيات 🏠</button>
                    <button class="danger-btn" onclick="FractionKitchen.init()">مرة أخرى 🔄</button>
                </div>
            </div>
        `;
    }

    function cleanup() {
        clearTimeout(_advanceTimer);
        _advanceTimer = null;
    }

    return { init, cleanup };
})();
