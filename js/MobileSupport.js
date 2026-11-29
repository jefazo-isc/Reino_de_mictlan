(function (global) {
    'use strict';

    function detectMobileDevice() {
        const ua = navigator.userAgent || '';
        const uaDataMobile = Boolean(navigator.userAgentData && navigator.userAgentData.mobile === true);
        const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i;
        const isIPadOS = /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
        const isCoarseTouch = Boolean(
            window.matchMedia &&
            window.matchMedia('(pointer: coarse)').matches &&
            navigator.maxTouchPoints > 0
        );
        return uaDataMobile || mobileRegex.test(ua) || isIPadOS || isCoarseTouch;
    }

    const isMobile = detectMobileDevice();
    const state = {
        left: false,
        right: false,
        jump: false,
        attack: false,
        attackJustPressed: false
    };

    const pointerMap = new Map();
    let controlsInitialized = false;
    let aliasCleanup = null;
    let attackCooldownTimer = null;

    function syncControlFlags() {
        const active = new Set(pointerMap.values());
        const nextAttack = active.has('attack');
        if (nextAttack && !state.attack) {
            state.attackJustPressed = true;
        }
        state.left = active.has('left');
        state.right = active.has('right');
        state.jump = active.has('jump');
        state.attack = nextAttack;

        const buttons = document.querySelectorAll('#mobile-controls [data-control]');
        buttons.forEach((btn) => {
            const ctrl = btn.getAttribute('data-control');
            btn.classList.toggle('is-pressed', active.has(ctrl));
        });
    }

    function controlFromPoint(clientX, clientY) {
        const el = document.elementFromPoint(clientX, clientY);
        const btn = el && el.closest ? el.closest('#mobile-controls [data-control]') : null;
        return btn ? btn.getAttribute('data-control') : null;
    }

    function clearPointer(pointerId) {
        if (pointerMap.delete(pointerId)) {
            syncControlFlags();
        }
    }

    function resetControls() {
        pointerMap.clear();
        state.left = false;
        state.right = false;
        state.jump = false;
        state.attack = false;
        state.attackJustPressed = false;
        const buttons = document.querySelectorAll('#mobile-controls [data-control]');
        buttons.forEach((btn) => btn.classList.remove('is-pressed'));
    }

    function initMobileUI() {
        if (!isMobile || controlsInitialized) return;
        controlsInitialized = true;

        document.body.classList.add('mobile-mode');

        const controlsEl = document.getElementById('mobile-controls');
        if (!controlsEl) return;

        // Evitar scroll/zoom accidental o menú contextual sobre los botones táctiles
        controlsEl.addEventListener('contextmenu', (e) => e.preventDefault());

        const leftPad = controlsEl.querySelector('.mobile-pad-left');
        if (leftPad) {
            leftPad.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                const ctrl = controlFromPoint(e.clientX, e.clientY);
                if (ctrl === 'left' || ctrl === 'right') {
                    pointerMap.set(e.pointerId, ctrl);
                    if (leftPad.setPointerCapture) {
                        try { leftPad.setPointerCapture(e.pointerId); } catch (_) {}
                    }
                    syncControlFlags();
                }
            });

            leftPad.addEventListener('pointermove', (e) => {
                if (!pointerMap.has(e.pointerId)) return;
                e.preventDefault();
                const ctrl = controlFromPoint(e.clientX, e.clientY);
                if (ctrl === 'left' || ctrl === 'right') {
                    if (pointerMap.get(e.pointerId) !== ctrl) {
                        pointerMap.set(e.pointerId, ctrl);
                        syncControlFlags();
                    }
                } else {
                    clearPointer(e.pointerId);
                }
            });

            leftPad.addEventListener('pointerup', (e) => {
                e.preventDefault();
                clearPointer(e.pointerId);
            });
            leftPad.addEventListener('pointercancel', (e) => clearPointer(e.pointerId));
            leftPad.addEventListener('lostpointercapture', (e) => clearPointer(e.pointerId));
        }

        const rightButtons = controlsEl.querySelectorAll('.mobile-pad-right [data-control]');
        rightButtons.forEach((btn) => {
            const ctrl = btn.getAttribute('data-control');
            btn.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                pointerMap.set(e.pointerId, ctrl);
                if (btn.setPointerCapture) {
                    try { btn.setPointerCapture(e.pointerId); } catch (_) {}
                }
                vibrate(12);
                syncControlFlags();
            });
            btn.addEventListener('pointerup', (e) => {
                e.preventDefault();
                clearPointer(e.pointerId);
            });
            btn.addEventListener('pointercancel', (e) => clearPointer(e.pointerId));
            btn.addEventListener('lostpointercapture', (e) => clearPointer(e.pointerId));
        });

        const fsBtn = document.getElementById('btn-mobile-fullscreen');
        if (fsBtn && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
            fsBtn.hidden = false;
            fsBtn.addEventListener('click', () => {
                const root = document.documentElement;
                const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
                if (!isFs) {
                    const req = root.requestFullscreen || root.webkitRequestFullscreen;
                    if (req) {
                        Promise.resolve(req.call(root)).catch(() => {});
                    }
                } else {
                    const exit = document.exitFullscreen || document.webkitExitFullscreen;
                    if (exit) {
                        Promise.resolve(exit.call(document)).catch(() => {});
                    }
                }
            });
        }

        window.addEventListener('blur', resetControls);
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) resetControls();
        });
    }

    function showControls(options) {
        if (!isMobile) return;
        initMobileUI();

        const opts = options || {};
        const controlsEl = document.getElementById('mobile-controls');
        const attackBtn = document.getElementById('btn-mobile-attack');
        if (controlsEl) {
            controlsEl.hidden = false;
        }
        if (attackBtn) {
            attackBtn.hidden = !opts.showAttack;
        }
    }

    function hideControls() {
        resetControls();
        resetAttackCooldown();
        if (!isMobile) return;
        const controlsEl = document.getElementById('mobile-controls');
        if (controlsEl) {
            controlsEl.hidden = true;
        }
    }

    function startAttackCooldown(durationMs) {
        if (!isMobile) return;
        const attackBtn = document.getElementById('btn-mobile-attack');
        if (!attackBtn) return;

        const ms = durationMs || 1000;
        if (attackCooldownTimer) {
            window.clearTimeout(attackCooldownTimer);
            attackCooldownTimer = null;
        }
        attackBtn.classList.remove('is-cooldown');
        attackBtn.style.setProperty('--attack-cooldown', `${ms}ms`);
        void attackBtn.offsetWidth;
        attackBtn.classList.add('is-cooldown');
        attackBtn.setAttribute('aria-disabled', 'true');

        attackCooldownTimer = window.setTimeout(() => {
            attackCooldownTimer = null;
            attackBtn.classList.remove('is-cooldown');
            attackBtn.removeAttribute('aria-disabled');
        }, ms);
    }

    function resetAttackCooldown() {
        if (attackCooldownTimer) {
            window.clearTimeout(attackCooldownTimer);
            attackCooldownTimer = null;
        }
        const attackBtn = document.getElementById('btn-mobile-attack');
        if (attackBtn) {
            attackBtn.classList.remove('is-cooldown');
            attackBtn.removeAttribute('aria-disabled');
        }
    }

    function consumeAttackJustPressed() {
        const pressed = state.attackJustPressed;
        state.attackJustPressed = false;
        return pressed;
    }

    function showAliasInput(options) {
        if (!isMobile) return;
        initMobileUI();
        hideAliasInput();

        const overlay = document.getElementById('mobile-alias-overlay');
        const input = document.getElementById('mobile-alias-input');
        if (!overlay || !input) return;

        const opts = options || {};
        input.value = opts.initialValue || '';
        overlay.hidden = false;

        const handleInput = () => {
            const sanitized = input.value.replace(/[^A-Za-z0-9_]/g, '').slice(0, 8);
            if (sanitized !== input.value) {
                input.value = sanitized;
            }
            if (typeof opts.onInput === 'function') {
                opts.onInput(sanitized);
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                input.blur();
                if (typeof opts.onSubmit === 'function') {
                    opts.onSubmit(input.value);
                }
            }
        };

        input.addEventListener('input', handleInput);
        input.addEventListener('keydown', handleKeyDown);

        aliasCleanup = () => {
            input.removeEventListener('input', handleInput);
            input.removeEventListener('keydown', handleKeyDown);
            input.blur();
            overlay.hidden = true;
        };
    }

    function hideAliasInput() {
        if (aliasCleanup) {
            aliasCleanup();
            aliasCleanup = null;
            return;
        }
        const overlay = document.getElementById('mobile-alias-overlay');
        if (overlay) overlay.hidden = true;
    }

    function bindScaleRefresh(game) {
        if (!isMobile || !game || !game.scale) return;
        const refresh = () => {
            window.setTimeout(() => {
                if (game.scale) {
                    game.scale.refresh();
                }
            }, 80);
        };
        window.addEventListener('resize', refresh);
        window.addEventListener('orientationchange', refresh);
    }

    function vibrate(pattern) {
        if (!isMobile || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
        try {
            navigator.vibrate(pattern || 12);
        } catch (_) {}
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initMobileUI);
    } else {
        initMobileUI();
    }

    global.MobileSupport = {
        isMobile,
        state,
        initMobileUI,
        showControls,
        hideControls,
        resetControls,
        consumeAttackJustPressed,
        showAliasInput,
        hideAliasInput,
        bindScaleRefresh,
        vibrate,
        startAttackCooldown,
        resetAttackCooldown
    };
})(window);
