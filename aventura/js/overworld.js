// ===== Overworld engine =====
const DELTA = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

// The rival always picks the starter that counters the player's choice.
const RIVAL_COUNTER = {pythos:'phplume', phplume:'javaffe', javaffe:'codeswisp', codeswisp:'rubynx', rubynx:'pythos'};

const terminalDsmonImage=new Image();
terminalDsmonImage.src='assets/overworld/terminal_dsmon.png';

// Terminal de armazenamento disponível somente no Centro DSMON.
// Não desenhar, bloquear nem ativar este objeto no interior das lojas.
function terminalDsmonAt(mapId) {
  if (mapId === 'healstone') return { x: 9, y: 1 };
  return null;
}
function isTerminalDsmonTile(mapId, x, y) {
  const terminal = terminalDsmonAt(mapId);
  // O computador fica no piso, logo abaixo da posição de referência.
  return !!terminal && y === terminal.y + 1 && (x === terminal.x || x === terminal.x + 1);
}

const Overworld = (() => {
  const TILE = 16, VIEW_W = 240, VIEW_H = 160;
  const STEP_TIME = 0.18;   // seconds per tile
  const FACE_DELAY = 0.07;  // tap-to-turn grace period

  let moving = null;        // { fromX, fromY, t }
  let faceTimer = 0;
  let bumpCooldown = 0;
  let blockedDir = null;
  let wanderElapsed = 0;    // direction of a gate that just refused us; re-arm on release
  // Home coordinates are the STATIC map definitions, not NPCs' temporary positions.
  const npcHomes=new WeakMap();
  let npcReturnTasks=new WeakMap();
  let worldGeneration=0;
  // During the lab farewell the rival is still rendered even though the
  // win flag already marks him as gone for saves/story progression.
  let rexDepartureVisible=false;
  let rexDepartureRunning=false;
  for(const [mapId,definition] of Object.entries(MAPS))for(const npc of definition.npcs||[]){
    npcHomes.set(npc,{map:mapId,x:npc.x,y:npc.y,facing:npc.facing||'down'});
  }
  // Only existing character sheets with a full 4x4 walk cycle are candidates.
  const npcVariants=['villager_azul','villager_verde','villager2_turquesa','villager2_violeta',
    'picnic_roxo','picnic_azul','scout_verde','scout_vermelho','hiker_azul','hiker_verde'];
  function npcAppearanceFor(npc,mapId=Game.player?.map){
    // Os líderes de ginásio têm sprites exclusivos por cidade.
    // Overrides antigos de NPCs não substituem seus modelos oficiais.
    if(npc.id?.startsWith('leader_') && npc.trainer?.badge) return npc.kind;
    return Game.player?.npcVisualOverrides?.[`${mapId}:${npc.id}`]||npc.kind;
  }
  function ensureNpcAppearances(){
    const p=Game.player;if(!p)return false;
    const chosen=p.characterAppearance?.model||'player';
    const previouslyValid=p.npcVisualOverrides &&
      Object.entries(p.npcVisualOverrides).every(([,kind])=>npcVariants.includes(kind)) &&
      Object.entries(MAPS).every(([mapId,definition])=>(definition.npcs||[])
        .filter(n=>n.kind===chosen)
        .every(n=>npcVariants.includes(p.npcVisualOverrides[`${mapId}:${n.id}`])));
    if(p.npcVisualModel===chosen && previouslyValid)return false;
    const overrides={};
    for(const [mapId,definition] of Object.entries(MAPS)){
      const locals=(definition.npcs||[]);
      const used=new Set(locals.map(n=>n.kind));
      used.add(chosen);
      for(const npc of locals){
        if(npc.kind!==chosen)continue;
        const old=p.npcVisualOverrides?.[`${mapId}:${npc.id}`];
        // Preserve an already chosen valid alternative, if still available.
        const candidate=npcVariants.find(kind=>kind===old && !used.has(kind)) ||
          npcVariants.find(kind=>!used.has(kind));
        if(!candidate){console.warn('[DSMON] Nenhum modelo alternativo exclusivo para',mapId,npc.id);continue;}
        overrides[`${mapId}:${npc.id}`]=candidate;
        used.add(candidate);
      }
    }
    p.npcVisualModel=chosen;p.npcVisualOverrides=overrides;
    return true;
  }
  function resetNpcPositions(){
    worldGeneration++;
    npcReturnTasks=new WeakMap();
    for(const definition of Object.values(MAPS))for(const npc of definition.npcs||[]){
      const home=npcHomes.get(npc);if(!home)continue;
      npc.x=home.x;npc.y=home.y;npc.facing=home.facing;
      npc.ox=0;npc.oy=0;npc.alert=0;npc._returning=false;
    }
  }

  function map() { return MAPS[Game.player.map]; }
  function mapW() { return map().rows[0].length; }
  function mapH() { return map().rows.length; }
  function tileAt(x, y) {
    const m = map();
    if (y < 0 || y >= m.rows.length || x < 0 || x >= m.rows[y].length) return null;
    return m.rows[y][x];
  }
  // O mapa possui terreno LOGICO para encontros e uma imagem VISUAL pronta.
  // Em alguns cenários a posição lógica 't' fica sobre piso cinza: a grama
  // não deve ser sobreposta sobre uma imagem que não contém vegetação.
  // Resultado é armazenado por imagem+tile; não existe estado preso em saves,
  // mudanças de região, batalhas nem movimento.
  const visualGrassByImage = new WeakMap();
  let grassSampleContext = null;

  function showsRealGrass(x, y) {
    if (tileAt(x, y) !== 't') return false;
    const landscape = GameAssets.landscapeBackground(Game.player.map);
    if (!landscape) return true; // sem fundo personalizado, o tile 't' é desenhado normalmente

    let cached = visualGrassByImage.get(landscape);
    if (!cached) {
      cached = new Map();
      visualGrassByImage.set(landscape, cached);
    }
    const key = `${x},${y}`;
    if (cached.has(key)) return cached.get(key);
    if (!grassSampleContext) {
      const canvas = document.createElement('canvas');
      canvas.width = TILE;
      canvas.height = TILE;
      grassSampleContext = canvas.getContext('2d', { willReadFrequently: true });
      grassSampleContext.imageSmoothingEnabled = false;
    }
    // Examinar o próprio tile do PNG de cenário (região dos pés), não uma
    // paleta fixa de mapas: verde de vegetação tem G > R e G > B.
    const sample = grassSampleContext;
    sample.clearRect(0, 0, TILE, TILE);
    sample.drawImage(landscape, x * TILE, y * TILE, TILE, TILE,
      0, 0, TILE, TILE);
    const pixels = sample.getImageData(2, 9, 12, 6).data;
    let green = 0, opaque = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      const [r, g, b, a] = pixels.slice(i, i + 4);
      if (a < 96) continue;
      opaque++;
      if (g > r + 18 && g > b + 8) green++;
    }
    const grassy = opaque > 0 && green >= Math.ceil(opaque * 0.20);
    cached.set(key, grassy);
    return grassy;
  }

  function visibleNpcs() {
    return (map().npcs || []).filter(n => !(n.hiddenIf && Game.player.flags[n.hiddenIf]) ||
      (rexDepartureVisible && Game.player.map==='lab' && n.id==='rex'));
  }
  function npcAt(x, y) {
    return visibleNpcs().find(n => n.x === x && n.y === y) || null;
  }
  function isSolid(x, y) {
    // Terminal do Centro: colisão sem modificar as matrizes de terreno.
    if (isTerminalDsmonTile(Game.player?.map, x, y)) return true;
    const ch = tileAt(x, y);
    if (ch === null) return true;
    if (SOLID_TILES.has(ch)) return true;
    // tiles under a building image are solid (doors stay enterable)
    if (ch !== 'D' && GameAssets.decalSolid(Game.player.map, x, y)) return true;
    if (npcAt(x, y)) return true;
    return false;
  }

  function stopMovement() {
    moving = null;
    faceTimer = 0;
    blockedDir = null;
    bumpCooldown = 0;
    Input.resetMovement();
  }

  function runAsync(fn) {
    if (Game.busy) return;
    // Invalidar inputs antes de abrir diálogo, menu, batalha ou teleporte.
    // A posição já confirmada em Game.player não é modificada.
    stopMovement();
    Input.clearPressed();
    Game.busy = true;
    // .then(fn) captura também erros síncronos: a versão anterior podia
    // deixar Game.busy preso se uma interação falhasse antes da Promise.
    Promise.resolve().then(fn).catch(error => {
      console.error('[DSMON] Falha em uma interação do mapa:', error);
      UI.toast('Ação interrompida. Você pode tentar novamente.');
    }).finally(() => {
      stopMovement();
      Input.resetControls();
      Game.busy = false;
    });
  }

  // ---------------- update ----------------
  function update(dt) {
    RegionDiscovery.sync();
    if (Game.mode !== 'overworld' || Game.busy) return;
    const p = Game.player;
    if (bumpCooldown > 0) bumpCooldown -= dt;
    wanderElapsed += dt;
    if (wanderElapsed > 2.3) { wanderElapsed = 0; wanderNpcs(); }

    if (moving) {
      moving.t += dt / STEP_TIME;
      if (moving.t >= 1) {
        moving = null;
        onStepComplete();
      }
      return;
    }

    if (Input.consume('start')) { runAsync(startMenu); return; }
    if (Input.consume('a')) { runAsync(interact); return; }
    Input.consume('b');

    const dir = Input.dirHeld();
    if (!dir) { faceTimer = 0; blockedDir = null; return; }
    if (blockedDir && dir !== blockedDir) blockedDir = null;

    if (p.facing !== dir) {
      p.facing = dir;
      faceTimer = FACE_DELAY;
      return;
    }
    if (faceTimer > 0) { faceTimer -= dt; return; }

    const [dx, dy] = DELTA[dir];
    const tx = p.x + dx, ty = p.y + dy;

    // map edge → link to neighbor map
    if (tileAt(tx, ty) === null) {
      if (dir === blockedDir) return; // gate already warned; wait for key release
      const link = (map().links || {})[dir];
      if (link) runAsync(() => traverseLink(dir, link));
      return;
    }
    if (isSolid(tx, ty)) {
      if (bumpCooldown <= 0) { Sfx.bump(); bumpCooldown = 0.4; }
      return;
    }
    moving = { fromX: p.x, fromY: p.y, t: 0 };
    p.x = tx; p.y = ty;
  }

  function onStepComplete() {
    const p = Game.player;
    const ch = tileAt(p.x, p.y);
    AudioBridge.step(ch==='t' && !showsRealGrass(p.x,p.y) ? 'piso' : ch);
    Story.ensure();

    // warp tiles (doors / exit mats / stairs)
    const warp = (map().warps || {})[`${p.x},${p.y}`];
    if (warp) { runAsync(() => doWarp(warp)); return; }

    // wild encounters in tall grass
    const enc = map().encounters;
    if (ch === 't' && enc && !(typeof DsmonAdmin!=='undefined' && DsmonAdmin.enabled() && DsmonAdmin.flags.noEncounters) && Math.random() < enc.rate) {
      runAsync(() => startWildEncounter(enc));
      return;
    }

    // trainer line-of-sight
    for (const npc of visibleNpcs()) {
      if (!npc.trainer || npc.trainer.range <= 0 || npc._returning) continue;
      if (Game.player.flags[npc.trainer.flag]) continue;
      if (seesPlayer(npc)) {
        runAsync(() => trainerApproach(npc));
        return;
      }
    }
  }

  function wanderNpcs() {
    for(const npc of visibleNpcs()) {
      if (!npc.wander || npc.trainer || Math.random()>0.45) continue;
      const directions=['up','down','left','right'];
      const dir=directions[Math.floor(Math.random()*directions.length)];
      const [dx,dy]=DELTA[dir],x=npc.x+dx,y=npc.y+dy;
      if(x===Game.player.x&&y===Game.player.y)continue;
      if(x<2||x>=mapW()-2||y<3||y>=mapH()-2)continue;
      if(SOLID_TILES.has(tileAt(x,y))||GameAssets.decalSolid(Game.player.map,x,y))continue;
      if(npcAt(x,y))continue;
      npc.x=x;npc.y=y;npc.facing=dir;
    }
  }

  // Trainers watch all four directions — sneaking behind them doesn't work.
  // When they spot the player they spin to face that direction first.
  function seesPlayer(npc) {
    const p = Game.player;
    for (const dir of ['up', 'down', 'left', 'right']) {
      const [dx, dy] = DELTA[dir];
      for (let i = 1; i <= npc.trainer.range; i++) {
        const x = npc.x + dx * i, y = npc.y + dy * i;
        if (p.x === x && p.y === y) { npc.facing = dir; return true; }
        const ch = tileAt(x, y);
        if (ch === null || SOLID_TILES.has(ch) || npcAt(x, y)) break;
      }
    }
    return false;
  }

  // ---------------- warps & links ----------------
  async function doWarp(warp) {
    Sfx.door();
    await UI.fadeOut(280);
    Game.player.map = warp.map;
    Game.player.x = warp.x;
    Game.player.y = warp.y;
    Game.player.facing = warp.facing || 'down';
    const firstVisit=Story.visit(warp.map);
    // Reaching a healing center makes it the blackout respawn point.
    if ((MAPS[warp.map].npcs || []).some(n => n.special === 'nurse')) {
      Game.player.respawn = { map: warp.map, x: warp.x, y: warp.y };
    }
    await UI.fadeIn(280);
    RegionDiscovery.enter(warp.map,firstVisit);
    await Campaign.arrival(warp.map);
  }

  async function traverseLink(dir, targetId) {
    const p = Game.player;
    if (targetId === 'route1' && p.map === 'hometown' && !p.flags.starter) {
      await UI.say("Ei! Existem DSMONs selvagens naquela grama alta!");
      await UI.say('Pegue seu primeiro DSMON com o Professor Thiago, no laboratório ao sul da cidade.');
      blockedDir = dir; // don't re-trigger until the key is released
      return;
    }
    const gateMessage = Campaign.canTravel(p.map, dir);
    if (gateMessage) { await UI.say(gateMessage); blockedDir = dir; return; }
    const target = MAPS[targetId];
    if (!target) { await UI.say('Esta passagem está temporariamente indisponível.'); return; }
    await UI.fadeOut(220);
    p.map = targetId;
    const firstVisit=Story.visit(targetId);
    if (dir === 'up') p.y = target.rows.length - 1;
    if (dir === 'down') p.y = 0;
    // Na fronteira da floresta, posiciona o jogador um tile para dentro
    // do novo mapa. Isso evita rebotes nas passagens e reentradas imediatas.
    if (p.map==='floresta' || targetId==='floresta') {
      p.y = dir==='up' ? target.rows.length-2 : 1;
      moving=null;
      faceTimer=0;
      const row=target.rows[p.y];
      if (!row || SOLID_TILES.has(row[p.x]) || (target.npcs||[]).some(n=>n.x===p.x&&n.y===p.y)) {
        const columns=[9,10].filter(x=>x<target.rows[0].length && !SOLID_TILES.has(row?.[x]));
        if(columns.length)p.x=columns.reduce((a,b)=>Math.abs(a-p.x)<=Math.abs(b-p.x)?a:b);
      }
    }
    await UI.fadeIn(220);
    RegionDiscovery.enter(targetId,firstVisit);
    await Campaign.arrival(targetId);
  }

  // ---------------- interaction ----------------
  async function interact() {
    const p = Game.player;
    const [dx, dy] = DELTA[p.facing];
    let tx = p.x + dx, ty = p.y + dy;

    let npc = npcAt(tx, ty);
    // talking across a counter
    if (!npc && tileAt(tx, ty) === 'k') npc = npcAt(tx + dx, ty + dy);
    if (npc) { await talkTo(npc); return; }

    const ch = tileAt(tx, ty);
    if (isTerminalDsmonTile(p.map, tx, ty)) {
      const choice=await UI.choose(['ACESSAR ARMAZENAMENTO','ORGANIZAR EQUIPE','VOLTAR'],{title:'TERMINAL DSMON'});
      if(choice===0||choice===1)await DsmonStorage.open();
      return;
    }
    const sign = (map().signs || {})[`${tx},${ty}`];
    if (sign === '__chip_memoria__') { await Story.memoryMarker(); return; }
    if (typeof sign === 'string' && sign.startsWith('__quest__')) { await Campaign.marker(sign); return; }
    if (typeof sign === 'string' && sign.startsWith('__treasure__')) { await Campaign.treasure(sign); return; }
    if (sign) { await UI.say(sign); return; }
    if (ch === '1' || ch === '2' || ch === '3' ||
        (p.map === 'lab' && ch === 'k' && !p.flags.starter)) {
      await pedestal(); return;
    }
    if (ch === 'B') { await UI.say('A cama está arrumada. Nada de dormir agora: a aventura espera!'); return; }
    if (ch === 'b') { await UI.say('Guias, mapas e um livro de aventuras bem usado.'); return; }
  }

  async function talkTo(npc) {
    // face the player
    npc.facing = OPPOSITE[Game.player.facing];
    if (npc.special === 'tower') {const outcome=await Campaign.tower();if(outcome==='lose')await blackout();return;}
    if (npc.special === 'quest') return Campaign.questNpc(npc);
    if (npc.special === 'nurse') return nurseFlow();
    if (npc.special === 'shop') return shopFlow();
    if (npc.special === 'prof') return profFlow();
    if (npc.special === 'parent') return parentFlow();
    if (npc.trainer) return trainerFlow(npc);
    if (npc.id === 'hv2') return Story.researcher();
    await UI.sayLines(Story.dialogFor(npc));
  }

  async function parentFlow() {
    const f = Game.player.flags;
    Story.talked('mom');
    if (!f.sent_off) {
      await UI.sayLines([
        "MÃE: Já acordou? Estava quase indo te chamar!",
        'MÃE: O Professor Thiago passou aqui. Ele quer te ver no laboratório para uma escolha importante.',
        'MÃE: Preparei sua mochila. Coloquei uma POÇÃO no bolso lateral!',
        'MÃE: Pode ir! Todo campeão começa sua jornada dando o primeiro passo.',
      ]);
      Game.player.bag.potion = (Game.player.bag.potion || 0) + 1;
      UI.toast('Você ganhou uma Poção!');
      f.sent_off = true;
      Story.event('mom_intro','Sua mãe preparou a mochila e encaminhou você ao laboratório.');
      return;
    }
    const ok = await UI.yesNo(Game.player.flags.tr_elite_5
      ? 'MÃE: Meu filho é Campeão DSMON! Quer descansar e comemorar?'
      : Campaign.badgeCount()>1
        ? `MÃE: ${Campaign.badgeCount()} insígnias! Estou orgulhosa. Quer descansar?`
        : Story.chapter() >= 4
          ? 'MÃE: Parabéns pela sua primeira insígnia! Quer descansar?'
          : 'MÃE: Você parece cansado. Quer descansar um pouco?');
    if (!ok) { await UI.say('MÃE: Tome cuidado! O jantar estará pronto quando você voltar.'); return; }
    await UI.fadeOut(300);
    Sfx.heal();
    for (const c of Game.player.party) {
      c.hp = c.maxHp;
      c.status = null;
      c.sleepTurns = 0;
      for (const m of c.moves) m.pp = m.maxPp;
    }
    Game.player.respawn = { map: Game.player.map, x: Game.player.x, y: Game.player.y };
    await wait(500);
    await UI.fadeIn(300);
    await UI.say('MÃE: Prontinho! Toda a sua equipe está recuperada.');
  }

  async function nurseFlow() {
    await UI.say('ENFERMEIRA: Boas-vindas ao CENTRO DSMON!');
    const ok = await UI.yesNo('ENFERMEIRA: Deseja recuperar\ntoda a sua equipe?');
    if (!ok) { await UI.say('ENFERMEIRA: Tudo bem! Estamos aqui quando precisar.'); return; }
    await UI.fadeOut(250);
    Sfx.heal();
    for (const c of Game.player.party) {
      c.hp = c.maxHp;
      c.status = null;
      c.sleepTurns = 0;
      for (const m of c.moves) m.pp = m.maxPp;
    }
    Game.player.respawn = { map: Game.player.map, x: Game.player.x, y: Game.player.y };
    await wait(500);
    await UI.fadeIn(250);
    await UI.sayLines([
      'ENFERMEIRA: Pronto! Sua equipe está totalmente recuperada.',
      'ENFERMEIRA: Volte sempre que precisar!',
    ]);
  }

  async function shopFlow() {
    await UI.sayLines([
      'VENDEDOR: Bem-vindo à LOJA DSMON!',
      'VENDEDOR: Temos poções e cápsulas para suas aventuras!',
    ]);
    const stock=CAMPAIGN && Campaign.badgeCount()>=3?SHOP_STOCK:
      SHOP_STOCK.filter(id=>!['greatball','fullheal','superpotion'].includes(id));
    await UI.shopScreen(stock);
    await UI.say('VENDEDOR: Boa viagem! Cuidado com a grama alta!');
  }

  async function profFlow() {
    const f = Game.player.flags;
    // Retry only the unfinished farewell if a previous departure was
    // interrupted; no repeat of the starter choice or the rival battle.
    if(f.rexDeparturePending){await rivalDepartureScene();return;}
    Story.talked('prof');
    if (!f.starter) {
      await UI.sayLines([
        "PROFESSOR THIAGO: Ah, você chegou! Sou o Professor Thiago. Estudo como pessoas e DSMONs evoluem juntos.",
        'PROFESSOR THIAGO: E nada melhor que entregar seu primeiro parceiro a um novo treinador!',
        'PROFESSOR THIAGO: Temos cinco DSMONs iniciais de linguagens diferentes. Escolha seu companheiro!',
        'PROFESSOR THIAGO: Escolha com calma. O melhor parceiro é aquele com quem você se identifica.',
      ]);
      // Conversar com a professor também abre a seleção (acessível pelo teclado).
      await pedestal();
    } else if (!f.tr_rex) {
      await UI.sayLines(['PROFESSOR THIAGO: O primeiro duelo é uma oportunidade de aprender.',
        'PROFESSOR THIAGO: Depois de descansar, você pode desafiar REX novamente sem trocar seu inicial.']);
      if(await UI.yesNo('Deseja repetir a batalha introdutória contra REX?')) {
        await firstRivalBattle(f.starter_id||Game.player.party[0]?.species);
      }
    } else {
      const partner = Game.player.party[0] ? creatureName(Game.player.party[0]) : 'seu DSMON';
      if(Game.player.flags.tr_elite_5)await UI.sayLines([
        `PROFESSOR THIAGO: Você e ${partner} são Campeões DSMON! Que orgulho.`,
        'PROFESSOR THIAGO: Continue explorando o Arquipélago do Arquivo. Cada descoberta tem uma história.',
      ]);
      else if(Campaign.badgeCount()>=1)await UI.sayLines([
        `PROFESSOR THIAGO: Como está ${partner}? Vocês conquistaram ${Campaign.badgeCount()} insígnias.`,
        'PROFESSOR THIAGO: O próximo passo de sua aventura é:',
        ...Campaign.objectives().slice(0,2),
      ]);
      else await UI.sayLines([
        `PROFESSOR THIAGO: Como está ${partner}? Fico feliz em ver vocês treinando juntos.`,
        'PROFESSOR THIAGO: O próximo objetivo é vencer MASON na Cidade do Sistema.',
        'PROFESSOR THIAGO: A Rota dos Bytes, ao norte, é ideal para treinar e capturar.',
      ]);
    }
  }

  async function pedestal() {
    if (Game.player.flags.starter) {
      await UI.say('A bancada está vazia agora.');
      return;
    }
    const id = await UI.starterChoice();
    if (!id) return; // backed out — the desks stay available
    const ok = await UI.yesNo(`Então seu parceiro será ${SPECIES[id].name}?`);
    if (!ok) return;
    const starter = makeCreature(id, 5);
    starter.quizBoosts = { ...Game.player.quizModifiers };
    calcStats(starter);
    starter.hp = starter.maxHp;
    Game.player.party.push(starter);
    Game.player.flags.starter = true;
    Game.player.flags.starter_id = id;
    Story.event('starter_chosen',`Seu primeiro DSMON foi ${SPECIES[id].name}.`);
    SaveSys.toLocal();
    window.dsmonReportStarter?.(id);
    Sfx.caught();
    await UI.say(`Você recebeu ${SPECIES[id].name}!`);
    await UI.sayLines([
      'PROFESSOR THIAGO: Ótima escolha! Vocês formarão uma bela equipe.',
      'PROFESSOR THIAGO: Leve também estas 5 CÁPSULAS. Enfraqueça os DSMONs selvagens para capturá-los.',
    ]);
    Game.player.bag.pokeball = (Game.player.bag.pokeball || 0) + 5;
    SaveSys.toLocal();
    UI.toast('Você ganhou 5 Cápsulas!');

    // Registra um confronto iniciado, mas não concluído. Se o navegador
    // for fechado agora, retomamos o primeiro duelo, sem repetir a escolha.
    Game.player.flags.rexBattlePending=true;
    SaveSys.toLocal();
    await firstRivalBattle(id);
  }

  async function firstRivalBattle(id) {
    if (Game.player.flags.tr_rex) return;
    Game.player.flags.rexBattlePending=true;
    SaveSys.toLocal();
    const rivalId = RIVAL_COUNTER[id] || 'pythos';
    await UI.sayLines([
      `REX: Já escolheu? Então vou ficar com ${SPECIES[rivalId].name}. Vou provar que sou melhor!`,
      "REX: Vamos batalhar agora mesmo! Prepare-se!",
    ]);
    const tr = {
      flag: 'tr_rex', name: 'Rival REX',
      party: [[rivalId, 4]], prize: 175,
    };
    let result;
    try {
      result = await Battle.start({ trainer: tr });
    } catch (error) {
      console.error('[DSMON] Erro na batalha com treinador:', tr.name, error);
      await UI.say('Não foi possível abrir a batalha. Seu progresso foi preservado. Tente novamente.');
      return;
    }
    if (result === 'error') {
      await UI.say('A batalha não conseguiu carregar. Você pode tentar novamente sem perder o save.');
      return;
    }
    if (result === 'win') {
      Game.player.flags.rexBattlePending=false;
      Game.player.flags.rex_gone = true;
      Game.player.flags.tr_rex = true;
      Game.player.flags.rexDeparturePending=true;
      Story.event('rival_first_battle', 'Você venceu REX no laboratório.');
      // Commit the pending event before any animation frames: an interrupted
      // session resumes the farewell instead of repeating the first duel.
      SaveSys.toLocal();
      await rivalDepartureScene();
    } else if (result === 'lose') {
      Game.player.flags.rexBattlePending=false;
      SaveSys.toLocal();
      await blackout();
      await UI.sayLines([
        'REX: Foi uma boa luta. Na próxima, tente variar os ataques!',
        'PROFESSOR THIAGO: Recupere seu DSMON em casa e fale comigo para a revanche.',
      ]);
    }
  }

  // Exclusive scripted farewell: reuse the NPC grid-walk/4-direction
  // animation and existing collision map instead of teleporting the rival.
  async function walkRexOutOfLab() {
    const rex=MAPS.lab.npcs.find(n=>n.id==='rex');
    const door={x:5,y:7}; // existing laboratory exit warp; do not edit the map
    if(!rex || Game.player.map!=='lab')throw new Error('Saída do REX fora do laboratório.');
    rexDepartureVisible=true;
    const generation=worldGeneration;
    try {
      // A short displeased pause, followed by a glance at the protagonist.
      rex.facing=Game.player.x<rex.x?'left':Game.player.x>rex.x?'right':
        Game.player.y<rex.y?'up':'down';
      await wait(500);
      // Prefer a final step going down, but use the adjacent tiles if the
      // player or furniture obstructs that approach.
      const exits=[
        {x:door.x,y:door.y-1,step:'down'},
        {x:door.x-1,y:door.y,step:'right'},
        {x:door.x+1,y:door.y,step:'left'},
      ];
      let arrived=false;
      // The story locks player movement, so paths ordinarily remain stable.
      // Still recheck collisions to avoid clipping through occupied tiles.
      for(let retry=0;retry<12&&!arrived;retry++){
        if(worldGeneration!==generation||Game.player.map!=='lab')throw new Error('Laboratório alterado durante a despedida.');
        const candidate=exits.map(exit=>({...exit,path:npcRoute(rex,exit)}))
          .find(exit=>exit.path && (exit.path.length||
            (rex.x===exit.x&&rex.y===exit.y)));
        if(!candidate){await wait(120);continue;}
        let interrupted=false;
        for(const dir of candidate.path){
          if(!await stepNpc(rex,dir,25,generation)){interrupted=true;break;}
        }
        if(interrupted)continue;
        rex.facing=candidate.step;
        if(await stepNpc(rex,candidate.step,25,generation,true))arrived=true;
      }
      if(!arrived)throw new Error('REX não encontrou um caminho livre até a saída.');
      // He disappears only *after* stepping onto the real exit tile.
    } finally {
      rex.ox=0;rex.oy=0;
      rexDepartureVisible=false;
    }
  }

  // A cena original do REX não pode sumir se o jogo for fechado
  // após a vitória e antes dos diálogos finais.
  async function rivalDepartureScene() {
    if(rexDepartureRunning)return;
    rexDepartureRunning=true;
    const wasBusy=Game.busy;
    Game.busy=true;
    stopMovement();
    // Restore the original tile *while hidden*, so even a resumed interrupted
    // departure never makes REX visibly jump between two positions.
    const rex=MAPS.lab.npcs.find(n=>n.id==='rex');
    const home=rex && npcHomes.get(rex);
    if(home){rex.x=home.x;rex.y=home.y;rex.facing=home.facing;rex.ox=0;rex.oy=0;}
    // Keep REX on screen through his last two lines; the persistent flag
    // already says that he has left, but the cutscene has not ended yet.
    rexDepartureVisible=true;
    try{
      await UI.sayLines([
        'REX: Foi pura sorte! Só isso!',
        'REX: Aproveite enquanto pode. Na próxima, vou vencer!',
      ]);
      await walkRexOutOfLab();
      await UI.say('REX saiu irritado do laboratório.');
      await UI.sayLines([
        'PROFESSOR THIAGO: REX leva tudo como uma competição. Ele vai desafiar você muitas vezes.',
        'PROFESSOR THIAGO: Descanse em casa e siga pela Rota dos Bytes. O ginásio da Cidade do Sistema espera por você.',
      ]);
      Game.player.flags.rexDeparturePending=false;
      SaveSys.toLocal();
    }finally{
      rexDepartureVisible=false;
      rexDepartureRunning=false;
      stopMovement();
      Game.busy=wasBusy;
    }
  }
  async function resumeLabStory() {
    if(Game.player.map!=='lab')return;
    if(Game.player.flags.rexDeparturePending){
      await rivalDepartureScene();
    }else if(Game.player.flags.rexBattlePending && !Game.player.flags.tr_rex && Game.player.flags.starter){
      await firstRivalBattle(Game.player.flags.starter_id||Game.player.party[0]?.species);
    }
  }

  // ---------------- trainers ----------------
  async function trainerFlow(npc) {
    const tr = npc.trainer;
    if (Game.player.flags[tr.flag]) {
      if (await Campaign.rematch(tr))return;
      Story.talked(npc.id);
      await UI.sayLines(tr.badge && !tr.badgeName
        ? ['MASON: Você já conquistou a Insígnia de Granito!', 'MASON: Continue cuidando da sua equipe. Você merece essa vitória.']
        : tr.after);
      return;
    }
    Story.talked(npc.id);
    const locked = Campaign.canChallenge(tr);
    if (locked) { await UI.say(locked); return; }
    await UI.sayLines(tr.intro);
    let result;
    try {
      result = await Battle.start({ trainer: tr });
    } catch (error) {
      console.error('[DSMON] Erro na batalha com treinador:', tr.name, error);
      await UI.say('Não foi possível abrir a batalha. Seu progresso foi preservado. Tente novamente.');
      return;
    }
    if (result === 'error') {
      await UI.say('A batalha não conseguiu carregar. Você pode tentar novamente sem perder o save.');
      return;
    }
    if (result === 'win') {
      Game.player.flags[tr.flag] = true;
      Game.player.money = (Number(Game.player.money)||0)+Math.max(0,Number(tr.prize)||0);
      Story.event(tr.flag, `Treinador derrotado: ${tr.name}. Recompensa: ${tr.prize||0} moedas.`);
      await UI.say(`${tr.name}: ${tr.loseText}`);
      if (tr.badge && !tr.badgeName && !Game.player.badges.includes('INSÍGNIA DE GRANITO')) {
        Game.player.badges.push('INSÍGNIA DE GRANITO');
        Sfx.badge();
        await UI.say('Você recebeu a INSÍGNIA DE GRANITO de MASON!');
        await UI.say('A INSÍGNIA DE GRANITO prova sua força!');
        Story.badgeEarned();
      }
      await Campaign.onVictory(tr);
      await UI.sayLines(tr.after);
      SaveSys.toLocal();
    } else if (result === 'lose') {
      await blackout();
    }
  }

  // A* is unnecessary on these small tile maps; BFS finds the shortest safe path.
  // Includes nearby NPCs, the player, solid tiles, decals and out-of-bounds.
  function npcTileBlocked(x,y){
    const ch=tileAt(x,y);
    return ch===null||ch==='D'||ch==='m'||ch==='h'||
      Boolean(map().warps?.[`${x},${y}`])||isSolid(x,y)||
      (Game.player.x===x&&Game.player.y===y);
  }
  function npcRoute(npc,home){
    const start=[npc.x,npc.y], key=(x,y)=>`${x},${y}`;
    const origin=key(...start),goal=key(home.x,home.y);
    const queue=[start],from=new Map([[origin,null]]);
    for(let i=0;i<queue.length;i++){
      const [x,y]=queue[i],node=key(x,y);
      if(node===goal){
        const route=[];let k=node;
        while(from.get(k)){const prev=from.get(k);route.push(prev.dir);k=prev.key;}
        return route.reverse();
      }
      for(const [dir,[dx,dy]] of Object.entries(DELTA)){
        const nx=x+dx,ny=y+dy,nk=key(nx,ny);
        if(from.has(nk)||npcTileBlocked(nx,ny))continue;
        // isSolid sees the moving NPC at its current tile, never the next tile.
        from.set(nk,{key:node,dir});queue.push([nx,ny]);
      }
    }
    return null;
  }
  function canNpcStep(npc,dir,allowLabExit=false){
    const [dx,dy]=DELTA[dir],x=npc.x+dx,y=npc.y+dy;
    // Permit only the last, scripted step onto the lab's existing door.
    // This never opens the exit to other NPCs or alters player collisions.
    if(allowLabExit && rexDepartureVisible && npc.id==='rex' &&
       Game.player.map==='lab' && x===5 && y===7){
      return !(Game.player.x===x&&Game.player.y===y) && !npcAt(x,y);
    }
    return !npcTileBlocked(x,y);
  }
  async function returnNpcHome(npc,home,generation){
    npc._returning=true;
    try{
      // This routine runs independently AFTER the dialogue and battle end.
      // The player can walk while the NPC follows its own route home.
      let idle=0;
      while(generation===worldGeneration && Game.player.map===home.map &&
            (npc.x!==home.x||npc.y!==home.y)){
        if(Game.mode!=='overworld'||Game.busy){await wait(100);continue;}
        const path=npcRoute(npc,home);
        if(!path?.length || !canNpcStep(npc,path[0])){
          idle++;await wait(220);
          if(idle===30)console.warn('[DSMON] NPC aguardando rota livre:',npc.id);
          continue; // Wait/replan when the player or another NPC blocks the path.
        }
        idle=0;
        await stepNpc(npc,path[0],28,generation); // Walk slower than the initial approach.
      }
    }finally{
      npc.ox=0;npc.oy=0;
      // If the player left the region, restoration happens off-screen.
      if(generation===worldGeneration && Game.player.map!==home.map){npc.x=home.x;npc.y=home.y;}
      if(generation===worldGeneration){npc.facing=home.facing;npc._returning=false;}
    }
  }
  function beginNpcReturn(npc,home){
    if(npcReturnTasks.has(npc))return;
    const generation=worldGeneration;
    npc._returning=true;
    // setTimeout lets runAsync release the main input lock first.
    const task=new Promise(resolve=>setTimeout(resolve,0)).then(()=>returnNpcHome(npc,home,generation));
    npcReturnTasks.set(npc,task);
    task.catch(error=>console.error('[DSMON] Falha ao retornar NPC:',npc.id,error))
      .finally(()=>{if(npcReturnTasks.get(npc)===task)npcReturnTasks.delete(npc);});
  }
  async function trainerApproach(npc) {
    if(npc._returning)return;
    const home=npcHomes.get(npc)||{map:Game.player.map,x:npc.x,y:npc.y,facing:npc.facing};
    npc.alert = 1;
    Sfx.encounter();
    try {
      await wait(700);
      npc.alert = 0;
      const p = Game.player;
      const maxSteps = Math.max(1,Math.min(8,Number(npc.trainer?.range)||1)) + 1;
      let steps = 0;
      while (Math.abs(npc.x-p.x) + Math.abs(npc.y-p.y) > 1 && steps < maxSteps) {
        let direction;
        if (npc.y === p.y) direction = npc.x>p.x ? 'left':'right';
        else if (npc.x === p.x) direction = npc.y>p.y ? 'up':'down';
        else break;
        const [dx,dy] = DELTA[direction], tx=npc.x+dx, ty=npc.y+dy;
        if(tx===p.x&&ty===p.y)break;
        if(!canNpcStep(npc,direction))break;
        await stepNpc(npc,direction,20);
        steps++;
      }
      if (Math.abs(npc.x-p.x) + Math.abs(npc.y-p.y)>1) {
        console.warn('[DSMON] Aproximação cancelada sem bloquear o mapa:',npc.id);
        UI.toast('Aproxime-se do treinador e pressione Z para conversar.');
        return;
      }
      p.facing = OPPOSITE[npc.facing];
      await trainerFlow(npc);
    }finally{
      npc.alert=0;
      if(npc.x!==home.x||npc.y!==home.y)beginNpcReturn(npc,home);
      else npc.facing=home.facing;
    }
  }

  async function stepNpc(npc, dir, frameMs=20, generation=worldGeneration, allowLabExit=false) {
    if(!canNpcStep(npc,dir,allowLabExit))return false;
    const [dx, dy] = DELTA[dir];
    npc.facing=dir;npc.ox=0;npc.oy=0;
    for (let k = 1; k <= 8; k++) {
      if(generation!==worldGeneration){npc.ox=0;npc.oy=0;return false;}
      npc.ox = dx * 2 * k; npc.oy = dy * 2 * k;
      await wait(frameMs);
    }
    if(generation!==worldGeneration){npc.ox=0;npc.oy=0;return false;}
    npc.x += dx; npc.y += dy;
    npc.ox = 0; npc.oy = 0;
    return true;
  }

  // ---------------- battles from the overworld ----------------
  async function startWildEncounter(enc) {
    const total = enc.table.reduce((s, [, w]) => s + w, 0);
    let roll = randInt(1, total);
    let speciesId = enc.table[0][0];
    for (const [id, w] of enc.table) {
      roll -= w;
      if (roll <= 0) { speciesId = id; break; }
    }
    const level = randInt(enc.levels[0], enc.levels[1]);
    const result = await Battle.start({ wild: makeCreature(speciesId, level) });
    if (result === 'lose') await blackout();
  }

  async function blackout() {
    await UI.say('Você não tem mais DSMONs capazes de lutar!');
    Game.player.money = Math.floor(Game.player.money / 2);
    await UI.say('Você desmaiou!');
    await UI.fadeOut(600);
    for (const c of Game.player.party) {
      c.hp = c.maxHp; c.status = null; c.sleepTurns = 0;
      for (const m of c.moves) m.pp = m.maxPp;
    }
    const r = Game.player.respawn;
    Game.player.map = r.map; Game.player.x = r.x; Game.player.y = r.y;
    Game.player.facing = 'down';
    await wait(400);
    await UI.fadeIn(400);
    await UI.say('Você voltou para um lugar seguro com sua equipe cansada...');
  }

  // ---------------- menu de pausa DSMON ----------------
  async function pauseAction(action,extra={}) {
    const requestId=`pause-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    return new Promise(resolve=>{
      const timeout=setTimeout(()=>{window.removeEventListener('message',receive);resolve({ok:false,error:'Sem resposta do menu principal.'});},8500);
      const receive=e=>{
        if(e.source!==parent || e.data?.app!=='DSMON_WORLD' || e.data.type!=='pause-reply' || e.data.requestId!==requestId)return;
        clearTimeout(timeout);window.removeEventListener('message',receive);resolve(e.data);
      };
      window.addEventListener('message',receive);
      parent.postMessage({app:'DSMON_WORLD',type:'pause-action',action,requestId,...extra},'*');
    });
  }
  async function pauseSave() {
    const r=await pauseAction('save');
    UI.toast(r.ok?'Progresso salvo com sucesso!':(r.error||'Não foi possível salvar.'));
    return Boolean(r.ok);
  }
  async function pauseLeave(destination) {
    const options=['SALVAR E CONTINUAR','CONTINUAR SEM SALVAR','CANCELAR'];
    await UI.say(destination==='slots'
      ? 'Deseja salvar seu progresso antes de carregar outro jogo?'
      : 'Deseja salvar seu progresso antes de voltar ao menu principal?',{noWait:true,keep:true});
    const choice=await UI.choose(options,{className:'dsmon-confirm-choices'});
    UI.hideDialog();
    if(choice<0 || choice===2)return false;
    if(choice===1){
      const accept=await UI.yesNo('Alterações que ainda não foram salvas podem ser perdidas. Deseja continuar?');
      if(!accept)return false;
    }
    const r=await pauseAction(destination,{saveBefore:choice===0});
    if(!r.ok){UI.toast(r.error||'Não foi possível concluir a operação.');return false;}
    return true;
  }
  async function startMenu() {
    Sfx.select();
    const title='DSMON // MENU DE PAUSA';
    while(true){
      const choices=['CONTINUAR','EQUIPE DSMON','MOCHILA','OBJETIVOS','SALVAR JOGO',
        'CARREGAR OUTRO SAVE','CONFIGURAÇÕES','PERSONAGEM'];
      // Painel administrativo exclusivamente por T-C-C durante a exploração.
      const manageIndex=choices.length;
      choices.push('GERENCIAR DSMON');
      const mainIndex=choices.length;
      choices.push('MENU PRINCIPAL');
      const pick=await UI.choose(choices,{className:'dsmon-pause-choices',title,subtitle:`${MAPS[Game.player.map]?.name||'Mundo DSMON'} • ${Game.player.badges?.length||0} insígnia(s)`});
      if(pick===-1 || pick===0)return;
      if(pick===1)await partyManage();
      if(pick===2)await overworldBag();
      if(pick===3)await Story.journal();
      if(pick===4){
        const meta=await pauseAction('save-info');
        const chosenId=Game.player.characterAppearance?.model||'player';
        const chosen=({player:'Clássico',villager_azul:'Explorador Azul',villager_verde:'Explorador Verde',villager2_turquesa:'Treinadora Turquesa',villager2_violeta:'Treinadora Violeta',picnic_roxo:'Aventureira Roxa',scout_verde:'Técnico Verde',scout_vermelho:'Técnico Vermelho'})[chosenId]||'Clássico';
        const team=(Game.player.party||[]).slice(0,3).map(c=>SPECIES[c.species]?.name||c.species).join(', ')||'Nenhum DSMON';
        const name=meta?.metadata?.name||'Slot de aventura';
        const updated=meta?.metadata?.updatedAt ? new Date(meta.metadata.updatedAt).toLocaleString('pt-BR') : 'Sem registro';
        const details=`${name} • ${MAPS[Game.player.map]?.name||'Mundo'} • ${Game.player.badges?.length||0} insígnias • Personagem: ${chosen} • Equipe: ${team} • Último save: ${updated}`;
        const s=await UI.choose(['SALVAR PROGRESSO','EXPORTAR CÓDIGO','CANCELAR'],{className:'dsmon-confirm-choices',title:'SALVAR JOGO',subtitle:details});
        if(s===0)await pauseSave();
        if(s===1){
          if(await pauseSave())await UI.saveModal(SaveSys.exportCode());
        }
      }
      if(pick===5){if(await pauseLeave('slots'))return;}
      if(pick===6){
        while(true){
          const c=await UI.choose(['CONTROLES','ÁUDIO','TELA CHEIA: ALTERNAR','VOLTAR'],{className:'dsmon-confirm-choices',title:'CONFIGURAÇÕES'});
          if(c===-1||c===3)break;
          if(c===0)await UI.controlsTutorial(true);
          if(c===1)await UI.audioSettings();
          if(c===2){
            try{
              if(document.fullscreenElement) await document.exitFullscreen();
              else await document.getElementById('screen').requestFullscreen();
              UI.toast('Modo tela cheia atualizado.');
            }catch(e){UI.toast('O navegador não permitiu alterar a tela cheia.');}
          }
        }
      }
      if(pick===7){
        parent.postMessage({app:'DSMON_WORLD',type:'edit-character'},'*');
        return;
      }
      if(pick===manageIndex)await DsmonStorage.open();
      if(pick===mainIndex){if(await pauseLeave('main'))return;}
    }
  }

  async function partyManage() {
    while (true) {
      const i = await UI.partyScreen({ title: 'EQUIPE' });
      if (i === -1) return;
      if (Game.player.party.length < 2) { UI.toast('Você precisa de mais DSMONs para trocar!'); continue; }
      const j = await UI.partyScreen({ title: 'Trocar com qual DSMON?' });
      if (j === -1 || j === i) continue;
      const party = Game.player.party;
      [party[i], party[j]] = [party[j], party[i]];
      Sfx.select();
    }
  }

  async function overworldBag() {
    while (true) {
      const id = await UI.bagScreen({});
      if (!id) return;
      if (ITEMS[id].kind === 'orb') { await UI.say('É melhor usar isso durante uma batalha!'); continue; }
      const t = await UI.partyScreen({ title: 'Usar em qual DSMON?' });
      if (t === -1) continue;
      const c = Game.player.party[t];
      const it = ITEMS[id];
      if (it.kind === 'pp') {
        if (!c.moves?.some((_, index) => EtherItem.canUse(c, index))) {
          await UI.say('Este DSMON já possui todos os seus PP!');
          continue;
        }
        const moveIndex = await UI.choosePpMove(c);
        if (moveIndex === -1) continue;
        const status = EtherItem.status(c, moveIndex);
        if (!status?.missing) { await UI.say('Este ataque já possui todos os seus PP!'); continue; }
        const confirm = await UI.choose(['USAR ÉTER', 'CANCELAR'], {
          className: 'dsmon-confirm-choices', title: 'CONFIRMAR ÉTER',
          subtitle: `${status.name} — ${status.current}/${status.max} PP`,
        });
        if (confirm !== 0) continue;
        const result = EtherItem.restore(Game.player.bag, c, moveIndex);
        if (!result.ok) { await UI.say(result.reason); continue; }
        Sfx.heal();
        SaveSys.toLocal();
        await UI.say(`${creatureName(c)}: ${result.name} recuperou ${result.recovered} PP! (${result.current}/${result.max})`);
        continue;
      }
      if (it.kind === 'heal') {
        if (c.hp <= 0 || c.hp >= c.maxHp) { await UI.say("Não terá efeito!"); continue; }
        const from = c.hp;
        c.hp = Math.min(c.maxHp, c.hp + it.amount);
        Game.player.bag[id]--;
        Sfx.heal();
        await UI.say(`${creatureName(c)} recuperou ${c.hp - from} HP!`);
      } else {
        const works = c.hp > 0 && c.status && (it.cures.includes('ALL') || it.cures.includes(c.status));
        if (!works) { await UI.say("Não terá efeito!"); continue; }
        const txt = STATUS_INFO[c.status].text;
        c.status = null; c.sleepTurns = 0;
        Game.player.bag[id]--;
        Sfx.heal();
        await UI.say(`${creatureName(c)} não está mais ${txt}!`);
      }
    }
  }

  // ---------------- drawing ----------------
  function playerRenderPos() {
    const p = Game.player;
    let px = p.x * TILE, py = p.y * TILE;
    if (moving) {
      px = (moving.fromX + (p.x - moving.fromX) * moving.t) * TILE;
      py = (moving.fromY + (p.y - moving.fromY) * moving.t) * TILE;
    }
    return [px, py];
  }

  function draw(ctx) {
    const m = map();
    const w = mapW(), h = mapH();
    const VW = Game.viewW; // logical viewport width adapts to the screen
    const [prx, pry] = playerRenderPos();

    let camX, camY;
    camX = w * TILE <= VW ? -(VW - w * TILE) / 2
      : Math.max(0, Math.min(w * TILE - VW, prx - (VW - TILE) / 2));
    camY = h * TILE <= VIEW_H ? -(VIEW_H - h * TILE) / 2
      : Math.max(0, Math.min(h * TILE - VIEW_H, pry - (VIEW_H - TILE) / 2));
    // snap the camera to whole device pixels (the canvas runs at 2x) —
    // fractional scroll offsets cause visible seams between tile rows
    camX = Math.round(camX * 2) / 2;
    camY = Math.round(camY * 2) / 2;

    ctx.fillStyle = '#101018';
    ctx.fillRect(0, 0, VW, VIEW_H);

    const mapId = Game.player.map;
    const indoor = !m.outdoor;
    const x0 = Math.floor(Math.max(0, camX) / TILE) - 1;
    const y0 = Math.floor(Math.max(0, camY) / TILE) - 1;
    const xSpan = Math.ceil(VW / TILE) + 3;
    // Interiores DSMON com pixel art própria: não usar os recortes
    // incompatíveis do antigo tileset para a casa e o quarto.
    const customRoom = indoor ? GameAssets.roomBackground(mapId) : null;
    const customLandscape = m.outdoor ? GameAssets.landscapeBackground(mapId) : null;
    if (customRoom) {
      ctx.drawImage(customRoom, -camX, -camY, w * TILE, h * TILE);
    } else if (customLandscape) {
      ctx.drawImage(customLandscape, -camX, -camY, w * TILE, h * TILE);
    } else if (indoor) {
      // Uniforme e estável mesmo antes do PNG terminar de carregar: nunca voltar ao tileset quebrado.
      ctx.fillStyle='#c7b78f'; ctx.fillRect(-camX,-camY,w*TILE,h*TILE);
      ctx.strokeStyle='#a4936e';
      for(let x=0;x<w;x++)for(let y=0;y<h;y++){ctx.strokeRect(x*TILE-camX,y*TILE-camY,TILE,TILE);}
    } else {
      for (let y = Math.max(0, y0); y < Math.min(h, y0 + 14); y++) {
        for (let x = Math.max(0, x0); x < Math.min(w, x0 + xSpan); x++) {
          const ch = GameAssets.tileCovered(mapId, x, y) ? '.' : m.rows[y][x];
          const dx = x * TILE - camX, dy = y * TILE - camY;
          if (!GameAssets.drawTile(ctx, ch, dx, dy, indoor)) {
            ctx.drawImage(Sprites.tile(ch), dx, dy);
          }
        }
      }
    }
    GameAssets.drawDecals(ctx, mapId, camX, camY);
    BuildingLabels.draw(ctx, mapId, camX, camY, VW, VIEW_H, Game.player);
    window.DSMONEducationalWorld?.draw(ctx,mapId,camX,camY);

    // entities sorted by y so lower ones draw in front
    const ents = [];
    const terminal = terminalDsmonAt(mapId);
    if (terminal) {
      ents.push({ y: terminal.y * TILE, draw: () => {
        if (terminalDsmonImage.complete && terminalDsmonImage.naturalWidth) {
          ctx.imageSmoothingEnabled = false;
          // Computador pixel art do Centro DSMON, na escala dos móveis.
          // Mantém o terminal de armazenamento e suas ações existentes.
          ctx.drawImage(terminalDsmonImage,
            terminal.x * TILE + 1 - camX, terminal.y * TILE + 9 - camY, 19, 24);
        }
      }});
    }
    for (const npc of visibleNpcs()) {
      ents.push({
        y: npc.y * TILE + (npc.oy || 0),
        draw: () => {
          const nx = npc.x * TILE + (npc.ox || 0) - camX;
          const ny = npc.y * TILE + (npc.oy || 0) - camY;
          const stepping = (npc.ox || npc.oy);
          const frame = stepping ? (Math.floor(Math.abs(npc.ox + npc.oy) / 4) % 4) : 0;
          const appearance=npcAppearanceFor(npc,mapId);
          if (!GameAssets.drawActor(ctx, appearance, npc.facing, frame, nx, ny)) {
            ctx.drawImage(Sprites.human(appearance, npc.facing), nx, ny - 1);
          }
          if (npc.alert) {
            ctx.fillStyle = '#fff';
            ctx.fillRect(nx + 4, ny - 17, 8, 10);
            ctx.fillStyle = '#d03028';
            ctx.fillRect(nx + 7, ny - 15, 2, 4);
            ctx.fillRect(nx + 7, ny - 10, 2, 2);
          }
        },
      });
    }
    const bob = moving && moving.t > 0.2 && moving.t < 0.7 ? -1 : 0;
    const pFrame = moving ? (Math.floor(moving.t * 4) % 4) : 0;
    ents.push({
      y: pry,
      draw: () => {
        if (!GameAssets.drawActor(ctx, 'player', Game.player.facing, pFrame, prx - camX, pry - camY)) {
          ctx.drawImage(Sprites.human('player', Game.player.facing), prx - camX, pry - camY - 1 + bob);
        }
        // tall grass partly covers the player
        if (!moving && showsRealGrass(Game.player.x, Game.player.y)) {
          const dx = Game.player.x * TILE - camX, dy = Game.player.y * TILE - camY;
          ctx.save();
          ctx.beginPath();
          ctx.rect(dx, dy + 9, 16, 7);
          ctx.clip();
          if (customLandscape && (mapId==='floresta' || mapId==='hollow')) {
            // A grama cobrindo os pés do jogador deve combinar com o cenário novo.
            ctx.fillStyle='#276943';
            for(const ox of [2,6,10,14]) ctx.fillRect(dx+ox,dy+12-(ox%3),2,5);
            ctx.fillStyle='#7daf6b';
            for(const ox of [4,9,13]) ctx.fillRect(dx+ox,dy+11-(ox%2),1,4);
          } else if (!GameAssets.drawTile(ctx, 't', dx, dy, indoor)) {
            ctx.drawImage(Sprites.tile('t'), 0, 9, 16, 7, dx, dy + 9, 16, 7);
          }
          ctx.restore();
        }
      },
    });
    ents.sort((a, b) => a.y - b.y);
    for (const e of ents) e.draw();
  }

  // A câmera desenha a partir de Game.player; após o teleporte basta zerar
  // a interpolação e o input. Valida também decalques sólidos e NPCs.
  function adminSafeSpawn(mapId,preferred=null) {
    const m=MAPS[mapId];if(!m || !Array.isArray(m.rows)||!m.rows.length)return null;
    const width=Math.max(...m.rows.map(row=>row.length)),height=m.rows.length;
    const center=preferred&&Number.isInteger(preferred.x)&&Number.isInteger(preferred.y)
      ?{x:preferred.x,y:preferred.y}:{x:Math.floor(width/2),y:Math.floor(height/2)};
    const blocked=new Set((m.npcs||[]).filter(n=>!(n.hiddenIf && Game.player.flags[n.hiddenIf])).map(n=>`${n.x},${n.y}`));
    const passable=(x,y)=>{
      const ch=m.rows[y]?.[x];
      if(!ch||SOLID_TILES.has(ch)||ch==='D'||ch==='m'||ch==='h')return false;
      if(isTerminalDsmonTile(mapId,x,y))return false;
      if(m.warps?.[`${x},${y}`]||blocked.has(`${x},${y}`))return false;
      try{if(GameAssets.decalSolid(mapId,x,y))return false;}catch(error){console.warn('[DSMON ADMIN] Decalque:',error);return false;}
      return true;
    };
    const positions=[];
    for(let y=0;y<height;y++)for(let x=0;x<m.rows[y].length;x++){
      if(!passable(x,y))continue;
      let neighbors=0;
      for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]])if(passable(x+dx,y+dy))neighbors++;
      if(neighbors<1)continue;
      positions.push({x,y,score:Math.abs(center.x-x)+Math.abs(center.y-y)-neighbors*.3});
    }
    positions.sort((a,b)=>a.score-b.score);
    return positions.length?{x:positions[0].x,y:positions[0].y}:null;
  }
  function openAdminBySequence(){
    return new Promise(resolve=>{
      if(Game.busy||Game.mode!=='overworld'){resolve(false);return;}
      runAsync(async()=>{
        try{
          const result=await DsmonAdmin.openFromSequence();
          if(result?.battle)await DsmonAdmin.runBattle(result.battle);
        }finally{resolve(true);}
      });
    });
  }
  return { update, draw, resumeLabStory, stopMovement, adminSafeSpawn,
    ensureNpcAppearances, npcAppearanceFor, resetNpcPositions, openAdminBySequence };
})();

// Sequência administrativa T -> C -> C (sem Enter), única para teclado do
// iframe E teclado da página principal. O mapa é um iframe: quando o foco está
// fora dele, o documento pai encaminha somente a tecla para este detector.
// NUNCA simular KeyboardEvent ou criar um segundo detector independente.
(() => {
  const sequence='tcc', maxGapMs=1400;
  let offset=0, lastKeyAt=0, opening=false;
  function acceptShortcut(keyValue,{repeat=false,ctrlKey=false,altKey=false,metaKey=false,isComposing=false}={}) {
    if(Game.mode!=='overworld'||Game.busy||opening||repeat||isComposing||
       ctrlKey||altKey||metaKey||
       document.querySelector('#dsmon-admin.open')||
       !document.getElementById('dialog')?.classList.contains('hidden')||
       // O toast fica no DOM mesmo oculto: não é um menu bloqueador.
       document.querySelector('#menu-layer > :not(#ui-toast):not(.hidden)')) {
      offset=0;
      return false;
    }
    // Shift/CapsLock só alteram maiúsculas; não interrompem a sequência.
    if(['Shift','Control','Alt','Meta','CapsLock'].includes(keyValue))return false;
    const key=String(keyValue||'').toLowerCase();
    const now=Date.now();
    if(now-lastKeyAt>maxGapMs)offset=0;
    lastKeyAt=now;
    offset=key===sequence[offset]?offset+1:(key==='t'?1:0);
    if(offset!==sequence.length)return false;
    offset=0;
    opening=true;
    Overworld.openAdminBySequence().catch(error=>{
      console.error('[DSMON ADMIN] Não foi possível abrir o painel:',error);
    }).finally(()=>{opening=false;Input.resetControls();});
    return true;
  }
  window.addEventListener('keydown',event=>{
    const el=event.target,tag=el?.tagName;
    if(el?.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(tag)){
      offset=0;return;
    }
    if(acceptShortcut(event.key,event))event.preventDefault();
  },true);
  window.addEventListener('message',event=>{
    if(event.source!==parent||event.data?.app!=='DSMON_WORLD'||
       event.data.type!=='admin-shortcut-key')return;
    // Receber uma tecla física do pai, sem criar eventos artificiais que
    // acionariam a movimentação, quiz, menus ou a mesma rotina duas vezes.
    acceptShortcut(event.data.key,event.data);
  });
})();
