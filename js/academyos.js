/* ==========================================================================
   Mirna Global Academy — Learning OS Shell & Workspace Controller
   (نظام أكاديمية ميرنا العالمية — الهيكل الذكي والكلّيات ومسار الصف الثالث وركن بابا)
   ========================================================================== */

const AcademyOS = (function () {
    'use strict';

    const IMMERSIVE_VIEWS = new Set([
        'view-welcome',
        'view-sentence-theater',
        'view-word-detective',
        'view-math-map',
        'view-clock-game',
        'view-geometry-atelier',
        'view-song-garden',
        'view-tunnel-breaker',
        'view-snakes-ladders',
        'view-connect4-online',
        'view-bingo-duel'
    ]);

    const VIEW_TITLES = {
        'view-home': 'يومي في الأكاديمية',
        'view-arabic-kingdom': 'مملكة لغتي الجميلة',
        'view-map': 'خريطة المستويات',
        'view-game': 'نشاط التعلّم',
        'view-listening-quiz': 'مسابقة الاستماع والقراءة',
        'view-speed-reading': 'القارئة السريعة',
        'view-dictation': 'خريطة الإملاء الذكي',
        'view-grammar': 'خريطة الجمل الذكية',
        'view-arabic-lab': 'مختبر القواعد الذكي',
        'view-arabic-rules': 'اللام الشمسية والقمرية',
        'view-past-verb': 'مغامرة الفعل الماضي',
        'view-arabic-tenses': 'رحلة الماضي والمضارع',
        'view-plural-factory': 'عصا المفرد والجمع',
        'view-plurals-game': 'المفرد والجمع',
        'view-spotlight-reader': 'قارئة الأضواء',
        'view-word-hunt': 'صيد الكلمات',
        'view-magic-board': 'السبورة السحرية',
        'view-geometry-lab': 'مملكة الهندسة السحرية',
        'view-word-problems': 'مختبر حل المسائل',
        'view-place-value': 'مملكة الخانات والقيمة المكانية',
        'view-vertical-math': 'الجمع والطرح الرأسي',
        'view-mirnas-shop': 'دُكّان ميرنا',
        'view-fraction-kitchen': 'طبّاخة الكسور',
        'view-number-cannon': 'رامية الأرقام',
        'view-number-builder': 'بنّاءة الأرقام',
        'view-bingo-duel': 'بينغو الأرقام السري أونلاين',
        'view-connect4-online': 'أربع كرات في صف أونلاين',
        'view-snakes-ladders': 'السلم والثعبان أونلاين',
        'view-tunnel-breaker': 'مغامرة نفق المكعبات المضيء',
        'view-potion-lab': 'مختبر الجرعات السحرية',
        'view-puzzle-studio': 'استوديو بازل العجائب',
        'view-magic-mosaic': 'الفسيفساء السحرية',
        'view-shape-builder': 'باني الأشكال السحري',
        'view-xo-arena': 'ساحة إكس-أو الذكية',
        'view-science-exam': 'مختبر العلوم والمغناطيس',
        'view-animal-care': 'واحة العلوم: رعاية الصغار',
        'view-english-studio': 'أبطال الإنجليزية',
        'view-french-club': 'نادي اللغة الفرنسية',
        'view-quran-journey': 'رحلة السور القصيرة',
        'view-prophet-story': 'سيرة نبينا محمد ﷺ',
        'view-quran-dictation': 'إملاء القرآن الكريم',
        'view-islamic-quiz': 'رحلة ميرنا الإيمانية',
        'view-arab-world': 'أطلس العالم العربي'
    };

    const state = {
        tab: 'today',          // 'today' | 'faculties' | 'roadmap' | 'vault' | 'planner'
        activeFaculty: null,   // null | facultyId ('arabic', 'math', ...)
        facultyTier: 'all',    // 'all' | 'flagship' | 'core' | 'exam'
        searchQuery: '',
        dadPlan: null,
        plannerSavedMsg: '',
        activeViewId: 'view-home'
    };

    function escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function ar(n) {
        return typeof AcademyCatalog !== 'undefined' ? AcademyCatalog.toArabicDigits(n) : String(n);
    }

    function getGreeting() {
        const hour = new Date().getHours();
        const name = (typeof app !== 'undefined' && app.state && app.state.userName) ? app.state.userName : 'ميرنا';
        if (hour < 12) return `صباح الخير يا ${name}`;
        if (hour < 17) return `مساء النور يا ${name}`;
        return `مساء الخير يا ${name}`;
    }

    function loadDadPlan() {
        try {
            const raw = localStorage.getItem(AcademyCatalog.DAD_PLAN_STORAGE_KEY);
            state.dadPlan = AcademyCatalog.cleanDadPlan(raw ? JSON.parse(raw) : null);
        } catch (e) {
            state.dadPlan = AcademyCatalog.cleanDadPlan(null);
        }
        return state.dadPlan;
    }

    function saveDadPlan() {
        if (!state.dadPlan) return;
        state.dadPlan.dateKey = AcademyCatalog.getTodayDateKey();
        try {
            localStorage.setItem(AcademyCatalog.DAD_PLAN_STORAGE_KEY, JSON.stringify(state.dadPlan));
        } catch (e) {}
    }

    function speakText(text) {
        try {
            if (typeof window === 'undefined' || !window.speechSynthesis) return;
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(String(text || ''));
            u.lang = 'ar-SA';
            u.rate = 0.88;
            window.speechSynthesis.speak(u);
        } catch (e) {}
    }

    /* ── NAVIGATION & VIEW STATE SYNC ────────────────────────────────────── */
    function updateChromeState() {
        const isHome = state.activeViewId === 'view-home';
        const isImmersive = IMMERSIVE_VIEWS.has(state.activeViewId);

        document.body.classList.toggle('academy-immersive', isImmersive);
        document.body.classList.toggle('in-inner-view', !isHome && !isImmersive);

        // Sync active tab highlights on Desktop Rail & Mobile Bottom Dock
        document.querySelectorAll('[data-aos-nav]').forEach(btn => {
            const target = btn.getAttribute('data-aos-nav');
            btn.classList.toggle('active', isHome && !state.searchQuery && target === state.tab);
        });

        // Update breadcrumb
        const crumbEl = document.getElementById('aos-breadcrumb');
        if (crumbEl) {
            if (!isHome) {
                const title = VIEW_TITLES[state.activeViewId] || 'قسم التعلّم';
                crumbEl.innerHTML = `<button type="button" class="aos-crumb-home" onclick="app.goHome()">أكاديمية ميرنا</button><span class="aos-crumb-sep">/</span><span class="aos-crumb-cur">${escapeHtml(title)}</span>`;
            } else if (state.searchQuery) {
                crumbEl.innerHTML = `<button type="button" class="aos-crumb-home" onclick="AcademyOS.clearSearch()">أكاديمية ميرنا</button><span class="aos-crumb-sep">/</span><span class="aos-crumb-cur">نتائج البحث</span>`;
            } else if (state.tab === 'faculties' && state.activeFaculty) {
                const fac = AcademyCatalog.getFaculty(state.activeFaculty);
                crumbEl.innerHTML = `<button type="button" class="aos-crumb-home" onclick="AcademyOS.goTab('faculties')">الكلّيات</button><span class="aos-crumb-sep">/</span><span class="aos-crumb-cur">${escapeHtml(fac ? fac.shortTitle : '')}</span>`;
            } else {
                const labels = {
                    today: 'يومي في الأكاديمية',
                    faculties: 'الكلّيات والأقسام',
                    roadmap: 'مسار الصف الثالث',
                    vault: 'خزنة الإنجازات والقصص',
                    planner: 'ركن بابا — خطة اليوم'
                };
                crumbEl.innerHTML = `<span class="aos-crumb-brand">أكاديمية ميرنا</span><span class="aos-crumb-sep">/</span><span class="aos-crumb-cur">${escapeHtml(labels[state.tab] || 'يومي في الأكاديمية')}</span>`;
            }
        }

        // Sync sidebar profile info
        if (typeof app !== 'undefined' && app.state) {
            const nameEl = document.getElementById('aos-rail-name');
            const lvlEl = document.getElementById('aos-rail-level');
            const avEl = document.getElementById('aos-rail-avatar');
            const xpFill = document.getElementById('aos-rail-xp');
            if (nameEl) nameEl.textContent = app.state.userName || 'ميرنا';
            if (lvlEl) lvlEl.textContent = `المستوى ${ar(app.state.level || 1)}`;
            if (avEl) avEl.textContent = app.state.avatar || '👧🏽';
            if (xpFill) xpFill.style.width = `${(Number(app.state.xp) || 0) % 100}%`;
        }
    }

    function onViewSwitched(viewId) {
        state.activeViewId = viewId || 'view-home';
        updateChromeState();
        if (state.activeViewId === 'view-home') {
            renderWorkspace();
        }
    }

    function goTab(tabName) {
        const valid = ['today', 'faculties', 'roadmap', 'vault', 'planner'];
        const next = valid.includes(tabName) ? tabName : 'today';
        state.tab = next;
        state.activeFaculty = null;
        state.facultyTier = 'all';
        state.searchQuery = '';
        state.plannerSavedMsg = '';
        syncSearchInput('');

        if (state.activeViewId !== 'view-home' && typeof app !== 'undefined' && typeof app.goHome === 'function') {
            app.goHome();
            return;
        }
        updateChromeState();
        renderWorkspace();
        window.scrollTo({ top: 0, behavior: 'auto' });
    }

    function openFaculty(facultyId) {
        const fac = AcademyCatalog.getFaculty(facultyId);
        if (!fac) {
            goTab('faculties');
            return;
        }
        state.tab = 'faculties';
        state.activeFaculty = fac.id;
        state.facultyTier = 'all';
        state.searchQuery = '';
        syncSearchInput('');

        if (state.activeViewId !== 'view-home' && typeof app !== 'undefined' && typeof app.goHome === 'function') {
            app.goHome();
            return;
        }
        updateChromeState();
        renderWorkspace();
        window.scrollTo({ top: 0, behavior: 'auto' });
    }

    function setFacultyTier(tier) {
        state.facultyTier = tier || 'all';
        renderWorkspace();
    }

    function syncSearchInput(val) {
        const inp = document.getElementById('home-search-input');
        const clearBtn = document.getElementById('home-search-clear');
        if (inp && inp.value !== val) inp.value = val;
        if (clearBtn) clearBtn.classList.toggle('hidden', !val || !String(val).trim());
    }

    function search(rawQuery) {
        const q = String(rawQuery || '').trim();
        state.searchQuery = q;
        const clearBtn = document.getElementById('home-search-clear');
        if (clearBtn) clearBtn.classList.toggle('hidden', q.length === 0);

        if (q.length > 0 && state.activeViewId !== 'view-home' && typeof app !== 'undefined' && typeof app.goHome === 'function') {
            app.goHome();
            return;
        }
        updateChromeState();
        renderWorkspace();
    }

    function clearSearch() {
        state.searchQuery = '';
        syncSearchInput('');
        updateChromeState();
        renderWorkspace();
    }

    function launchCourse(courseId) {
        const course = AcademyCatalog.getCourse(courseId);
        if (!course || typeof app === 'undefined') return;
        markDailyTaskDone(course.id);
        const fn = app[course.launch.fn];
        if (typeof fn !== 'function') return;
        const invoke = () => fn.apply(app, course.launch.args || []);
        if (app._modulesReady === false && typeof document !== 'undefined' && document.readyState !== 'complete') {
            app._pendingLaunch = invoke;
            return;
        }
        invoke();
    }

    function markDailyTaskDone(courseId) {
        if (!state.dadPlan) loadDadPlan();
        if (!courseId || !state.dadPlan) return;
        if (state.dadPlan.courseIds.includes(courseId) && !state.dadPlan.completedIds.includes(courseId)) {
            state.dadPlan.completedIds.push(courseId);
            saveDadPlan();
        }
    }

    function onActivityPlayed(gameKey) {
        if (!gameKey) return;
        markDailyTaskDone(gameKey);
        // Also map umbrella studio keys (e.g., englishStudio -> english_mnahel)
        if (gameKey === 'englishStudio') markDailyTaskDone('english_mnahel');
    }

    /* ── DAD PLANNER ACTIONS ─────────────────────────────────────────────── */
    function applyPreset(presetId) {
        const preset = AcademyCatalog.DAD_PLAN_PRESETS.find(p => p.id === presetId);
        if (!preset) return;
        if (!state.dadPlan) loadDadPlan();
        state.dadPlan.courseIds = preset.courseIds.slice();
        state.dadPlan.completedIds = state.dadPlan.completedIds.filter(id => preset.courseIds.includes(id));
        state.dadPlan.note = preset.note;
        saveDadPlan();
        state.plannerSavedMsg = `تم تفعيل «${preset.title}» وظهرت فوراً في صفحة ميرنا الرئيسية!`;
        if (typeof Utils !== 'undefined' && typeof Utils.showToast === 'function') {
            Utils.showToast(`✅ تم تحديث خطة اليوم: ${preset.title}`, 'success');
        }
        renderWorkspace();
    }

    function togglePlanCourse(courseId) {
        if (!state.dadPlan) loadDadPlan();
        const ids = state.dadPlan.courseIds.slice();
        const idx = ids.indexOf(courseId);
        if (idx >= 0) {
            if (ids.length <= 1) {
                state.plannerSavedMsg = 'يجب إبقاء مهمة واحدة على الأقل في خطة اليوم.';
                renderWorkspace();
                return;
            }
            ids.splice(idx, 1);
            state.dadPlan.completedIds = state.dadPlan.completedIds.filter(x => x !== courseId);
        } else {
            if (ids.length >= 5) {
                state.plannerSavedMsg = 'الحد الأقصى ٥ مهام يومياً حتى تبقى الدراسة هادئة وممتعة لميرنا.';
                renderWorkspace();
                return;
            }
            ids.push(courseId);
        }
        state.dadPlan.courseIds = ids;
        saveDadPlan();
        state.plannerSavedMsg = 'تم حفظ تعديل مهام اليوم تلقائياً.';
        renderWorkspace();
    }

    function saveDadNote() {
        if (!state.dadPlan) loadDadPlan();
        const inp = document.getElementById('aos-dad-note-input');
        if (!inp) return;
        state.dadPlan.note = inp.value.trim().slice(0, 180);
        saveDadPlan();
        state.plannerSavedMsg = 'تم حفظ رسالة بابا وستظهر لميرنا في الصفحة الرئيسية!';
        renderWorkspace();
    }

    function resetTodayCheckmarks() {
        if (!state.dadPlan) loadDadPlan();
        state.dadPlan.completedIds = [];
        saveDadPlan();
        state.plannerSavedMsg = 'تم تصفير علامات إنجاز مهام اليوم للبدء من جديد.';
        renderWorkspace();
    }

    /* ── SHARED COMPONENT RENDERERS ──────────────────────────────────────── */
    function renderCourseCard(course, opts = {}) {
        const fac = AcademyCatalog.getFaculty(course.faculty);
        const showFacultyChip = Boolean(opts.showFacultyChip);
        const done = Boolean(opts.done);
        const accent = fac ? fac.accent : '#059669';
        const accentSoft = fac ? fac.accentSoft : '#ECFDF5';
        const accentInk = fac ? fac.accentInk : '#047857';
        const grad = fac ? fac.heroGradient : 'linear-gradient(135deg, #047857, #14B8A6)';

        return `
            <button type="button" class="aos-course-card ${course.tier === 'flagship' ? 'is-flagship' : ''} ${done ? 'is-done' : ''}"
                style="--fac-accent:${accent};--fac-soft:${accentSoft};--fac-ink:${accentInk};--fac-grad:${grad};"
                data-aos-action="launch" data-aos-id="${escapeHtml(course.id)}">
                <div class="aos-course-top">
                    <span class="aos-course-icon" aria-hidden="true">${course.icon}</span>
                    <div class="aos-course-badges">
                        ${done ? `<span class="aos-badge is-done">✓ أُنجِزت اليوم</span>` : ''}
                        ${showFacultyChip && fac ? `<span class="aos-badge is-fac">${escapeHtml(fac.shortTitle)}</span>` : ''}
                        <span class="aos-badge">${escapeHtml(course.tag)}</span>
                    </div>
                </div>
                <h3 class="aos-course-title">${escapeHtml(course.title)}</h3>
                <p class="aos-course-desc">${escapeHtml(course.subtitle)}</p>
                <div class="aos-course-foot">
                    <span class="aos-course-meta">⏱️ ${escapeHtml(course.duration)}</span>
                    <span class="aos-course-cta">${done ? 'إعادة التمرين ←' : 'ابدئي الآن ←'}</span>
                </div>
            </button>`;
    }

    /* ── WORKSPACE 1: TODAY (يومي في الأكاديمية) ─────────────────────────── */
    function renderTodayWorkspace() {
        const plan = state.dadPlan || loadDadPlan();
        const missionCourses = plan.courseIds.map(id => AcademyCatalog.getCourse(id)).filter(Boolean);
        const doneCount = plan.completedIds.length;
        const totalMissions = missionCourses.length;
        const missionPct = totalMissions ? Math.round((doneCount / totalMissions) * 100) : 0;

        const lp = (typeof app !== 'undefined' && app.state) ? app.state.lastPlayedGame : null;
        const dc = (typeof app !== 'undefined' && app.state) ? app.state.dailyChallenge : null;
        const dcCfg = (dc && typeof app !== 'undefined' && app.GAME_CONFIGS)
            ? app.GAME_CONFIGS.find(g => g.key === dc.gameKey)
            : null;

        const facultiesHtml = AcademyCatalog.FACULTIES.map(fac => {
            const count = AcademyCatalog.getFacultyCourses(fac.id).length;
            return `
                <button type="button" class="aos-faculty-portal"
                    style="--fac-accent:${fac.accent};--fac-soft:${fac.accentSoft};--fac-ink:${fac.accentInk};--fac-grad:${fac.heroGradient};"
                    data-aos-action="open-faculty" data-aos-id="${fac.id}">
                    <div class="aos-portal-head">
                        <span class="aos-portal-icon" aria-hidden="true">${fac.icon}</span>
                        <span class="aos-portal-count">${ar(count)} مغامرات</span>
                    </div>
                    <h3 class="aos-portal-title">${escapeHtml(fac.title)}</h3>
                    <p class="aos-portal-focus">${escapeHtml(fac.focusLine)}</p>
                    <span class="aos-portal-cta">ادخلي الكلّية ←</span>
                </button>`;
        }).join('');

        return `
            <!-- 1. Radiant Global Academy Hero Spread -->
            <section class="aos-hero" aria-label="ترحيب أكاديمية ميرنا العالمية">
                <div class="aos-hero-content">
                    <div class="aos-hero-eyebrow">🎓 أكاديمية ميرنا العالمية • الصف الثالث الاستكشافي</div>
                    <h1 class="aos-hero-title">${escapeHtml(getGreeting())}</h1>
                    <p class="aos-hero-lead">
                        بيئة تعليمية مشرقة وذكية تجمع كلّيات العربية والرياضيات والعلوم واللغات والقرآن — اختاري مهمة اليوم أو ادخلي إحدى الكلّيات الثماني.
                    </p>

                    <div class="aos-hero-progress">
                        <div class="aos-hero-progress-meta">
                            <span>إنجاز خطة اليوم</span>
                            <strong>${ar(doneCount)} مِنْ ${ar(totalMissions)} مهام</strong>
                        </div>
                        <div class="aos-progress-track">
                            <div class="aos-progress-fill" style="width:${missionPct}%;"></div>
                        </div>
                    </div>

                    <div class="aos-hero-actions">
                        <button type="button" id="continue-banner" class="aos-resume-btn ${lp ? '' : 'hidden'}">
                            <span class="aos-resume-ico" id="continue-game-icon">${lp ? escapeHtml(lp.icon || '🎮') : '🎮'}</span>
                            <span class="aos-resume-txt">
                                <small>تابعي من حيث توقفتِ</small>
                                <strong id="continue-game-name">${lp ? escapeHtml(lp.label) : 'المغامرة السابقة'}</strong>
                            </span>
                            <span class="aos-resume-arrow">←</span>
                        </button>
                        <button type="button" class="aos-primary-cta" data-aos-action="go-tab" data-aos-id="roadmap">
                            <span>🗺️ مسار الصف الثالث</span>
                        </button>
                        <button type="button" class="aos-secondary-cta" data-aos-action="go-tab" data-aos-id="faculties">
                            <span>🏛️ تصفّح الكلّيات الثماني</span>
                        </button>
                    </div>
                </div>

                <div class="aos-hero-artwork">
                    <picture>
                        <source srcset="images/academy_hero_campus.webp?v=20261216pwa1" type="image/webp">
                        <img src="images/academy_hero_campus.jpg?v=20261215vibrant1"
                            width="960" height="540"
                            fetchpriority="high" decoding="sync" loading="eager"
                            alt="حرم أكاديمية ميرنا العالمية المضيء بالسماء الزرقاء والكتب والكرة الأرضية والأوريغامي">
                    </picture>
                </div>
            </section>

            <!-- 2. Today's Focused Missions (from Dad's Planner) -->
            <section class="aos-section" aria-label="مهام اليوم">
                <div class="aos-section-head">
                    <div>
                        <h2 class="aos-section-title">خطة اليوم لميرنا</h2>
                        <p class="aos-section-sub">مهام مختارة بعناية لتركيز هادئ بلا تشتّت</p>
                    </div>
                    <button type="button" class="aos-text-btn" data-aos-action="go-tab" data-aos-id="planner">
                        👨‍👧 تعديل خطة اليوم
                    </button>
                </div>

                ${plan.note ? `
                    <div class="aos-dad-note-bar">
                        <span class="aos-dad-note-ico" aria-hidden="true">💌</span>
                        <div class="aos-dad-note-text"><strong>رسالة بابا اليوم:</strong> ${escapeHtml(plan.note)}</div>
                    </div>` : ''}

                <div class="aos-course-grid is-missions">
                    ${missionCourses.map(c => renderCourseCard(c, {
                        showFacultyChip: true,
                        done: plan.completedIds.includes(c.id)
                    })).join('')}
                </div>
            </section>

            <!-- 3. Daily Challenge (2x Stars Ribbon) -->
            <section class="aos-daily-strip" id="daily-challenge-card" role="button" tabindex="0">
                <div class="aos-daily-left">
                    <span class="aos-daily-ico" id="dc-game-icon">${dcCfg ? escapeHtml(dcCfg.icon) : '🎯'}</span>
                    <div>
                        <div class="aos-daily-kicker">تحدي اليوم الإضافي • مكافأة مضاعفة</div>
                        <div class="aos-daily-name" id="dc-game-name">${dcCfg ? escapeHtml(dcCfg.label) : 'جارٍ التحميل...'}</div>
                    </div>
                </div>
                <div class="aos-daily-status ${dc && dc.completed ? 'is-done' : ''}" id="dc-status">
                    ${dc && dc.completed ? '✓ أُنجز التحدي اليوم' : 'مكافأة ×٢ نجوم ←'}
                </div>
            </section>

            <!-- 4. The 8 Grand Academy Faculties (Clean Portals — Zero 45-Card Wall!) -->
            <section class="aos-section" aria-label="الكلّيات الثماني">
                <div class="aos-section-head">
                    <div>
                        <h2 class="aos-section-title">كلّيات الأكاديمية الثماني</h2>
                        <p class="aos-section-sub">اضغطي على أي كلّية للدخول إلى قاعتها الداخلية واستكشاف جميع مغامراتها</p>
                    </div>
                    <span class="aos-count-meta">${ar(AcademyCatalog.COURSES.length)} مغامرة تعليمية</span>
                </div>
                <div class="aos-faculties-grid">
                    ${facultiesHtml}
                </div>
            </section>`;
    }

    /* ── WORKSPACE 2: FACULTIES DIRECTORY & DEDICATED FACULTY INTERIOR ───── */
    function renderFacultiesWorkspace() {
        if (!state.activeFaculty) {
            const cards = AcademyCatalog.FACULTIES.map(fac => {
                const courses = AcademyCatalog.getFacultyCourses(fac.id);
                const topTitles = courses.slice(0, 3).map(c => c.title);
                return `
                    <button type="button" class="aos-faculty-dir-card"
                        style="--fac-accent:${fac.accent};--fac-soft:${fac.accentSoft};--fac-ink:${fac.accentInk};--fac-grad:${fac.heroGradient};"
                        data-aos-action="open-faculty" data-aos-id="${fac.id}">
                        <div class="aos-dir-top">
                            <span class="aos-portal-icon" aria-hidden="true">${fac.icon}</span>
                            <span class="aos-portal-count">${ar(courses.length)} مغامرات</span>
                        </div>
                        <h3 class="aos-dir-title">${escapeHtml(fac.title)}</h3>
                        <p class="aos-dir-sub">${escapeHtml(fac.subtitle)}</p>
                        <ul class="aos-dir-preview">
                            ${topTitles.map(t => `<li>${escapeHtml(t)}</li>`).join('')}
                        </ul>
                        <span class="aos-portal-cta">افتحي قاعة الكلّية ←</span>
                    </button>`;
            }).join('');

            return `
                <section class="aos-section">
                    <div class="aos-page-banner">
                        <div>
                            <div class="aos-hero-eyebrow">دليل الكلّيات والأقسام</div>
                            <h1 class="aos-page-title">كلّيات أكاديمية ميرنا الثماني</h1>
                            <p class="aos-section-sub">كل كلّية لها قاعتها المشرقة المصنّفة بوضوح حسب المستوى والاختبارات.</p>
                        </div>
                        <span class="aos-stat-chip">${ar(AcademyCatalog.COURSES.length)} نشاطاً تفاعلياً</span>
                    </div>
                    <div class="aos-faculty-dir-grid">${cards}</div>
                </section>`;
        }

        // Dedicated Bespoke Faculty Interior Page!
        const fac = AcademyCatalog.getFaculty(state.activeFaculty);
        const allFacCourses = AcademyCatalog.getFacultyCourses(fac.id, 'all');
        const filtered = AcademyCatalog.getFacultyCourses(fac.id, state.facultyTier);
        const plan = state.dadPlan || loadDadPlan();

        const tiers = [
            { id: 'all', label: `الكل (${ar(allFacCourses.length)})`, count: allFacCourses.length },
            { id: 'flagship', label: 'المسارات المميزة', count: allFacCourses.filter(c => c.tier === 'flagship').length },
            { id: 'core', label: 'التمارين والمهارات', count: allFacCourses.filter(c => c.tier === 'core').length },
            { id: 'exam', label: 'الاختبارات والمراجعة', count: allFacCourses.filter(c => c.tier === 'exam').length }
        ].filter(t => t.id === 'all' || t.count > 0);

        const switcher = AcademyCatalog.FACULTIES.map(f => `
            <button type="button" class="aos-fac-switch-pill ${f.id === fac.id ? 'active' : ''}"
                style="--fac-accent:${f.accent};--fac-soft:${f.accentSoft};--fac-ink:${f.accentInk};"
                data-aos-action="open-faculty" data-aos-id="${f.id}">
                <span>${f.icon}</span><span>${escapeHtml(f.shortTitle)}</span>
            </button>`).join('');

        return `
            <section class="aos-faculty-interior" data-faculty-view="${fac.id}">
                <div class="aos-faculty-masthead" style="background:${fac.heroGradient};">
                    <div class="aos-masthead-top">
                        <button type="button" class="aos-masthead-back" data-aos-action="go-tab" data-aos-id="faculties">
                            ↩️ جميع الكلّيات
                        </button>
                        <span class="aos-masthead-badge">${escapeHtml(fac.badge)} • ${ar(allFacCourses.length)} مغامرات</span>
                    </div>
                    <div class="aos-masthead-body">
                        <div class="aos-masthead-icon" aria-hidden="true">${fac.icon}</div>
                        <div>
                            <h1 class="aos-masthead-title">${escapeHtml(fac.title)}</h1>
                            <p class="aos-masthead-desc">${escapeHtml(fac.subtitle)}</p>
                        </div>
                    </div>
                </div>

                <nav class="aos-fac-switcher" aria-label="التبديل السريع بين الكلّيات">
                    ${switcher}
                </nav>

                ${tiers.length > 2 ? `
                    <div class="aos-tier-tabs" role="tablist">
                        ${tiers.map(t => `
                            <button type="button" class="aos-tier-tab ${state.facultyTier === t.id ? 'active' : ''}"
                                data-aos-action="faculty-tier" data-aos-id="${t.id}">
                                ${escapeHtml(t.label)}
                            </button>`).join('')}
                    </div>` : ''}

                <div class="aos-course-grid">
                    ${filtered.map(c => renderCourseCard(c, {
                        done: plan.completedIds.includes(c.id)
                    })).join('')}
                </div>
            </section>`;
    }

    /* ── WORKSPACE 3: GRADE-3 MASTERY ROADMAP (مسار الصف الثالث) ─────────── */
    function renderRoadmapWorkspace() {
        const metrics = AcademyCatalog.computeLiveAcademyMetrics();
        const avgPct = Math.round(
            AcademyCatalog.ROADMAP_STAGES.reduce((acc, st) => acc + ((metrics.stageProgress[st.courseId]?.pct) || 0), 0) /
            AcademyCatalog.ROADMAP_STAGES.length
        );

        const rows = AcademyCatalog.ROADMAP_STAGES.map(st => {
            const fac = AcademyCatalog.getFaculty(st.faculty);
            const prog = metrics.stageProgress[st.courseId] || { pct: 0, badge: 'جاهز للبداية' };
            return `
                <article class="aos-roadmap-card" style="--fac-accent:${fac ? fac.accent : '#059669'};--fac-soft:${fac ? fac.accentSoft : '#ECFDF5'};--fac-ink:${fac ? fac.accentInk : '#047857'};--fac-grad:${fac ? fac.heroGradient : 'linear-gradient(135deg, #047857, #14B8A6)'};">
                    <div class="aos-rm-step">${ar(st.step)}</div>
                    <div class="aos-rm-icon" aria-hidden="true">${st.icon}</div>
                    <div class="aos-rm-body">
                        <div class="aos-rm-meta">
                            <span class="aos-badge is-fac">${escapeHtml(fac ? fac.shortTitle : '')}</span>
                            <span class="aos-rm-status">${escapeHtml(prog.badge)}</span>
                        </div>
                        <h3 class="aos-rm-title">${escapeHtml(st.title)}</h3>
                        <p class="aos-rm-goal">${escapeHtml(st.goal)}</p>
                        <div class="aos-rm-bar-row">
                            <div class="aos-progress-track">
                                <div class="aos-progress-fill" style="width:${prog.pct}%;background:${fac ? fac.heroGradient : 'linear-gradient(90deg, #059669, #10b981)'};"></div>
                            </div>
                            <span class="aos-rm-pct">${ar(prog.pct)}٪</span>
                        </div>
                    </div>
                    <button type="button" class="aos-rm-btn" data-aos-action="launch" data-aos-id="${st.courseId}">
                        ${prog.pct > 0 ? 'تابعي ←' : 'ابدئي ←'}
                    </button>
                </article>`;
        }).join('');

        return `
            <section class="aos-section">
                <div class="aos-page-banner">
                    <div>
                        <div class="aos-hero-eyebrow">خارطة التمكّن والاحتراف</div>
                        <h1 class="aos-page-title">مسار الصف الثالث الاستكشافي</h1>
                        <p class="aos-section-sub">أهم ٦ مسارات تأسيسية لبناء ثقة ميرنا في العربية والرياضيات والهندسة والقرآن — مع قراءة حيّة لتقدّمكِ الحقيقي.</p>
                    </div>
                    <div class="aos-roadmap-overall">
                        <strong>${ar(avgPct)}٪</strong>
                        <small>إجمالي إتقان المسار</small>
                    </div>
                </div>
                <div class="aos-roadmap-list">${rows}</div>
            </section>`;
    }

    /* ── WORKSPACE 4: ACHIEVEMENT VAULT & STORYBOOK (خزنة الإنجازات والقصص) */
    function renderVaultWorkspace() {
        const metrics = AcademyCatalog.computeLiveAcademyMetrics();
        const st = (typeof app !== 'undefined' && app.state) ? app.state : { stars: 0, level: 1, streak: 0, xp: 0, achievements: {} };

        const achList = [
            { key: 'first_star',  icon: '🌟', label: 'أول نجمة' },
            { key: 'streak3',     icon: '🔥', label: '٣ أيام متتالية' },
            { key: 'streak7',     icon: '💫', label: '٧ أيام متتالية' },
            { key: 'stars50',     icon: '💎', label: '٥٠ نجمة' },
            { key: 'stars100',    icon: '👑', label: '١٠٠ نجمة' },
            { key: 'level5',      icon: '⚡', label: 'المستوى ٥' },
            { key: 'level10',     icon: '🏆', label: 'المستوى ١٠' },
            { key: 'hunterFound', icon: '🔍', label: 'صيّادة الكلمات' }
        ];

        const diplomasHtml = metrics.diplomas.map(d => `
            <div class="aos-diploma-card ${d.earned ? 'is-earned' : ''}">
                <div class="aos-diploma-ico">${d.icon}</div>
                <div class="aos-diploma-body">
                    <h3>${escapeHtml(d.title)}</h3>
                    <span class="aos-diploma-status">${escapeHtml(d.status)}</span>
                </div>
                <button type="button" class="aos-text-btn" data-aos-action="launch" data-aos-id="${d.courseId}">
                    ${d.earned ? 'عرض ←' : 'أكمليها ←'}
                </button>
            </div>`).join('');

        const storiesHtml = metrics.authoredStories.length
            ? `<div class="aos-stories-grid">
                ${metrics.authoredStories.map(story => `
                    <div class="aos-story-card">
                        <span class="aos-story-txt">${escapeHtml(story.icons || '📖')} ${escapeHtml(story.sentence)}</span>
                        <button type="button" class="aos-ear-btn" data-aos-action="speak" data-aos-text="${escapeHtml(story.sentence)}" aria-label="استمعي للجملة">🔊</button>
                    </div>`).join('')}
               </div>`
            : `<div class="aos-empty-card">
                <div style="font-size:2.2rem;">📖</div>
                <h3>كتاب قصص ميرنا بانتظار أول جملة!</h3>
                <p>ادخلي مسرح المخرجة ميرنا (المستوى الرابع ← التأليف الحر) لتألّفي جملكِ وتحفظيها هنا.</p>
                <button type="button" class="aos-primary-cta" data-aos-action="launch" data-aos-id="sentenceTheater">🎭 افتحي مسرح المخرجة ميرنا</button>
               </div>`;

        return `
            <section class="aos-section">
                <div class="aos-page-banner">
                    <div>
                        <div class="aos-hero-eyebrow">ملف الإنجازات والشهادات</div>
                        <h1 class="aos-page-title">خزنة إنجازات وقصص ميرنا</h1>
                        <p class="aos-section-sub">كل نجومكِ، شهاداتكِ الرسمية، وجملكِ المؤلَّفة محفوظة في مكان واحد أنيق.</p>
                    </div>
                </div>

                <div class="aos-stats-row">
                    <div class="aos-stat-box"><span>⭐</span><strong>${ar(st.stars || 0)}</strong><small>إجمالي النجوم</small></div>
                    <div class="aos-stat-box"><span>🎯</span><strong>${ar(st.level || 1)}</strong><small>المستوى الحالي</small></div>
                    <div class="aos-stat-box"><span>🔥</span><strong>${ar(st.streak || 0)}</strong><small>أيام متتالية</small></div>
                    <div class="aos-stat-box"><span>📜</span><strong>${ar(metrics.earnedDiplomasCount)} / ٤</strong><small>شهادات محقّقة</small></div>
                </div>

                <div class="aos-subblock">
                    <h2 class="aos-section-title">📜 شهادات ودبلومات الأكاديمية</h2>
                    <div class="aos-diploma-grid">${diplomasHtml}</div>
                </div>

                <div class="aos-subblock">
                    <h2 class="aos-section-title">🏅 أوسمة ميرنا</h2>
                    <div class="aos-ach-grid">
                        ${achList.map(a => {
                            const unlocked = Boolean(st.achievements && st.achievements[a.key]);
                            return `<div class="aos-ach-item ${unlocked ? 'unlocked' : 'locked'}"><span>${a.icon}</span><strong>${a.label}</strong></div>`;
                        }).join('')}
                    </div>
                </div>

                <div class="aos-subblock">
                    <h2 class="aos-section-title">📖 كتاب قصص ميرنا (${ar(metrics.authoredStories.length)})</h2>
                    ${storiesHtml}
                </div>
            </section>`;
    }

    /* ── WORKSPACE 5: DAD'S DAILY PLANNER (ركن بابا — خطة اليوم) ─────────── */
    function renderPlannerWorkspace() {
        const plan = state.dadPlan || loadDadPlan();
        const selected = new Set(plan.courseIds);

        const presetsHtml = AcademyCatalog.DAD_PLAN_PRESETS.map(p => `
            <button type="button" class="aos-preset-card" data-aos-action="apply-preset" data-aos-id="${p.id}">
                <span class="aos-preset-ico">${p.icon}</span>
                <h3>${escapeHtml(p.title)}</h3>
                <p>${escapeHtml(p.desc)}</p>
            </button>`).join('');

        const groupsHtml = AcademyCatalog.FACULTIES.map(fac => {
            const courses = AcademyCatalog.getFacultyCourses(fac.id);
            return `
                <div class="aos-planner-group">
                    <h3 class="aos-planner-group-title" style="color:${fac.accentInk};">${fac.icon} ${escapeHtml(fac.title)}</h3>
                    <div class="aos-planner-chips">
                        ${courses.map(c => `
                            <button type="button" class="aos-plan-chip ${selected.has(c.id) ? 'selected' : ''}"
                                data-aos-action="toggle-plan" data-aos-id="${c.id}">
                                <span>${selected.has(c.id) ? '✓' : '+'}</span>
                                <span>${c.icon} ${escapeHtml(c.title)}</span>
                            </button>`).join('')}
                    </div>
                </div>`;
        }).join('');

        return `
            <section class="aos-section">
                <div class="aos-page-banner">
                    <div>
                        <div class="aos-hero-eyebrow">لوحة ولي الأمر</div>
                        <h1 class="aos-page-title">ركن بابا — مخطّط يوم ميرنا</h1>
                        <p class="aos-section-sub">اختر باقة جاهزة بضغطة واحدة أو حدّد من ١ إلى ٥ مهام لليوم، واكتب لميرنا رسالة تشجيعية تظهر فور فتح التطبيق.</p>
                    </div>
                    <span class="aos-stat-chip">المختار اليوم: ${ar(plan.courseIds.length)} / ٥</span>
                </div>

                ${state.plannerSavedMsg ? `<div class="aos-toast-inline">✅ ${escapeHtml(state.plannerSavedMsg)}</div>` : ''}

                <div class="aos-subblock">
                    <h2 class="aos-section-title">⚡ باقات يومية جاهزة (ضغطة واحدة)</h2>
                    <div class="aos-presets-grid">${presetsHtml}</div>
                </div>

                <div class="aos-subblock">
                    <h2 class="aos-section-title">💌 رسالة تشجيعية لميرنا في الصفحة الرئيسية</h2>
                    <div class="aos-note-editor">
                        <input type="text" id="aos-dad-note-input" class="aos-text-input" maxlength="180"
                            value="${escapeHtml(plan.note)}" placeholder="اكتب رسالة جميلة لميرنا تظهر في أعلى يومها...">
                        <button type="button" class="aos-primary-cta" data-aos-action="save-note">حفظ الرسالة</button>
                    </div>
                </div>

                <div class="aos-subblock">
                    <div class="aos-section-head">
                        <h2 class="aos-section-title">🎯 تخصيص مهام اليوم يدوياً</h2>
                        <div class="aos-inline-actions">
                            <button type="button" class="aos-text-btn" data-aos-action="reset-today">🔄 تصفير إنجاز اليوم</button>
                            <button type="button" class="aos-primary-cta" data-aos-action="go-tab" data-aos-id="today">عرض صفحة ميرنا ←</button>
                        </div>
                    </div>
                    <div class="aos-planner-groups">${groupsHtml}</div>
                </div>

                <div class="aos-pwa-planner-card">
                    <div class="aos-pwa-planner-info">
                        <img src="icons/icon-192.png" alt="أيقونة تطبيق أكاديمية ميرنا" width="52" height="52" class="aos-pwa-planner-ico">
                        <div>
                            <strong>📲 تطبيق أكاديمية ميرنا (PWA سريع وبدون إنترنت)</strong>
                            <p id="aos-pwa-planner-status">${escapeHtml(typeof AcademyPWA !== 'undefined' ? AcademyPWA.getPlannerStatusText() : 'فعّلي التثبيت كتطبيق على التابلت أو الجوال للفتح الفوري بضغطة واحدة.')}</p>
                        </div>
                    </div>
                    <div class="aos-inline-actions">
                        <button type="button" class="aos-primary-cta ${typeof AcademyPWA !== 'undefined' && AcademyPWA.getState().isStandalone ? 'hidden' : ''}" data-aos-action="pwa-install" data-pwa-install="planner">
                            📲 تثبيت كتطبيق
                        </button>
                        <button type="button" id="aos-pwa-warm-btn" class="aos-text-btn" data-aos-action="pwa-warm">
                            ${typeof AcademyPWA !== 'undefined' && AcademyPWA.getState().offlineReady ? '✅ الأكاديمية جاهزة بدون إنترنت (تحديث)' : '⚡ تجهيز كل المغامرات للعمل بدون إنترنت'}
                        </button>
                    </div>
                </div>

                <div class="aos-danger-zone">
                    <div>
                        <strong>إعادة ضبط جميع المستويات والنجوم</strong>
                        <p>يمسح تقدم المستويات والنجوم المحفوظة على هذا الجهاز بالكامل.</p>
                    </div>
                    <button type="button" class="danger-btn" onclick="app.resetProgress()">🔄 إعادة ضبط المستويات</button>
                </div>
            </section>`;
    }

    /* ── INSTANT GLOBAL SEARCH RESULTS VIEW ──────────────────────────────── */
    function renderSearchWorkspace() {
        const matches = AcademyCatalog.searchCourses(state.searchQuery);
        const plan = state.dadPlan || loadDadPlan();

        if (matches.length === 0) {
            return `
                <section class="aos-section">
                    <div id="home-search-empty" class="aos-empty-card" role="status">
                        <div style="font-size:2.6rem;">🦉</div>
                        <h3>لم نجد مغامرة مطابقة لـ «${escapeHtml(state.searchQuery)}»</h3>
                        <p>جرّبي كلمة أقصر مثل: هندسة، ضرب، ساعة، جملة، قرآن، إملاء، أو English.</p>
                        <button type="button" class="aos-primary-cta" data-aos-action="clear-search">↩️ العودة إلى يومي في الأكاديمية</button>
                    </div>
                </section>`;
        }

        return `
            <section class="aos-section">
                <div class="aos-section-head">
                    <div>
                        <h2 class="aos-section-title">نتائج البحث عن «${escapeHtml(state.searchQuery)}»</h2>
                        <p class="aos-section-sub">تم العثور على ${ar(matches.length)} مغامرة عبر كلّيات الأكاديمية</p>
                    </div>
                    <button type="button" class="aos-text-btn" data-aos-action="clear-search">✕ مسح البحث</button>
                </div>
                <div class="aos-course-grid">
                    ${matches.map(c => renderCourseCard(c, {
                        showFacultyChip: true,
                        done: plan.completedIds.includes(c.id)
                    })).join('')}
                </div>
            </section>`;
    }

    function renderWorkspace() {
        const root = document.getElementById('academy-workspace');
        if (!root || typeof AcademyCatalog === 'undefined') return;
        if (!state.dadPlan) loadDadPlan();

        let html = '';
        if (state.searchQuery) {
            html = renderSearchWorkspace();
        } else if (state.tab === 'faculties') {
            html = renderFacultiesWorkspace();
        } else if (state.tab === 'roadmap') {
            html = renderRoadmapWorkspace();
        } else if (state.tab === 'vault') {
            html = renderVaultWorkspace();
        } else if (state.tab === 'planner') {
            html = renderPlannerWorkspace();
        } else {
            html = renderTodayWorkspace();
        }

        root.innerHTML = html;

        // Re-sync dynamic continue & daily challenge elements via app helpers if available
        if (typeof app !== 'undefined' && state.tab === 'today' && !state.searchQuery) {
            if (typeof app.updateContinueBanner === 'function') app.updateContinueBanner();
            if (typeof app.updateDailyChallengeCard === 'function') app.updateDailyChallengeCard();
        }
    }

    /* ── DELEGATED EVENTS & INITIALIZATION ───────────────────────────────── */
    function handleWorkspaceClick(ev) {
        const el = ev.target.closest('[data-aos-action]');
        if (!el) return;
        const action = el.getAttribute('data-aos-action');
        const id = el.getAttribute('data-aos-id');

        if (action === 'launch') { launchCourse(id); return; }
        if (action === 'open-faculty') { openFaculty(id); return; }
        if (action === 'go-tab') { goTab(id); return; }
        if (action === 'faculty-tier') { setFacultyTier(id); return; }
        if (action === 'clear-search') { clearSearch(); return; }
        if (action === 'apply-preset') { applyPreset(id); return; }
        if (action === 'toggle-plan') { togglePlanCourse(id); return; }
        if (action === 'save-note') { saveDadNote(); return; }
        if (action === 'reset-today') { resetTodayCheckmarks(); return; }
        if (action === 'speak') { speakText(el.getAttribute('data-aos-text') || ''); return; }
        if (action === 'pwa-install') {
            if (typeof AcademyPWA !== 'undefined') AcademyPWA.promptInstall();
            return;
        }
        if (action === 'pwa-warm') {
            if (typeof AcademyPWA !== 'undefined') AcademyPWA.warmOfflineCache(false);
            return;
        }
        if (action === 'resume-last') {
            if (typeof app !== 'undefined' && app.state && app.state.lastPlayedGame) {
                const cfg = app.GAME_CONFIGS.find(g => g.key === app.state.lastPlayedGame.key);
                if (cfg) cfg.action();
            }
            return;
        }
        if (action === 'daily-challenge') {
            if (typeof app !== 'undefined' && app.state && app.state.dailyChallenge) {
                const cfg = app.GAME_CONFIGS.find(g => g.key === app.state.dailyChallenge.gameKey);
                if (cfg) cfg.action();
            }
        }
    }

    function init() {
        loadDadPlan();
        const root = document.getElementById('academy-workspace');
        if (root && !root.dataset.aosBound) {
            root.addEventListener('click', handleWorkspaceClick);
            root.dataset.aosBound = '1';
        }
        document.querySelectorAll('[data-aos-nav]').forEach(btn => {
            if (!btn.dataset.aosNavBound) {
                btn.addEventListener('click', () => goTab(btn.getAttribute('data-aos-nav')));
                btn.dataset.aosNavBound = '1';
            }
        });
        updateChromeState();
        renderWorkspace();
    }

    return {
        IMMERSIVE_VIEWS,
        init,
        goTab,
        openFaculty,
        setFacultyTier,
        search,
        clearSearch,
        launchCourse,
        onViewSwitched,
        onActivityPlayed,
        updateChromeState,
        renderWorkspace,
        applyPreset,
        togglePlanCourse,
        saveDadNote,
        resetTodayCheckmarks,
        getState: () => ({ ...state })
    };
})();
