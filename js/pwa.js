/* ==========================================================================
   Mirna Global Academy — PWA Experience & Offline Readiness Controller
   Handles: Service Worker lifecycle, native Install prompt (Android/Desktop),
   2-step iOS/iPadOS Install Guide, one-tap Update bar, Online/Offline badge,
   and throttled background offline caching of all 44 adventures.
   ========================================================================== */

const AcademyPWA = (function () {
    'use strict';

    const state = {
        deferredPrompt: null,
        registration: null,
        waitingWorker: null,
        isStandalone: false,
        isIOS: false,
        isOnline: typeof navigator !== 'undefined' ? navigator.onLine !== false : true,
        offlineReady: false,
        offlineProgress: null,
        warming: false,
        initialized: false
    };

    function detectPlatform() {
        if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
        const ua = navigator.userAgent || '';
        const iOSMatch = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        state.isIOS = Boolean(iOSMatch);
        state.isStandalone = Boolean(
            (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
            window.navigator.standalone === true
        );
        if (document.body) {
            document.body.classList.toggle('aos-standalone', state.isStandalone);
        }
    }

    function updateInstallButtons() {
        const buttons = document.querySelectorAll('[data-pwa-install]');
        const shouldHide = state.isStandalone;
        buttons.forEach(btn => {
            btn.classList.toggle('hidden', shouldHide);
            btn.setAttribute('aria-hidden', shouldHide ? 'true' : 'false');
        });
    }

    function updateOfflineUI() {
        const pill = document.getElementById('aos-offline-pill');
        if (pill) {
            pill.classList.toggle('hidden', state.isOnline);
        }
        const statusEl = document.getElementById('aos-pwa-planner-status');
        if (statusEl) {
            statusEl.textContent = getPlannerStatusText();
        }
        const warmBtn = document.getElementById('aos-pwa-warm-btn');
        if (warmBtn) {
            warmBtn.disabled = state.warming || !state.isOnline;
            warmBtn.textContent = state.warming
                ? '⏳ جارٍ تجهيز جميع الألعاب...'
                : (state.offlineReady ? '✅ الأكاديمية جاهزة بدون إنترنت (تحديث)' : '⚡ تجهيز كل المغامرات للعمل بدون إنترنت');
        }
    }

    function getPlannerStatusText() {
        if (state.isStandalone) {
            return state.offlineReady
                ? 'التطبيق مثبّت كـ PWA وجميع المغامرات محفوظة للعمل السريع وبدون إنترنت.'
                : 'الأكاديمية تعمل الآن كتطبيق مستقل (PWA) سريع ومباشر.';
        }
        if (state.offlineReady) {
            return 'الأكاديمية سريعة ومجهّزة للعمل بدون إنترنت — ويمكن تثبيتها كتطبيق على الشاشة الرئيسية.';
        }
        return 'فعّلي التثبيت كتطبيق على التابلت أو الجوال للفتح الفوري بضغطة واحدة والعمل بدون إنترنت.';
    }

    function showUpdateBanner(worker) {
        if (!worker || typeof document === 'undefined') return;
        state.waitingWorker = worker;
        if (document.getElementById('aos-pwa-update-bar')) return;

        const bar = document.createElement('div');
        bar.id = 'aos-pwa-update-bar';
        bar.className = 'aos-pwa-update-bar';
        bar.setAttribute('role', 'status');
        bar.innerHTML = `
            <span class="aos-pwa-update-txt">✨ يتوفر إصدار جديد أسرع من أكاديمية ميرنا</span>
            <div class="aos-pwa-update-actions">
                <button type="button" class="aos-pwa-update-btn" id="aos-pwa-apply-update">تحديث الآن</button>
                <button type="button" class="aos-pwa-dismiss-btn" id="aos-pwa-dismiss-update" aria-label="لاحقاً">✕</button>
            </div>
        `;
        document.body.appendChild(bar);

        const applyBtn = document.getElementById('aos-pwa-apply-update');
        const dismissBtn = document.getElementById('aos-pwa-dismiss-update');
        if (applyBtn) {
            applyBtn.addEventListener('click', () => {
                if (state.waitingWorker) {
                    state.waitingWorker.postMessage({ type: 'SKIP_WAITING' });
                }
                bar.remove();
            });
        }
        if (dismissBtn) {
            dismissBtn.addEventListener('click', () => bar.remove());
        }
    }

    function closeInstallGuide() {
        const modal = document.getElementById('aos-pwa-guide-modal');
        if (modal) modal.remove();
    }

    function openInstallGuide() {
        if (typeof document === 'undefined') return;
        closeInstallGuide();

        const modal = document.createElement('div');
        modal.id = 'aos-pwa-guide-modal';
        modal.className = 'aos-pwa-guide-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-label', 'تثبيت أكاديمية ميرنا كتطبيق');

        const stepsHtml = state.isIOS
            ? `
                <ol class="aos-pwa-steps">
                    <li><span>١</span><div>اضغطي على زر <strong>المشاركة ⬆️</strong> في شريط متصفح Safari.</div></li>
                    <li><span>٢</span><div>مرّري للأسفل واختاري <strong>«إضافة إلى الشاشة الرئيسية» ➕</strong>.</div></li>
                    <li><span>٣</span><div>اضغطي <strong>إضافة</strong> — وستظهر أيقونة أكاديمية ميرنا مثل أي تطبيق حقيقي!</div></li>
                </ol>`
            : `
                <ol class="aos-pwa-steps">
                    <li><span>١</span><div>افتحي قائمة المتصفح (<strong>⋮</strong> في الأعلى أو أيقونة <strong>التثبيت ⊕</strong> في شريط العنوان).</div></li>
                    <li><span>٢</span><div>اختاري <strong>«تثبيت التطبيق»</strong> أو <strong>«إضافة إلى الشاشة الرئيسية»</strong>.</div></li>
                    <li><span>٣</span><div>بعد التثبيت ستفتح الأكاديمية فوراً بشاشة كاملة وسرعة فائقة!</div></li>
                </ol>`;

        modal.innerHTML = `
            <div class="aos-pwa-guide-backdrop" data-pwa-close="1"></div>
            <div class="aos-pwa-guide-card">
                <button type="button" class="aos-pwa-guide-x" data-pwa-close="1" aria-label="إغلاق">✕</button>
                <div class="aos-pwa-guide-head">
                    <img src="icons/icon-192.png" alt="أيقونة أكاديمية ميرنا" width="62" height="62" class="aos-pwa-guide-icon">
                    <div>
                        <h3>ثبّتي أكاديمية ميرنا كتطبيق 📲</h3>
                        <p>فتح فوري بضغطة واحدة • شاشة كاملة • يعمل حتى بدون إنترنت</p>
                    </div>
                </div>
                ${stepsHtml}
                <button type="button" class="aos-primary-cta aos-pwa-guide-done" data-pwa-close="1">حسناً، فهمتُ! ✨</button>
            </div>
        `;

        modal.addEventListener('click', ev => {
            if (ev.target && ev.target.closest('[data-pwa-close]')) {
                closeInstallGuide();
            }
        });
        document.body.appendChild(modal);
    }

    async function promptInstall() {
        if (state.isStandalone) return;
        if (state.deferredPrompt) {
            try {
                state.deferredPrompt.prompt();
                const choice = await state.deferredPrompt.userChoice;
                state.deferredPrompt = null;
                if (choice && choice.outcome === 'accepted') {
                    if (typeof Utils !== 'undefined' && typeof Utils.showToast === 'function') {
                        Utils.showToast('🎉 تم تثبيت أكاديمية ميرنا كتطبيق بنجاح!', 'success');
                    }
                    state.isStandalone = true;
                    updateInstallButtons();
                }
                return;
            } catch (e) {
                state.deferredPrompt = null;
            }
        }
        openInstallGuide();
    }

    function collectWarmableAssetUrls() {
        if (typeof document === 'undefined') return [];
        const urls = [];
        document.querySelectorAll('link[rel="stylesheet"][href], script[src]').forEach(el => {
            const raw = el.getAttribute('href') || el.getAttribute('src') || '';
            if (!raw || /^(https?:|data:|blob:)/i.test(raw)) return;
            urls.push(raw);
        });
        urls.push('images/academy_hero_campus.webp?v=20261216pwa1');
        return urls;
    }

    async function warmOfflineCache(silent = true) {
        if (state.warming || !state.isOnline) return false;
        if (typeof navigator === 'undefined' || !navigator.serviceWorker) return false;

        try {
            const reg = state.registration || await navigator.serviceWorker.ready;
            const sw = (reg && reg.active) || navigator.serviceWorker.controller;
            if (!sw) return false;

            const urls = collectWarmableAssetUrls();
            if (!urls.length) return false;

            state.warming = true;
            updateOfflineUI();

            const result = await new Promise(resolve => {
                const channel = new MessageChannel();
                const timer = setTimeout(() => resolve({ ok: false }), 25000);
                channel.port1.onmessage = ev => {
                    clearTimeout(timer);
                    resolve(ev.data || { ok: true });
                };
                sw.postMessage({ type: 'WARM_ASSETS', urls }, [channel.port2]);
            });

            state.warming = false;
            if (result && result.ok) {
                state.offlineReady = true;
                state.offlineProgress = result;
                if (!silent && typeof Utils !== 'undefined' && typeof Utils.showToast === 'function') {
                    Utils.showToast(`⚡ تم حفظ ${result.cached} ملفاً — الأكاديمية جاهزة بدون إنترنت!`, 'success');
                }
            }
            updateOfflineUI();
            return Boolean(result && result.ok);
        } catch (e) {
            state.warming = false;
            updateOfflineUI();
            return false;
        }
    }

    async function registerServiceWorker() {
        if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
        if (!window.isSecureContext || !('serviceWorker' in navigator)) return;

        try {
            const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
            state.registration = reg;

            if (reg.waiting && navigator.serviceWorker.controller) {
                showUpdateBanner(reg.waiting);
            }

            reg.addEventListener('updatefound', () => {
                const installing = reg.installing;
                if (!installing) return;
                installing.addEventListener('statechange', () => {
                    if (installing.state === 'installed' && navigator.serviceWorker.controller) {
                        showUpdateBanner(installing);
                    }
                });
            });

            const hadController = Boolean(navigator.serviceWorker.controller);
            let refreshing = false;
            navigator.serviceWorker.addEventListener('controllerchange', () => {
                if (!hadController || refreshing) return;
                refreshing = true;
                window.location.reload();
            });
        } catch (e) {
            // Non-fatal: app works normally without SW if blocked by browser privacy mode
        }
    }

    function scheduleServiceWorkerRegistration() {
        if (typeof window === 'undefined' || typeof document === 'undefined') return;
        const run = () => registerServiceWorker();
        if (document.readyState === 'complete') {
            setTimeout(run, 120);
        } else {
            window.addEventListener('load', () => setTimeout(run, 120), { once: true });
        }
    }

    function init() {
        if (state.initialized) return;
        state.initialized = true;

        detectPlatform();
        updateInstallButtons();
        updateOfflineUI();

        if (typeof window !== 'undefined') {
            window.addEventListener('beforeinstallprompt', ev => {
                ev.preventDefault();
                state.deferredPrompt = ev;
                updateInstallButtons();
            });

            window.addEventListener('appinstalled', () => {
                state.deferredPrompt = null;
                state.isStandalone = true;
                detectPlatform();
                updateInstallButtons();
                updateOfflineUI();
            });

            window.addEventListener('online', () => {
                state.isOnline = true;
                updateOfflineUI();
                if (typeof Utils !== 'undefined' && typeof Utils.showToast === 'function') {
                    Utils.showToast('🌐 عاد الاتصال بالإنترنت', 'success');
                }
            });

            window.addEventListener('offline', () => {
                state.isOnline = false;
                updateOfflineUI();
            });

            if (window.matchMedia) {
                const mq = window.matchMedia('(display-mode: standalone)');
                if (mq && typeof mq.addEventListener === 'function') {
                    mq.addEventListener('change', () => {
                        detectPlatform();
                        updateInstallButtons();
                        updateOfflineUI();
                    });
                }
            }
        }

        // Bind any static install buttons
        if (typeof document !== 'undefined') {
            document.querySelectorAll('[data-pwa-install]').forEach(btn => {
                if (!btn.dataset.pwaBound) {
                    btn.addEventListener('click', () => promptInstall());
                    btn.dataset.pwaBound = '1';
                }
            });
        }

        scheduleServiceWorkerRegistration();
    }

    return {
        init,
        promptInstall,
        openInstallGuide,
        closeInstallGuide,
        warmOfflineCache,
        getPlannerStatusText,
        getState: () => ({ ...state })
    };
})();

if (typeof window !== 'undefined') {
    window.AcademyPWA = AcademyPWA;
}
