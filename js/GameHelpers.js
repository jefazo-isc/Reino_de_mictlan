(function (global) {
    'use strict';

    const RECORDS_KEY = 'reino_mictlan_records';
    const LEGACY_ALIAS_RE = /^[A-Za-z0-9_]{4,8}$/;

    const RecordsStore = {
        getAllMap() {
            const merged = {};

            // Leer registros guardados en el formato anterior (claves sueltas por alias)
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (!key || key === RECORDS_KEY || !LEGACY_ALIAS_RE.test(key)) continue;
                try {
                    const parsed = JSON.parse(localStorage.getItem(key));
                    if (parsed && typeof parsed.score === 'number' && typeof parsed.registrado === 'string') {
                        merged[key] = {
                            score: parsed.score,
                            registrado: parsed.registrado
                        };
                    }
                } catch (_) {}
            }

            // Leer registros del espacio dedicado (tiene prioridad si existe puntaje mayor)
            try {
                const stored = JSON.parse(localStorage.getItem(RECORDS_KEY) || '{}');
                if (stored && typeof stored === 'object') {
                    Object.keys(stored).forEach((alias) => {
                        const entry = stored[alias];
                        if (entry && typeof entry.score === 'number' && typeof entry.registrado === 'string') {
                            const prev = merged[alias];
                            if (!prev || entry.score > prev.score) {
                                merged[alias] = {
                                    score: entry.score,
                                    registrado: entry.registrado
                                };
                            }
                        }
                    });
                }
            } catch (_) {}

            return merged;
        },

        ensureAlias(alias) {
            if (!alias) return;
            const records = this.getAllMap();
            if (!records[alias]) {
                records[alias] = {
                    score: 0,
                    registrado: new Date().toISOString().slice(0, 10)
                };
                localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
            }
        },

        saveScore(alias, score) {
            if (!alias) return;
            const numericScore = Number(score) || 0;
            const records = this.getAllMap();
            const today = new Date().toISOString().slice(0, 10);

            if (!records[alias]) {
                records[alias] = { score: numericScore, registrado: today };
            } else if (numericScore > records[alias].score) {
                records[alias].score = numericScore;
                records[alias].registrado = today;
            }
            localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
        },

        getSortedRecords() {
            const map = this.getAllMap();
            return Object.keys(map)
                .map((alias) => ({
                    alias,
                    score: map[alias].score,
                    registrado: map[alias].registrado
                }))
                .sort((a, b) => b.score - a.score);
        },

        clearAll() {
            localStorage.removeItem(RECORDS_KEY);
            const toDelete = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (!key || !LEGACY_ALIAS_RE.test(key)) continue;
                try {
                    const parsed = JSON.parse(localStorage.getItem(key));
                    if (parsed && typeof parsed.score === 'number' && typeof parsed.registrado === 'string') {
                        toDelete.push(key);
                    }
                } catch (_) {}
            }
            toDelete.forEach((k) => localStorage.removeItem(k));
        }
    };

    const MenuMusicManager = {
        unlockBound: false,

        _getSound(scene) {
            let sound = scene.sound.get('musicaFondo');
            if (!sound && scene.cache.audio.exists('musicaFondo')) {
                sound = scene.sound.add('musicaFondo', { loop: true });
            }
            return sound;
        },

        _bindUnlock(scene) {
            if (this.unlockBound) return;
            this.unlockBound = true;

            const tryStart = () => {
                this.unlockBound = false;
                if (scene.sound && scene.sound.context && scene.sound.context.state === 'suspended') {
                    scene.sound.context.resume().catch(() => {});
                }
                const sound = scene.sound && scene.sound.get('musicaFondo');
                if (sound && global.globalData && global.globalData.musica && !sound.isPlaying && !scene.sound.locked) {
                    try {
                        sound.play();
                    } catch (_) {}
                }
            };

            if (scene.sound && scene.sound.once) {
                scene.sound.once('unlocked', tryStart);
            }
            window.addEventListener('pointerdown', tryStart, { once: true, passive: true });
            window.addEventListener('keydown', tryStart, { once: true, passive: true });
        },

        ensurePlaying(scene) {
            const sound = this._getSound(scene);
            if (!sound) return null;

            if (scene.sound && scene.sound.locked) {
                this._bindUnlock(scene);
                return sound;
            }

            if (global.globalData.musica) {
                if (!sound.isPlaying) {
                    if (sound.isPaused) {
                        sound.resume();
                    } else {
                        sound.play();
                    }
                }
            } else if (sound.isPlaying) {
                sound.pause();
            }

            return sound;
        },

        toggle(scene) {
            const sound = this._getSound(scene);
            if (global.globalData.musica) {
                global.globalData.musica = false;
                if (sound && sound.isPlaying) {
                    sound.pause();
                }
            } else {
                global.globalData.musica = true;
                if (sound) {
                    if (sound.isPaused) {
                        sound.resume();
                    } else if (!sound.isPlaying) {
                        sound.play();
                    }
                }
            }
            return global.globalData.musica;
        },

        stop(scene) {
            const sound = scene.sound.get('musicaFondo');
            if (sound) {
                sound.stop();
            }
        }
    };

    const UIHelpers = {
        bindPulseHover(scene, target, duration) {
            const ms = duration || 500;
            target.on('pointerover', () => {
                scene.tweens.killTweensOf(target);
                scene.tweens.add({
                    targets: target,
                    alpha: 0.25,
                    duration: ms,
                    ease: 'Linear',
                    yoyo: true,
                    repeat: -1
                });
            });
            target.on('pointerout', () => {
                scene.tweens.killTweensOf(target);
                target.alpha = 1;
            });
        },

        createNavButton(scene, x, y, label, onClick, styleOverrides) {
            const style = Object.assign({
                fontSize: '30px',
                padding: { left: 8, right: 8, top: 6, bottom: 6 },
                fontFamily: 'Mayan',
                fill: '#fbc54e',
                strokeThickness: 6,
                stroke: '#1d0010'
            }, styleOverrides || {});

            const button = scene.add.text(x, y, label, style)
                .setInteractive({ useHandCursor: true })
                .on('pointerdown', onClick);

            this.bindPulseHover(scene, button, 500);
            return button;
        },

        createMusicButton(scene, x, y, originX) {
            const posX = x !== undefined ? x : 760;
            const posY = y !== undefined ? y : 470;
            const ox = originX !== undefined ? originX : 1;
            const getLabel = () => (global.globalData.musica ? 'Musica: ON' : 'Musica: OFF');

            const button = this.createNavButton(scene, posX, posY, getLabel(), () => {
                MenuMusicManager.toggle(scene);
                button.setText(getLabel());
            }).setOrigin(ox, 0);
            return button;
        },

        createLevelHUD(scene, opts) {
            const hudStyle = {
                fontSize: '24px',
                fill: '#FFF',
                fontFamily: 'Mayan',
                stroke: '#000000',
                strokeThickness: 4
            };
            const depth = opts.depth || 0;
            const yTop = opts.yTop !== undefined ? opts.yTop : 16;
            const scoreText = scene.add.text(16, yTop, 'Score: ' + (opts.score || 0), hudStyle).setDepth(depth);
            scene.add.text(165, yTop, 'Jugador: ' + (opts.alias || 'Invitado'), hudStyle).setDepth(depth);
            scene.add.text(445, yTop, 'Fecha: ' + (opts.fecha || ''), hudStyle).setDepth(depth);
            scene.add.text(16, opts.nivelY || 100, 'Nivel: ' + (opts.nivel || 1), hudStyle).setDepth(depth);
            return { scoreText };
        },

        attachCountdown(scene, opts) {
            let remaining = opts.seconds;
            const timerText = scene.add.text(opts.x !== undefined ? opts.x : 780, opts.y !== undefined ? opts.y : 64, `Tiempo: ${remaining}s`, {
                fontSize: '24px',
                fill: '#fbc54e',
                fontFamily: 'Mayan',
                stroke: '#000000',
                strokeThickness: 4
            }).setOrigin(1, 0).setDepth(opts.depth || 6);

            scene.time.addEvent({
                delay: 1000,
                repeat: opts.seconds - 1,
                callback: () => {
                    if (scene.gameOver || !scene.scene.isActive()) return;
                    remaining = Math.max(0, remaining - 1);
                    timerText.setText(`Tiempo: ${remaining}s`);
                    if (remaining <= 5) {
                        timerText.setFill('#ff5a36');
                    }
                    if (remaining === 0 && typeof opts.onComplete === 'function') {
                        opts.onComplete();
                    }
                }
            });

            return timerText;
        },

        attachPauseSystem(scene, options) {
            const opts = options || {};
            let overlay = null;
            let pauseTitle = null;
            let resumeButton = null;
            let menuButton = null;

            const pauseButton = scene.add.text(750, 32, '⏸', {
                fontSize: '32px',
                fill: '#fff',
                backgroundColor: '#00000077',
                padding: { x: 12, y: 6 }
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
            .setDepth(1000);

            const hideMenu = () => {
                if (overlay) { overlay.destroy(); overlay = null; }
                if (pauseTitle) { pauseTitle.destroy(); pauseTitle = null; }
                if (resumeButton) { resumeButton.destroy(); resumeButton = null; }
                if (menuButton) { menuButton.destroy(); menuButton = null; }
            };

            const pauseSystems = () => {
                scene.physics.world.pause();
                scene.time.paused = true;
                if (scene.tweens) scene.tweens.pauseAll();
                if (scene.anims) scene.anims.pauseAll();
            };

            const resumeSystems = () => {
                scene.physics.world.resume();
                scene.time.paused = false;
                if (scene.tweens) scene.tweens.resumeAll();
                if (scene.anims) scene.anims.resumeAll();
            };

            const showMenu = () => {
                hideMenu();
                overlay = scene.add.graphics().setDepth(999);
                overlay.fillStyle(0x000000, 0.72);
                overlay.fillRect(0, 0, 800, 600);

                pauseTitle = scene.add.text(400, 190, 'PAUSA', {
                    fontSize: '64px',
                    fill: '#FFD700',
                    fontFamily: 'Viva_Mexico_cabrones',
                    stroke: '#1d0010',
                    strokeThickness: 6
                }).setOrigin(0.5).setDepth(1000);

                resumeButton = scene.add.text(400, 300, 'Reanudar', {
                    fontSize: '42px',
                    fill: '#fbc54e',
                    fontFamily: 'Mayan',
                    backgroundColor: '#1d0010cc',
                    padding: { x: 24, y: 10 },
                    stroke: '#000000',
                    strokeThickness: 4
                })
                .setOrigin(0.5)
                .setInteractive({ useHandCursor: true })
                .setDepth(1000)
                .on('pointerdown', () => toggle());

                menuButton = scene.add.text(400, 385, 'Menú Principal', {
                    fontSize: '28px',
                    fill: '#d97f29',
                    fontFamily: 'Mayan',
                    backgroundColor: '#1d0010cc',
                    padding: { x: 18, y: 8 },
                    stroke: '#000000',
                    strokeThickness: 4
                })
                .setOrigin(0.5)
                .setInteractive({ useHandCursor: true })
                .setDepth(1000)
                .on('pointerdown', () => {
                    hideMenu();
                    scene.isPaused = false;
                    resumeSystems();
                    if (scene.musica) scene.musica.stop();
                    global.MobileSupport.hideControls();
                    if (typeof opts.onMenuExit === 'function') {
                        opts.onMenuExit();
                    }
                    scene.scene.start('MainMenu', global.globalData);
                });
            };

            const toggle = () => {
                if (scene.gameOver) return;
                scene.isPaused = !scene.isPaused;

                if (scene.isPaused) {
                    pauseSystems();
                    if (scene.musica && scene.musica.isPlaying) scene.musica.pause();
                    global.MobileSupport.hideControls();
                    showMenu();
                } else {
                    resumeSystems();
                    if (scene.musica && global.globalData.musica && !scene.musica.isPlaying) {
                        scene.musica.resume();
                    }
                    hideMenu();
                    global.MobileSupport.showControls({ showAttack: Boolean(opts.showAttack) });
                }
            };

            pauseButton.on('pointerdown', toggle);

            scene.events.once('shutdown', () => {
                hideMenu();
                if (scene.isPaused) {
                    scene.isPaused = false;
                    resumeSystems();
                } else if (scene.anims && scene.anims.paused) {
                    scene.anims.resumeAll();
                }
            });

            return { toggle, pauseButton, hideMenu };
        }
    };

    const CharacterAssets = {
        getPrefix() {
            return global.globalData.selectedCharacter === 'character1' ? 'p1' : 'p2';
        },

        getAtlasKey(prefix) {
            const p = prefix || this.getPrefix();
            return `char_${p}`;
        },

        preload(scene, prefix) {
            const p = prefix || this.getPrefix();
            const atlasKey = this.getAtlasKey(p);

            if (!scene.textures.exists(atlasKey)) {
                scene.load.atlas(atlasKey, `assets/atlas/char_${p}.webp`, `assets/atlas/char_${p}.json`);
            }

            return {
                atlasKey,
                parado: 'Parado',
                walk: (i) => `caminar${i}`,
                jumpLeft: (i) => `saltoi${i}`,
                jumpRight: (i) => `saltod${i}`
            };
        },

        createAnimations(scene, prefix) {
            const p = prefix || this.getPrefix();
            const atlasKey = this.getAtlasKey(p);
            const keys = {
                walkLeft: `${p}_walk_left`,
                walkRight: `${p}_walk_right`,
                jumpLeft: `${p}_jump_left`,
                jumpRight: `${p}_jump_right`
            };

            const ensure = (key, frames, frameRate) => {
                if (scene.anims.exists(key)) return;
                scene.anims.create({
                    key,
                    frames,
                    frameRate,
                    repeat: -1
                });
            };

            ensure(
                keys.walkLeft,
                Array.from({ length: 12 }, (_, i) => ({ key: atlasKey, frame: `caminar${i + 1}` })),
                12
            );
            ensure(
                keys.walkRight,
                Array.from({ length: 12 }, (_, i) => ({ key: atlasKey, frame: `caminar${i + 13}` })),
                12
            );
            ensure(
                keys.jumpLeft,
                Array.from({ length: 9 }, (_, i) => ({ key: atlasKey, frame: `saltoi${i + 1}` })),
                12
            );
            ensure(
                keys.jumpRight,
                Array.from({ length: 9 }, (_, i) => ({ key: atlasKey, frame: `saltod${i + 1}` })),
                12
            );

            return keys;
        }
    };

    global.RecordsStore = RecordsStore;
    global.MenuMusicManager = MenuMusicManager;
    global.UIHelpers = UIHelpers;
    global.CharacterAssets = CharacterAssets;
})(window);
