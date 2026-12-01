/* ==========================================================================
   رِحْلَةُ السُّوَرِ القَصِيرَة — QURAN JOURNEY CONTROLLER
   Full Quran Memorization & Recitation Journey for Mirna's Learning App
   ========================================================================== */

const QuranJourney = (() => {
  'use strict';

  // Private state
  let containerEl = null;
  let currentScreen = 'library'; // 'library' | 'practice' | 'challenge'
  let activeFilter = 'all';      // 'all' | 'in-progress' | 'completed'

  // Session state
  let practiceSession = null;
  let challengeSession = null;
  let quranAudioRequestId = 0;
  const quranAudioCache = new Map();

  // Audio elements & recording
  let verseAudioEl = null;
  let fullSurahAudioEl = null;
  let fullSurahPlayback = null;
  let mediaRecorder = null;
  let recordingStream = null;
  let recordingChunks = [];
  let recordingUrl = '';
  let activeSpeechRecognizer = null;

  // Web Audio Context for tones
  let audioCtx = null;

  function getQuran() {
    return window.QuranData || window.KaramQuran || null;
  }

  function getProgress() {
    if (typeof Utils !== 'undefined' && Utils.storage) {
      return Utils.storage.get('quranProgress', {});
    }
    try {
      return JSON.parse(localStorage.getItem('quranProgress') || '{}');
    } catch (e) {
      return {};
    }
  }

  function saveProgress(progress) {
    if (typeof Utils !== 'undefined' && Utils.storage) {
      Utils.storage.set('quranProgress', progress);
    } else {
      try {
        localStorage.setItem('quranProgress', JSON.stringify(progress));
      } catch (e) {}
    }
  }

  function isMulkStage1Verified(progress) {
    return Boolean(progress && progress['al-mulk-stage1-verified']);
  }

  function isMulkStage1Mastered(progress, surah) {
    const Quran = getQuran();
    if (!Quran || !surah || surah.id !== 'al-mulk') return false;
    const mastery = Quran.normalizedMastery(progress, surah);
    return mastery.slice(0, 10).every(v => v > 0);
  }

  function formatArabicNumber(num) {
    const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return String(num).replace(/\d/g, d => arabicDigits[Number(d)]);
  }

  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playTone(type) {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const notes = {
        correct: [523.25, 659.25, 783.99],
        'try-again': [246.94, 220],
        celebration: [523.25, 659.25, 783.99, 1046.5],
        toggle: [659.25],
      }[type] || [523.25];

      const now = ctx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + (idx * 0.105);
        osc.type = type === 'try-again' ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(type === 'try-again' ? 0.035 : 0.08, start + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.17);
      });
    } catch (e) {}
  }

  function fireConfetti() {
    try {
      if (typeof confetti === 'function') {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } else if (typeof Utils !== 'undefined' && Utils.triggerConfetti) {
        Utils.triggerConfetti();
      }
    } catch (e) {}
  }

  // ── Speech Recognition & Arabic Verification ──────────────
  function isSpeechSupported() {
    return typeof window !== 'undefined' &&
      (typeof window.SpeechRecognition === 'function' || typeof window.webkitSpeechRecognition === 'function');
  }

  function normalizeArabic(text) {
    if (typeof text !== 'string') return '';
    return text
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g, '')
      .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
      .replace(/\u0629/g, '\u0647')
      .replace(/\u0649/g, '\u064A')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function arabicSimilarity(expected, heard) {
    const expNorm = normalizeArabic(expected);
    const heardNorm = normalizeArabic(heard);
    if (!expNorm || !heardNorm) return 0;
    if (expNorm === heardNorm) return 100;
    const expWords = expNorm.split(' ').filter(Boolean);
    const heardWords = heardNorm.split(' ').filter(Boolean);
    if (expWords.length === 0) return 0;
    let matchCount = 0;
    const used = new Array(heardWords.length).fill(false);
    expWords.forEach(ew => {
      const idx = heardWords.findIndex((hw, i) => !used[i] && (hw === ew || hw.includes(ew) || ew.includes(hw)));
      if (idx !== -1) {
        used[idx] = true;
        matchCount += 1;
      }
    });
    return Math.round((matchCount / expWords.length) * 100);
  }

  function scoreToStars(score) {
    if (score >= 85) return 3;
    if (score >= 55) return 2;
    if (score >= 25) return 1;
    return 0;
  }

  function starFeedback(stars) {
    if (stars === 3) return { emoji: '🌟', msg: 'مَا شَاءَ اللَّهُ! حَفِظْتِيهَا بِإِتْقَانٍ تَامْ يَا مِيرْنَا!' };
    if (stars === 2) return { emoji: '⭐', msg: 'أَحْسَنْتِ يَا بَطَلَة! تَقْرِيبًا صَحِيحَة — حَاوِلِي مَرَّةً أُخْرَى.' };
    if (stars === 1) return { emoji: '🌙', msg: 'جَيِّد! تَحْتَاجِينَ مَزِيدًا — اِسْتَمِعِي وَرَدِّدِي.' };
    return { emoji: '💪', msg: 'لَا بَأْس! اِسْتَمِعِي مَرَّةً أُخْرَى ثُمَّ جَرِّبِي.' };
  }

  function stopSpeechRecognizer() {
    if (activeSpeechRecognizer) {
      try { activeSpeechRecognizer.abort(); } catch (e) {}
      activeSpeechRecognizer = null;
    }
  }

  function startSpeechRecognizer(onResult, onError) {
    stopSpeechRecognizer();
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      onError('not-supported');
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = 'ar-SA';
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    rec.continuous = false;
    activeSpeechRecognizer = rec;

    rec.onresult = (event) => {
      activeSpeechRecognizer = null;
      const transcripts = Array.from(event.results[0]).map(a => a.transcript);
      onResult(transcripts);
    };
    rec.onerror = (event) => {
      if (activeSpeechRecognizer === rec) activeSpeechRecognizer = null;
      onError(event.error);
    };
    rec.onend = () => {
      if (activeSpeechRecognizer === rec) {
        activeSpeechRecognizer = null;
        onError('no-speech');
      }
    };
    rec.start();
  }

  // ── Recording Cleanups ────────────────────────────────────
  function stopAndDiscardRecording() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      try { mediaRecorder.stop(); } catch (e) {}
    }
    if (recordingStream) {
      recordingStream.getTracks().forEach(t => t.stop());
    }
    if (recordingUrl) {
      URL.revokeObjectURL(recordingUrl);
    }
    mediaRecorder = null;
    recordingStream = null;
    recordingChunks = [];
    recordingUrl = '';
  }

  function stopAllAudio() {
    quranAudioRequestId += 1;
    stopFullSurahSequence();
    stopSpeechRecognizer();
    stopAndDiscardRecording();
    if (verseAudioEl) {
      verseAudioEl.pause();
      verseAudioEl.removeAttribute('src');
      verseAudioEl.load();
    }
  }

  // ── 1. Library Screen ─────────────────────────────────────
  function renderLibrary() {
    const Quran = getQuran();
    if (!Quran) return;

    currentScreen = 'library';
    stopAllAudio();

    const progress = getProgress();
    const overall = Quran.overallProgress(progress);
    const surahs = Quran.SURAHS;

    // Filter surahs if needed
    let filteredSurahs = surahs;
    if (activeFilter === 'completed') {
      filteredSurahs = surahs.filter(s => Quran.surahProgress(progress, s.id).complete);
    } else if (activeFilter === 'in-progress') {
      filteredSurahs = surahs.filter(s => {
        const sp = Quran.surahProgress(progress, s.id);
        return sp.mastered > 0 && !sp.complete;
      });
    }

    containerEl.innerHTML = `
      <div class="qj-screen qj-library-screen">
        <!-- Top Screen Toolbar -->
        <div class="qj-toolbar">
          <button class="qj-back-btn" onclick="app.exitQuranJourney()">
            <span>🔙</span> العَوْدَةُ لِلْأَقْسَام
          </button>
          <div class="qj-chip">
            <span>✨</span>
            <span>${overall.mastered === 0 ? 'نَبْدَأُ الرِّحْلَةَ آيَةً آيَة' : `<span class="qj-chip-gold">${formatArabicNumber(overall.mastered)}</span> مِنْ ${formatArabicNumber(overall.total)} آيَة`}</span>
          </div>
        </div>

        <!-- Royal Hero Banner -->
        <section class="qj-hero" aria-labelledby="qj-title">
          <div class="qj-hero__art">
            <img src="images/quran-world.svg" alt="مصحف شريف" onerror="this.onerror=null;this.style.display='none'">
          </div>
          <div class="qj-hero__content">
            <div class="qj-kicker">🕊️ رِحْلَةٌ هَادِئَةٌ آيَةً آيَة</div>
            <h1 id="qj-title">رِحْلَةُ <span>السُّوَرِ القَصِيرَة</span></h1>
            <p>اِسْتَمِعِي بِصَوْتِ القَارِئِ الشَّيْخِ <strong>مِشَارِي رَاشِد العَفَاسِي</strong>، رَدِّدِي ثَلَاثَ مَرَّات، وَاخْتَبِرِي حِفْظَكِ بِالتَّسْمِيعِ الصَّوْتِيِّ الذَّكِيِّ!</p>
            
            <div class="qj-hero-stats">
              <span class="qj-stat-pill">📖 <strong>${formatArabicNumber(surahs.length)}</strong> سُورَة قَصِيرَة</span>
              <span class="qj-stat-pill">🌟 <strong>${formatArabicNumber(overall.mastered)}</strong> آيَة مَحْفُوظَة</span>
              <span class="qj-stat-pill">🏆 <strong>${formatArabicNumber(overall.completedSurahs)}</strong> سُوَر مُكْتَمِلَة</span>
              <span class="qj-stat-pill">✨ نِسْبَةُ الإِتْقَان: <strong>${formatArabicNumber(overall.percent)}٪</strong></span>
            </div>
          </div>
        </section>

        <!-- Parental Guidance Note -->
        <aside class="qj-guidance">
          <span class="qj-guidance__icon" aria-hidden="true">🤍</span>
          <p><strong>لِلْأَهْل:</strong> اِقْرَؤُوا الآيَةَ مَعَ مِيرْنَا بِتَأَنٍّ وَصَوْتٍ هَادِئٍ وَصَحِيح. تَمَّ اعْتِمَادُ تِلَاوَةِ الشَّيْخِ مِشَارِي العَفَاسِي لِعُذُوبَةِ صَوْتِهِ وَضَبْطِ مَخَارِجِ الحُرُوفِ وَأَحْكَامِ التَّجْوِيد.</p>
        </aside>

        <!-- Surahs Grid -->
        <div class="qj-surah-grid">
          ${surahs.map(surah => {
            const sp = Quran.surahProgress(progress, surah.id);
            const isComp = sp.complete;
            const firstAya = Quran.firstVerseToPractice(progress, surah.id);
            const isMulk = surah.id === 'al-mulk';
            const isMulkStg1Ver = isMulkStage1Verified(progress);
            const isMulkStg1Done = isMulk && isMulkStage1Mastered(progress, surah);
            
            let statusText = 'ابْدَأِي الحِفْظ ←';
            if (isComp) {
              statusText = 'مَا شَاءَ اللَّهُ — أَكْمَلْتِهَا ✓';
            } else if (isMulk && isMulkStg1Done && !isMulkStg1Ver) {
              statusText = '🎯 تَحَقَّقِي مِنَ الآيَاتِ الـ ١٠ الأُولَى ←';
            } else if (isMulk && isMulkStg1Ver) {
              statusText = `تَابِعِي المَرْحَلَةَ ٢ (آيَة ${formatArabicNumber(firstAya + 1)}) ←`;
            } else if (sp.mastered > 0) {
              statusText = `أَكْمِلِي مِنَ الآيَةِ ${formatArabicNumber(firstAya + 1)} ←`;
            }

            const countBadge = isMulk
              ? `${formatArabicNumber(surah.verses.length)} آيَة (مَرْحَلَتَان: ١-١٠ ثم ١١-٢٠)`
              : `${formatArabicNumber(surah.verses.length)} آيَات`;

            return `
              <div class="qj-surah-card ${isComp ? 'is-complete' : ''}" 
                   style="--surah-progress: ${sp.percent}" 
                   onclick="QuranJourney.openSurah('${surah.id}')"
                   role="button"
                   tabindex="0"
                   aria-label="${surah.name}، ${formatArabicNumber(surah.verses.length)} آيَات">
                <div>
                  <div class="qj-surah-card__top">
                    <span class="qj-surah-card__emoji">${surah.emoji}</span>
                    <span class="qj-surah-card__count">${countBadge}</span>
                  </div>
                  <h3 class="qj-surah-card__name">${surah.name}</h3>
                  <p class="qj-surah-card__theme">${surah.theme}</p>
                  ${isMulk ? `
                    <div class="qj-mulk-card-pills">
                      <span class="qj-stage-pill ${isMulkStg1Ver ? 'is-verified' : ''}">
                        ${isMulkStg1Ver ? '✓ الآيَات ١-١٠ (مُتَحَقَّقَة)' : (isMulkStg1Done ? '🎯 اخْتَبِرِي الآيَات ١-١٠' : 'المَرْحَلَة ١ (١-١٠)')}
                      </span>
                      <span class="qj-stage-pill ${isComp ? 'is-verified' : (isMulkStg1Ver ? 'is-unlocked' : 'is-locked')}">
                        ${isComp ? '👑 السُّورَةُ كَامِلَة' : (isMulkStg1Ver ? 'المَرْحَلَة ٢ (١١-٢٠)' : '🔒 الآيَات ١١-٢٠')}
                      </span>
                    </div>
                  ` : ''}
                </div>
                <div>
                  <div class="qj-surah-card__progress-wrap">
                    <div class="qj-surah-card__progress-bar"></div>
                  </div>
                  <div class="qj-surah-card__status">
                    <span>${statusText}</span>
                    <span>${formatArabicNumber(sp.percent)}٪</span>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ── 2. Practice Screen ────────────────────────────────────
  function openSurah(surahId, initialVerseIndex = null) {
    const Quran = getQuran();
    if (!Quran) return;

    const surah = Quran.getSurah(surahId);
    if (!surah) return;

    const progress = getProgress();
    let verseIndex = initialVerseIndex !== null
      ? initialVerseIndex
      : Quran.firstVerseToPractice(progress, surah.id);

    // If opening Surah Al-Mulk without specifying verse index:
    // If Stage 1 is not verified yet, do not automatically jump past verse 10
    if (surah.id === 'al-mulk' && initialVerseIndex === null) {
      const isStg1Ver = isMulkStage1Verified(progress);
      if (!isStg1Ver && verseIndex >= 10) {
        verseIndex = 9; // Halt at verse 10 to show checkpoint
      }
    }

    practiceSession = {
      surahId: surah.id,
      verseIndex: Math.min(Math.max(verseIndex, 0), surah.verses.length - 1),
      repeats: 0,
      hasListened: false,
    };

    renderPractice();
  }

  function selectMulkStage(stage) {
    const Quran = getQuran();
    if (!Quran) return;
    const surah = Quran.getSurah('al-mulk');
    if (!surah) return;

    const progress = getProgress();
    const isStg1Ver = isMulkStage1Verified(progress);

    if (stage === 2 && !isStg1Ver) {
      if (typeof app !== 'undefined' && app.showToast) {
        app.showToast('تَحَقَّقِي مِنْ حِفْظِ الآيَاتِ العَشْرِ الأُولَى (١ - ١٠) أَوَّلًا لِفَتْحِ المَرْحَلَةِ الثَّانِيَة! 🌟');
      }
      openSurah('al-mulk', 9);
      return;
    }

    if (stage === 2) {
      openSurah('al-mulk', 10);
    } else {
      openSurah('al-mulk', 0);
    }
  }

  function renderMulkStagesHeader(progress, surah, currentVerseIdx) {
    const Quran = getQuran();
    if (!Quran) return '';
    const isStage1Ver = isMulkStage1Verified(progress);
    const mastery = Quran.normalizedMastery(progress, surah);
    const stage1Done = mastery.slice(0, 10).every(v => v > 0);
    const stage2Done = mastery.slice(10, 20).every(v => v > 0);
    const isCurrentStage1 = currentVerseIdx < 10;

    return `
      <div class="qj-mulk-nav-banner">
        <div class="qj-mulk-nav-tabs">
          <button type="button" class="qj-mulk-nav-tab ${isCurrentStage1 ? 'is-active' : ''} ${isStage1Ver ? 'is-verified' : (stage1Done ? 'is-done' : '')}"
                  onclick="QuranJourney.selectMulkStage(1)">
            <span class="qj-mulk-tab-num">١</span>
            <div class="qj-mulk-tab-info">
              <strong>المَرْحَلَةُ ١: الآيَات (١ - ١٠)</strong>
              <small>${isStage1Ver ? 'مُتَحَقَّقَة غَيْبًا ✓' : (stage1Done ? 'مَحْفُوظَة • اخْتَبِرِي الآيَات 🎯' : 'قَيْدُ التَّدْرِيب')}</small>
            </div>
          </button>
          <button type="button" class="qj-mulk-nav-tab ${!isCurrentStage1 ? 'is-active' : ''} ${!isStage1Ver ? 'is-locked' : (stage2Done ? 'is-verified' : '')}"
                  onclick="QuranJourney.selectMulkStage(2)">
            <span class="qj-mulk-tab-num">٢</span>
            <div class="qj-mulk-tab-info">
              <strong>المَرْحَلَةُ ٢: الآيَات (١١ - ٢٠)</strong>
              <small>${!isStage1Ver ? '🔒 تُفْتَحُ بَعْدَ تَحَقُّقِ المَرْحَلَةِ ١' : (stage2Done ? 'مُكْتَمِلَة 👑' : 'قَيْدُ التَّدْرِيب')}</small>
            </div>
          </button>
        </div>
        ${stage1Done && !isStage1Ver ? `
          <div class="qj-mulk-test-prompt-inline">
            <span>🎯 أَتْمَمْتِ الآيَاتِ الـ ١٠ الأُولَى! حَانَ وَقْتُ التَّحَقُّق:</span>
            <button type="button" class="qj-mulk-quick-test-btn" onclick="QuranJourney.openChallenge('al-mulk', 0, 9)">
              ابْدَأِي التَّحَقُّقَ الآن 🎙️
            </button>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderPractice() {
    const Quran = getQuran();
    if (!Quran || !practiceSession) {
      renderLibrary();
      return;
    }

    currentScreen = 'practice';
    stopAllAudio();

    const surah = Quran.getSurah(practiceSession.surahId);
    if (!surah) {
      renderLibrary();
      return;
    }

    practiceSession.repeats = 0;
    practiceSession.hasListened = false;

    const progress = getProgress();
    const sp = Quran.surahProgress(progress, surah.id);
    const verseNumber = practiceSession.verseIndex + 1;
    const verseText = surah.verses[practiceSession.verseIndex];
    const isBasmalaNeeded = !surah.includesBasmala && practiceSession.verseIndex === 0;
    const hasSajdah = surah.sajdahVerse === verseNumber;

    const isMulk = surah.id === 'al-mulk';
    const isStage1 = isMulk && practiceSession.verseIndex < 10;
    const isStage2 = isMulk && practiceSession.verseIndex >= 10;

    let chipHtml = `
      <span>الآيَةُ</span>
      <span class="qj-chip-gold">${formatArabicNumber(verseNumber)}</span>
      <span>مِنْ ${formatArabicNumber(surah.verses.length)}</span>
    `;
    let progressMax = surah.verses.length;
    let progressVal = sp.mastered;
    let progressLabel = `${formatArabicNumber(sp.mastered)} مِنْ ${formatArabicNumber(surah.verses.length)}`;

    if (isStage1) {
      const mastery = Quran.normalizedMastery(progress, surah);
      const stg1Mastered = mastery.slice(0, 10).filter(v => v > 0).length;
      chipHtml = `
        <span>المَرْحَلَةُ ١ (١ - ١٠) • الآيَةُ</span>
        <span class="qj-chip-gold">${formatArabicNumber(verseNumber)}</span>
        <span>مِنْ ١٠</span>
      `;
      progressMax = 10;
      progressVal = stg1Mastered;
      progressLabel = `${formatArabicNumber(stg1Mastered)} مِنْ ١٠`;
    } else if (isStage2) {
      chipHtml = `
        <span>المَرْحَلَةُ ٢ (١١ - ٢٠) • الآيَةُ</span>
        <span class="qj-chip-gold">${formatArabicNumber(verseNumber)}</span>
        <span>مِنْ ٢٠</span>
      `;
    }

    containerEl.innerHTML = `
      <div class="qj-screen qj-practice-screen">
        <!-- Top Toolbar -->
        <div class="qj-toolbar">
          <button class="qj-back-btn" onclick="QuranJourney.renderLibrary()">
            <span>←</span> قَائِمَةُ السُّوَر
          </button>
          <div class="qj-chip">
            ${chipHtml}
          </div>
        </div>

        <div class="qj-practice-wrapper">
          <article class="qj-practice-card">
            <!-- Card Heading -->
            <div class="qj-practice-card__heading">
              <div>
                <div class="qj-kicker">اِسْتَمِعِي • رَدِّدِي • أَخْفِي • سَمِّعِي</div>
                <h2>${surah.name}</h2>
              </div>
              <span class="qj-surah-emoji-big" aria-hidden="true">${surah.emoji}</span>
            </div>

            ${isMulk ? renderMulkStagesHeader(progress, surah, practiceSession.verseIndex) : ''}

            <!-- Surah Progress Bar -->
            <progress class="qj-progress" max="${progressMax}" value="${progressVal}">
              ${progressLabel}
            </progress>

            <!-- Recitation Guide Box -->
            <div class="qj-listen-guide">
              <span class="qj-listen-guide__icon" aria-hidden="true">👂</span>
              <div class="qj-listen-guide__copy">
                <p><strong>أَوَّلًا:</strong> اِسْتَمِعِي إِلَى الآيَةِ كَامِلَةً، ثُمَّ رَدِّدِيهَا.</p>
                <small>تِلَاوَة: الشَّيْخُ مِشَارِي رَاشِد العَفَاسِي • EveryAyah / Quran.com</small>
              </div>

              <button class="qj-listen-btn" id="qj-listen-btn" onclick="QuranJourney.toggleVerseAudio()" disabled>
                <span id="qj-listen-icon">⏳</span>
                <span id="qj-listen-text">جَارِي تَحْمِيلُ التِّلَاوَة…</span>
              </button>

              <progress class="qj-audio-progress" id="qj-audio-progress" max="1" value="0"></progress>
              <p class="qj-audio-status" id="qj-audio-status">يَتِمُّ تَجْهِيزُ صَوْتِ الآيَة…</p>
              
              <button class="qj-parent-listened-btn" id="qj-parent-btn" onclick="QuranJourney.confirmParentListening()" hidden>
                اِسْتَمَعْتُ مِنْ وَلِيِّ أَمْرِي ✓
              </button>
              
              <audio id="qj-verse-audio" preload="metadata"></audio>
            </div>

            <!-- Basmala -->
            ${isBasmalaNeeded ? `<p class="qj-basmala">${Quran.BASMALA}</p>` : ''}

            <!-- Quranic Verse Display -->
            <div class="qj-verse-wrap" id="qj-verse-wrap">
              <p class="qj-verse-text" id="qj-verse-text">${verseText}</p>
              <span class="qj-verse-number" id="qj-verse-num">${formatArabicNumber(verseNumber)}</span>
            </div>

            <!-- Hidden Verse Prompt -->
            <p class="qj-hidden-message" id="qj-hidden-msg" hidden>
              🌟 أَغْلِقِي عَيْنَيْكِ وَرَدِّدِي الآيَةَ مِنْ ذَاكِرَتِكِ 🌟
            </p>

            <!-- Sajdah Note -->
            ${hasSajdah ? `
              <aside class="qj-sajdah-note">
                <span>🤲</span>
                <p><strong>آيَةُ سَجْدَة:</strong> اسْأَلِي وَلِيَّ أَمْرِكِ أَوْ مُعَلِّمَكِ عَنْ سَجْدَةِ التِّلَاوَة.</p>
              </aside>
            ` : ''}

            <!-- Repeat 3x Panel -->
            <div class="qj-repeat-panel">
              <p>رَدِّدِي الآيَةَ بِهُدُوءٍ ثَلَاثَ مَرَّات 🗣️</p>
              <div class="qj-repeat-dots" id="qj-repeat-dots">
                <span class="qj-repeat-dot" id="qj-dot-0">١</span>
                <span class="qj-repeat-dot" id="qj-dot-1">٢</span>
                <span class="qj-repeat-dot" id="qj-dot-2">٣</span>
              </div>
              <button class="qj-repeat-btn" id="qj-repeat-btn" onclick="QuranJourney.countRepeat()" disabled>
                🗣️ اِسْتَمِعِي أَوَّلًا
              </button>
            </div>

            <!-- Hide Verse Button -->
            <button class="qj-hide-btn" id="qj-hide-btn" onclick="QuranJourney.hideVerse()" disabled>
              🙈 أَخْفِي الآيَةَ وَجَرِّبِي مِنْ ذَاكِرَتِكِ
            </button>

            <!-- Voice-Check Engine Panel -->
            <div class="qj-voice-check" id="qj-voice-panel" hidden>
              <div class="qj-voice-check__header">
                <span class="qj-voice-check__icon">🎤</span>
                <div>
                  <strong>قُولِي الآيَةَ مِنْ ذَاكِرَتِكِ</strong>
                  <p>اِضْغَطِي الزِّرَّ وَاتْلِي الآيَةَ بِصَوْتٍ وَاضِحٍ وَمُرَتَّل</p>
                </div>
              </div>

              <button class="qj-voice-btn" id="qj-voice-btn" onclick="QuranJourney.startVoiceCheck()">
                <span id="qj-voice-icon">🎙️</span>
                <span id="qj-voice-label">ابْدَأِي التَّحَقُّقَ الصَّوْتِي</span>
              </button>

              <div class="qj-voice-result" id="qj-voice-result" hidden>
                <div class="qj-voice-stars" id="qj-voice-stars"></div>
                <p class="qj-voice-msg" id="qj-voice-msg"></p>
                <p class="qj-voice-heard" id="qj-voice-heard"></p>
              </div>

              <div class="qj-action-row" id="qj-check-actions" hidden>
                <button class="qj-btn-secondary" onclick="QuranJourney.practiceMore()">🔄 أَتَدَرَّبُ أَكْثَر</button>
                <button class="qj-btn-primary" onclick="QuranJourney.markMastered()">✅ حَفِظْتُهَا ✓</button>
              </div>
            </div>

            <!-- Fallback Self-Check (No speech support) -->
            <div class="qj-self-check" id="qj-self-check" hidden>
              <p>هَلْ قُلْتِهَا مِنْ ذَاكِرَتِكِ كَامِلَةً؟</p>
              <div class="qj-action-row">
                <button class="qj-btn-secondary" onclick="QuranJourney.practiceMore()">🔄 أَتَدَرَّبُ أَكْثَر</button>
                <button class="qj-btn-primary" onclick="QuranJourney.markMastered()">✅ حَفِظْتُهَا ✓</button>
              </div>
            </div>

            <!-- Optional Voice Recording Studio -->
            <section class="qj-recording-box">
              <div>
                <strong>سَجِّلِي صَوْتَكِ <small>(اِخْتِيَارِي)</small></strong>
                <p>اِسْتَمِعِي لِنَفْسِكِ مَعَ أَهْلِكِ. التَّسْجِيلُ مَحَلِّيٌّ آمِنٌ لَا يُغَادِرُ هَذَا الجِهَاز.</p>
              </div>
              <button class="qj-record-btn" id="qj-record-btn" onclick="QuranJourney.toggleRecording()">
                🎙️ ابْدَأِي التَّسْجِيل
              </button>
              <p class="qj-recording-status" id="qj-record-status" aria-live="polite"></p>
              <audio class="qj-recording-playback" id="qj-record-audio" controls hidden></audio>
            </section>

            <!-- Full Surah Continuous Player -->
            <section class="qj-full-surah-box">
              <div>
                <strong>تِلَاوَةُ السُّورَةِ كَامِلَة</strong>
                <p>اِسْتَمِعِي بِصَوْتِ الشَّيْخِ مِشَارِي العَفَاسِي آيَةً آيَة</p>
              </div>
              <button class="qj-full-surah-btn" id="qj-full-surah-btn" onclick="QuranJourney.toggleFullSurah()">
                🎧 اِسْمَعِي السُّورَة
              </button>
              ${isMulk ? `
                <div class="qj-mulk-audio-segments">
                  <button type="button" class="qj-mulk-audio-seg-btn" onclick="QuranJourney.playMulkSegment(0, 9)">
                    🎧 الآيَات (١ - ١٠)
                  </button>
                  <button type="button" class="qj-mulk-audio-seg-btn" onclick="QuranJourney.playMulkSegment(10, 19)">
                    🎧 الآيَات (١١ - ٢٠)
                  </button>
                  <button type="button" class="qj-mulk-audio-seg-btn" onclick="QuranJourney.playMulkSegment(0, 19)">
                    🎧 السُّورَة كَامِلَة (٢٠)
                  </button>
                </div>
              ` : ''}
              <p class="qj-audio-status" id="qj-full-surah-status" aria-live="polite"></p>
              <div class="qj-full-surah-verses" id="qj-full-verses" hidden></div>
              <audio id="qj-full-audio" preload="none"></audio>
            </section>

            <!-- Next Verse / Surah Finished Wrap -->
            <div class="qj-next-wrap" id="qj-next-wrap" hidden>
              <p id="qj-success-msg">مَا شَاءَ اللَّهُ! أَحْسَنْتِ يَا مِيرْنَا 🎉</p>
              <button class="qj-next-btn" id="qj-next-btn" onclick="QuranJourney.advanceVerse()">
                الآيَةُ التَّالِيَة ←
              </button>
              <button class="qj-challenge-launch-btn" id="qj-challenge-launch" onclick="QuranJourney.openChallenge()" hidden>
                🏆 تَحَدَّيِ السُّورَةَ كَامِلَة غَيْبًا
              </button>
            </div>
          </article>
        </div>
      </div>
    `;

    verseAudioEl = document.getElementById('qj-verse-audio');
    fullSurahAudioEl = document.getElementById('qj-full-audio');

    initVerseAudio(surah);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ── Audio Engine for Practice ─────────────────────────────
  async function initVerseAudio(surah) {
    const Quran = getQuran();
    if (!Quran || !verseAudioEl) return;

    const reqId = ++quranAudioRequestId;
    let urls = quranAudioCache.get(surah.id);
    let usedFallback = false;

    if (!urls) {
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      const timeout = controller ? setTimeout(() => controller.abort(), 8000) : null;
      try {
        urls = await Quran.fetchVerseAudioUrls(surah.id, window.fetch.bind(window), controller?.signal);
        quranAudioCache.set(surah.id, urls);
      } catch (err) {
        usedFallback = true;
        urls = surah.verses.map((_, i) => Quran.fallbackVerseAudioUrl(surah.number, i + 1));
      } finally {
        if (timeout) clearTimeout(timeout);
      }
    }

    if (reqId !== quranAudioRequestId || !practiceSession || practiceSession.surahId !== surah.id) {
      return;
    }

    verseAudioEl.src = urls[practiceSession.verseIndex];
    verseAudioEl.load();

    const listenBtn = document.getElementById('qj-listen-btn');
    const listenIcon = document.getElementById('qj-listen-icon');
    const listenText = document.getElementById('qj-listen-text');
    const audioStatus = document.getElementById('qj-audio-status');
    const audioProgress = document.getElementById('qj-audio-progress');

    if (listenBtn) {
      listenBtn.disabled = false;
      listenIcon.textContent = '▶️';
      listenText.textContent = 'اِسْتَمِعِي لِلْآيَة';
    }
    if (audioStatus) {
      audioStatus.textContent = usedFallback ? 'المَصْدَرُ الِاحْتِيَاطِيُّ جَاهِز.' : 'التِّلَاوَةُ جَاهِزَة.';
    }

    // Audio events
    verseAudioEl.onplaying = () => {
      if (listenBtn) {
        listenBtn.classList.add('is-playing');
        listenIcon.textContent = '⏸️';
        listenText.textContent = 'إِيقَافٌ مُؤَقَّت';
      }
      if (audioStatus) audioStatus.textContent = 'اِسْتَمِعِي بِهُدُوء…';
    };

    verseAudioEl.onpause = () => {
      if (listenBtn) {
        listenBtn.classList.remove('is-playing');
        if (!verseAudioEl.ended && verseAudioEl.src) {
          listenIcon.textContent = '▶️';
          listenText.textContent = 'أَكْمِلِي الِاسْتِمَاع';
        }
      }
    };

    verseAudioEl.onended = () => {
      if (listenBtn) {
        listenBtn.classList.remove('is-playing');
        listenIcon.textContent = '↻';
        listenText.textContent = 'اِسْتَمِعِي مَرَّةً أُخْرَى';
      }
      markListened('audio');
    };

    verseAudioEl.ontimeupdate = () => {
      if (audioProgress && Number.isFinite(verseAudioEl.duration) && verseAudioEl.duration > 0) {
        audioProgress.max = verseAudioEl.duration;
        audioProgress.value = verseAudioEl.currentTime;
      }
    };

    verseAudioEl.onerror = () => {
      if (listenBtn) {
        listenBtn.disabled = true;
        listenIcon.textContent = '📶';
        listenText.textContent = 'الصَّوْتُ غَيْرُ مُتَاح';
      }
      if (audioStatus) {
        audioStatus.textContent = 'تَعَذَّرَ تَحْمِيلُ التِّلَاوَة. اِسْتَمِعِي مِنْ أَهْلِكِ ثُمَّ اضْغَطِي التَّأْكِيد.';
      }
      const parentBtn = document.getElementById('qj-parent-btn');
      if (parentBtn) parentBtn.hidden = false;
    };
  }

  function toggleVerseAudio() {
    if (!verseAudioEl || !verseAudioEl.src) return;
    if (verseAudioEl.paused) {
      stopFullSurahSequence();
      verseAudioEl.play().catch(() => {});
    } else {
      verseAudioEl.pause();
    }
  }

  function confirmParentListening() {
    markListened('parent');
  }

  function markListened(source) {
    if (!practiceSession) return;
    practiceSession.hasListened = true;

    const repeatBtn = document.getElementById('qj-repeat-btn');
    if (repeatBtn && practiceSession.repeats === 0) {
      repeatBtn.disabled = false;
      repeatBtn.innerHTML = '🗣️ رَدَّدْتُهَا مَرَّة (١/٣)';
    }

    const audioStatus = document.getElementById('qj-audio-status');
    if (audioStatus) {
      audioStatus.textContent = source === 'parent'
        ? 'اِسْتَمَعْتِ مِنْ أَهْلِكِ — هَيَّا نُرَدِّدْ!'
        : 'اِكْتَمَلَ الِاسْتِمَاع — هَيَّا نُرَدِّدْ ثَلَاثَ مَرَّات!';
    }

    const parentBtn = document.getElementById('qj-parent-btn');
    if (parentBtn) parentBtn.hidden = true;
  }

  function updateRepeatDots() {
    for (let i = 0; i < 3; i++) {
      const dot = document.getElementById(`qj-dot-${i}`);
      if (!dot) continue;
      if (i < practiceSession.repeats) {
        dot.classList.add('is-complete');
        dot.textContent = '✓';
      } else {
        dot.classList.remove('is-complete');
        dot.textContent = formatArabicNumber(i + 1);
      }
    }
  }

  function countRepeat() {
    if (!practiceSession || !practiceSession.hasListened || practiceSession.repeats >= 3) {
      return;
    }

    practiceSession.repeats += 1;
    updateRepeatDots();
    playTone('toggle');

    const repeatBtn = document.getElementById('qj-repeat-btn');
    const hideBtn = document.getElementById('qj-hide-btn');

    if (practiceSession.repeats === 1) {
      if (repeatBtn) repeatBtn.innerHTML = '🗣️ رَدَّدْتُهَا مَرَّةً ثَانِيَة (٢/٣)';
    } else if (practiceSession.repeats === 2) {
      if (repeatBtn) repeatBtn.innerHTML = '🗣️ رَدَّدْتُهَا مَرَّةً ثَالِثَة (٣/٣)';
    } else if (practiceSession.repeats >= 3) {
      if (repeatBtn) {
        repeatBtn.disabled = true;
        repeatBtn.textContent = 'أَحْسَنْتِ فِي التَّرْدِيد ✓';
      }
      if (hideBtn) {
        hideBtn.disabled = false;
        hideBtn.focus({ preventScroll: true });
      }
    }
  }

  function hideVerse() {
    if (!practiceSession || practiceSession.repeats < 3) return;

    const verseWrap = document.getElementById('qj-verse-wrap');
    const hiddenMsg = document.getElementById('qj-hidden-msg');
    const hideBtn = document.getElementById('qj-hide-btn');
    const voicePanel = document.getElementById('qj-voice-panel');
    const selfCheck = document.getElementById('qj-self-check');

    if (verseWrap) verseWrap.hidden = true;
    if (hiddenMsg) hiddenMsg.hidden = false;
    if (hideBtn) hideBtn.disabled = true;

    if (isSpeechSupported()) {
      if (voicePanel) voicePanel.hidden = false;
      if (selfCheck) selfCheck.hidden = true;
      resetVoicePanel();
    } else {
      if (voicePanel) voicePanel.hidden = true;
      if (selfCheck) selfCheck.hidden = false;
    }
  }

  function resetVoicePanel() {
    const voiceResult = document.getElementById('qj-voice-result');
    const checkActions = document.getElementById('qj-check-actions');
    const voiceBtn = document.getElementById('qj-voice-btn');
    const voiceLabel = document.getElementById('qj-voice-label');

    if (voiceResult) voiceResult.hidden = true;
    if (checkActions) checkActions.hidden = true;
    if (voiceBtn) {
      voiceBtn.disabled = false;
      voiceBtn.classList.remove('is-listening');
    }
    if (voiceLabel) voiceLabel.textContent = 'ابْدَأِي التَّحَقُّقَ الصَّوْتِي';
  }

  function startVoiceCheck() {
    const Quran = getQuran();
    if (!Quran || !practiceSession || !isSpeechSupported()) return;

    const surah = Quran.getSurah(practiceSession.surahId);
    if (!surah) return;

    const voiceBtn = document.getElementById('qj-voice-btn');
    const voiceLabel = document.getElementById('qj-voice-label');
    const voiceResult = document.getElementById('qj-voice-result');
    const checkActions = document.getElementById('qj-check-actions');

    if (voiceBtn) {
      voiceBtn.disabled = true;
      voiceBtn.classList.add('is-listening');
    }
    if (voiceLabel) voiceLabel.textContent = 'جَارِي الاسْتِمَاع… اتْلِي الآيَةَ بِهُدُوء 🎙️';
    if (voiceResult) voiceResult.hidden = true;
    if (checkActions) checkActions.hidden = true;

    const expected = surah.verses[practiceSession.verseIndex];

    startSpeechRecognizer(
      (transcripts) => {
        const bestScore = transcripts.reduce((best, t) => Math.max(best, arabicSimilarity(expected, t)), 0);
        showVerseVoiceResult(bestScore, transcripts[0] || '');
      },
      (err) => {
        if (voiceBtn) {
          voiceBtn.disabled = false;
          voiceBtn.classList.remove('is-listening');
        }
        if (voiceLabel) {
          voiceLabel.textContent = err === 'not-allowed'
            ? 'المِيكْرُوفُونُ غَيْرُ مَسْمُوحٍ بِه'
            : 'لَمْ نَسْمَعْ صَوْتًا — حَاوِلِي مَرَّةً أُخْرَى';
        }
      }
    );
  }

  function showVerseVoiceResult(score, heard) {
    const stars = scoreToStars(score);
    const feedback = starFeedback(stars);

    const voiceBtn = document.getElementById('qj-voice-btn');
    const voiceLabel = document.getElementById('qj-voice-label');
    const voiceResult = document.getElementById('qj-voice-result');
    const voiceStarsEl = document.getElementById('qj-voice-stars');
    const voiceMsgEl = document.getElementById('qj-voice-msg');
    const voiceHeardEl = document.getElementById('qj-voice-heard');
    const checkActions = document.getElementById('qj-check-actions');

    if (voiceBtn) {
      voiceBtn.disabled = false;
      voiceBtn.classList.remove('is-listening');
    }
    if (voiceLabel) voiceLabel.textContent = 'جَرِّبِي مَرَّةً أُخْرَى 🎙️';

    if (voiceStarsEl) {
      voiceStarsEl.innerHTML = '';
      for (let i = 0; i < 3; i++) {
        const star = document.createElement('span');
        star.className = 'qj-v-star' + (i < stars ? ' qj-v-star--lit' : '');
        star.textContent = '★';
        voiceStarsEl.appendChild(star);
      }
    }

    if (voiceMsgEl) voiceMsgEl.textContent = `${feedback.emoji} ${feedback.msg}`;
    if (voiceHeardEl) voiceHeardEl.textContent = heard ? `سَمِعْنَا: «${heard}»` : '';

    if (voiceResult) voiceResult.hidden = false;
    if (checkActions) checkActions.hidden = false;

    playTone(stars >= 2 ? 'correct' : 'toggle');
  }

  function practiceMore() {
    if (!practiceSession) return;
    stopSpeechRecognizer();

    practiceSession.repeats = 0;
    const verseWrap = document.getElementById('qj-verse-wrap');
    const hiddenMsg = document.getElementById('qj-hidden-msg');
    const voicePanel = document.getElementById('qj-voice-panel');
    const selfCheck = document.getElementById('qj-self-check');
    const repeatBtn = document.getElementById('qj-repeat-btn');
    const hideBtn = document.getElementById('qj-hide-btn');

    if (verseWrap) verseWrap.hidden = false;
    if (hiddenMsg) hiddenMsg.hidden = true;
    if (voicePanel) voicePanel.hidden = true;
    if (selfCheck) selfCheck.hidden = true;

    if (repeatBtn) {
      repeatBtn.disabled = false;
      repeatBtn.innerHTML = '🗣️ رَدَّدْتُهَا مَرَّة (١/٣)';
    }
    if (hideBtn) hideBtn.disabled = true;

    updateRepeatDots();
  }

  function markMastered() {
    const Quran = getQuran();
    if (!Quran || !practiceSession) return;

    const surah = Quran.getSurah(practiceSession.surahId);
    if (!surah) return;

    stopSpeechRecognizer();

    const progress = getProgress();
    const mastery = Quran.normalizedMastery(progress, surah);
    const isNew = mastery[practiceSession.verseIndex] === 0;
    mastery[practiceSession.verseIndex] = 1;
    progress[surah.id] = mastery;
    saveProgress(progress);

    // Award reward in Mirna app
    if (isNew && typeof app !== 'undefined' && app.addReward) {
      app.addReward(3, 15);
    }

    playTone('correct');

    const voicePanel = document.getElementById('qj-voice-panel');
    const selfCheck = document.getElementById('qj-self-check');
    if (voicePanel) voicePanel.hidden = true;
    if (selfCheck) selfCheck.hidden = true;

    const sp = Quran.surahProgress(progress, surah.id);
    const progressBar = document.querySelector('.qj-progress');
    if (progressBar) progressBar.value = sp.mastered;

    // Surah Al-Mulk Milestone 1 Checkpoint: After verse 10 (index 9), halt to verify the first 10 Ayat
    if (surah.id === 'al-mulk' && practiceSession.verseIndex === 9) {
      fireConfetti();
      playTone('celebration');
      const nextWrap = document.getElementById('qj-next-wrap');
      if (nextWrap) {
        nextWrap.innerHTML = `
          <div class="qj-mulk-checkpoint-card">
            <div class="qj-mulk-checkpoint-crown">👑🌟</div>
            <h3>مَا شَاءَ اللَّهُ يَا مِيرْنَا!</h3>
            <h4>أَتْمَمْتِ حِفْظَ الآيَاتِ العَشْرِ الأُولَى (١ - ١٠)</h4>
            <p>الآن لِنَتَحَقَّقَ مِنْ إِتْقَانِكِ لِلْآيَاتِ الـ ١٠ الأُولَى غَيْبًا، ثُمَّ نُتَابِعُ بَعْدَهَا لِلْآيَاتِ (١١ - ٢٠)! 🕊️</p>
            <div class="qj-mulk-checkpoint-btns">
              <button type="button" class="qj-btn-primary qj-btn-pulse" onclick="QuranJourney.openChallenge('al-mulk', 0, 9)">
                🎙️ ابْدَأِي اخْتِبَارَ الآيَاتِ (١ - ١٠) غَيْبًا
              </button>
              <button type="button" class="qj-btn-secondary" onclick="QuranJourney.openSurah('al-mulk', 0)">
                🔄 مُرَاجَعَةُ الآيَاتِ العَشْر
              </button>
              <button type="button" class="qj-btn-subtle" onclick="QuranJourney.openSurah('al-mulk', 10)">
                تَابِعِي إِلَى الآيَةِ ١١ ←
              </button>
            </div>
          </div>
        `;
        nextWrap.hidden = false;
      }
      return;
    }

    const isLast = practiceSession.verseIndex >= surah.verses.length - 1;

    if (isLast) {
      const nextWrap = document.getElementById('qj-next-wrap');
      const successMsg = document.getElementById('qj-success-msg');
      const nextBtn = document.getElementById('qj-next-btn');
      const challengeBtn = document.getElementById('qj-challenge-launch');

      if (nextWrap) nextWrap.hidden = false;
      if (successMsg) {
        if (surah.id === 'al-mulk') {
          successMsg.textContent = 'مَا شَاءَ اللَّهُ تَبَارَكَ الرَّحْمَٰن! أَتْمَمْتِ حِفْظَ جَمِيعِ آيَاتِ سُورَةِ المُلْكِ (٢٠ آيَة)! 👑🌟';
        } else {
          successMsg.textContent = isNew
            ? 'مَا شَاءَ اللَّهُ! أتْمَمْتِ جَمِيعَ آيَاتِ السُّورَة وَجَمَعْتِ النُّجُوم! 🌟👑'
            : 'مَا شَاءَ اللَّهُ! رَاجَعْتِ جَمِيعَ آيَاتِ السُّورَة بِإِتْقَان.';
        }
      }
      if (nextBtn) {
        nextBtn.innerHTML = 'العَوْدَةُ لِقَائِمَةِ السُّوَر ✓';
      }
      if (challengeBtn) {
        challengeBtn.hidden = !sp.complete;
        if (surah.id === 'al-mulk') {
          challengeBtn.innerHTML = '🏆 تَحَدَّيِ السُّورَةَ كَامِلَةً غَيْبًا (٢٠ آيَة)';
          challengeBtn.onclick = () => QuranJourney.openChallenge('al-mulk', 0, 19);
        }
      }
      fireConfetti();
      playTone('celebration');
    } else {
      if (typeof app !== 'undefined' && app.showToast) {
        app.showToast(isNew ? `مَا شَاءَ اللَّهُ ★★★ الآيَةُ ${formatArabicNumber(practiceSession.verseIndex + 1)} حَفِظْتِيهَا!` : `آيَة ${formatArabicNumber(practiceSession.verseIndex + 1)} ✓`);
      }
      practiceSession.verseIndex += 1;
      renderPractice();
    }
  }

  function advanceVerse() {
    const Quran = getQuran();
    if (!Quran || !practiceSession) {
      renderLibrary();
      return;
    }

    const surah = Quran.getSurah(practiceSession.surahId);
    if (!surah) {
      renderLibrary();
      return;
    }

    if (practiceSession.verseIndex >= surah.verses.length - 1) {
      fireConfetti();
      renderLibrary();
    } else {
      practiceSession.verseIndex += 1;
      renderPractice();
    }
  }

  // ── Recording Engine ──────────────────────────────────────
  async function toggleRecording() {
    const recordBtn = document.getElementById('qj-record-btn');
    const recordStatus = document.getElementById('qj-record-status');
    const recordAudio = document.getElementById('qj-record-audio');

    if (mediaRecorder && mediaRecorder.state === 'recording') {
      if (recordBtn) recordBtn.disabled = true;
      mediaRecorder.stop();
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof window.MediaRecorder !== 'function') {
      if (recordStatus) recordStatus.textContent = 'التَّسْجِيلُ الصَّوْتِيُّ غَيْرُ مُتَاحٍ فِي هَذَا المُتَصَفِّح.';
      return;
    }

    try {
      stopAndDiscardRecording();
      if (recordBtn) recordBtn.disabled = true;
      if (recordStatus) recordStatus.textContent = 'فِي انْتِظَارِ الإِذْنِ بِالمِيكْرُوفُون…';

      recordingStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordingChunks = [];
      mediaRecorder = new window.MediaRecorder(recordingStream);

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) recordingChunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        if (recordingChunks.length > 0) {
          const blob = new Blob(recordingChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
          if (recordingUrl) URL.revokeObjectURL(recordingUrl);
          recordingUrl = URL.createObjectURL(blob);
          if (recordAudio) {
            recordAudio.src = recordingUrl;
            recordAudio.hidden = false;
          }
          if (recordStatus) recordStatus.textContent = 'اِسْتَمِعِي إِلَى تِلَاوَتِكِ الجَمِيلَة 🎧';
        }
        if (recordingStream) recordingStream.getTracks().forEach(t => t.stop());
        recordingStream = null;
        mediaRecorder = null;
        if (recordBtn) {
          recordBtn.classList.remove('is-recording');
          recordBtn.disabled = false;
          recordBtn.innerHTML = '🎙️ سَجِّلِي مَرَّةً أُخْرَى';
        }
      };

      mediaRecorder.start();
      if (recordBtn) {
        recordBtn.disabled = false;
        recordBtn.classList.add('is-recording');
        recordBtn.innerHTML = '⏹️ أَوْقِفِي التَّسْجِيل';
      }
      if (recordStatus) recordStatus.textContent = 'جَارِي التَّسْجِيل… اِقْرَئِي بِهُدُوءٍ وَتَرْتِيل 🎙️';
    } catch (e) {
      stopAndDiscardRecording();
      if (recordBtn) recordBtn.disabled = false;
      if (recordStatus) recordStatus.textContent = 'لَمْ يُسْمَحْ بِالمِيكْرُوفُون. يُمْكِنُكِ المُتَابَعَةُ دُونَ تَسْجِيل.';
    }
  }

  // ── Continuous Full Surah Player ──────────────────────────
  function stopFullSurahSequence() {
    if (fullSurahPlayback) {
      fullSurahPlayback.stopped = true;
      fullSurahPlayback = null;
    }
    if (fullSurahAudioEl) {
      fullSurahAudioEl.pause();
      fullSurahAudioEl.removeAttribute('src');
      fullSurahAudioEl.load();
    }
    const fullBtn = document.getElementById('qj-full-surah-btn');
    const fullStatus = document.getElementById('qj-full-surah-status');
    const fullVerses = document.getElementById('qj-full-verses');

    if (fullBtn) {
      fullBtn.classList.remove('is-playing');
      fullBtn.innerHTML = '🎧 اِسْمَعِي السُّورَة';
    }
    if (fullStatus) fullStatus.textContent = '';
    if (fullVerses) {
      fullVerses.querySelectorAll('.qj-full-surah-verses__row').forEach(r => r.classList.remove('is-active'));
    }
  }

  function playMulkSegment(startIdx, endIdx) {
    const Quran = getQuran();
    if (!Quran) return;
    const surah = Quran.getSurah('al-mulk');
    if (!surah) return;
    stopFullSurahSequence();
    startFullSurahSequence(surah, startIdx, endIdx);
  }

  async function startFullSurahSequence(surah, startIdx = 0, endIdx = null) {
    const Quran = getQuran();
    if (!Quran || !fullSurahAudioEl) return;

    const playId = {};
    fullSurahPlayback = { stopped: false, _id: playId };

    const fullBtn = document.getElementById('qj-full-surah-btn');
    const fullStatus = document.getElementById('qj-full-surah-status');
    const fullVerses = document.getElementById('qj-full-verses');

    if (verseAudioEl) verseAudioEl.pause();

    if (fullBtn) {
      fullBtn.classList.add('is-playing');
      fullBtn.innerHTML = '⏸️ إِيقَافٌ مُؤَقَّت';
    }

    renderFullVersesList(surah);

    let urls = quranAudioCache.get(surah.id);
    if (!urls) {
      if (fullStatus) fullStatus.textContent = 'يَتِمُّ تَحْمِيلُ التِّلَاوَة…';
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      const timeout = controller ? setTimeout(() => controller.abort(), 8000) : null;
      try {
        urls = await Quran.fetchVerseAudioUrls(surah.id, window.fetch.bind(window), controller?.signal);
        quranAudioCache.set(surah.id, urls);
      } catch (err) {
        urls = surah.verses.map((_, i) => Quran.fallbackVerseAudioUrl(surah.number, i + 1));
      } finally {
        if (timeout) clearTimeout(timeout);
      }
    }

    if (!fullSurahPlayback || fullSurahPlayback._id !== playId) return;

    const sIdx = Math.max(0, startIdx);
    const eIdx = (endIdx !== null && endIdx !== undefined) ? Math.min(endIdx, surah.verses.length - 1) : surah.verses.length - 1;

    for (let i = sIdx; i <= eIdx; i++) {
      if (!fullSurahPlayback || fullSurahPlayback._id !== playId || fullSurahPlayback.stopped) return;

      highlightFullSurahVerse(i);
      if (fullStatus) {
        fullStatus.textContent = `الآيَةُ ${formatArabicNumber(i + 1)} مِنْ ${formatArabicNumber(surah.verses.length)}`;
      }

      await new Promise(resolve => {
        fullSurahAudioEl.src = urls[i];
        fullSurahAudioEl.load();

        const onEnded = () => { cleanup(); resolve(); };
        const onError = () => { cleanup(); resolve(); };
        const cleanup = () => {
          fullSurahAudioEl.removeEventListener('ended', onEnded);
          fullSurahAudioEl.removeEventListener('error', onError);
        };

        fullSurahAudioEl.addEventListener('ended', onEnded);
        fullSurahAudioEl.addEventListener('error', onError);
        fullSurahAudioEl.play().catch(() => { cleanup(); resolve(); });
      });

      if (!fullSurahPlayback || fullSurahPlayback._id !== playId || fullSurahPlayback.stopped) return;
    }

    // Done
    if (fullSurahPlayback && fullSurahPlayback._id === playId) {
      fullSurahPlayback = null;
      if (fullBtn) {
        fullBtn.classList.remove('is-playing');
        fullBtn.innerHTML = '↻ اِسْمَعِي مَرَّةً أُخْرَى';
      }
      if (fullStatus) fullStatus.textContent = 'اِكْتَمَلَتْ تِلَاوَةُ السُّورَة كَامِلَةً بِحَمْدِ اللَّهِ ✓';
      if (fullVerses) {
        fullVerses.querySelectorAll('.qj-full-surah-verses__row').forEach(r => r.classList.remove('is-active'));
      }
    }
  }

  function renderFullVersesList(surah) {
    const fullVerses = document.getElementById('qj-full-verses');
    if (!fullVerses) return;

    const Quran = getQuran();
    fullVerses.innerHTML = `
      ${!surah.includesBasmala ? `<p class="qj-full-surah-verses__basmala">${Quran.BASMALA}</p>` : ''}
      ${surah.verses.map((v, i) => `
        <div class="qj-full-surah-verses__row" data-idx="${i}">
          <span class="qj-full-surah-verses__text">${v}</span>
          <span class="qj-full-surah-verses__num">${formatArabicNumber(i + 1)}</span>
        </div>
      `).join('')}
    `;
    fullVerses.hidden = false;
  }

  function highlightFullSurahVerse(index) {
    const fullVerses = document.getElementById('qj-full-verses');
    if (!fullVerses) return;

    const rows = fullVerses.querySelectorAll('.qj-full-surah-verses__row');
    rows.forEach((r, i) => r.classList.toggle('is-active', i === index));
    if (rows[index]) {
      rows[index].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function toggleFullSurah() {
    const Quran = getQuran();
    if (!Quran || !practiceSession) return;
    const surah = Quran.getSurah(practiceSession.surahId);
    if (!surah) return;

    if (fullSurahPlayback && !fullSurahPlayback.stopped) {
      stopFullSurahSequence();
    } else {
      stopFullSurahSequence();
      startFullSurahSequence(surah);
    }
  }

  // ── 3. Full Surah Memorization Challenge Screen ───────────
  function openChallenge(surahId = null, startIdx = 0, endIdx = null) {
    const Quran = getQuran();
    if (!Quran) return;

    const targetSurahId = surahId || (practiceSession && practiceSession.surahId);
    if (!targetSurahId) return;

    const surah = Quran.getSurah(targetSurahId);
    if (!surah) return;

    const sIdx = Math.max(0, startIdx || 0);
    const eIdx = (endIdx !== null && endIdx !== undefined)
      ? Math.min(endIdx, surah.verses.length - 1)
      : surah.verses.length - 1;

    challengeSession = {
      surahId: surah.id,
      startVerseIndex: sIdx,
      endVerseIndex: eIdx,
      verseIndex: sIdx,
      scores: [],
      isStage1: (surah.id === 'al-mulk' && eIdx === 9),
      isFull20: (surah.id === 'al-mulk' && eIdx === 19 && sIdx === 0)
    };

    renderChallenge();
  }

  function renderChallenge() {
    const Quran = getQuran();
    if (!Quran || !challengeSession) {
      renderLibrary();
      return;
    }

    currentScreen = 'challenge';
    stopAllAudio();

    const surah = Quran.getSurah(challengeSession.surahId);
    if (!surah) {
      renderLibrary();
      return;
    }

    const idx = challengeSession.verseIndex;
    const isStage1 = challengeSession.isStage1;
    const isFull20 = challengeSession.isFull20;
    const countInChallenge = challengeSession.endVerseIndex - challengeSession.startVerseIndex + 1;
    const currentStep = idx - challengeSession.startVerseIndex;

    let chipHtml = `
      <span>الآيَةُ</span>
      <span class="qj-chip-gold">${formatArabicNumber(idx + 1)}</span>
      <span>مِنْ ${formatArabicNumber(surah.verses.length)}</span>
    `;
    let headerKicker = '🏆 تَحَدِّي الحِفْظِ الغَيْبِيّ';
    let headerTitle = surah.name;

    if (isStage1) {
      chipHtml = `
        <span>تَحَقُّقُ الآيَات (١ - ١٠) • الآيَةُ</span>
        <span class="qj-chip-gold">${formatArabicNumber(idx + 1)}</span>
        <span>مِنْ ١٠</span>
      `;
      headerKicker = '🎯 مَرْحَلَةُ التَّحَقُّق (الآيَات ١ - ١٠)';
      headerTitle = 'سُورَةُ المُلْك — الآيَاتُ العَشْرُ الأُولَى';
    } else if (isFull20) {
      chipHtml = `
        <span>التَّحَدِّي الشَّامِل • الآيَةُ</span>
        <span class="qj-chip-gold">${formatArabicNumber(idx + 1)}</span>
        <span>مِنْ ٢٠</span>
      `;
      headerKicker = '👑 التَّحَدِّي الكَبِير (٢٠ آيَة كَامِلَة)';
      headerTitle = 'سُورَةُ المُلْك — السُّورَةُ كَامِلَةً غَيْبًا';
    }

    const backVerseIndex = isStage1 ? 9 : (isFull20 ? 19 : challengeSession.verseIndex);

    containerEl.innerHTML = `
      <div class="qj-screen qj-challenge-screen">
        <div class="qj-toolbar">
          <button class="qj-back-btn" onclick="QuranJourney.openSurah('${surah.id}', ${backVerseIndex})">
            <span>←</span> رُجُوع
          </button>
          <div class="qj-chip">
            ${chipHtml}
          </div>
        </div>

        <article class="qj-challenge-card">
          <div class="qj-challenge-card__header">
            <span class="qj-challenge-emoji" aria-hidden="true">${surah.emoji}</span>
            <div>
              <div class="qj-kicker">${headerKicker}</div>
              <h2 class="qj-challenge-surah-name">${headerTitle}</h2>
            </div>
          </div>

          <progress class="qj-progress" max="${countInChallenge}" value="${currentStep}"></progress>

          <div class="qj-challenge-verse-display">
            <p class="qj-challenge-verse-prompt">اِتْلِي هَذِهِ الآيَةَ مِنْ ذَاكِرَتِكِ غَيْبًا 🌟</p>
            <div class="qj-challenge-verse-badge">${formatArabicNumber(idx + 1)}</div>
          </div>

          <button class="qj-voice-btn" id="qj-ch-voice-btn" onclick="QuranJourney.runChallengeVoice()">
            <span>🎙️</span>
            <span id="qj-ch-voice-label">ابْدَأِي التِّلَاوَة</span>
          </button>

          <button type="button" class="qj-btn-parent-verify" onclick="QuranJourney.selfVerifyChallengeVerse()">
            👂 سَمَّعْتُهَا صَحِيحَةً لِأَهْلِي ✓
          </button>

          <div class="qj-voice-result" id="qj-ch-result" hidden>
            <div class="qj-voice-stars" id="qj-ch-stars"></div>
            <p class="qj-voice-msg" id="qj-ch-msg"></p>
            <p class="qj-voice-heard" id="qj-ch-heard"></p>
            <div class="qj-action-row" id="qj-ch-actions" style="margin-top:14px;">
              <button class="qj-btn-secondary" onclick="QuranJourney.retryChallengeVerse()">🔄 أُعِيدُ هَذِهِ الآيَة</button>
              <button class="qj-btn-primary" onclick="QuranJourney.advanceChallengeVerse()">التَّالِيَة ←</button>
            </div>
          </div>

          <!-- Grand Finale Overlay -->
          <div class="qj-challenge-finale" id="qj-finale" hidden>
            <div class="qj-challenge-finale__glow"></div>
            <div class="qj-challenge-finale__emoji" id="qj-finale-emoji">🌟</div>
            <h2 id="qj-finale-title">مَا شَاءَ اللَّهُ!</h2>
            <p id="qj-finale-msg"></p>
            <div class="qj-challenge-finale-stars" id="qj-finale-stars"></div>
            <div id="qj-finale-actions">
              <button class="qj-btn-primary" style="min-width:200px;" onclick="QuranJourney.renderLibrary()">
                العَوْدَةُ إِلَى السُّوَرِ 🏠
              </button>
            </div>
          </div>
        </article>
      </div>
    `;

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function selfVerifyChallengeVerse() {
    stopSpeechRecognizer();
    showChallengeResult(95, 'تِلَاوَةٌ شَفَهِيَّةٌ مَعَ الأَهْلِ ✓');
  }

  function runChallengeVoice() {
    const Quran = getQuran();
    if (!Quran || !challengeSession) return;
    const surah = Quran.getSurah(challengeSession.surahId);
    if (!surah) return;

    const voiceBtn = document.getElementById('qj-ch-voice-btn');
    const voiceLabel = document.getElementById('qj-ch-voice-label');
    const resultEl = document.getElementById('qj-ch-result');

    if (voiceBtn) {
      voiceBtn.disabled = true;
      voiceBtn.classList.add('is-listening');
    }
    if (voiceLabel) voiceLabel.textContent = 'جَارِي الاسْتِمَاع… اتْلِي الآيَة 🎙️';
    if (resultEl) resultEl.hidden = true;

    const expected = surah.verses[challengeSession.verseIndex];

    startSpeechRecognizer(
      (transcripts) => {
        const bestScore = transcripts.reduce((best, t) => Math.max(best, arabicSimilarity(expected, t)), 0);
        showChallengeResult(bestScore, transcripts[0] || '');
      },
      (err) => {
        if (voiceBtn) {
          voiceBtn.disabled = false;
          voiceBtn.classList.remove('is-listening');
        }
        if (voiceLabel) {
          voiceLabel.textContent = err === 'not-allowed'
            ? 'المِيكْرُوفُونُ غَيْرُ مَسْمُوحٍ بِه'
            : 'لَمْ نَسْمَعْ صَوْتًا — حَاوِلِي مَرَّةً أُخْرَى';
        }
      }
    );
  }

  function showChallengeResult(score, heard) {
    const Quran = getQuran();
    if (!Quran || !challengeSession) return;
    const surah = Quran.getSurah(challengeSession.surahId);
    if (!surah) return;

    const stars = scoreToStars(score);
    const feedback = starFeedback(stars);

    const voiceBtn = document.getElementById('qj-ch-voice-btn');
    const voiceLabel = document.getElementById('qj-ch-voice-label');
    const resultEl = document.getElementById('qj-ch-result');
    const starsEl = document.getElementById('qj-ch-stars');
    const msgEl = document.getElementById('qj-ch-msg');
    const heardEl = document.getElementById('qj-ch-heard');

    if (voiceBtn) {
      voiceBtn.disabled = false;
      voiceBtn.classList.remove('is-listening');
    }
    if (voiceLabel) voiceLabel.textContent = 'جَرِّبِي مَرَّةً أُخْرَى 🎙️';

    if (starsEl) {
      starsEl.innerHTML = '';
      for (let i = 0; i < 3; i++) {
        const star = document.createElement('span');
        star.className = 'qj-v-star' + (i < stars ? ' qj-v-star--lit' : '');
        star.textContent = '★';
        starsEl.appendChild(star);
      }
    }

    if (msgEl) msgEl.textContent = `${feedback.emoji} ${feedback.msg}`;
    if (heardEl) heardEl.textContent = heard ? `سَمِعْنَا: «${heard}»` : '';
    if (resultEl) resultEl.hidden = false;

    const prev = challengeSession.scores[challengeSession.verseIndex] || 0;
    challengeSession.scores[challengeSession.verseIndex] = Math.max(prev, score);

    playTone(stars >= 2 ? 'correct' : 'toggle');

    const isLast = challengeSession.verseIndex >= challengeSession.endVerseIndex;
    if (stars === 3 && isLast) {
      setTimeout(() => showChallengeFinale(), 850);
    }
  }

  function retryChallengeVerse() {
    stopSpeechRecognizer();
    renderChallenge();
  }

  function advanceChallengeVerse() {
    const Quran = getQuran();
    if (!Quran || !challengeSession) return;
    const surah = Quran.getSurah(challengeSession.surahId);
    if (!surah) return;

    stopSpeechRecognizer();

    if (challengeSession.verseIndex >= challengeSession.endVerseIndex) {
      showChallengeFinale();
    } else {
      challengeSession.verseIndex += 1;
      renderChallenge();
    }
  }

  function showChallengeFinale() {
    const Quran = getQuran();
    if (!Quran || !challengeSession) return;
    const surah = Quran.getSurah(challengeSession.surahId);
    if (!surah) return;

    stopSpeechRecognizer();

    const isStage1 = challengeSession.isStage1;
    const isFull20 = challengeSession.isFull20;
    const scores = challengeSession.scores;
    const countInChallenge = challengeSession.endVerseIndex - challengeSession.startVerseIndex + 1;
    const maxStars = countInChallenge * 3;

    let totalStars = 0;
    for (let i = challengeSession.startVerseIndex; i <= challengeSession.endVerseIndex; i++) {
      totalStars += scoreToStars(scores[i] || 0);
    }
    const pct = Math.round((totalStars / maxStars) * 100);

    const progress = getProgress();
    let emoji = '🌟';
    let title = 'مَا شَاءَ اللَّهُ!';
    let msg = `أَتْقَنْتِ التَّحَدِّي يَا مِيرْنَا!`;

    if (isStage1) {
      progress['al-mulk-stage1-verified'] = true;
      saveProgress(progress);
      emoji = '🌟👑';
      title = 'مَا شَاءَ اللَّهُ! تَحَقَّقْتِ مِنَ الآيَاتِ الـ ١٠ الأُولَى!';
      msg = 'أَتْقَنْتِ يَا مِيرْنَا تِلَاوَةَ الآيَاتِ العَشْرِ الأُولَى غَيْبًا بِإِتْقَان! الآن أَنْتِ جَاهِزَةٌ لِحِفْظِ الآيَاتِ (١١ - ٢٠).';
    } else if (isFull20) {
      progress['al-mulk-full-verified'] = true;
      saveProgress(progress);
      emoji = '👑💎🌟';
      title = 'تَهَانِينَا يَا مِيرْنَا! حَافِظَةُ سُورَةِ المُلْك (٢٠ آيَة)!';
      msg = 'مَا شَاءَ اللَّهُ تَبَارَكَ الرَّحْمَٰن! أَتْمَمْتِ حِفْظَ وَاخْتِبَارَ عِشْرِينَ آيَةً كَامِلَةً مِنْ سُورَةِ المُلْكِ غَيْبًا بِامْتِيَاز!';
    } else if (pct >= 85) {
      emoji = '👑';
      title = 'مَا شَاءَ اللَّهُ! حَافِظَةٌ مُتْقِنَة!';
      msg = `أَتْقَنْتِ ${surah.shortName} غَيْبًا بِامْتِيَاز! اللَّهُ يُبَارِكُ فِيكِ يَا مِيرْنَا.`;
    } else if (pct >= 60) {
      emoji = '⭐';
      title = 'أَحْسَنْتِ يَا بَطَلَة!';
      msg = `تِلَاوَتُكِ جَمِيلَةٌ يَا مِيرْنَا. وَاصِلِي التَّدْرِيبَ حَتَّى تَصِلِي إِلَى النُّجُومِ الكَامِلَة!`;
    } else {
      emoji = '💪';
      title = 'بِدَايَةٌ طَيِّبَة!';
      msg = `رَاجِعِي السُّورَةَ آيَةً آيَةً ثُمَّ عُودِي لِلتَّحَدِّي. أَنْتِ قَادِرَةٌ دَائِمًا!`;
    }

    const finaleEl = document.getElementById('qj-finale');
    const finaleEmoji = document.getElementById('qj-finale-emoji');
    const finaleTitle = document.getElementById('qj-finale-title');
    const finaleMsg = document.getElementById('qj-finale-msg');
    const finaleStars = document.getElementById('qj-finale-stars');
    const finaleActions = document.getElementById('qj-finale-actions');
    const chVoiceBtn = document.getElementById('qj-ch-voice-btn');
    const chResult = document.getElementById('qj-ch-result');

    if (chVoiceBtn) chVoiceBtn.hidden = true;
    if (chResult) chResult.hidden = true;

    if (finaleEmoji) finaleEmoji.textContent = emoji;
    if (finaleTitle) finaleTitle.textContent = title;
    if (finaleMsg) finaleMsg.textContent = msg;

    if (finaleStars) {
      finaleStars.innerHTML = '';
      const avgStars = Math.max(1, Math.round(totalStars / countInChallenge));
      for (let i = 0; i < 3; i++) {
        const star = document.createElement('span');
        star.className = 'qj-v-star' + (i < avgStars ? ' qj-v-star--lit' : '');
        star.textContent = '★';
        finaleStars.appendChild(star);
      }
    }

    if (finaleActions) {
      if (isStage1) {
        finaleActions.innerHTML = `
          <button type="button" class="qj-btn-primary" style="min-width:240px; margin-bottom:10px;" onclick="QuranJourney.openSurah('al-mulk', 10)">
            🚀 مُتَابَعَةُ الحِفْظِ: الآيَات (١١ - ٢٠) ←
          </button>
          <button type="button" class="qj-btn-secondary" style="min-width:200px; margin-bottom:10px;" onclick="QuranJourney.openChallenge('al-mulk', 0, 9)">
            🔄 إِعَادَةُ اخْتِبَارِ العَشْرِ الأُولَى
          </button>
          <button type="button" class="qj-btn-subtle" onclick="QuranJourney.renderLibrary()">
            🏠 العَوْدَةُ لِقَائِمَةِ السُّوَر
          </button>
        `;
      } else if (isFull20) {
        finaleActions.innerHTML = `
          <button type="button" class="qj-btn-primary" style="min-width:240px; margin-bottom:10px;" onclick="QuranJourney.renderLibrary()">
            🏆 تَهَانِينَا يَا بَطَلَة! العَوْدَةُ لِلسُّوَر 🏠
          </button>
          <button type="button" class="qj-btn-secondary" style="min-width:200px;" onclick="QuranJourney.openChallenge('al-mulk', 0, 19)">
            ↻ إِعَادَةُ التَّحَدِّي الكَامِل (٢٠ آيَة)
          </button>
        `;
      } else {
        finaleActions.innerHTML = `
          <button type="button" class="qj-btn-primary" style="min-width:200px;" onclick="QuranJourney.renderLibrary()">
            العَوْدَةُ إِلَى السُّوَرِ 🏠
          </button>
        `;
      }
    }

    if (finaleEl) finaleEl.hidden = false;
    fireConfetti();
    playTone('celebration');
  }

  // ── Public API ────────────────────────────────────────────
  function init(container, surahId = null, initialVerseIndex = null) {
    containerEl = container;
    if (surahId) {
      openSurah(surahId, initialVerseIndex);
    } else {
      renderLibrary();
    }
  }

  function cleanup() {
    stopAllAudio();
  }

  return {
    init,
    cleanup,
    renderLibrary,
    openSurah,
    selectMulkStage,
    playMulkSegment,
    selfVerifyChallengeVerse,
    toggleVerseAudio,
    confirmParentListening,
    countRepeat,
    hideVerse,
    startVoiceCheck,
    practiceMore,
    markMastered,
    advanceVerse,
    toggleRecording,
    toggleFullSurah,
    openChallenge,
    runChallengeVoice,
    retryChallengeVerse,
    advanceChallengeVerse
  };
})();
