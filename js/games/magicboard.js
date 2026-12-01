// ============================================================
// السبورة السحرية — Premium Magic Writing Board
// Word display card · Progress dots · 8 colors · 3 brush sizes
// Pixel-coverage check · Animated win overlay inside canvas
// ============================================================

const MagicBoard = {

    // ---- 25 progressive words ----
    WORDS: [
        // Easy — 2-letter
        { word: 'أم',   hint: 'أمي الحبيبة 💖' },
        { word: 'أب',   hint: 'أبي العزيز 👨' },
        { word: 'يد',   hint: 'يدي الصغيرة ✋' },
        { word: 'دب',   hint: 'دب صغير 🐻' },
        // Medium — 3-letter
        { word: 'قمر',  hint: 'القمر في السماء 🌙' },
        { word: 'شمس',  hint: 'الشمس مضيئة ☀️' },
        { word: 'بيت',  hint: 'بيتنا الجميل 🏠' },
        { word: 'قطة',  hint: 'قطة تموء 🐱' },
        { word: 'كتب',  hint: 'الكتب للتعلم 📚' },
        { word: 'نجم',  hint: 'نجمة تتلألأ ⭐' },
        { word: 'ورد',  hint: 'وردة جميلة 🌸' },
        { word: 'سمك',  hint: 'سمكة تسبح 🐟' },
        // Longer words
        { word: 'ميرنا', hint: 'اسمي الجميل 🌟' },
        { word: 'كتاب',  hint: 'الكتاب للقراءة 📖' },
        { word: 'مدرسة', hint: 'أذهب للمدرسة 🏫' },
        { word: 'سماء',  hint: 'السماء زرقاء 🌤️' },
        { word: 'حديقة',hint: 'الحديقة خضراء 🌳' },
        { word: 'صديقة',hint: 'صديقتي المحبوبة 👧' },
        { word: 'عصفور',hint: 'عصفور يغرد 🐦' },
        { word: 'فراشة',hint: 'فراشة جميلة 🦋' },
        { word: 'أسد',   hint: 'الأسد ملك الغابة 🦁' },
        { word: 'تفاح',  hint: 'تفاح أحمر لذيذ 🍎' },
        { word: 'موزة',  hint: 'موزة صفراء 🍌' },
        { word: 'بالون', hint: 'بالون ملوّن 🎈' },
        { word: 'نهر',   hint: 'النهر يتدفق 🌊' },
    ],

    currentWordIndex: 0,
    completedWords:   [],

    state: {
        isDrawing:    false,
        lastX:        0,
        lastY:        0,
        currentColor: '#ff9ff3',
        currentSize:  10,
        isEraser:     false,
    },

    elements: {},
    contexts: {},

    // ============================================================
    init: () => {
        MagicBoard.currentWordIndex = 0;
        MagicBoard.completedWords   = [];

        MagicBoard.elements = {
            wrapper:    document.querySelector('.magic-board-wrapper'),
            bgCanvas:   document.getElementById('bg-canvas'),
            drawCanvas: document.getElementById('draw-canvas'),
            colorBtns:  document.querySelectorAll('.color-btn'),
            eraserBtn:  document.querySelector('.eraser-btn'),
            sizeBtns:   document.querySelectorAll('.size-btn'),
            btnCheck:   document.getElementById('board-btn-check'),
            btnClear:   document.getElementById('board-btn-clear'),
            btnNext:    document.getElementById('board-btn-next'),
            feedback:   document.getElementById('board-feedback-msg'),
            wordDisplay:document.getElementById('mb-word-display'),
            progressDots:document.getElementById('mb-progress-dots'),
        };

        MagicBoard.contexts = {
            bg:   MagicBoard.elements.bgCanvas.getContext('2d',   { willReadFrequently: true }),
            draw: MagicBoard.elements.drawCanvas.getContext('2d',  { willReadFrequently: true }),
        };

        MagicBoard.resizeCanvases();
        window.removeEventListener('resize', MagicBoard.handleResize);
        window.addEventListener('resize', MagicBoard.handleResize);

        MagicBoard.setupEventListeners();
        MagicBoard.buildProgressDots();
        MagicBoard.loadWord(MagicBoard.currentWordIndex);
    },

    // ============================================================
    cleanup: () => {
        clearTimeout(MagicBoard._speakTimer);
        MagicBoard._speakTimer = null;
        window.removeEventListener('resize', MagicBoard.handleResize);
        const dc = MagicBoard.elements.drawCanvas;
        if (dc) {
            dc.removeEventListener('pointerdown', MagicBoard.startDrawing);
            dc.removeEventListener('pointermove',  MagicBoard.draw);
            dc.removeEventListener('pointerup',    MagicBoard.stopDrawing);
            dc.removeEventListener('pointercancel',MagicBoard.stopDrawing);
            dc.removeEventListener('pointerout',   MagicBoard.stopDrawing);
        }
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            try { window.speechSynthesis.cancel(); } catch (e) {}
        }
    },

    handleResize: () => {
        MagicBoard.resizeCanvases();
        MagicBoard.loadWord(MagicBoard.currentWordIndex);
    },

    resizeCanvases: () => {
        const w = MagicBoard.elements.wrapper;
        MagicBoard.elements.bgCanvas.width   = w.clientWidth;
        MagicBoard.elements.bgCanvas.height  = w.clientHeight;
        MagicBoard.elements.drawCanvas.width  = w.clientWidth;
        MagicBoard.elements.drawCanvas.height = w.clientHeight;
    },

    // ============================================================
    //  BUILD PROGRESS DOTS
    // ============================================================
    buildProgressDots: () => {
        const area = MagicBoard.elements.progressDots;
        if (!area) return;
        const total = Math.min(MagicBoard.WORDS.length, 10);
        area.innerHTML = '';
        for (let i = 0; i < total; i++) {
            const dot = document.createElement('div');
            dot.className = 'mb-progress-dot';
            dot.id = `mb-dot-${i}`;
            area.appendChild(dot);
        }
        MagicBoard.updateProgressDots();
    },

    updateProgressDots: () => {
        const total = Math.min(MagicBoard.WORDS.length, 10);
        const pageStart = Math.floor(MagicBoard.currentWordIndex / total) * total;
        for (let i = 0; i < total; i++) {
            const dot = document.getElementById(`mb-dot-${i}`);
            if (!dot) continue;
            const wordIdx = pageStart + i;
            if (wordIdx >= MagicBoard.WORDS.length) {
                dot.style.display = 'none';
                continue;
            }
            dot.style.display = '';
            dot.className = 'mb-progress-dot' +
                (MagicBoard.completedWords.includes(wordIdx) ? ' done' : '') +
                (wordIdx === MagicBoard.currentWordIndex ? ' current' : '');
        }
    },

    // ============================================================
    //  LOAD WORD
    // ============================================================
    loadWord: (idx) => {
        const entry = MagicBoard.WORDS[idx];
        if (!entry) return;

        // Update word card
        const wd = MagicBoard.elements.wordDisplay;
        if (wd) {
            wd.textContent = entry.word;
            // Animate word change
            wd.style.animation = 'none';
            void wd.offsetHeight;
            wd.style.animation = 'mbCardIn 0.4s ease';
        }

        // Clear canvases
        MagicBoard.contexts.bg.clearRect(0,0,
            MagicBoard.elements.bgCanvas.width,
            MagicBoard.elements.bgCanvas.height);
        MagicBoard.clearDrawCanvas();

        // Remove any win overlay
        const existingWin = MagicBoard.elements.wrapper?.querySelector('.mb-canvas-win');
        if (existingWin) existingWin.remove();

        // Draw guide word in background
        const ctx    = MagicBoard.contexts.bg;
        const width  = MagicBoard.elements.bgCanvas.width;
        const height = MagicBoard.elements.bgCanvas.height;

        // Responsive font size
        let fontSize = Math.floor(width * 0.25);
        if (fontSize > 160) fontSize = 160;
        if (fontSize < 60)  fontSize = 60;

        ctx.fillStyle = 'rgba(150,150,180,0.22)';
        ctx.textAlign    = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `bold ${fontSize}px 'Cairo', Arial, sans-serif`;
        ctx.fillText(entry.word, width / 2, height / 2);

        // Reset UI
        const fb = MagicBoard.elements.feedback;
        if (fb) {
            fb.textContent = `✨ ${entry.hint}`;
            fb.className   = 'board-feedback';
        }

        if (MagicBoard.elements.btnCheck) MagicBoard.elements.btnCheck.style.display = '';
        if (MagicBoard.elements.btnClear) MagicBoard.elements.btnClear.style.display = '';
        if (MagicBoard.elements.btnNext)  MagicBoard.elements.btnNext.style.display  = 'none';

        // Auto-speak (tracked so cleanup cancels it)
        clearTimeout(MagicBoard._speakTimer);
        MagicBoard._speakTimer = setTimeout(() => {
            MagicBoard._speakTimer = null;
            MagicBoard.speakWord();
        }, 350);

        // Update dots
        MagicBoard.updateProgressDots();
    },

    // ============================================================
    //  CLEAR
    // ============================================================
    clearDrawCanvas: () => {
        const dc = MagicBoard.contexts.draw;
        dc.clearRect(0,0,
            MagicBoard.elements.drawCanvas.width,
            MagicBoard.elements.drawCanvas.height);
    },

    // ============================================================
    //  EVENT LISTENERS
    // ============================================================
    setupEventListeners: () => {
        const dc = MagicBoard.elements.drawCanvas;
        dc.removeEventListener('pointerdown', MagicBoard.startDrawing);
        dc.removeEventListener('pointermove',  MagicBoard.draw);
        dc.removeEventListener('pointerup',    MagicBoard.stopDrawing);
        dc.removeEventListener('pointercancel',MagicBoard.stopDrawing);
        dc.removeEventListener('pointerout',   MagicBoard.stopDrawing);

        dc.addEventListener('pointerdown', MagicBoard.startDrawing);
        dc.addEventListener('pointermove',  MagicBoard.draw);
        dc.addEventListener('pointerup',    MagicBoard.stopDrawing);
        dc.addEventListener('pointercancel',MagicBoard.stopDrawing);
        dc.addEventListener('pointerout',   MagicBoard.stopDrawing);

        // Static toolbar/action buttons persist in DOM — bind only once!
        if (MagicBoard._staticEventsBound) return;
        MagicBoard._staticEventsBound = true;

        // Colors
        MagicBoard.elements.colorBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                MagicBoard.setActiveTool();
                btn.classList.add('active');
                MagicBoard.state.currentColor = btn.dataset.color;
                MagicBoard.state.isEraser     = false;
            });
        });

        // Eraser
        MagicBoard.elements.eraserBtn?.addEventListener('click', () => {
            MagicBoard.setActiveTool();
            MagicBoard.elements.eraserBtn.classList.add('active');
            MagicBoard.state.isEraser = true;
        });

        // Brush sizes
        MagicBoard.elements.sizeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                MagicBoard.elements.sizeBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                MagicBoard.state.currentSize = parseInt(btn.dataset.size, 10);
            });
        });

        // Clear
        MagicBoard.elements.btnClear?.addEventListener('click', () => {
            MagicBoard.clearDrawCanvas();
            const existingWin = MagicBoard.elements.wrapper?.querySelector('.mb-canvas-win');
            if (existingWin) existingWin.remove();
            if (MagicBoard.elements.btnCheck) MagicBoard.elements.btnCheck.style.display = '';
            if (MagicBoard.elements.btnNext)  MagicBoard.elements.btnNext.style.display  = 'none';
            const fb = MagicBoard.elements.feedback;
            if (fb) { fb.textContent = '↩ تمّ المسح! حاولي مجدداً'; fb.className = 'board-feedback'; }
        });

        // Check
        MagicBoard.elements.btnCheck?.addEventListener('click', MagicBoard.checkTracing);

        // Next word
        MagicBoard.elements.btnNext?.addEventListener('click', () => {
            try { Utils.playSound('correct-sound'); } catch(e){}
            if (!MagicBoard.completedWords.includes(MagicBoard.currentWordIndex)) {
                MagicBoard.completedWords.push(MagicBoard.currentWordIndex);
            }
            MagicBoard.currentWordIndex = (MagicBoard.currentWordIndex + 1) % MagicBoard.WORDS.length;
            MagicBoard.loadWord(MagicBoard.currentWordIndex);
        });
    },

    setActiveTool: () => {
        MagicBoard.elements.colorBtns.forEach(b => b.classList.remove('active'));
        MagicBoard.elements.eraserBtn?.classList.remove('active');
    },

    // ============================================================
    //  DRAWING
    // ============================================================
    getPointerPos: (e) => {
        const rect = MagicBoard.elements.drawCanvas.getBoundingClientRect();
        const scaleX = MagicBoard.elements.drawCanvas.width / rect.width;
        const scaleY = MagicBoard.elements.drawCanvas.height / rect.height;
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top)  * scaleY,
        };
    },

    startDrawing: (e) => {
        e.preventDefault();
        MagicBoard.state.isDrawing = true;
        const pos = MagicBoard.getPointerPos(e);
        MagicBoard.state.lastX = pos.x;
        MagicBoard.state.lastY = pos.y;
        MagicBoard.draw(e);
    },

    draw: (e) => {
        if (!MagicBoard.state.isDrawing) return;
        e.preventDefault();

        const pos = MagicBoard.getPointerPos(e);
        const ctx = MagicBoard.contexts.draw;

        ctx.beginPath();
        ctx.lineCap  = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = MagicBoard.state.currentSize;

        if (MagicBoard.state.isEraser) {
            ctx.globalCompositeOperation = 'destination-out';
            ctx.strokeStyle = 'rgba(0,0,0,1)';
        } else {
            ctx.globalCompositeOperation = 'source-over';
            ctx.strokeStyle = MagicBoard.state.currentColor;
        }

        ctx.moveTo(MagicBoard.state.lastX, MagicBoard.state.lastY);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();

        MagicBoard.state.lastX = pos.x;
        MagicBoard.state.lastY = pos.y;
    },

    stopDrawing: (e) => {
        if (e) e.preventDefault();
        MagicBoard.state.isDrawing = false;
    },

    // ============================================================
    //  CHECK TRACING
    // ============================================================
    checkTracing: () => {
        const bgData   = MagicBoard.contexts.bg.getImageData(
            0, 0,
            MagicBoard.elements.bgCanvas.width,
            MagicBoard.elements.bgCanvas.height
        ).data;
        const drawData = MagicBoard.contexts.draw.getImageData(
            0, 0,
            MagicBoard.elements.drawCanvas.width,
            MagicBoard.elements.drawCanvas.height
        ).data;

        let target  = 0;
        let covered = 0;
        for (let i = 3; i < bgData.length; i += 4) {
            if (bgData[i] > 20) {
                target++;
                if (drawData[i] > 20) covered++;
            }
        }

        const coverage = target > 0 ? (covered / target) * 100 : 0;

        if (coverage > 45) {
            // ✅ Passed
            try { Utils.playSound('correct-sound'); Utils.triggerConfetti(); } catch(e){}
            if (window.app?.addReward) app.addReward(3, 20);

            const fb = MagicBoard.elements.feedback;
            if (fb) {
                fb.textContent = '🎉 خَطُّكِ رَائِعٌ! أَنْتِ فَنَّانَةٌ مَوْهُوبَة!';
                fb.className   = 'board-feedback feedback-success';
            }

            // Show win overlay inside canvas
            const existingWin = MagicBoard.elements.wrapper?.querySelector('.mb-canvas-win');
            if (existingWin) existingWin.remove();

            const entry = MagicBoard.WORDS[MagicBoard.currentWordIndex];
            const win   = document.createElement('div');
            win.className = 'mb-canvas-win';
            win.innerHTML = `
                <div class="win-emoji">🌟</div>
                <div class="win-text">${entry.word}</div>
                <div class="win-rating">⭐⭐⭐</div>
            `;
            MagicBoard.elements.wrapper?.appendChild(win);

            if (MagicBoard.elements.btnCheck) MagicBoard.elements.btnCheck.style.display = 'none';
            if (MagicBoard.elements.btnClear) MagicBoard.elements.btnClear.style.display = 'none';
            if (MagicBoard.elements.btnNext)  MagicBoard.elements.btnNext.style.display  = '';

        } else {
            // ❌ Not enough coverage
            try { Utils.playSound('wrong-sound'); } catch(e){}
            const fb = MagicBoard.elements.feedback;
            if (fb) {
                fb.textContent = `💡 غطِّي اللون الرمادي أكثر! (${Math.round(coverage)}%)`;
                fb.className   = 'board-feedback feedback-hint';
            }
        }
    },

    // ============================================================
    //  SPEAK WORD
    // ============================================================
    speakWord: () => {
        if (!('speechSynthesis' in window)) return;
        const entry = MagicBoard.WORDS[MagicBoard.currentWordIndex];
        if (!entry) return;
        window.speechSynthesis.cancel();
        const utt  = new SpeechSynthesisUtterance(entry.word);
        utt.lang   = 'ar-SA';
        utt.rate   = 0.75;
        utt.pitch  = 1.1;
        window.speechSynthesis.speak(utt);
    },
};
