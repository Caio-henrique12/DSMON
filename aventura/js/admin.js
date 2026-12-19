/* DSMON PAINEL ADMIN — ferramentas do motor REAL.
 * Acesso de testes: digite T-C-C durante a exploração (sem Enter).
 * Esta sequência é uma conveniência LOCAL, não autenticação segura.
 * O modo de desenvolvimento manual permanece desabilitado por padrão.
 */
window.DSMON_ADMIN_DEV_MODE = false;
const DsmonAdmin = (() => {
  const tabs = [
    ['overview','VISÃO GERAL'],['player','JOGADOR'],['money','DINHEIRO'],['dsmon','DSMONs'],
    ['levels','NÍVEIS E EXP'],['badges','INSÍGNIAS'],['bag','INVENTÁRIO'],['quests','MISSÕES'],
    ['maps','MAPAS E TELETRANSPORTES'],['battles','BATALHAS DE TESTE'],['events','EVENTOS E NPCs'],
    ['debug','TESTES E DEBUG'],['saves','SAVES'],['reset','RESETAR TUDO']
  ];
  const arenaNames=[['fire','TERRA DOS ERROS FATAIS'],['water','PARAÍSO DOLPHIN'],['electric','RAÍZES DIGITAIS']];
  const flags={noEncounters:false};
  let host=null, active=false, tab='overview', resolveOpen=null, original=null, dirty=false;
  let lastPosition=null, logs=[], selectedParty=0, battleTest=true, pendingAction=null;
  let sequenceAuthorized=false;
  const deep = value=>JSON.parse(JSON.stringify(value));
  const p = ()=>Game.player;
  const esc = v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const option=(id,text,selected=false)=>`<option value="${esc(id)}" ${selected?'selected':''}>${esc(text)}</option>`;
  const b=(id,text)=>`<button class="menu-button" type="button" data-admin-action="${id}">${esc(text)}</button>`;
  const num=(id,value,min=0,max=99999999)=>`<label>${esc(id.toUpperCase())}<input id="admin-${id}" type="number" step="1" min="${min}" max="${max}" value="${esc(value)}"></label>`;
  const select=(id,items)=>`<label>${esc(id.toUpperCase())}<select id="admin-${id}">${items}</select></label>`;
  const check=(id,label,on=false)=>`<label class="admin-check"><input id="admin-${id}" type="checkbox" ${on?'checked':''}>${esc(label)}</label>`;
  const panel=html=>`<div class="admin-panel">${html}</div>`;
  const stat=(label,value)=>`<div class="admin-stat">${esc(label)}<strong>${esc(value)}</strong></div>`;
  const validInt=(raw,min,max)=>{
    const n=Number(raw);if(raw===''||!Number.isSafeInteger(n)||n<min||n>max)throw Error(`Digite um número inteiro entre ${min} e ${max}.`);return n;
  };
  const value=id=>host.querySelector('#admin-'+id)?.value;
  const checked=id=>Boolean(host.querySelector('#admin-'+id)?.checked);
  const currentCreature=()=>p().party[selectedParty];
  const speciesOptions=()=>Object.entries(SPECIES).map(([id,s])=>option(id,s.name)).join('');
  const trainers=()=>Object.entries(MAPS).flatMap(([mapId,m])=>(m.npcs||[]).filter(n=>n.trainer&&Array.isArray(n.trainer.party)&&n.trainer.party.length).map(n=>({id:`${mapId}:${n.id}`,map:mapId,npc:n,trainer:n.trainer}))).filter(t=>t.trainer.party.every(([s])=>SPECIES[s]));
  const trainerList=()=>trainers().map(t=>option(t.id,`${t.trainer.name||t.npc.id} — ${MAPS[t.map].name} (${t.trainer.party.length})`)).join('');
  const notify=(text)=>{if(host){const notice=host.querySelector('#admin-notice');if(notice)notice.textContent=text;}UI.toast(text);};
  const mark=msg=>{dirty=true;logs.push(`${new Date().toLocaleTimeString('pt-BR')}: ${msg}`);if(logs.length>120)logs.shift();renderFooter();};
  const enabled=()=>window.DSMON_ADMIN_DEV_MODE===true || sequenceAuthorized;
  async function openFromSequence(){
    if(active||sequenceAuthorized)return null;
    sequenceAuthorized=true;
    try{return await open();}
    finally{sequenceAuthorized=false;}
  }
  const ask=(heading,message,actions)=>new Promise(resolve=>{
    const modal=host.querySelector('.admin-modal');modal.classList.remove('hidden');
    modal.innerHTML=`<div class="admin-panel"><h3>${esc(heading)}</h3><p>${esc(message)}</p><div class="admin-buttons">${actions.map((a,i)=>b('confirm'+i,a)).join('')}</div></div>`;
    const clicked=e=>{const btn=e.target.closest('[data-admin-action]');if(!btn || !btn.dataset.adminAction.startsWith('confirm'))return;
      e.stopPropagation();modal.removeEventListener('click',clicked);modal.classList.add('hidden');resolve(Number(btn.dataset.adminAction.slice(7)));};
    modal.addEventListener('click',clicked);
  });
  const request=(type,payload={})=>new Promise((resolve,reject)=>{
    const req=`ad-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const finish=(event)=>{
      if(event.source!==parent||event.data?.app!=='DSMON_WORLD'||event.data.type!=='admin-reply'||event.data.requestId!==req)return;
      window.removeEventListener('message',finish);clearTimeout(timer);
      if(event.data.ok)resolve(event.data);else reject(Error(event.data.error||'A operação administrativa não foi autorizada.'));
    };
    const timer=setTimeout(()=>{window.removeEventListener('message',finish);reject(Error('Sem resposta do gerenciador de saves.'));},6000);
    window.addEventListener('message',finish);
    parent.postMessage({app:'DSMON_WORLD',type,requestId:req,...payload},'*');
  });
  const body=()=>{
    switch(tab){
      case 'overview':return panel(`<h3>CONTROLE DO JOGO</h3><div class="admin-stat-grid">${stat('SLOT',window.DSMONActiveWorldSlot||window.DSMONActiveWorldSlot||SaveSys.currentSlot?.()||'?')}${stat('REGIÃO',MAPS[p().map]?.name||'?')}${stat('POSIÇÃO',`${p().x}, ${p().y}`)}${stat('DINHEIRO',p().money)}${stat('EQUIPE',p().party.length+'/6')}${stat('INSÍGNIAS',p().badges?.length||0)}</div><p class="admin-note">Todas as ações usam os dados reais desta partida. Alterações administrativas só serão gravadas ao clicar em SALVAR ALTERAÇÕES.</p>`);
      case 'player':return panel(`<h3>JOGADOR</h3><div class="admin-stat-grid">${stat('LOCAL',MAPS[p().map]?.name)}${stat('COORDENADAS',`${p().x}, ${p().y}`)}${stat('FRENTE',p().facing)}${stat('PROGRESSO',Story.mainObjective()[0])}</div>${b('heal','RECUPERAR EQUIPE')}`);
      case 'money':return panel(`<h3>CONTROLE DE DINHEIRO</h3>${stat('SALDO ATUAL',p().money)}<div class="admin-fields">${num('amount',1000,0,99999999)}</div><div class="admin-buttons">${b('moneyAdd','ADICIONAR')}${b('moneyTake','REMOVER')}${b('moneySet','DEFINIR')}${b('moneyMax','MÁXIMO')}${b('moneyReset','SALDO INICIAL')}</div>`);
      case 'dsmon':return panel(`<h3>CADASTRO REAL DE DSMONs</h3><div class="admin-fields">${select('species',speciesOptions())}${num('level',5,1,100)}</div><div class="admin-buttons">${b('addParty','ADICIONAR À EQUIPE')}${b('addVault','ADICIONAR À RESERVA')}</div><h4>EQUIPE ATUAL</h4>${partyEditor()}<div class="admin-buttons">${b('removeCreature','REMOVER SELECIONADO')}${b('heal','CURAR EQUIPE')}</div><p class="admin-note">Somente espécies reais. Limite de 6 na equipe; extras vão para a reserva.</p>`);
      case 'levels':return panel(`<h3>NÍVEIS, EXP E ATAQUES</h3>${partyEditor()}${currentCreature()?`<div class="admin-fields">${num('newlevel',currentCreature().level,1,100)}${num('exp',currentCreature().exp||0,0,100000000)}${num('hp',currentCreature().hp,0,currentCreature().maxHp)}</div><div class="admin-buttons">${b('levelSet','DEFINIR NÍVEL')}${b('levelPlus','+ 1 NÍVEL')}${b('expSet','DEFINIR EXP')}${b('hpSet','DEFINIR VIDA')}${b('evolve','EVOLUIR (SE VÁLIDO)')}</div><h4>ATAQUES DISPONÍVEIS</h4>${select('move',Object.keys(MOVES).filter(id=>SPECIES[currentCreature().species]?.learnset.some(x=>x.move===id)).map(id=>option(id,MOVES[id].name)).join(''))}<div class="admin-buttons">${b('learnMove','APRENDER ATAQUE')}${b('heal','RESTAURAR EQUIPE')}</div><div class="admin-note">${esc(currentCreature().moves.map(m=>MOVES[m.id]?.name||m.id).join(' / '))}</div>`:'<p>Adicione primeiro um DSMON à equipe.</p>'}`);
      case 'badges':return panel(`<h3>INSÍGNIAS EXISTENTES</h3><div class="admin-fields">${select('badge',[ 'INSÍGNIA DE GRANITO',...CAMPAIGN.badges.map(x=>x.name)].map(id=>option(id,id+(p().badges.includes(id)?' ✓':''))).join(''))}</div><div class="admin-buttons">${b('badgeAdd','CONCEDER')}${b('badgeRemove','REMOVER')}${b('badgeAll','LIBERAR TODAS')}${b('badgeReset','RESTAURAR INICIAL')}</div><p class="admin-note">A posse da insígnia não conclui automaticamente o evento do ginásio.</p>`);
      case 'bag':return panel(`<h3>ITENS DO INVENTÁRIO</h3><div class="admin-fields">${select('item',Object.entries(ITEMS).map(([id,it])=>option(id,`${it.name} — ${p().bag[id]||0}`)).join(''))}${num('quantity',1,0,9999)}</div><div class="admin-buttons">${b('bagAdd','ADICIONAR')}${b('bagTake','REMOVER')}${b('bagSet','DEFINIR')}${b('bagAll','ADICIONAR TODOS')}${b('bagClear','LIMPAR SELECIONADO')}${b('bagReset','RESTAURAR INICIAL')}</div>`);
      case 'quests':return panel(`<h3>MISSÕES REAIS</h3>${stat('OBJETIVO ATUAL',Story.mainObjective()[0])}<p>${esc(Story.mainObjective()[1])}</p><div class="admin-fields">${select('quest',[option('memoria','O CHIP PERDIDO'),...CAMPAIGN.quests.map(q=>option(q.id,q.title))].join(''))}${select('queststate',[option('','DISPONÍVEL'),option('active','ATIVA'),option('found','OBJETO ENCONTRADO'),option('done','CONCLUÍDA')].join(''))}</div><div class="admin-buttons">${b('questSet','DEFINIR ESTADO (SEM RECOMPENSA)')}</div><p class="admin-warning">A edição de missões não concede recompensas nem completa automaticamente eventos dependentes. Utilize a campanha para testar o fluxo real de recompensas.</p>`);
      case 'maps':return panel(`<h3>MAPAS E TELETRANSPORTES</h3>${stat('LOCAL ATUAL',`${MAPS[p().map]?.name} (${p().x}, ${p().y})`)}<div class="admin-fields">${select('map',Object.entries(MAPS).map(([id,m])=>option(id,`${m.name} [${id}]`,id===p().map)).join(''))}</div><div class="admin-buttons">${b('warp','TELETRANSPORTAR')}${b('warpBack','VOLTAR À POSIÇÃO ANTERIOR')}${b('warpHome','MINHA CASA')}${b('warpTown','CIDADE INICIAL')}${b('warpLab','LABORATÓRIO')}${b('warpForest','FLORESTA DOS ALGORITMOS')}${b('warpRoute','TRILHA DAS VARIÁVEIS')}${b('warpHidden','CLAREIRA OCULTA')}</div><p class="admin-note">As coordenadas são selecionadas a partir das células transitáveis do próprio mapa. Portas, escadas, NPCs e colisões são evitados.</p>`);
      case 'battles':return panel(`<h3>BATALHAS DE TESTE</h3><div class="admin-fields">${select('btype',[option('wild','ENCONTRO SELVAGEM'),option('trainer','TREINADOR EXISTENTE'),option('custom','EQUIPE PERSONALIZADA')].join(''))}${select('enemy',speciesOptions())}${num('enemylevel',10,1,100)}${select('trainer',trainerList()||option('','NENHUM TREINADOR'))}${select('arena',arenaNames.map(([id,n])=>option(id,n)).join(''))}</div><div class="admin-fields"><label>EQUIPE ADVERSÁRIA (customizado: especie:nível, separados por vírgulas)<input id="admin-enemies" value="pythos:12,rubynx:14" type="text" maxlength="300"></label></div><div class="admin-fields">${check('testmode','MODO DE TESTE — Não alterar permanentemente o save',battleTest)}${check('healbefore','RECUPERAR A EQUIPE ANTES DA BATALHA',true)}${check('capsules','20 CÁPSULAS TEMPORÁRIAS PARA TESTAR CAPTURA',true)}${check('nodamage','SEM DANO DOS ADVERSÁRIOS NESTE TESTE',false)}</div><div class="admin-buttons">${b('battleStart','INICIAR BATALHA REAL')}</div><p class="admin-note">Escolha o modo e o cenário. As capturas, ataques, vitórias, derrotas e trocas são processadas pelo sistema real. O modo de teste descarta vida, PP, experiência, dinheiro e capturas ao terminar.</p><p class="admin-warning">É preciso ter pelo menos um DSMON na equipe. Salve edições administrativas antes de abrir a batalha.</p>`);
      case 'events':return panel(`<h3>NPCs, EVENTOS E TREINADORES</h3><div class="admin-fields">${select('event',eventKeys().map(k=>option(k,`${k} — ${p().flags[k]?'ATIVO':'INATIVO'}`)).join(''))}</div><div class="admin-buttons">${b('eventOn','ATIVAR FLAG')}${b('eventOff','DESATIVAR FLAG')}</div><h4>REGIÕES DESCOBERTAS</h4><p>${esc(Object.entries(MAPS).filter(([id])=>p().story?.visited?.[id]).map(([,m])=>m.name).join(', ')||'Nenhuma')}</p><p class="admin-warning">Alterar flags não reproduz automaticamente cutscenes, prêmios ou diálogos. Faça backup antes de modificar eventos da história.</p>`);
      case 'debug':return panel(`<h3>TESTES E DEBUG</h3><div class="admin-stat-grid">${stat('MAPA',p().map)}${stat('TILE',MAPS[p().map]?.rows[p().y]?.[p().x]||'?')}${stat('MOVIMENTO',Game.busy?'PAUSADO':'ATIVO')}${stat('MODO',Game.mode)}${stat('FPS',Game.debugFps||'CALCULANDO')}${stat('EVENTOS',Object.keys(p().story?.events||{}).length)}</div><div class="admin-buttons">${b('heal','RECUPERAR EQUIPE')}${b('debugReport','ATUALIZAR DEBUG')}${b('toggleNoEncounters',flags.noEncounters?'REENABLE ENCONTROS':'BLOQUEAR ENCONTROS')}${b('debugCopy','COPIAR DIAGNÓSTICO')}</div><h4>HISTÓRICO ADMIN</h4><div class="admin-logs">${esc(logs.join('\n')||'Nenhuma alteração nesta sessão.')}</div>`);
      case 'saves':return panel(`<h3>GERENCIAMENTO DE SAVES</h3>${stat('SLOT ATIVO',String(window.DSMONActiveWorldSlot||window.DSMONActiveWorldSlot||SaveSys.currentSlot?.()||'?'))}<p class="admin-warning">Salve suas alterações antes de sair. O backup exportado pertence somente ao slot selecionado.</p><div class="admin-buttons">${b('save','SALVAR ALTERAÇÕES')}${b('export','EXPORTAR BACKUP DESTE SLOT')}</div>`);
      case 'reset':return panel(`<h3>RESETAR TUDO</h3><p class="admin-warning">APAGA SOMENTE O PROGRESSO DO SLOT ATUAL: dinheiro, equipe, níveis, missões, inventário, eventos e locais descobertos. Os outros slots e as configurações de áudio não serão apagados.</p><div class="admin-buttons">${b('export','EXPORTAR BACKUP ANTES')}${b('resetAll','RESETAR TUDO')}</div><p class="admin-note">Após o reset, o menu inicial permitirá começar o mesmo slot como nova partida; quiz e história voltarão ao fluxo original, iniciando no quarto de casa.</p>`);
      default:return '';
    }
  };
  function eventKeys(){
    const keys=new Set(Object.keys(p().flags||{}));
    for(const m of Object.values(MAPS))for(const n of m.npcs||[])if(n.trainer?.flag)keys.add(n.trainer.flag);
    return [...keys].filter(x=>/^[a-zA-Z0-9_]+$/.test(x) && !['starter','starter_id','introSeen','quizCompleted','controlsTutorialSeen'].includes(x)).sort();
  }
  function partyEditor(){
    return `<div class="admin-fields">${select('member',p().party.map((c,i)=>option(String(i),`${i+1}. ${SPECIES[c.species]?.name||c.species} Nv.${c.level} (${c.hp}/${c.maxHp} HP)`,i===selectedParty)).join('')||option('','EQUIPE VAZIA'))}</div>`;
  }
  function render(){if(!host)return;
    host.querySelector('.admin-nav').innerHTML=tabs.map(([id,name])=>`<button class="menu-button ${id===tab?'active':''}" type="button" data-admin-tab="${id}">${esc(name)}</button>`).join('');
    host.querySelector('.admin-body').innerHTML=body();
    const mode=host.querySelector('#admin-testmode');if(mode)mode.checked=battleTest;
    const selected=host.querySelector('#admin-member');if(selected)selected.value=String(selectedParty);
    renderFooter();
  }
  function renderFooter(){if(!host)return;host.querySelector('#admin-notice').textContent=dirty?'ALTERAÇÕES NÃO SALVAS — clique em SALVAR ALTERAÇÕES.':'Nenhuma alteração pendente.';}
  function makeHost(){
    if(host)return;
    host=document.createElement('section');host.id='dsmon-admin';host.setAttribute('aria-label','PAINEL ADMIN');host.innerHTML=`<header><div><h2>PAINEL ADMIN</h2><p class="admin-sub">DSMON RPG // DESENVOLVIMENTO • SLOT <span class="admin-slot"></span></p></div>${b('close','VOLTAR AO JOGO')}</header><div class="admin-layout"><nav class="admin-nav" aria-label="Categorias administrativas"></nav><div class="admin-body" tabindex="-1"></div></div><footer><span id="admin-notice" role="status"></span><div class="admin-row">${b('save','SALVAR ALTERAÇÕES')}${b('close','FECHAR')}</div></footer><div class="admin-modal hidden" role="alertdialog" aria-modal="true"></div>`;
    document.body.appendChild(host);
    host.addEventListener('click',click);
    host.addEventListener('change',ev=>{if(ev.target.id==='admin-member'){selectedParty=Number(ev.target.value)||0;render();} if(ev.target.id==='admin-testmode')battleTest=ev.target.checked;});
    // Captura teclado sem entregar comandos à exploração, ao quiz ou aos menus.
    const keys=['keydown','keyup','keypress'];keys.forEach(type=>host.addEventListener(type,e=>{
      e.stopPropagation();if(type==='keydown'&&e.key==='Escape'){e.preventDefault();if(host.querySelector('.admin-modal').classList.contains('hidden'))close();}
    },true));
  }
  function updateLevel(creature,lv){
    const oldMax=creature.maxHp||1,oldHp=creature.hp;
    creature.level=lv;creature.exp=expForLevel(lv);calcStats(creature);
    creature.hp=oldHp<=0?0:Math.max(1,Math.min(creature.maxHp,oldHp+creature.maxHp-oldMax));
    const available=movesAtLevel(creature.species,lv);
    creature.moves=available.map(id=>({id,pp:MOVES[id].pp,maxPp:MOVES[id].pp}));
  }
  function heal(){for(const c of p().party){c.hp=c.maxHp;c.status=null;c.sleepTurns=0;for(const mv of c.moves||[])mv.pp=mv.maxPp;}}
  function warp(mapId,coords=null){
    if(!MAPS[mapId])throw Error('Mapa não cadastrado.');
    const pos=Overworld.adminSafeSpawn(mapId,coords);
    if(!pos)throw Error('Não foi encontrado tile de chegada seguro nesse mapa.');
    const from={map:p().map,x:p().x,y:p().y,facing:p().facing};
    Overworld.stopMovement();Input.resetControls();
    p().map=mapId;p().x=pos.x;p().y=pos.y;p().facing='down';
    // Story.visit é a implementação real do jogo; a gravação está isolada até salvar.
    const first=Story.visit(mapId);
    RegionDiscovery.enter(mapId,first);
    AudioBridge.sync();
    lastPosition=from;mark(`Teletransporte: ${MAPS[mapId].name} (${pos.x},${pos.y})`);
    notify(`Chegada segura em ${MAPS[mapId].name}.`);
  }
  function setBag(operation){
    const item=value('item'),n=validInt(value('quantity'),0,9999);if(!ITEMS[item])throw Error('Item desconhecido.');
    const current=Number(p().bag[item])||0;
    p().bag[item]=operation==='bagAdd'?Math.min(9999,current+n):operation==='bagTake'?Math.max(0,current-n):operation==='bagClear'?0:n;
    mark(`Inventário ${item} = ${p().bag[item]}`);
  }
  async function save(){
    const snapshot=deep(p());
    await request('admin-save',{worldState:snapshot});
    dirty=false;original=deep(p());notify('Alterações gravadas no slot ativo.');render();return true;
  }
  async function exportBackup(){
    const reply=await request('admin-export');
    const json=JSON.stringify(reply.save,null,2);
    const blob=new Blob([json],{type:'application/json'});
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`DSMON_backup_slot_${reply.slot}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
    notify(`Backup do slot ${reply.slot} exportado.`);
  }
  async function resetAll(){
    if((await ask('ATENÇÃO!','Você está prestes a apagar somente o progresso deste slot. Deseja continuar?',['CANCELAR','CONTINUAR']))!==1)return;
    await exportBackup();
    if((await ask('CONFIRMAÇÃO FINAL','Você exportou um backup? O slot será apagado e voltará a ser uma partida nova.',['CANCELAR','CONFIRMAR RESET']))!==1)return;
    await request('admin-reset',{confirm:'RESETAR TUDO'});
    dirty=false;active=false;host.classList.remove('open');const done=resolveOpen;resolveOpen=null;done?.({reset:true});
  }
  async function close(){
    if(!active)return;
    if(dirty){
      const choice=await ask('ALTERAÇÕES NÃO SALVAS','Deseja salvar as alterações antes de fechar o painel?',['CANCELAR','DESCARTAR','SALVAR']);
      if(choice===0)return;
      if(choice===2){try{await save();}catch(e){notify(e.message);return;}}
      else{Game.player=deep(original);Overworld.stopMovement();Input.resetControls();AudioBridge.sync();}
    }
    await request('admin-edit-end');
    host.classList.remove('open');active=false;
    const done=resolveOpen;resolveOpen=null;done?.(null);
  }
  function startRequest(){
    if(dirty)throw Error('Salve suas alterações antes de iniciar uma batalha.');
    if(!p().party.some(c=>c.hp>0) && !checked('healbefore'))throw Error('Sua equipe não possui DSMON com vida.');
    if(!p().party.length)throw Error('Adicione um DSMON à equipe antes da batalha.');
    const type=value('btype'),lv=validInt(value('enemylevel'),1,100),enemy=value('enemy');
    const arena=value('arena');if(!arenaNames.some(a=>a[0]===arena))throw Error('Cenário inválido.');
    let encounter;
    if(type==='wild'){
      if(!SPECIES[enemy])throw Error('Espécie inválida.');
      encounter={wild:makeCreature(enemy,lv)};
    }else if(type==='trainer'){
      const selected=trainers().find(t=>t.id===value('trainer'));
      if(!selected)throw Error('Treinador não cadastrado.');
      encounter={trainer:deep(selected.trainer)};
    }else if(type==='custom'){
      const raw=value('enemies')||'';
      const parts=raw.split(',').map(v=>v.trim()).filter(Boolean);
      if(!parts.length||parts.length>6)throw Error('Escolha de 1 a 6 oponentes.');
      const party=parts.map(pair=>{
        const [sp,level,...extra]=pair.split(':');const n=validInt(level,1,100);
        if(extra.length||!SPECIES[sp])throw Error(`Equipe inválida: ${pair}.`);
        return [sp,n];
      });
      encounter={trainer:{name:'EQUIPE DE TESTE',party,prize:0,flag:'admin_custom'}};
    }else throw Error('Tipo de encontro inválido.');
    encounter.adminNoDamage=checked('nodamage');
    encounter.arenaId=arena;
    encounter.adminTest=true;
    return {encounter,heal:checked('healbefore'),capsules:checked('capsules'),isolated:checked('testmode')};
  }
  async function click(e){
    const tabBtn=e.target.closest('[data-admin-tab]');
    if(tabBtn){tab=tabBtn.dataset.adminTab;render();return;}
    const button=e.target.closest('[data-admin-action]');if(!button||button.closest('.admin-modal'))return;
    const action=button.dataset.adminAction;
    try{
      if(action==='close'){await close();return;}
      if(action==='save'){await save();return;}
      if(action==='export'){await exportBackup();return;}
      if(action==='resetAll'){await resetAll();return;}
      if(action==='battleStart'){
        const requestData=startRequest();
        if(!requestData.isolated){const c=await ask('SALVAR RESULTADOS','Esta batalha poderá alterar definitivamente seu save, incluindo capturas e EXP.',['CANCELAR','CONTINUAR E SALVAR']);if(c!==1)return;}
        battleTest=requestData.isolated;
        // O mesmo iframe que pausa o mundo continua detendo a Promise do combate.
        host.classList.remove('open');active=false;
        const done=resolveOpen;resolveOpen=null;done?.({battle:requestData});return;
      }
      if(action==='heal'){heal();mark('Equipe recuperada.');}
      else if(action.startsWith('money')){
        const v=Number(p().money)||0,amount=action==='moneyMax'?99999999:action==='moneyReset'?3000:validInt(value('amount'),0,99999999);
        p().money=action==='moneyAdd'?Math.min(99999999,v+amount):action==='moneyTake'?Math.max(0,v-amount):amount;
        mark(`Dinheiro = ${p().money}`);
      }
      else if(action==='addParty'||action==='addVault'){
        const id=value('species'),lv=validInt(value('level'),1,100);if(!SPECIES[id])throw Error('Espécie desconhecida.');
        if(action==='addParty'&&p().party.length>=6)throw Error('Equipe cheia. Use a reserva.');
        const creature=makeCreature(id,lv);
        if(action==='addParty')p().party.push(creature);else (p().vault ||= []).push(creature);
        mark(`${SPECIES[id].name} Nv.${lv} adicionado.`);
      }
      else if(action==='removeCreature'){
        if(!currentCreature())throw Error('Nenhum DSMON selecionado.');
        if((await ask('REMOVER DSMON','Deseja realmente remover o DSMON selecionado?',['CANCELAR','REMOVER']))!==1)return;
        const removed=p().party.splice(selectedParty,1)[0];selectedParty=Math.min(selectedParty,Math.max(0,p().party.length-1));mark(`Removido ${removed.species}.`);
      }
      else if(['levelSet','levelPlus','expSet','hpSet','evolve','learnMove'].includes(action)){
        const c=currentCreature();if(!c)throw Error('Escolha um DSMON.');
        if(action==='levelSet')updateLevel(c,validInt(value('newlevel'),1,100));
        if(action==='levelPlus')updateLevel(c,Math.min(100,c.level+1));
        if(action==='expSet'){c.exp=validInt(value('exp'),0,100000000);let l=1;while(l<100&&expForLevel(l+1)<=c.exp)l++;updateLevel(c,l);c.exp=Math.max(expForLevel(l),Number(value('exp')));}
        if(action==='hpSet')c.hp=validInt(value('hp'),0,c.maxHp);
        if(action==='evolve'){const next=SPECIES[c.species]?.evolve;if(!next||!SPECIES[next.to])throw Error('Essa espécie não possui evolução cadastrada.');const ratio=c.hp/Math.max(1,c.maxHp);c.species=next.to;calcStats(c);c.hp=Math.round(c.maxHp*ratio);c.moves=movesAtLevel(c.species,c.level).map(id=>({id,pp:MOVES[id].pp,maxPp:MOVES[id].pp}));}
        if(action==='learnMove'){const id=value('move');if(!SPECIES[c.species].learnset.some(x=>x.move===id)||!MOVES[id])throw Error('Ataque não disponível para a espécie.');if(!c.moves.some(m=>m.id===id)){if(c.moves.length>=4)c.moves.shift();c.moves.push({id,pp:MOVES[id].pp,maxPp:MOVES[id].pp});}}
        mark(`DSMON ${c.species}: ${action}`);
      }
      else if(action.startsWith('badge')){
        const all=['INSÍGNIA DE GRANITO',...CAMPAIGN.badges.map(x=>x.name)],id=value('badge');if(!all.includes(id))throw Error('Insígnia desconhecida.');
        if(action==='badgeAdd'&&!p().badges.includes(id))p().badges.push(id);
        if(action==='badgeRemove')p().badges=p().badges.filter(v=>v!==id);
        if(action==='badgeAll')p().badges=[...all];
        if(action==='badgeReset')p().badges=[];
        mark(`Insígnias: ${action}`);
      }
      else if(action.startsWith('bag')){
        if(['bagAdd','bagTake','bagSet','bagClear'].includes(action))setBag(action);
        else if(action==='bagAll'){for(const item of Object.keys(ITEMS))p().bag[item]=Math.min(9999,(p().bag[item]||0)+10);mark('Inventário: +10 de cada item existente.');}
        else if(action==='bagReset'){if((await ask('RESTAURAR INVENTÁRIO','Apagar itens ganhos neste slot?',['CANCELAR','CONFIRMAR']))!==1)return;p().bag={};mark('Inventário restaurado ao início.');}
      }
      else if(action==='questSet'){
        const id=value('quest'),state=value('queststate');if(id!=='memoria'&&!CAMPAIGN.quests.some(q=>q.id===id))throw Error('Missão desconhecida.');
        if(!['','active','found','done'].includes(state))throw Error('Estado inválido.');
        Story.ensure();if(state)p().story.quests[id]=state;else delete p().story.quests[id];
        mark(`Missão ${id} = ${state||'disponível'} (sem recompensas).`);
      }
      else if(action.startsWith('warp')){
        if(action==='warpBack'){
          if(!lastPosition)throw Error('Sem posição anterior nesta sessão.');
          const previous=deep(lastPosition);warp(previous.map,previous);
        }else{
          const ids={warpHome:'house',warpTown:'hometown',warpLab:'lab',warpForest:'floresta',warpRoute:'route2',warpHidden:'hollow'};
          const target=action==='warp'?value('map'):ids[action];warp(target);
        }
      }
      else if(action==='eventOn'||action==='eventOff'){
        const key=value('event');if(!eventKeys().includes(key))throw Error('Evento não cadastrado.');p().flags[key]=action==='eventOn';mark(`Evento ${key} = ${p().flags[key]}`);
      }
      else if(action==='toggleNoEncounters'){flags.noEncounters=!flags.noEncounters;notify(flags.noEncounters?'Encontros aleatórios bloqueados (temporário).':'Encontros aleatórios restaurados.');}
      else if(action==='debugCopy'){
        const report={map:p().map,x:p().x,y:p().y,tile:MAPS[p().map]?.rows[p().y]?.[p().x],money:p().money,party:p().party.map(c=>({species:c.species,level:c.level,hp:c.hp})),flags:p().flags,story:p().story};
        await navigator.clipboard.writeText(JSON.stringify(report,null,2));notify('Diagnóstico copiado.');return;
      }
      else if(action==='debugReport'){notify(`Mapa ${p().map} | posição ${p().x},${p().y} | ${p().party.length} DSMON(s)`);}
      else return;
      render();
    }catch(error){console.error('[DSMON ADMIN]',error);notify('ERRO: '+error.message);}
  }
  async function open(){
    if(!enabled()||active||!p()||Game.mode!=='overworld')return null;
    makeHost();
    try{await request('admin-edit-begin');}
    catch(error){notify(error.message);return null;}
    original=deep(p());dirty=false;lastPosition=null;logs=[];selectedParty=0;tab='overview';active=true;
    host.querySelector('.admin-slot').textContent=String(window.DSMONActiveWorldSlot||window.DSMONActiveWorldSlot||SaveSys.currentSlot?.()||'?');
    host.classList.add('open');render();Overworld.stopMovement();Input.resetControls();
    host.querySelector('[data-admin-tab="overview"]')?.focus();
    return new Promise(resolve=>{resolveOpen=resolve;});
  }
  async function runBattle(spec){
    const was=deep(p());
    try{
      if(!spec.isolated)await request('admin-edit-end');
      if(spec.heal)heal();
      if(spec.capsules && spec.isolated)p().bag.pokeball=Math.max(20,Number(p().bag.pokeball)||0);
      Overworld.stopMovement();Input.resetControls();
      const result=await Battle.start(spec.encounter);
      if(spec.isolated){
        Game.player=deep(was);Overworld.stopMovement();Input.resetControls();
        await request('admin-edit-end');
        UI.toast(`Teste encerrado (${result}). O save foi preservado.`);
      }else{
        if(result==='win' && spec.encounter.trainer && Number.isFinite(Number(spec.encounter.trainer.prize))){
          p().money=Math.min(99999999,(Number(p().money)||0)+Math.max(0,Number(spec.encounter.trainer.prize)||0));
        }
        SaveSys.toLocal();UI.toast(`Batalha encerrada (${result}). Resultados persistentes.`);
      }
      AudioBridge.sync();
    }catch(error){
      console.error('[DSMON ADMIN] Batalha:',error);
      if(spec.isolated){Game.player=deep(was);try{await request('admin-edit-end');}catch(_){}}
      UI.toast('Falha na batalha de teste; o estado anterior foi recuperado.');
    }finally{Overworld.stopMovement();Input.resetControls();}
  }
  return {enabled,open,openFromSequence,runBattle,flags};
})();
