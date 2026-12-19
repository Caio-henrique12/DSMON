/* DSMON: história do FireRed + seleção e batalha ORIGINAIS do DSMON. */
(() => {
  const layer = document.getElementById('dsmon-map-overlay');
  const iframe = document.getElementById('dsmon-map-frame');
  const gameRoot = document.getElementById('dsmonGame');
  const saveManager=document.getElementById('world-save-manager');
  const saveItems=document.getElementById('world-save-items');
  const saveCancel=document.getElementById('world-save-cancel');
  let pauseOperation=null;
  // Trava transacional isolada por slot; o controle de desenvolvimento é
  // local e não substitui autorização de servidor em um eventual multiplayer.
  window.DSMONAdminSaveIsolation={active:false,slot:null,bypass:false};
  const adminIso=window.DSMONAdminSaveIsolation;
  let snapshotRequest=null;
  let managerPending=null;
  let ready = false;
  let worldActive = false;
  let starterPrompt = false;
  let pendingEncounter = null;
  let pendingBattleId = null;
  let worldSlot = null;
  let battleTransitionBusy = false;
  const battleTransitionLayer = document.getElementById('dsmon-battle-transition');
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  // Uma única animação é usada para encontros com selvagens, treinadores e arenas.
  // A troca de tela acontece somente quando tudo está preto.
  window.dsmonBattleTransition = async (showBattle) => {
    // Em vez de descartar uma segunda solicitação enquanto uma transição
    // está em andamento, aguarda a primeira e garante a abertura.
    let attempts=0;
    while (battleTransitionBusy && attempts++ < 30) await sleep(100);
    if (battleTransitionBusy) {
      // Plano de contingência: executa sem efeito visual, mas nunca ignora
      // a abertura de uma batalha deixando o mapa preso.
      await showBattle();
      return true;
    }
    battleTransitionBusy = true;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    try {
      if (battleTransitionLayer) {
        battleTransitionLayer.classList.add('is-active');
        // Força uma renderização antes da transição de opacidade.
        void battleTransitionLayer.offsetHeight;
        battleTransitionLayer.classList.add('is-black');
        await sleep(reducedMotion ? 45 : 390);
      }
      await showBattle();
      if (battleTransitionLayer) {
        await sleep(reducedMotion ? 20 : 95);
        battleTransitionLayer.classList.remove('is-black');
        await sleep(reducedMotion ? 45 : 410);
      }
      return true;
    } finally {
      battleTransitionLayer?.classList.remove('is-black', 'is-active');
      battleTransitionBusy = false;
    }
  };

  // A exploração roda em um iframe. Se o jogador clicar fora dele, o Chrome
  // passa a enviar as teclas ao documento principal e o atalho TCC se perdia.
  // Encaminhamos as teclas físicas ao detector ÚNICO no iframe somente enquanto
  // o mapa é a tela ativa. Não abrimos painel no quiz, menus, batalhas ou inputs.
  window.addEventListener('keydown', event => {
    if(!worldActive||!worldSlot||starterPrompt||pendingEncounter||
       layer.classList.contains('hidden')||
       !document.getElementById('quizPanel')?.classList.contains('hidden')||
       !saveManager.classList.contains('hidden')||
       !document.getElementById('character-creator')?.classList.contains('hidden')||
       battleTransitionBusy||event.isComposing)return;
    const target=event.target;
    if(target?.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(target?.tagName))return;
    // Um keydown originado no iframe nunca chega aqui; evitar interferir em
    // atalhos de outros painéis da página principal.
    event.stopImmediatePropagation();
    event.preventDefault();
    send('admin-shortcut-key',{
      key:event.key,repeat:event.repeat,ctrlKey:event.ctrlKey,
      altKey:event.altKey,metaKey:event.metaKey,isComposing:event.isComposing
    });
    // As outras teclas restauram o foco da exploração para os controles
    // de movimento seguintes. Durante TCC, manter o foco até completar a
    // sequência impede que a primeira tecla seja perdida no deslocamento.
    if(!['t','c','Shift','CapsLock'].includes(String(event.key).toLowerCase()) &&
       !['Shift','CapsLock'].includes(event.key))iframe.focus();
  },true);
  const slot = () => typeof getActiveSaveSlot === 'function' ? getActiveSaveSlot() : null;
  const saveData = () => typeof getActiveSaveData === 'function' ? getActiveSaveData() : null;
  function send(type, payload = {}) {
    iframe.contentWindow?.postMessage({app:'DSMON_WORLD', type, ...payload}, '*');
  }
  function sendStart() {
    if (!ready || !worldActive || slot() !== worldSlot) return;
    const saved = saveData();
    send('start', {
      slot:worldSlot,
      quizModifiers:saved?.quizModifiers || {hp:0,attack:0,defense:0},
      worldState:saved?.worldState || null,
      characterAppearance:saved?.characterAppearance || saved?.worldState?.characterAppearance || null
    });
  }
  function showMap() {
    gameRoot.classList.add('hidden');
    window.dsmonGameActive = false;
    layer.classList.remove('hidden');
    iframe.focus();
    window.AudioDirector?.scene('map',saveData()?.worldState?.map||'bedroom');
  }
  window.dsmonStartStory = () => {
    if (!slot() || !saveData()) return;
    worldSlot = slot();
    worldActive = true;
    starterPrompt = false;
    pendingEncounter = null;
    pendingBattleId = null;
    document.getElementById('menuScreen')?.classList.add('hidden');
    document.getElementById('readyScreen')?.classList.add('hidden');
    showMap();
    sendStart();
  };
  // Compatibility with old adventure button, if the player opens an arena.
  window.dsmonExploreWorld = () => window.dsmonStartStory();
  window.dsmonConfirmStoryStarter = (starter) => {
    if (!starterPrompt || !starter || !worldActive) return;
    starterPrompt = false;
    window.dsmonCloseStorySelection?.();
    showMap();
    send('starter-choice', {starter});
  };
  window.dsmonReturnToWorld = result => {
    if (!pendingEncounter) return;
    const encounter = pendingEncounter;
    pendingEncounter = null;
    showMap();
    send('battle-result', {
      result, encounter, battleId:pendingBattleId,
      partyStatus:typeof window.dsmonWorldPartyStatus === 'function' ? window.dsmonWorldPartyStatus() : []
    });
    pendingBattleId=null;
  };
  window.dsmonWorldCapture = (wild, captureId) => send('capture',{wild,captureId});
  window.dsmonWorldUseCapsule = (item = 'pokeball') => send('consume-capsule',{item});
  const persistWorld = () => { if(worldActive) send('save-request'); };
  const pauseReply=(requestId,ok,error='')=>send('pause-reply',{requestId,ok,error});
  function writeSnapshot(snapshot,expectedSlot){
    if(!worldActive || !expectedSlot || slot()!==expectedSlot)return false;
    if(!snapshot || !Array.isArray(snapshot.party) || typeof snapshot.map!=='string')return false;
    const wrote=updateActiveSave(save=>{
      save.worldState=snapshot;
      if(snapshot.characterAppearance?.completed)save.characterAppearance=snapshot.characterAppearance;
    });
    const verified=readSaveSlot(expectedSlot);
    return Boolean(wrote && verified && JSON.stringify(verified.worldState)===JSON.stringify(snapshot));
  }
  function requestSnapshot(){
    return new Promise(resolve=>{
      if(snapshotRequest){resolve(null);return;}
      const requestId=`snapshot-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const timeout=setTimeout(()=>{
        if(snapshotRequest?.requestId===requestId){snapshotRequest=null;resolve(null);}
      },3500);
      snapshotRequest={requestId,resolve,timeout,saveSlot:worldSlot};
      send('pause-save-request',{requestId});
    });
  }
  function returnToMain(){
    adminIso.active=false;adminIso.slot=null;adminIso.bypass=false;
    worldActive=false;worldSlot=null;pendingEncounter=null;pendingBattleId=null;
    saveManager.classList.add('hidden');
    layer.classList.add('hidden');window.dsmonGameActive=false;
    gameRoot.classList.add('hidden');
    document.getElementById('readyScreen')?.classList.add('hidden');
    const menu=document.getElementById('menuScreen');
    menu?.classList.remove('hidden');requestAnimationFrame(()=>menu?.classList.add('menu-visible'));
    window.AudioDirector?.scene('menu');
  }
  const safeLabel=(txt)=>String(txt||'').slice(0,90);
  function openSaveManager(){
    if(!worldActive || pendingEncounter)return Promise.resolve(false);
    return new Promise(resolve=>{
      managerPending=resolve;
      saveItems.replaceChildren();
      for(let s=1;s<=DSMON_SAVE_SLOT_COUNT;s++){
        const current=readSaveSlot(s);
        const btn=document.createElement('button');btn.type='button';btn.className='menu-button';
        btn.disabled=!current || !current.quizCompleted || s===worldSlot;
        const label=document.createElement('strong');
        label.textContent=`SLOT ${String(s).padStart(2,'0')} — ${safeLabel(current?.name||'VAZIO')}${s===worldSlot?' (ATUAL)':''}`;
        const description=document.createElement('small');
        const mapName=current?.worldState?.map||'Aventura não iniciada';
        description.textContent=current?`${safeLabel(mapName)} • ${formatSaveDate(current.updatedAt)}${current.quizCompleted?'':' • Continue pelo menu principal para responder ao quiz'}`:'Novo jogo disponível pelo menu principal';
        btn.append(label,description);
        btn.addEventListener('mouseenter',()=>{[...saveItems.querySelectorAll('.menu-button'),saveCancel].forEach(b=>(b.classList.toggle('selected',b===btn),b.classList.toggle('is-selected',b===btn)));});
        btn.addEventListener('focus',()=>{[...saveItems.querySelectorAll('.menu-button'),saveCancel].forEach(b=>(b.classList.toggle('selected',b===btn),b.classList.toggle('is-selected',b===btn)));});
        if(current && s!==worldSlot){btn.addEventListener('click',async()=>{
          if(!managerPending)return;
          const done=managerPending;managerPending=null;
          saveManager.classList.add('hidden');
          const selected=readSaveSlot(s);
          if(!selected || !setActiveSaveSlot(s)){done(false);return;}
          // Guarda slot de destino e limpa a sessão anterior sem reiniciar o navegador.
          worldSlot=s;worldActive=true;starterPrompt=false;
          pendingEncounter=null;pendingBattleId=null;
          showMap();sendStart();done(true);
        });}
        saveItems.appendChild(btn);
      }
      saveManager.classList.remove('hidden');
      [...saveItems.querySelectorAll('.menu-button'),saveCancel].forEach(b=>(b.classList.toggle('selected',b===saveCancel),b.classList.toggle('is-selected',b===saveCancel)));
      saveCancel.focus({preventScroll:true});
    });
  }
  saveCancel.addEventListener('click',()=>{
    saveManager.classList.add('hidden');saveCancel.classList.remove('selected','is-selected');const resolve=managerPending;managerPending=null;
    resolve?.(false);iframe.focus();
  });
  saveManager.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='Escape'||e.key.toLowerCase()==='x'){e.preventDefault();saveCancel.click();return;}
    const buttons=[...saveItems.querySelectorAll('.menu-button:not(:disabled)'),saveCancel];
    const k=e.key.toLowerCase();
    if(['arrowup','arrowdown','w','s'].includes(k)){
      e.preventDefault();
      const direction=['arrowup','w'].includes(k)?-1:1;
      const index=buttons.indexOf(document.activeElement);
      const next=buttons[(index+direction+buttons.length)%buttons.length];
      buttons.forEach(b=>(b.classList.toggle('selected',b===next),b.classList.toggle('is-selected',b===next)));next?.focus();
    }
  },true);
  async function handlePauseAction(m){
    if(pauseOperation || !worldActive || starterPrompt || pendingEncounter){
      pauseReply(m.requestId,false,'Não é possível mudar de jogo durante uma batalha ou seleção.');return;
    }
    pauseOperation=m.requestId;
    const originalSlot=worldSlot;
    try{
      if(m.action==='save' || (['slots','main'].includes(m.action) && m.saveBefore)){
        const snapshot=await requestSnapshot();
        if(!writeSnapshot(snapshot,originalSlot)){
          pauseReply(m.requestId,false,'Falha ao gravar. A aventura não foi encerrada.');return;
        }
      }
      if(m.action==='save-info') {
        const saved=saveData();
        send('pause-reply',{requestId:m.requestId,ok:Boolean(saved),metadata:saved?{name:saved.name,updatedAt:saved.updatedAt}:null});
      }else if(m.action==='slots'){
        const changed=await openSaveManager();
        pauseReply(m.requestId,changed,changed?'':'Troca de arquivo cancelada.');
      }else if(m.action==='main'){
        returnToMain();pauseReply(m.requestId,true);
      }else if(m.action==='save')pauseReply(m.requestId,true);
      else pauseReply(m.requestId,false,'Ação desconhecida.');
    }catch(error){console.error('[DSMON] Falha no menu:',error);pauseReply(m.requestId,false,'Operação cancelada sem alterar o save.');}
    finally{pauseOperation=null;}
  }

  window.addEventListener('message', ev => {
    if (ev.source !== iframe.contentWindow || ev.data?.app !== 'DSMON_WORLD') return;
    const m = ev.data;
    if (m.type==='pause-save-response' && snapshotRequest && m.requestId===snapshotRequest.requestId){
      const pending=snapshotRequest;snapshotRequest=null;clearTimeout(pending.timeout);
      pending.resolve(pending.saveSlot===worldSlot?m.worldState:null);
      return;
    }
    if (m.type==='pause-action') {handlePauseAction(m);return;}
    if(m.type && m.type.startsWith('admin-')){
      const reply=(ok,error='',extra={})=>send('admin-reply',{requestId:m.requestId,ok,error,...extra});
      if(!worldActive||!worldSlot||worldSlot!==slot()||starterPrompt||pendingEncounter){reply(false,'Administração indisponível nesta etapa.');return;}
      try{
        if(m.type==='admin-edit-begin'){
          if(adminIso.active){reply(false,'Já existe operação administrativa ativa.');return;}
          adminIso.active=true;adminIso.slot=worldSlot;reply(true);return;
        }
        if(!adminIso.active || adminIso.slot!==worldSlot){reply(false,'Sessão administrativa não iniciada.');return;}
        if(m.type==='admin-edit-end'){
          adminIso.active=false;adminIso.slot=null;reply(true);return;
        }
        if(m.type==='admin-save'){
          if(!m.worldState || !Array.isArray(m.worldState.party) || typeof m.worldState.map!=='string'){
            reply(false,'Estado de save inválido.');return;
          }
          adminIso.bypass=true;
          const ok=writeSnapshot(m.worldState,worldSlot);
          adminIso.bypass=false;reply(ok,ok?'':'Falha ao gravar o slot.');return;
        }
        if(m.type==='admin-export'){
          const data=readSaveSlot(worldSlot);reply(Boolean(data),data?'':'Slot sem dados.',{save:data,slot:worldSlot});return;
        }
        if(m.type==='admin-reset'){
          if(m.confirm!=='RESETAR TUDO'){reply(false,'Confirmação obrigatória.');return;}
          const toReset=worldSlot;
          adminIso.active=false;adminIso.slot=null;
          const ok=deleteSaveSlot(toReset);
          if(ok){localStorage.removeItem(`dsmon_save_backup_slot_${toReset}`);returnToMain();}
          reply(ok,ok?'':'Slot não pôde ser apagado.');return;
        }
        reply(false,'Comando admin não identificado.');
      }catch(error){adminIso.bypass=false;console.error('[DSMON ADMIN] Persistência:',error);reply(false,error.message);}
      return;
    }
    if(m.type==='audio-scene' && worldActive && !pendingEncounter){window.AudioDirector?.scene('map',m.map);return;}
    if (m.type === 'ready') { ready = true; sendStart(); }
    if (m.type === 'save' && m.worldState && worldSlot === slot() && (m.slot==null || m.slot===worldSlot) && worldActive) {
      updateActiveSave(save => { save.worldState = m.worldState; });
    }
    if (m.type === 'edit-character' && worldActive && !pendingEncounter && !starterPrompt) {
      const creator=window.dsmonCharacterCreator;
      if(!creator) {send('character-editor-close');return;}
      const appearance=saveData()?.characterAppearance || saveData()?.worldState?.characterAppearance;
      iframe.blur();
      creator.open({initial:appearance?.model || 'player',
        onConfirm:(chosen)=>{
          if(creator.saveChoice(chosen)) {
            send('character-set',{characterAppearance:chosen});
          } else send('character-editor-close');
          iframe.focus();
        },
        onBack:()=>{send('character-editor-close');iframe.focus();}
      });
    }
    if (m.type === 'choose-starter' && worldActive && !starterPrompt) {
      starterPrompt = true;
      layer.classList.add('hidden');
      window.dsmonOpenStorySelection?.();
    }
    if (m.type === 'starter-confirmed' && m.starter) {
      window.dsmonSyncStoryPartner?.(m.starter);
    }
    if (m.type === 'battle-abort' && pendingBattleId === m.battleId) {
      pendingEncounter=null;
      pendingBattleId=null;
      battleTransitionLayer?.classList.remove('is-active','is-black');
      showMap();
    }
    if (m.type === 'battle' && m.encounter && worldActive) {
      const battleId=m.battleId;
      if (pendingEncounter) {
        send('battle-error',{battleId,reason:'Já existe outra batalha ativa'});
        return;
      }
      pendingEncounter = m.encounter;
      pendingBattleId = battleId;
      // A pergunta faz parte da entrada do combate. O ACK antecipado avisa
      // ao iframe para cancelar o timeout de 10 segundos enquanto o jogador
      // responde, sem encerrar nem modificar o encontro pendente.
      send('battle-ready',{battleId});
      persistWorld();
      const fail = (reason) => {
        if (pendingBattleId!==battleId) return;
        console.error('[DSMON] Falha na entrada da batalha:',reason);
        pendingEncounter=null;
        pendingBattleId=null;
        showMap();
        send('battle-error',{battleId,reason:String(reason)});
      };
      const beginBattle = () => {
        if (pendingBattleId!==battleId) return;
        window.AudioDirector?.scene('battle',m.encounter.trainer?.flag==='tr_rex'?'rex':m.encounter.trainer?'trainer':'wild');
        window.dsmonBattleTransition(() => {
          if (pendingBattleId!==battleId) return;
          try {
          // Correção do vínculo do save com o DSMON selecionado.
          const family=m.starter||saveData()?.worldState?.flags?.starter_id||m.encounter?.playerParty?.[0]?.species;
          if (family) window.dsmonSyncStoryPartner?.(family);
          layer.classList.add('hidden');
          if (!window.dsmonOpenWorldEncounter?.(m.encounter)) {
            fail('A equipe não pôde ser carregada');
            return;
          }
          send('battle-ready',{battleId});
          } catch(error) {fail(error?.message||error);}
        }).catch(error => fail(error?.message||error));
      };
      if (!window.dsmonQuiz?.openBattle(beginBattle)) {
        fail('Não foi possível abrir as perguntas antes da batalha');
      }
    }
  });
  window.addEventListener('pagehide', persistWorld);
})();
