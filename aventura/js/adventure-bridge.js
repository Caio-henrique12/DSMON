/* FireRed cuida da história e mapas; DSMON cuida da escolha e batalhas. */
(() => {
  let pendingBattle = null;
  let pendingBattleId = null;
  let pendingBattleAckTimer = null;
  let nextBattleId = 0;
  let pendingStarter = null;
  let lastSlot = null;
  const handledCaptures = new Set();
  let capturedToVault=false;
  function save() {
    if (Game.player?.quizCompleted) {
      parent.postMessage({app:'DSMON_WORLD',type:'save',slot:lastSlot,worldState:JSON.parse(JSON.stringify(Game.player))},'*');
    }
  }
  SaveSys.toLocal = () => { save(); return true; };
  // Uma ÚNICA sessão mantém a equipe inteira do treinador. O motor DSMON
  // troca os adversários dentro do combate, sem telas de vitória intermediárias.
  Battle.start = encounter => {
    if (pendingBattle) return Promise.reject(new Error('Batalha já está em andamento'));
    // Limpar comandos ANTES de enviar a batalha ao frame principal.
    // A tecla usada para andar na grama não pode sobreviver à transição.
    Overworld.stopMovement();
    Input.resetControls();
    migrateVisualCreatures(Game.player);
    save();
    return new Promise(resolve => {
      const battleId=++nextBattleId;
      pendingBattle = resolve;
      capturedToVault=false;
      pendingBattleId = battleId;
      // Isto NÃO é um limite de tempo para lutar. Só verifica se a tela
      // abriu; após o ACK a batalha pode durar quanto o jogador precisar.
      pendingBattleAckTimer=setTimeout(() => {
        if (!pendingBattle || pendingBattleId!==battleId) return;
        const fail=pendingBattle;
        pendingBattle=null;
        pendingBattleId=null;
        pendingBattleAckTimer=null;
        console.error('[DSMON] Tempo excedido aguardando a abertura da batalha:',battleId);
        parent.postMessage({app:'DSMON_WORLD',type:'battle-abort',battleId},'*');
        Overworld.stopMovement();
        Input.resetControls();
        fail('error');
      },10000);
      parent.postMessage({
        app:'DSMON_WORLD', type:'battle', battleId,
        encounter:{
          ...encounter,
          map:Game.player.map,
          playerLevel:Game.player.party?.find(c=>c.hp>0)?.level||5,
          playerParty:Game.player.party.map(c=>({
            species:c.species,level:c.level,hp:c.hp,maxHp:c.maxHp,
            moves:c.moves?.map(m=>({id:m.id,pp:m.pp,maxPp:m.maxPp}))||[]
          })),
          balls:(Game.player.bag.pokeball||0)+(Game.player.bag.greatball||0),
          capsules:{pokeball:Game.player.bag.pokeball||0,greatball:Game.player.bag.greatball||0}
        },
        starter:Game.player.flags?.starter_id
      },'*');
    });
  };
  // Replaces only the FireRed's duplicate starter UI; retains original dialogue.
  UI.starterChoice = () => new Promise(resolve => {
    pendingStarter = resolve;
    parent.postMessage({app:'DSMON_WORLD',type:'choose-starter'},'*');
  });
  window.addEventListener('message', event => {
    if (event.source !== parent || event.data?.app !== 'DSMON_WORLD') return;
    const d = event.data;
    if (d.type === 'start') {
      // Idempotent in the same save: iframe can announce 'ready' more than once.
      if (Game.player && lastSlot === d.slot && Game.mode === 'overworld') {
        Overworld.stopMovement();
        Input.resetControls();
        return;
      }
      Overworld.stopMovement();
      Input.resetControls();
      lastSlot = d.slot;
      window.DSMONActiveWorldSlot=d.slot;
      const loaded = Boolean(d.worldState && MAPS[d.worldState.map] && Array.isArray(d.worldState.party));
      Game.player = loaded ? d.worldState : newPlayer();
      migrateVisualCreatures(Game.player);
      recoverVisualSpawn(Game.player);
      const p = Game.player;
      Overworld.resetNpcPositions(); // never carry an old NPC path into another slot
      p.quizCompleted = true;
      const charChoice=d.characterAppearance || p.characterAppearance;
      if(charChoice?.completed && CHAR_FILES.includes(charChoice.model)) {
        p.characterAppearance={model:charChoice.model,completed:true,version:1};
      } else {
        // Compatibilidade: protagonista antigo mantém modelo clássico.
        p.characterAppearance={model:'player',completed:false,version:1};
      }
      Overworld.ensureNpcAppearances();
      p.quizModifiers = d.quizModifiers || {hp:0,attack:0,defense:0};
      p.flags ||= {};
      // Saves criados antes desta interface não devem repetir o tutorial.
      if(loaded && p.flags.controlsTutorialSeen == null)p.flags.controlsTutorialSeen=true;
      // Posições de saves antigos podem ter se tornado árvores após o redesenho.
      // Recupera o tile acessível mais próximo sem apagar qualquer progresso.
      const forestPositionMigrated=ForestCompat.reconcile(p);
      if (forestPositionMigrated) console.info('[DSMON] Posição anterior da floresta ajustada para uma trilha segura.');
      p.party = Array.isArray(p.party) ? p.party.filter(c => SPECIES[c.species]) : [];
      DsmonStorage.normalize(p);
      Story.ensure();
      Story.visit(p.map);
      // Crucial: no automatic DSMON, no starter flag before the laboratory.
      // A legacy save with a partner is preserved, however.
      if (p.flags.starter && (!p.flags.starter_id || !SPECIES[p.flags.starter_id]) && p.party.length) {
        p.flags.starter_id = p.party[0].species;
      }
      if (!p.bag) p.bag = {};
      if (!p.respawn) p.respawn = {map:'house',x:4,y:4};
      Game.busy = false;
      Overworld.stopMovement();
      Input.resetControls();
      // A introdução só pode ser marcada como concluída após os diálogos.
      // Se o jogador fechar o navegador durante a abertura, ela recomeça
      // sem pular a história. Saves que já concluíram a cena não mudam.
      const firstStory = !p.flags.introSeen;
      save();
      if (p.flags.starter_id) {
        parent.postMessage({app:'DSMON_WORLD',type:'starter-confirmed',starter:p.flags.starter_id},'*');
      }
      if (firstStory) {
        // Same opening narrative as the FireRed base before choosing any partner.
        enterWorld(true).catch(console.error);
      } else {
        Game.mode = 'overworld';
        // Se a partida foi interrompida DURANTE o primeiro duelo ou
        // a despedida do rival, retoma somente a cena que ficou pendente.
        // Não reinicia histórias de slots antigos ou já avançados.
        if (p.map === 'lab' && (p.flags.rexBattlePending || p.flags.rexDeparturePending)) {
          Game.busy = true;
          Promise.resolve().then(() => Overworld.resumeLabStory()).catch(error => {
            console.error('[DSMON] Falha ao retomar a história do laboratório:',error);
            UI.toast('Converse com o Professor Thiago para continuar o primeiro duelo.');
          }).finally(() => {Game.busy=false;Input.clearPressed();});
        }
      }
    }
    if (d.type === 'character-set' && Game.player) {
      if(d.characterAppearance?.completed && CHAR_FILES.includes(d.characterAppearance.model)) {
        Game.player.characterAppearance={model:d.characterAppearance.model,completed:true,version:1};
        Overworld.ensureNpcAppearances();
        Game.busy=false;
        Input.clearPressed();
        save();
      }
    }
    if (d.type === 'character-editor-close' && Game.player) {
      Game.busy=false;Input.clearPressed();
    }
    if (d.type === 'starter-choice' && pendingStarter) {
      const resolve = pendingStarter;
      pendingStarter = null;
      resolve(SPECIES[d.starter] ? d.starter : null);
    }
    if (d.type === 'save-request') save();
    if (d.type === 'pause-save-request' && Game.player && !pendingBattle) {
      parent.postMessage({app:'DSMON_WORLD',type:'pause-save-response',requestId:d.requestId,
        worldState:JSON.parse(JSON.stringify(Game.player))},'*');
    }
    if (d.type === 'consume-capsule' && Game.player) {
      // Consumir exatamente o tipo utilizado: cápsula comum ou cápsula plus.
      const item = d.item === 'greatball' ? 'greatball' : 'pokeball';
      Game.player.bag[item] = Math.max(0,(Game.player.bag[item]||0)-1);
      save();
    }
    if (d.type === 'capture' && d.wild && Game.player && pendingBattle) {
      const w = d.wild;
      const captureId = String(d.captureId || '');
      // A mesma tentativa jamais registra duas cópias do mesmo DSMON.
      if (captureId && handledCaptures.has(captureId)) return;
      if (SPECIES[w.species]) {
        if (captureId) {
          handledCaptures.add(captureId);
          if (handledCaptures.size > 100) handledCaptures.delete(handledCaptures.values().next().value);
        }
        const c=makeCreature(w.species,Number(w.level)||3);
        if (Game.player.party.length < 6) Game.player.party.push(c);
        else {
          (Game.player.vault ||= []).push(c);
          capturedToVault=true;
        }
        // Guarda capturas reais neste slot para que a Main Quest não perca
        // progresso quando o DSMON vai ao armazenamento ou troca de equipe.
        const story=Story.ensure();
        story.introCaptures=Math.max(Story.introductoryCaptures(),
          Math.max(0,(Number(story.introCaptures)||0)+1));
        save();
      }
    }
    if (d.type === 'battle-ready' && pendingBattle && d.battleId===pendingBattleId) {
      clearTimeout(pendingBattleAckTimer);
      pendingBattleAckTimer=null;
    }
    if (d.type === 'battle-error' && pendingBattle && d.battleId===pendingBattleId) {
      clearTimeout(pendingBattleAckTimer);
      pendingBattleAckTimer=null;
      const resolve=pendingBattle;
      pendingBattle=null;
      pendingBattleId=null;
      console.error('[DSMON] A batalha não pôde iniciar:',d.reason||'Erro desconhecido');
      Overworld.stopMovement();
      Input.resetControls();
      resolve('error');
    }
    if (d.type === 'battle-result' && pendingBattle && (d.battleId==null || d.battleId===pendingBattleId)) {
      clearTimeout(pendingBattleAckTimer);
      pendingBattleAckTimer=null;
      const resolve=pendingBattle;
      pendingBattle=null;
      pendingBattleId=null;
      // Antes de liberar a Promise do mapa: sem passos ou teclas antigas.
      Overworld.stopMovement();
      Input.resetControls();
      // Progresso de vida vem da batalha DSMON; o mapa mantém os HP reais
      // sem curar a equipe ao mudar o adversário ou voltar à exploração.
      if (Array.isArray(d.partyStatus)) {
        d.partyStatus.forEach((status,i)=>{
          const member=Game.player.party[i];
          if(!member || !status || !Number.isFinite(Number(status.hpRatio)))return;
          const ratio=Math.max(0,Math.min(1,Number(status.hpRatio)));
          member.hp=ratio===0?0:Math.max(1,Math.min(member.maxHp,Math.round(member.maxHp*ratio)));
          if (Array.isArray(status.ppRatio)) {
            member.moves?.forEach((move,j)=>{
              if(Number.isFinite(Number(status.ppRatio[j]))) {
                move.pp=Math.max(0,Math.min(move.maxPp,
                  Math.round(move.maxPp*Math.max(0,Math.min(1,Number(status.ppRatio[j]))))));
              }
            });
          }
        });
      }
      if (d.result === 'win') {
        // EXP da aventura: permite subir de nível de verdade sem substituir o combate DSMON.
        // Cada luta ganha EXP proporcional ao nível; tipos e evoluções são os da base.
        const active=Game.player.party.find(c=>c.hp>0)||Game.player.party[0];
        if (active) {
          const defeated=d.encounter?.trainer?.party||[];
          const foe=d.encounter?.trainer ? defeated[defeated.length-1] : d.encounter?.wild;
          const foeLv=Array.isArray(foe)?Number(foe[1]):Number(foe?.level);
          const multiplier=d.encounter?.trainer ? Math.max(1,defeated.length)*1.35 : 1;
          const expGain=Math.max(45,Math.round((foeLv||active.level)*15*multiplier));
          active.exp=Math.max(expForLevel(active.level),Number(active.exp||0))+expGain;
          let levels=0;
          while(active.level<100 && active.exp>=expForLevel(active.level+1)){
            active.level++;levels++;
            const hp=active.hp||1,oldMax=active.maxHp||1;
            calcStats(active);
            active.hp=Math.min(active.maxHp,hp+active.maxHp-oldMax);
            const sp=SPECIES[active.species];
            for(const entry of sp.learnset.filter(e=>e.lv===active.level)){
              if(!active.moves.some(m=>m.id===entry.move)){
                if(active.moves.length>=4)active.moves.shift();
                const mv=MOVES[entry.move];
                if(mv)active.moves.push({id:entry.move,pp:mv.pp,maxPp:mv.pp});
              }
            }
            if(sp.evolve && active.level>=sp.evolve.at && SPECIES[sp.evolve.to]){
              active.species=sp.evolve.to;
              calcStats(active);
              active.hp=Math.min(active.maxHp,hp+Math.max(1,active.maxHp-oldMax));
              UI.toast(`${SPECIES[sp.evolve.to].name} evoluiu!`);
            }
          }
          if(levels)UI.toast(`${creatureName(active)} alcançou Nv. ${active.level}!`);
        }
      }
      if (d.result === 'caught') {
        UI.toast(capturedToVault
          ? 'Equipe cheia! O DSMON foi enviado ao armazenamento.'
          : 'DSMON capturado!');
        capturedToVault=false;
      }
      save();
      resolve(d.result);
    }
  });
  window.dsmonReportStarter = id => {
    save();
    parent.postMessage({app:'DSMON_WORLD',type:'starter-confirmed',starter:id},'*');
  };
})();
