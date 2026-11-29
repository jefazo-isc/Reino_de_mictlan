class Seleccionpersonaje extends Phaser.Scene {
    constructor() {
        super({ key: 'Seleccionpersonaje' });
    }

    preload() {
        this.load.image('background', 'assets/sky.webp');
        CharacterAssets.preload(this, 'p1');
        CharacterAssets.preload(this, 'p2');
    }

    create() {
        MobileSupport.hideControls();
        MenuMusicManager.ensurePlaying(this);

        this.add.image(400, 300, 'background').setScale(1);

        this.add.text(400, 95, 'SELECCIONA TU PERSONAJE', {
            fontSize: '32px',
            fill: '#FFD700',
            fontFamily: 'Mayan',
            fontStyle: 'bold'
        }).setOrigin(0.5).setShadow(2, 2, '#000', 4);

        const hint = globalData.isMobile
            ? 'Toca o arrastra un personaje al cuadro'
            : 'Arrastra o haz clic en un personaje para seleccionarlo';

        this.add.text(400, 145, hint, {
            fontSize: '20px',
            fontFamily: 'Mayan',
            fill: '#FFF'
        }).setOrigin(0.5).setShadow(1, 1, '#000', 2);

        this.add.graphics()
            .lineStyle(6, 0xA0522D)
            .fillStyle(0x8B4513, 0.3)
            .strokeRect(325, 225, 150, 150)
            .fillRect(325, 225, 150, 150);

        this.emptyBoxText = this.add.text(400, 300, 'Arrastra aquí', {
            fontSize: '16px',
            fill: '#FFD700',
            fontStyle: 'italic'
        }).setOrigin(0.5);

        this.character1 = this.add.image(250, 440, 'char_p1', 'Parado')
            .setInteractive({ draggable: true, useHandCursor: true })
            .setData('charId', 'character1')
            .setData('homeX', 250)
            .setData('homeY', 440);

        this.character2 = this.add.image(550, 440, 'char_p2', 'Parado')
            .setInteractive({ draggable: true, useHandCursor: true })
            .setData('charId', 'character2')
            .setData('homeX', 550)
            .setData('homeY', 440);

        this.add.text(250, 490, 'Personaje 1', {
            fontSize: '20px',
            fill: '#FFD700',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(550, 490, 'Personaje 2', {
            fontSize: '20px',
            fill: '#FFD700',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        const selectCharacter = (chosen) => {
            const other = chosen === this.character1 ? this.character2 : this.character1;

            globalData.selectedCharacter = chosen.getData('charId');
            this.emptyBoxText.setVisible(false);

            chosen.setPosition(400, 300).setScale(1.15).setAlpha(1).setDepth(10);
            other.setPosition(other.getData('homeX'), other.getData('homeY'))
                .setScale(1)
                .setAlpha(0.65)
                .setDepth(5);

            this.startButton.setAlpha(1);
            this.startLabel.setAlpha(1);
        };

        let dragMoved = false;

        this.input.on('dragstart', (pointer, gameObject) => {
            dragMoved = false;
            gameObject.setScale(1.15).setAlpha(0.85).setDepth(20);
        });

        this.input.on('drag', (pointer, gameObject, dragX, dragY) => {
            if (Math.hypot(dragX - gameObject.input.dragStartX, dragY - gameObject.input.dragStartY) > 10) {
                dragMoved = true;
            }
            gameObject.x = dragX;
            gameObject.y = dragY;
        });

        this.input.on('dragend', (pointer, gameObject) => {
            const droppedInside =
                gameObject.x > 315 && gameObject.x < 485 &&
                gameObject.y > 215 && gameObject.y < 385;

            if (!dragMoved || droppedInside) {
                selectCharacter(gameObject);
            } else if (globalData.selectedCharacter === gameObject.getData('charId')) {
                selectCharacter(gameObject);
            } else {
                gameObject.setPosition(gameObject.getData('homeX'), gameObject.getData('homeY'))
                    .setScale(1)
                    .setAlpha(globalData.selectedCharacter ? 0.65 : 1)
                    .setDepth(5);
            }
        });

        this.startButton = this.add.graphics()
            .fillStyle(0x8B4513, 0.9)
            .fillRoundedRect(290, 520, 220, 52, 10)
            .lineStyle(2, 0xFFD700, 1)
            .strokeRoundedRect(290, 520, 220, 52, 10)
            .setInteractive(new Phaser.Geom.Rectangle(290, 520, 220, 52), Phaser.Geom.Rectangle.Contains)
            .on('pointerdown', () => this.startGame())
            .setAlpha(0.45)
            .setDepth(15);

        this.startLabel = this.add.text(400, 546, 'INICIAR JUEGO', {
            fontSize: '22px',
            fill: '#FFD700',
            fontFamily: 'Mayan',
            fontStyle: 'bold'
        }).setOrigin(0.5).setAlpha(0.45).setDepth(16);
    }

    startGame() {
        if (globalData.selectedCharacter === null) return;
        this.cameras.main.fade(400, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('Historia1', globalData);
        });
    }
}
