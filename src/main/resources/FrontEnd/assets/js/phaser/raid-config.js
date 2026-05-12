(function(){
  const seq = (count, pattern) => Array.from({length: count}, (_, i) => pattern(i + 1));

  window.RaidPhaserConfig = {
    canvasWidth: 960,
    canvasHeight: 420,
    heroScale: 0.92,
    heroX: 406,
    heroY: 312,
    bossX: 554,
    bossY: 304,
    backgroundKey: 'raid-bg',
    backgroundUrl: '/ui/assets/imgs/map2.gif',
    heroes: {
      warrior: {
        frameWidth: 192,
        frameHeight: 192,
        scale: 0.9,
        battleY: 384,
        battleOffsetX: -4,
        originY: 0.9,
        shadowScale: 0.82,
        previewScale: 1,
        idle: { url: '/ui/assets/units/warrior/idle.png', frames: 8, rate: 8 },
        run: { url: '/ui/assets/units/warrior/run.png', frames: 6, rate: 10 },
        attack: { url: '/ui/assets/units/warrior/attack.png', frames: 4, rate: 10 },
        guard: { url: '/ui/assets/units/warrior/guard.png', frames: 6, rate: 8 }
      },
      lancer: {
        frameWidth: 192,
        frameHeight: 192,
        scale: 0.86,
        battleY: 386,
        battleOffsetX: -2,
        originY: 0.9,
        shadowScale: 0.8,
        previewScale: 0.96,
        idle: { url: '/ui/assets/units/lancer/normalized/idle.png', frames: 12, rate: 10 },
        run: { url: '/ui/assets/units/lancer/normalized/run.png', frames: 6, rate: 12 },
        attack: { url: '/ui/assets/units/lancer/normalized/attack.png', frames: 3, rate: 10 },
        guard: { url: '/ui/assets/units/lancer/normalized/guard.png', frames: 6, rate: 8 }
      },
      archer: {
        frameWidth: 192,
        frameHeight: 192,
        scale: 0.9,
        battleY: 384,
        battleOffsetX: 2,
        originY: 0.9,
        shadowScale: 0.8,
        previewScale: 1,
        idle: { url: '/ui/assets/units/archer/idle.png', frames: 6, rate: 8 },
        run: { url: '/ui/assets/units/archer/run.png', frames: 4, rate: 10 },
        attack: { url: '/ui/assets/units/archer/attack.png', frames: 8, rate: 12 },
        guard: { url: '/ui/assets/units/archer/idle.png', frames: 6, rate: 8 }
      }
    },
    bosses: {
      captain: {
        label: 'Captain Clown Nose', scale: 1.8,
        idle: { frames: seq(5, n => `/ui/assets/monsters/treasure/captain/idle/Idle Sword ${String(n).padStart(2,'0')}.png`), rate: 8 },
        attack: { frames: seq(3, n => `/ui/assets/monsters/treasure/captain/attack/Attack 1 ${String(n).padStart(2,'0')}.png`), rate: 10 },
        hit: { frames: seq(4, n => `/ui/assets/monsters/treasure/captain/hit/Hit Sword ${String(n).padStart(2,'0')}.png`), rate: 10 }
      },
      crabby: {
        label: 'Crabby', scale: 2.15,
        idle: { frames: seq(9, n => `/ui/assets/monsters/treasure/crabby/idle/Idle ${String(n).padStart(2,'0')}.png`), rate: 10 },
        attack: { frames: seq(4, n => `/ui/assets/monsters/treasure/crabby/attack/Attack ${String(n).padStart(2,'0')}.png`), rate: 12 },
        hit: { frames: seq(4, n => `/ui/assets/monsters/treasure/crabby/hit/Hit ${String(n).padStart(2,'0')}.png`), rate: 12 }
      },
      fierce: {
        label: 'Fierce Tooth', scale: 3.55,
        idle: { frames: seq(8, n => `/ui/assets/monsters/treasure/fierce/idle/Idle ${String(n).padStart(2,'0')}.png`), rate: 10 },
        attack: { frames: seq(4, n => `/ui/assets/monsters/treasure/fierce/attack/Attack ${String(n).padStart(2,'0')}.png`), rate: 12 },
        hit: { frames: seq(4, n => `/ui/assets/monsters/treasure/fierce/hit/Hit ${String(n).padStart(2,'0')}.png`), rate: 12 }
      },
      pink: {
        label: 'Pink Star', scale: 3.6,
        idle: { frames: seq(8, n => `/ui/assets/monsters/treasure/pink/idle/Idle ${String(n).padStart(2,'0')}.png`), rate: 10 },
        attack: { frames: seq(4, n => `/ui/assets/monsters/treasure/pink/attack/Attack ${String(n).padStart(2,'0')}.png`), rate: 12 },
        hit: { frames: seq(4, n => `/ui/assets/monsters/treasure/pink/hit/Hit ${String(n).padStart(2,'0')}.png`), rate: 12 }
      },
      totem1: {
        label: 'Totem Head I', scale: 2.7,
        idle: { frames: ['/ui/assets/monsters/treasure/totem1/idle/1.png'], rate: 6 },
        attack: { frames: seq(6, n => `/ui/assets/monsters/treasure/totem1/attack/${n}.png`), rate: 12 },
        hit: { frames: seq(4, n => `/ui/assets/monsters/treasure/totem1/hit/${n}.png`), rate: 12 }
      },
      totem2: {
        label: 'Totem Head II', scale: 2.7,
        idle: { frames: ['/ui/assets/monsters/treasure/totem2/idle/1.png'], rate: 6 },
        attack: { frames: seq(6, n => `/ui/assets/monsters/treasure/totem2/attack/${n}.png`), rate: 12 },
        hit: { frames: seq(4, n => `/ui/assets/monsters/treasure/totem2/hit/${n}.png`), rate: 12 }
      },
      totem3: {
        label: 'Totem Head III', scale: 2.7,
        idle: { frames: ['/ui/assets/monsters/treasure/totem3/idle/1.png'], rate: 6 },
        attack: { frames: seq(6, n => `/ui/assets/monsters/treasure/totem3/attack/${n}.png`), rate: 12 },
        hit: { frames: seq(4, n => `/ui/assets/monsters/treasure/totem3/hit/${n}.png`), rate: 12 }
      },
      seashell: {
        label: 'Seashell', scale: 3.0,
        idle: { frames: ['/ui/assets/monsters/treasure/seashell/idle/1.png'], rate: 6 },
        attack: { frames: seq(6, n => `/ui/assets/monsters/treasure/seashell/attack/${n}.png`), rate: 12 },
        hit: { frames: seq(4, n => `/ui/assets/monsters/treasure/seashell/hit/${n}.png`), rate: 12 }
      },
      cannon: {
        label: 'Cannon', scale: 3.2,
        idle: { frames: ['/ui/assets/monsters/treasure/cannon/idle/1.png'], rate: 6 },
        attack: { frames: seq(6, n => `/ui/assets/monsters/treasure/cannon/attack/${n}.png`), rate: 12 },
        hit: { frames: seq(4, n => `/ui/assets/monsters/treasure/cannon/hit/${n}.png`), rate: 12 }
      }
    },
    bossOrder: ['crabby', 'fierce', 'pink', 'captain', 'totem1', 'totem2', 'totem3', 'seashell', 'cannon']
  };
})();
