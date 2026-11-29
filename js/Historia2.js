class Historia2 extends Phaser.Scene {
    constructor() {
        super({ key: 'Historia2' });
    }

    preload() {
        this.load.image('Historia2', 'assets/Historia2.jpeg');
    }

    create() {
        MobileSupport.hideControls();

        this.add.image(400, 300, 'Historia2')
            .setDisplaySize(800, 600)
            .setDepth(0);

        this.add.text(400, 58, 'Escena 2:\nLas trampas del Puente', {
            fontSize: '38px',
            fill: '#d97f29',
            fontFamily: 'Viva_Mexico_cabrones',
            align: 'center',
            strokeThickness: 5,
            stroke: '#661b06',
            shadow: { offsetX: 2, offsetY: 2, color: '#000', blur: 2, fill: true }
        }).setOrigin(0.5).setDepth(1);

        const graphics = this.add.graphics();
        graphics.fillStyle(0x000000, 0.88);
        graphics.fillRect(50, 390, 700, 120);
        graphics.lineStyle(2, 0xFFFFFF, 1);
        graphics.strokeRect(50, 390, 700, 120);
        graphics.setDepth(2);

        this.add.text(400, 450,
            'La explosión de una bola de fuego logra empujar a Tzilacatzin a un precipicio, pero afortunadamente cae sobre un puente.',
            {
                fontSize: '20px',
                fill: '#d97f29',
                fontFamily: 'Mayan',
                wordWrap: { width: 650 },
                align: 'center',
                strokeThickness: 3,
                stroke: '#661b06'
            }
        ).setOrigin(0.5).setDepth(4);

        const continueButton = this.add.text(400, 545, 'CONTINUAR', {
            fontSize: '30px',
            padding: { left: 10, right: 10, top: 6, bottom: 6 },
            fontFamily: 'Mayan',
            fill: '#d97f29',
            strokeThickness: 5,
            stroke: '#661b06'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(5);

        continueButton.on('pointerdown', () => {
            this.scene.start('Puente', globalData);
        });

        this.tweens.add({
            targets: continueButton,
            alpha: 0.25,
            duration: 800,
            ease: 'Linear',
            yoyo: true,
            repeat: -1
        });
    }
}
