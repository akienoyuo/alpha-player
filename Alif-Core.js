// =================================================================
// Alif Ultimate Player - Core Engine V1.3 (Autoplay, Vol Auto-hide, Extra Buttons)
// =================================================================

window.AlifPlayer = (function() {
    'use strict';

    let state = {
        container: null,
        videoElement: null,
        uiWrapper: null,
        isUiVisible: true,
        uiTimeout: null,
        qualities: [],
        currentQualityIndex: 0,
        isLive: false,
        themeColor: '#0A84FF',
        callbacks: {}
    };

    function injectUI() {
        if (document.getElementById('alif-ultimate-container')) return;

        const style = document.createElement('style');
        style.innerHTML = `
            #alif-ultimate-container {
                position: fixed !important; top: 0 !important; left: 0 !important;
                width: 100vw !important; height: 56.25vw !important;
                max-width: 100vw !important; max-height: 100vh !important;
                background: #000 !important; display: flex; flex-direction: column;
                font-family: system-ui, sans-serif !important; direction: ltr !important;
                overflow: hidden !important; user-select: none !important;
                box-shadow: 0 5px 25px rgba(0,0,0,0.8) !important;
                z-index: 2147483647 !important; transform: none !important;
            }

            #alif-ultimate-container:fullscreen, #alif-ultimate-container:-webkit-full-screen {
                width: 100vw !important; height: 100vh !important;
                max-width: none !important; max-height: none !important;
            }

            #alif-video {
                position: absolute !important; top: 0 !important; left: 0 !important;
                width: 100% !important; height: 100% !important; object-fit: contain !important;
            }
            #alif-touch-zone {
                position: absolute !important; top: 0 !important; left: 0 !important;
                width: 100% !important; height: 100% !important; z-index: 10 !important;
            }
            
            #alif-resize-handle {
                position: absolute !important; bottom: 0 !important; right: 0 !important;
                width: 25px !important; height: 25px !important; z-index: 50 !important;
                background: linear-gradient(135deg, transparent 50%, rgba(255,255,255,0.6) 50%) !important;
                cursor: se-resize !important;
            }

            #alif-ui-wrapper {
                position: absolute !important; top: 0 !important; left: 0 !important;
                width: 100% !important; height: 100% !important; z-index: 20 !important;
                pointer-events: none !important; transition: opacity 0.5s ease !important;
                display: flex; flex-direction: column; justify-content: space-between;
            }
            #alif-ui-wrapper.hidden { opacity: 0 !important; pointer-events: none !important; }
            #alif-ui-wrapper:not(.hidden) * { pointer-events: auto !important; }
            
            #alif-toast {
                position: absolute !important; top: 20px !important; left: 50% !important;
                transform: translateX(-50%) !important; background: rgba(0,0,0,0.8) !important;
                color: #fff !important; padding: 10px 20px !important; border-radius: 25px !important;
                font-size: 14px !important; font-weight: bold !important; opacity: 0;
                transition: opacity 0.3s ease !important; z-index: 30 !important;
                border: 1px solid ${state.themeColor} !important; pointer-events: none;
            }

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
                pointer-events: none;
            }
            .alif-controls-row { display: flex; align-items: center; gap: 15px; color: #fff; }
            .alif-btn { background: none; border: none; color: #fff; font-size: 20px; cursor: pointer; transition: 0.2s; display: flex; align-items: center; justify-content: center; }
            .alif-btn:hover { color: ${state.themeColor}; transform: scale(1.1); }
            
            .alif-quality-group {
                display: flex; background: rgba(255,255,255,0.1); border-radius: 20px;
                overflow: hidden; border: 1px solid rgba(255,255,255,0.2);
            }
            .alif-q-btn {
                background: none; border: none; color: #fff; font-size: 13px; font-weight: bold;
                padding: 6px 12px; cursor: pointer; transition: 0.2s;
            }
            .alif-q-btn:hover, .alif-q-btn.active { background: ${state.themeColor}; color: #fff; }
            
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

        const html = `
            <div id="alif-ultimate-container" style="display:none;">
                <video id="alif-video" playsinline autoplay></video>
                <div id="alif-touch-zone"></div>
                <div id="alif-resize-handle"></div>
                <div id="alif-toast"></div>
                <div id="alif-ui-wrapper">
                    <div class="alif-top-bar">
                        <button class="alif-btn-close" id="alif-close-btn">✕</button>
                    </div>
                    <div class="alif-bottom-bar">
                        <div id="alif-progress-bg"><div id="alif-progress-current"></div></div>
                        <div class="alif-controls-row">
                            <button class="alif-btn" id="alif-play-btn">⏸</button>
                            <button class="alif-btn" id="alif-refresh-btn">🔄</button>
                            <button class="alif-btn" id="alif-next-btn">⏭</button>
                            <button class="alif-btn" id="alif-goto-btn">🔗</button>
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

        state.container = document.getElementById('alif-ultimate-container');
        state.videoElement = document.getElementById('alif-video');
        state.uiWrapper = document.getElementById('alif-ui-wrapper');
        
        bindEvents();
        initResizeHandle();
    }

    function initResizeHandle() {
        const handle = document.getElementById('alif-resize-handle');
        let isResizing = false;
        let startX, startY, startW, startH;

        function startDrag(clientX, clientY) {
            isResizing = true;
            startX = clientX;
            startY = clientY;
            startW = state.container.offsetWidth;
            startH = state.container.offsetHeight;
        }

        function doDrag(clientX, clientY) {
            if (!isResizing) return;
            const newW = startW + (clientX - startX);
            const newH = startH + (clientY - startY);
            state.container.style.width = newW + 'px';
            state.container.style.height = newH + 'px';
        }

        function stopDrag() {
            isResizing = false;
        }

        handle.addEventListener('mousedown', (e) => { e.stopPropagation(); startDrag(e.clientX, e.clientY); });
        window.addEventListener('mousemove', (e) => { if(isResizing) doDrag(e.clientX, e.clientY); });
        window.addEventListener('mouseup', stopDrag);

        handle.addEventListener('touchstart', (e) => { e.stopPropagation(); startDrag(e.touches[0].clientX, e.touches[0].clientY); }, {passive: false});
        window.addEventListener('touchmove', (e) => { 
            if(isResizing) { e.preventDefault(); doDrag(e.touches[0].clientX, e.touches[0].clientY); } 
        }, {passive: false});
        window.addEventListener('touchend', stopDrag);
    }

    function initTouchGestures() {
        const touchZone = document.getElementById('alif-touch-zone');
        let clickCount = 0;
        let clickTimer = null;

        touchZone.addEventListener('click', (e) => {
            clickCount++;
            if (clickCount === 1) {
                clickTimer = setTimeout(() => {
                    clickCount = 0;
                    toggleUI();
                }, 300);
            } else if (clickCount === 2) {
                clearTimeout(clickTimer);
                clickCount = 0;

                if (!state.isUiVisible) {
                    const rect = touchZone.getBoundingClientRect();
                    const x = e.clientX - rect.left;

                    if (x < rect.width / 3) {
                        state.videoElement.currentTime = Math.max(0, state.videoElement.currentTime - 10);
                        showToast("⏪ -10 ثوانٍ");
                    } else if (x > (rect.width * 2) / 3) {
                        state.videoElement.currentTime = Math.min(state.videoElement.duration, state.videoElement.currentTime + 10);
                        showToast("⏩ +10 ثوانٍ");
                    } else {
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

    function bindEvents() {
        const v = state.videoElement;
        
        function resetUiTimeout() {
            clearTimeout(state.uiTimeout);
            if (state.isUiVisible) {
                state.uiTimeout = setTimeout(() => {
                    state.uiWrapper.classList.add('hidden');
                    state.isUiVisible = false;
                }, 4000);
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

        v.addEventListener('loadedmetadata', () => {
            if (v.videoWidth && v.videoHeight) {
                const ratio = v.videoWidth / v.videoHeight;
                const currentW = state.container.offsetWidth;
                state.container.style.height = (currentW / ratio) + 'px';
            }
        });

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

        const playBtn = document.getElementById('alif-play-btn');
        playBtn.addEventListener('click', () => { v.paused ? v.play() : v.pause(); resetUiTimeout(); });
        v.addEventListener('play', () => playBtn.innerText = '⏸');
        v.addEventListener('pause', () => playBtn.innerText = '▶');

        const muteBtn = document.getElementById('alif-mute-btn');
        const volSlider = document.getElementById('alif-vol-slider');
        let volHideTimeout = null;

        function wakeVolSlider() {
            volSlider.classList.add('visible');
            clearTimeout(volHideTimeout);
            volHideTimeout = setTimeout(() => {
                volSlider.classList.remove('visible');
            }, 2000);
        }
        
        let savedVol = localStorage.getItem('alif_volume');
        if (savedVol !== null) {
            v.volume = parseFloat(savedVol);
            volSlider.value = v.volume;
            if(v.volume === 0) muteBtn.innerText = '🔇';
        }

        muteBtn.addEventListener('click', () => {
            resetUiTimeout();
            if (!volSlider.classList.contains('visible')) {
                wakeVolSlider();
            } else {
                if (v.volume > 0) {
                    v.dataset.lastVol = v.volume;
                    v.volume = 0; 
                    volSlider.value = 0; 
                    muteBtn.innerText = '🔇';
                    v.muted = true;
                } else {
                    v.volume = v.dataset.lastVol || 1; 
                    volSlider.value = v.volume; 
                    muteBtn.innerText = '🔊';
                    v.muted = false;
                }
                localStorage.setItem('alif_volume', v.volume);
                wakeVolSlider();
            }
        });

        volSlider.addEventListener('input', () => {
            resetUiTimeout();
            wakeVolSlider();
            v.volume = volSlider.value;
            v.muted = (v.volume === 0);
            muteBtn.innerText = v.volume == 0 ? '🔇' : '🔊';
            localStorage.setItem('alif_volume', v.volume);
        });

        document.getElementById('alif-q-minus').addEventListener('click', () => setQuality('min'));
        document.getElementById('alif-q-auto').addEventListener('click', () => setQuality('auto'));
        document.getElementById('alif-q-plus').addEventListener('click', () => setQuality('max'));

        document.getElementById('alif-fullscreen-btn').addEventListener('click', () => {
            resetUiTimeout();
            if (!document.fullscreenElement) {
                state.container.requestFullscreen().then(() => {
                    if (screen.orientation && screen.orientation.lock) {
                        screen.orientation.lock('landscape').catch(()=>{});
                    }
                }).catch(()=>{});
            } else {
                document.exitFullscreen().then(() => {
                    if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
                });
            }
        });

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

        document.getElementById('alif-goto-btn').addEventListener('click', () => {
            if (state.callbacks.onGoto) state.callbacks.onGoto();
        });

        document.getElementById('alif-fav-btn').addEventListener('click', () => {
            showToast("⭐ تمت الإضافة للمفضلة");
        });

        initTouchGestures();
    }

    function setQuality(mode) {
        document.querySelectorAll('.alif-q-btn').forEach(b => b.classList.remove('active'));
        const v = state.videoElement;
        const currentT = v.currentTime;

        if (mode === 'auto') {
            document.getElementById('alif-q-auto').classList.add('active');
            showToast("⚙️ تم تفعيل وضعية الأوتو الذكية");
            if (state.qualities.length > 0) {
                let midIndex = Math.floor(state.qualities.length / 2);
                v.src = state.qualities[midIndex].url;
            }
        } else if (mode === 'min') {
            document.getElementById('alif-q-minus').classList.add('active');
            if (state.qualities.length > 0) {
                v.src = state.qualities[0].url;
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

        v.currentTime = currentT;
        v.muted = true;
        v.play().catch(()=>{});
    }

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

    return {
        launch: function(config) {
            injectUI();
            
            
