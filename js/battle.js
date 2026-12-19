/* =========================================================
   DSMON - JOGO INTEGRADO (EVOLUÇÃO CONTÍNUA + RESULTADOS)
   Nível 1 -> Nível 2 -> Nível 3 (Máximo)
   ========================================================= */
(() => {
  const gameRoot = document.getElementById("dsmonGame");
  if (!gameRoot) return;

  const charScreen = document.getElementById("screen-chars");
  const arenaScreen = document.getElementById("screen-arena");
  const battleScreen = document.getElementById("screen-battle");
  const charCards = document.getElementById("char-cards");
  const arenaCards = document.getElementById("arena-cards");
  const charHint = document.getElementById("char-hint");
  const btnToArena = document.getElementById("btn-to-arena");
  const btnToBattle = document.getElementById("btn-to-battle");
  const btnExplore = document.getElementById("btn-explore");
  const btnBackChars = document.getElementById("btn-back-chars");
  const btnBackMenu = document.getElementById("btn-back-menu");
  const btnExitBattle = document.getElementById("btn-exit-battle");
  const btnAgain = document.getElementById("btn-again");
  const btnSelectOther = document.getElementById("btn-select-other");
  const btnResultMenu = document.getElementById("btn-result-menu");

  const playerName = document.getElementById("hp-name");
  const playerLevel = document.getElementById("hp-lv");
  const playerHpFill = document.getElementById("hp-fill");
  const playerHpVal = document.getElementById("hp-val");
  const playerExp = document.getElementById("hp-exp");
  const enemyName = document.getElementById("he-name");
  const enemyLevel = document.getElementById("he-lv");
  const enemyHpFill = document.getElementById("he-fill");
  const enemyHpVal = document.getElementById("he-val");
  const enemyExp = document.getElementById("he-exp");
  const playerSprite = document.getElementById("ps");
  const enemySprite = document.getElementById("es");
  const playerWrap = document.getElementById("pw");
  const enemyWrap = document.getElementById("ew");
  const battleLog = document.getElementById("blog");
  const matchup = document.getElementById("matchup");
  const turnIndicator = document.getElementById("turn-ind");
  const skillsBox = document.getElementById("bskills");
  const arenaBg = document.getElementById("arena-bg");
  const arenaVideo = document.getElementById("arena-video");
  const evoPopup = document.getElementById("evo-popup");
  const evoBefore = document.getElementById("evo-before");
  const evoAfter = document.getElementById("evo-after");
  const evoDesc = document.getElementById("evo-desc");
  const evoBeforeName = document.getElementById("evo-before-name");
  const evoAfterName = document.getElementById("evo-after-name");
  const evoLevelLine = document.getElementById("evo-level-line");
  const evoUpgrades = document.getElementById("evo-upgrades");
  const evoOk = document.getElementById("btn-evo-ok");
  const resultPopup = document.getElementById("result-ol");
  const resultIcon = document.getElementById("res-em");
  const resultTitle = document.getElementById("res-title");
  const resultSub = document.getElementById("res-sub");
  const resultStats = document.getElementById("res-stats");
  const resultTime = document.getElementById("res-time");
  const resultVictories = document.getElementById("res-victories");
  const resultLevel = document.getElementById("res-level");
  const resultFormName = document.getElementById("res-form-name");
  const resultKicker = document.getElementById("res-kicker");

  const ELEMENTS = window.DSMONElements;
  const TYPE_LABEL = {...Object.fromEntries(ELEMENTS.ORDER.map(t => [t,ELEMENTS.INFO[t].name])), electric:"ELÉTRICO",water:"ÁGUA"};
  const TYPE_ICON = Object.fromEntries(ELEMENTS.ORDER.map(t => [t,ELEMENTS.INFO[t].icon]));
  function typeBadge(creature){
    const t=ELEMENTS.typeOf(creature),info=ELEMENTS.INFO[t];
    return info?`${info.icon} ${info.name}`:'TIPO NEUTRO';
  }
  let fxTimer=null;
  function showElementalFx(attackResult,attacker,skill){
    const el=document.getElementById('elemental-battle-feedback');
    if(!el)return;
    clearTimeout(fxTimer);
    el.classList.remove('show','strong','weak');
    const m=attackResult?.hit?attackResult.type:1;
    if(m===1){el.textContent='';return;}
    const t=ELEMENTS.moveType(skill,attacker);
    el.textContent=`${ELEMENTS.INFO[t]?.icon||'✦'} ${ELEMENTS.feedback(m)}`;
    el.classList.add(m>1?'strong':'weak');
    void el.offsetWidth;el.classList.add('show');
    fxTimer=setTimeout(()=>el.classList.remove('show'),1250);
  }


  /* =========================================================
     CONFIGURAÇÃO DAS CRIATURAS (3 ESTÁGIOS CADA)
     ========================================================= */
  const creatures = [
    {
      id: "python",
      type: "dragon",
      description: "Ágil e imprevisível. Ataca com pulsos de código e descargas rápidas.",
      baseHp: 102,
      baseAttack: 15,
      skills: [
        { name: "Byte Shock", power: 13, type: "dragon", pp: 12 },
        { name: "Loop Strike", power: 11, type: "dragon", pp: 12 },
        { name: "Syntax Rush", power: 17, type: "dragon", pp: 6 },
        { name: "Debug Pulse", power: 9, type: "dragon", heal: 9, pp: 5 }
      ],
      stages: [
        { // NÍVEL 1
          name: "PYTHOS",
          image: "assets/dsmons/Pythos/idle/PythosShowdown.gif",
          animations: { idle: "assets/dsmons/Pythos/idle/PythosShowdown.gif", attack: "assets/dsmons/Pythos/idle/PythosShowdown.gif" }
        },
        { // NÍVEL 2
          name: "PYTHON",
          image: "assets/dsmons/Python/idle/PythonShowdown.gif",
          animations: { idle: "assets/dsmons/Python/idle/PythonShowdown.gif", attack: "assets/dsmons/Python/attack/PythonAttack.gif" }
        },
        { // NÍVEL 3 (MÁXIMO)
          name: "PYDRA",
          image: "assets/dsmons/Pydra/idle/PydraShowdown.gif",
          animations: { idle: "assets/dsmons/Pydra/idle/PydraShowdown.gif", attack: "assets/dsmons/Pydra/attack/PydraAttack.gif" }
        }
      ]
    },
    {
      id: "phavion",
      type: "flying",
      description: "Poder bruto e energia intensa. Inicia como um pequeno pássaro de código.",
      baseHp: 108,
      baseAttack: 16,
      skills: [
        { name: "Gem Flame", power: 13, type: "flying", pp: 12 },
        { name: "Crimson Cut", power: 12, type: "flying", pp: 10 },
        { name: "Rails Burst", power: 18, type: "flying", pp: 6 },
        { name: "Hot Fix", power: 9, type: "flying", heal: 10, pp: 5 }
      ],
      stages: [
        { // NÍVEL 1
          name: "PHPLUME",
          image: "assets/dsmons/Phplume/idle/PhplumeShowdown.gif",
          animations: { idle: "assets/dsmons/Phplume/idle/PhplumeShowdown.gif", attack: "assets/dsmons/Phplume/attack/PhplumeAttack.gif" }
        },
        { // NÍVEL 2
          name: "PHAVION",
          image: "assets/dsmons/Phavion/idle/PhavionShowdown.gif",
          animations: { idle: "assets/dsmons/Phavion/idle/PhavionShowdown.gif", attack: "assets/dsmons/Phavion/attack/PhavionAttack.gif" }
        },
        { // NÍVEL 3 (MÁXIMO)
          name: "PHYPERION",
          image: "assets/dsmons/Phyperion/idle/PhyperionShowdown.gif",
          animations: { idle: "assets/dsmons/Phyperion/idle/PhyperionShowdown.gif", attack: "assets/dsmons/Phyperion/attack/PhyperionAttack.gif" }
        }
      ]
    },
    {
      id: "javaffe",
      type: "ghost",
      description: "Resistente e equilibrado. Controla água e aguenta batalhas longas.",
      baseHp: 118,
      baseAttack: 14,
      skills: [
        { name: "Aqua Query", power: 12, type: "ghost", pp: 14 },
        { name: "Wave Select", power: 10, type: "ghost", pp: 12 },
        { name: "Ocean Backup", power: 15, type: "ghost", pp: 7 },
        { name: "Restore Data", power: 8, type: "ghost", heal: 12, pp: 5 }
      ],
      stages: [
        { // NÍVEL 1
          name: "JAVAFFE",
          image: "assets/dsmons/Javaffe/idle/Javaffe_Showdown.gif",
          animations: { idle: "assets/dsmons/Javaffe/idle/Javaffe_Showdown.gif", attack: "assets/dsmons/Javaffe/attack/Javaffe_Attack.gif" }
        },
        { // NÍVEL 2
          name: "JAVAFFE",
          image: "assets/dsmons/Javaffe/idle/Javaffe_Showdown.gif",
          animations: { idle: "assets/dsmons/Javaffe/idle/Javaffe_Showdown.gif", attack: "assets/dsmons/Javaffe/attack/Javaffe_Attack.gif" }
        },
        { // NÍVEL 3
          name: "JAVAFFE",
          image: "assets/dsmons/Javaffe/idle/Javaffe_Showdown.gif",
          animations: { idle: "assets/dsmons/Javaffe/idle/Javaffe_Showdown.gif", attack: "assets/dsmons/Javaffe/attack/Javaffe_Attack.gif" }
        }
      ]
    },
    {
      id: "scriptail",
      type: "fire",
      description: "Felino de fogo feito de JavaScript puro. Evolui queimando bugs.",
      baseHp: 108,
      baseAttack: 17,
      skills: [
        { name: "Script Blaze", power: 14, type: "fire", pp: 12 },
        { name: "Runtime Claw", power: 12, type: "fire", pp: 10 },
        { name: "Inferno Loop", power: 18, type: "fire", pp: 6 },
        { name: "Hot Reload", power: 8, type: "fire", heal: 9, pp: 5 }
      ],
      stages: [
        { // NÍVEL 1
          name: "CODEWISP",
          image: "assets/dsmons/Codeswisp/idle/Codeswisp_showdown.gif",
          animations: { idle: "assets/dsmons/Codeswisp/idle/Codeswisp_showdown.gif", attack: "assets/dsmons/Codeswisp/attack/CodeswispAttack.gif" }
        },
        { // NÍVEL 2
         name: "SCRIPTAIL",
          image: "assets/dsmons/Scriptail/idle/ScriptailShowdown.gif",
          animations: { idle: "assets/dsmons/Scriptail/idle/ScriptailShowdown.gif", attack: "assets/dsmons/Scriptail/attack/ScripTailAttack.gif" }

	},
       
{ // NÍVEL 3
          name: "STACKONIX",
          image: "assets/dsmons/Stackonix/idle/StackonixShowdown.gif",
          animations: { idle: "assets/dsmons/Stackonix/idle/StackonixShowdown.gif", attack: "assets/dsmons/Stackonix/attack/StackonixAttack.gif" }
        },
      ]
    },
    {
      id: "ruby",
      type: "crystal",
      description: "Nasce como um cristal ardente, evoluindo para uma fera rubi indomável.",
      baseHp: 110,
      baseAttack: 16,
      skills: [
        { name: "Ruby Gem", power: 14, type: "crystal", pp: 12 },
        { name: "Crystal Claw", power: 12, type: "crystal", pp: 10 },
        { name: "Inferno Loop", power: 18, type: "fire", pp: 6 },
        { name: "Hot Reload", power: 8, type: "fire", heal: 9, pp: 5 }
      ],
      stages: [
        { // NÍVEL 1
          name: "RUBYNX",
          image: "assets/dsmons/Rubynx/idle/RubynxShowdown.gif",
          animations: { idle: "assets/dsmons/Rubynx/idle/RubynxShowdown.gif", attack: "assets/dsmons/Rubynx/attack/RubynxAttack.gif" }
        },
        { // NÍVEL 2
          name: "RUBYXEL",
          image: "assets/dsmons/Rubyxel/idle/RubyxelShowdown.gif",
          animations: { idle: "assets/dsmons/Rubyxel/idle/RubyxelShowdown.gif", attack: "assets/dsmons/Rubyxel/attack/RubyxelAttack.gif" }
        },
        { // NÍVEL 3 (MÁXIMO)
          name: "RUBYRION MAX",
          image: "assets/dsmons/Rubyrion/idle/RubyrionShowdown.gif",
          animations: { idle: "assets/dsmons/Rubyrion/idle/RubyrionShowdown.gif", attack: "assets/dsmons/Rubyrion/attack/RubyrionAttack.gif" }
        }
      ]
    }
  ];

  const arenas = [
    { id: "fire", name: "TERRA DOS ERROS FATAIS", icon: "🌋", type: "fire", description: "Cenário vulcânico.", media: "assets/imagens/Terra_Erros_Fatais.gif", mediaType: "image" },
    { id: "water", name: "PARAÍSO DOLPHIN", icon: "🌊", type: "water", description: "Cenário costeiro.", media: "assets/imagens/Paraiso_Dolphin.gif", mediaType: "image" },
    { id: "electric", name: "RAÍZES DIGITAIS", icon: "🌩️", type: "electric", description: "Cenário digital.", media: "assets/imagens/Raizes_Digitais.mp4", mediaType: "video" }
  ];

  const activeSave = getActiveSaveData();

  const state = {
    selectedCreature: null,
    selectedArena: null,
    player: null,
    enemy: null,
    playerTurn: true,
    battleEnded: false,
    victories: activeSave ? Number(activeSave.victories || 0) : 0,
    battleStartedAt: 0,
    lastSurvivalMs: 0,
    lastResultType: "",
    worldEncounter: null,
    captureBusy: false,
    captureRecorded: false,
    captureAttemptId: 0,
    worldBalls: 0,
    worldCapsules: {pokeball:0,greatball:0},
    worldEnemyTeam: [],
    worldEnemyIdx: 0,
    worldPlayerTeam: [],
    worldPlayerIdx: 0,
    battleSequence: 0,
    battleLocked: false,
    switchForced: false
  };

  /* Helper para pegar o estágio da criatura de forma segura */
  function getStageData(creature, level) {
    const idx = Math.min(level - 1, creature.stages.length - 1);
    return creature.stages[idx];
  }

  function getSavedStats() {
    const save = getActiveSaveData();
    return save?.creatureStats && typeof save.creatureStats === "object"
      ? save.creatureStats
      : {};
  }

  function saveCreatureProgress(creatureId, level, maxHp, attack, wins = null) {
    updateActiveSave((save) => {
      save.creatureStats = save.creatureStats || {};
      const old = save.creatureStats[creatureId] || {};
      save.creatureStats[creatureId] = {
        level,
        maxHp,
        attack,
        wins: wins === null ? (Number(old.wins) || 0) : Math.max(0, Number(wins) || 0)
      };
      save.victories = state.victories;
    });
  }

  function saveVictoryProgress() {
    updateActiveSave((save) => {
      save.victories = state.victories;
    });
  }

  function setGameStep(target) {
    [charScreen, arenaScreen, battleScreen].forEach((screen) => screen.classList.remove("active"));
    target.classList.add("active");
    gameRoot.scrollTop = 0;
  }

  function playUi(sound = "click") {
    if (typeof unlockAudio === "function") unlockAudio();
    if (typeof playSound === "function") playSound(sound);
  }

  // =========================================================
  // RESULTADOS / SOBREVIVÊNCIA
  // =========================================================
  function formatSurvivalTime(ms) {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  const EVOLUTION_REQUIREMENTS = {
    1: 3,
    2: 7,
    3: Infinity
  };

  function getCreatureProgress(creatureId) {
    const saved = getSavedStats()[creatureId] || {};
    const level = Math.max(1, Math.min(3, Number(saved.level) || 1));
    let wins = Number(saved.wins);

    if (!Number.isFinite(wins)) {
      // Saves antigos não tinham contador de vitórias por criatura.
      // Mantém o progresso existente e continua a partir do estágio salvo.
      wins = level >= 3 ? 7 : level === 2 ? 3 : 0;
    }

    return { level, wins };
  }

  function getEvolutionRequirement(level) {
    return EVOLUTION_REQUIREMENTS[level] ?? Infinity;
  }

  function showArenaSelection(message = "Escolha a arena da próxima batalha.") {
    if (!state.selectedCreature) return;

    evoPopup.classList.remove("open");
    resultPopup.classList.remove("open");
    arenaCards.querySelectorAll(".dsmon-card").forEach((card) => card.classList.remove("selected"));
    state.selectedArena = null;
    btnToBattle.disabled = true;

    charHint.textContent = message;
    setGameStep(arenaScreen);
  }

  function renderCreatureCards() {
    charCards.innerHTML = "";
    const savedStats = getSavedStats();

    creatures.forEach((creature) => {
      const saved = savedStats[creature.id];
      const level = saved ? saved.level : 1;
      const stage = getStageData(creature, level);
      
      const levelLabel = level === 3 ? "MÁXIMO" : `NÍVEL ${level}`;
      const profile=window.DSMONProgression.familyBase(creature.baseHp,creature.baseAttack);
      const currentHp=window.DSMONProgression.maxHp(window.DSMONProgression.classicLevel(level),profile.hp);
      const currentAttack=window.DSMONProgression.stat(window.DSMONProgression.classicLevel(level),profile.atk);
      const progress = getCreatureProgress(creature.id);
      const nextReq = getEvolutionRequirement(level);
      const evolutionLabel = level >= 3 ? "MAX" : `${Math.min(progress.wins, nextReq)}/${nextReq}`;
      const cardNumber = String(creatures.indexOf(creature) + 1).padStart(2, "0");
      const modifiers = window.DSMONCombatBalance.bonus(window.dsmonQuiz?.getModifiers());

      const card = document.createElement("button");
      card.type = "button";
      card.className = "dsmon-card dsmon-creature-card";
      card.dataset.creature = creature.id;
      card.innerHTML = `
        <div class="dsmon-card-topline">
          <span class="dsmon-card-brand">DSMON <span class="dsmon-card-index">#${cardNumber}</span></span>
          <span class="dsmon-card-level">${levelLabel}</span>
        </div>
        <div class="dsmon-card-sprite-frame">
          <span class="dsmon-card-scanline"></span>
          <img class="dsmon-card-sprite" src="${stage.animations?.idle || stage.image}" alt="${stage.name}" draggable="false">
        </div>
        <div class="dsmon-card-info">
          <h3>${stage.name}</h3>
          <span class="dsmon-type ${creature.type}">${TYPE_ICON[creature.type]} ${TYPE_LABEL[creature.type]}</span>
          <p>${creature.description}</p>
        </div>
        <div class="dsmon-card-stats">
          <span><b>HP</b>${Math.max(1, currentHp + modifiers.hp)}</span>
          <span><b>ATK</b>${Math.max(1, currentAttack + modifiers.attack)}</span>
          <span><b>EVOL.</b>${evolutionLabel}</span>
        </div>
      `;
      card.addEventListener("pointerenter", () => playUi("hover"));
      card.addEventListener("click", () => selectCreature(creature.id));
      charCards.appendChild(card);
    });
  }

  function selectCreature(id) {
    state.selectedCreature = creatures.find((c) => c.id === id) || null;
    if (btnExplore) btnExplore.disabled = !state.selectedCreature;
    charCards.querySelectorAll(".dsmon-card").forEach((card) => {
      card.classList.toggle("selected", card.dataset.creature === id);
    });
    if (state.selectedCreature) {
      const saved = getSavedStats()[id];
      const level = saved ? saved.level : 1;
      const stage = getStageData(state.selectedCreature, level);

      let levelText = level === 3 ? "MÁXIMO" : level;
      const progress = getCreatureProgress(id);
      const requirement = getEvolutionRequirement(level);
      const progressText = level >= 3 ? "forma máxima" : `${progress.wins}/${requirement} vitórias para evoluir`;
      charHint.textContent = `${stage.name} escolhido • Tipo ${TYPE_LABEL[state.selectedCreature.type]} • Nível ${levelText} • ${progressText}`;
      btnToArena.disabled = false;
      playUi();
    }
  }

  function renderArenaCards() {
    arenaCards.innerHTML = "";
    arenas.forEach((arena) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "dsmon-card dsmon-arena-card";
      card.dataset.arena = arena.id;
      const arenaPreview = `<div class="dsmon-biome-preview" data-biome="${window.DSMONBiome.forArena(arena.type)}" aria-label="${arena.name}"><span>⌁  01 10 11</span><i></i><b></b></div>`;

      card.innerHTML = `
        <div class="dsmon-arena-preview-wrap">${arenaPreview}</div>
        <div class="dsmon-arena-icon">${arena.icon}</div>
        <h3>${arena.name}</h3>
        <p>${arena.description}</p>
        <span class="dsmon-type ${arena.type}">${TYPE_LABEL[arena.type]}</span>
      `;
      card.addEventListener("pointerenter", () => playUi("hover"));
      card.addEventListener("click", () => selectArena(arena.id));
      arenaCards.appendChild(card);
    });
  }

  function selectArena(id) {
    state.selectedArena = arenas.find((a) => a.id === id) || null;
    arenaCards.querySelectorAll(".dsmon-card").forEach((card) => {
      card.classList.toggle("selected", card.dataset.arena === id);
    });
    btnToBattle.disabled = !state.selectedArena;
    playUi();
  }

  function cloneFighter(creature, levelOverride = null) {
    const saved = getSavedStats()[creature.id];
    const level = levelOverride !== null
      ? Math.max(1, Math.min(3, Number(levelOverride) || 1))
      : (saved ? Math.max(1, Math.min(3, Number(saved.level) || 1)) : 1);
    const stage = getStageData(creature, level);

    const profile=window.DSMONProgression.familyBase(creature.baseHp,creature.baseAttack);
    const effectiveLevel=window.DSMONProgression.classicLevel(level);
    const maxHp=window.DSMONProgression.maxHp(effectiveLevel,profile.hp);
    const attack=window.DSMONProgression.stat(effectiveLevel,profile.atk);

    let expVisual = 0;
    if (level === 2) expVisual = 50;
    if (level === 3) expVisual = 100;

    const currentPP = creature.skills.map((skill) => Math.max(0, Number(skill.pp) || 0));

    return {
      ...creature,
      name: stage.name,
      animations: stage.animations,
      image: stage.image,
      level,
      maxHp,
      hp: maxHp,
      attack,
      exp: expVisual,
      currentPP
    };
  }

  // Novas espécies aparecem somente em encontros do mundo. Elas NÃO são
  // incluídas nos cards originais do DSMON, que continuam intactos.
  const WORLD_CREATURES={

  };
  function worldOnlyCreature(id){
    const c=WORLD_CREATURES[id];
    if(!c)return null;
    const path=`aventura/assets/dsmon/${id}.png`;
    return {id:'world_'+id,type:c.type,description:'DSMON original da aventura',
      baseHp:c.hp,baseAttack:c.attack,
      skills:c.skills.map(([name,power,unlockAt])=>({name,power,type:c.type,pp:12,unlockAt})),
      stages:[{name:c.name,image:path,animations:{idle:path,attack:path}}]};
  }
  // Identifica a forma EXATA do mapa, sem selecionar uma criatura aleatória
  // quando o treinador possui membros diferentes na mesma equipe.
  function resolveWorldCreature(species) {
    const id=String(species||'').toLowerCase();
    const normalized=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');
    // Legacy species codeswisp is drawn as CODEWISP in the original DSMON.
    const name=({'codeswisp':'codewisp'}[normalized(id)]||normalized(id));
    const family=creatures.find(c=>c.stages.some(stage=>normalized(stage.name)===name || normalized(stage.name)===name+'max'));
    const base=family||worldOnlyCreature(id);
    if(!base)throw new Error(`Espécie DSMON desconhecida: ${id}`);
    const stageIndex=base.stages.findIndex(stage=>normalized(stage.name)===name || normalized(stage.name)===name+'max');
    return {base,stage:stageIndex>=0?stageIndex+1:1};
  }
  function makeWorldFighter(species, level, member=null) {
    const {base,stage}=resolveWorldCreature(species);
    const fighter=cloneFighter(base,stage);
    fighter.skills=fighter.skills.map(skill=>({...skill,
      accuracy:skill.power>=22?90:skill.power>=17?94:100}));
    const actualLevel=Math.max(1,Math.min(100,Number(level)||1));
    const profile=window.DSMONProgression.familyBase(base.baseHp,base.baseAttack);
    fighter.level=actualLevel;
    fighter.maxHp=window.DSMONProgression.maxHp(actualLevel,profile.hp);
    fighter.attack=window.DSMONProgression.stat(actualLevel,profile.atk);
    fighter.defense=window.DSMONProgression.stat(actualLevel,profile.def);
    fighter.speed=window.DSMONProgression.stat(actualLevel,profile.speed);
    if(member && Number(member.maxHp)>0 && Number.isFinite(Number(member.hp))) {
      const ratio=Math.max(0,Math.min(1,Number(member.hp)/Number(member.maxHp)));
      fighter.hp=ratio===0?0:Math.max(1,Math.min(fighter.maxHp,Math.round(fighter.maxHp*ratio)));
    } else fighter.hp=fighter.maxHp;
    // World level decides which abilities are available, not arena evolution.
    // Early enemies only use their basic powers; higher levels unlock all four.
    const count=window.DSMONCombatBalance.stageLimit(actualLevel);
    const allowed=fighter.skills.map((skill,i)=>({...skill,originalIndex:i}))
      .filter(skill=>!skill.unlockAt || actualLevel>=skill.unlockAt).slice(0,count);
    fighter.skills=allowed;
    fighter.currentPP=allowed.map(skill=>fighter.currentPP[skill.originalIndex]);
    if(Array.isArray(member?.moves)) {
      fighter.currentPP=fighter.currentPP.map((pp,i)=>{
        const move=member.moves[i];
        if(!move || !(Number(move.maxPp)>0))return pp;
        return Math.max(0,Math.min(pp,Math.round(pp*Math.max(0,Number(move.pp)||0)/Number(move.maxPp))));
      });
    }
    // Uma referência por combatente: a vida nunca é reconstruída na troca.
    fighter.worldSpecies=String(species).toLowerCase();
    return fighter;
  }
  function prepareWorldTeams(encounter) {
    // The iframe already persists quiz effects on each creature; apply once only.
    // The shared formula migrates derived stats without mutating any saved member.
    state.worldPlayerTeam=(encounter.playerParty||[]).map(member=>{
      const fighter=makeWorldFighter(member.species,member.level,member);
      const buffs=window.DSMONCombatBalance.bonus(window.dsmonQuiz?.getModifiers());
      const unboostedMax=fighter.maxHp;
      fighter.maxHp=Math.max(1,unboostedMax+buffs.hp);
      fighter.hp=window.DSMONProgression.preserveHp(fighter.hp,unboostedMax,fighter.maxHp);
      fighter.attack=Math.max(1,fighter.attack+buffs.attack);
      fighter.defense=Math.max(1,fighter.defense+buffs.defense);
      return fighter;
    });
    state.worldPlayerIdx=state.worldPlayerTeam.findIndex(member=>member.hp>0);
    state.worldEnemyTeam=(encounter.trainer?.party||[]).map(([species,level])=>
      makeWorldFighter(species,level));
    if(encounter.trainer?.flag==='tr_rex' && !encounter.trainer?.rematch) {
      // First mandatory battle is a lesson, not a boss. No scripted victory.
      state.worldEnemyTeam.forEach(e=>{
        e.maxHp=Math.max(1,Math.round(e.maxHp*.84));
        e.hp=e.maxHp;
        e.attack=Math.max(1,Math.round(e.attack*.87));
        e.skills=e.skills.slice(0,2);
        e.currentPP=e.currentPP.slice(0,2);
      });
    }
    if(encounter.wild)state.worldEnemyTeam=[makeWorldFighter(encounter.wild.species,encounter.wild.level)];
    state.worldEnemyIdx=0;
    if(!state.worldEnemyTeam.length)throw new Error('Encontro sem DSMON adversário');
    if(state.worldPlayerTeam.length && state.worldPlayerIdx<0)throw new Error('Equipe sem DSMON capaz de batalhar');
  }
  window.dsmonWorldPartyStatus=()=>state.worldPlayerTeam.map(member=>({
    hpRatio:member.maxHp>0?member.hp/member.maxHp:0,
    ppRatio:member.currentPP.map((pp,i)=>{
      const full=Number(member.skills[i]?.pp)||1;
      return Math.max(0,Math.min(1,pp/full));
    })
  }));

  function chooseEnemy() {
    if (state.worldEncounter) {
      const worldSpecies = String(state.worldEncounter.wild?.species || state.worldEncounter.trainer?.party?.[0]?.[0] || "").toLowerCase();
      const match = creatures.find(c => c.stages.some(s => s.name.toLowerCase().replace(/[^a-z]/g, "") === worldSpecies));
      if (match) return match;
      const newSpecies=worldOnlyCreature(worldSpecies);
      if(newSpecies)return newSpecies;
    }
    const options = creatures.filter((c) => c.id !== state.selectedCreature.id);
    return options[Math.floor(Math.random() * options.length)];
  }

  function chooseEnemyLevel(playerLevel) {
    if (playerLevel <= 1) return 1;
    const min = Math.max(1, playerLevel - 1);
    return Math.random() < 0.65 ? playerLevel : min;
  }

  function typeMultiplier(attackType, targetType) {
    return ELEMENTS.multiplier(attackType,targetType);
  }

  function arenaMultiplier(type) {
    return state.selectedArena && state.selectedArena.type === type ? 1.14 : 1;
  }

  function calcDamage(attacker, target, skill) {
    // Single centralized formula: level + power + attack / defense + type +
    // arena (only arena mode) + 4.5% critical + 92–100% variance + accuracy.
    state.lastDamage = window.DSMONCombatBalance.resolve({
      attacker,target,skill,world:Boolean(state.worldEncounter),
      arenaType:state.selectedArena?.type
    });
    if(state.worldEncounter?.adminTest && state.worldEncounter?.adminNoDamage && attacker===state.enemy)
      state.lastDamage.damage=0;
    return state.lastDamage.damage;
  }

  function updateHud() {
    const pPct = Math.max(0, (state.player.hp / state.player.maxHp) * 100);
    const ePct = Math.max(0, (state.enemy.hp / state.enemy.maxHp) * 100);

    playerName.textContent = state.player.name;
    playerLevel.textContent = `Lv.${state.player.level}`;
    playerHpFill.style.width = `${pPct}%`;
    playerHpFill.classList.toggle("low", pPct <= 30);
    playerHpVal.textContent = `${Math.max(0, state.player.hp)}/${state.player.maxHp}`;
    playerExp.style.width = `${Math.min(100, state.player.exp)}%`;
    const status = document.getElementById("hp-stat");
    if (status) status.textContent = `${typeBadge(state.player)} • ATK ${state.player.attack} • DEF ${state.player.defense || 0}`;

    enemyName.textContent = state.enemy.name;
    enemyLevel.textContent = `Lv.${state.enemy.level}`;
    enemyHpFill.style.width = `${ePct}%`;
    enemyHpFill.classList.toggle("low", ePct <= 30);
    enemyHpVal.textContent = `${Math.max(0, state.enemy.hp)}/${state.enemy.maxHp}`;
    const enemyStatus = document.getElementById("he-stat");
    if (enemyStatus) enemyStatus.textContent = `${typeBadge(state.enemy)} • ATK ${state.enemy.attack} • DEF ${state.enemy.defense || 0}`;
    enemyExp.style.width = "0%";
    renderWorldTeamIndicators();
  }

  function renderWorldTeamIndicators(){
    const render=(id,team,index,isEnemy)=>{
      const host=document.getElementById(id);if(!host)return;
      if(!state.worldEncounter || !team.length){host.replaceChildren();host.hidden=true;return;}
      host.hidden=false;
      const remaining=team.filter(c=>c.hp>0).length;
      const key=team.map((c,i)=>`${c.worldSpecies||c.id}:${c.hp>0?'up':'down'}:${i===index?'active':''}`).join('|');
      if(host.dataset.teamKey===key)return;host.dataset.teamKey=key;host.replaceChildren();
      const label=document.createElement('span');label.className='dsmon-ribbon-label';
      label.textContent=`${isEnemy?'ADVERSÁRIO':'SUA EQUIPE'} · ${remaining}/${team.length} RESTANTES`;host.appendChild(label);
      const row=document.createElement('div');row.className='dsmon-ribbon-icons';
      team.slice(0,6).forEach((c,i)=>{
        const element=document.createElement('div');element.className='dsmon-ribbon-member';
        const condition=c.hp<=0?'DERROTADO':i===index?'EM BATALHA':'DISPONÍVEL';
        if(c.hp<=0)element.classList.add('down');
        if(i===index)element.classList.add('active');
        element.tabIndex=0;
        element.title=`${c.name} · Nv.${c.level} · ${condition}`;
        element.setAttribute('aria-label',element.title);
        const thumb=document.createElement('img');thumb.src=getCreatureAnimation(c,'idle');
        thumb.alt=c.name;thumb.loading='lazy';
        const tip=document.createElement('span');tip.className='dsmon-ribbon-tooltip';tip.textContent=element.title;
        element.append(thumb,tip);row.appendChild(element);
      });
      host.appendChild(row);
    };
    render('dsmon-player-party',state.worldPlayerTeam,state.worldPlayerIdx,false);
    render('dsmon-enemy-party',state.worldEnemyTeam,state.worldEnemyIdx,true);
  }

  function writeLog(message) {
    battleLog.textContent = message;
  }

  function getCreatureAnimation(creature, stateName = "idle") {
    if (!creature) return "";
    return creature.animations?.[stateName] || creature.animations?.idle || creature.image;
  }

  function setCreatureAnimation(img, creature, stateName = "idle") {
    if (!img || !creature) return;
    const src = getCreatureAnimation(creature, stateName);
    if (!src) return;
    if (img.getAttribute("src") !== src) { img.setAttribute("src", src); }
    img.dataset.animationState = stateName;
  }

  function animateAction(attackerWrap, targetWrap, attackerImg, targetImg, attacker, target) {
    attackerWrap.classList.remove("attack");
    targetWrap.classList.remove("hit");
    void attackerWrap.offsetWidth;

    setCreatureAnimation(attackerImg, attacker, "attack");
    attackerWrap.classList.add("attack");

    setTimeout(() => { targetWrap.classList.add("hit"); }, 180);

    setTimeout(() => {
      setCreatureAnimation(attackerImg, attacker, "idle");
      attackerWrap.classList.remove("attack");
      targetWrap.classList.remove("hit");
      if (targetImg && target) setCreatureAnimation(targetImg, target, "idle");
    }, 760);
  }

  function renderSkills() {
    skillsBox.innerHTML = "";
    state.player.skills.forEach((skill, index) => {
      const skillType=ELEMENTS.moveType(skill,state.player);
      const effectiveness=ELEMENTS.multiplier(skillType,state.enemy?.type);
      const effectivenessClass=effectiveness>1?'strong':effectiveness<1?'weak':'neutral';
      const button = document.createElement("button");
      button.type = "button";
      button.className = "dsmon-skill";
      const ppMax = Math.max(0, Number(skill.pp) || 0);
      const ppNow = Math.max(0, Number(state.player.currentPP?.[index] ?? ppMax));
      button.innerHTML = `
        <span class="dsmon-skill-name">${TYPE_ICON[skillType]||'✦'} ${skill.name}</span>
        <small>PODER ${skill.power}${skill.heal ? ` • CURA ${skill.heal}` : ""} • ${ELEMENTS.INFO[skillType]?.name||'NEUTRO'}</small>
        <span class="dsmon-skill-eff ${effectivenessClass}" aria-label="Eficiência ${ELEMENTS.marker(effectiveness)}">${ELEMENTS.marker(effectiveness)}</span>
        <em>PP ${ppNow}/${ppMax}</em>
      `;
      button.disabled = ppNow <= 0;
      button.classList.toggle("out-of-pp", ppNow <= 0);
      button.addEventListener("pointerenter", () => playUi("hover"));
      button.addEventListener("click", () => playerAttack(index));
      skillsBox.appendChild(button);
    });
  }

  function setSkillsDisabled(disabled) {
    skillsBox.querySelectorAll("button").forEach((button) => {
      if (disabled) {
        button.disabled = true;
      } else {
        button.disabled = button.classList.contains("out-of-pp");
      }
    });
  }

  function playerAttack(index, afterEnemyInitiative = false) {
    if (!state.playerTurn || state.battleEnded || state.captureBusy || state.battleLocked) return;
    const skill = state.player.skills[index];
    if (!skill) return;

    const ppNow = Math.max(0, Number(state.player.currentPP?.[index] ?? 0));
    if (ppNow <= 0) return;
    // In the world, a faster foe may take initiative. It NEVER predicts the
    // next move: the player's choice was already made and resolves afterward.
    if(!afterEnemyInitiative && state.worldEncounter &&
       (state.enemy.speed||0)>(state.player.speed||0) && Math.random()<.32){
      state.playerTurn=false;setSkillsDisabled(true);toggleWorldControls();
      turnIndicator.textContent='O adversário é mais rápido!';
      const seq=state.battleSequence;
      setTimeout(()=>{if(seq===state.battleSequence)enemyAttack(index);},380);
      return;
    }

    state.player.currentPP[index] = ppNow - 1;
    playUi();
    state.playerTurn = false;
    setSkillsDisabled(true);
    toggleWorldControls();
    turnIndicator.textContent = "Executando habilidade...";

    if (skill.heal) { state.player.hp = Math.min(state.player.maxHp, state.player.hp + skill.heal); }

    const damage = calcDamage(state.player, state.enemy, skill);
    state.enemy.hp = Math.max(0, state.enemy.hp - damage);
    animateAction(playerWrap, enemyWrap, playerSprite, enemySprite, state.player, state.enemy);
    window.AudioDirector?.attack(skill.name);
    if(state.lastDamage.critical)window.AudioDirector?.effect('critical',{gain:.5});
    else if(!state.lastDamage.hit)window.AudioDirector?.effect('miss',{gain:.5});

    showElementalFx(state.lastDamage,state.player,skill);
    const effectiveness = state.lastDamage.hit ? state.lastDamage.type : 1;
    const extra = effectiveness !== 1 ? ` • ${ELEMENTS.feedback(effectiveness)}` : "";
    writeLog(`${state.player.name} usou ${skill.name}! ${state.lastDamage.hit?`${damage} de dano`:'ERROU!'}${state.lastDamage.critical?' • CRÍTICO!':''}${skill.heal ? ` e recuperou ${skill.heal} HP` : ""}${extra}`);
    updateHud();
    renderSkills();

    if (state.enemy.hp <= 0) {
      // Treinadores com vários DSMONs só terminam quando a equipe inteira cai.
      const seq=state.battleSequence;
      setTimeout(() => {if(seq===state.battleSequence)handleEnemyFaint();},700);
      return;
    }
    if(afterEnemyInitiative){
      const seq=state.battleSequence;
      setTimeout(()=>{
        if(seq!==state.battleSequence||state.battleEnded)return;
        state.playerTurn=true;toggleWorldControls();setSkillsDisabled(false);
        turnIndicator.textContent='Seu turno — escolha uma habilidade';
      },700);
    } else setTimeout(enemyAttack,950);
  }

  function enemyAttack(queuedPlayerIndex = null) {
    if (state.battleEnded || state.battleLocked || window.DsmonCaptureAnimation?.isActive()) return;

    const tier=state.worldEncounter?.trainer?.flag==='tr_rex' ? 'tutorial' :
      (state.worldEncounter?window.DSMONCombatBalance.stageFor(state.enemy.level):'early');
    const picked=window.DSMONCombatBalance.enemyPick(state.enemy,state.player,tier);
    const skill=picked.skill;
    if(picked.index>=0)state.enemy.currentPP[picked.index]--;
    if(skill.heal && state.enemy.hp<state.enemy.maxHp*.65){
      state.enemy.hp=Math.min(state.enemy.maxHp,state.enemy.hp+skill.heal);
    }

    const damage = calcDamage(state.enemy, state.player, skill);
    state.player.hp = Math.max(0, state.player.hp - damage);
    animateAction(enemyWrap, playerWrap, enemySprite, playerSprite, state.enemy, state.player);
    window.AudioDirector?.attack(skill.name);
    if(state.lastDamage.critical)window.AudioDirector?.effect('critical',{gain:.5});
    else if(!state.lastDamage.hit)window.AudioDirector?.effect('miss',{gain:.5});
    showElementalFx(state.lastDamage,state.enemy,skill);
    const extra=state.lastDamage.hit&&state.lastDamage.type!==1?` • ${ELEMENTS.feedback(state.lastDamage.type)}`:'';
    writeLog(`${state.enemy.name} usou ${skill.name}! ${state.lastDamage.hit?`Você recebeu ${damage} de dano`:'O ataque errou'}${state.lastDamage.critical?' • CRÍTICO!':''}${extra}${extra.endsWith('...')?'':'.'}`);
    updateHud();

    if (state.player.hp <= 0) {
      const seq=state.battleSequence;
      setTimeout(() => {if(seq===state.battleSequence)handlePlayerFaint();},700);
      return;
    }

    setTimeout(() => {
      if(state.battleEnded)return;
      state.playerTurn = true;
      toggleWorldControls();
      turnIndicator.textContent = "Seu turno — escolha uma habilidade";
      setSkillsDisabled(false);
      if(queuedPlayerIndex!==null)playerAttack(queuedPlayerIndex,true);
    }, 750);
  }

  const worldSwitchButton=document.getElementById('btn-switch-world');
  const worldSwitchOverlay=document.getElementById('world-switch-overlay');
  const worldSwitchList=document.getElementById('world-switch-list');
  const worldSwitchTitle=document.getElementById('world-switch-title');
  const worldSwitchDescription=document.getElementById('world-switch-description');
  const worldSwitchCancel=document.getElementById('world-switch-cancel');
  const waitBattle=ms=>new Promise(resolve=>setTimeout(resolve,ms));

  function availableReserveIndices(){
    return state.worldPlayerTeam.map((member,i)=>member.hp>0&&i!==state.worldPlayerIdx?i:-1).filter(i=>i>=0);
  }
  function closeWorldSwitch(){
    worldSwitchOverlay?.classList.add('hidden');
    state.switchForced=false;
    toggleWorldControls();
  }
  function showWorldSwitch(forced=false){
    if(!state.worldEncounter || state.battleEnded)return;
    const choices=availableReserveIndices();
    if(!choices.length){if(forced)finishBattle(false);return;}
    state.switchForced=forced;
    state.battleLocked=true;
    state.playerTurn=false;
    setSkillsDisabled(true);
    toggleWorldControls();
    worldSwitchTitle.textContent=forced?'SEU DSMON FICOU SEM ENERGIA!':'TROCAR DSMON';
    worldSwitchDescription.textContent=forced
      ? 'Escolha outro DSMON da sua equipe para continuar a batalha.'
      : 'Trocar de DSMON gasta seu turno.';
    worldSwitchCancel.classList.toggle('hidden',forced);
    worldSwitchList.replaceChildren();
    choices.forEach(i=>{
      const fighter=state.worldPlayerTeam[i];
      const button=document.createElement('button');
      button.type='button';button.className='dsmon-world-switch-option';
      const image=document.createElement('img');image.src=getCreatureAnimation(fighter);image.alt='';
      const label=document.createElement('span');
      label.textContent=`${fighter.name} • Nv.${fighter.level} • HP ${fighter.hp}/${fighter.maxHp}`;
      button.append(image,label);
      button.addEventListener('click',()=>{
        const wasForced=state.switchForced;
        closeWorldSwitch();
        state.worldPlayerIdx=i;
        state.player=state.worldPlayerTeam[i];
        playerWrap.classList.add('dsmon-team-enter');
        setCreatureAnimation(playerSprite,state.player,'idle');
        applyBattleFacing(state.player.id,state.enemy.id);
        updateHud();renderSkills();
        writeLog(`Vai, ${state.player.name}!`);
        const seq=state.battleSequence;
        setTimeout(()=>{
          if(seq!==state.battleSequence)return;
          playerWrap.classList.remove('dsmon-team-enter');
          if(wasForced){
            state.battleLocked=false;state.playerTurn=true;
            turnIndicator.textContent='Seu turno — escolha uma habilidade';
            setSkillsDisabled(false);toggleWorldControls();
          } else {
            turnIndicator.textContent='O treinador está respondendo...';
            state.battleLocked=false;
            enemyAttack();
          }
        },650);
      });
      worldSwitchList.appendChild(button);
    });
    worldSwitchOverlay.classList.remove('hidden');
  }
  worldSwitchButton?.addEventListener('click',()=>{
    if(state.playerTurn&&!state.battleLocked&&!state.captureBusy)showWorldSwitch(false);
  });
  worldSwitchCancel?.addEventListener('click',()=>{
    if(state.switchForced)return;
    closeWorldSwitch();state.battleLocked=false;state.playerTurn=true;
    setSkillsDisabled(false);toggleWorldControls();
  });

  async function handleEnemyFaint(){
    if(state.battleEnded||state.battleLocked)return;
    const team=state.worldEnemyTeam;
    if(!state.worldEncounter?.trainer || team.length<=1){finishBattle(true);return;}
    const next=team.findIndex((fighter,i)=>i>state.worldEnemyIdx&&fighter.hp>0);
    if(next<0){finishBattle(true);return;}
    state.battleLocked=true;state.playerTurn=false;
    setSkillsDisabled(true);toggleWorldControls();
    const seq=state.battleSequence;
    const trainerName=String(state.worldEncounter.trainer.name||'Treinador');
    const previous=state.enemy.name;
    writeLog(`${previous} foi derrotado! ${trainerName} vai enviar ${team[next].name}!`);
    turnIndicator.textContent='O treinador está trocando de DSMON...';
    enemyWrap.classList.add('dsmon-team-leave');
    await waitBattle(540);
    if(seq!==state.battleSequence||state.battleEnded)return;
    state.worldEnemyIdx=next;
    state.enemy=team[next];
    setCreatureAnimation(enemySprite,state.enemy,'idle');
    applyBattleFacing(state.player.id,state.enemy.id);
    enemyWrap.classList.remove('dsmon-team-leave');
    enemyWrap.classList.add('dsmon-team-enter');
    updateHud();
    await waitBattle(670);
    if(seq!==state.battleSequence||state.battleEnded)return;
    enemyWrap.classList.remove('dsmon-team-enter');
    writeLog(`${trainerName} enviou ${state.enemy.name}!`);
    turnIndicator.textContent='Seu turno — escolha uma habilidade';
    state.battleLocked=false;state.playerTurn=true;
    renderSkills();setSkillsDisabled(false);toggleWorldControls();
  }
  function handlePlayerFaint(){
    if(state.battleEnded||state.battleLocked)return;
    if(state.worldEncounter && availableReserveIndices().length){
      writeLog(`${state.player.name} ficou sem energia! Escolha outro DSMON.`);
      showWorldSwitch(true);
    }else finishBattle(false);
  }

  // =========================================================
  // DIREÇÃO DOS DSMONS NA BATALHA
  // =========================================================
  // Os sprites foram desenhados em direções diferentes.
  // Esta tabela informa para qual lado cada arte já está olhando.
  // Assim o código pode inverter somente quando necessário.
  // Arte vista individualmente, e não por famílias: formas podem mudar de direção.
  // Olhos voltados ao centro: jogador (esquerda) => direita; rival => esquerda.
  const ART_FACING = Object.freeze({
    pythos:'right',python:'right',pydra:'right',
    phplume:'left',phavion:'left',phyperion:'left',
    rubynx:'left',rubyxel:'left',rubyrion:'left',
    javaffe:'front',codewisp:'right',scriptail:'right',stackonix:'right'
  });
  function setFacing(wrapper, creature, side) {
    if(!wrapper || !creature)return;
    const name=String(creature.name||'').toLowerCase().replace(/[^a-z0-9]/g,'');
    const direction=ART_FACING[name]||'front';
    const flip=direction==='front'?1:
      (side==='player' ? (direction==='left'?-1:1) : (direction==='right'?-1:1));
    wrapper.style.setProperty('--dsmon-facing-flip',String(flip));
    wrapper.dataset.facing=direction;
  }
  function applyBattleFacing() {
    setFacing(playerWrap,state.player,'player');
    setFacing(enemyWrap,state.enemy,'enemy');
  }

  function startBattle(skipTransition = false) {
    if (!state.selectedCreature || !state.selectedArena) return;

    state.battleSequence++;
    state.battleLocked=false;
    if(state.worldEncounter){
      prepareWorldTeams(state.worldEncounter);
      state.player=state.worldPlayerTeam.length
        ? state.worldPlayerTeam[state.worldPlayerIdx]
        : cloneFighter(state.selectedCreature);
      state.enemy=state.worldEnemyTeam[0];
    }else{
      const enemyCreature=chooseEnemy();
      state.player=cloneFighter(state.selectedCreature);
      const quizStats=window.DSMONCombatBalance.bonus(window.dsmonQuiz?.getModifiers());
      state.player.maxHp=Math.max(1,state.player.maxHp+quizStats.hp);
      state.player.hp=state.player.maxHp;
      state.player.attack=Math.max(1,state.player.attack+quizStats.attack);
      state.player.defense=quizStats.defense;
      state.enemy=cloneFighter(enemyCreature,chooseEnemyLevel(state.player.level));
    }
    state.playerTurn = true;
    state.battleEnded = false;
    document.querySelectorAll('.dsmon-party-ribbon').forEach(el=>{el.dataset.teamKey='';});
    state.captureBusy = false;
    state.captureRecorded = false;
    window.DsmonCaptureAnimation?.cancel();
    closeWorldSwitch();
    btnExitBattle.disabled=Boolean(state.worldEncounter?.trainer && !state.worldEncounter?.adminTest);
    window.AudioDirector?.scene('battle',state.worldEncounter?.trainer?.flag==='tr_rex'?'rex':state.worldEncounter?.trainer?'trainer':'wild');
    // The world encounter already emitted the wild cue once inside the map.
    if(state.worldEncounter?.trainer)window.AudioDirector?.effect('trainer',{gain:.7});
    else if(!state.worldEncounter)window.AudioDirector?.effect('encounter',{gain:.7});
    state.battleStartedAt = performance.now();
    state.lastSurvivalMs = 0;
    state.lastResultType = "battle";

    setCreatureAnimation(playerSprite, state.player, "idle");
    setCreatureAnimation(enemySprite, state.enemy, "idle");

    // Guarda o tipo de arena na própria tela para o CSS ajustar
    // posição dos DSMONs conforme o cenário.
    battleScreen.dataset.arena = state.selectedArena.type;

    // Define a direção visual de cada DSMON para eles sempre
    // ficarem voltados para o centro da batalha.
    applyBattleFacing(state.player.id, state.enemy.id);

    const biome=state.worldEncounter?.map
      ? window.DSMONBiome.forMap(state.worldEncounter.map)
      : window.DSMONBiome.forArena(state.selectedArena.type);
    battleScreen.dataset.biome=biome;
    const scene=document.getElementById('dsmon-scene');
    if(scene){scene.dataset.biome=biome;
      const info=window.DSMONBiome.PALETTES[biome];
      scene.querySelector('.scene-code').firstChild.textContent=`> ${info.code}`;
    }
    arenaBg.style.backgroundImage='none';
    if(arenaVideo){arenaVideo.pause();arenaVideo.removeAttribute('src');arenaVideo.classList.remove('active');}

    matchup.textContent = state.worldEncounter?.wild
      ? `ENCONTRO SELVAGEM • ${state.enemy.name}`
      : state.worldEncounter?.trainer
        ? `DESAFIO DO TREINADOR • ${state.worldEncounter.trainer.name || 'TREINADOR'}`
        : `ARENA: ${state.selectedArena.name} • ${TYPE_LABEL[state.selectedArena.type]} recebe bônus de cenário`;
    turnIndicator.textContent = "Seu turno — escolha uma habilidade";
    writeLog(`${state.player.name} entrou na arena contra ${state.enemy.name}. A batalha começou!`);
    resultPopup.classList.remove("open");
    evoPopup.classList.remove("open");
    clearTimeout(fxTimer);
    document.getElementById('elemental-battle-feedback')?.classList.remove('show','strong','weak');
    updateHud();
    renderSkills();
    if (!skipTransition && typeof window.dsmonBattleTransition === 'function') {
      window.dsmonBattleTransition(() => setGameStep(battleScreen));
    } else {
      setGameStep(battleScreen);
    }
    playUi();
  }

  function showEvolution(oldLevel, newLevel, oldMaxHp, oldAttack, newMaxHp, newAttack) {
    const creatureBase = state.selectedCreature;
    const oldStage = getStageData(creatureBase, oldLevel);
    const newStage = getStageData(creatureBase, newLevel);
    const hpGain = Math.max(0, newMaxHp - oldMaxHp);
    const attackGain = Math.max(0, newAttack - oldAttack);

    evoBefore.src = oldStage.animations?.idle || oldStage.image;
    evoAfter.src = newStage.animations?.idle || newStage.image;
    evoBeforeName.textContent = oldStage.name;
    evoAfterName.textContent = newStage.name;
    evoLevelLine.textContent = `NÍVEL ${oldLevel}  →  NÍVEL ${newLevel}`;

    evoAfter.style.filter = "drop-shadow(0 0 18px #ffd800) brightness(1.22) saturate(1.28)";
    evoBefore.style.filter = "drop-shadow(0 8px 8px rgba(0,0,0,.38)) brightness(.82)";

    evoDesc.textContent = `${oldStage.name} evoluiu para ${newStage.name}! A nova forma entra na próxima batalha imediatamente.`;

    evoUpgrades.innerHTML = `
      <div class="dsmon-upgrade-item">
        <span>HP MÁXIMO</span>
        <strong>${oldMaxHp} → ${newMaxHp}</strong>
        <small>+${hpGain} HP</small>
      </div>
      <div class="dsmon-upgrade-item">
        <span>ATAQUE</span>
        <strong>${oldAttack} → ${newAttack}</strong>
        <small>+${attackGain} ATK</small>
      </div>
      <div class="dsmon-upgrade-item">
        <span>PROGRESSO</span>
        <strong>${newLevel}/3</strong>
        <small>${newLevel === 3 ? "FORMA MÁXIMA" : "EVOLUÇÃO DESBLOQUEADA"}</small>
      </div>
    `;

    evoPopup.classList.add("open");
    toggleWorldControls();
    playUi("click");
  }

  function showBattleResult(victory, survivalMs) {
    const stage = state.worldEncounter ? {name:state.player?.name} :
      (state.player ? getStageData(state.selectedCreature, state.player.level) : null);
    state.lastResultType = victory ? "victory" : "defeat";
    window.AudioDirector?.scene(victory?'victory':'defeat');
    window.AudioDirector?.effect(victory?'victory':'defeat',{gain:.7});

    resultTime.textContent = formatSurvivalTime(survivalMs);
    resultVictories.textContent = String(state.victories);
    resultLevel.textContent = state.player ? `Lv.${state.player.level}` : "Lv.1";
    resultFormName.textContent = stage?.name || "—";

    if (victory) {
      resultKicker.textContent = "DSMON // VITÓRIA CONFIRMADA";
      resultIcon.textContent = "🏆";
      resultTitle.textContent = state.worldEncounter ? 'VITÓRIA!' :
        (state.player.level >= 3 ? "VITÓRIA ABSOLUTA!" : "VITÓRIA!");
      resultSub.textContent = state.worldEncounter?.trainer
        ? `Parabéns! Você derrotou o treinador ${state.worldEncounter.trainer.name||'Treinador'}!`
        : `${state.player.name} derrotou ${state.enemy.name}.`;
      const progress = getCreatureProgress(state.selectedCreature.id);
      const requirement = getEvolutionRequirement(state.player.level);
      const progressText = state.worldEncounter ? 'Vitória da aventura registrada.' :
        (state.player.level >= 3 ? 'Forma máxima alcançada.' :
        `${progress.wins}/${requirement} vitórias para a próxima evolução.`);
      resultStats.innerHTML = `
        <div class="dsmon-result-message success">
          <strong>${state.worldEncounter ? 'VITÓRIA REGISTRADA' :
            state.player.level >= 3 ? 'FORMA MÁXIMA ATINGIDA' : 'VITÓRIA REGISTRADA'}</strong>
          <span>${state.worldEncounter?.trainer
            ? `Equipe adversária derrotada: ${state.worldEnemyTeam.length} DSMON(s). Recompensa: ${Number(state.worldEncounter.trainer.prize)||0} moedas.`
            : progressText+' Escolha o mapa da próxima batalha ou troque de DSMON.'}</span>
        </div>
      `;
      btnAgain.textContent = "ESCOLHER PRÓXIMA ARENA →";
    } else {
      resultKicker.textContent = "DSMON // BATALHA ENCERRADA";
      resultIcon.textContent = "💥";
      resultTitle.textContent = "VOCÊ PERDEU";
      resultSub.textContent = `${state.enemy.name} venceu ${state.player.name}.`;
      resultStats.innerHTML = `
        <div class="dsmon-result-message defeat">
          <strong>TEMPO DE SOBREVIVÊNCIA: ${formatSurvivalTime(survivalMs)}</strong>
          <span>Sua criatura permanece no save com a forma atual. Você pode tentar novamente ou escolher outro DSMON.</span>
        </div>
      `;
      btnAgain.textContent = "TENTAR NOVAMENTE";
    }

    resultPopup.classList.add("open");
    toggleWorldControls();
  }

  function finishBattle(victory) {
    if(state.battleEnded)return;
    state.battleEnded = true;
    state.playerTurn = false;
    state.battleLocked = true;
    state.captureBusy = false;
    toggleWorldControls();
    state.lastSurvivalMs = Math.max(0, performance.now() - state.battleStartedAt);
    setSkillsDisabled(true);

    if (victory) {
      // O mundo usa níveis reais (1–100) e a arena original usa 3 estágios.
      // Nunca gravar Lv.45, por exemplo, no save de evolução da arena.
      // O ganho de EXP e as evoluções do mundo são tratados pelo FireRed.
      if (state.worldEncounter) {
        const progress=getCreatureProgress(state.selectedCreature.id);
        state.victories++;
        progress.wins++;
        saveCreatureProgress(state.selectedCreature.id,progress.level,
          window.DSMONProgression.maxHp(window.DSMONProgression.classicLevel(progress.level),window.DSMONProgression.familyBase(state.selectedCreature.baseHp,state.selectedCreature.baseAttack).hp),
          window.DSMONProgression.stat(window.DSMONProgression.classicLevel(progress.level),window.DSMONProgression.familyBase(state.selectedCreature.baseHp,state.selectedCreature.baseAttack).atk),progress.wins);
        renderCreatureCards();
        showBattleResult(true,state.lastSurvivalMs);
        return;
      }
      const oldLevel = state.player.level;
      const oldMaxHp = state.player.maxHp;
      const oldAttack = state.player.attack;
      const progress = getCreatureProgress(state.selectedCreature.id);

      state.victories += 1;
      progress.wins += 1;
      saveVictoryProgress();

      const requirement = getEvolutionRequirement(oldLevel);
      const willEvolve = oldLevel < 3 && progress.wins >= requirement;

      if (willEvolve) {
        state.player.level++;
        const newForm=cloneFighter(state.selectedCreature,state.player.level);
        state.player.maxHp=newForm.maxHp;
        if(!state.worldEncounter)state.player.hp=state.player.maxHp;
        state.player.attack=newForm.attack;

        if (state.player.level === 2) state.player.exp = 50;
        if (state.player.level === 3) state.player.exp = 100;

        saveCreatureProgress(
          state.selectedCreature.id,
          state.player.level,
          state.player.maxHp,
          state.player.attack,
          progress.wins
        );
        updateHud();
        renderCreatureCards();
        showEvolution(oldLevel, state.player.level, oldMaxHp, oldAttack, state.player.maxHp, state.player.attack);
      } else {
        saveCreatureProgress(
          state.selectedCreature.id,
          state.player.level,
          state.player.maxHp,
          state.player.attack,
          progress.wins
        );
        updateHud();
        renderCreatureCards();
        showBattleResult(true, state.lastSurvivalMs);
      }
    } else {
      showBattleResult(false, state.lastSurvivalMs);
    }
  }

  let storySelectionActive = false;
  const originalSelectionSubtitle = charScreen.querySelector('.dsmon-step-subtitle')?.textContent || '';
  function endStorySelection() {
    storySelectionActive = false;
    if (btnToArena) btnToArena.style.display = '';
    if (btnBackMenu) btnBackMenu.style.display = '';
    if (btnExplore) btnExplore.textContent = 'EXPLORAR CIDADES →';
    const subtitle = charScreen.querySelector('.dsmon-step-subtitle');
    if (subtitle) subtitle.textContent = originalSelectionSubtitle;
  }
  window.dsmonOpenStorySelection = () => {
    // O motor visual dos 5 cards é o original; não há uma segunda seleção.
    window.dsmonGameActive = true;
    state.victories = Number(getActiveSaveData()?.victories || 0);
    resetSelection();
    resultPopup.classList.remove('open');
    evoPopup.classList.remove('open');
    setGameStep(charScreen);
    storySelectionActive = true;
    if (btnToArena) btnToArena.style.display = 'none';
    if (btnBackMenu) btnBackMenu.style.display = 'none';
    if (btnExplore) btnExplore.textContent = 'CONFIRMAR MEU DSMON →';
    const subtitle = charScreen.querySelector('.dsmon-step-subtitle');
    if (subtitle) subtitle.textContent = 'O Professor Thiago espera sua escolha. Escolha um dos cinco parceiros!';
    gameRoot.classList.remove('hidden');
  };
  window.dsmonCloseStorySelection = endStorySelection;
  window.dsmonSyncStoryPartner = (id) => {
    const family = creatures.find(c => c.stages[0].name.toLowerCase() === id || c.id === id);
    if (family) selectCreature(family.id);
  };
  function resetSelection() {
    state.selectedCreature = null;
    state.selectedArena = null;
    state.worldEncounter = null;
    toggleWorldControls();
    btnToArena.disabled = true;
    if (btnExplore) btnExplore.disabled = true;
    btnToBattle.disabled = true;
    charHint.textContent = "< Selecione uma criatura >";
    renderCreatureCards();
    window.dsmonQuiz?.renderBattleSummary();
    arenaCards.querySelectorAll(".dsmon-card").forEach((card) => card.classList.remove("selected"));
  }

  function returnToMenu() {
    saveVictoryProgress();
    saveActiveGameData();
    window.dsmonGameActive = false;
    gameRoot.classList.add("hidden");
    resultPopup.classList.remove("open");
    evoPopup.classList.remove("open");
    resetSelection();
    setGameStep(charScreen);
    menuScreen.classList.remove("hidden");
    requestAnimationFrame(() => {
      menuScreen.classList.add("menu-visible");
      if (typeof forceSelectedButton === "function") forceSelectedButton();
    });
    playUi();
  }

  window.openDsmonAdventure = function openDsmonAdventure() {
    endStorySelection();
    window.dsmonGameActive = true;
    menuScreen.classList.add("hidden");
    menuScreen.classList.remove("menu-visible");
    gameRoot.classList.remove("hidden");
    // Um novo slot pode estar ativo: recarrega contagem antes de jogar.
    const active = getActiveSaveData();
    state.victories = active ? Number(active.victories || 0) : 0;
    resetSelection();
    setGameStep(charScreen);
  };

  btnToArena.addEventListener("click", () => {
    if (!state.selectedCreature) return;
    setGameStep(arenaScreen);
    playUi();
  });

  btnBackChars.addEventListener("click", () => {
    setGameStep(charScreen);
    playUi();
  });

  // A arena clássica usa o mesmo quiz antes do combate; encontros vindos do
  // mapa já passaram pelo quiz na ponte da exploração (sem duplicar rodada).
  function requestArenaBattle() {
    if (!window.dsmonQuiz?.openBattle(() => startBattle())) {
      console.warn('[DSMON] Desafio pré-batalha indisponível.');
    }
  }
  btnToBattle.addEventListener("click", requestArenaBattle);
  btnBackMenu.addEventListener("click", returnToMenu);
  btnExitBattle.addEventListener("click", () => {
    if (state.captureBusy || state.battleLocked || window.DsmonCaptureAnimation?.isActive()) return;
    if (state.worldEncounter?.trainer && !state.worldEncounter?.adminTest) return; // Campanha bloqueia fuga de treinadores.
    if (state.worldEncounter) { window.dsmonWorldBattleComplete("run"); return; }
    state.battleEnded = true;
    saveActiveGameData();
    setGameStep(arenaScreen);
    playUi();
  });

  evoOk.addEventListener("click", () => {
    playUi("click");
    showArenaSelection("Escolha a arena para a nova forma continuar a jornada.");
  });

  btnAgain.addEventListener("click", () => {
    playUi("click");
    resultPopup.classList.remove("open");

    if (state.lastResultType === "victory") {
      showArenaSelection("Escolha a próxima arena para continuar.");
      return;
    }

    if (state.selectedCreature && state.selectedArena) {
      requestArenaBattle();
      return;
    }

    resetSelection();
    setGameStep(charScreen);
  });

  if (btnSelectOther) {
    btnSelectOther.addEventListener("click", () => {
      playUi("click");
      resultPopup.classList.remove("open");
      evoPopup.classList.remove("open");
      state.player = null;
      state.enemy = null;
      state.selectedArena = null;
      btnToBattle.disabled = true;
      setGameStep(charScreen);
      renderCreatureCards();
      charHint.textContent = "< Selecione outro DSMON para a próxima batalha >";
    });
  }

  btnResultMenu.addEventListener("click", returnToMenu);

  document.addEventListener("keydown", (event) => {
    if (!window.dsmonGameActive) return;
    if (event.key !== "Escape") return;
    event.preventDefault();
    // No laboratório a escolha precisa ser concluída, sem abandonar
    // o diálogo do mapa com uma promessa pendente.
    if (storySelectionActive || state.captureBusy || state.battleLocked || window.DsmonCaptureAnimation?.isActive()) return;

    if (resultPopup.classList.contains("open")) {
      if (state.worldEncounter) {window.dsmonWorldBattleComplete(state.lastResultType === "victory" ? "win" : "lose");return;}
      resultPopup.classList.remove("open");
      if (state.lastResultType === "victory" && state.selectedCreature) {
        showArenaSelection("Escolha a próxima arena para continuar.");
      } else if (state.selectedCreature && state.selectedArena) {
        setGameStep(battleScreen);
      } else {
        resetSelection();
        setGameStep(charScreen);
      }
      return;
    }
    if (evoPopup.classList.contains("open")) {if(state.worldEncounter) window.dsmonWorldBattleComplete("win"); return;}
    if (battleScreen.classList.contains("active")) {
      if (state.worldEncounter?.trainer && !state.worldEncounter?.adminTest)return;
      if (state.worldEncounter) {window.dsmonWorldBattleComplete("run");return;}
      state.battleEnded = true;
      setGameStep(arenaScreen);
      return;
    }
    if (arenaScreen.classList.contains("active")) {
      setGameStep(charScreen);
      return;
    }
    returnToMenu();
  });


  // API de integração: seleção e BATALHA continuam usando o motor VISUAL original.
  // O mapa pede um combate e aguarda a resposta no iframe. Nenhum menu foi redesenhado.
  const worldCaptureBtn = document.getElementById('btn-capture-world');
  function toggleWorldControls() {
    document.querySelectorAll('.world-battle-return').forEach(el => el.classList.toggle('hidden', !state.worldEncounter));
    if(worldSwitchButton){
      worldSwitchButton.classList.toggle('hidden',!state.worldEncounter||state.battleEnded||state.worldPlayerTeam.length<2);
      worldSwitchButton.disabled=!state.playerTurn||state.battleLocked||state.captureBusy||!availableReserveIndices().length;
    }
    btnExitBattle.classList.toggle('hidden',Boolean(state.worldEncounter?.trainer && !state.worldEncounter?.adminTest));
    if (worldCaptureBtn) {
      const canCapture = Boolean(state.worldEncounter?.wild) && !state.battleEnded;
      worldCaptureBtn.classList.toggle('hidden', !canCapture);
      worldCaptureBtn.textContent = `TENTAR CAPTURAR (${state.worldBalls || 0})`;
      worldCaptureBtn.disabled = !canCapture || !(state.worldBalls > 0) || !state.playerTurn || state.captureBusy;
      worldCaptureBtn.title = !canCapture ? 'Captura disponível somente contra DSMONs selvagens' :
        !(state.worldBalls > 0) ? 'Sem cápsulas de captura' :
        (!state.playerTurn || state.captureBusy) ? 'Aguarde seu turno' : 'Gastar uma cápsula para tentar capturar';
    }
    const oldResultActions = document.querySelectorAll('#result-ol .result-actions > button:not(#btn-result-world)');
    oldResultActions.forEach(el => { el.style.display = state.worldEncounter ? 'none' : ''; });
    const evoStandard = document.getElementById('btn-evo-ok');
    if (evoStandard) evoStandard.style.display = state.worldEncounter ? 'none' : '';
  }
  window.dsmonRestoreSelection = () => {
    endStorySelection();
    state.worldEncounter = null;
    state.battleSequence++;
    state.battleEnded = true;
    closeWorldSwitch();
    resultPopup.classList.remove('open');
    evoPopup.classList.remove('open');
    toggleWorldControls();
    setGameStep(charScreen);
    renderCreatureCards();
    if(state.selectedCreature) selectCreature(state.selectedCreature.id);
  };
  window.dsmonSelectedStarter = () => state.selectedCreature?.stages[0]?.name?.toLowerCase() || null;
  window.dsmonSelectFamily = (id) => selectCreature(id);
  window.dsmonOpenWorldEncounter = (encounter) => {
    if (!state.selectedCreature) return false;
    state.worldEncounter = encounter || {};
    state.captureRecorded = false;
    state.worldCapsules = encounter.capsules
      ? {pokeball:Math.max(0, Number(encounter.capsules.pokeball)||0),greatball:Math.max(0, Number(encounter.capsules.greatball)||0)}
      : {pokeball:Math.max(0, Number(encounter.balls)||0),greatball:0};
    state.worldBalls = state.worldCapsules.pokeball + state.worldCapsules.greatball;
    state.selectedArena = (encounter?.adminTest && arenas.find(a=>a.id===encounter.arenaId)) || arenas[0];
    window.dsmonGameActive = true;
    gameRoot.classList.remove('hidden');
    try {startBattle(true);} catch(error) {
      console.error('Equipe inválida para batalha:',error);
      state.worldEncounter=null;
      return false;
    }
    // A transição já foi feita pelo mapa (não aplicar duas vezes).
    toggleWorldControls();
    return true;
  };
  window.dsmonWorldBattleComplete = function (result) {
    if (!state.worldEncounter) return;
    if (state.worldEncounter.trainer && !state.worldEncounter.adminTest && !state.battleEnded) return;
    if (state.worldEncounter.trainer && !state.worldEncounter.adminTest && result==='run') return;
    // Registro é feito uma única vez ao confirmar a captura, antes da animação final.
    if (result === 'caught' && !state.captureRecorded && typeof window.dsmonWorldCapture === 'function') {
      state.captureRecorded = true;
      window.dsmonWorldCapture(state.worldEncounter.wild, String(state.captureAttemptId));
    }
    state.battleSequence++;
    state.battleEnded = true;
    state.playerTurn = false;
    state.battleLocked=false;
    closeWorldSwitch();
    state.captureBusy = false;
    btnExitBattle.disabled = false;
    window.DsmonCaptureAnimation?.cancel();
    resultPopup.classList.remove('open');
    evoPopup.classList.remove('open');
    worldCaptureBtn?.classList.add('hidden');
    state.worldEncounter = null;
    toggleWorldControls();
    saveActiveGameData();
    if (typeof window.dsmonReturnToWorld === 'function') window.dsmonReturnToWorld(result);
  };
  document.getElementById('btn-result-world')?.addEventListener('click', () => window.dsmonWorldBattleComplete(state.lastResultType === 'victory' ? 'win' : 'lose'));
  document.getElementById('btn-evo-world')?.addEventListener('click', () => window.dsmonWorldBattleComplete('win'));
  if (worldCaptureBtn) worldCaptureBtn.addEventListener('click', async () => {
    // O resultado usa a fórmula ORIGINAL (uma única chamada a Math.random).
    // Nada pode ser acionado enquanto a captura inteira estiver animando.
    if (!state.worldEncounter?.wild || state.battleEnded || !state.playerTurn ||
        state.captureBusy || !(state.worldBalls > 0)) return;
    state.captureBusy = true;
    state.playerTurn = false;
    state.captureRecorded = false;
    state.captureAttemptId += 1;
    const attemptId = `${Date.now()}-${state.captureAttemptId}`;
    const encounterWild = state.worldEncounter.wild;
    const capsule = state.worldCapsules.pokeball > 0 ? 'pokeball' : 'greatball';
    state.worldCapsules[capsule] -= 1;
    state.worldBalls -= 1;
    setSkillsDisabled(true);
    btnExitBattle.disabled = true;
    toggleWorldControls();
    // Desconta somente UMA cápsula e solicita imediatamente o save.
    window.dsmonWorldUseCapsule?.(capsule);
    const ratio = Math.max(0, Math.min(1, state.enemy.hp / Math.max(1, state.enemy.maxHp)));
    const chance = Math.min(.98,(.24 + (1 - ratio) * .65) * (capsule === 'greatball' ? 1.5 : 1));
    const roll = Math.random();
    const caught = roll < chance;
    // Sucesso sempre balança 3 vezes; na falha, 1 a 3 conforme proximidade da chance.
    const shakes = caught ? 3 : (roll < chance + .12 ? 3 : roll < chance + .35 ? 2 : 1);
    const image = enemySprite.currentSrc || enemySprite.src;
    const name = state.enemy.name;
    const recordCapture = () => {
      if (state.captureRecorded || !state.worldEncounter) return;
      state.captureRecorded = true;
      window.dsmonWorldCapture?.(encounterWild, attemptId);
      writeLog(`${name} foi capturado e registrado no save!`);
    };
    // Adiciona ao save assim que o resultado é confirmado, não após o clique Continuar.
    // Se fechar ou atualizar o navegador durante a confirmação, a criatura persiste.
    if (caught) recordCapture();
    writeLog(`Você lançou uma ${capsule === 'greatball' ? 'Cápsula Plus' : 'Cápsula DSMON'}!`);
    turnIndicator.textContent = 'Captura em andamento...';
    try {
      const animator = window.DsmonCaptureAnimation;
      if (animator) {
        await animator.play({
          name,image,ballType:capsule,shakes,success:caught,
          onSuccessRecorded:recordCapture,
          onContinue:() => window.dsmonWorldBattleComplete('caught')
        });
      } else if (caught) {
        window.dsmonWorldBattleComplete('caught');
      }
      if (caught) return; // Aguarda o botão CONTINUAR do modal.
      if (state.battleEnded || !state.worldEncounter) return;
      writeLog('Ah, não! O Pokémon escapou da Pokébola!');
      turnIndicator.textContent = 'O inimigo está respondendo...';
      state.captureBusy = false;
      btnExitBattle.disabled = false;
      setTimeout(() => {
        if (state.battleEnded || !state.worldEncounter) return;
        enemyAttack();
      }, 320);
    } catch (error) {
      // Proteção contra falhas no navegador: evita que um save fique travado.
      console.error('Falha na animação de captura:',error);
      window.DsmonCaptureAnimation?.cancel();
      btnExitBattle.disabled = false;
      if (caught) {recordCapture();window.dsmonWorldBattleComplete('caught');}
      else if (state.worldEncounter) {state.captureBusy = false;enemyAttack();}
    }
  });
  if (btnExplore) btnExplore.addEventListener('click', () => {
    if (!state.selectedCreature) return;
    playUi('click');
    if (storySelectionActive) {
      window.dsmonConfirmStoryStarter?.(window.dsmonSelectedStarter());
      return;
    }
    window.dsmonExploreWorld?.(window.dsmonSelectedStarter());
  });

  renderCreatureCards();
  renderArenaCards();
})();

// Mantém a data de acesso atualizada; os 3 slots e as evoluções continuam salvos.
window.addEventListener("beforeunload", () => {
  saveActiveGameData();
});
