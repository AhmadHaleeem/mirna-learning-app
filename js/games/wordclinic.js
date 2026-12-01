const WordClinic = {
    wordDatabase: [
        { sick: "مَارْحَبَا", correct: "مَرْحَبَا", wrongCharIndex: 1, explanation: "الفتحة قصيرة، لا نحتاج للألف!" },
        { sick: "شُكْرَنْ", correct: "شُكْراً", wrongCharIndex: 3, explanation: "تنوين الفتح يكتب ألفاً فوقها فتحتان، وليس حرف النون!" },
        { sick: "هَـٰذَا", correct: "هَذَا", sickDisplay: "هَاذَا", wrongCharIndex: 1, explanation: "هذا من الأسماء التي ننطق فيها الألف ولا نكتبها!" },
        { sick: "لَاكِنْ", correct: "لَكِنْ", wrongCharIndex: 1, explanation: "كلمة لكن ننطق فيها الألف ولا نكتبها!" },
        { sick: "كِتَابُهُو", correct: "كِتَابُهُ", wrongCharIndex: 5, explanation: "الضمة في آخر الكلمة لا تحتاج إلى حرف الواو!" }
    ],
    currentWordIndex: 0,
    isDragging: false,
    isCured: false,
    wrongLetterElement: null,
    scannerStartX: 0,
    scannerStartY: 0,
    
    init: () => {
        WordClinic.currentWordIndex = 0;
        WordClinic.bindEvents();
        WordClinic.loadWord();
    },

    bindEvents: () => {
        const scanner = document.getElementById('clinic-scanner');
        const nextBtn = document.getElementById('clinic-next-btn');

        if (!WordClinic._hasBoundEvents) {
            scanner.addEventListener('pointerdown', WordClinic.onPointerDown);
            scanner.addEventListener('pointermove', WordClinic.onPointerMove);
            scanner.addEventListener('pointerup', WordClinic.onPointerUp);
            nextBtn.addEventListener('click', WordClinic.onNextClick);
            WordClinic._hasBoundEvents = true;
        }
    },

    loadWord: () => {
        WordClinic.isCured = false;
        const wordContainer = document.getElementById('clinic-word-container');
        const diagnosisBubble = document.getElementById('clinic-diagnosis-bubble');
        const nextBtn = document.getElementById('clinic-next-btn');
        const scanner = document.getElementById('clinic-scanner');

        wordContainer.className = 'clinic-word-container';
        wordContainer.innerHTML = '';
        
        // Show initial instructions in the bubble
        diagnosisBubble.classList.remove('hidden');
        document.getElementById('clinic-diagnosis-text').textContent = "🔍 اسحبي جهاز الأشعة فوق الكلمة!";
        
        nextBtn.classList.add('hidden');
        
        const currentData = WordClinic.wordDatabase[WordClinic.currentWordIndex];
        const displayWord = currentData.sickDisplay || currentData.sick;
        
        // Group Arabic base letters with their trailing diacritics
        const logicalChars = displayWord.match(/.[ًٌٍَُِّْٰ]*/g) || [];
        
        for (let i = 0; i < logicalChars.length; i++) {
            const span = document.createElement('span');
            span.textContent = logicalChars[i];
            span.className = 'letter';
            span.dataset.index = i;
            span.style.touchAction = 'none';

            if (i === currentData.wrongCharIndex) {
                span.dataset.isWrong = 'true';
                WordClinic.wrongLetterElement = span;
            }
            wordContainer.appendChild(span);
        }

        scanner.style.display = 'flex';
        scanner.style.transform = `translate(0px, 0px)`;
        scanner.style.left = '50%';
        scanner.style.bottom = '50px';
        scanner.style.top = 'auto';
        scanner.style.marginLeft = '-60px';
        
        WordClinic.scannerStartX = 0;
        WordClinic.scannerStartY = 0;
    },

    onPointerDown: (e) => {
        if (WordClinic.isCured) return;

        // If diagnosis is active, tapping the scanner also cures the letter!
        if (WordClinic.wrongLetterElement && WordClinic.wrongLetterElement.classList.contains('wrong-hover')) {
            WordClinic.performSurgery();
            return;
        }

        const scanner = document.getElementById('clinic-scanner');
        WordClinic.isDragging = true;
        scanner.setPointerCapture(e.pointerId);
        
        const rect = scanner.getBoundingClientRect();
        WordClinic.scannerStartX = e.clientX - rect.left;
        WordClinic.scannerStartY = e.clientY - rect.top;
        
        scanner.style.transition = 'none';
    },

    onPointerMove: (e) => {
        if (!WordClinic.isDragging || WordClinic.isCured) return;
        const scanner = document.getElementById('clinic-scanner');
        const parentRect = scanner.parentElement.getBoundingClientRect();
        
        let newX = e.clientX - parentRect.left - WordClinic.scannerStartX;
        let newY = e.clientY - parentRect.top - WordClinic.scannerStartY;
        
        const maxX = parentRect.width - scanner.offsetWidth;
        const maxY = parentRect.height - scanner.offsetHeight;
        
        newX = Math.max(0, Math.min(newX, maxX));
        newY = Math.max(0, Math.min(newY, maxY));
        
        scanner.style.left = `${newX}px`;
        scanner.style.top = `${newY}px`;
        scanner.style.bottom = 'auto';
        scanner.style.marginLeft = '0';
        
        WordClinic.checkCollision();
    },

    onPointerUp: (e) => {
        WordClinic.isDragging = false;
        const scanner = document.getElementById('clinic-scanner');
        scanner.releasePointerCapture(e.pointerId);
    },

    checkCollision: () => {
        if (!WordClinic.wrongLetterElement || WordClinic.isCured) return;
        const scanner = document.getElementById('clinic-scanner');

        const scannerRect = scanner.getBoundingClientRect();
        const letterRect = WordClinic.wrongLetterElement.getBoundingClientRect();

        const scannerCenter = { x: scannerRect.left + scannerRect.width / 2, y: scannerRect.top + scannerRect.height / 2 };
        const letterCenter = { x: letterRect.left + letterRect.width / 2, y: letterRect.top + letterRect.height / 2 };

        const distance = Math.hypot(scannerCenter.x - letterCenter.x, scannerCenter.y - letterCenter.y);

        if (distance < 60) {
            WordClinic.triggerDiagnosis();
        } else {
            WordClinic.clearDiagnosis();
        }
    },

    triggerDiagnosis: () => {
        if (!WordClinic.wrongLetterElement.classList.contains('wrong-hover')) {
            WordClinic.wrongLetterElement.classList.add('wrong-hover');
            const data = WordClinic.wordDatabase[WordClinic.currentWordIndex];
            document.getElementById('clinic-diagnosis-text').textContent = data.explanation + " 👆 اضغطي على الحرف الخاطئ لفرقعته!";
            document.getElementById('clinic-diagnosis-bubble').classList.remove('hidden');
            
            WordClinic.wrongLetterElement.addEventListener('pointerdown', WordClinic.performSurgery, { once: true });
        }
    },

    clearDiagnosis: () => {
        if (WordClinic.wrongLetterElement && WordClinic.wrongLetterElement.classList.contains('wrong-hover')) {
            WordClinic.wrongLetterElement.classList.remove('wrong-hover');
            document.getElementById('clinic-diagnosis-text').textContent = "🔍 اسحبي جهاز الأشعة فوق الكلمة!";
            WordClinic.wrongLetterElement.removeEventListener('pointerdown', WordClinic.performSurgery);
        }
    },

    performSurgery: (e) => {
        if (WordClinic.isCured) return;
        WordClinic.isCured = true;
        
        Utils.playSound('wrong-sound'); // Sounds like a pop or interaction sound
        
        WordClinic.wrongLetterElement.classList.add('pop-out');
        document.getElementById('clinic-diagnosis-bubble').classList.add('hidden');
        document.getElementById('clinic-scanner').style.display = 'none'; // Hide scanner so it doesn't cover next button
        
        setTimeout(() => {
            WordClinic.wrongLetterElement.style.display = 'none';
            document.getElementById('clinic-word-container').classList.add('cured');
            
            Utils.playSound('correct-sound');
            Utils.triggerConfetti();

            document.getElementById('clinic-diagnosis-text').textContent = "شكراً يا دكتورة ميرنا! لقد شفيت الكلمة!";
            document.getElementById('clinic-diagnosis-bubble').classList.remove('hidden');
            document.getElementById('clinic-next-btn').classList.remove('hidden');
            
            app.addReward(2, 10);
            
        }, 400);
    },

    onNextClick: () => {
        WordClinic.currentWordIndex = (WordClinic.currentWordIndex + 1) % WordClinic.wordDatabase.length;
        WordClinic.loadWord();
    },

    cleanup: () => {
        // Reset everything if needed when leaving
    }
};
