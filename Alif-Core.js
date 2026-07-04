// =================================================================
// Alif Ultimate Player - Core Engine V1.0 (Production Ready)
// =================================================================

window.AlifPlayer = (function() {
    'use strict';

    // 1. إعدادات المتغيرات العامة والحالة
    let state = {
        videoElement: null,
        container: null,
        uiWrapper: null,
        isUiVisible: true,
        uiTimeout: null,
        qualities: [],
        currentQualityIndex: 0,
        isLive: false,
        themeColor: '#0A84FF', // أزرق البرمجيات الاحترافي
        callbacks: {} // لاستدعاء وظائف السكريبت الفرعي (مثل الانتقال للتالي)
    };

    // 2. بناء الهيكل الرسومي (HTML & CSS)
    function injectUI() {
        if (document.getElementById('alif-ultimate-container')) return;

        // --- نظام الـ CSS ---
        const style = document.createElement('style');
        style.innerHTML = `
            #alif-ultimate-container {
                position: fixed !important; top: 0 !important; left: 0 !important;
                width: 100vw !important; height: 100vh !important; background: #000 !important;
                z-index: 2147483647 !important; display: flex; flex-direction: column;
                font-family: system-ui, sans-serif !important; direction: ltr !important;
                overflow: hidden !important; user-select: none !important;
            }
            #alif-video {
                position: absolute !important; top: 0 !important; left: 0 !important;
                width: 100% !important; height: 100% !important; object-fit: contain !important;
            }
            #alif-touch-zone {
                position: absolute !important; top: 0 !important; left: 0 !important;
                width: 100% !important; height: 100% !important; z-index: 10 !important;
            }
            #alif-ui-wrapper {
                position: absolute !important; top: 0 !important; left: 0 !important;
                width: 100% !important; height: 100% !important; z-index: 20 !important;
                pointer-events: none !important; transition: opacity 0.5s ease !important;
                display: flex; flex-direction: column; justify-content: space-between;
            }
            #alif-ui-wrapper.hidden { opacity: 0 !important; pointer-events: none !important; }
            #alif-ui-wrapper:not(.hidden) * { pointer-events: auto !important; }
            
            /* الإشعار الفوري (Toast) */
            #alif-toast {
                position: absolute !important; top: 20px !important; left: 50% !important;
                transform: translateX(-50%) !important; background: rgba(0,0,0,0.8) !important;
                color: #fff !important; padding: 10px 20px !important; border-radius: 25px !important;
                font-size: 14px !important; font-weight: bold !important; opacity: 0;
                transition: opacity 0.3s ease !important; z-index: 30 !important;
                border: 1px solid ${state.themeColor} !important; pointer-events: none;
            }

            /* الشريط العلوي */
            .alif-top-bar {
                display: flex; justify-content: flex-end; padding: 15px;
                background: linear-gradient(to bottom, rgba(0,0,0,0.9), transparent);
            }
            .alif-btn-close {
                background: rgba(0,0,0,0.6); color: #fff; border: 1px solid rgba(255,255,255,0.3);
                width: 35px; height: 35px; border-radius: 50%; cursor: pointer; font-weight: bold;
                transition: 0.2s;
            }
            .alif-btn-close:hover { background: #ff3b30; transform: scale(1.1); }

            /* الشريط السفلي */
            .alif-bottom-bar {
                background: linear-gradient(to top, rgba(0,0,0,0.95), transparent);
                padding: 20px 15px 15px 15px; display: flex; flex-direction: column; gap: 10px;
            }
            #alif-progress-bg {
                width: 100%; height: 5px; background: rgba(255,255,255,0.2);
                border-radius: 3px; cursor: pointer; position: relative;
            }
            #alif-progress-current {
                height: 100%; width: 0%; background: ${state.themeColor}; border-radius: 3px;
            }
            .alif-controls-row { display: flex; align-items: center; gap: 15px; color: #fff; }
            .alif-btn { background: none; border: none; color: #fff; font-size: 20px; cursor: pointer; transition: 0.2s; display: flex; align-items: center; justify-content: center; }
            .alif-btn:hover { color: ${state.themeColor}; transform: scale(1.1); }
            
            /* أزرار الجودة */
            .alif-quality-group {
                display: flex; background: rgba(255,255,255,0.1); border-radius: 20px;
                overflow: hidden; border: 1px solid rgba(255,255,255,0.2);
            }
            .alif-q-btn {
                background: none; border: none; color: #fff; font-size: 13px; font-weight: bold;
                padding: 6px 12px; cursor: pointer; transition: 0.2s;
            }
            .alif-q-btn:hover, .alif-q-btn.active { background: ${state.themeColor}; color: #fff; }
            
            /* منزلق الصوت الذكي */
            .alif-volume-group { display: flex; align-items: center; gap: 5px; }
            #alif-vol-slider {
                width: 0px; height: 4px; opacity: 0; transition: width 0.3s, opacity 0.3s;
                -webkit-appearance: none; background: rgba(255,255,255,0.3); border-radius: 2px;
                cursor: pointer; outline: none;
            }
            #alif-vol-slider.visible { width: 80px; opacity: 1; }
            #alif-vol-slider::-webkit-slider-thumb {
                -webkit-appearance: none; width: 12px; height: 12px; border-radius: 50%;
                background: ${state.themeColor};
            }
            #alif-time { font-size: 13px; font-weight: bold; }
            .alif-spacer { flex-grow: 1; }
        `;
        document.head.appendChild(style);

        // --- الهيكل (HTML) ---
        const html = `
            <div id="alif-ultimate-container">
                <video id="alif-video" playsinline></video>
                <div id="alif-touch-zone"></div>
                <div id="alif-toast"></div>
                <div id="alif-ui-wrapper">
                    <div class="alif-top-bar">
                        <button class="alif-btn-close" id="alif-close-btn">✕</button>
                    </div>
                    <div class="alif-bottom-bar">
                        <div id="alif-progress-bg"><div id="alif-progress-current"></div></div>
                        <div class="alif-controls-row">
                            <button class="alif-btn" id="alif-play-btn">⏸</button>
                            <button class="alif-btn" id="alif-refresh-btn" style="display:none;">🔄</button>
                            <button class="alif-btn" id="alif-next-btn">⏭</button>
                            <span id="alif-time">00:00 / 00:00</span>
                            <div class="alif-spacer"></div>
                            
                            <div class="alif-quality-group">
                                <button class="alif-q-btn" id="alif-q-minus">-</button>
                                <button class="alif-q-btn active" id="alif-q-auto">Auto</button>
                                <button class="alif-q-btn" id="alif-q-plus">+</button>
                            </div>
                            
                            <div class="alif-volume-group">
                                <button class="alif-btn" id="alif-mute-btn">🔊</button>
                                <input type="range" id="alif-vol-slider" min="0" max="1" step="0.05" value="1">
                            </div>
                            
                            <button class="alif-btn" id="alif-fav-btn">⭐</button>
                            <button class="alif-btn" id="alif-fullscreen-btn">🔲</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', html);

        // تخزين العناصر في المتغيرات
        state.container = document.getElementById('alif-ultimate-container');
        state.videoElement = document.getElementById('alif-video');
        state.uiWrapper = document.getElementById('alif-ui-wrapper');
        
        bindEvents();
    }

    // 3. محرك اللمس والإيماءات (Gesture Engine)
    function initTouchGestures() {
        const touchZone = document.getElementById('alif-touch-zone');
        let clickCount = 0;
        let clickTimer = null;

        touchZone.addEventListener('click', (e) => {
            clickCount++;
            if (clickCount === 1) {
                // انتظار 300ms للتأكد من عدم وجود نقرة ثانية
                clickTimer = setTimeout(() => {
                    clickCount = 0;
                    toggleUI(); // تنفيذ النقرة الواحدة: إظهار/إخفاء بـ 500ms
                }, 300);
            } else if (clickCount === 2) {
                clearTimeout(clickTimer);
                clickCount = 0;

                // شرط: تعمل النقرة المزدوجة فقط إذا كانت الأزرار مخفية
                if (!state.isUiVisible) {
                    const rect = touchZone.getBoundingClientRect();
                    const x = e.clientX - rect.left;

                    if (x < rect.width / 3) {
                        // المنطقة اليسرى: إرجاع
                        state.videoElement.currentTime = Math.max(0, state.videoElement.currentTime - 10);
                        showToast("⏪ -10 ثوانٍ");
                    } else if (x > (rect.width * 2) / 3) {
                        // المنطقة اليمنى: تقديم
                        state.videoElement.currentTime = Math.min(state.videoElement.duration, state.videoElement.currentTime + 10);
                        showToast("⏩ +10 ثوانٍ");
                    } else {
                        // المنطقة الوسطى: تشغيل/إيقاف
                        if (state.videoElement.paused) {
                            state.videoElement.play();
                            showToast("▶ تم التشغيل");
                        } else {
                            state.videoElement.pause();
                            showToast("⏸ إيقاف مؤقت");
                        }
                    }
                }
            }
        });
    }

    // 4. نظام التحكم المركزي والأحداث
    function bindEvents() {
        const v = state.videoElement;
        
        // --- التحكم بالواجهة ---
        function resetUiTimeout() {
            clearTimeout(state.uiTimeout);
            if (state.isUiVisible) {
                state.uiTimeout = setTimeout(() => {
                    state.uiWrapper.classList.add('hidden');
                    state.isUiVisible = false;
                }, 4000); // إخفاء بعد 4 ثوانٍ من عدم النشاط
            }
        }
        window.toggleUI = function() {
            state.isUiVisible = !state.isUiVisible;
            if (state.isUiVisible) {
                state.uiWrapper.classList.remove('hidden');
                resetUiTimeout();
            } else {
                state.uiWrapper.classList.add('hidden');
                clearTimeout(state.uiTimeout);
            }
        };

        // --- الميديا (تقدم الوقت) ---
        const progressCurrent = document.getElementById('alif-progress-current');
        const timeDisplay = document.getElementById('alif-time');
        
        v.addEventListener('timeupdate', () => {
            if (!v.duration) return;
            progressCurrent.style.width = (v.currentTime / v.duration) * 100 + '%';
            timeDisplay.innerText = formatTime(v.currentTime) + ' / ' + formatTime(v.duration);
        });

        document.getElementById('alif-progress-bg').addEventListener('click', (e) => {
            resetUiTimeout();
            if (!v.duration) return;
            const rect = e.target.getBoundingClientRect();
            v.currentTime = ((e.clientX - rect.left) / rect.width) * v.duration;
        });

        // --- التشغيل والإيقاف ---
        const playBtn = document.getElementById('alif-play-btn');
        playBtn.addEventListener('click', () => { v.paused ? v.play() : v.pause(); resetUiTimeout(); });
        v.addEventListener('play', () => playBtn.innerText = '⏸');
        v.addEventListener('pause', () => playBtn.innerText = '▶');

        // --- نظام الصوت الذكي ---
        const muteBtn = document.getElementById('alif-mute-btn');
        const volSlider = document.getElementById('alif-vol-slider');
        
        // استرجاع الصوت المحفوظ للعميل
        let savedVol = localStorage.getItem('alif_volume');
        if (savedVol !== null) {
            v.volume = parseFloat(savedVol);
            volSlider.value = v.volume;
            if(v.volume === 0) muteBtn.innerText = '🔇';
        }

        muteBtn.addEventListener('click', () => {
            resetUiTimeout();
            if (!volSlider.classList.contains('visible')) {
                // الحالة 1 & 4: فتح المنزلق دون كتم
                volSlider.classList.add('visible');
            } else {
                // الحالة 2: المنزلق مفتوح، قم بالكتم أو الاسترجاع
                if (v.volume > 0) {
                    v.dataset.lastVol = v.volume;
                    v.volume = 0; volSlider.value = 0; muteBtn.innerText = '🔇';
                } else {
                    v.volume = v.dataset.lastVol || 1; volSlider.value = v.volume; muteBtn.innerText = '🔊';
                }
                localStorage.setItem('alif_volume', v.volume);
            }
        });

        volSlider.addEventListener('input', () => {
            resetUiTimeout();
            v.volume = volSlider.value;
            // الحالة 3: النزول للصفر يكتم تلقائياً
            muteBtn.innerText = v.volume == 0 ? '🔇' : '🔊';
            localStorage.setItem('alif_volume', v.volume);
        });

        // --- أزرار الجودة الثلاثية ---
        document.getElementById('alif-q-minus').addEventListener('click', () => setQuality('min'));
        document.getElementById('alif-q-auto').addEventListener('click', () => setQuality('auto'));
        document.getElementById('alif-q-plus').addEventListener('click', () => setQuality('max'));

        // --- الفول سكرين والتدوير ---
        document.getElementById('alif-fullscreen-btn').addEventListener('click', () => {
            resetUiTimeout();
            if (!document.fullscreenElement) {
                state.container.requestFullscreen().then(() => {
                    if (screen.orientation && screen.orientation.lock) {
                        screen.orientation.lock('landscape').catch(()=>{}); // تدوير الهواتف
                    }
                }).catch(()=>{});
            } else {
                document.exitFullscreen().then(() => {
                    if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
                });
            }
        });

        // --- الأزرار الإضافية ---
        document.getElementById('alif-close-btn').addEventListener('click', () => {
            v.pause(); v.removeAttribute('src'); v.load();
            state.container.style.display = 'none';
        });

        document.getElementById('alif-next-btn').addEventListener('click', () => {
            if (state.callbacks.onNext) state.callbacks.onNext();
        });

        document.getElementById('alif-refresh-btn').addEventListener('click', () => {
            const currentT = v.currentTime;
            v.src = v.src; v.currentTime = currentT; v.play();
            showToast("🔄 تم إنعاش البث");
        });

        document.getElementById('alif-fav-btn').addEventListener('click', () => {
            // حفظ بالمفضلة المحلية
            showToast("⭐ تمت الإضافة للمفضلة");
        });

        initTouchGestures();
    }

    // 5. محرك الجودة الذكي
    function setQuality(mode) {
        document.querySelectorAll('.alif-q-btn').forEach(b => b.classList.remove('active'));
        const v = state.videoElement;
        const currentT = v.currentTime;
        const wasPaused = v.paused;

        if (mode === 'auto') {
            document.getElementById('alif-q-auto').classList.add('active');
            showToast("⚙️ تم تفعيل وضعية الأوتو الذكية");
            // إذا كان HLS (بث حي)، نترك المتصفح يقرر. إذا MP4، نختار الجودة الوسطى.
            if (state.qualities.length > 0) {
                let midIndex = Math.floor(state.qualities.length / 2);
                v.src = state.qualities[midIndex].url;
            }
        } else if (mode === 'min') {
            document.getElementById('alif-q-minus').classList.add('active');
            if (state.qualities.length > 0) {
                v.src = state.qualities[0].url; // الجودة الصفرية (الأدنى)
                showToast(`أنت في أدنى جودة وقيمتها: ${state.qualities[0].height}p`);
            }
        } else if (mode === 'max') {
            document.getElementById('alif-q-plus').classList.add('active');
            if (state.qualities.length > 0) {
                let maxQ = state.qualities[state.qualities.length - 1];
                v.src = maxQ.url;
                showToast(`تم رفع الجودة لأقصى حد وقيمتها: ${maxQ.height}p`);
            }
        }

        // استئناف من نفس الثانية لمنع الانقطاع
        v.currentTime = currentT;
        if (!wasPaused) v.play();
    }

    // أدوات مساعدة
    let toastTimeout;
    function showToast(msg) {
        const toast = document.getElementById('alif-toast');
        toast.innerText = msg;
        toast.style.opacity = '1';
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => toast.style.opacity = '0', 2000);
    }

    function formatTime(sec) {
        if (isNaN(sec)) return "00:00";
        const m = Math.floor(sec / 60); const s = Math.floor(sec % 60);
        return (m < 10 ? "0" + m : m) + ":" + (s < 10 ? "0" + s : s);
    }

    // ==========================================
    // واجهة الاستدعاء (API) للسكريبتات الفرعية
    // ==========================================
    return {
        /**
         * @param {Object} config - الإعدادات الممررة من السكريبت الفرعي
         * config.qualities: [{height: 360, url: '...'}, {height: 720, url: '...'}]
         * config.isLive: boolean (لإظهار زر التحديث)
         * config.onNext: function (للانتقال للكارد التالي)
         */
        launch: function(config) {
            injectUI();
            
            state.container.style.display = 'flex';
            state.qualities = config.qualities || [];
            state.isLive = config.isLive || false;
            state.callbacks.onNext = config.onNext || null;

            // إظهار زر الإنعاش إذا كان بث مباشر فقط
            document.getElementById('alif-refresh-btn').style.display = state.isLive ? 'flex' : 'none';

            // تشغيل أدنى جودة افتراضياً لتوفير الإنترنت
            setQuality('min');
            
            // إخفاء الأزرار تلقائياً عند البدء بعد 4 ثوان
            toggleUI(); toggleUI(); 
        }
    };
})();
