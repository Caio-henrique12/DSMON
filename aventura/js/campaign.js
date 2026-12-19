/* DSMON — saga dos sete capítulos. Extensão de dados; não altera as telas DSMON. */
const Campaign = (() => {
  const oldObjective=Story.mainObjective;
  const oldDialog=Story.dialogFor;
  const oldVisit=Story.visit;
  const oldJournal=Story.journal;
  const allBadges=['INSÍGNIA DE GRANITO',...CAMPAIGN.badges.map(b=>b.name)];
  const questById=Object.fromEntries(CAMPAIGN.quests.map(q=>[q.id,q]));

  function state(){
    const s=Story.ensure();
    s.version=Math.max(2, Number(s.version)||1);
    s.treasures ||= {};
    s.saga ||= {};
    s.flags ||= {};
    s.rematchWins ||= {};
    s.tower ||= {round:0};
    Game.player.badges ||= [];
    return s;
  }
  const has = badge => Game.player.badges.includes(badge) || (badge === 'INSÍGNIA DE GRANITO' && Boolean(Game.player.flags.tr_mason));
  function badgeCount(){return allBadges.filter(has).length;}
  function logOnce(id,message){return Story.event('saga_'+id,message);}
  function canTravel(src,dir){
    if(dir!=='up')return null;
    const gate=CAMPAIGN.gates[src+':'+dir];
    if(!gate)return null;
    if(gate.badge&&!has(gate.badge))return gate.msg;
    if(gate.flag&&!Game.player.flags[gate.flag])return gate.msg;
    return null;
  }
  function objectives(){
    if(!Game.player.flags.tr_mason&&!has('INSÍGNIA DE GRANITO'))return oldObjective();
    for(let i=0;i<CAMPAIGN.badges.length;i++){
      const b=CAMPAIGN.badges[i];
      if(!has(b.name)){
        const route=CAMPAIGN.regions.find(r=>r.id===b.city);
        const region=(i===0?'Trilha das Variáveis e Floresta dos Algoritmos':route.name);
        return [`INSÍGNIA ${i+2}/8 — ${b.name.replace('INSÍGNIA DE ','')}`,
          `Explore ${region} e vença ${b.leader} em ${route.name}.`,
          `Nível de referência: ${b.level}.`];
      }
    }
    if(!Game.player.flags.tr_null_boss)return ['CONFRONTO COM A ORDEM NULL','Volte à Fortaleza Null, acesse o núcleo e enfrente o Arquiteto.'];
    for(let i=1;i<=5;i++) if(!Game.player.flags['tr_elite_'+i])return [i===5?'GRANDE FINAL — CAMPEÃ':'LIGA DSMON — ELITE DOS QUATRO',
      `No salão da Liga, vença o desafio ${i} de 5.`,`Conquistas: ${badgeCount()} insígnias.`];
    return ['PÓS-JOGO — ARQUIPÉLAGO DO ARQUIVO', 'Atravesse a saída norte do Planalto da Liga. Investigue os arquivos e reencontre REX.',
      'O desafio de revanche e as missões opcionais seguem disponíveis.'];
  }
  function canChallenge(tr){
    const f=tr.flag||'';
    if(f==='tr_mason'||f.startsWith('tr_gym_'))return null;
    if(f.startsWith('tr_elite_')){
      if(badgeCount()<8||!Game.player.flags.tr_null_boss)return 'A Liga está bloqueada até você conquistar as oito insígnias e deter a Ordem Null.';
      const i=Number(f.slice(-1));
      if(i>1&&!Game.player.flags['tr_elite_'+(i-1)])return `Vença antes o desafio ${i-1} da Liga.`;
    }
    return null;
  }
  function trophy(name,flag){
    if(!has(name)){
      Game.player.badges.push(name);
      Story.event('badge_'+flag,'Conquista: '+name+'.');
      SaveSys.toLocal();
      return true;
    }
    return false;
  }
  async function onVictory(tr){
    state();
    if(tr.badgeName){
      if(trophy(tr.badgeName,tr.flag)){
        Sfx.badge();
        await UI.say(`Você recebeu a ${tr.badgeName}!`);
        UI.toast(`${badgeCount()} / 8 insígnias`);
      }
    }
    if(tr.flag==='tr_null_boss'){
      logOnce('null_defeated','A Ordem Null foi derrotada. O mundo está livre da corrupção de dados.');
      await UI.sayLines(['REX: As memórias de todos estão a salvo.','ARQUITETO NULL: Passei tanto tempo tentando apagar erros que esqueci como aprender com eles.','PROFESSOR THIAGO (mensagem): As portas da Liga DSMON estão abertas!']);
    }
    if(tr.flag==='tr_elite_5'){
      logOnce('champion','Você se tornou Campeão da Liga DSMON. Começa o pós-jogo!');
      await UI.sayLines(['CAMPEÃ MAYA: O título de Campeão agora é seu!','REX: Eu vi tudo! Nunca pensei que chegaríamos tão longe desde o laboratório.','PROFESSOR THIAGO: Obrigado por proteger a memória de nosso mundo. Uma ilha foi revelada ao norte do Planalto.','A história principal terminou. A exploração e o pós-jogo continuam!']);
      UI.toast('PARABÉNS! CAMPEÃO DSMON!');
    }
  }
  async function arrival(mapId){
    const scenes={
      route2:['A Trilha das Variáveis se abre além da primeira cidade.','Seu diário registra o próximo desafio: a Floresta dos Algoritmos.','Um terminal da trilha anota: valor = 2. Variáveis podem mudar durante a execução.'],
      floresta:['As árvores escondem símbolos de código gravados nas raízes.','REX deixou rastros de treino. Há alguém observando a floresta.','As raízes se dividem como um if/else: cada condição aponta para um caminho.'],
      tunnel:['O ar dos túneis está quente. As paredes guardam mensagens antigas.','Uma voz distante avisa: a Ordem Null também está procurando alguma coisa aqui.','Uma parede pisca: try para executar; catch para lidar com erros inesperados.'],
      cryptpath:['A passagem está cheia de treinadores prontos para desafiar sua equipe.','Você encontra os primeiros sinais de uma organização que quer apagar as memórias digitais.','Um símbolo na entrada lembra: funções recebem parâmetros e podem devolver resultados.'],
      coast:['O oceano emite sinais interrompidos. Alguém precisa restaurar a comunicação.','A Ordem Null foi vista transportando arquivos roubados.','As boias luminosas marcam uma fila: o primeiro pacote enviado é o primeiro entregue (FIFO).'],
      corepath:['O núcleo está corrompido. Vigias da Ordem Null patrulham a passagem.','Continue pelo caminho e prepare sua equipe para enfrentar a fortaleza.','O painel de controle exibe um log: para corrigir bugs, comece entendendo a causa.'],
      nullbase:['REX: Chegamos ao centro da operação Null.','O Arquiteto quer apagar até as lembranças dos nossos primeiros DSMONs.','Você: Nossa equipe não vai permitir!','REX: A Null quer apagar o código, mas aprender a depurar é justamente não desistir diante do erro.'],
      league:['A Liga DSMON surge sobre o planalto.','Depois das oito insígnias, falta provar sua força diante da Elite dos Quatro.','Os retratos dos líderes representam classes: cada treinador é um objeto com sua própria estratégia.'],
      archiveisland:['PROFESSOR THIAGO (mensagem): Esta ilha guarda dados antigos que a Ordem Null tentou apagar.','Há criaturas raras, missões e desafios de Campeão esperando por você.','Arquivos antigos citam Python, JavaScript e Java: linguagens diferentes podem resolver problemas parecidos.']
    };
    if(!scenes[mapId])return;
    if(Story.event('scene_'+mapId,`Cena especial: ${MAPS[mapId].name}.`)){
      await UI.sayLines(scenes[mapId]);
    }
  }

  function dialog(npc){
    const p=Game.player,s=state(),b=badgeCount(),n=npc.id;
    if(n==='rex'){
      Story.talked(n);
      if(!p.flags.starter)return ['REX: O Professor Thiago está no laboratório. Escolha seu parceiro!'];
      if(p.flags.tr_elite_5)return ['REX: Campeão! Quem diria? Ainda preciso de uma revanche.','REX: Nos veremos no Arquipélago do Arquivo.'];
      if(p.flags.tr_null_boss)return ['REX: Você me ajudou a enfrentar NULL.','REX: A Liga é o último passo. Vamos continuar crescendo!'];
      if(b>=4)return ['REX: A Ordem Null está perto.','REX: Descobri que eles pretendem apagar os registros dos DSMONs. Não podemos deixar.'];
      if(b>=1)return ['REX: Você venceu MASON e continuou avançando!','REX: Estou explorando outras cidades para melhorar minha equipe.'];
      return oldDialog(npc);
    }
    if(n==='rex_null'){Story.talked(n);return Game.player.flags.tr_null_boss?['REX: Conseguimos! A ordem Null perdeu o controle do sistema.','Nos vemos na Liga DSMON!']:['REX: Aquele é o Arquiteto Null. Não o deixe apagar as memórias de ninguém!'];}
    if(n==='league_guard'){
      Story.talked(n);
      return p.flags.tr_elite_5?['GUARDA: Campeão, todos os portões da Liga estão abertos para você!']:
        b>=8?['GUARDA: Oito insígnias! Está pronto para enfrentar a Elite dos Quatro.']:
        [`GUARDA: Você possui ${b} de 8 insígnias. Continue sua jornada!`];
    }
    if(n.startsWith('info_')){Story.talked(n);return Game.player.flags.tr_null_boss?['PESQUISADOR: Nossa cidade pode voltar a estudar com segurança.','A memória vale mais que qualquer poder.']:[npc.dialog?.[0]||'Olá!','Toda região contém dados importantes. Converse com moradores e explore os sinais.'];}
    if(n.startsWith('guide_')){Story.talked(n);return Game.player.flags.tr_elite_5?['GUIA: Nosso Campeão voltou para nos visitar!','A aventura continua em cada lugar que você ajudou a proteger.']:npc.dialog||['Consulte seus objetivos para se orientar.'];}
    if(n.startsWith('citizen_')){
      Story.talked(n);
      return p.flags.tr_elite_5?['MORADOR: Você é o Campeão DSMON!','Sua vitória inspira novos treinadores em todas as regiões.']:
        p.flags.tr_null_boss?['MORADOR: A ameaça de Null acabou!','Graças aos treinadores, nossas memórias continuam seguras.']:
        [npc.dialog?.[0]||'Bem-vindo!',b>=4?'Estamos preocupados com os rumores sobre a Ordem Null.':npc.dialog?.[1]||'A aventura continua!'];
    }
    return oldDialog(npc);
  }
  function questStatus(q){return state().quests[q.id]||'available';}
  async function questNpc(npc){
    const q=questById[npc.id.replace(/^q_/,'')];
    if(!q)return false;
    Story.talked(npc.id);
    const s=state();
    switch(questStatus(q)){
      case 'done': await UI.sayLines([`Obrigado mais uma vez por concluir ${q.title}!`,'Seu esforço fez diferença nesta região.']);return true;
      case 'found':{
        // State recorded first; one synchronous update, immediately persisted, no double rewards.
        s.quests[q.id]='done';
        Game.player.money=(Number(Game.player.money)||0)+q.money;
        Game.player.bag[q.item]=(Game.player.bag[q.item]||0)+q.qty;
        Story.event('quest_done_'+q.id,`Missão concluída: ${q.title}. +${q.money} moedas, +${q.qty} ${ITEMS[q.item].name}.`);
        SaveSys.toLocal();
        await UI.sayLines([`Você recuperou o objeto da missão ${q.title}!`,
          `Recompensa: ${q.money} moedas e ${q.qty} ${ITEMS[q.item].name}.`]);
        UI.toast('Missão concluída!');return true;
      }
      case 'active': await UI.sayLines([`MISSÃO: ${q.title}`,q.hint,'Volte aqui quando encontrar o objeto.']);return true;
      default:{
        await UI.sayLines([`Preciso de ajuda: ${q.title}.`,q.hint]);
        if(await UI.yesNo(`Aceitar a missão ${q.title}?`)){
          s.quests[q.id]='active';
          Story.event('quest_started_'+q.id,`Nova missão: ${q.title}.`);
          SaveSys.toLocal();
          UI.toast('Missão aceita!');
        }return true;
      }
    }
  }
  async function marker(sign){
    const q=questById[sign.slice('__quest__'.length)];
    if(!q){await UI.say('Há algo escrito aqui, mas está ilegível.');return;}
    const s=state(),status=questStatus(q);
    if(status==='active'){
      s.quests[q.id]='found';
      Story.event('quest_found_'+q.id,`Objeto encontrado: ${q.title}.`);
      SaveSys.toLocal();
      await UI.sayLines([`Você encontrou o item da missão ${q.title}!`,'Retorne à pessoa que solicitou sua ajuda.']);
    }else if(status==='found')await UI.say('O objeto já foi recolhido. Volte para receber sua recompensa.');
    else if(status==='done')await UI.say('O sinal está vazio. Você já concluiu esta missão.');
    else await UI.say('Há algo escondido aqui. Um morador pode saber mais sobre isso.');
  }
  async function rematch(tr){
    const s=state(), key=tr.flag;
    if(!Game.player.flags.tr_elite_5 || !tr.badge)return false;
    if(s.rematchWins[key]){
      await UI.sayLines(['LÍDER: Nossa revanche foi emocionante!','Os ginásios continuam abertos para você treinar.']);
      return true;
    }
    if(!await UI.yesNo(`Enfrentar ${tr.name} novamente com equipe fortalecida?`))return true;
    const party=(tr.party||[]).map(([sp,lv])=>[sp,Math.min(88,Math.max(69,lv+42))]);
    const result=await Battle.start({trainer:{...tr,party,prize:0}});
    if(result==='win'){
      s.rematchWins[key]=true;
      Game.player.money+=1400;
      Story.event('gym_rematch_'+key,`Revanche vencida contra ${tr.name}.`);
      SaveSys.toLocal();
      await UI.sayLines([`${tr.name}: Você continua evoluindo como treinador.`, 'Recompensa de revanche: 1.400 moedas.']);
    }else if(result==='lose')await UI.say('Você pode tentar a revanche novamente após recuperar sua equipe.');
    return true;
  }

  async function tower(){
    const s=state();
    if(!Game.player.flags.tr_elite_5){await UI.say('GUARDIÃO: Somente Campeões podem entrar no Desafio dos Arquivos.');return null;}
    const round=s.tower.round||0;
    if(round>=5){await UI.sayLines(['GUARDIÃO: Você superou os cinco desafios do Arquivo!','Seu nome foi registrado entre os maiores Campeões.']);return null;}
    await UI.sayLines([`GUARDIÃO: Desafio ${round+1}/5.`, 'Três DSMONs desafiarão sua estratégia. A recompensa é dada apenas uma vez por etapa.']);
    if(!await UI.yesNo('Aceita o desafio agora?'))return null;
    const entries=[['python','codewisp','stackonix'],['pydra','rubyrion','stackonix'],['phyperion','scriptail','python'],['codewisp','stackonix','pydra'],['rubyrion','pydra','python']];
    const result=await Battle.start({trainer:{name:`GUARDIÃO DO ARQUIVO ${round+1}`,party:entries[round].map((sp,i)=>[sp,72+round*3+i]),prize:0}});
    if(result==='win'){
      s.tower.round++;
      const money=1800+(round*300);
      Game.player.money+=money;
      Story.event('tower_'+(round+1),`Desafio do Arquivo ${round+1}/5 concluído (+${money} moedas).`);
      SaveSys.toLocal();
      await UI.sayLines(['GUARDIÃO: Você venceu!',`Recompensa: ${money} moedas. Próximo desafio: ${s.tower.round+1}/5.`]);
    }else await UI.say('GUARDIÃO: Melhore sua estratégia e tente novamente!');
    return result;
  }

  async function treasure(sign){
    const [_id,item,qty]=sign.replace('__treasure__','').split(':');
    const s=state();
    if(s.treasures[_id]){await UI.say('O esconderijo já está vazio.');return;}
    const itemId=ITEMS[item]?item:'pokeball';
    const quantity=Math.min(20,Math.max(1,Number(qty)||1));
    s.treasures[_id]=true;
    Game.player.bag[itemId]=(Game.player.bag[itemId]||0)+quantity;
    Story.event('treasure_'+_id,`Tesouro encontrado: ${quantity} ${ITEMS[itemId].name}.`);
    SaveSys.toLocal();
    await UI.say(`Você encontrou ${quantity} ${ITEMS[itemId].name}!`);
  }
  const oldVisitProxy=mapId=>{
    const first=oldVisit(mapId);
    const isNewArea=CAMPAIGN.regions.find(r=>r.id===mapId);
    if(first && isNewArea){
      const text=isNewArea.description;
      Story.event('entered_'+mapId,`Você chegou a ${isNewArea.name}. ${text}`);
    }
    return first;
  };
  async function journal(){
    const pick=await UI.choose(['MISSÃO PRINCIPAL','MISSÕES SECUNDÁRIAS','MAPA E REGIÕES','INSÍGNIAS','HISTÓRICO','VOLTAR'],{className:'dsmon-confirm-choices',title:'OBJETIVOS'});
    if(pick===0)await UI.sayLines(objectives());
    if(pick===1){
      const qs=CAMPAIGN.quests.filter(q=>state().quests[q.id]);
      if(!qs.length)await UI.sayLines(['Nenhuma missão adicional iniciada.','Converse com moradores de cidades novas.','O Chip Perdido continua disponível na Vila do Código.']);
      else{
        for(const q of qs){
          const st=questStatus(q);
          await UI.say(`${q.title} — ${st==='done'?'CONCLUÍDA':st==='found'?'DEVOLVA O OBJETO':q.hint}`);
        }
      }
      await UI.say(Story.status());
    }
    if(pick===2){
      const visited=CAMPAIGN.regions.filter(r=>state().visited[r.id]);
      await UI.sayLines([`Áreas novas visitadas: ${visited.length}/${CAMPAIGN.regions.length}.`,
        visited.length?visited.slice(-4).map(r=>r.name).join(' → '):'Explore ao norte da Cidade do Sistema após sua primeira insígnia.']);
    }
    if(pick===3)await UI.sayLines([`INSÍGNIAS: ${badgeCount()}/8`,...(Game.player.badges.length?Game.player.badges:['Nenhuma insígnia conquistada.'])]);
    if(pick===4)await UI.sayLines(state().history.slice(-7).length?state().history.slice(-7):['Sua aventura está apenas começando.']);
  }
  Story.mainObjective=objectives;
  Story.dialogFor=dialog;
  Story.visit=oldVisitProxy;
  Story.journal=journal;
  return {state,canTravel,canChallenge,onVictory,questNpc,marker,treasure,rematch,tower,arrival,badgeCount,objectives,questById};
})();
