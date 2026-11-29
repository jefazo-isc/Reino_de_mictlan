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
            fontSize: '26px',
            padding: { left: 5, right: 5, top: 5, bottom: 5 },
            fontFamily: 'Mayan',
            fill: '#d97f29',
            strokeThickness: 5,
            stroke: '#661b06'
        };

        this.add.text(400, 72, 'PUNTAJES', {
            fontSize: '60px',
            fill: '#d97f29',
            fontFamily: 'Viva_Mexico_cabrones',
            strokeThickness: 5,
            stroke: '#661b06'
        }).setOrigin(0.5);

        this.add.text(70, 142, '#', textStyle);
        this.add.text(130, 142, 'Alias', textStyle);
        this.add.text(345, 142, 'Score', textStyle);
        this.add.text(520, 142, 'Fecha', textStyle);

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
            let yPos = 192;
            records.forEach((record, index) => {
                this.add.text(70, yPos, String(index + 1), textStyle);
                this.add.text(130, yPos, record.alias, textStyle);
                this.add.text(345, yPos, String(record.score), textStyle);
                this.add.text(520, yPos, record.registrado, textStyle);
                yPos += 38;
            });

            UIHelpers.createNavButton(this, 45, 520, 'BORRAR PUNTAJES', () => {
                const resetRecords = () => {
                    RecordsStore.clearAll();
                    this.scene.restart();
                };
                if (typeof Swal !== 'undefined') {
                    Swal.fire({
                        icon: 'warning',
                        title: '¿Borrar puntajes?',
                        text: 'Se eliminarán todos los récords guardados en este dispositivo.',
                        showCancelButton: true,
                        confirmButtonText: 'Sí, borrar',
                        cancelButtonText: 'Cancelar'
                    }).then((res) => {
                        if (res.isConfirmed) resetRecords();
                    });
                } else {
                    resetRecords();
                }
            }, { fontSize: '24px', fill: '#ff7043' });
        }

        UIHelpers.createMusicButton(this, 760, 470, 1);

        UIHelpers.createNavButton(this, 760, 520, 'VOLVER', () => {
            this.scene.start('MainMenu', globalData);
        }).setOrigin(1, 0);
    }
}
