class Instrucciones extends Phaser.Scene {
    constructor() {
        super({ key: 'Instrucciones' });
    }

    preload() {
        this.load.image('sky', 'assets/sky.webp');
        this.load.audio('musicaFondo', 'assets/sonido/menuMusica.mp3');
    }

    create() {
        MobileSupport.hideControls();
        this.add.image(400, 300, 'sky');
        MenuMusicManager.ensurePlaying(this);

        this.add.text(400, 62, 'INSTRUCCIONES', {
            fontSize: '56px',
            fill: '#d97f29',
            fontFamily: 'Viva_Mexico_cabrones',
            strokeThickness: 5,
            stroke: '#661b06'
        }).setOrigin(0.5);

        const card = this.add.graphics();
        card.fillStyle(0x000000, 0.72);
        card.fillRoundedRect(55, 115, 690, 335, 14);
        card.lineStyle(3, 0xfbc54e, 0.85);
        card.strokeRoundedRect(55, 115, 690, 335, 14);

        const lines = globalData.isMobile
            ? [
                '¿Cómo jugar en móvil?',
                '• Usa los botones ◀ y ▶ para moverte',
                '• Toca ▲ para saltar sobre las plataformas',
                '• Evita las bolas de fuego y las lanzas en el aire',
                '• Recoge flores, lanzas clavadas y hongos para sumar puntos',
                '• En el nivel final toca 🔥 para atacar al jefe',
                '¡Buena suerte!'
            ]
            : [
                '¿Cómo jugar?',
                '• Usa las flechas del teclado para moverte',
                '• Usa la flecha hacia arriba para saltar',
                '• Evita a los enemigos, bolas de fuego y lanzas',
                '• Obtienes puntos al recoger flores, lanzas y hongos',
                '• En el nivel final dispara con la barra espaciadora',
                '¡Buena suerte!'
            ];

        this.add.text(400, 282, lines.join('\n'), {
            fontSize: '21px',
            fill: '#fbc54e',
            fontFamily: 'Mayan',
            align: 'center',
            lineSpacing: 12,
            wordWrap: { width: 650 },
            strokeThickness: 4,
            stroke: '#1d0010'
        }).setOrigin(0.5);

        UIHelpers.createMusicButton(this, 760, 470, 1);

        UIHelpers.createNavButton(this, 760, 520, 'VOLVER', () => {
            this.scene.start('MainMenu', globalData);
        }).setOrigin(1, 0);
    }
}
