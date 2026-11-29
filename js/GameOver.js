class GameOver extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOver' });
    }

    preload() {
        this.load.image('lose', 'assets/lose.webp');
        this.load.audio('lose_sound', 'assets/sonido/you_lose.mp3');
        this.load.audio('loseMusic', 'assets/sonido/lose_music.m4a');
    }

    create() {
        MobileSupport.hideControls();
        this.add.image(400, 300, 'lose');

        this.add.text(400, 210, '¡GAME OVER!', {
            fontSize: '60px',
            fill: '#FF0000',
            fontFamily: 'Mayan',
            stroke: '#000000',
            strokeThickness: 5
        }).setOrigin(0.5);

        this.add.text(400, 320, globalData.alias || 'Jugador', {
            fontSize: '30px',
            fill: '#FF0000',
            fontFamily: 'Mayan',
            stroke: '#000000',
            strokeThickness: 5
        }).setOrigin(0.5);

        this.add.text(400, 380, 'Tu puntaje:', {
            fontSize: '30px',
            fill: '#FF0000',
            fontFamily: 'Mayan',
            stroke: '#000000',
            strokeThickness: 5
        }).setOrigin(0.5);

        this.add.text(400, 430, String(globalData.score || 0), {
            fontSize: '32px',
            fill: '#FF0000',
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
                if (this.scene.isActive()) this.sound.play('loseMusic');
            });
            this.time.delayedCall(4000, () => {
                if (this.scene.isActive()) this.sound.play('lose_sound');
            });
        }

        RecordsStore.saveScore(globalData.alias, globalData.score);
    }
}
