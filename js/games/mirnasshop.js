// ============================================================
// دُكّان ميرنا — Mirna's Shop (Next Level Edition)
// 5 Level Types: Count Coins | Give Change | Multi-Item Budget
//              | Make Exact Change | Beat the Clock
// ============================================================

const MirnasShop = (() => {

    // ── ITEMS ──
    const ITEMS = [
        { emoji:'🍎', name:'تفاحة' },   { emoji:'🧸', name:'دُمية' },
        { emoji:'🎨', name:'ألوان' },    { emoji:'🎒', name:'حقيبة' },
        { emoji:'📚', name:'كتاب' },     { emoji:'⚽', name:'كرة' },
        { emoji:'🍭', name:'حلوى' },     { emoji:'🍦', name:'بوظة' },
        { emoji:'🎮', name:'لعبة' },     { emoji:'🌹', name:'وردة' },
        { emoji:'🥐', name:'كرواسون' },  { emoji:'🧁', name:'كاب كيك' },
        { emoji:'✏️', name:'قلم' },       { emoji:'🎈', name:'بالون' },
        { emoji:'🧃', name:'عصير' },
    ];

    const COIN_VALUES = [1, 5, 10, 25, 50, 100];

    // ── LEVEL DEFINITIONS ──
    // Each level type has its own challenge generator
    const LEVEL_TYPES = [
        { id:'count',     label:'عدّي النقود',        icon:'💰', desc:'اجمعي النقود الصحيحة لشراء البضاعة!' },
        { id:'change',    label:'الفكّة الصحيحة',     icon:'🔄', desc:'كم يجب أن يعود لك من الفكة؟' },
        { id:'multi',     label:'تسوق متعدد',         icon:'🛒', desc:'اشتري عدة أشياء بميزانية محددة!' },
        { id:'exact',     label:'المبلغ بالضبط',      icon:'🎯', desc:'ادفعي المبلغ بالضبط بأقل عدد من القطع!' },
        { id:'clock',     label:'ضد الزمن',           icon:'⏱️', desc:'30 ثانية! اجمعي أكبر مبلغ صحيح!' },
    ];

    let st = {
        levelType: 0,      // 0-4 index into LEVEL_TYPES
        roundsWon: 0,
        container: null,
        // Round state
        targetPrice: 0,
        paidCoins: [],      // array of coin values placed
        changeGiven: [],    // for change mode
        wallet: {},         // coin counts available
        budget: 0,          // for multi mode
        cart: [],           // for multi mode
        cartTotal: 0,
        timeLeft: 0,
        timerInterval: null,
        pendingTimers: [],
        roundLocked: false,
        changeNeeded: 0,
        paidWith: 0,
        score: 0,
        totalScore: 0,
        gameMode: 'lobby',  // 'lobby' | 'playing' | 'result'
        draggedCoin: null,
        draggedValue: 0,
    };

    function _schedule(fn, ms) {
        const id = setTimeout(() => {
            st.pendingTimers = st.pendingTimers.filter(t => t !== id);
            fn();
        }, ms);
        st.pendingTimers.push(id);
        return id;
    }

    function _clearPendingTimers() {
        st.pendingTimers.forEach(id => clearTimeout(id));
        st.pendingTimers = [];
    }

    function rnd(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
    function shuffle(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    // ── INIT ──
    function init(container) {
        cleanup();
        st.container = container;
        st.levelType = 0;
        st.roundsWon = 0;
        st.totalScore = 0;
        showLobby();
    }

    function cleanup() {
        clearInterval(st.timerInterval);
        st.timerInterval = null;
        _clearPendingTimers();
        st.roundLocked = false;
        document.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerup',   onPointerUp);
        document.removeEventListener('pointercancel', onPointerUp);
        if (st.draggedCoin) { st.draggedCoin.remove(); st.draggedCoin = null; }
    }

    // ── LOBBY ──
    function showLobby() {
        st.gameMode = 'lobby';
        st.roundLocked = false;
        clearInterval(st.timerInterval);
        st.timerInterval = null;
        _clearPendingTimers();
        const c = st.container;
        if (!c) return;
        c.innerHTML = '';

        const div = document.createElement('div');
        div.className = 'ms-lobby';
        div.innerHTML = `
            <div class="ms-lobby-title">🏪 دُكّان ميرنا</div>
            <div class="ms-lobby-sub">اختاري نوع التحدي</div>
            <div class="ms-level-grid">
                ${LEVEL_TYPES.map((lt, i) => `
                    <button class="ms-level-card" onclick="MirnasShop._selectLevel(${i})">
                        <div class="ms-lc-icon">${lt.icon}</div>
                        <div class="ms-lc-name">${lt.label}</div>
                        <div class="ms-lc-desc">${lt.desc}</div>
                    </button>
                `).join('')}
            </div>
            ${st.totalScore > 0 ? `<div class="ms-lobby-score">⭐ نقاطك: ${st.totalScore}</div>` : ''}
        `;
        c.appendChild(div);
    }

    function _selectLevel(idx) {
        st.levelType = idx;
        st.roundsWon = 0;
        st.score = 0;
        startRound();
    }

    // ── ROUND SETUP ──
    function startRound() {
        _clearPendingTimers();
        st.gameMode = 'playing';
        st.roundLocked = false;
        st.paidCoins = [];
        st.changeGiven = [];
        st.changeNeeded = 0;
        st.cart = [];
        st.cartTotal = 0;
        clearInterval(st.timerInterval);
        st.timerInterval = null;

        const type = LEVEL_TYPES[st.levelType].id;
        if (type === 'count')   setupCountRound();
        else if (type === 'change') setupChangeRound();
        else if (type === 'multi')  setupMultiRound();
        else if (type === 'exact')  setupExactRound();
        else if (type === 'clock')  setupClockRound();
    }

    // ── COUNT MODE — place enough coins to match price ──
    function setupCountRound() {
        const difficulty = Math.min(3, Math.floor(st.roundsWon / 2));
        const maxPrice = [20, 50, 100, 200][difficulty];
        st.targetPrice = rnd(5, maxPrice);
        // Round to nearest 5 for first two difficulties
        if (difficulty < 2) st.targetPrice = Math.round(st.targetPrice / 5) * 5 || 5;

        st.wallet = makeWallet(difficulty);
        renderCountUI();
    }

    function makeWallet(difficulty) {
        // Give coins that make it solvable
        const w = {};
        COIN_VALUES.forEach(v => { w[v] = 0; });
        if (difficulty === 0) { w[1] = 5; w[5] = 4; w[10] = 3; }
        else if (difficulty === 1) { w[1] = 9; w[5] = 5; w[10] = 4; w[25] = 2; }
        else { w[1] = 9; w[5] = 5; w[10] = 5; w[25] = 4; w[50] = 2; w[100] = 1; }
        return w;
    }

    function renderCountUI() {
        const item = ITEMS[rnd(0, ITEMS.length - 1)];
        buildGameShell({
            headline: `${item.emoji} ${item.name}`,
            subline:  `السعر: <strong>${st.targetPrice}</strong> ليرة`,
            modeLabel: LEVEL_TYPES[st.levelType].icon + ' ' + LEVEL_TYPES[st.levelType].label,
            basketLabel: 'ضعي النقود هنا:',
            showChange: false,
        });
    }

    // ── CHANGE MODE — how much change do you get back? ──
    function setupChangeRound() {
        const difficulty = Math.min(3, Math.floor(st.roundsWon / 2));
        const priceMax  = [20, 50, 100, 150][difficulty];
        st.targetPrice  = rnd(3, priceMax);
        if (difficulty < 1) st.targetPrice = Math.round(st.targetPrice / 5) * 5 || 5;
        // Paid amount is always more than price (a round number)
        const bigCoins   = [25, 50, 100, 200];
        const paidWith   = bigCoins.find(b => b > st.targetPrice) || 200;
        st.paidWith      = paidWith;
        st.changeNeeded  = paidWith - st.targetPrice;
        st.wallet        = makeWallet(difficulty);
        renderChangeUI();
    }

    function renderChangeUI() {
        const item = ITEMS[rnd(0, ITEMS.length - 1)];
        buildGameShell({
            headline: `${item.emoji} ${item.name}`,
            subline:  `دفعتِ: <strong>${st.paidWith}</strong> ليرة — السعر: <strong>${st.targetPrice}</strong> ليرة`,
            modeLabel: LEVEL_TYPES[st.levelType].icon + ' ' + LEVEL_TYPES[st.levelType].label,
            basketLabel: 'احسبي الفكّة وضعي النقود في السلة!',
            showChange: true,
        });
    }

    // ── MULTI-ITEM MODE — shop with a budget ──
    function setupMultiRound() {
        const difficulty = Math.min(3, Math.floor(st.roundsWon / 2));
        st.budget = [50, 100, 150, 200][difficulty];
        // Pick 4 shop items with random prices
        const available = shuffle(ITEMS).slice(0, 4).map(it => ({
            ...it, price: rnd(5, [25, 40, 60, 80][difficulty])
        }));
        st.shopItems = available;
        st.wallet = makeWallet(difficulty + 1);
        renderMultiUI();
    }

    function renderMultiUI() {
        const c = st.container;
        c.innerHTML = '';
        const div = document.createElement('div');
        div.className = 'ms-game';
        div.innerHTML = `
            <div class="ms-game-header">
                <div class="ms-mode-tag">${LEVEL_TYPES[st.levelType].icon} ${LEVEL_TYPES[st.levelType].label}</div>
                <div class="ms-round-info">جولة ${st.roundsWon + 1}</div>
                <div class="ms-score-badge">⭐ ${st.score}</div>
            </div>
            <div class="ms-budget-bar">
                <span>الميزانية المتبقية: <strong id="ms-budget-left">${st.budget}</strong> ليرة</span>
            </div>
            <div class="ms-shop-shelf" id="ms-shop-shelf">
                ${st.shopItems.map((it, i) => `
                    <button class="ms-shop-item" id="ms-item-${i}" onclick="MirnasShop._buyItem(${i})">
                        <span class="ms-si-emoji">${it.emoji}</span>
                        <span class="ms-si-name">${it.name}</span>
                        <span class="ms-si-price">${it.price} ل</span>
                    </button>
                `).join('')}
            </div>
            <div class="ms-cart" id="ms-cart">
                <div class="ms-cart-label">🛒 السلة:</div>
                <div class="ms-cart-items" id="ms-cart-items">فارغة</div>
                <div class="ms-cart-total">المجموع: <strong id="ms-cart-total">0</strong> ليرة</div>
            </div>
            <div class="ms-feedback" id="ms-feedback"></div>
            <div class="ms-actions">
                <button class="ms-btn ms-btn-danger" onclick="MirnasShop._clearCart()">🗑️ إفراغ السلة</button>
                <button class="ms-btn ms-btn-success" onclick="MirnasShop._checkoutMulti()">✅ الدفع</button>
            </div>
        `;
        c.appendChild(div);
    }

    function _buyItem(idx) {
        const it = st.shopItems[idx];
        if (!it || it.bought) return;
        if (st.cartTotal + it.price > st.budget) {
            showFeedback('⚠️ الميزانية لا تكفي لهذه البضاعة!', 'warning');
            return;
        }
        it.bought = true;
        st.cart.push(it);
        st.cartTotal += it.price;

        const btn = document.getElementById(`ms-item-${idx}`);
        if (btn) { btn.classList.add('ms-si-bought'); btn.disabled = true; }

        document.getElementById('ms-budget-left').textContent = st.budget - st.cartTotal;
        document.getElementById('ms-cart-total').textContent  = st.cartTotal;

        const cartItems = document.getElementById('ms-cart-items');
        if (cartItems) {
            cartItems.innerHTML = st.cart.map(ci =>
                `<span class="ms-cart-chip">${ci.emoji} ${ci.price}ل</span>`
            ).join('');
        }
        Utils.playSound('correct-sound');
    }

    function _clearCart() {
        st.cart = [];
        st.cartTotal = 0;
        st.shopItems.forEach(it => it.bought = false);
        st.shopItems.forEach((_, i) => {
            const btn = document.getElementById(`ms-item-${i}`);
            if (btn) { btn.classList.remove('ms-si-bought'); btn.disabled = false; }
        });
        document.getElementById('ms-budget-left').textContent = st.budget;
        document.getElementById('ms-cart-total').textContent = 0;
        const cartItems = document.getElementById('ms-cart-items');
        if (cartItems) cartItems.innerHTML = 'فارغة';
    }

    function _checkoutMulti() {
        if (st.roundLocked) return;
        if (st.cart.length === 0) {
            showFeedback('السلة فارغة! اشتري شيئاً أولاً.', 'warning');
            return;
        }
        // Success if they bought at least 1 item and didn't exceed budget
        if (st.cartTotal > st.budget) {
            showFeedback('المبلغ تجاوز الميزانية!', 'error');
            return;
        }
        st.roundLocked = true;
        const pts = 10 + st.cart.length * 5;
        st.score += pts;
        st.totalScore += pts;
        st.roundsWon++;
        Utils.triggerConfetti();
        showFeedback(`🎉 أحسنتِ! اشتريتِ ${st.cart.length} أشياء بـ ${st.cartTotal} ليرة`, 'success');
        if (typeof app !== 'undefined' && app.addReward) app.addReward(2, pts);
        _schedule(() => startRound(), 2500);
    }

    // ── EXACT CHANGE MODE — use fewest coins to hit exact price ──
    function setupExactRound() {
        const difficulty = Math.min(3, Math.floor(st.roundsWon / 2));
        const max = [30, 75, 150, 250][difficulty];
        st.targetPrice = rnd(5, max);
        if (difficulty < 2) st.targetPrice = Math.round(st.targetPrice / 5) * 5 || 5;
        st.wallet = makeWallet(difficulty + 1);
        renderExactUI();
    }

    function renderExactUI() {
        const item = ITEMS[rnd(0, ITEMS.length - 1)];
        buildGameShell({
            headline: `${item.emoji} ${item.name}`,
            subline:  `ادفعي بالضبط: <strong>${st.targetPrice}</strong> ليرة`,
            modeLabel: LEVEL_TYPES[st.levelType].icon + ' ' + LEVEL_TYPES[st.levelType].label,
            basketLabel: 'أقل عدد من القطع ممكن!',
            showChange: false,
            showCoinCount: true,
        });
    }

    // ── CLOCK MODE — match prices in 30 seconds ──
    function setupClockRound() {
        st.timeLeft = 30;
        st.score = 0;
        const item = ITEMS[rnd(0, ITEMS.length - 1)];
        st.targetPrice = rnd(5, 50);
        st.targetPrice = Math.round(st.targetPrice / 5) * 5 || 5;
        st.wallet = makeWallet(1);
        renderClockUI(item);

        st.timerInterval = setInterval(() => {
            st.timeLeft--;
            const el = document.getElementById('ms-clock');
            if (el) {
                el.textContent = `⏱️ ${st.timeLeft}s`;
                if (st.timeLeft <= 10) el.classList.add('urgent');
            }
            if (st.timeLeft <= 0) {
                clearInterval(st.timerInterval);
                showClockResult();
            }
        }, 1000);
    }

    function renderClockUI(item) {
        const c = st.container;
        c.innerHTML = '';
        const div = document.createElement('div');
        div.className = 'ms-game';
        div.innerHTML = buildGameHTML({
            headline: `${item ? item.emoji : ITEMS[rnd(0,ITEMS.length-1)].emoji} السعر: ${st.targetPrice} ل`,
            subline: '',
            modeLabel: LEVEL_TYPES[st.levelType].icon + ' ' + LEVEL_TYPES[st.levelType].label,
            basketLabel: 'ضعي النقود:',
            showChange: false,
            showClock: true,
        });
        c.appendChild(div);
        attachBasketDrag();
    }

    function showClockResult() {
        st.gameMode = 'result';
        const c = st.container;
        c.innerHTML = '';
        Utils.triggerConfetti();
        const div = document.createElement('div');
        div.className = 'ms-result';
        const stars = st.score >= 60 ? 3 : st.score >= 30 ? 2 : 1;
        if (app && app.addReward) app.addReward(stars, st.score);
        div.innerHTML = `
            <div class="ms-result-emoji">⏱️</div>
            <div class="ms-result-title">انتهى الوقت!</div>
            <div class="ms-result-score">⭐ ${st.score} نقطة</div>
            <div class="ms-result-stars">${'⭐'.repeat(stars)}</div>
            <div class="ms-result-actions">
                <button class="ms-btn ms-btn-success" onclick="MirnasShop._selectLevel(4)">🔄 مرة أخرى</button>
                <button class="ms-btn ms-btn-back"    onclick="MirnasShop._goLobby()">🏪 تغيير النوع</button>
            </div>
        `;
        c.appendChild(div);
    }

    // ── SHARED GAME SHELL ──
    function buildGameShell(opts) {
        const c = st.container;
        c.innerHTML = '';
        const div = document.createElement('div');
        div.className = 'ms-game';
        div.innerHTML = buildGameHTML(opts);
        c.appendChild(div);
        attachBasketDrag();
    }

    function buildGameHTML(opts) {
        const { headline, subline, modeLabel, basketLabel, showChange, showClock, showCoinCount } = opts;
        return `
            <div class="ms-game-header">
                <div class="ms-mode-tag">${modeLabel}</div>
                <div class="ms-round-info">جولة ${st.roundsWon + 1}</div>
                ${showClock ? `<div class="ms-clock" id="ms-clock">⏱️ ${st.timeLeft}s</div>` : `<div class="ms-score-badge">⭐ ${st.score}</div>`}
            </div>

            <div class="ms-item-display">
                <div class="ms-item-headline">${headline}</div>
                ${subline ? `<div class="ms-item-subline">${subline}</div>` : ''}
            </div>

            <div class="ms-basket-section">
                <div class="ms-basket-label">${basketLabel} ${showCoinCount ? '<span id="ms-coin-count">(0 قطعة)</span>' : ''}</div>
                <div class="ms-paid-display" id="ms-paid-display">0 ليرة</div>
                <div class="ms-basket" id="ms-basket"></div>
            </div>

            <div class="ms-feedback" id="ms-feedback"></div>

            <div class="ms-actions">
                <button class="ms-btn ms-btn-danger" onclick="MirnasShop._clearBasket()">🗑️ إفراغ</button>
                <button class="ms-btn ms-btn-success" onclick="MirnasShop._confirm()">✅ تأكيد</button>
                <button class="ms-btn ms-btn-back"   onclick="MirnasShop._goLobby()">🏪 تغيير</button>
            </div>

            <div class="ms-wallet" id="ms-wallet">
                <div class="ms-wallet-title">محفظة النقود 💼</div>
                <div class="ms-coins-row" id="ms-coins-row">
                    ${COIN_VALUES.filter(v => st.wallet[v] > 0).map(v => `
                        <div class="ms-coin ms-coin-${v}" data-value="${v}" id="ms-coin-${v}">
                            <div class="ms-coin-face">${v}</div>
                            <div class="ms-coin-count" id="ms-coin-count-${v}">×${st.wallet[v]}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // ── DRAG COINS ──
    function attachBasketDrag() {
        const coinsRow = document.getElementById('ms-coins-row');
        if (!coinsRow) return;
        coinsRow.addEventListener('pointerdown', e => {
            const coinEl = e.target.closest('.ms-coin');
            if (!coinEl) return;
            const value = parseInt(coinEl.dataset.value);
            if (st.wallet[value] <= 0) return;
            e.preventDefault();

            // Create floating ghost
            const ghost = coinEl.cloneNode(true);
            ghost.className = `ms-coin ms-coin-${value} ms-coin-dragging`;
            ghost.style.position = 'fixed';
            ghost.style.pointerEvents = 'none';
            ghost.style.zIndex = '9999';
            ghost.style.width = coinEl.offsetWidth + 'px';
            ghost.style.height = coinEl.offsetHeight + 'px';
            ghost.style.left = (e.clientX - coinEl.offsetWidth / 2) + 'px';
            ghost.style.top  = (e.clientY - coinEl.offsetHeight / 2) + 'px';
            document.body.appendChild(ghost);

            st.draggedCoin = ghost;
            st.draggedValue = value;

            document.addEventListener('pointermove', onPointerMove);
            document.addEventListener('pointerup',   onPointerUp);
            document.addEventListener('pointercancel', onPointerUp);
        });
    }

    function onPointerMove(e) {
        if (!st.draggedCoin) return;
        st.draggedCoin.style.left = (e.clientX - parseInt(st.draggedCoin.style.width) / 2) + 'px';
        st.draggedCoin.style.top  = (e.clientY - parseInt(st.draggedCoin.style.height) / 2) + 'px';

        const basket = document.getElementById('ms-basket');
        if (basket) {
            const r = basket.getBoundingClientRect();
            const over = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
            basket.classList.toggle('drag-over', over);
        }
    }

    function onPointerUp(e) {
        document.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerup',   onPointerUp);
        document.removeEventListener('pointercancel', onPointerUp);
        if (!st.draggedCoin) return;

        const basket = document.getElementById('ms-basket');
        if (basket) basket.classList.remove('drag-over');

        const b = basket ? basket.getBoundingClientRect() : null;
        const dropped = b && e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom;

        st.draggedCoin.remove();
        st.draggedCoin = null;

        if (dropped) {
            handleDrop(st.draggedValue);
        }
    }

    function handleDrop(value) {
        if (st.wallet[value] <= 0) return;
        st.wallet[value]--;
        st.paidCoins.push(value);

        // Update wallet count display
        const countEl = document.getElementById(`ms-coin-count-${value}`);
        if (countEl) {
            if (st.wallet[value] === 0) {
                const coinEl = document.getElementById(`ms-coin-${value}`);
                if (coinEl) coinEl.style.opacity = '0.3';
            }
            countEl.textContent = `×${st.wallet[value]}`;
        }

        const total = st.paidCoins.reduce((s, v) => s + v, 0);

        // Animate coin into basket
        const basket = document.getElementById('ms-basket');
        if (basket) {
            const bc = document.createElement('div');
            bc.className = `ms-coin-basket ms-coin-${value}`;
            bc.textContent = value;
            bc.style.left = rnd(10, 70) + '%';
            bc.style.top  = rnd(10, 60) + '%';
            basket.appendChild(bc);
        }

        // Update paid display
        const pd = document.getElementById('ms-paid-display');
        if (pd) pd.textContent = `${total} ليرة`;

        // Update coin count for exact mode
        const cc = document.getElementById('ms-coin-count');
        if (cc) cc.textContent = `(${st.paidCoins.length} قطعة)`;

        Utils.playSound('correct-sound');

        // Auto-feedback color
        if (total === st.targetPrice || total === st.changeNeeded) {
            if (pd) pd.classList.add('ms-pd-match');
        } else {
            if (pd) pd.classList.remove('ms-pd-match');
        }
    }

    function _clearBasket() {
        // Return coins to wallet
        st.paidCoins.forEach(v => {
            st.wallet[v]++;
            const countEl = document.getElementById(`ms-coin-count-${v}`);
            if (countEl) countEl.textContent = `×${st.wallet[v]}`;
            const coinEl = document.getElementById(`ms-coin-${v}`);
            if (coinEl) coinEl.style.opacity = '';
        });
        st.paidCoins = [];
        st.changeGiven = [];

        const basket = document.getElementById('ms-basket');
        if (basket) basket.innerHTML = '';
        const pd = document.getElementById('ms-paid-display');
        if (pd) { pd.textContent = '0 ليرة'; pd.classList.remove('ms-pd-match'); }
        const cc = document.getElementById('ms-coin-count');
        if (cc) cc.textContent = '(0 قطعة)';
        showFeedback('', '');
    }

    // ── CONFIRM (count / change / exact modes) ──
    function _confirm() {
        if (st.roundLocked) return;
        const total = st.paidCoins.reduce((s, v) => s + v, 0);
        const type = LEVEL_TYPES[st.levelType].id;

        if (total === 0) { showFeedback('ضعي النقود أولاً!', 'warning'); return; }

        if (type === 'count' || type === 'clock') {
            if (total === st.targetPrice) handleSuccess();
            else if (total < st.targetPrice) showFeedback(`⬆️ المبلغ ناقص — يحتاج ${st.targetPrice - total} ليرة أكثر`, 'warning');
            else showFeedback(`⬇️ المبلغ زيادة بـ ${total - st.targetPrice} ليرة — فرّغي وحاولي مجدداً`, 'error');
        } else if (type === 'change') {
            if (total === st.changeNeeded) handleSuccess();
            else if (total < st.changeNeeded) showFeedback(`⬆️ الفكة ناقصة — تحتاجين ${st.changeNeeded - total} ليرة أكثر`, 'warning');
            else showFeedback(`⬇️ الفكة زيادة بـ ${total - st.changeNeeded} ليرة`, 'error');
        } else if (type === 'exact') {
            if (total === st.targetPrice) {
                // Bonus: fewer coins = more pts
                const bonus = Math.max(0, 10 - st.paidCoins.length) * 2;
                handleSuccess(bonus);
            } else if (total < st.targetPrice) showFeedback(`⬆️ ناقص ${st.targetPrice - total} ليرة`, 'warning');
            else showFeedback(`⬇️ زيادة ${total - st.targetPrice} ليرة`, 'error');
        }
    }

    function _syncWalletUI() {
        COIN_VALUES.forEach(v => {
            const countEl = document.getElementById(`ms-coin-count-${v}`);
            if (countEl) countEl.textContent = `×${st.wallet[v] || 0}`;
            const coinEl = document.getElementById(`ms-coin-${v}`);
            if (coinEl) coinEl.style.opacity = st.wallet[v] > 0 ? '' : '0.3';
        });
    }

    function handleSuccess(bonus = 0) {
        st.roundLocked = true;
        const pts = 10 + bonus;
        st.score += pts;
        st.totalScore += pts;
        st.roundsWon++;
        Utils.playSound('correct-sound');
        Utils.triggerConfetti();

        // For clock mode, spawn new round immediately
        if (LEVEL_TYPES[st.levelType].id === 'clock') {
            showFeedback(`✅ صحيح! +${pts} نقطة`, 'success');
            st.targetPrice = rnd(5, 50);
            st.targetPrice = Math.round(st.targetPrice / 5) * 5 || 5;
            const item = ITEMS[rnd(0, ITEMS.length - 1)];
            _schedule(() => {
                if (st.gameMode !== 'playing') return;
                st.paidCoins = [];
                st.changeGiven = [];
                st.wallet = makeWallet(1);
                _syncWalletUI();
                const basket = document.getElementById('ms-basket');
                if (basket) basket.innerHTML = '';
                const pd = document.getElementById('ms-paid-display');
                if (pd) { pd.textContent = '0 ليرة'; pd.classList.remove('ms-pd-match'); }
                const hl = document.querySelector('.ms-item-headline');
                if (hl) hl.textContent = `${item.emoji} السعر: ${st.targetPrice} ل`;
                showFeedback('', '');
                st.roundLocked = false;
            }, 600);
            return;
        }

        showFeedback(`🎉 ممتاز! +${pts} نقطة`, 'success');
        if (typeof app !== 'undefined' && app.addReward) app.addReward(2, pts);

        _schedule(() => {
            if (st.roundsWon >= 5) {
                showLevelComplete();
            } else {
                startRound();
            }
        }, 2000);
    }

    function showLevelComplete() {
        st.gameMode = 'result';
        const c = st.container;
        c.innerHTML = '';
        Utils.triggerConfetti();
        const lt = LEVEL_TYPES[st.levelType];
        const stars = Math.min(3, Math.floor(st.score / 20));
        if (app && app.addReward) app.addReward(stars, st.score);
        const div = document.createElement('div');
        div.className = 'ms-result';
        div.innerHTML = `
            <div class="ms-result-emoji">🏆</div>
            <div class="ms-result-title">أنجزتِ ${lt.label}!</div>
            <div class="ms-result-sub">5 جولات بنجاح</div>
            <div class="ms-result-score">⭐ ${st.score} نقطة</div>
            <div class="ms-result-stars">${'⭐'.repeat(stars)}</div>
            <div class="ms-result-actions">
                <button class="ms-btn ms-btn-success" onclick="MirnasShop._selectLevel(${st.levelType})">🔄 العب مجدداً</button>
                <button class="ms-btn ms-btn-back"    onclick="MirnasShop._goLobby()">🏪 تغيير النوع</button>
            </div>
        `;
        c.appendChild(div);
    }

    // ── HELPERS ──
    function showFeedback(msg, type) {
        const el = document.getElementById('ms-feedback');
        if (!el) return;
        el.textContent = msg;
        el.className = `ms-feedback ms-fb-${type}`;
    }

    function _goLobby() {
        clearInterval(st.timerInterval);
        showLobby();
    }

    return {
        init,
        cleanup,
        _selectLevel,
        _buyItem,
        _clearCart,
        _checkoutMulti,
        _clearBasket,
        _confirm,
        _goLobby,
    };
})();
