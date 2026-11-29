class Presentacion extends Phaser.Scene {
    constructor() {
        super({ key: 'Presentacion' });
    }

    preload() {
        this.load.image('sky', 'assets/sky.webp');
        this.load.audio('musicaFondo', 'assets/sonido/menuMusica.mp3');
    }

    create() {
        MobileSupport.hideControls();
        this.add.image(400, 300, 'sky');
        MenuMusicManager.ensurePlaying(this);

        this.add.text(400, 82, 'REINO DE MICTLÁN', {
            fontSize: '60px',
            fill: '#d97f29',
            fontFamily: 'Viva_Mexico_cabrones',
            strokeThickness: 5,
            stroke: '#661b06'
        }).setOrigin(0.5);

        const promptLabel = globalData.isMobile
            ? 'Toca la pantalla para continuar'
            : 'Presiona cualquier tecla para continuar';

        const text = this.add.text(400, 535, promptLabel, {
            fontSize: '28px',
            padding: { left: 6, right: 6, top: 6, bottom: 6 },
            fontFamily: 'Mayan',
            fill: '#d97f29',
            strokeThickness: 5,
            stroke: '#661b06'
        }).setOrigin(0.5);

        this.tweens.add({
            targets: text,
            alpha: 0,
            duration: 500,
            ease: 'Linear',
            yoyo: true,
            repeat: -1
        });

        const musicaButton = UIHelpers.createMusicButton(this, 760, 465, 1);

        const advance = () => {
            if (!this.scene.isActive()) return;
            this.scene.start('MainMenu', globalData);
        };

        this.input.keyboard.once('keydown', advance);

        if (globalData.isMobile) {
            this.input.on('pointerdown', (pointer, currentlyOver) => {
                if (currentlyOver && currentlyOver.includes(musicaButton)) return;
                advance();
            });
        }
    }
}
