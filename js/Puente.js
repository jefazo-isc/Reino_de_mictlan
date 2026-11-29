class Puente extends Phaser.Scene {
    constructor() {
        super({ key: 'Puente' });
        this.isPaused = false;
    }

    preload() {
        this.characterPrefix = CharacterAssets.getPrefix();
        this.charKeys = CharacterAssets.preload(this, this.characterPrefix);

        this.load.image('vidas', 'assets/vidas.webp');
        this.load.image('Puente', 'assets/Puente.webp');
        this.load.image('ground', 'assets/piso.webp');
        this.load.image('ground4', 'assets/plat4.webp');
        this.load.image('lanzas', 'assets/Lanza.webp');
        this.load.audio('hurt', 'assets/sonido/hurt_male.mp3');
        this.load.audio('lanza', 'assets/sonido/lanza.mp3');
        this.load.audio('musicaFondoNivel', 'assets/sonido/MusicaAzteca.mp3');
    }

    create() {
        MenuMusicManager.stop(this);

        this.isPaused = false;
        this.score = globalData.score || 0;
        this.gameOver = false;
        this.lanzasRecogidas = 0;

        this.add.image(400, 300, 'Puente');
        this.pauseSystem = UIHelpers.attachPauseSystem(this, { showAttack: false });

        this.musica = this.sound.add('musicaFondoNivel', { loop: true });
        if (globalData.musica) {
            this.musica.play();
        }

        this.vidas = new Vidas(this, 90, 70, globalData.vidas);
        globalData.currentLevel = 2;

        const hud = UIHelpers.createLevelHUD(this, {
            score: this.score,
            alias: globalData.alias,
            fecha: globalData.registrado,
            nivel: globalData.currentLevel,
            nivelY: 155
        });
        this.scoreText = hud.scoreText;

        this.setupPlatforms();
        this.setupPlayer();
        this.setupLanzas();
        this.setupCollisions();
        this.setupLanzasCounter();

        MobileSupport.showControls({ showAttack: false });
        this.events.once('shutdown', () => {
            MobileSupport.hideControls();
        });

        this.time.addEvent({
            delay: 500,
            callback: this.spawnLanzas,
            callbackScope: this,
            loop: true
        });

        this.timerText = UIHelpers.attachCountdown(this, {
            seconds: 45,
            onComplete: () => {
                if (!this.gameOver && this.scene.isActive()) {
                    this.endLevel();
                }
            }
        });
    }

    setupPlatforms() {
        this.platforms = this.physics.add.staticGroup();
        const platformData = [
            { x: 400, y: 595, key: 'ground', scale: 1 },
            { x: 230, y: 494, key: 'ground4' },
            { x: 570, y: 494, key: 'ground4' },
            { x: 400, y: 494, key: 'ground4' }
        ];

        platformData.forEach((data) => {
            const platform = this.platforms.create(data.x, data.y, data.key);
            if (data.scale) platform.setScale(data.scale).refreshBody();
        });
    }

    setupPlayer() {
        this.charAnims = CharacterAssets.createAnimations(this, this.characterPrefix);
        this.player = this.physics.add.sprite(100, 450, this.charKeys.atlasKey, this.charKeys.parado);
        this.player.setCollideWorldBounds(true);
        this.cursors = this.input.keyboard.createCursorKeys();
        this.isFacingLeft = false;
    }

    setupLanzas() {
        this.lanzas = this.physics.add.group();
        this.lanzasClavadas = this.physics.add.staticGroup();
    }

    setupCollisions() {
        this.physics.add.collider(this.player, this.platforms);
        this.physics.add.collider(this.lanzas, this.platforms, this.clavarLanza, null, this);
        this.physics.add.collider(this.player, this.lanzas, this.hitLanza, null, this);
        this.physics.add.overlap(this.player, this.lanzasClavadas, this.recogerLanza, null, this);
    }

    setupLanzasCounter() {
        this.lanzasIcon = this.add.image(80, 100, 'lanzas').setScale(0.5);
        this.lanzasText = this.add.text(90, 90, 'x 0', {
            fontSize: '32px',
            fill: '#fff'
        });
    }

    getSpearBodySize(rotation) {
        const absSin = Math.abs(Math.sin(rotation));
        const absCos = Math.abs(Math.cos(rotation));
        if (absSin < 0.1) return { width: 13, height: 66 };
        if (absCos < 0.1) return { width: 66, height: 13 };
        return { width: 40, height: 40 };
    }

    spawnLanzas() {
        if (this.gameOver || this.isPaused) return;
        if (this.lanzas.countActive(true) >= 20) return;

        const directions = [
            { x: Phaser.Math.Between(20, 780), y: -50, velocityX: 0, velocityY: 200, rotation: 0, gravity: true },
            { x: -50, y: Phaser.Math.Between(60, 565), velocityX: 350, velocityY: 0, rotation: -Math.PI / 2, gravity: false },
            { x: 850, y: Phaser.Math.Between(60, 565), velocityX: -350, velocityY: 0, rotation: Math.PI / 2, gravity: false },
            { x: -50, y: Phaser.Math.Between(-100, 300), velocityX: 350, velocityY: 200, rotation: -Math.PI / 4, gravity: true },
            { x: 850, y: Phaser.Math.Between(-100, 300), velocityX: -350, velocityY: 200, rotation: Math.PI / 4, gravity: true }
        ];

        const direction = Phaser.Math.RND.pick(directions);
        const lanza = this.lanzas.create(direction.x, direction.y, 'lanzas');
        const { width, height } = this.getSpearBodySize(direction.rotation);

        lanza.body.allowGravity = direction.gravity;
        lanza.body.setSize(width, height, true);
        lanza.body.updateFromGameObject();
        lanza.setVelocity(direction.velocityX, direction.velocityY);
        lanza.rotation = direction.rotation;
        lanza.setBounce(0);
        if (globalData.musica) this.sound.play('lanza');
    }

    clavarLanza(lanza) {
        if (!lanza || !lanza.active) return;

        const { width, height } = this.getSpearBodySize(lanza.rotation);
        const lanzaClavada = this.lanzasClavadas.create(lanza.x, lanza.y, 'lanzas');
        lanzaClavada.body.setSize(width, height, true);
        lanzaClavada.rotation = lanza.rotation;
        lanza.destroy();

        this.time.delayedCall(3000, () => {
            if (lanzaClavada && lanzaClavada.active) lanzaClavada.destroy();
        });
    }

    recogerLanza(player, lanza) {
        if (this.gameOver) return;
        if (lanza && lanza.active) {
            lanza.destroy();
            this.score += 15;
            this.scoreText.setText(`Score: ${this.score}`);
            globalData.score = this.score;
            this.lanzasRecogidas++;
            this.lanzasText.setText(`x ${this.lanzasRecogidas}`);

            this.tweens.add({
                targets: this.lanzasIcon,
                scale: 0.6,
                duration: 100,
                yoyo: true
            });

            if (this.lanzasRecogidas >= 10) this.endLevel();
        }
    }

    endLevel() {
        if (this.gameOver) return;
        this.gameOver = true;
        if (this.musica) this.musica.stop();
        MobileSupport.hideControls();
        globalData.score = this.score;
        globalData.vidas = this.vidas.vidas;
        globalData.lives = this.vidas.vidas;
        this.scene.start('FinalLevel', globalData);
    }

    update() {
        if (this.gameOver || this.isPaused || !this.player || !this.player.body) return;

        const touch = MobileSupport.state;
        const { up, right, left } = this.cursors;
        const isGrounded = this.player.body.touching.down || this.player.body.blocked.down;
        const moveLeft = left.isDown || touch.left;
        const moveRight = right.isDown || touch.right;
        const jumpPressed = (up.isDown || touch.jump) && isGrounded;

        if (moveLeft) {
            this.player.setVelocityX(-160);
            this.isFacingLeft = true;
            if (isGrounded) this.animateWalk('left');
            else this.animateJump('left');
        } else if (moveRight) {
            this.player.setVelocityX(160);
            this.isFacingLeft = false;
            if (isGrounded) this.animateWalk('right');
            else this.animateJump('right');
        } else {
            this.player.setVelocityX(0);
            if (isGrounded) {
                this.player.anims.stop();
                this.player.setFrame(this.charKeys.parado);
            } else {
                this.animateJump(this.isFacingLeft ? 'left' : 'right');
            }
        }

        if (jumpPressed) {
            this.player.setVelocityY(-330);
            this.animateJump(this.isFacingLeft ? 'left' : 'right');
        }

        this.lanzas.getChildren().slice().forEach((lanza) => {
            if (lanza && lanza.active && (lanza.x < -100 || lanza.x > 900 || lanza.y < -180 || lanza.y > 700)) {
                lanza.destroy();
            }
        });
    }

    animateWalk(direction) {
        const key = (direction === 'left' || direction === 1)
            ? this.charAnims.walkLeft
            : this.charAnims.walkRight;
        this.player.anims.play(key, true);
    }

    animateJump(direction) {
        const key = (direction === 'left' || direction === 'jumpLeft')
            ? this.charAnims.jumpLeft
            : this.charAnims.jumpRight;
        this.player.anims.play(key, true);
    }

    hitLanza(player, lanza) {
        if (this.gameOver) return;
        if (!this.lanzasClavadas.contains(lanza)) {
            lanza.destroy();
            this.vidas.vidaperdida();
            if (globalData.musica) this.sound.play('hurt');
            MobileSupport.vibrate([40, 30, 40]);

            if (this.vidas.vidas > 0) {
                player.setTint(0xff0000);
                this.time.delayedCall(500, () => {
                    if (player && player.active) player.clearTint();
                });
            } else {
                this.physics.pause();
                player.setTint(0xff0000);
                this.gameOver = true;
                globalData.score = this.score;
                if (this.musica) this.musica.stop();
                MobileSupport.hideControls();
                this.scene.start('GameOver', globalData);
            }
        }
    }
}
