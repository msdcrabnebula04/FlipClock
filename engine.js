// @ts-nocheck
;(() => {
        if (typeof window.__fliqloStop === 'function') {
            try { window.__fliqloStop(); } catch (e) {}
        }

        /**
         * Safe Storage Wrapper (Prevents SecurityError inside sandboxed iframes)
         */
        const safeStorage = {
            get(key, fallback = null) {
                try {
                    const val = window.localStorage.getItem(key);
                    return val !== null ? val : fallback;
                } catch (e) {
                    return fallback;
                }
            },
            set(key, val) {
                try {
                    window.localStorage.setItem(key, String(val));
                } catch (e) {
                    // Ignore storage restrictions
                }
            }
        };

        /**
         * Self-Contained Web Audio Engine:
         * 1. Mechanical Split-Flap Clicks
         * 2. Offline Synthesized Lo-Fi Focus Stations (Warm Rhodes Chord Drone + Brown Noise Rain)
         */
        class AudioEngine {
            constructor() {
                this.flipEnabled = false;
                this.lofiPlaying = false;
                this.stationIndex = 0;
                this.ctx = null;
                this.lofiNodes = [];
                this.chordTimer = null;

                this.stations = [
                    {
                        title: 'Focus Waves — 30 Min Deep Work',
                        sub: 'Warm Rhodes Drone & Soft Rain',
                        chords: [[261.63, 329.63, 392.00, 493.88], [220.00, 261.63, 329.63, 392.00]],
                        noiseGain: 0.045,
                        chordGain: 0.032
                    },
                    {
                        title: 'Rain & Warm Rhodes — Study',
                        sub: 'Cozy Lo-Fi Atmospheric Pad',
                        chords: [[174.61, 220.00, 261.63, 329.63], [196.00, 246.94, 293.66, 349.23]],
                        noiseGain: 0.065,
                        chordGain: 0.028
                    },
                    {
                        title: 'Brown Noise Study — Deep Focus',
                        sub: 'Low-Frequency Acoustic Masking',
                        chords: [],
                        noiseGain: 0.095,
                        chordGain: 0
                    }
                ];
            }

            ensureContext() {
                try {
                    if (!this.ctx) {
                        const AudioCtx = window.AudioContext || window.webkitAudioContext;
                        if (AudioCtx) this.ctx = new AudioCtx();
                    }
                    if (this.ctx && this.ctx.state === 'suspended') {
                        this.ctx.resume().catch(() => {});
                    }
                } catch (e) {
                    this.ctx = null;
                }
            }

            toggleFlip() {
                this.flipEnabled = !this.flipEnabled;
                if (this.flipEnabled) {
                    this.ensureContext();
                    this.playFlip();
                }
                return this.flipEnabled;
            }

            playFlip() {
                if (!this.flipEnabled) return;
                try {
                    this.ensureContext();
                    if (!this.ctx) return;

                    const now = this.ctx.currentTime;
                    const bufferSize = Math.floor(this.ctx.sampleRate * 0.028);
                    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
                    const data = buffer.getChannelData(0);
                    for (let i = 0; i < bufferSize; i++) {
                        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
                    }

                    const noise = this.ctx.createBufferSource();
                    noise.buffer = buffer;

                    const filter = this.ctx.createBiquadFilter();
                    filter.type = 'bandpass';
                    filter.frequency.setValueAtTime(1150, now);
                    filter.Q.setValueAtTime(1.8, now);

                    const gain = this.ctx.createGain();
                    gain.gain.setValueAtTime(0.16, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);

                    noise.connect(filter);
                    filter.connect(gain);
                    gain.connect(this.ctx.destination);
                    noise.start(now);
                } catch (e) {
                    // Fail silently
                }
            }

            stopLofi() {
                clearInterval(this.chordTimer);
                this.chordTimer = null;
                this.lofiNodes.forEach(node => {
                    try {
                        if (typeof node.stop === 'function') node.stop();
                        if (typeof node.disconnect === 'function') node.disconnect();
                    } catch (e) {}
                });
                this.lofiNodes = [];
            }

            startLofi() {
                this.stopLofi();
                try {
                    this.ensureContext();
                    if (!this.ctx) return false;

                    const station = this.stations[this.stationIndex];

                    // 1. Warm Brown Noise Texture
                    const bufferSize = this.ctx.sampleRate * 2;
                    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
                    const output = buffer.getChannelData(0);
                    let lastOut = 0.0;
                    for (let i = 0; i < bufferSize; i++) {
                        const white = Math.random() * 2 - 1;
                        output[i] = (lastOut + (0.02 * white)) / 1.02;
                        lastOut = output[i];
                        output[i] *= 2.4;
                    }

                    const noiseSrc = this.ctx.createBufferSource();
                    noiseSrc.buffer = buffer;
                    noiseSrc.loop = true;

                    const lowpass = this.ctx.createBiquadFilter();
                    lowpass.type = 'lowpass';
                    lowpass.frequency.setValueAtTime(340, this.ctx.currentTime);

                    const noiseGainNode = this.ctx.createGain();
                    noiseGainNode.gain.setValueAtTime(station.noiseGain, this.ctx.currentTime);

                    noiseSrc.connect(lowpass);
                    lowpass.connect(noiseGainNode);
                    noiseGainNode.connect(this.ctx.destination);
                    noiseSrc.start();
                    this.lofiNodes.push(noiseSrc, lowpass, noiseGainNode);

                    // 2. Warm Rhodes-Style Chord Pad (if station has chords)
                    if (station.chords.length > 0 && station.chordGain > 0) {
                        let step = 0;
                        const playChord = () => {
                            if (!this.lofiPlaying || !this.ctx) return;
                            const freqs = station.chords[step % station.chords.length];
                            step++;
                            const now = this.ctx.currentTime;

                            freqs.forEach(freq => {
                                const osc = this.ctx.createOscillator();
                                osc.type = 'triangle';
                                osc.frequency.setValueAtTime(freq, now);

                                const filter = this.ctx.createBiquadFilter();
                                filter.type = 'lowpass';
                                filter.frequency.setValueAtTime(620, now);

                                const env = this.ctx.createGain();
                                env.gain.setValueAtTime(0.0001, now);
                                env.gain.linearRampToValueAtTime(station.chordGain / freqs.length, now + 0.8);
                                env.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);

                                osc.connect(filter);
                                filter.connect(env);
                                env.connect(this.ctx.destination);

                                osc.start(now);
                                osc.stop(now + 4.3);
                            });
                        };

                        playChord();
                        this.chordTimer = setInterval(playChord, 4400);
                    }
                    return true;
                } catch (e) {
                    return false;
                }
            }

            toggleLofi() {
                this.lofiPlaying = !this.lofiPlaying;
                if (this.lofiPlaying) {
                    const ok = this.startLofi();
                    if (!ok) this.lofiPlaying = false;
                } else {
                    this.stopLofi();
                }
                return this.lofiPlaying;
            }

            switchStation(dir) {
                const len = this.stations.length;
                this.stationIndex = (this.stationIndex + dir + len) % len;
                if (this.lofiPlaying) {
                    this.startLofi();
                }
                return this.stations[this.stationIndex];
            }
        }

        const audioEngine = new AudioEngine();

        /**
         * Deterministic 3D Split-Flap Card Controller
         * Uses Web Animations API cancellation so flaps never overlap or freeze mid-flip.
         */
        class FlipUnit {
            constructor(elementId) {
                this.el = document.getElementById(elementId);
                this.staticTop = this.el.querySelector('.flap-top:not(.flap-flip-top) span');
                this.staticBottom = this.el.querySelector('.flap-bottom:not(.flap-flip-bottom) span');
                this.flipTopEl = this.el.querySelector('.flap-flip-top');
                this.flipBottomEl = this.el.querySelector('.flap-flip-bottom');
                this.flipTopSpan = this.flipTopEl.querySelector('span');
                this.flipBottomSpan = this.flipBottomEl.querySelector('span');
                this.topShadow = this.flipTopEl.querySelector('.flap-shadow');
                this.bottomShadow = this.flipBottomEl.querySelector('.flap-shadow');

                this.committedValue = null;
                this.targetValue = null;
            }

            cancelAndSnap(val) {
                try {
                    [this.flipTopEl, this.flipBottomEl, this.topShadow, this.bottomShadow].forEach(node => {
                        if (node && typeof node.getAnimations === 'function') {
                            node.getAnimations().forEach(anim => anim.cancel());
                        }
                    });
                } catch (e) {}
                this.el.classList.remove('is-flipping');

                if (val !== undefined && val !== null) {
                    const str = String(val);
                    this.committedValue = str;
                    this.targetValue = str;
                    this.staticTop.textContent = str;
                    this.staticBottom.textContent = str;
                    this.flipTopSpan.textContent = str;
                    this.flipBottomSpan.textContent = str;
                }
            }

            setValue(newValue, animate = true) {
                const nextStr = String(newValue);

                if (this.committedValue === null || !animate) {
                    if (this.committedValue === nextStr && !this.el.classList.contains('is-flipping')) {
                        return false;
                    }
                    this.cancelAndSnap(nextStr);
                    return false;
                }

                if (nextStr === this.targetValue) {
                    return false;
                }

                const prevStr = this.targetValue;
                this.cancelAndSnap(prevStr);
                this.targetValue = nextStr;

                this.staticTop.textContent = nextStr;
                this.staticBottom.textContent = prevStr;
                this.flipTopSpan.textContent = prevStr;
                this.flipBottomSpan.textContent = nextStr;

                this.el.classList.add('is-flipping');
                const halfMs = 185;

                try {
                    this.flipTopEl.animate(
                        [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-90deg)' }],
                        { duration: halfMs, easing: 'cubic-bezier(0.37, 0.01, 0.94, 0.35)', fill: 'forwards' }
                    );

                    this.topShadow.animate(
                        [{ opacity: 0 }, { opacity: 0.72 }],
                        { duration: halfMs, easing: 'ease-in', fill: 'forwards' }
                    );

                    const bottomAnim = this.flipBottomEl.animate(
                        [{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0deg)' }],
                        { duration: halfMs, delay: halfMs, easing: 'cubic-bezier(0.15, 0.45, 0.28, 1)', fill: 'forwards' }
                    );

                    this.bottomShadow.animate(
                        [{ opacity: 0.65 }, { opacity: 0 }],
                        { duration: halfMs, delay: halfMs, easing: 'ease-out', fill: 'forwards' }
                    );

                    bottomAnim.onfinish = () => {
                        if (this.targetValue === nextStr) {
                            this.cancelAndSnap(nextStr);
                        }
                    };
                } catch (e) {
                    this.cancelAndSnap(nextStr);
                }

                return true;
            }
        }

        const pad2 = (n) => String(Math.max(0, Math.floor(n))).padStart(2, '0');
        const clamp = (val, min, max) => Math.min(max, Math.max(min, Math.floor(val)));

        // Application State
        const state = {
            surface: safeStorage.get('fliqlo_v3_surface', 'dark'), // 'dark' | 'light'
            accent: safeStorage.get('fliqlo_v3_accent', 'gold'),
            mode: 'clock', // 'clock' | 'timer' | 'stopwatch'
            hudExpanded: true,
            themePopoverOpen: false,
            lofiPlayerOpen: false,
            minimalMode: false,

            is24Hour: safeStorage.get('fliqlo_v3_24h', 'false') === 'true',
            showSeconds: safeStorage.get('fliqlo_v3_sec', 'false') === 'true',
            scale: parseFloat(safeStorage.get('fliqlo_v3_scale', '1')) || 1,
            deskLabel: safeStorage.get('fliqlo_v3_label', ''),

            // Countdown uses an absolute deadline so a sleeping tab cannot overshoot zero
            timerMinutes: 15,
            timerRemainingMs: 15 * 60 * 1000,
            timerRunning: false,
            timerEndsAt: null,

            // Stopwatch: base elapsed + start stamp. Display caps at 99:59.
            swBaseMs: 0,
            swRunning: false,
            swStartedAt: null
        };

        const ACCENT_IDS = new Set(['gold','silver','mint','lavender','coral','apricot','sky','orchid','seafoam','teal','rose','taupe','oled','slate','paper']);
        if (state.surface !== 'dark' && state.surface !== 'light') state.surface = 'dark';
        if (!ACCENT_IDS.has(state.accent)) state.accent = 'gold';
        if (!Number.isFinite(state.scale)) state.scale = 1;
        state.scale = Math.min(1.05, Math.max(0.72, state.scale));
        state.deskLabel = String(state.deskLabel || '').replace(/[\u0000-\u001F]/g, '').slice(0, 28);

        const SW_LIMIT_MS = (99 * 60 + 59) * 1000 + 900;
        let quietFrames = 0;
        window.__fliqloGen = (window.__fliqloGen || 0) + 1;
        const BOOT = window.__fliqloGen;
        const alive = () => window.__fliqloGen === BOOT;

        function timerRemainingMs(now) {
            if (state.timerRunning && state.timerEndsAt != null) {
                return Math.max(0, state.timerEndsAt - now);
            }
            return Math.max(0, state.timerRemainingMs);
        }

        function stopwatchMs(now) {
            let ms = state.swBaseMs;
            if (state.swRunning && state.swStartedAt != null) {
                ms = state.swBaseMs + (now - state.swStartedAt);
            }
            return Math.max(0, ms);
        }

        const dom = {
            clockStage: document.getElementById('clock-stage'),
            ampmBadge: document.getElementById('ampm-badge'),
            customNoteBadge: document.getElementById('custom-note-badge'),
            unit3: document.getElementById('unit-3'),

            centerHud: document.getElementById('center-hud'),
            themePopover: document.getElementById('theme-popover'),
            swatchBtns: document.querySelectorAll('[data-accent-select]'),
            presetBtns: document.querySelectorAll('[data-preset]'),

            clockControlPanel: document.getElementById('clock-control-panel'),
            timerControlPanel: document.getElementById('timer-control-panel'),

            dockGroupClock: document.getElementById('dock-group-clock'),
            dockGroupTimer: document.getElementById('dock-group-timer'),
            dockGroupStopwatch: document.getElementById('dock-group-stopwatch'),

            btnNavClock: document.getElementById('btn-nav-clock'),
            btnNavTimer: document.getElementById('btn-nav-timer'),
            btnNavStopwatch: document.getElementById('btn-nav-stopwatch'),

            clockScaleSlider: document.getElementById('clock-scale-slider'),
            timerScaleSlider: document.getElementById('timer-scale-slider'),
            btnFormatToggle: document.getElementById('btn-format-toggle'),
            label12: document.getElementById('label-12'),
            label24: document.getElementById('label-24'),

            btnSec: document.getElementById('btn-sec'),
            btnMinimal: document.getElementById('btn-minimal'),
            btnNote: document.getElementById('btn-note'),
            btnHelp: document.getElementById('btn-help'),

            // Timer Controls
            btnTimerPlay: document.getElementById('btn-timer-play'),
            iconTimerPlay: document.getElementById('icon-timer-play'),
            iconTimerPause: document.getElementById('icon-timer-pause'),
            btnTimerReset: document.getElementById('btn-timer-reset'),
            timerDurationSlider: document.getElementById('timer-duration-slider'),
            timerPresetLbls: document.querySelectorAll('.timer-preset-lbl'),

            // Stopwatch Controls
            btnSwPlay: document.getElementById('btn-sw-play'),
            iconSwPlay: document.getElementById('icon-sw-play'),
            iconSwPause: document.getElementById('icon-sw-pause'),
            btnSwReset: document.getElementById('btn-sw-reset'),

            // Lo-Fi Player
            lofiPlayer: document.getElementById('lofi-player'),
            lofiTrackTitle: document.getElementById('lofi-track-title'),
            lofiTrackSub: document.getElementById('lofi-track-sub'),
            btnLofiPlay: document.getElementById('btn-lofi-play'),
            iconLofiPlay: document.getElementById('icon-lofi-play'),
            iconLofiPause: document.getElementById('icon-lofi-pause'),
            btnLofiPrev: document.getElementById('btn-lofi-prev'),
            btnLofiNext: document.getElementById('btn-lofi-next'),
            btnLofiClose: document.getElementById('btn-lofi-close'),
            btnLofiCycleLabel: document.getElementById('btn-lofi-cycle-label'),

            modalBackdrop: document.getElementById('modal-backdrop'),
            modalTitle: document.getElementById('modal-title'),
            modalBody: document.getElementById('modal-body'),
            modalClose: document.getElementById('modal-close'),
            toastBox: document.getElementById('toast-box')
        };

        const units = {
            u1: new FlipUnit('unit-1'),
            u2: new FlipUnit('unit-2'),
            u3: new FlipUnit('unit-3')
        };

        let toastTimer = null;
        function escAttr(s) {
            return String(s == null ? '' : s)
                .replace(/&/g, '&')
                .replace(/"/g, '"')
                .replace(/</g, '<')
                .replace(/>/g, '>');
        }
        function showToast(text) {
            dom.toastBox.textContent = text;
            dom.toastBox.classList.remove('opacity-0');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => {
                dom.toastBox.classList.add('opacity-0');
            }, 2000);
        }

        // Apply Surface Polarity ('dark' | 'light')
        function setSurface(surface) {
            state.surface = surface;
            document.body.setAttribute('data-surface', surface);
            safeStorage.set('fliqlo_v3_surface', surface);
        }

        function toggleSurface() {
            const next = state.surface === 'dark' ? 'light' : 'dark';
            setSurface(next);
            showToast(next === 'dark' ? 'Dark surface' : 'Light ivory surface');
        }

        // Apply Accent Swatch
        function setAccent(accentId) {
            state.accent = accentId;
            document.body.setAttribute('data-accent', accentId);
            safeStorage.set('fliqlo_v3_accent', accentId);

            dom.swatchBtns.forEach(btn => {
                btn.classList.toggle('active', btn.dataset.accentSelect === accentId);
            });
        }

        // Apply Scale across both sliders
        function setScale(val) {
            const clamped = Math.min(1.05, Math.max(0.72, Number(val) || 1));
            state.scale = clamped;
            dom.clockScaleSlider.value = clamped;
            dom.timerScaleSlider.value = clamped;
            dom.clockStage.style.setProperty('--user-scale', clamped);
            safeStorage.set('fliqlo_v3_scale', clamped);
        }

        // Update 12/24 UI
        function updateFormatUI() {
            dom.btnFormatToggle.classList.toggle('is-24', state.is24Hour);
            dom.label12.classList.toggle('opacity-55', state.is24Hour);
            dom.label24.classList.toggle('opacity-55', !state.is24Hour);
        }

        // Update Desk Label
        function updateDeskLabelUI() {
            if (state.deskLabel && state.deskLabel.trim()) {
                dom.customNoteBadge.textContent = state.deskLabel.trim();
                dom.customNoteBadge.classList.remove('hidden');
            } else {
                dom.customNoteBadge.classList.add('hidden');
            }
        }

        // Toggle Center Control Panel Visibility (☰ / ✕)
        function setHudExpanded(expanded) {
            state.hudExpanded = expanded;
            if (!expanded) {
                state.themePopoverOpen = false;
                dom.themePopover.classList.add('is-closed');
            }
            dom.centerHud.classList.toggle('is-hidden', !expanded || state.mode === 'stopwatch');

            document.querySelectorAll('.btn-hud-toggle').forEach(btn => {
                btn.querySelector('.icon-menu').classList.toggle('hidden', expanded);
                btn.querySelector('.icon-close').classList.toggle('hidden', !expanded);
            });
        }

        // Toggle Theme Popover
        function toggleThemePopover(forceState) {
            const next = typeof forceState === 'boolean' ? forceState : !state.themePopoverOpen;
            if (next && !state.hudExpanded && state.mode !== 'stopwatch') {
                setHudExpanded(true);
            }
            state.themePopoverOpen = next;
            dom.themePopover.classList.toggle('is-closed', !next);
            if (next && state.mode === 'stopwatch') {
                // Temporarily allow centerHud wrapper so popover shows above stopwatch dock
                dom.centerHud.classList.remove('is-hidden');
            } else if (!next && state.mode === 'stopwatch') {
                dom.centerHud.classList.add('is-hidden');
            }
        }

        // Switch Modes ('clock' | 'timer' | 'stopwatch')
        function setMode(newMode) {
            state.mode = newMode;
            state.themePopoverOpen = false;
            dom.themePopover.classList.add('is-closed');

            // Update bottom mini-dock groups
            dom.dockGroupClock.classList.toggle('hidden', newMode !== 'clock');
            dom.dockGroupClock.classList.toggle('flex', newMode === 'clock');

            dom.dockGroupTimer.classList.toggle('hidden', newMode !== 'timer');
            dom.dockGroupTimer.classList.toggle('flex', newMode === 'timer');

            dom.dockGroupStopwatch.classList.toggle('hidden', newMode !== 'stopwatch');
            dom.dockGroupStopwatch.classList.toggle('flex', newMode === 'stopwatch');

            // Update center control panels
            dom.clockControlPanel.classList.toggle('hidden', newMode !== 'clock');
            dom.timerControlPanel.classList.toggle('hidden', newMode !== 'timer');

            setHudExpanded(newMode !== 'stopwatch');

            quietFrames = 2;
            units.u1.cancelAndSnap(null);
            units.u2.cancelAndSnap(null);
            units.u3.cancelAndSnap(null);
            updateDisplay(false);
        }

        // Master Render Loop
        function updateDisplay(animate = true) {
            let flipped = false;

            if (state.mode === 'clock') {
                const now = new Date();
                const rawH = clamp(now.getHours(), 0, 23);
                const mins = clamp(now.getMinutes(), 0, 59);
                const secs = clamp(now.getSeconds(), 0, 59);

                if (!state.is24Hour) {
                    dom.ampmBadge.textContent = rawH >= 12 ? 'PM' : 'AM';
                    dom.ampmBadge.classList.remove('hidden');
                    const h12 = clamp(rawH % 12 || 12, 1, 12);
                    if (units.u1.setValue(String(h12), animate)) flipped = true;
                } else {
                    dom.ampmBadge.classList.add('hidden');
                    if (units.u1.setValue(pad2(rawH), animate)) flipped = true;
                }

                if (units.u2.setValue(pad2(mins), animate)) flipped = true;

                if (state.showSeconds) {
                    dom.unit3.classList.remove('hidden');
                    dom.clockStage.classList.add('has-seconds');
                    if (units.u3.setValue(pad2(secs), animate)) flipped = true;
                } else {
                    dom.unit3.classList.add('hidden');
                    dom.clockStage.classList.remove('has-seconds');
                }
            } else if (state.mode === 'timer') {
                dom.ampmBadge.classList.add('hidden');
                dom.unit3.classList.add('hidden');
                dom.clockStage.classList.remove('has-seconds');

                const msLeft = timerRemainingMs(performance.now());
                const safeSec = msLeft <= 0 ? 0 : Math.ceil(msLeft / 1000);
                const mins = clamp(Math.floor(safeSec / 60), 0, 60);
                const secs = clamp(safeSec % 60, 0, 59);

                if (units.u1.setValue(pad2(mins), animate)) flipped = true;
                if (units.u2.setValue(pad2(secs), animate)) flipped = true;
            } else if (state.mode === 'stopwatch') {
                dom.ampmBadge.classList.add('hidden');
                dom.unit3.classList.add('hidden');
                dom.clockStage.classList.remove('has-seconds');

                const capped = Math.min(stopwatchMs(performance.now()), 99 * 60 * 1000 + 59 * 1000);
                const totalSec = Math.floor(capped / 1000);
                const mins = clamp(Math.floor(totalSec / 60), 0, 99);
                const secs = clamp(totalSec % 60, 0, 59);

                if (units.u1.setValue(pad2(mins), animate)) flipped = true;
                if (units.u2.setValue(pad2(secs), animate)) flipped = true;
            }

            if (flipped && animate && quietFrames <= 0) {
                audioEngine.playFlip();
            }
        }

        // High-Precision RequestAnimationFrame Tick
        function tick(now) {
            if (!alive()) return;

            if (state.timerRunning) {
                const left = timerRemainingMs(now);
                if (left <= 0) {
                    state.timerRemainingMs = 0;
                    state.timerEndsAt = null;
                    state.timerRunning = false;
                    updateTimerPlayUI();
                    showToast('Countdown complete!');
                }
            }

            if (state.swRunning) {
                const elapsed = stopwatchMs(now);
                if (elapsed >= SW_LIMIT_MS) {
                    state.swBaseMs = 99 * 60 * 1000 + 59 * 1000;
                    state.swStartedAt = null;
                    state.swRunning = false;
                    updateStopwatchPlayUI();
                    showToast('Stopwatch stopped at 99:59');
                }
            }

            const animate = quietFrames <= 0;
            if (quietFrames > 0) quietFrames -= 1;
            updateDisplay(animate);
            requestAnimationFrame(tick);
        }

        // Auto-hide UI after 3.8s of inactivity
        let idleTimer = null;
        function wakeUI() {
            document.body.classList.remove('ui-hidden');
            clearTimeout(idleTimer);
            idleTimer = setTimeout(() => {
                if (!state.themePopoverOpen && !state.lofiPlayerOpen && dom.modalBackdrop.classList.contains('hidden')) {
                    document.body.classList.add('ui-hidden');
                }
            }, 3800);
        }

        ['mousemove', 'mousedown', 'touchstart', 'keydown'].forEach(evt => {
            window.addEventListener(evt, wakeUI, { passive: true });
        });

        // Timer Helpers
        function setTimerDuration(mins) {
            const clamped = clamp(mins, 1, 60);
            state.timerMinutes = clamped;
            state.timerRunning = false;
            state.timerEndsAt = null;
            state.timerRemainingMs = clamped * 60 * 1000;
            quietFrames = 2;
            dom.timerDurationSlider.value = clamped;

            dom.timerPresetLbls.forEach(lbl => {
                const isMatch = Number(lbl.dataset.mins) === clamped;
                lbl.classList.toggle('opacity-100', isMatch);
                lbl.classList.toggle('opacity-65', !isMatch);
            });

            updateTimerPlayUI();
            units.u1.cancelAndSnap(null);
            units.u2.cancelAndSnap(null);
            updateDisplay(false);
        }

        function updateTimerPlayUI() {
            dom.iconTimerPlay.classList.toggle('hidden', state.timerRunning);
            dom.iconTimerPause.classList.toggle('hidden', !state.timerRunning);
        }

        function updateStopwatchPlayUI() {
            dom.iconSwPlay.classList.toggle('hidden', state.swRunning);
            dom.iconSwPause.classList.toggle('hidden', !state.swRunning);
        }

        // Lo-Fi Player UI Sync
        function updateLofiStationUI() {
            const st = audioEngine.stations[audioEngine.stationIndex];
            dom.lofiTrackTitle.textContent = st.title;
            dom.lofiTrackSub.textContent = st.sub;
            dom.lofiPlayer.classList.toggle('is-playing', audioEngine.lofiPlaying);
            dom.iconLofiPlay.classList.toggle('hidden', audioEngine.lofiPlaying);
            dom.iconLofiPause.classList.toggle('hidden', !audioEngine.lofiPlaying);
        }

        function toggleLofiPlayer(forceState) {
            state.lofiPlayerOpen = typeof forceState === 'boolean' ? forceState : !state.lofiPlayerOpen;
            dom.lofiPlayer.classList.toggle('is-closed', !state.lofiPlayerOpen);
            document.querySelectorAll('.btn-lofi-toggle').forEach(b => b.classList.toggle('is-active', state.lofiPlayerOpen));
        }

        // Inline Modal Helper (No alert/prompt/confirm)
        function openModal(title, htmlContent) {
            dom.modalTitle.textContent = title;
            dom.modalBody.innerHTML = htmlContent;
            dom.modalBackdrop.classList.remove('hidden');
            dom.modalBackdrop.classList.add('flex');
        }

        function closeModal() {
            dom.modalBackdrop.classList.add('hidden');
            dom.modalBackdrop.classList.remove('flex');
        }

        dom.modalClose.addEventListener('click', closeModal);
        dom.modalBackdrop.addEventListener('click', (e) => {
            if (e.target === dom.modalBackdrop) closeModal();
        });

        let fullscreenWarned = false;
        function warnFullscreen() {
            if (fullscreenWarned) return;
            fullscreenWarned = true;
            showToast('Fullscreen is not available in this view');
        }

        function toggleFullscreen() {
            try {
                const enabled = document.fullscreenEnabled || document.webkitFullscreenEnabled;
                if (!enabled) {
                    warnFullscreen();
                    return;
                }
                if (!document.fullscreenElement) {
                    const req = document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen;
                    if (!req) {
                        warnFullscreen();
                        return;
                    }
                    Promise.resolve(req.call(document.documentElement)).catch(() => warnFullscreen());
                } else {
                    const exit = document.exitFullscreen || document.webkitExitFullscreen;
                    if (exit) Promise.resolve(exit.call(document)).catch(() => {});
                }
            } catch (e) {
                warnFullscreen();
            }
        }

        // Wire Up All Event Listeners
        dom.swatchBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                setAccent(btn.dataset.accentSelect);
            });
        });

        dom.presetBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const p = btn.dataset.preset;
                setAccent(p);
                if (p === 'oled' || p === 'slate') setSurface('dark');
                if (p === 'paper') setSurface('light');
            });
        });

        document.querySelectorAll('.btn-surface-toggle').forEach(btn => {
            btn.addEventListener('click', toggleSurface);
        });

        document.querySelectorAll('.btn-hud-toggle').forEach(btn => {
            btn.addEventListener('click', () => setHudExpanded(!state.hudExpanded));
        });

        document.querySelectorAll('.btn-themes-open').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleThemePopover();
            });
        });

        document.addEventListener('click', (e) => {
            if (state.themePopoverOpen && !dom.centerHud.contains(e.target) && !e.target.closest('.btn-themes-open')) {
                toggleThemePopover(false);
            }
        });

        dom.clockScaleSlider.addEventListener('input', (e) => setScale(e.target.value));
        dom.timerScaleSlider.addEventListener('input', (e) => setScale(e.target.value));

        dom.btnFormatToggle.addEventListener('click', () => {
            state.is24Hour = !state.is24Hour;
            safeStorage.set('fliqlo_v3_24h', state.is24Hour);
            updateFormatUI();
            quietFrames = 2;
            units.u1.cancelAndSnap(null);
            updateDisplay(false);
        });

        dom.label12.addEventListener('click', () => { if (state.is24Hour) dom.btnFormatToggle.click(); });
        dom.label24.addEventListener('click', () => { if (!state.is24Hour) dom.btnFormatToggle.click(); });

        document.querySelectorAll('.btn-sound-toggle').forEach(btn => {
            btn.addEventListener('click', () => {
                const on = audioEngine.toggleFlip();
                document.querySelectorAll('.icon-sound-on').forEach(el => el.classList.toggle('hidden', !on));
                document.querySelectorAll('.icon-sound-off').forEach(el => el.classList.toggle('hidden', on));
                document.querySelectorAll('.btn-sound-toggle').forEach(el => el.classList.toggle('is-active', on));
                showToast(on ? 'Mechanical flip sound ON' : 'Mechanical flip sound OFF');
            });
        });

        document.querySelectorAll('.btn-fullscreen-toggle').forEach(btn => {
            btn.addEventListener('click', toggleFullscreen);
        });

        document.querySelectorAll('.btn-lofi-toggle').forEach(btn => {
            btn.addEventListener('click', () => toggleLofiPlayer());
        });

        dom.btnLofiClose.addEventListener('click', () => toggleLofiPlayer(false));
        dom.btnLofiPlay.addEventListener('click', () => {
            audioEngine.toggleLofi();
            updateLofiStationUI();
        });
        dom.btnLofiPrev.addEventListener('click', () => {
            audioEngine.switchStation(-1);
            updateLofiStationUI();
        });
        dom.btnLofiNext.addEventListener('click', () => {
            audioEngine.switchStation(1);
            updateLofiStationUI();
        });
        dom.btnLofiCycleLabel.addEventListener('click', () => {
            audioEngine.switchStation(1);
            updateLofiStationUI();
        });

        dom.btnSec.addEventListener('click', () => {
            state.showSeconds = !state.showSeconds;
            safeStorage.set('fliqlo_v3_sec', state.showSeconds);
            dom.btnSec.classList.toggle('is-active', state.showSeconds);
            quietFrames = 2;
            units.u3.cancelAndSnap(null);
            updateDisplay(false);
        });

        dom.btnMinimal.addEventListener('click', () => {
            state.minimalMode = !state.minimalMode;
            document.body.classList.toggle('minimal-mode', state.minimalMode);
            dom.btnMinimal.classList.toggle('is-active', state.minimalMode);
            showToast(state.minimalMode ? 'Minimalist mode ON' : 'Minimalist mode OFF');
        });

        dom.btnNote.addEventListener('click', () => {
            openModal('Desk Label', `
                <p class="text-xs opacity-70 mb-3">Display a subtle custom note in the bottom-right corner of the clock.</p>
                <input id="desk-label-input" type="text" maxlength="28" value="${state.deskLabel.replace(/"/g, '&quot;')}" placeholder="e.g., Deep Work • Study Session"
                    class="w-full bg-black/50 border border-white/15 rounded-lg px-3 py-2 text-xs text-white outline-none mb-3" />
                <div class="flex justify-end gap-2">
                    <button id="desk-label-clear" class="px-3 py-1.5 rounded-lg text-xs opacity-70 hover:opacity-100">Clear</button>
                    <button id="desk-label-save" class="px-3.5 py-1.5 rounded-lg text-xs font-bold text-black" style="background-color: var(--accent);">Save</button>
                </div>
            `);
            const input = document.getElementById('desk-label-input');
            input.focus();
            document.getElementById('desk-label-save').addEventListener('click', () => {
                state.deskLabel = input.value;
                safeStorage.set('fliqlo_v3_label', state.deskLabel);
                updateDeskLabelUI();
                closeModal();
            });
            document.getElementById('desk-label-clear').addEventListener('click', () => {
                state.deskLabel = '';
                safeStorage.set('fliqlo_v3_label', '');
                updateDeskLabelUI();
                closeModal();
            });
        });

        dom.btnHelp.addEventListener('click', () => {
            openModal('Keyboard Shortcuts', `
                <ul class="space-y-2 text-xs opacity-85">
                    <li class="flex justify-between"><span>Dark / Light Surface</span><kbd class="px-1.5 py-0.5 bg-white/10 rounded">L</kbd></li>
                    <li class="flex justify-between"><span>Start / Pause Timer</span><kbd class="px-1.5 py-0.5 bg-white/10 rounded">Space</kbd></li>
                    <li class="flex justify-between"><span>Reset Timer / Stopwatch</span><kbd class="px-1.5 py-0.5 bg-white/10 rounded">R</kbd></li>
                    <li class="flex justify-between"><span>Toggle Fullscreen</span><kbd class="px-1.5 py-0.5 bg-white/10 rounded">F</kbd></li>
                    <li class="flex justify-between"><span>Toggle Flip Sound</span><kbd class="px-1.5 py-0.5 bg-white/10 rounded">M</kbd></li>
                    <li class="flex justify-between"><span>Toggle Seconds (SEC)</span><kbd class="px-1.5 py-0.5 bg-white/10 rounded">S</kbd></li>
                    <li class="flex justify-between"><span>Toggle Theme Grid</span><kbd class="px-1.5 py-0.5 bg-white/10 rounded">T</kbd></li>
                </ul>
            `);
        });

        // Mode Navigation Buttons
        dom.btnNavClock.addEventListener('click', () => setMode('clock'));
        dom.btnNavTimer.addEventListener('click', () => setMode('timer'));
        dom.btnNavStopwatch.addEventListener('click', () => setMode('stopwatch'));
        document.querySelectorAll('.btn-go-home').forEach(btn => {
            btn.addEventListener('click', () => setMode('clock'));
        });

        // Countdown Timer Interactions
        dom.timerDurationSlider.addEventListener('input', (e) => setTimerDuration(e.target.value));
        dom.timerPresetLbls.forEach(lbl => {
            lbl.addEventListener('click', () => setTimerDuration(lbl.dataset.mins));
        });

        dom.btnTimerPlay.addEventListener('click', () => {
            const now = performance.now();
            if (!state.timerRunning) {
                if (timerRemainingMs(now) <= 0) {
                    state.timerRemainingMs = state.timerMinutes * 60 * 1000;
                } else {
                    state.timerRemainingMs = timerRemainingMs(now);
                }
                state.timerEndsAt = now + state.timerRemainingMs;
                state.timerRunning = true;
            } else {
                state.timerRemainingMs = timerRemainingMs(now);
                state.timerEndsAt = null;
                state.timerRunning = false;
            }
            updateTimerPlayUI();
        });

        dom.btnTimerReset.addEventListener('click', () => {
            setTimerDuration(state.timerMinutes);
        });

        // Stopwatch Interactions
        dom.btnSwPlay.addEventListener('click', () => {
            const now = performance.now();
            if (!state.swRunning) {
                if (state.swBaseMs >= SW_LIMIT_MS) state.swBaseMs = 0;
                state.swStartedAt = now;
                state.swRunning = true;
            } else {
                state.swBaseMs = Math.min(stopwatchMs(now), 99 * 60 * 1000 + 59 * 1000);
                state.swStartedAt = null;
                state.swRunning = false;
            }
            updateStopwatchPlayUI();
        });

        dom.btnSwReset.addEventListener('click', () => {
            state.swRunning = false;
            state.swStartedAt = null;
            state.swBaseMs = 0;
            quietFrames = 2;
            updateStopwatchPlayUI();
            units.u1.cancelAndSnap(null);
            units.u2.cancelAndSnap(null);
            updateDisplay(false);
        });

        // Global Keyboard Shortcuts
        window.addEventListener('keydown', (e) => {
            if (!alive()) return;
            if (!dom.modalBackdrop.classList.contains('hidden')) {
                if (e.key === 'Escape') closeModal();
                return;
            }
            const k = e.key.toLowerCase();
            if (k === 'l') toggleSurface();
            else if (k === 'f') toggleFullscreen();
            else if (k === 'm') document.querySelector('.btn-sound-toggle').click();
            else if (k === 's') dom.btnSec.click();
            else if (k === 't') toggleThemePopover();
            else if (k === 'r') {
                if (state.mode === 'timer') dom.btnTimerReset.click();
                else if (state.mode === 'stopwatch') dom.btnSwReset.click();
            } else if (e.code === 'Space') {
                if (state.mode === 'timer') {
                    e.preventDefault();
                    dom.btnTimerPlay.click();
                } else if (state.mode === 'stopwatch') {
                    e.preventDefault();
                    dom.btnSwPlay.click();
                }
            }
        });

        // Snap cleanly on tab wake
        document.addEventListener('visibilitychange', () => {
            if (!alive()) return;
            // Deadline-based timers already include time spent hidden.
            // Only snap the flaps so a resumed tab never finishes a half flip.
            if (!document.hidden) {
                quietFrames = 2;
                units.u1.cancelAndSnap(null);
                units.u2.cancelAndSnap(null);
                units.u3.cancelAndSnap(null);
                updateDisplay(false);
            }
        });

        // Initialize on Window Load
        function bootFliqlo() {
            if (!alive()) return;
            setSurface(state.surface);
            setAccent(state.accent);
            setScale(state.scale);
            updateFormatUI();
            updateDeskLabelUI();
            updateLofiStationUI();
            dom.btnSec.classList.toggle('is-active', state.showSeconds);
            setMode('clock');
            wakeUI();
            requestAnimationFrame(tick);
        }

        window.__fliqloStop = () => {
            if (window.__fliqloGen === BOOT) window.__fliqloGen += 1;
            try { audioEngine.stopLofi(); } catch (e) {}
        };

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', bootFliqlo, { once: true });
        } else {
            bootFliqlo();
        }
    
})();
