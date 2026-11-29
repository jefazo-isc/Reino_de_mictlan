class Level1 extends Phaser.Scene {
    constructor() {
        super({ key: 'Level1' });
        this.isPaused = false;
    }

    preload() {
        this.characterPrefix = CharacterAssets.getPrefix();
        this.charKeys = CharacterAssets.preload(this, this.characterPrefix);

        this.load.image('vidas', 'assets/vidas.webp');
        this.load.image('sky', 'assets/sky.webp');
        this.load.image('ground', 'assets/piso.webp');
        this.load.image('ground2', 'assets/plat1.webp');
        this.load.image('ground5', 'assets/plat2.webp');
        this.load.image('ground3', 'assets/plat3.webp');
        this.load.image('ground4', 'assets/plat4.webp');
        this.load.image('star', 'assets/flor.webp');
        this.load.audio('musicaFondoNivel', 'assets/sonido/MusicaAzteca.mp3');
        this.load.audio('fuego', 'assets/sonido/fire_ball.mp3');
        this.load.audio('collect', 'assets/sonido/collect.mp3');
        this.load.audio('hurt', 'assets/sonido/hurt_male.mp3');

        for (let i = 1; i <= 4; i++) {
            this.load.image(`bola${i}`, `assets/Bfuego/Bola(${i}).webp`);
        }
    }

    create() {
        MenuMusicManager.stop(this);

        this.isPaused = false;
        this.score = globalData.score || 0;
        this.gameOver = false;
        globalData.currentLevel = 1;

        this.add.image(400, 300, 'sky');
        this.vidas = new Vidas(this, 90, 70, globalData.vidas);
        const hud = UIHelpers.createLevelHUD(this, {
            score: this.score,
            alias: globalData.alias,
            fecha: globalData.registrado,
            nivel: globalData.currentLevel,
            nivelY: 100
        });
        this.scoreText = hud.scoreText;

        this.setupPlatforms();
        this.setupPlayer();
        this.pauseSystem = UIHelpers.attachPauseSystem(this, { showAttack: false });
        this.setupStars();
        this.setupBombs();
        this.setupCollisions();

        this.musica = this.sound.add('musicaFondoNivel', { loop: true });
        if (globalData.musica) {
            this.musica.play();
        }

        MobileSupport.showControls({ showAttack: false });
        this.events.once('shutdown', () => {
            MobileSupport.hideControls();
        });

        this.patternIndex = 0;
        this.patterns = [
            [100, 300, 500, 700],
            [50, 150, 250, 350, 450, 550, 650, 750],
            [200, 400, 600],
            [80, 240, 400, 560, 720],
            [120, 360, 600],
            [50, 200, 350, 500, 650],
            [100, 250, 400, 550, 700],
            [150, 300, 450, 600, 750],
            [50, 300, 550]
        ];

        this.time.addEvent({
            delay: 2000,
            callback: () => {
                this.patternIndex = (this.patternIndex + 1) % this.patterns.length;
            },
            loop: true
        });

        this.time.addEvent({
            delay: 2000,
            callback: this.spawnBombs,
            callbackScope: this,
            loop: true
        });

        if (!this.anims.exists('bolaAnim')) {
            this.anims.create({
                key: 'bolaAnim',
                frames: [
                    { key: 'bola1' },
                    { key: 'bola2' },
                    { key: 'bola3' },
                    { key: 'bola4' }
                ],
                frameRate: 10,
                repeat: -1
            });
        }

        this.timerText = UIHelpers.attachCountdown(this, {
            seconds: 40,
            onComplete: () => {
                if (this.gameOver || !this.scene.isActive()) return;
                this.gameOver = true;
                globalData.score = this.score;
                globalData.vidas = this.vidas.vidas;
                globalData.lives = this.vidas.vidas;
                if (this.musica) this.musica.stop();
                MobileSupport.hideControls();
                this.scene.start('Historia2');
            }
        });
    }

    setupPlatforms() {
        this.platforms = this.physics.add.staticGroup();
        this.platforms.create(400, 595, 'ground').setScale(1).refreshBody();
        this.platforms.create(665, 378, 'ground2');
        this.platforms.create(138, 491, 'ground3');
        this.platforms.create(663, 494, 'ground4');
        this.platforms.create(103, 380, 'ground5');
    }

    setupPlayer() {
        this.charAnims = CharacterAssets.createAnimations(this, this.characterPrefix);
        this.player = this.physics.add.sprite(100, 450, this.charKeys.atlasKey, this.charKeys.parado);
        this.player.setCollideWorldBounds(true);
        this.cursors = this.input.keyboard.createCursorKeys();
        this.isFacingLeft = false;
    }

    setupStars() {
        this.stars = this.physics.add.group({
            key: 'star',
            repeat: 11,
            setXY: { x: 12, y: 0, stepX: 70 }
        });
        this.stars.children.iterate((child) => child.setBounceY(0));
    }

    setupBombs() {
        this.bombs = this.physics.add.group();
    }

    setupCollisions() {
        this.physics.add.collider(this.player, this.platforms);
        this.physics.add.collider(this.stars, this.platforms);
        this.physics.add.collider(this.bombs, this.platforms, this.hitpiso, null, this);
        this.physics.add.overlap(this.player, this.stars, this.collectStar, null, this);
        this.physics.add.collider(this.player, this.bombs, this.hitBomb, null, this);
    }

    hitpiso(bomb) {
        bomb.destroy();
    }

    spawnBombs() {
        const positions = this.patterns[this.patternIndex];
        positions.forEach((pos, i) => {
            this.time.delayedCall(i * 200, () => {
                if (this.gameOver || this.isPaused || !this.scene.isActive()) return;
                const x = pos + Phaser.Math.Between(-20, 20);
                const bomb = this.bombs.create(x, 0, 'bola1');
                bomb.setVelocityY(90).play('bolaAnim');
                if (globalData.musica) this.sound.play('fuego');
            });
        });
    }

    update() {
        if (this.gameOver || this.isPaused || !this.player || !this.player.body) return;

        const touch = MobileSupport.state;
        const isGrounded = this.player.body.touching.down || this.player.body.blocked.down;
        const isMovingLeft = this.cursors.left.isDown || touch.left;
        const isMovingRight = this.cursors.right.isDown || touch.right;
        const isJumping = (this.cursors.up.isDown || touch.jump) && isGrounded;

        if (isMovingLeft) {
            this.player.setVelocityX(-160);
            this.isFacingLeft = true;
            if (isGrounded) this.animateWalk('left');
            else this.animateJump('left');
        } else if (isMovingRight) {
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

        if (isJumping) {
            this.player.setVelocityY(-330);
            this.animateJump(this.isFacingLeft ? 'left' : 'right');
        }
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

    collectStar(player, star) {
        star.disableBody(true, true);
        this.score += 10;
        this.scoreText.setText(`Score: ${this.score}`);
        if (globalData.musica) this.sound.play('collect');
        MobileSupport.vibrate(10);
        globalData.score = this.score;

        if (this.stars.countActive(true) === 0) {
            this.respawnStars();
        }
    }

    respawnStars() {
        for (let i = 0; i < 12; i++) {
            const x = Phaser.Math.Between(50, 750);
            const y = Phaser.Math.Between(0, 300);
            const star = this.stars.get(x, y);

            if (star) {
                star.enableBody(true, x, y, true, true);
                star.setBounceY(0.2 + Math.random() * 0.3);
            }
        }
    }

    hitBomb(player, bomb) {
        if (this.gameOver) return;
        bomb.disableBody(true, true);
        this.vidas.vidaperdida();
        if (globalData.musica) this.sound.play('hurt');
        MobileSupport.vibrate([40, 30, 40]);

        if (this.vidas.vidas > 0) {
            player.setTint(0xff0000);
            this.time.delayedCall(500, () => {
                if (player && player.active) player.clearTint();
            });
        } else {
            this.physics.world.pause();
            player.setTint(0xff0000);
            this.gameOver = true;
            globalData.score = this.score;
            if (this.musica) this.musica.stop();
            MobileSupport.hideControls();
            this.scene.start('GameOver', globalData);
        }
    }
}
