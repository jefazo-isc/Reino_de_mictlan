class Historia1 extends Phaser.Scene {
    constructor() {
        super({ key: 'Historia1' });
    }

    init(data) {
        globalData.score = (data && data.score) || 0;
        if (data && data.selectedCharacter) {
            globalData.selectedCharacter = data.selectedCharacter;
        }
    }

    preload() {
        this.load.image('Historia1', 'assets/Historia1.webp');
    }

    create() {
        MobileSupport.hideControls();

        this.add.image(400, 300, 'Historia1')
            .setDisplaySize(800, 600)
            .setDepth(0);

        this.add.text(400, 58, 'Escena 1:\nCamino al Señor de la Muerte', {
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
            'Después de una vida llena de berrinches, Tzilacatzin despertó en el Mictlán después de ser arrastrado ahí por el mismo señor del inframundo, Mictlantecuhtli. Ahora emprende su viaje para regresar a su mundo.',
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
            MenuMusicManager.stop(this);
            this.scene.start('Level1', globalData);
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
