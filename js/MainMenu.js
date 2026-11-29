class MainMenu extends Phaser.Scene {
    constructor() {
        super({ key: 'MainMenu' });
    }

    preload() {
        this.load.image('sky', 'assets/sky.webp');
        this.load.audio('musicaFondo', 'assets/sonido/menuMusica.mp3');
    }

    create() {
        MobileSupport.hideControls();
        this.add.image(400, 300, 'sky');
        MenuMusicManager.ensurePlaying(this);

        globalData.score = 0;
        globalData.vidas = 3;
        globalData.lives = 3;
        globalData.alias = '';
        globalData.selectedCharacter = null;
        globalData.registrado = '';

        this.add.text(400, 82, 'REINO DE MICTLÁN', {
            fontSize: '60px',
            fill: '#d97f29',
            fontFamily: 'Viva_Mexico_cabrones',
            strokeThickness: 5,
            stroke: '#661b06'
        }).setOrigin(0.5);

        const menuStyle = {
            fontSize: '32px',
            fill: '#d97f29',
            strokeThickness: 5,
            stroke: '#661b06'
        };

        UIHelpers.createNavButton(this, 400, 215, 'INICIAR VIAJE', () => {
            this.scene.start('Usuario', globalData);
        }, menuStyle).setOrigin(0.5);

        UIHelpers.createNavButton(this, 400, 310, 'VER PUNTAJES', () => {
            this.scene.start('Records', globalData);
        }, menuStyle).setOrigin(0.5);

        UIHelpers.createNavButton(this, 400, 405, 'INSTRUCCIONES', () => {
            this.scene.start('Instrucciones', globalData);
        }, menuStyle).setOrigin(0.5);

        UIHelpers.createNavButton(this, 400, 500, 'CRÉDITOS', () => {
            this.scene.start('Creditos', globalData);
        }, menuStyle).setOrigin(0.5);

        UIHelpers.createMusicButton(this, 760, 470, 1);
    }
}
