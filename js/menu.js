/* =========================================================
   DS MON - MENU E CONFIGURAÇÕES
   ---------------------------------------------------------
   Este arquivo controla:
   - Tela inicial "Pressione para continuar"
   - Menu principal
   - Seleção dos botões com mouse e teclado
   - Painéis: Opções, Créditos, Extras e Confirmação
   - Tela de loading
   - Tela final depois do loading
   - Sistema de som
   - Salvar configurações no navegador
   - Tela cheia
   - Escurecer fundo
   - Partículas no fundo
   ========================================================= */

/* =========================================================
   1. PEGANDO ELEMENTOS DO HTML
   ---------------------------------------------------------
   Aqui o JavaScript procura os elementos pelo ID.
   Esses IDs precisam existir no index.html.
   ========================================================= */

const pressScreen = document.getElementById("pressScreen");
const gameScreen = document.getElementById("gameScreen");
const menuScreen = document.getElementById("menuScreen");

const optionsPanel = document.getElementById("optionsPanel");
const creditsPanel = document.getElementById("creditsPanel");
const extrasPanel = document.getElementById("extrasPanel");
const confirmPanel = document.getElementById("confirmPanel");
const saveSelectPanel = document.getElementById("saveSelectPanel");
const quizPanel = document.getElementById("quizPanel");
const saveSlotsList = document.getElementById("saveSlotsList");
const loadSaveButton = document.getElementById("loadSaveButton");
const newSaveButton = document.getElementById("newSaveButton");
const deleteSaveButton = document.getElementById("deleteSaveButton");
const saveSelectHint = document.getElementById("saveSelectHint");

const loadingScreen = document.getElementById("loadingScreen");
const readyScreen = document.getElementById("readyScreen");
const readyBackButton = document.getElementById("readyBackButton");

const confirmStartButton = document.getElementById("confirmStartButton");
const cancelStartButton = document.getElementById("cancelStartButton");

const loadingProgress = document.getElementById("loadingProgress");
const loadingText = document.getElementById("loadingText");
const loadingTip = document.getElementById("loadingTip");
const loadingPercent = document.getElementById("loadingPercent");
const loadingPhase = document.getElementById("loadingPhase");

const shakeToggle = document.getElementById("shakeToggle");
const logoAnimationToggle = document.getElementById("logoAnimationToggle");
const speedRange = document.getElementById("speedRange");
const qualityButtons = Array.from(document.querySelectorAll(".quality-button"));
const volumeRange = document.getElementById("volumeRange");
const darknessRange = document.getElementById("darknessRange");
const backgroundDarkness = document.getElementById("backgroundDarkness");
const muteButton = document.getElementById("muteButton");
const fullscreenButton = document.getElementById("fullscreenButton");

/*
  Aqui pegamos todos os botões do menu principal:
  Iniciar, Opções, Créditos e Extras.
*/
const buttons = Array.from(document.querySelectorAll(".menu-button"));


/* =========================================================
   2. VARIÁVEIS DE CONTROLE DO JOGO
   ---------------------------------------------------------
   Essas variáveis guardam o estado atual da tela.
   ========================================================= */

/*
  selectedIndex diz qual botão do menu está selecionado.
  0 = Iniciar
  1 = Opções
  2 = Créditos
  3 = Extras
*/
let selectedIndex = 0;

/*
  menuOpened verifica se o menu principal já foi aberto.
*/
let menuOpened = false;

/*
  isLoading verifica se a tela de loading está ativa.
*/
let isLoading = false;

/*
  isTransitioningToMenu impede que a animação de abrir menu
  aconteça várias vezes ao mesmo tempo.
*/
let isTransitioningToMenu = false;

/*
  readyOpened verifica se a tela final depois do loading está aberta.
*/
let readyOpened = false;

/*
  lastHoverIndex guarda qual botão o mouse tocou por último.
  Isso ajuda a evitar bug quando passa o mouse muito rápido.
*/
let lastHoverIndex = -1;


/* =========================================================
   3. CONFIGURAÇÕES SALVAS NO NAVEGADOR
   ---------------------------------------------------------
   localStorage salva dados no navegador.
   Assim, quando a pessoa fechar e abrir o jogo, as opções continuam.
   ========================================================= */

const savedSettings = {
  volume: localStorage.getItem("dsmon_volume"),
  muted: localStorage.getItem("dsmon_muted"),
  darkness: localStorage.getItem("dsmon_darkness"),
  particlesSpeed: localStorage.getItem("dsmon_particles_speed"),
  logoAnimation: localStorage.getItem("dsmon_logo_animation"),
  screenShake: localStorage.getItem("dsmon_screen_shake"),
  visualQuality: localStorage.getItem("dsmon_visual_quality")
};


/* O gerenciamento dos 3 saves está no arquivo js/save.js.
   Ele é carregado depois deste arquivo e antes do quiz. */

/* =========================================================
   4. SISTEMA DE SONS
   ---------------------------------------------------------
   Arquivos usados:
   - assets/sons/Background.mp3
   - assets/sons/click.wav
   - assets/sons/Houver.wav

   Importante:
   Navegadores bloqueiam áudio automático.
   Por isso o som só começa depois do primeiro clique ou tecla.
   ========================================================= */

const gameAudio = {
  background: new Audio("assets/sons/Background.mp3"),
  click: new Audio("assets/sons/click.wav"),
  hover: new Audio("assets/sons/Houver.wav")
};

/*
  audioUnlocked informa se o áudio já foi liberado
  pelo navegador depois de uma interação do usuário.
*/
let audioUnlocked = false;

/*
  masterVolume é o volume geral.
  Se tiver volume salvo, usa o salvo.
  Se não tiver, começa em 55%.
*/
let masterVolume = window.AudioDirector?.getSettings().master ?? (savedSettings.volume !== null ? Number(savedSettings.volume) / 100 : 0.70);

/*
  isMuted verifica se o som está mutado.
*/
let isMuted = savedSettings.muted === "true";

/*
  Música de fundo fica em loop.
*/
gameAudio.background.loop = true;


/*
  Atualiza o volume de todos os sons.
  A música de fundo fica um pouco mais baixa que o volume geral.
*/
function updateAudioVolume() {
  // The director is the only mixer for music, hover/click and the world iframe.
  const director=window.AudioDirector;
  if(director){
    gameAudio.background.pause();
    gameAudio.background.volume=0;
    gameAudio.click.volume=0;
    gameAudio.hover.volume=0;
    director.configure({master:masterVolume,mute:isMuted});
  } else {
    const level=isMuted?0:masterVolume;
    gameAudio.background.volume=level*.18;
    gameAudio.click.volume=level*.30;
    gameAudio.hover.volume=level*.20;
  }
  if(muteButton)muteButton.textContent=isMuted?'Som: Desligado':'Som: Ligado';
}


/*
  Libera o áudio depois do primeiro clique ou tecla.
*/
function unlockAudio() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  updateAudioVolume();
  if (window.AudioDirector) {
    gameAudio.background.pause();
    window.AudioDirector.unlock();
    return;
  }
  gameAudio.background.play().catch(() => {audioUnlocked=false;});
}


/*
  Toca um som específico:
  playSound("click")
  playSound("hover")
*/
function playSound(soundName) {
  if(!audioUnlocked)return;
  if(window.AudioDirector){window.AudioDirector.ui(soundName);return;}
  const sound=gameAudio[soundName];
  if(!sound||isMuted)return;
  sound.currentTime=0;sound.play().catch(()=>{});
}


/*
  Toca um som mais leve, usado na entrada dos botões.
  Ele usa uma cópia do som para não cortar o hover normal.
*/
function playSoftSound(soundName, volumeMultiplier = 0.35) {
  if(!audioUnlocked)return;
  if(window.AudioDirector){window.AudioDirector.ui(soundName,volumeMultiplier);return;}
  const sound=gameAudio[soundName];if(!sound||isMuted)return;
  const softSound=sound.cloneNode();softSound.volume=Math.min(1,sound.volume*volumeMultiplier);
  softSound.play().catch(()=>{});
}


/*
  Controle da barra de volume.
  Também salva o volume no navegador.
*/
if (volumeRange) {
  volumeRange.value = String(Math.round(masterVolume*100));
  masterVolume = Number(volumeRange.value) / 100;
  updateAudioVolume();

  volumeRange.addEventListener("input", () => {
    masterVolume = Number(volumeRange.value) / 100;
    if(window.AudioDirector)window.AudioDirector.save("master",masterVolume);
    else localStorage.setItem("dsmon_volume", volumeRange.value);
    updateAudioVolume();
  });
}


/*
  Botão de mutar e desmutar o som.
*/
if (muteButton) {
  updateAudioVolume();

  muteButton.addEventListener("click", (event) => {
    event.stopPropagation();
    unlockAudio();

    isMuted = !isMuted;
    if(window.AudioDirector)window.AudioDirector.save("mute",isMuted);
    else localStorage.setItem("dsmon_muted", String(isMuted));
    updateAudioVolume();

    if (!isMuted) {
      playSound("click");
      if(!window.AudioDirector)gameAudio.background.play().catch(() => {});
    }
  });

  muteButton.addEventListener("pointerenter", () => {
    playSound("hover");
  });
}


/* =========================================================
   5. ESCURECER FUNDO
   ---------------------------------------------------------
   A barra "Escurecer fundo" controla a camada escura
   que fica por cima do vídeo.
   ========================================================= */

if (darknessRange && backgroundDarkness) {
  darknessRange.value = savedSettings.darkness !== null ? savedSettings.darkness : "22";

  function updateBackgroundDarkness() {
    const value = Number(darknessRange.value) / 100;
    backgroundDarkness.style.background = `rgba(0, 0, 0, ${value})`;
  }

  updateBackgroundDarkness();

  darknessRange.addEventListener("input", () => {
    localStorage.setItem("dsmon_darkness", darknessRange.value);
    updateBackgroundDarkness();
  });
}


/* =========================================================
   6. TELA CHEIA
   ---------------------------------------------------------
   Controla o botão "Ativar tela cheia".
   ========================================================= */

function updateFullscreenButton() {
  if (!fullscreenButton) return;

  fullscreenButton.textContent = document.fullscreenElement
    ? "Sair da tela cheia"
    : "Ativar tela cheia";
}


async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }

    updateFullscreenButton();
  } catch (error) {
    console.log("Não foi possível alterar a tela cheia:", error);
  }
}


if (fullscreenButton) {
  fullscreenButton.addEventListener("click", (event) => {
    event.stopPropagation();
    unlockAudio();
    playSound("click");
    toggleFullscreen();
  });

  fullscreenButton.addEventListener("pointerenter", () => {
    playSound("hover");
  });
}

document.addEventListener("fullscreenchange", updateFullscreenButton);


/* =========================================================
   7. TREMOR LEVE DA TELA
   ---------------------------------------------------------
   Dá impacto ao selecionar ações.
   Pode ser desligado nas opções avançadas.
   ========================================================= */

let screenShakeEnabled = savedSettings.screenShake !== "false";


function applyScreenShakeState() {
  if (shakeToggle) {
    shakeToggle.checked = screenShakeEnabled;
  }
}


function triggerScreenShake() {
  if (!gameScreen || !screenShakeEnabled) return;

  gameScreen.classList.remove("screen-shake-now");
  void gameScreen.offsetWidth;
  gameScreen.classList.add("screen-shake-now");

  setTimeout(() => {
    gameScreen.classList.remove("screen-shake-now");
  }, 220);
}


if (shakeToggle) {
  applyScreenShakeState();

  shakeToggle.addEventListener("change", () => {
    screenShakeEnabled = shakeToggle.checked;
    localStorage.setItem("dsmon_screen_shake", String(screenShakeEnabled));

    if (screenShakeEnabled) {
      triggerScreenShake();
    }
  });
}


/* =========================================================
   8. ABRIR MENU PRINCIPAL
   ---------------------------------------------------------
   Quando clicar ou apertar tecla na tela inicial,
   a tela "Pressione para continuar" some e o menu aparece.
   ========================================================= */

let menuIntroSoundTimers = [];


function playMenuIntroSounds() {
  menuIntroSoundTimers.forEach((timer) => {
    clearTimeout(timer);
  });

  menuIntroSoundTimers = [];

  buttons.forEach((button, index) => {
    const timer = setTimeout(() => {
      playSoftSound("hover", 0.28);
    }, 280 + index * 150);

    menuIntroSoundTimers.push(timer);
  });
}

function openMenu() {
  if (menuOpened || isTransitioningToMenu) return;

  unlockAudio();

  isTransitioningToMenu = true;
  pressScreen.classList.add("fade-out");

  setTimeout(() => {
    menuOpened = true;

    pressScreen.classList.add("hidden");
    menuScreen.classList.remove("hidden");

    requestAnimationFrame(() => {
      menuScreen.classList.add("menu-visible");
      forceSelectedButton();
      playMenuIntroSounds();
      isTransitioningToMenu = false;
    });
  }, 650);
}


/*
  Clique geral na tela.
*/
document.addEventListener("click", () => {
  unlockAudio();

  if (!menuOpened) {
    openMenu();
    return;
  }

  if (readyOpened) {
    startFakeGame();
  }
});


/*
  Controle do teclado:
  - W ou seta para cima: sobe no menu
  - S ou seta para baixo: desce no menu
  - Enter: seleciona
  - Esc: volta/fecha painel
*/
document.addEventListener("keydown", (event) => {
  unlockAudio();

  if (!menuOpened) {
    openMenu();
    return;
  }

  if (readyOpened) {
    if (event.key === "Enter") {
      event.preventDefault();
      startFakeGame();
    }

    if (event.key === "Escape") {
      event.preventDefault();
      backToMenuFromReady();
    }

    return;
  }

  if (isLoading) return;

  if (saveSelectPanel && !saveSelectPanel.classList.contains("hidden")) {
    if (event.key === "Escape") {
      event.preventDefault();
      playSound("click");
      closePanels();
      return;
    }

    if (event.key === "ArrowDown" || event.key.toLowerCase() === "s") {
      event.preventDefault();
      selectedSaveSlot = selectedSaveSlot ? (selectedSaveSlot % DSMON_SAVE_SLOT_COUNT) + 1 : 1;
      renderSaveSlots();
      playSound("hover");
      return;
    }

    if (event.key === "ArrowUp" || event.key.toLowerCase() === "w") {
      event.preventDefault();
      selectedSaveSlot = selectedSaveSlot
        ? (selectedSaveSlot - 2 + DSMON_SAVE_SLOT_COUNT) % DSMON_SAVE_SLOT_COUNT + 1
        : 1;
      renderSaveSlots();
      playSound("hover");
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const save = selectedSaveSlot ? readSaveSlot(selectedSaveSlot) : null;
      playSound("click");
      if (save) {
        beginSelectedSave();
      } else {
        beginNewSave();
      }
      return;
    }

    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      eraseSelectedSave();
      return;
    }

    return;
  }

  // Enquanto o jogo DSMON está aberto, o teclado pertence à batalha/telas do jogo.
  if (window.dsmonGameActive) return;

  if (isAnyPanelOpen()) {
    if (event.key === "Escape") {
      playSound("click");
      closePanels();
    }
    return;
  }

  if (event.key === "ArrowDown" || event.key.toLowerCase() === "s") {
    event.preventDefault();

    selectedIndex++;
    if (selectedIndex >= buttons.length) selectedIndex = 0;

    forceSelectedButton();
    playSound("hover");
  }

  if (event.key === "ArrowUp" || event.key.toLowerCase() === "w") {
    event.preventDefault();

    selectedIndex--;
    if (selectedIndex < 0) selectedIndex = buttons.length - 1;

    forceSelectedButton();
    playSound("hover");
  }

  if (event.key === "Enter") {
    event.preventDefault();

    const selectedButton = buttons[selectedIndex];

    if (selectedButton) {
      playSound("click");
      runAction(selectedButton.dataset.action);
    }
  }
});


/* =========================================================
   8. SELEÇÃO DOS BOTÕES DO MENU
   ---------------------------------------------------------
   Essa parte corrige o bug de ficar tudo branco
   quando seleciona muito rápido.
   ========================================================= */

/*
  Força o botão selecionado a ficar amarelo.
  Usa duas classes:
  - selected
  - is-selected

  Também força a cor inline para evitar bug visual.
*/
function forceSelectedButton() {
  buttons.forEach((button, index) => {
    const isSelected = index === selectedIndex;

    button.classList.toggle("selected", isSelected);
    button.classList.toggle("is-selected", isSelected);

    if (isSelected) {
      button.setAttribute("aria-current", "true");
      button.style.color = "#ffd800";
    } else {
      button.removeAttribute("aria-current");
      button.style.color = "";
    }
  });
}


/*
  Muda o botão selecionado.
*/
function setSelectedIndex(index, playHoverSound = true) {
  if (index < 0 || index >= buttons.length) return;
  if (isLoading || readyOpened) return;

  const changed = selectedIndex !== index;

  selectedIndex = index;
  forceSelectedButton();

  if (changed && playHoverSound) {
    playSound("hover");
  }
}


/*
  Eventos do mouse em cada botão do menu.
*/
buttons.forEach((button, index) => {
  button.addEventListener("pointerenter", () => {
    lastHoverIndex = index;
    setSelectedIndex(index, menuOpened);
  });

  button.addEventListener("mousemove", () => {
    if (lastHoverIndex !== index || selectedIndex !== index) {
      lastHoverIndex = index;
      setSelectedIndex(index, false);
    }
  });

  button.addEventListener("pointerleave", () => {
    if (lastHoverIndex === index) {
      lastHoverIndex = -1;
    }

    forceSelectedButton();
  });

  button.addEventListener("click", (event) => {
    event.stopPropagation();

    unlockAudio();

    if (isLoading || readyOpened) return;

    selectedIndex = index;
    forceSelectedButton();

    playSound("click");
    runAction(button.dataset.action);
  });
});

forceSelectedButton();


/* =========================================================
   9. AÇÕES DOS BOTÕES PRINCIPAIS
   ---------------------------------------------------------
   Cada botão possui data-action no HTML:
   - start
   - options
   - credits
   - extras
   ========================================================= */

function runAction(action) {
  triggerScreenShake();

  if (action === "start") {
    openSaveSelectPanel();
    return;
  }

  if (action === "options") {
    openPanel(optionsPanel);
    return;
  }

  if (action === "credits") {
    openPanel(creditsPanel);
    return;
  }

  if (action === "extras") {
    openPanel(extrasPanel);
    return;
  }
  if (action === "types") {
    window.DSMONGlobalTypeGuide?.open();
    return;
  }
}


/* =========================================================
   10. CONFIRMAÇÃO PARA INICIAR
   ---------------------------------------------------------
   Antes do loading, aparece:
   "Deseja realmente iniciar?"
   ========================================================= */

if (confirmStartButton) {
  confirmStartButton.addEventListener("click", (event) => {
    event.stopPropagation();
    unlockAudio();
    playSound("click");
    triggerScreenShake();
    closePanels();
    startLoadingScreen();
  });

  confirmStartButton.addEventListener("pointerenter", () => {
    playSound("hover");
  });
}


if (cancelStartButton) {
  cancelStartButton.addEventListener("click", (event) => {
    event.stopPropagation();
    unlockAudio();
    playSound("click");
    triggerScreenShake();
    closePanels();
  });

  cancelStartButton.addEventListener("pointerenter", () => {
    playSound("hover");
  });
}


/* =========================================================
   11. PAINÉIS
   ---------------------------------------------------------
   Controla abrir e fechar:
   - Opções
   - Créditos
   - Extras
   - Confirmação
   ========================================================= */

function isAnyPanelOpen() {
  return (
    (optionsPanel && !optionsPanel.classList.contains("hidden")) ||
    (creditsPanel && !creditsPanel.classList.contains("hidden")) ||
    (extrasPanel && !extrasPanel.classList.contains("hidden")) ||
    (confirmPanel && !confirmPanel.classList.contains("hidden")) ||
    (saveSelectPanel && !saveSelectPanel.classList.contains("hidden")) ||
    (quizPanel && !quizPanel.classList.contains("hidden"))
  );
}


function openPanel(panel) {
  if (!panel) return;

  closePanels();

  panel.classList.remove("hidden");
  panel.classList.remove("panel-open");

  requestAnimationFrame(() => {
    panel.classList.add("panel-open");
  });
}


function closePanels() {
  [optionsPanel, creditsPanel, extrasPanel, confirmPanel, saveSelectPanel, quizPanel].forEach((panel) => {
    if (!panel) return;

    panel.classList.add("hidden");
    panel.classList.remove("panel-open");
  });

  forceSelectedButton();
}


/*
  Botões com data-close-panel fecham qualquer painel aberto.
*/
document.querySelectorAll("[data-close-panel]").forEach((button) => {
  button.addEventListener("pointerenter", () => {
    playSound("hover");
  });

  button.addEventListener("click", (event) => {
    event.stopPropagation();

    unlockAudio();
    playSound("click");
    triggerScreenShake();

    closePanels();
  });
});


/* =========================================================
   CONTROLES DA TELA DE SAVE
   ========================================================= */
if (loadSaveButton) {
  loadSaveButton.addEventListener("click", (event) => {
    event.stopPropagation();
    unlockAudio();
    playSound("click");
    triggerScreenShake();
    beginSelectedSave();
  });

  loadSaveButton.addEventListener("pointerenter", () => {
    if (!loadSaveButton.disabled) playSound("hover");
  });
}

if (newSaveButton) {
  newSaveButton.addEventListener("click", (event) => {
    event.stopPropagation();
    unlockAudio();
    playSound("click");
    triggerScreenShake();
    beginNewSave();
  });

  newSaveButton.addEventListener("pointerenter", () => {
    if (!newSaveButton.disabled) playSound("hover");
  });
}

if (deleteSaveButton) {
  deleteSaveButton.addEventListener("click", (event) => {
    event.stopPropagation();
    unlockAudio();
    eraseSelectedSave();
  });

  deleteSaveButton.addEventListener("pointerenter", () => {
    if (!deleteSaveButton.disabled) playSound("hover");
  });
}


/* =========================================================
   12. TELA DE LOADING
   ---------------------------------------------------------
   Simula carregamento do mundo com porcentagem,
   frases e dicas diferentes. que vamos alterar ainda
   ========================================================= */

function startLoadingScreen() {
  if (isLoading) return;

  isLoading = true;
  readyOpened = false;

  menuScreen.classList.add("hidden");
  closePanels();
  loadingScreen.classList.remove("hidden");
  readyScreen.classList.add("hidden");

  let progress = 0;
  let lastStage = -1;

  loadingProgress.style.width = "0%";
  loadingPercent.textContent = "0%";
  loadingText.textContent = "Carregando DSMON";
  loadingPhase.textContent = "Inicializando sistema...";
  loadingTip.textContent = "Preparando sua jornada de treinador...";

  const stages = [
    {
      threshold: 0,
      text: "Carregando DSMON",
      phase: "Inicializando sistema...",
      tip: "Preparando sua jornada de treinador..."
    },
    {
      threshold: 10,
      text: "Carregando arena",
      phase: "Montando campo de batalha...",
      tip: "Escolha bem seu DSMON antes de entrar em combate."
    },
    {
      threshold: 22,
      text: "Carregando criaturas",
      phase: "Despertando DSMONs...",
      tip: "Cada DSMON pode ter habilidades diferentes."
    },
    {
      threshold: 35,
      text: "Carregando treinadores",
      phase: "Chamando adversários...",
      tip: "Treinadores fortes aparecem quando você evolui."
    },
    {
      threshold: 48,
      text: "Carregando habilidades",
      phase: "Preparando ataques especiais...",
      tip: "Use habilidades no momento certo para vencer."
    },
    {
      threshold: 62,
      text: "Carregando inventário",
      phase: "Organizando itens...",
      tip: "Itens podem ajudar durante batalhas difíceis."
    },
    {
      threshold: 76,
      text: "Carregando mapa",
      phase: "Abrindo regiões...",
      tip: "Explore novas áreas para encontrar DSMONs raros."
    },
    {
      threshold: 88,
      text: "Carregando energia",
      phase: "Sincronizando batalha...",
      tip: "Sua aventura está quase começando."
    },
    {
      threshold: 96,
      text: "Entrando no mundo DSMON",
      phase: "Finalizando preparação...",
      tip: "Prepare-se para capturar, treinar e batalhar."
    }
  ];

  function updateLoadingStage(currentProgress) {
    let currentStageIndex = 0;

    for (let i = 0; i < stages.length; i++) {
      if (currentProgress >= stages[i].threshold) {
        currentStageIndex = i;
      }
    }

    if (currentStageIndex !== lastStage) {
      lastStage = currentStageIndex;
      loadingText.textContent = stages[currentStageIndex].text;
      loadingPhase.textContent = stages[currentStageIndex].phase;
      loadingTip.textContent = stages[currentStageIndex].tip;
    }
  }

  updateLoadingStage(progress);

  /*
    Duração total do carregamento.
    54000 = 54 segundos.
    Assim cada frase fica tempo suficiente para ler com calma.
  */
  const loadingDuration = 3000;
  const loadingStartedAt = Date.now();

  const interval = setInterval(() => {
    const elapsed = Date.now() - loadingStartedAt;

    progress = Math.min(100, (elapsed / loadingDuration) * 100);

    updateLoadingStage(progress);

    const roundedProgress = Math.floor(progress);
    loadingProgress.style.width = roundedProgress + "%";
    loadingPercent.textContent = roundedProgress + "%";

    if (progress >= 100) {
      clearInterval(interval);

      loadingText.textContent = "DSMON carregado";
      loadingPhase.textContent = "Tudo pronto!";
      loadingTip.textContent = "Entrando na aventura...";

      setTimeout(() => {
        showReadyScreen();
      }, 1800);
    }
  }, 120);
}


/* =========================================================
   13. TELA FINAL DEPOIS DO LOADING
   ---------------------------------------------------------
   Quando o loading chega em 100%, abre a tela:
   "Bem-vindo à aventura".
   ========================================================= */

function showReadyScreen() {
  isLoading = false;
  readyOpened = true;

  loadingScreen.classList.add("hidden");
  readyScreen.classList.remove("hidden");
}


/*
  Como ainda não existe jogo real, essa função volta para o menu.
*/
function startFakeGame() {
  if (!readyOpened) return;

  playSound("click");
  readyOpened = false;
  readyScreen.classList.add("hidden");

  // A abertura original do DSMON permanece, mas a aventura agora
  // começa pela história no mapa. Os cards só aparecem no laboratório.
  if (typeof window.dsmonStartStory === "function") {
    window.dsmonStartStory();
  }
}


function backToMenuFromReady() {
  readyOpened = false;

  readyScreen.classList.add("hidden");
  menuScreen.classList.remove("hidden");

  requestAnimationFrame(() => {
    menuScreen.classList.add("menu-visible");
    forceSelectedButton();
  });
}


if (readyBackButton) {
  readyBackButton.addEventListener("click", (event) => {
    event.stopPropagation();
    unlockAudio();
    playSound("click");
    backToMenuFromReady();
  });

  readyBackButton.addEventListener("pointerenter", () => {
    playSound("hover");
  });
}


/* =========================================================
   14. PARTÍCULAS DO FUNDO
   ---------------------------------------------------------
   Usa canvas para criar pontinhos/brilhos caindo na tela.
   ========================================================= */

const canvas = document.getElementById("particlesCanvas");
const ctx = canvas.getContext("2d", { alpha: true });

let particles = [];
let particleSpeed = savedSettings.particlesSpeed !== null ? Number(savedSettings.particlesSpeed) : 4;
let visualQuality = savedSettings.visualQuality || "medium";
let particleCount = getParticleCountByQuality(visualQuality);
let lastFrameTime = 0;


function getSafeVisualQuality(quality) {
  if (quality === "low" || quality === "medium" || quality === "high") {
    return quality;
  }

  return "medium";
}


function getParticleCountByQuality(quality) {
  const safeQuality = getSafeVisualQuality(quality);

  if (safeQuality === "low") return 18;
  if (safeQuality === "high") return 64;

  return 38;
}


function applyVisualQualityState() {
  visualQuality = getSafeVisualQuality(visualQuality);
  particleCount = getParticleCountByQuality(visualQuality);

  if (gameScreen) {
    gameScreen.classList.remove("quality-low", "quality-medium", "quality-high");
    gameScreen.classList.add(`quality-${visualQuality}`);
  }

  qualityButtons.forEach((button) => {
    const isActive = button.dataset.quality === visualQuality;

    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}


function resizeCanvas() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);

  canvas.width = Math.floor(window.innerWidth * pixelRatio);
  canvas.height = Math.floor(window.innerHeight * pixelRatio);

  canvas.style.width = window.innerWidth + "px";
  canvas.style.height = window.innerHeight + "px";

  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}


function createParticles() {
  particles = [];

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 2 + 1,
      speedY: Math.random() * particleSpeed + 0.4,
      opacity: Math.random() * 0.7 + 0.2
    });
  }
}


function drawParticles(time) {
  const frameDelay = visualQuality === "low" ? 45 : visualQuality === "high" ? 25 : 33;

  if (time - lastFrameTime < frameDelay) {
    requestAnimationFrame(drawParticles);
    return;
  }

  lastFrameTime = time;

  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  particles.forEach((particle) => {
    ctx.globalAlpha = particle.opacity;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(particle.x, particle.y, particle.size, particle.size);

    particle.y += particle.speedY * 0.35;

    if (particle.y > window.innerHeight) {
      particle.y = -10;
      particle.x = Math.random() * window.innerWidth;
    }
  });

  ctx.globalAlpha = 1;
  requestAnimationFrame(drawParticles);
}


let resizeTimeout = null;

window.addEventListener("resize", () => {
  if (resizeTimeout) {
    clearTimeout(resizeTimeout);
  }

  resizeTimeout = setTimeout(() => {
    resizeCanvas();
    createParticles();
  }, 150);
});

applyVisualQualityState();
resizeCanvas();
createParticles();
requestAnimationFrame(drawParticles);


/*
  Controle da velocidade das partículas.
*/
if (speedRange) {
  speedRange.value = String(particleSpeed);

  speedRange.addEventListener("input", () => {
    particleSpeed = Number(speedRange.value);
    localStorage.setItem("dsmon_particles_speed", speedRange.value);
    createParticles();
  });
}


/*
  Controle da qualidade visual.
  Usa botões pixelados no lugar do select padrão do navegador.
*/
qualityButtons.forEach((button) => {
  button.addEventListener("pointerenter", () => {
    playSound("hover");
  });

  button.addEventListener("click", (event) => {
    event.stopPropagation();
    unlockAudio();

    visualQuality = getSafeVisualQuality(button.dataset.quality);
    localStorage.setItem("dsmon_visual_quality", visualQuality);
    applyVisualQualityState();
    createParticles();
    playSound("click");
  });
});


/* =========================================================
   15. ANIMAÇÃO DA LOGO
   ---------------------------------------------------------
   Liga ou desliga a animação flutuante da logo.
   ========================================================= */

function applyLogoAnimationState() {
  const logo = document.querySelector(".game-logo");

  if (!logo || !logoAnimationToggle) return;

  logo.classList.toggle("logo-animation-enabled", logoAnimationToggle.checked);
}


if (logoAnimationToggle) {
  if (savedSettings.logoAnimation !== null) {
    logoAnimationToggle.checked = savedSettings.logoAnimation === "true";
  }

  applyLogoAnimationState();

  logoAnimationToggle.addEventListener("change", () => {
    localStorage.setItem("dsmon_logo_animation", String(logoAnimationToggle.checked));
    applyLogoAnimationState();
    playSound("click");
  });
}


/* =========================================================
   PROTEÇÃO VISUAL - NÃO DEIXA COPIAR TEXTOS DO JOGO
   ---------------------------------------------------------
   Bloqueia seleção, copiar, recortar, menu do botão direito
   e arrastar imagens/vídeos.
   ========================================================= */

(function () {
  const antiCopyStyle = document.createElement("style");

  antiCopyStyle.textContent = `
    html,
    body,
    body * {
      -webkit-user-select: none !important;
      -moz-user-select: none !important;
      -ms-user-select: none !important;
      user-select: none !important;
      -webkit-touch-callout: none !important;
    }

    img,
    video {
      -webkit-user-drag: none !important;
      user-drag: none !important;
    }
  `;

  document.head.appendChild(antiCopyStyle);

  ["copy", "cut", "selectstart", "contextmenu", "dragstart"].forEach(function (eventName) {
    document.addEventListener(eventName, function (event) {
      // Campos editáveis (como o desafio Hard) precisam aceitar digitação e seleção.
      if (event.target.closest?.("input, textarea, #quizPanel")) return;
      event.preventDefault();
    });
  });
})();


// Audio expansion: uses the original `.option-row` design, no alternate menu.
for (const [id, channel] of [['dsmonMusicRange','music'],['dsmonSfxRange','sfx'],['dsmonAmbientRange','ambient']]) {
  const slider=document.getElementById(id);
  if(!slider)continue;
  slider.value=String(Math.round((window.AudioDirector?.getSettings()?.[channel]??({music:.35,sfx:.65,ambient:.40}[channel]))*100));
  slider.addEventListener('input',()=>window.AudioDirector?.save(channel,Number(slider.value)/100));
}

// Synchronize the existing mute label when the M shortcut is pressed inside the map iframe.
window.addEventListener('dsmon-audio-settings-changed',()=>{
  const values=window.AudioDirector?.getSettings();
  if(!values)return;
  isMuted=values.mute;masterVolume=values.master;
  if(volumeRange)volumeRange.value=String(Math.round(values.master*100));
  for(const [id,k] of [['dsmonMusicRange','music'],['dsmonSfxRange','sfx'],['dsmonAmbientRange','ambient']]){
    const input=document.getElementById(id);if(input)input.value=String(Math.round(values[k]*100));
  }
  updateAudioVolume();
});
