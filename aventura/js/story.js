/* DSMON — Etapa 1: memória narrativa persistente.
 * Guarda fatos no worldState do slot atual. Não altera quiz, combate ou espécies.
 * Os flags legados permanecem a fonte de verdade para eventos já concluídos.
 */
const Story = (() => {
  const BADGE = 'INSÍGNIA DE GRANITO';
  const LIMIT = 45;
  const QUESTS = {
    memoria: {
      title: 'O CHIP PERDIDO',
      hint: 'Procure o chip perto da placa antiga na Rota dos Bytes.',
    },
  };

  function ensure() {
    const p = Game.player;
    if (!p) return null;
    if (!p.flags || typeof p.flags !== 'object') p.flags = {};
    // Em saves antigos a equipe pode ter sido recebida sem sincronizar a flag.
    // Reconciliar somente quando já existe um DSMON válido, sem criar outro.
    const partner=Array.isArray(p.party) && p.party.find(c=>c && typeof SPECIES==='object' && SPECIES[c.species]);
    if(partner) {
      p.flags.starter=true;
      if(!p.flags.starter_id || !SPECIES[p.flags.starter_id])p.flags.starter_id=partner.species;
    }
    if (!p.bag || typeof p.bag !== 'object') p.bag = {};
    if (!Array.isArray(p.badges)) p.badges = [];
    const s = p.story && typeof p.story === 'object' ? p.story : (p.story = {});
    s.version = Math.max(2, Number(s.version) || 1);
    if (!s.talked || typeof s.talked !== 'object') s.talked = {};
    if (!s.events || typeof s.events !== 'object') s.events = {};
    if (!s.visited || typeof s.visited !== 'object') s.visited = {};
    if (!s.quests || typeof s.quests !== 'object') s.quests = {};
    if (!Array.isArray(s.history)) s.history = [];
    // Migração de textos do diário de saves antigos; sem trocar IDs/flags.
    if(!s.profThiagoTextMigrated){
      s.history=s.history.map(line=>typeof line==='string'
        ?line.replace(/laboratório (?:da )?MAPLE/gi,'laboratório do Professor Thiago')
          .replace(/(?:a |da |à )?professora MAPLE/gi,'o Professor Thiago')
          .replace(/MAPLE/gi,'Professor Thiago')
        :line);
      s.profThiagoTextMigrated=true;
    }
    // Executar migração SOMENTE uma vez por slot carregado. Não antecipar
    // novos eventos: isso impediria o registro/log da conquista atual.
    if (!s.legacyHydrated) {
      if (p.flags.sent_off) s.events.mom_intro = true;
      if (p.flags.starter) s.events.starter_chosen = true;
      if (p.flags.rex_gone) s.events.rival_first_battle = true;
      if (p.flags.tr_mason || p.badges.includes(BADGE)) s.events.first_badge = true;
      for (const k of ['tr_cal', 'tr_mira', 'tr_rocco', 'tr_rex']) {
        if (p.flags[k]) s.events[k] = true;
      }
      s.legacyHydrated = true;
    }
    return s;
  }
  function log(message) {
    const s = ensure();
    if (!s) return;
    if (s.history.at(-1) !== message) s.history.push(message);
    if (s.history.length > LIMIT) s.history.splice(0, s.history.length - LIMIT);
  }
  function event(id, text) {
    const s = ensure();
    if (!s || s.events[id]) return false;
    s.events[id] = true;
    if (text) log(text);
    SaveSys.toLocal();
    return true;
  }
  function visit(mapId) {
    const s = ensure();
    if (!s || s.visited[mapId]) return false;
    s.visited[mapId] = true;
    if (MAPS[mapId]) log(`Local descoberto: ${MAPS[mapId].name}.`);
    SaveSys.toLocal();
    return true;
  }
  function talked(id) {
    const s = ensure();
    const previous = Math.max(0, Number(s.talked[id]) || 0);
    s.talked[id] = previous + 1;
    SaveSys.toLocal();
    return previous;
  }
  function hasStarter() {
    const p=Game.player;
    return Boolean(p.flags?.starter || (Array.isArray(p.party) && p.party.some(c=>SPECIES[c?.species])));
  }
  function hasBadge() {
    return Boolean(Game.player.flags.tr_mason || Game.player.badges.includes(BADGE));
  }
  // Saves anteriores não continham um contador de capturas; a equipe e o
  // armazenamento dão uma aproximação segura para a orientação inicial.
  function introductoryCaptures() {
    const p=Game.player;
    if(!p)return 0;
    const roster=(Array.isArray(p.party)?p.party.length:0)+(Array.isArray(p.vault)?p.vault.length:0);
    const fromRoster=Math.max(0,roster-(p.flags?.starter?1:0));
    const recorded=Math.max(0,Math.floor(Number(p.story?.introCaptures)||0));
    return Math.max(fromRoster,recorded);
  }
  function chapter() {
    const f = Game.player.flags;
    if (!f.sent_off) return 0;
    if (!hasStarter()) return 1;
    if (!f.rex_gone) return 2;
    if (!hasBadge()) return 3;
    return 4;
  }
  function mainObjective() {
    switch (chapter()) {
      case 0: return ['UM NOVO COMEÇO', 'Desça a escada e converse com sua mãe.'];
      case 1: return ['UM PARCEIRO DSMON', 'Procure o Professor Thiago no laboratório, ao sul da Vila do Código.'];
      case 2: return ['PRIMEIRO DUELO', 'Conclua o desafio do REX no laboratório.'];
      case 3: {
        const caught=introductoryCaptures();
        if (caught < 2) return ['PRIMEIRAS CAPTURAS',
          `Capture 2 DSMONs selvagens na Rota dos Bytes (${caught}/2).`];
        return ['A PRIMEIRA INSÍGNIA',
          'Atravesse a Rota dos Bytes e vença MASON no ginásio da Cidade do Sistema.'];
      }
      default: return ['CAPÍTULO 1 CONCLUÍDO', 'Você conquistou a Insígnia de Granito! Explore os locais existentes e complete as missões opcionais.'];
    }
  }
  function status() {
    const s = ensure();
    const m = s.quests.memoria;
    if (m === 'done') return 'O CHIP PERDIDO — Concluída';
    if (m === 'found') return 'O CHIP PERDIDO — Entregue o chip ao pesquisador na Vila do Código';
    if (m === 'active') return `O CHIP PERDIDO — ${QUESTS.memoria.hint}`;
    return 'O CHIP PERDIDO — Converse com o pesquisador na Vila do Código';
  }
  async function journal() {
    const [name, objective] = mainObjective();
    const s = ensure();
    const option = await UI.choose(['OBJETIVO ATUAL', 'MISSÕES', 'HISTÓRICO', 'VOLTAR'], {className:'dsmon-confirm-choices',title:'OBJETIVOS'});
    if (option === 0) await UI.sayLines([`MISSÃO PRINCIPAL: ${name}`, objective]);
    if (option === 1) await UI.sayLines([status(), 'As missões concluídas ficam registradas neste slot de save.']);
    if (option === 2) await UI.sayLines(s.history.length ? s.history.slice(-5) : ['Sua jornada está começando.']);
  }
  async function researcher() {
    const s = ensure();
    // Migração de save inconsistente: recompensa já registrada prevalece.
    if(s.events.side_memory_done && s.quests.memoria!=='done')s.quests.memoria='done';
    const previous = talked('hv2');
    if (!hasStarter()) {
      await UI.sayLines(previous === 0
        ? ['PESQUISADOR NILO: Sou NILO, colecionador de artefatos digitais.', 'Antes de explorar a rota, escolha seu DSMON com o Professor Thiago!']
        : ['NILO: O Professor Thiago está no laboratório ao sul.', 'Volte quando tiver seu companheiro. Tenho um trabalho para você.']);
      return;
    }
    if (s.quests.memoria === 'done') {
      await UI.sayLines(hasBadge()
        ? ['NILO: O chip que você recuperou ajudou toda a vila!', 'E você ainda conquistou a Insígnia de Granito. Que jornada!']
        : ['NILO: O chip está funcionando! Obrigado por salvá-lo.', 'Não esqueça de visitar o ginásio da Cidade do Sistema.']);
      return;
    }
    if (s.quests.memoria === 'found') {
      await UI.sayLines(['NILO: Você encontrou o CHIP DE MEMÓRIA! Era exatamente o que eu procurava.', 'NILO: Tome duas POÇÕES e 150 moedas como agradecimento!']);
      s.quests.memoria = 'done';
      Game.player.bag.potion = (Game.player.bag.potion || 0) + 2;
      Game.player.money += 150;
      event('side_memory_done', 'Missão concluída: O Chip Perdido (+2 Poções, +150 moedas).');
      UI.toast('Missão concluída! +2 Poções, +150 moedas');
      return;
    }
    if (s.quests.memoria === 'active') {
      await UI.sayLines(['NILO: Ainda procuro aquele chip.', 'Ele caiu perto de uma placa antiga na Rota dos Bytes.', 'Interaja com a placa diferente para recuperá-lo.']);
      return;
    }
    await UI.sayLines(['NILO: Meu CHIP DE MEMÓRIA caiu na Rota dos Bytes.', 'NILO: Sem ele, não consigo recuperar os registros do laboratório.', 'Você poderia procurá-lo? Há uma placa antiga perto do caminho.']);
    const accepted = await UI.yesNo('Aceitar a missão O CHIP PERDIDO?');
    if (accepted) {
      s.quests.memoria = 'active';
      log('Missão iniciada: O Chip Perdido.');
      SaveSys.toLocal();
      UI.toast('Nova missão: O Chip Perdido');
    } else await UI.say('NILO: Tudo bem. Volte quando puder ajudar!');
  }
  async function memoryMarker() {
    const s = ensure();
    if (s.quests.memoria === 'done') {
      await UI.say('A placa antiga está vazia. O chip já foi devolvido.');
    } else if (s.quests.memoria === 'found') {
      await UI.say('Uma abertura na placa mostra onde o chip estava escondido.');
    } else if (s.quests.memoria === 'active') {
      await UI.sayLines(['Você encontrou um CHIP DE MEMÓRIA escondido atrás da placa!', 'Leve-o de volta para NILO, na Vila do Código.']);
      s.quests.memoria = 'found';
      log('Chip de Memória encontrado na Rota dos Bytes.');
      SaveSys.toLocal();
      UI.toast('Objeto da missão encontrado!');
    } else {
      await UI.say('Uma placa antiga está solta. Há um encaixe estranho atrás dela.');
    }
  }
  function dialogFor(npc) {
    const f = Game.player.flags;
    const has = hasBadge();
    const n = npc.id;
    const times = talked(n);
    if (n === 'rex') {
      if (!hasStarter()) return times === 0
        ? ['REX: Até que enfim apareceu! Professor Thiago disse que teremos parceiros hoje.', 'REX: Vou escolher o mais forte e vencer você na primeira batalha!']
        : ['REX: O Professor Thiago está esperando. Vai escolher seu DSMON ou não?', 'REX: Estou treinando a paciência... e falhando.'];
      if (has) return ['REX: Você derrotou MASON?! Eu também estou treinando.', 'REX: Nosso próximo duelo será muito diferente.'];
      return ['REX: Já escolhemos nossos parceiros. Agora é hora de treinar!', 'REX: Encontre-me em outra etapa da jornada.'];
    }
    if (n === 'aunt') return has
      ? ['TIA DO REX: REX soube da sua insígnia. Desde então, não para de praticar!', 'TIA DO REX: Rivalidade pode ser uma grande amizade.']
      : f.rex_gone
        ? ['TIA DO REX: REX voltou contando sobre uma batalha no laboratório.', 'TIA DO REX: Ele fala em revanche o tempo todo!']
        : ['TIA DO REX: REX foi cedo para o laboratório do Professor Thiago.', 'TIA DO REX: Ele está ansioso para escolher seu primeiro DSMON.'];
    if (n === 'hv1') return !hasStarter()
      ? ['MORADOR: Sem um DSMON não dá para entrar na grama alta.', 'MORADOR: Fale com o Professor Thiago!']
      : has
        ? ['MORADOR: A vila está comentando sua vitória no ginásio!', 'MORADOR: Sua primeira insígnia já virou notícia.']
        : ['MORADOR: A Rota dos Bytes tem DSMONs selvagens.', 'MORADOR: Enfraqueça um deles antes de tentar capturar!'];
    if (n === 'sv1') return has
      ? ['MORADORA: Parabéns por vencer MASON!', 'MORADORA: Você superou o desafio das pedras.']
      : ['MORADORA: A equipe do MASON é resistente.', 'MORADORA: Cure sua equipe no Centro DSMON antes do duelo.'];
    if (n === 'sv2') return has
      ? ['MORADOR: A Insígnia de Granito combina com você!', 'MORADOR: O Centro DSMON continua à disposição.']
      : ['MORADOR: A enfermeira cura toda a sua equipe gratuitamente.', 'MORADOR: Aproveite antes de desafiar MASON.'];
    return Array.isArray(npc.dialog) ? npc.dialog : ['Olá! Boa aventura!'];
  }
  function badgeEarned() {
    event('first_badge', 'Insígnia de Granito conquistada. Capítulo 1 concluído.');
    UI.toast('Capítulo 1 concluído! Veja seus OBJETIVOS.');
  }
  return {ensure, visit, talked, event, mainObjective, journal, researcher, memoryMarker, dialogFor, badgeEarned, status, chapter, introductoryCaptures};
})();
