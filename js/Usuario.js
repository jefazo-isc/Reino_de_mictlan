class Usuario extends Phaser.Scene {
    constructor() {
        super({ key: 'Usuario' });
    }

    preload() {
        this.load.image('sky', 'assets/sky.webp');
        this.load.audio('musicaFondo', 'assets/sonido/menuMusica.mp3');
    }

    create() {
        MobileSupport.hideControls();
        this.add.image(400, 300, 'sky');
        MenuMusicManager.ensurePlaying(this);

        let aliasString = '';

        this.add.text(400, 82, 'REINO DE MICTLÁN', {
            fontSize: '60px',
            fill: '#d97f29',
            fontFamily: 'Viva_Mexico_cabrones',
            strokeThickness: 5,
            stroke: '#661b06'
        }).setOrigin(0.5);

        const labelText = globalData.isMobile
            ? 'Toca e ingresa tu alias'
            : 'Ingresa tu alias';

        const aliasLabel = this.add.text(400, 175, labelText, {
            fontSize: '42px',
            padding: { left: 5, right: 5, top: 5, bottom: 5 },
            fontFamily: 'Mayan',
            fill: '#d97f29',
            strokeThickness: 3,
            stroke: '#661b06'
        }).setOrigin(0.5);

        const aliasText = this.add.text(400, 315, '', {
            fontSize: '40px',
            padding: { left: 5, right: 5, top: 5, bottom: 5 },
            fontFamily: 'Mayan',
            fill: '#fbc54e',
            strokeThickness: 4,
            stroke: '#661b06'
        }).setOrigin(0.5);

        if (!globalData.isMobile) {
            const box = this.add.graphics();
            box.fillStyle(0x1d0010, 0.55);
            box.fillRoundedRect(245, 282, 310, 66, 10);
            box.lineStyle(3, 0xfbc54e, 0.85);
            box.strokeRoundedRect(245, 282, 310, 66, 10);
            aliasText.setDepth(2);
        }

        const submitAlias = () => {
            const aliasRegex = /^[A-Za-z0-9_]{4,8}$/;
            globalData.registrado = new Date().toISOString().slice(0, 10);
            globalData.score = 0;
            globalData.vidas = 3;
            globalData.lives = 3;
            globalData.currentLevel = 1;

            if (aliasRegex.test(aliasString)) {
                RecordsStore.ensureAlias(aliasString);
                aliasLabel.setText('Alias registrado: ' + aliasString);
                globalData.alias = aliasString;
                MobileSupport.hideAliasInput();
                this.scene.start('Seleccionpersonaje', globalData);
            } else if (typeof Swal !== 'undefined') {
                Swal.fire({
                    icon: 'error',
                    title: 'Algo anda mal...',
                    text: 'Alias inválido (4-8, letras, dígitos o "_" )',
                    customClass: {
                        title: 'swal2-title',
                        content: 'swal2-content',
                        htmlContainer: 'swal2-html-container'
                    }
                });
            }
        };

        if (globalData.isMobile) {
            aliasText.setVisible(false);
            MobileSupport.showAliasInput({
                initialValue: aliasString,
                onInput: (val) => {
                    aliasString = val;
                    aliasText.setText(val);
                },
                onSubmit: () => submitAlias()
            });
        } else {
            const ignoreKeys = new Set([
                ' ', 'Enter', 'Shift', 'Control', 'Alt',
                'Insert', 'Tab', 'Escape', 'Home', 'PageUp', 'Delete',
                'End', 'PageDown', 'ArrowLeft', 'ArrowUp', 'Pause',
                'ArrowRight', 'ArrowDown',
                'F1', 'F2', 'F3', 'F4', 'F5', 'F6',
                'F7', 'F8', 'F9', 'F10', 'F11', 'F12'
            ]);

            const onKeyDown = (event) => {
                if (event.key === 'Enter') {
                    submitAlias();
                    return;
                }
                if (event.key === 'Backspace' && aliasString.length > 0) {
                    aliasString = aliasString.slice(0, -1);
                } else if (/^[A-Za-z0-9_]$/.test(event.key) && !ignoreKeys.has(event.key) && aliasString.length < 8) {
                    aliasString += event.key;
                }
                aliasText.setText(aliasString);
            };

            this.input.keyboard.on('keydown', onKeyDown);
            this.events.once('shutdown', () => {
                this.input.keyboard.off('keydown', onKeyDown);
            });
        }

        const startButton = this.add.text(400, 455, 'COMENZAR', {
            fontSize: '32px',
            padding: { left: 8, right: 8, top: 6, bottom: 6 },
            fontFamily: 'Mayan',
            fill: '#d97f29',
            strokeThickness: 5,
            stroke: '#661b06'
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', submitAlias);

        this.tweens.add({
            targets: startButton,
            alpha: 0.25,
            duration: 800,
            ease: 'Linear',
            yoyo: true,
            repeat: -1
        });

        UIHelpers.createMusicButton(this, 760, 470, 1);

        UIHelpers.createNavButton(this, 760, 520, 'VOLVER', () => {
            MobileSupport.hideAliasInput();
            this.scene.start('MainMenu', globalData);
        }).setOrigin(1, 0);

        this.events.once('shutdown', () => {
            MobileSupport.hideAliasInput();
        });
    }
}
