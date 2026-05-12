(function(){
  const FRAME_W = 192;
  const FRAME_H = 192;
  const HERO_SHEETS = (window.RaidPhaserConfig && window.RaidPhaserConfig.heroes) || {};
  const BOSS_SHEETS = (window.RaidPhaserConfig && window.RaidPhaserConfig.bosses) || {};
  let phaserLoader = null;

  function preloadImage(src){ return new Promise((resolve,reject)=>{ const img=new Image(); img.onload=()=>resolve(img); img.onerror=reject; img.src=src; }); }
  function loadPhaserFromCdn(){
    if(window.Phaser) return Promise.resolve(true);
    if(phaserLoader) return phaserLoader;
    phaserLoader = new Promise((resolve)=>{
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js';
      script.async = true;
      script.onload = ()=>resolve(Boolean(window.Phaser));
      script.onerror = ()=>resolve(false);
      document.head.appendChild(script);
    });
    return phaserLoader;
  }

  function createCanvasFallback(mount, initialState){
    const canvas = document.createElement('canvas');
    canvas.width = 960; canvas.height = 360; canvas.className = 'raid-phaser-canvas';
    mount.innerHTML = ''; mount.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const state = { heroMode:'idle', bossMode:'idle', unitCode:'warrior', bossTheme:'crabby', ...initialState };
    const cache = new Map(); let mounted = true; let heroFrame=0; let bossFrame=0; let heroClock=0; let bossClock=0; let lastTs=0;
    function heroMeta(){ const unit = HERO_SHEETS[state.unitCode] || HERO_SHEETS.warrior; return unit?.[state.heroMode] || unit?.idle; }
    function bossMeta(){ const theme = BOSS_SHEETS[state.bossTheme] || BOSS_SHEETS.crabby; return theme?.[state.bossMode] || theme?.idle; }
    async function getImg(key, src){ if(!cache.has(key)) cache.set(key, preloadImage(src).catch(()=>null)); return cache.get(key); }
    async function render(ts){
      if(!mounted) return; if(!lastTs) lastTs = ts; const dt = ts - lastTs; lastTs = ts;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      const bg = await getImg('bg','/ui/assets/imgs/map2.gif');
      if(bg) ctx.drawImage(bg,0,0,canvas.width,canvas.height); else { ctx.fillStyle='#1f1712'; ctx.fillRect(0,0,canvas.width,canvas.height); }
      ctx.beginPath(); ctx.ellipse(245,300,72,14,0,0,Math.PI*2); ctx.fillStyle='rgba(0,0,0,.24)'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(740,298,72,14,0,0,Math.PI*2); ctx.fill();
      const hm = heroMeta();
      if (hm && hm.url) {
        const img = await getImg(`hero:${state.unitCode}:${state.heroMode}`, hm.url);
        if (img) { heroClock += dt; if (heroClock >= 1000 / (hm.rate || 8)) { heroClock = 0; heroFrame = (heroFrame + 1) % hm.frames; } ctx.drawImage(img, heroFrame*FRAME_W,0,FRAME_W,FRAME_H,138,128,220,220); }
      }
      const bm = bossMeta();
      if (bm && Array.isArray(bm.frames)) {
        bossClock += dt; if (bossClock >= 1000 / (bm.rate || 8)) { bossClock = 0; bossFrame = (bossFrame + 1) % bm.frames.length; }
        const img = await getImg(`bossframe:${bm.frames[bossFrame]}`, bm.frames[bossFrame]);
        const scale = (BOSS_SHEETS[state.bossTheme] || BOSS_SHEETS.crabby).scale || 3;
        if (img) ctx.drawImage(img, 740 - (img.width * scale)/2, 236 - (img.height * scale)/2, img.width * scale, img.height * scale);
      }
      requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
    return { renderer:'canvas-fallback', errorText:'Không tải được Phaser runtime. Đang dùng canvas fallback.', setState(next){ Object.assign(state, next || {}); }, destroy(){ mounted=false; mount.innerHTML=''; } };
  }

  window.RaidPhaserBridge = {
    async mount(target, initialState){
      const mount = typeof target === 'string' ? document.querySelector(target) : target;
      if(!mount) return null;
      if(!window.Phaser){ await loadPhaserFromCdn(); }
      if(window.Phaser && window.RaidPhaserStarter && typeof window.RaidPhaserStarter.mount === 'function'){
        mount.dataset.renderer = 'phaser';
        return window.RaidPhaserStarter.mount(mount, initialState || {});
      }
      mount.dataset.renderer = 'canvas-fallback';
      return createCanvasFallback(mount, initialState || {});
    }
  };
})();
