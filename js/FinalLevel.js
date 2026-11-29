class FinalLevel extends Phaser.Scene {
    constructor() {
        super({ key: 'FinalLevel' });
        this.isPaused = false;
        this.bossHealth = 1000;
        this.currentPhase = 1;
        this.isEnraged = false;
        this.bossInvulnerable = false;
        this.playerSpeed = 160;
        this.jumpForce = -330;
        this.canThrow = true;
        this.isFacingLeft = false;
        this.isPowerUpActive = false;
        this.isInvincible = false;
    }

    preload() {
        this.characterPrefix = CharacterAssets.getPrefix();
        this.charKeys = CharacterAssets.preload(this, this.characterPrefix);

        this.load.image('xibalba_bg', 'assets/a.webp');
        this.load.image('final_ground', 'assets/piso2.webp');
        this.load.image('final_ground2', 'assets/piso.webp');
        this.load.image('final_bomb', 'assets/Bfuego/Bola(1).webp');
        this.load.image('bomb_right', 'assets/Lanzad.webp');
        this.load.image('powerup', 'assets/powerup.webp');
        this.load.image('bomb_left', 'assets/Lanzai.webp');
        this.load.image('vidas', 'assets/vidas.webp');

        for (let i = 0; i < 19; i++) {
            this.load.image(`boss_${i}`, `assets/caminarp1/boss/${i}.webp`);
        }

        for (let i = 0; i < 17; i++) {
            this.load.image(`boss_atk${i}`, `assets/caminarp1/boss/atk_${i}.webp`);
        }

        this.load.audio('hurt', 'assets/sonido/hurt_male.mp3');
        this.load.audio('boss_hit', 'assets/sonido/hurt1.mp3');
        this.load.audio('power_up', 'assets/sonido/collect.mp3');
        this.load.audio('boss_music', 'assets/sonido/battle.mp3');
        this.load.audio('fire', 'assets/sonido/fire_ball.mp3');
    }

    create() {
        MenuMusicManager.stop(this);

        this.isPaused = false;
        this.gameOver = false;
        this.bossHealth = 1000;
        this.currentPhase = 1;
        this.isEnraged = false;
        this.bossInvulnerable = false;
        this.playerSpeed = 160;
        this.jumpForce = -330;
        this.canThrow = true;
        this.isFacingLeft = false;
        this.isPowerUpActive = false;
        this.powerUpRemainingMs = 0;
        this.isInvincible = false;
        this.bossBaseX = 400;
        this.bossOscPhase = 0;
        this.bossOscAmp = 0;
        this.maxEnemyBombs = 8;
        this.maxPowerups = 2;

        this.charAnims = CharacterAssets.createAnimations(this, this.characterPrefix);

        this.characterConfig = {
            idleFrame: this.charKeys.parado,
            walkFrames: {
                left: { start: 1, end: 12 },
                right: { start: 13, end: 24 }
            },
            jumpFrames: {
                left: 'jumpLeft',
                right: 'jumpRight'
            }
        };

        this.score = globalData.score || 0;
        this.playerBombs = this.physics.add.group();
        this.powerups = this.physics.add.group();
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        globalData.currentLevel = 3;

        this.add.image(400, 330, 'xibalba_bg');
        this.pauseSystem = UIHelpers.attachPauseSystem(this, { showAttack: true });

        this.musica = this.sound.add('boss_music', { loop: true });
        if (globalData.musica) {
            this.musica.play();
        }

        this.vidas = new Vidas(this, 90, 70, globalData.vidas);

        this.setupPlatforms();
        this.setupPlayer();
        this.setupBoss();
        this.setupBombs();
        this.setupPowerups();
        this.setupScore();
        this.setupCollisions();

        this.createBossHealthBar();
        this.createBossAnimations();

        MobileSupport.showControls({ showAttack: true });
        this.events.once('shutdown', () => {
            MobileSupport.hideControls();
        });

        this.input.once('pointerdown', () => {
            if (this.sound.context && this.sound.context.state === 'suspended') {
                this.sound.context.resume().catch(() => {});
            }
        });
    }

    setupPlatforms() {
        this.platforms = this.physics.add.staticGroup();
        this.platforms.create(400, 595, 'final_ground').setDisplaySize(800, 13).refreshBody();

        this.movingPlatforms = this.physics.add.group({
            allowGravity: false,
            immovable: true
        });

        const platformData = [
            { x: 660, y: 470, key: 'final_ground', scaleX: 0.22, scaleY: 1.2, moveX: 0, moveY: -160, duration: 4500 },
            { x: 170, y: 455, key: 'final_ground2', scaleX: 0.24, scaleY: 1.2, moveX: 160, moveY: 0, duration: 4500 }
        ];

        platformData.forEach((data) => {
            const platform = this.movingPlatforms.create(data.x, data.y, data.key);
            platform.setScale(data.scaleX, data.scaleY).setImmovable(true);
            platform.body.updateFromGameObject();
            platform.body.reset(data.x, data.y);
            platform.body.setDirectControl(true);

            this.tweens.add({
                targets: platform,
                x: platform.x + data.moveX,
                y: platform.y + data.moveY,
                ease: 'Linear',
                duration: data.duration,
                yoyo: true,
                repeat: -1,
                onUpdate: () => {
                    this.syncPowerupsOnPlatform(platform);
                }
            });
        });
    }

    syncPowerupsOnPlatform(platform) {
        if (!this.powerups || !platform || !platform.active) return;
        this.powerups.getChildren().forEach((powerup) => {
            if (!powerup || !powerup.active) return;
            if (powerup.getData('attachedPlatform') !== platform) return;
            const ox = powerup.getData('offsetX') || 0;
            const oy = powerup.getData('offsetY') || -36;
            powerup.setPosition(platform.x + ox, platform.y + oy);
            if (powerup.body) {
                powerup.body.updateFromGameObject();
            }
        });
    }

    setupPlayer() {
        this.player = this.physics.add.sprite(100, 540, this.charKeys.atlasKey, this.characterConfig.idleFrame);
        this.player.setCollideWorldBounds(true);
        this.cursors = this.input.keyboard.createCursorKeys();
    }

    setupBoss() {
        this.boss = this.physics.add.sprite(this.bossBaseX, 290, 'boss_0')
            .setCollideWorldBounds(true)
            .setDepth(1)
            .setImmovable(true);

        this.boss.body.setSize(60, 86);
        this.boss.body.setOffset(18, 6);
        this.boss.body.allowGravity = false;
    }

    destroyEnemyBomb(bomb) {
        if (!bomb) return;
        if (this.tweens) this.tweens.killTweensOf(bomb);
        if (bomb.active) bomb.destroy();
    }

    scheduleEnemyBombDespawn(bomb, lifetimeMs) {
        this.time.delayedCall(lifetimeMs, () => {
            if (bomb && bomb.active) {
                this.destroyEnemyBomb(bomb);
            }
        });
    }

    setupBombs() {
        this.bombs = this.physics.add.group();

        this.time.addEvent({
            delay: 5000,
            callback: () => {
                if (this.gameOver || this.isPaused) return;
                if (this.bombs.countActive(true) >= this.maxEnemyBombs) return;

                const x = Phaser.Math.Between(50, 750);
                const bomb = this.bombs.create(x, 16, 'final_bomb');
                bomb.setBounce(1);
                bomb.setCollideWorldBounds(true);
                bomb.setVelocity(
                    Phaser.Math.Between(-200, 200),
                    Phaser.Math.Between(50, 200)
                );

                this.tweens.add({
                    targets: bomb,
                    angle: 360,
                    duration: 1000,
                    repeat: -1
                });

                this.scheduleEnemyBombDespawn(bomb, 7000);
            },
            callbackScope: this,
            loop: true
        });
    }

    setupPowerups() {
        this.time.addEvent({
            delay: Phaser.Math.Between(10000, 15000),
            callback: () => {
                if (this.gameOver || this.isPaused) return;
                if (this.powerups.countActive(true) >= this.maxPowerups) return;

                const candidates = [
                    ...this.platforms.getChildren(),
                    ...this.movingPlatforms.getChildren()
                ].filter((p) => p && p.active);
                if (candidates.length === 0) return;

                const platform = Phaser.Math.RND.pick(candidates);
                const isMoving = this.movingPlatforms.contains(platform);
                const offsetY = -(platform.displayHeight * 0.5 + 28);
                const spawnX = isMoving
                    ? platform.x
                    : Phaser.Math.Between(80, 720);
                const spawnY = platform.y + offsetY;

                const powerup = this.powerups.create(spawnX, spawnY, 'powerup');
                powerup.setScale(0.5);
                powerup.body.setSize(powerup.width * 0.7, powerup.height * 0.7);
                powerup.body.setAllowGravity(false);
                powerup.body.setImmovable(true);
                powerup.body.updateFromGameObject();

                if (isMoving) {
                    powerup.setData('attachedPlatform', platform);
                    powerup.setData('offsetX', 0);
                    powerup.setData('offsetY', offsetY);
                }

                this.time.delayedCall(12000, () => {
                    if (powerup && powerup.active) {
                        powerup.destroy();
                    }
                });
            },
            callbackScope: this,
            loop: true
        });
    }

    setupScore() {
        const hudBar = this.add.graphics().setDepth(5);
        hudBar.fillStyle(0x120806, 1);
        hudBar.fillRect(0, 0, 800, 48);

        const hud = UIHelpers.createLevelHUD(this, {
            score: this.score,
            alias: globalData.alias,
            fecha: globalData.registrado,
            nivel: globalData.currentLevel,
            nivelY: 100,
            yTop: 10,
            depth: 6
        });
        this.scoreText = hud.scoreText;
    }

    setupCollisions() {
        const allPlatforms = [this.platforms, this.movingPlatforms];

        this.physics.add.collider(this.player, allPlatforms);
        this.physics.add.collider(this.bombs, allPlatforms);
        this.physics.add.collider(this.playerBombs, allPlatforms);
        this.physics.add.collider(this.boss, this.platforms);

        this.physics.add.overlap(this.player, this.powerups, this.collectPowerup, null, this);
        this.physics.add.collider(this.player, this.bombs, this.hitBomb, null, this);

        this.physics.add.overlap(this.playerBombs, this.boss, (objA, objB) => {
            const bomb = objA === this.boss ? objB : objA;
            const boss = this.boss;
            if (!bomb || !bomb.active || this.bossInvulnerable || !boss.active) return;

            bomb.destroy();
            this.damageBoss(200);
            this.bossInvulnerable = true;
            this.time.delayedCall(500, () => {
                if (this.scene.isActive()) this.bossInvulnerable = false;
            });

            if (globalData.musica) this.sound.play('boss_hit');
            MobileSupport.vibrate(18);
        });
    }

    createBossAnimations() {
        const createAnim = (key, frames, frameRate, repeat = 0) => {
            if (!this.anims.exists(key)) {
                this.anims.create({ key, frames, frameRate, repeat });
            }
        };

        createAnim(
            'boss_entrance',
            Array.from({ length: 12 }, (_, i) => ({ key: `boss_${i}` })),
            10
        );

        createAnim(
            'boss_idle',
            Array.from({ length: 7 }, (_, i) => ({ key: `boss_${i + 12}` })),
            8,
            -1
        );

        createAnim(
            'boss_atk',
            Array.from({ length: 17 }, (_, i) => ({ key: `boss_atk${i}` })),
            12
        );

        createAnim(
            'boss_death',
            Array.from({ length: 12 }, (_, i) => ({ key: `boss_${11 - i}` })),
            10
        );

        this.boss.on('animationcomplete', (anim) => {
            if (anim.key === 'boss_entrance') {
                this.tweens.add({
                    targets: this.boss,
                    y: 300,
                    ease: 'Power2',
                    duration: 3000,
                    onComplete: () => {
                        if (this.boss && this.boss.active && !this.gameOver) {
                            this.boss.play('boss_idle');
                        }
                    }
                });
            }

            if (anim.key === 'boss_atk') {
                this.time.delayedCall(1000, () => {
                    if (this.boss && this.boss.active && !this.gameOver) {
                        this.boss.play('boss_idle');
                    }
                });
            }
        });

        this.boss.play('boss_entrance');
    }

    createBossHealthBar() {
        this.bossHealthBar = this.add.graphics();
        this.updateBossHealthBar();
    }

    updateBossHealthBar() {
        this.bossHealthBar.clear();
        this.bossHealthBar.fillStyle(0x444444);
        this.bossHealthBar.fillRect(350, 50, 400, 30);

        this.bossHealthBar.fillStyle(0xFF3300);
        const width = (this.bossHealth / 1000) * 400;
        this.bossHealthBar.fillRect(350, 50, width, 30);
    }

    damageBoss(amount) {
        if (this.gameOver || this.bossHealth <= 0 || this.bossInvulnerable) return;

        this.bossHealth = Math.max(0, this.bossHealth - Math.min(amount, this.bossHealth));
        this.updateBossHealthBar();

        this.boss.setTint(0xFF0000);
        this.time.delayedCall(120, () => {
            if (!this.boss || !this.boss.active) return;
            if (this.isEnraged) this.boss.setTint(0xFF0000);
            else this.boss.clearTint();
        });

        this.checkBossPhase();
    }

    checkBossPhase() {
        if (this.bossHealth <= 0) {
            this.bossHealth = 0;
            this.defeatBoss();
            return;
        }

        if (this.bossHealth <= 600 && this.currentPhase === 1) {
            this.currentPhase = 2;
            this.startPhaseTwo();
        }

        if (this.bossHealth <= 300 && !this.isEnraged) {
            this.isEnraged = true;
            this.startEnragedPhase();
        }
    }

    startPhaseTwo() {
        this.boss.on('animationupdate', (anim, frame) => {
            if (anim.key === 'boss_atk' && frame.index === 9 && !this.gameOver && !this.isPaused) {
                if (this.bombs.countActive(true) >= this.maxEnemyBombs) return;
                const spawnX = Phaser.Math.Clamp(this.boss.x + 50, 32, 768);
                const spawnY = Math.max(60, this.boss.y - 50);
                const bomb = this.bombs.create(spawnX, spawnY, 'final_bomb');
                bomb.setBounce(0.7);
                bomb.setCollideWorldBounds(true);
                bomb.setVelocity(Phaser.Math.Between(-300, 300), -250);
                this.tweens.add({
                    targets: bomb,
                    angle: 360,
                    duration: 1000,
                    repeat: -1
                });
                this.scheduleEnemyBombDespawn(bomb, 6000);
                if (globalData.musica) this.sound.play('fire');
            }
        });

        this.time.addEvent({
            delay: 3000,
            callback: () => {
                if (!this.gameOver && !this.isPaused && this.boss && this.boss.active) {
                    this.boss.play('boss_atk');
                }
            },
            loop: true
        });
    }

    startEnragedPhase() {
        this.isEnraged = true;
        this.boss.setTint(0xFF0000);
    }

    defeatBoss() {
        if (this.gameOver) return;
        this.gameOver = true;
        this.boss.setRotation(0);
        this.boss.play('boss_death');
        this.bombs.getChildren().slice().forEach((bomb) => this.destroyEnemyBomb(bomb));
        MobileSupport.hideControls();
        MobileSupport.vibrate([25, 30, 40]);

        this.time.delayedCall(2000, () => {
            if (this.musica) this.musica.stop();
            this.cameras.main.fadeOut(1000, 0, 0, 0);
            this.time.delayedCall(1000, () => {
                if (!this.scene.isActive()) return;
                globalData.score = this.score;
                globalData.vidas = this.vidas.vidas;
                globalData.lives = this.vidas.vidas;
                this.scene.start('Victoria', globalData);
            });
        });
    }

    animateWalk(direction) {
        const key = direction === 'left'
            ? this.charAnims.walkLeft
            : this.charAnims.walkRight;
        this.player.anims.play(key, true);
    }

    animateJump(direction) {
        const key = direction === 'left'
            ? this.charAnims.jumpLeft
            : this.charAnims.jumpRight;
        this.player.anims.play(key, true);
    }

    throwBomb() {
        if (!this.canThrow) return;

        const bomb = this.playerBombs.create(
            this.player.x + (this.isFacingLeft ? -40 : 40),
            this.player.y - 30,
            this.isFacingLeft ? 'bomb_left' : 'bomb_right'
        );

        bomb.setScale(0.8);
        bomb.setVelocityX(this.isFacingLeft ? -600 : 600);
        bomb.setVelocityY(-300);
        bomb.setGravityY(800);
        bomb.setBounce(0.3);

        this.time.delayedCall(4000, () => {
            if (bomb && bomb.active) bomb.destroy();
        });

        this.canThrow = false;
        MobileSupport.startAttackCooldown(1000);
        this.time.delayedCall(1000, () => {
            if (this.scene.isActive()) this.canThrow = true;
        });
    }

    hitBomb(player, bomb) {
        if (this.gameOver || this.isInvincible) return;

        this.destroyEnemyBomb(bomb);
        this.vidas.vidaperdida();
        if (globalData.musica) this.sound.play('hurt');
        MobileSupport.vibrate([40, 30, 40]);

        if (this.vidas.vidas <= 0) {
            this.physics.pause();
            player.setTint(0xff0000);
            this.gameOver = true;
            if (this.musica) this.musica.stop();
            MobileSupport.hideControls();
            this.time.delayedCall(1000, () => {
                if (!this.scene.isActive()) return;
                globalData.score = this.score;
                this.scene.start('GameOver', globalData);
            });
        } else {
            player.setPosition(100, 540);
            player.setVelocity(0, 0);
            player.setTint(0xff0000);
            this.time.delayedCall(500, () => {
                if (player && player.active) player.clearTint();
            });
        }
    }

    collectPowerup(player, powerup) {
        if (this.gameOver) return;
        powerup.destroy();
        this.isPowerUpActive = true;
        this.isInvincible = true;
        player.setTint(0x00FF00);
        this.playerSpeed = 240;
        this.score += 50;
        this.scoreText.setText(`Score: ${this.score}`);
        globalData.score = this.score;
        if (globalData.musica) this.sound.play('power_up');
        MobileSupport.vibrate(18);
        this.powerUpRemainingMs = 10000;
    }

    update(time, delta) {
        if (this.gameOver || this.isPaused || !this.player || !this.player.body) return;

        const dt = Math.min(delta || 16.67, 100);
        const touch = MobileSupport.state;
        const { left, right, up } = this.cursors;
        const isGrounded = this.player.body.touching.down || this.player.body.blocked.down;
        const moveLeft = left.isDown || touch.left;
        const moveRight = right.isDown || touch.right;
        const jumpInput = up.isDown || touch.jump;

        this.player.setVelocityX(0);

        if (moveLeft) {
            this.player.setVelocityX(-this.playerSpeed);
            this.isFacingLeft = true;
            if (isGrounded) this.animateWalk('left');
            else this.animateJump('left');
        } else if (moveRight) {
            this.player.setVelocityX(this.playerSpeed);
            this.isFacingLeft = false;
            if (isGrounded) this.animateWalk('right');
            else this.animateJump('right');
        } else if (isGrounded) {
            this.player.anims.stop();
            this.player.setFrame(this.characterConfig.idleFrame);
        } else {
            this.animateJump(this.isFacingLeft ? 'left' : 'right');
        }

        if (jumpInput && isGrounded) {
            this.player.setVelocityY(this.jumpForce);
            this.animateJump(this.isFacingLeft ? 'left' : 'right');
        }

        if (Phaser.Input.Keyboard.JustDown(this.spaceKey) || MobileSupport.consumeAttackJustPressed() || touch.attack) {
            this.throwBomb();
        }

        if (this.currentPhase >= 2 && this.boss && this.boss.active) {
            const targetAmp = this.isEnraged ? 130 : 100;
            const freq = this.isEnraged ? 0.0032 : 0.002;
            this.bossOscAmp = Phaser.Math.Linear(this.bossOscAmp, targetAmp, Math.min(1, dt * 0.005));
            this.bossOscPhase += dt * freq;
            this.boss.x = this.bossBaseX + Math.sin(this.bossOscPhase) * this.bossOscAmp;
        }

        if (this.isEnraged && this.boss && this.boss.active) {
            this.boss.rotation += 1.2 * (dt / 1000);
        }

        this.movingPlatforms.getChildren().forEach((platform) => {
            this.syncPowerupsOnPlatform(platform);
        });

        this.bombs.getChildren().slice().forEach((bomb) => {
            if (bomb && bomb.active && (bomb.x < -80 || bomb.x > 880 || bomb.y < -80 || bomb.y > 680)) {
                this.destroyEnemyBomb(bomb);
            }
        });

        this.playerBombs.getChildren().slice().forEach((bomb) => {
            if (bomb && bomb.active && (bomb.x < -80 || bomb.x > 880 || bomb.y > 680)) {
                bomb.destroy();
            }
        });

        if (this.isPowerUpActive) {
            this.powerUpRemainingMs -= dt;
            if (this.powerUpRemainingMs <= 0) {
                this.powerUpRemainingMs = 0;
                this.isPowerUpActive = false;
                this.isInvincible = false;
                this.player.clearTint();
                this.playerSpeed = 160;
            }
        }
    }
}

window.FinalLevel = FinalLevel;
