// Variables globales compartidas entre escenas
var globalData = window.globalData = {
    score: 0,
    lives: 3,
    vidas: 3,
    currentLevel: 1,
    alias: '',
    registrado: '',
    musica: true,
    selectedCharacter: null,
    isMobile: window.MobileSupport ? window.MobileSupport.isMobile : false
};

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-container',
    backgroundColor: '#1a2b28',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade',
        arcade: { gravity: { y: 300 }, debug: false }
    },
    scene: [
        Presentacion,
        MainMenu,
        Usuario,
        Records,
        Instrucciones,
        Creditos,
        Seleccionpersonaje,
        Level1,
        Level2,
        Historia1,
        Puente,
        Historia2,
        GameOver,
        Victoria,
        FinalLevel
    ]
};

function startReinoMictlan() {
    if (window.__mictlanGame) return;
    const game = new Phaser.Game(config);
    window.__mictlanGame = game;
    if (window.MobileSupport) {
        window.MobileSupport.bindScaleRefresh(game);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    if (document.fonts && document.fonts.ready) {
        Promise.race([
            document.fonts.ready,
            new Promise((resolve) => window.setTimeout(resolve, 1200))
        ]).then(startReinoMictlan);
    } else {
        startReinoMictlan();
    }
});
