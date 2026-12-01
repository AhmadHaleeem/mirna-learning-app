// ============================================================
// بنّاءة الأرقام — Number Builder
// Place-value game: tap blocks to build a target number
// Hundreds 🟦 | Tens 🟩 | Ones 🟨
// ============================================================

const NumberBuilder = (() => {

    // Levels: target numbers with progressive difficulty
    const LEVELS = [
        { target: 13, maxHundreds: 0 },
        { target: 25, maxHundreds: 0 },
        { target: 47, maxHundreds: 0 },
        { target: 63, maxHundreds: 0 },
        { target: 98, maxHundreds: 0 },
        { target: 123, maxHundreds: 1 },
        { target: 205, maxHundreds: 2 },
        { target: 347, maxHundreds: 3 },
        { target: 481, maxHundreds: 4 },
        { target: 562, maxHundreds: 5 },
        { target: 719, maxHundreds: 7 },
        { target: 836, maxHundreds: 8 },
    ];

    let state = {
        levelIndex: 0,
        score: 0,
        hundreds: 0,
        tens: 0,
        ones: 0,
    };

    function getContainer() { return document.getElementById('number-builder-area'); }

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
        state.hundreds = 0;
        state.tens = 0;
        state.ones = 0;

        const target = level.target;
        const targetH = Math.floor(target / 100);
        const targetT = Math.floor((target % 100) / 10);
        const targetO = target % 10;
        const showHundreds = target >= 100;

        // Target card
        const targetCard = document.createElement('div');
        targetCard.className = 'nb-target-card';
        targetCard.innerHTML = `
            <div class="nb-target-label">بني هذا الرقم:</div>
            <div class="nb-target-number" id="nb-target-display">${target}</div>
            <div class="nb-score-row">
                <span>السؤال ${state.levelIndex + 1} / ${LEVELS.length}</span>
                <span>⭐ ${state.score}</span>
            </div>
        `;
        c.appendChild(targetCard);

        // Block buttons palette
        const palette = document.createElement('div');
        palette.className = 'nb-blocks-palette';

        if (showHundreds) {
            palette.appendChild(makeBlockGroup('مئات', '🟦', 'nb-block-btn nb-block-hundreds', () => addBlock('h'), 'nb-h-count', state.hundreds));
        }
        palette.appendChild(makeBlockGroup('عشرات', '🟩', 'nb-block-btn nb-block-tens', () => addBlock('t'), 'nb-t-count', state.tens));
        palette.appendChild(makeBlockGroup('آحاد', '🟨', 'nb-block-btn nb-block-ones', () => addBlock('o'), 'nb-o-count', state.ones));

        c.appendChild(palette);

        // Building area
        const buildArea = document.createElement('div');
        buildArea.className = 'nb-building-area';
        buildArea.id = 'nb-build-area';
        buildArea.innerHTML = `
            <div class="nb-building-label">مكعباتكِ هنا — انقري مكعباً لحذفه:</div>
            <div class="nb-building-rows" id="nb-rows">
                ${showHundreds ? '<div class="nb-built-row"><div class="nb-built-label">مئات</div><div class="nb-built-blocks" id="nb-built-h"></div></div>' : ''}
                <div class="nb-built-row"><div class="nb-built-label">عشرات</div><div class="nb-built-blocks" id="nb-built-t"></div></div>
                <div class="nb-built-row"><div class="nb-built-label">آحاد</div><div class="nb-built-blocks" id="nb-built-o"></div></div>
            </div>
        `;
        c.appendChild(buildArea);

        // Equation display
        const eq = document.createElement('div');
        eq.className = 'nb-equation-display';
        eq.id = 'nb-equation';
        eq.innerHTML = getEquationHTML(0, 0, 0, showHundreds);
        c.appendChild(eq);

        // Action buttons
        const actions = document.createElement('div');
        actions.className = 'nb-actions';
        actions.innerHTML = `
            <button class="nb-check-btn" id="nb-check">✅ تحقق!</button>
            <button class="nb-reset-btn" id="nb-reset">🔄 من البداية</button>
        `;
        c.appendChild(actions);

        document.getElementById('nb-check').addEventListener('click', () => checkAnswer(target, showHundreds));
        document.getElementById('nb-reset').addEventListener('click', () => {
            state.hundreds = 0; state.tens = 0; state.ones = 0;
            updateBuildArea(showHundreds);
            updateEquation(showHundreds);
            updateCounts();
        });
    }

    function makeBlockGroup(label, emoji, btnClass, onClick, countId, count) {
        const group = document.createElement('div');
        group.className = 'nb-block-group';
        group.innerHTML = `
            <div class="nb-block-label">${label}</div>
            <button class="${btnClass}" id="btn-${countId}">${emoji}</button>
            <div class="nb-block-count" id="${countId}">${count}</div>
        `;
        group.querySelector('button').addEventListener('click', onClick);
        return group;
    }

    function addBlock(type) {
        const MAX = 9;
        if (type === 'h' && state.hundreds < MAX) {
            state.hundreds++;
        } else if (type === 't' && state.tens < MAX) {
            state.tens++;
        } else if (type === 'o' && state.ones < MAX) {
            state.ones++;
        } else {
            Utils.showToast('لا يمكن إضافة المزيد! 🛑');
            return;
        }
        Utils.playTick();
        const level = LEVELS[state.levelIndex];
        const showHundreds = level.target >= 100;
        updateBuildArea(showHundreds);
        updateEquation(showHundreds);
        updateCounts();
    }

    function removeBlock(type) {
        if (type === 'h' && state.hundreds > 0) state.hundreds--;
        else if (type === 't' && state.tens > 0) state.tens--;
        else if (type === 'o' && state.ones > 0) state.ones--;
        const level = LEVELS[state.levelIndex];
        const showHundreds = level.target >= 100;
        updateBuildArea(showHundreds);
        updateEquation(showHundreds);
        updateCounts();
    }

    function updateCounts() {
        const hEl = document.getElementById('nb-h-count');
        const tEl = document.getElementById('nb-t-count');
        const oEl = document.getElementById('nb-o-count');
        if (hEl) hEl.textContent = state.hundreds;
        if (tEl) tEl.textContent = state.tens;
        if (oEl) oEl.textContent = state.ones;
    }

    function updateBuildArea(showHundreds) {
        const hContainer = document.getElementById('nb-built-h');
        const tContainer = document.getElementById('nb-built-t');
        const oContainer = document.getElementById('nb-built-o');

        function renderBlocks(container, count, type, cssClass) {
            if (!container) return;
            container.innerHTML = '';
            for (let i = 0; i < count; i++) {
                const b = document.createElement('div');
                b.className = `nb-mini-block ${cssClass}`;
                b.textContent = type === 'h' ? '🟦' : type === 't' ? '🟩' : '🟨';
                b.title = 'انقري لحذف';
                b.addEventListener('click', () => removeBlock(type));
                container.appendChild(b);
            }
        }

        renderBlocks(hContainer, state.hundreds, 'h', 'nb-mini-hundreds');
        renderBlocks(tContainer, state.tens, 't', 'nb-mini-tens');
        renderBlocks(oContainer, state.ones, 'o', 'nb-mini-ones');
    }

    function getEquationHTML(h, t, o, showHundreds) {
        const val = h * 100 + t * 10 + o;
        if (showHundreds) {
            return `
                <span class="nb-eq-h">(${h} × 100)</span>
                <span class="nb-eq-op">+</span>
                <span class="nb-eq-t">(${t} × 10)</span>
                <span class="nb-eq-op">+</span>
                <span class="nb-eq-o">${o}</span>
                <span class="nb-eq-op">=</span>
                <span class="nb-eq-result">${val || '?'}</span>
            `;
        } else {
            return `
                <span class="nb-eq-t">(${t} × 10)</span>
                <span class="nb-eq-op">+</span>
                <span class="nb-eq-o">${o}</span>
                <span class="nb-eq-op">=</span>
                <span class="nb-eq-result">${val || '?'}</span>
            `;
        }
    }

    function updateEquation(showHundreds) {
        const eq = document.getElementById('nb-equation');
        if (eq) eq.innerHTML = getEquationHTML(state.hundreds, state.tens, state.ones, showHundreds);
    }

    let _advancing = false;
    let _advanceTimer = null;
    let _flashTimer = null;

    function checkAnswer(target, showHundreds) {
        if (_advancing) return;
        const built = state.hundreds * 100 + state.tens * 10 + state.ones;

        if (built === target) {
            _advancing = true;
            const checkBtn = document.getElementById('nb-check');
            if (checkBtn) checkBtn.disabled = true;
            Utils.playSound('correct-sound');
            Utils.triggerConfetti();
            state.score += 15;
            Utils.showToast('رائع! بنيتِ الرقم! 🏆', 'success');

            // Flash target green
            const el = document.getElementById('nb-target-display');
            if (el) {
                el.style.color = '#55efc4';
                el.style.textShadow = '0 0 20px #00b894';
            }

            clearTimeout(_advanceTimer);
            _advanceTimer = setTimeout(() => {
                _advanceTimer = null;
                _advancing = false;
                state.levelIndex++;
                renderLevel();
            }, 1000);
        } else {
            Utils.playSound('wrong-sound');
            const diff = target - built;
            let hint = '';
            if (diff > 0) hint = `أضيفي ${diff} أكثر`;
            else hint = `أزيلي ${Math.abs(diff)} منها`;
            Utils.showToast(`ليس بعد! ${hint} 💡`);

            // Flash red
            const el = document.getElementById('nb-target-display');
            if (el) {
                el.style.color = '#ff7675';
                clearTimeout(_flashTimer);
                _flashTimer = setTimeout(() => { _flashTimer = null; el.style.color = ''; }, 800);
            }
        }
    }

    function renderFinish() {
        const c = getContainer();
        if (!c) return;
        const starsEarned = Math.min(3, Math.floor(state.score / 60));
        if (typeof app !== 'undefined' && app.addReward) app.addReward(starsEarned, state.score * 2);
        Utils.triggerConfetti();

        c.innerHTML = `
            <div style="text-align:center; padding: 40px 20px; background: linear-gradient(135deg, #e8e0ff, #d0c4ff); border-radius: 24px; width:100%;">
                <div style="font-size:5rem;">🧱</div>
                <h2 style="font-size:2.5rem; color:#4834d4; margin: 16px 0;">بنّاءة بارعة!</h2>
                <p style="font-size:1.3rem; color:#475569; margin-bottom:12px;">تعلمتِ قيمة المنازل بشكل رائع!</p>
                <div style="font-size:2rem; margin:10px 0;">${'⭐'.repeat(starsEarned)}</div>
                <p style="font-size:1.5rem; color:#6c5ce7; font-weight:800; margin:10px 0;">النقاط: ${state.score}</p>
                <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap; margin-top:20px;">
                    <button class="primary-btn" onclick="app.exitNumberBuilder()">العودة للرياضيات 🏠</button>
                    <button class="danger-btn" onclick="NumberBuilder.init()">مرة أخرى 🔄</button>
                </div>
            </div>
        `;
    }

    function cleanup() {
        clearTimeout(_advanceTimer);
        clearTimeout(_flashTimer);
        _advanceTimer = null;
        _flashTimer = null;
        _advancing = false;
    }

    return { init, cleanup };
})();
