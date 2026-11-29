class Vidas {
    constructor(scene, x, y, initialVidas) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        const base = initialVidas !== undefined
            ? initialVidas
            : (globalData.vidas !== undefined ? globalData.vidas : 3);
        this.vidas = Math.max(0, base);
        this.iconos = [];

        this.renderIconos();
        globalData.vidas = this.vidas;
        globalData.lives = this.vidas;
    }

    renderIconos() {
        this.iconos.forEach((icono) => icono.destroy());
        this.iconos = [];
        for (let i = 0; i < this.vidas; i++) {
            const vida = this.scene.add.image(this.x + i * 35, this.y, 'vidas').setScale(0.5);
            this.iconos.push(vida);
        }
    }

    vidaperdida() {
        if (this.vidas > 0) {
            this.vidas--;
            const icono = this.iconos[this.vidas];
            if (icono) icono.destroy();
            globalData.vidas = this.vidas;
            globalData.lives = this.vidas;
        }
    }

    restaurarVidas() {
        this.vidas = 3;
        this.renderIconos();
        globalData.vidas = this.vidas;
        globalData.lives = this.vidas;
    }
}
