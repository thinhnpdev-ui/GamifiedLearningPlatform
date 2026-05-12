(function(){
  class BattleScene extends Phaser.Scene {
    constructor(){
      super('BattleScene');
      this.battleState = { unitCode: 'warrior', bossTheme: 'crabby', heroMode: 'idle', bossMode: 'idle', errorText: '', ...(window.__RAID_INITIAL_STATE__ || {}) };
      this.hero = null;
      this.boss = null;
      this.bossTimer = null;
      this.heroShadow = null;
      this.bossShadow = null;
    }

    create(){
      const cfg = window.RaidPhaserConfig;
      this.cameras.main.roundPixels = true;
      this.add.image(cfg.canvasWidth / 2, cfg.canvasHeight / 2, cfg.backgroundKey)
        .setDisplaySize(cfg.canvasWidth, cfg.canvasHeight)
        .setAlpha(0.98);

      this.heroShadow = this.add.ellipse(cfg.heroX, cfg.heroY + 24, 96, 16, 0x000000, 0.22).setDepth(2);
      this.bossShadow = this.add.ellipse(cfg.bossX, cfg.bossY + 18, 108, 18, 0x000000, 0.24).setDepth(2);

      this.createHeroAnims();
      this.spawnActors();
      this.events.on('set-battle-state', this.setBattleState, this);
      this.events.on('play-attack-sequence', this.playAttackSequence, this);
      this.events.on('play-boss-turn-sequence', this.playBossTurnSequence, this);
      this.events.on('show-hit-flash', this.showHitFlash, this);
      this.events.on('scene-error', (text)=>{
        this.battleState.errorText = text || '';
        this.scene.get('UIScene').events.emit('set-ui-state', { errorText: this.battleState.errorText });
      });
    }

    getHeroConfig(unitCode){
      const cfg = window.RaidPhaserConfig;
      return cfg.heroes[unitCode] || cfg.heroes.warrior;
    }

    createHeroAnims(){
      const cfg = window.RaidPhaserConfig;
      Object.entries(cfg.heroes).forEach(([unit, modes])=>{
        Object.entries(modes).forEach(([mode, meta])=>{
          if (!meta || typeof meta !== 'object' || !meta.url) return;
          const key = `anim-hero-${unit}-${mode}`;
          if (this.anims.exists(key)) return;
          this.anims.create({
            key,
            frames: this.anims.generateFrameNumbers(`hero-${unit}-${mode}`, { start: 0, end: meta.frames - 1 }),
            frameRate: meta.rate,
            repeat: mode === 'attack' ? 0 : -1
          });
        });
      });
    }

    stopBossTimer(){
      if (this.bossTimer) {
        this.bossTimer.remove(false);
        this.bossTimer = null;
      }
    }

    spawnActors(){
      const cfg = window.RaidPhaserConfig;
      const heroCfg = this.getHeroConfig(this.battleState.unitCode);
      if (this.hero) this.hero.destroy();
      if (this.boss) this.boss.destroy();
      this.stopBossTimer();

      const heroX = cfg.heroX + Number(heroCfg.battleOffsetX || 0);
      this.hero = this.add.sprite(heroX, Number(heroCfg.battleY || cfg.heroY), `hero-${this.battleState.unitCode}-idle`, 0);
      this.hero.setScale(Number(heroCfg.scale || cfg.heroScale || 1.12));
      this.hero.setOrigin(Number(heroCfg.originX || 0.5), Number(heroCfg.originY || 0.82));
      this.hero.setDepth(5);

      this.heroShadow.setPosition(heroX, Number(heroCfg.battleY || cfg.heroY) + 22);
      this.heroShadow.setScale(Number(heroCfg.shadowScale || 0.82), 1);
      this.boss = this.createBossSprite(this.battleState.bossTheme, this.battleState.bossMode);
      this.applyState();
    }

    createBossSprite(theme, mode){
      const cfg = window.RaidPhaserConfig;
      const themeMeta = cfg.bosses[theme] || cfg.bosses.crabby;
      const modeMeta = themeMeta[mode] || themeMeta.idle;
      const image = this.add.image(cfg.bossX, cfg.bossY, `boss-${theme}-${mode}-0`).setDepth(5);
      image.setScale(themeMeta.scale || cfg.bossScale || 3);
      image.__theme = theme;
      image.__mode = mode;
      image.__frameImages = modeMeta.frames.map((_, idx)=>`boss-${theme}-${mode}-${idx}`);
      image.__frameIndex = 0;
      image.setTexture(image.__frameImages[0]);
      this.bossShadow.setPosition(cfg.bossX, cfg.bossY + 18);
      this.bossShadow.setScale(Math.max(0.66, (themeMeta.scale || 3) / 4.4), 1);
      this.startBossFrames(image, modeMeta.rate || 8, mode === 'hit' ? false : true);
      return image;
    }

    startBossFrames(image, rate, loop){
      this.stopBossTimer();
      if (!image || !image.__frameImages || image.__frameImages.length <= 1) return;
      const delay = Math.max(70, Math.round(1000 / Math.max(1, rate || 8)));
      this.bossTimer = this.time.addEvent({
        delay,
        loop,
        callback: ()=>{
          if (!image.active) return;
          image.__frameIndex += 1;
          if (image.__frameIndex >= image.__frameImages.length) {
            if (loop) image.__frameIndex = 0;
            else {
              image.__frameIndex = image.__frameImages.length - 1;
              this.stopBossTimer();
              return;
            }
          }
          image.setTexture(image.__frameImages[image.__frameIndex]);
        }
      });
    }

    setBattleState(next){
      Object.assign(this.battleState, next || {});
      const heroUnitChanged = next && Object.prototype.hasOwnProperty.call(next, 'unitCode');
      if (heroUnitChanged) this.spawnActors();
      else this.applyState();
      this.scene.get('UIScene').events.emit('set-ui-state', this.battleState);
    }

    applyState(){
      if (!this.hero || !this.boss) return;
      const heroKey = `anim-hero-${this.battleState.unitCode}-${this.battleState.heroMode}`;
      if (this.anims.exists(heroKey)) this.hero.play(heroKey, true);

      const heroCfg = this.getHeroConfig(this.battleState.unitCode);
      this.hero.setScale(Number(heroCfg.scale || window.RaidPhaserConfig.heroScale || 1.12));
      this.hero.x = window.RaidPhaserConfig.heroX + Number(heroCfg.battleOffsetX || 0);
      this.hero.y = Number(heroCfg.battleY || window.RaidPhaserConfig.heroY || 236);
      this.heroShadow.setPosition(this.hero.x, this.hero.y + 22);
      this.heroShadow.setScale(Number(heroCfg.shadowScale || 0.82), 1);

      const bossModeChanged = this.boss.__theme !== this.battleState.bossTheme || this.boss.__mode !== this.battleState.bossMode;
      if (bossModeChanged) {
        this.boss.destroy();
        this.stopBossTimer();
        this.boss = this.createBossSprite(this.battleState.bossTheme, this.battleState.bossMode);
      }
    }

    playAttackSequence(){
      const cfg = window.RaidPhaserConfig;
      const heroStartX = this.hero ? this.hero.x : cfg.heroX;
      const gapToBoss = Math.max(56, cfg.bossX - heroStartX);
      const heroAttackX = this.battleState.unitCode === 'archer'
        ? Math.min(cfg.bossX - 112, heroStartX + 48)
        : this.battleState.unitCode === 'lancer'
        ? Math.min(cfg.bossX - 92, heroStartX + Math.max(74, gapToBoss * 0.52))
        : Math.min(cfg.bossX - 82, heroStartX + Math.max(82, gapToBoss * 0.58));
      const bossHitX = cfg.bossX - 8;
      const resetToIdle = ()=>{
        this.setBattleState({ heroMode: 'idle', bossMode: 'idle' });
        this.tweens.add({ targets: this.hero, x: heroStartX, duration: 180, ease: 'Quad.Out' });
        if (this.boss) this.tweens.add({ targets: this.boss, x: cfg.bossX, duration: 180, ease: 'Quad.Out' });
      };

      this.setBattleState({ heroMode: this.battleState.unitCode === 'lancer' ? 'run' : 'attack', bossMode: 'idle' });
      this.tweens.add({
        targets: this.hero,
        x: heroAttackX,
        duration: this.battleState.unitCode === 'archer' ? 100 : 180,
        ease: 'Quad.Out',
        onComplete: ()=>{
          this.setBattleState({ heroMode: 'attack' });
          this.showHitFlash();
          this.time.delayedCall(70, ()=>{
            this.setBattleState({ bossMode: 'hit' });
            if (this.boss) this.tweens.add({ targets: this.boss, x: bossHitX, duration: 70, yoyo: true, ease: 'Sine.InOut' });
          });
          this.time.delayedCall(500, resetToIdle);
        }
      });
    }

    playBossTurnSequence(){
      if (!this.boss) return;
      const cfg = window.RaidPhaserConfig;
      this.setBattleState({ bossMode: 'attack' });
      this.tweens.add({
        targets: this.boss,
        x: cfg.bossX - 36,
        duration: 160,
        yoyo: true,
        ease: 'Quad.Out',
        onComplete: ()=>{
          this.cameras.main.shake(120, 0.003);
          this.time.delayedCall(120, ()=>this.setBattleState({ bossMode: 'idle', heroMode: 'guard' }));
          this.time.delayedCall(480, ()=>this.setBattleState({ heroMode: 'idle' }));
        }
      });
    }

    showHitFlash(){
      const flash = this.add.rectangle(480, 180, 960, 360, 0xffffff, 0.0).setDepth(20);
      this.tweens.add({
        targets: flash,
        alpha: { from: 0.28, to: 0 },
        duration: 130,
        onComplete: ()=>flash.destroy()
      });
      this.cameras.main.shake(90, 0.0025);
    }
  }

  window.RaidBattleScene = BattleScene;
})();
