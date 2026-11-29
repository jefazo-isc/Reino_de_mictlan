class Creditos extends Phaser.Scene {
    constructor() {
        super({ key: 'Creditos' });
    }

    preload() {
        this.load.image('sky', 'assets/sky.webp');
        this.load.audio('musicaFondo', 'assets/sonido/menuMusica.mp3');
        this.load.image('yahir', 'assets/credits/yahir.webp');
        this.load.image('saul', 'assets/credits/saul.webp');
        this.load.image('carlos', 'assets/credits/carlos.webp');
    }

    create() {
        MobileSupport.hideControls();
        this.add.image(400, 300, 'sky');
        MenuMusicManager.ensurePlaying(this);

        this.add.text(400, 62, 'Créditos', {
            fontSize: '50px',
            fill: '#d97f29',
            fontFamily: 'Viva_Mexico_cabrones',
            strokeThickness: 5,
            stroke: '#661b06'
        }).setOrigin(0.5);

        const text0 = 'Materia: Tecnologías Web\nFecha: 18 de marzo de 2025';
        this.add.text(400, 130, text0, {
            fontSize: '25px',
            padding: { left: 5, right: 5, top: 5, bottom: 5 },
            fontFamily: 'Mayan',
            align: 'center',
            fill: '#d97f29',
            strokeThickness: 5,
            stroke: '#661b06'
        }).setOrigin(0.5);

        const text = 'Desarrollado por:\n- Yahir Guevara Cardona\n- Saul Alvarez Gaspar\n- Carlos Franco Acosta';
        this.add.text(400, 255, text, {
            fontSize: '25px',
            padding: { left: 5, right: 5, top: 5, bottom: 5 },
            fontFamily: 'Mayan',
            align: 'center',
            fill: '#d97f29',
            strokeThickness: 5,
            stroke: '#661b06'
        }).setOrigin(0.5);

        this.add.image(100, 475, 'yahir');
        this.add.image(250, 460, 'saul');
        this.add.image(450, 470, 'carlos');

        UIHelpers.createMusicButton(this, 760, 470, 1);

        UIHelpers.createNavButton(this, 760, 520, 'VOLVER', () => {
            this.scene.start('MainMenu', globalData);
        }).setOrigin(1, 0);
    }
}
