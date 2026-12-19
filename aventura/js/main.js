// ===== DSMON — game state, title screen, main loop =====
const Game = {
  mode: 'boot',   // 'title' | 'overworld' | 'battle'
  busy: false,
  player: null,
  viewW: 240,     // logical viewport width; widens to match the screen aspect
};

function newPlayer() {
  return {
    map: 'bedroom', x: 5, y: 4, facing: 'down',
    party: [],
    quizCompleted: false,
    characterAppearance:{model:'player',completed:false,version:1},
    quizModifiers: {hp:0, attack:0, defense:0},
    vault: [],
    bag: {},
    money: 3000,
    badges: [],
    flags: {},
    story: {version:1,talked:{},events:{},visited:{},quests:{},history:[]},
    respawn: { map: 'house', x: 4, y: 4 },
  };
}

const dsmonTitleLogo = new Image();
dsmonTitleLogo.src = 'assets/dsmon/Logo.png';

let _ctx = null;
let _last = 0;
let _debugFrames = 0, _debugStamp = 0;

function mainLoop(ts) {
  requestAnimationFrame(mainLoop);
  const dt = Math.min(0.05, (ts - _last) / 1000);
  _last = ts;
  if(typeof DsmonAdmin!=='undefined' && DsmonAdmin.enabled()){
    _debugFrames++;
    if(ts-_debugStamp>=750){Game.debugFps=Math.round(_debugFrames*1000/Math.max(1,ts-_debugStamp));_debugFrames=0;_debugStamp=ts;}
  }
  // All scenes draw in 240x160 logical space; the canvas is 480x320 so
  // 32px source art lands at native 1:1 device pixels (crisp).
  _ctx.setTransform(2, 0, 0, 2, 0, 0);
  RegionDiscovery.sync();
  AudioBridge.sync();
  MainQuestHUD.update();
  if (Game.mode === 'overworld') {
    Overworld.update(dt);
    Overworld.draw(_ctx);
  } else if (Game.mode === 'battle' && Battle.active) {
    Battle.active.draw(_ctx);
  } else if (Game.mode === 'title') {
    drawTitle(_ctx, ts);
  }
}

// ---------------- title screen (FireRed-style: warm gradient + Charizard) ----------------
function drawTitle(ctx, ts) {
  const t = ts / 1000;
  const W = Game.viewW, CX = W / 2;
  const grad = ctx.createLinearGradient(0, 0, 0, 160);
  grad.addColorStop(0, '#2a0c08');
  grad.addColorStop(0.55, '#8a2410');
  grad.addColorStop(1, '#e87828');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 160);

  // ember motes drifting upward
  ctx.fillStyle = 'rgba(248,200,72,.8)';
  for (let i = 0; i < 18; i++) {
    const ex = (i * 53 + Math.sin(t * 0.7 + i) * 18 + W) % W;
    const ey = 160 - ((t * (14 + i * 3) + i * 37) % 175);
    ctx.fillRect(ex, ey, i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1);
  }

  // dark ridge silhouette
  ctx.fillStyle = '#1c0a06';
  ctx.beginPath();
  ctx.ellipse(CX - 70, 185, 120, 48, 0, Math.PI, 0);
  ctx.ellipse(CX + 80, 192, 130, 55, 0, Math.PI, 0);
  ctx.fill();

  ctx.textAlign = 'center';
  if (dsmonTitleLogo.complete && dsmonTitleLogo.naturalWidth) {
    ctx.drawImage(dsmonTitleLogo, CX - 76, -4, 152, 152);
  } else {
    ctx.fillStyle = '#ffcd52';
    ctx.font = '29px "Press Start 2P", monospace';
    ctx.fillText('DSMON', CX, 66);
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '7px "Press Start 2P", monospace';
  ctx.fillText('AVENTURA NA CIDADE DO CÓDIGO', CX, 149);
  ctx.textAlign = 'left';
}

async function titleFlow() {
  Game.mode = 'title';
  while (true) {
    const selection = await DSMONFront.open();
    if (!selection) continue;
    const {kind,slot} = selection;
    if (kind === 'new') {
      SaveSys.useSlot(slot);
      Game.player = newPlayer();
      await DSMONQuiz.open(Game.player);
      SaveSys.toLocal();
      await enterWorld(true);
      return;
    }
    if (kind === 'continue') {
      try {
        SaveSys.useSlot(slot);
        SaveSys.fromLocal();
        if (!Game.player.quizCompleted) {
          await DSMONQuiz.open(Game.player);
          SaveSys.toLocal();
        }
        await enterWorld(false);
        return;
      } catch (e) { console.error(e); UI.toast('Arquivo de save inválido!'); }
    }
    if (kind === 'import') {
      const code = await UI.importModal();
      if (!code) continue;
      try {
        SaveSys.fromCode(code);
        if (!Game.player.quizCompleted) {
          await DSMONQuiz.open(Game.player);
          SaveSys.toLocal();
        }
        await enterWorld(false);
        return;
      } catch (e) { console.error(e); UI.toast('Código de save inválido!'); }
    }
  }
}

async function enterWorld(isNew) {
  Story.ensure();
  const firstVisit=Story.visit(Game.player.map);
  await UI.fadeOut(350);
  Game.mode = 'overworld';
  Overworld.stopMovement();
  Input.resetControls();
  await UI.fadeIn(350);
  RegionDiscovery.enter(Game.player.map,firstVisit);
  if (isNew) {
    Game.busy = true;
    await UI.sayLines([
      'A luz da manhã ilumina a VILA DO CÓDIGO...',
      'Hoje começa sua aventura DSMON! O Professor Thiago espera no laboratório.',
      'Desça as escadas e converse com sua mãe antes de sair.',
    ]);
    if(!Game.player.flags.controlsTutorialSeen){
      await UI.controlsTutorial(false);
      Game.player.flags.controlsTutorialSeen=true;
      SaveSys.toLocal();
    }
    // Confirma a introdução somente depois que o jogador viu o texto e
    // concluiu o tutorial. Evita pular a abertura em caso de interrupção.
    Game.player.flags.introSeen = true;
    SaveSys.toLocal();
    Overworld.stopMovement();
    Input.resetControls();
    Game.busy = false;
  }
}

// ---------------- boot ----------------
window.addEventListener('load', () => {
  const cv = document.getElementById('game');
  _ctx = cv.getContext('2d');
  _ctx.imageSmoothingEnabled = false;
  Sprites.init();
  GameAssets.init();
  UI.init();
  // Menu original é o da página principal; o mapa não cria outro.
  setupMobile();
  // Title-screen roar: audio needs a user gesture, so it plays on the
  // first key press / touch while the title is showing.
  let roared = false;
  const titleRoar = () => {
    if (roared || Game.mode !== 'title') return;
    roared = true;
    setTimeout(() => Sfx.roar(), 100);
  };
  window.addEventListener('keydown', titleRoar, true);
  window.addEventListener('touchstart', titleRoar, true);
  requestAnimationFrame(mainLoop);
  Game.mode = "boot";
  window.parent.postMessage({app:"DSMON_WORLD", type:"ready"}, "*");
  // Warm every asset in the background right after first paint — the page
  // load is unaffected, but everything is cached before it's needed.
  setTimeout(() => GameAssets.preloadAll(), 150);
  // Salva automaticamente somente fora das batalhas e dos diálogos.
  setInterval(()=>{if(Game.mode==='overworld' && !Game.busy && Game.player?.quizCompleted)SaveSys.toLocal()},15000);
  window.addEventListener('pagehide',()=>{if(Game.mode==='overworld' && Game.player?.quizCompleted)SaveSys.toLocal()});
});

// ---------------- scaling + fullscreen + touch controls ----------------
function setupMobile() {
  const screenEl = document.getElementById('screen');
  const cv = document.getElementById('game');

  // A câmera continua usando os tiles/medidas lógicos do jogo. Somente
  // a escala externa acompanha a área REAL disponível dentro do iframe.
  function availableSize() {
    const viewport = window.visualViewport;
    return {
      width: Math.max(1, viewport?.width || document.documentElement.clientWidth || window.innerWidth),
      height: Math.max(1, viewport?.height || document.documentElement.clientHeight || window.innerHeight)
    };
  }

  function updateViewport(size) {
    const aspect = size.width / size.height;
    const w = Math.max(240, Math.min(360, Math.round(160 * aspect / 2) * 2));
    if (Game.viewW !== w || cv.width !== w * 2) {
      Game.viewW = w;
      cv.width = w * 2;             // resolução interna original, sem distorção
      cv.height = 320;
      _ctx.imageSmoothingEnabled = false;
    }
    // Mesmo que viewW continue igual, o primeiro resize define a largura.
    const width = (w * 3) + 'px';
    if (screenEl.style.width !== width) screenEl.style.width = width;
  }

  function fitScreen() {
    const size = availableSize();
    updateViewport(size);
    // offsetWidth/Height INCLUEM as bordas. O cálculo anterior ignorava
    // essas bordas e cortava as extremidades em resoluções como 1366x768.
    const outerW = screenEl.offsetWidth || Game.viewW * 3;
    const outerH = screenEl.offsetHeight || 480;
    const scale = Math.max(0.01, Math.min(size.width / outerW, size.height / outerH));
    screenEl.style.transform = `scale(${scale})`;
    screenEl.style.transformOrigin = 'center center';
  }

  let pendingFit = 0;
  function scheduleFit() {
    if (!pendingFit) pendingFit = requestAnimationFrame(() => {
      pendingFit = 0;
      fitScreen();
    });
  }
  window.addEventListener('resize', scheduleFit, { passive: true });
  window.addEventListener('orientationchange', scheduleFit, { passive: true });
  window.visualViewport?.addEventListener('resize', scheduleFit, { passive: true });
  // Caso o pai (index.html) redimensione o iframe, seu wrapper se adapta
  // sem reiniciar a exploração, a música ou o progresso.
  if ('ResizeObserver' in window) {
    new ResizeObserver(scheduleFit).observe(document.getElementById('wrap'));
  }
  document.addEventListener('fullscreenchange', () => {
    Input.resetControls();
    Overworld.stopMovement();
    scheduleFit();
  });

  // F toggles real browser fullscreen on desktop.
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'f' && e.key !== 'F') return;
    if (e.target && e.target.tagName === 'TEXTAREA') return;
    const root = document.documentElement;
    if (!document.fullscreenElement) {
      if (root.requestFullscreen) root.requestFullscreen().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  });

  // Não registrar PWA nesta versão: o mundo é executado dentro do DSMON.

  // Touch detection: controls appear only when touch is the PRIMARY input
  // (coarse pointer AND no hover) — a touchscreen laptop with a keyboard
  // stays in keyboard mode. A real tap shows them; a keypress hides them.
  const touchPrimary = window.matchMedia
    && matchMedia('(pointer: coarse)').matches
    && matchMedia('(hover: none)').matches;
  if (touchPrimary) document.body.classList.add('touch');

  window.addEventListener('touchstart', () => {
    if (!document.body.classList.contains('touch')) {
      document.body.classList.add('touch');
      fitScreen();
    }
  }, { passive: true });
  window.addEventListener('keydown', () => {
    if (document.body.classList.contains('touch')) {
      document.body.classList.remove('touch');
      fitScreen();
    }
  });

  // Kill page panning/bounce entirely while in touch mode — the game is the
  // whole page. (Textareas keep their internal scrolling for save codes.)
  document.addEventListener('touchmove', (e) => {
    if (!document.body.classList.contains('touch')) return;
    if (e.target && e.target.tagName === 'TEXTAREA') return;
    e.preventDefault();
  }, { passive: false });

  // Try to lock to landscape where the platform allows it (needs fullscreen
  // on most Android browsers; harmless no-op elsewhere).
  const tryLock = () => {
    try {
      if (screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('landscape').catch(() => {});
      }
    } catch (e) { /* unsupported — CSS overlay handles portrait */ }
  };
  document.addEventListener('touchstart', tryLock, { once: true });

  // Wire every on-screen button into the shared Input press/release path
  // (always wired; they're only visible in touch mode).
  document.querySelectorAll('#touch-controls [data-k]').forEach(btn => {
    const k = btn.dataset.k;
    const down = (e) => { e.preventDefault(); btn.classList.add('on'); Input.press(k); };
    const up = (e) => { e.preventDefault(); btn.classList.remove('on'); Input.release(k); };
    btn.addEventListener('touchstart', down, { passive: false });
    btn.addEventListener('touchend', up, { passive: false });
    btn.addEventListener('touchcancel', up, { passive: false });
    btn.addEventListener('mousedown', down);
    btn.addEventListener('mouseup', up);
    btn.addEventListener('mouseleave', (e) => { if (btn.classList.contains('on')) up(e); });
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  });
  fitScreen();
}

// ---------------- debug hooks (console only) ----------------
window.DEBUG = {
  game: Game,
  give(speciesId, level = 5) {
    Game.player.party.push(makeCreature(speciesId, level));
  },
  heal() {
    for (const c of Game.player.party) { c.hp = c.maxHp; c.status = null; }
  },
  money(n = 99999) { Game.player.money = n; },
  warp(map, x, y) { Game.player.map = map; Game.player.x = x; Game.player.y = y; },
};
