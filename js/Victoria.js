class Victoria extends Phaser.Scene {
    constructor() {
        super({ key: 'Victoria' });
    }

    preload() {
        this.load.image('victoria', 'assets/victoria.webp');
        this.load.audio('win', 'assets/sonido/yay.wav');
        this.load.audio('youwin', 'assets/sonido/youwin.mp3');
    }

    create() {
        MobileSupport.hideControls();
        this.add.image(400, 300, 'victoria');

        this.add.text(400, 95, '¡GANASTE!', {
            fontSize: '60px',
            fill: '#e44217',
            fontFamily: 'Mayan',
            stroke: '#000000',
            strokeThickness: 5
        }).setOrigin(0.5);

        this.add.text(400, 245, '¡Felicidades, has completado el juego!', {
            fontSize: '30px',
            fill: '#e44217',
            fontFamily: 'Mayan',
            stroke: '#000000',
            strokeThickness: 5
        }).setOrigin(0.5);

        this.add.text(400, 320, globalData.alias || 'Jugador', {
            fontSize: '30px',
            fill: '#e44217',
            fontFamily: 'Mayan',
            stroke: '#000000',
            strokeThickness: 5
        }).setOrigin(0.5);

        this.add.text(400, 370, 'Tu puntaje:', {
            fontSize: '30px',
            fill: '#e44217',
            fontFamily: 'Mayan',
            stroke: '#000000',
            strokeThickness: 5
        }).setOrigin(0.5);

        this.add.text(400, 420, String(globalData.score || 0), {
            fontSize: '32px',
            fill: '#e44217',
            fontFamily: 'Mayan',
            stroke: '#000000',
            strokeThickness: 5
        }).setOrigin(0.5);

        UIHelpers.createNavButton(this, 50, 520, 'VOLVER AL MENU', () => {
            this.sound.stopAll();
            this.scene.start('MainMenu', globalData);
        });

        UIHelpers.createNavButton(this, 750, 520, 'VOLVER A INTENTARLO', () => {
            this.sound.stopAll();
            globalData.score = 0;
            globalData.vidas = 3;
            globalData.lives = 3;
            globalData.currentLevel = 1;
            this.scene.start('Level1', globalData);
        }).setOrigin(1, 0);

        if (globalData.musica) {
            this.time.delayedCall(500, () => {
                if (this.scene.isActive()) this.sound.play('win');
            });
            this.time.delayedCall(4000, () => {
                if (this.scene.isActive()) this.sound.play('youwin');
            });
        }

        RecordsStore.saveScore(globalData.alias, globalData.score);
    }
}
