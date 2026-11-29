class Records extends Phaser.Scene {
    constructor() {
        super({ key: 'Records' });
    }

    preload() {
        this.load.image('sky', 'assets/sky.webp');
        this.load.audio('musicaFondo', 'assets/sonido/menuMusica.mp3');
    }

    create() {
        MobileSupport.hideControls();
        this.add.image(400, 300, 'sky');
        MenuMusicManager.ensurePlaying(this);

        const textStyle = {
            fontSize: '28px',
            padding: { left: 5, right: 5, top: 5, bottom: 5 },
            fontFamily: 'Mayan',
            fill: '#d97f29',
            strokeThickness: 5,
            stroke: '#661b06'
        };

        this.add.text(400, 75, 'PUNTAJES', {
            fontSize: '60px',
            fill: '#d97f29',
            fontFamily: 'Viva_Mexico_cabrones',
            strokeThickness: 5,
            stroke: '#661b06'
        }).setOrigin(0.5);

        this.add.text(100, 145, 'Alias', textStyle);
        this.add.text(335, 145, 'Score', textStyle);
        this.add.text(520, 145, 'Fecha', textStyle);

        const records = RecordsStore.getSortedRecords().slice(0, 7);

        if (records.length === 0) {
            this.add.text(400, 290, 'Sin puntajes registrados todavía', {
                fontSize: '26px',
                fontFamily: 'Mayan',
                fill: '#fbc54e',
                strokeThickness: 4,
                stroke: '#1d0010'
            }).setOrigin(0.5);
        } else {
            let yPos = 195;
            records.forEach((record) => {
                this.add.text(100, yPos, record.alias, textStyle);
                this.add.text(335, yPos, String(record.score), textStyle);
                this.add.text(520, yPos, record.registrado, textStyle);
                yPos += 38;
            });
        }

        UIHelpers.createMusicButton(this, 760, 470, 1);

        UIHelpers.createNavButton(this, 760, 520, 'VOLVER', () => {
            this.scene.start('MainMenu', globalData);
        }).setOrigin(1, 0);
    }
}
