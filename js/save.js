/* =========================================================
   SISTEMA DE SAVE DO DSMON - LEIA ANTES DE ALTERAR
   Cada slot é independente e fica no localStorage do navegador.
   Inclui níveis, vitórias e modificadores recebidos no quiz.
   Mantém migração de saves antigos e permite criar, continuar
   e excluir arquivos pelo menu. Não exige banco de dados.
   ========================================================= */

/* =========================================================
   SISTEMA DE SAVE - 3 ARQUIVOS INDEPENDENTES
   ---------------------------------------------------------
   Cada slot guarda:
   - progresso das criaturas/evoluções
   - quantidade de vitórias
   - data de criação
   - último acesso

   O save antigo de slot único também é migrado automaticamente
   para o primeiro arquivo, evitando perda do progresso existente.
   ========================================================= */
const DSMON_SAVE_VERSION = 2;
const DSMON_SAVE_SLOT_COUNT = 3;
const DSMON_SAVE_PREFIX = "dsmon_save_slot_";
const DSMON_ACTIVE_SAVE_KEY = "dsmon_active_save_slot";

let selectedSaveSlot = null;

function getSaveKey(slot) {
  return `${DSMON_SAVE_PREFIX}${slot}`;
}

function createEmptySave(slot) {
  const now = Date.now();
  return {
    version: DSMON_SAVE_VERSION,
    slot,
    name: `DSMON ${String(slot).padStart(2, "0")}`,
    createdAt: now,
    updatedAt: now,
    victories: 0,
    creatureStats: {},
    // Alterações temporárias/de longo prazo das respostas do quiz por slot.
    quizModifiers: { hp: 0, attack: 0, defense: 0 },
    quizCompleted: false,
    quizDifficulty: null,
    characterAppearance: null,
    worldState: null
  };
}

function normalizeSaveData(raw, slot) {
  if (!raw || typeof raw !== "object") return null;

  const normalized = createEmptySave(slot);
  normalized.version = Math.max(DSMON_SAVE_VERSION, Number(raw.version) || 1);
  normalized.name = typeof raw.name === "string" && raw.name.trim()
    ? raw.name.trim()
    : normalized.name;
  normalized.createdAt = Number(raw.createdAt) || normalized.createdAt;
  normalized.updatedAt = Number(raw.updatedAt) || normalized.createdAt;
  normalized.victories = Math.max(0, Number(raw.victories) || 0);
  normalized.creatureStats = raw.creatureStats && typeof raw.creatureStats === "object"
    ? raw.creatureStats
    : {};

  // Saves anteriores não possuem quizModifiers: começam com os bônus zerados.
  const modifiers = raw.quizModifiers && typeof raw.quizModifiers === "object" ? raw.quizModifiers : {};
  normalized.quizModifiers = {
    hp: Math.max(-30, Math.min(60, Number(modifiers.hp) || 0)),
    attack: Math.max(-10, Math.min(20, Number(modifiers.attack) || 0)),
    defense: Math.max(-12, Math.min(20, Number(modifiers.defense) || 0))
  };

  // Preserva o quiz já realizado em saves de versões anteriores.
  // Bônus existentes indicam que o jogador já respondeu perguntas.
  const hasPriorQuizEffects = Object.values(normalized.quizModifiers)
    .some((value) => value !== 0);
  normalized.quizCompleted = raw.quizCompleted === true ||
    (raw.quizCompleted == null && hasPriorQuizEffects);
  // Saves antigos não registravam a dificuldade inicial. Para não obrigar
  // o jogador a escolhê-la novamente, continuam no Fácil por compatibilidade.
  normalized.quizDifficulty = ["easy", "medium", "hard"].includes(raw.quizDifficulty)
    ? raw.quizDifficulty : (normalized.quizCompleted ? "easy" : null);

  const allowedModels=new Set(['player','villager_azul','villager_verde','villager2_turquesa',
    'villager2_violeta','picnic_roxo','scout_verde','scout_vermelho']);
  const appearance=raw.characterAppearance || raw.worldState?.characterAppearance;
  if(appearance?.completed === true && allowedModels.has(appearance.model)){
    normalized.characterAppearance={model:appearance.model,completed:true,version:1};
  }

  // Mantém também o estado do mapa do FireRed no MESMO slot DSMON.
  // O antigo normalizeSaveData descartava chaves desconhecidas, perdendo o mapa.
  if (raw.worldState && typeof raw.worldState === "object" &&
      typeof raw.worldState.map === "string" && Array.isArray(raw.worldState.party)) {
    normalized.worldState = raw.worldState;
  }
  return normalized;
}

function readSaveSlot(slot) {
  if (slot < 1 || slot > DSMON_SAVE_SLOT_COUNT) return null;

  try {
    const raw = localStorage.getItem(getSaveKey(slot));
    if (!raw) return null;
    return normalizeSaveData(JSON.parse(raw), slot);
  } catch (error) {
    console.warn(`Save ${slot} danificado. Tentando recuperar a cópia de segurança:`, error);
    try {
      const backup=localStorage.getItem(`dsmon_save_backup_slot_${slot}`);
      return backup ? normalizeSaveData(JSON.parse(backup),slot) : null;
    } catch (recoverError) {
      console.warn(`Também não foi possível recuperar o backup do slot ${slot}.`,recoverError);
      return null;
    }
  }
}

function writeSaveSlot(slot, data) {
  // Transação administrativa de teste: não gravar nem sobrescrever o backup.
  // A liberação e o salvamento explícito são controlados no vínculo do mapa.
  if(window.DSMONAdminSaveIsolation?.active &&
     window.DSMONAdminSaveIsolation.slot===slot &&
     !window.DSMONAdminSaveIsolation.bypass)return true;
  const normalized = normalizeSaveData(data, slot);
  if (!normalized) return false;

  normalized.slot = slot;
  normalized.updatedAt = Date.now();

  try {
    // Não apaga o save original antes da gravação. Mantém o último conteúdo válido como backup.
    const previous=localStorage.getItem(getSaveKey(slot));
    if(previous){
      try {const parsed=JSON.parse(previous);if(normalizeSaveData(parsed,slot))
        localStorage.setItem(`dsmon_save_backup_slot_${slot}`,previous);
      } catch (invalidOld) { /* preserve existing known-good backup */ }
    }
    localStorage.setItem(getSaveKey(slot), JSON.stringify(normalized));
    return true;
  } catch (error) {
    console.warn(`Não foi possível salvar o slot ${slot}:`, error);
    return false;
  }
}

function getActiveSaveSlot() {
  const slot = Number(localStorage.getItem(DSMON_ACTIVE_SAVE_KEY));
  return Number.isInteger(slot) && slot >= 1 && slot <= DSMON_SAVE_SLOT_COUNT ? slot : null;
}

function getActiveSaveData() {
  const slot = getActiveSaveSlot();
  return slot ? readSaveSlot(slot) : null;
}

function setActiveSaveSlot(slot) {
  if (slot < 1 || slot > DSMON_SAVE_SLOT_COUNT) return false;

  localStorage.setItem(DSMON_ACTIVE_SAVE_KEY, String(slot));
  const save = readSaveSlot(slot);

  if (save) writeSaveSlot(slot, save);
  return true;
}

function migrateLegacySave() {
  const hasAnySlot = Array.from({ length: DSMON_SAVE_SLOT_COUNT }, (_, index) => index + 1)
    .some((slot) => localStorage.getItem(getSaveKey(slot)) !== null);

  if (hasAnySlot) return;

  const oldStatsRaw = localStorage.getItem("dsmon_creature_stats");
  const oldVictoriesRaw = localStorage.getItem("dsmon_victories");

  if (oldStatsRaw === null && oldVictoriesRaw === null) return;

  const migrated = createEmptySave(1);

  try {
    const stats = JSON.parse(oldStatsRaw || "{}");
    if (stats && typeof stats === "object") migrated.creatureStats = stats;
  } catch (error) {
    migrated.creatureStats = {};
  }

  migrated.victories = Math.max(0, Number(oldVictoriesRaw || 0));
  writeSaveSlot(1, migrated);
  localStorage.setItem(DSMON_ACTIVE_SAVE_KEY, "1");

  localStorage.removeItem("dsmon_creature_stats");
  localStorage.removeItem("dsmon_victories");
}

function createNewSave(slot) {
  if (readSaveSlot(slot)) return false;

  const save = createEmptySave(slot);
  if (!writeSaveSlot(slot, save)) return false;

  setActiveSaveSlot(slot);
  return true;
}

function deleteSaveSlot(slot) {
  // Mantem o comportamento de exclusao por slot. Se o armazenamento falhar,
  // restaura o valor original antes de informar erro ao usuario.
  if (!Number.isInteger(slot) || slot < 1 || slot > DSMON_SAVE_SLOT_COUNT) return false;
  if (!readSaveSlot(slot)) return false;
  const key = getSaveKey(slot);
  const backupKey = `dsmon_save_backup_slot_${slot}`;
  let previous = null;
  let previousBackup = null;
  let previousActive = null;
  try {
    previous = localStorage.getItem(key);
    previousBackup = localStorage.getItem(backupKey);
    previousActive = localStorage.getItem(DSMON_ACTIVE_SAVE_KEY);
    if (previous === null) return false;
    localStorage.removeItem(key);
    localStorage.removeItem(backupKey);
    if (localStorage.getItem(key) !== null || localStorage.getItem(backupKey) !== null)
      throw new Error("Falha ao remover o arquivo e sua copia de seguranca.");
    if (previousActive === String(slot)) localStorage.removeItem(DSMON_ACTIVE_SAVE_KEY);
    if (selectedSaveSlot === slot) selectedSaveSlot = null;
    return true;
  } catch (error) {
    console.error(`[DSMON] Falha ao excluir o slot ${slot}:`, error);
    try {
      if (previous !== null && localStorage.getItem(key) !== previous)
        localStorage.setItem(key, previous);
      if (previousBackup !== null && localStorage.getItem(backupKey) !== previousBackup)
        localStorage.setItem(backupKey, previousBackup);
      if (previousActive !== null && localStorage.getItem(DSMON_ACTIVE_SAVE_KEY) !== previousActive)
        localStorage.setItem(DSMON_ACTIVE_SAVE_KEY, previousActive);
    } catch (restoreError) {
      console.error("[DSMON] O navegador bloqueou a restauracao do slot:", restoreError);
    }
    return false;
  }
}

function updateActiveSave(mutator) {
  const slot = getActiveSaveSlot();
  if (!slot) return false;

  const save = readSaveSlot(slot);
  if (!save) return false;

  mutator(save);
  return writeSaveSlot(slot, save);
}

function saveActiveGameData() {
  return updateActiveSave(() => {});
}

function formatSaveDate(timestamp) {
  if (!timestamp) return "Sem data";

  try {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date(timestamp));
  } catch (error) {
    return "Sem data";
  }
}

function getSaveSummary(save) {
  if (!save) {
    return {
      line: "Nenhum progresso criado neste slot.",
      status: "NOVO ARQUIVO"
    };
  }

  const levels = Object.values(save.creatureStats || {})
    .map((entry) => Number(entry?.level) || 1);
  const maxLevel = levels.length ? Math.max(...levels) : 1;
  const victories = Number(save.victories) || 0;

  return {
    line: `Vitórias: ${victories} • Melhor evolução: Lv.${maxLevel}`,
    status: "ARQUIVO"
  };
}

function renderSaveSlots() {
  if (!saveSlotsList) return;

  const existingSlots = Array.from({ length: DSMON_SAVE_SLOT_COUNT }, (_, index) => index + 1)
    .map((slot) => ({ slot, save: readSaveSlot(slot) }));

  if (!selectedSaveSlot) {
    const active = getActiveSaveSlot();
    const firstEmpty = existingSlots.find((entry) => !entry.save);
    selectedSaveSlot = active || firstEmpty?.slot || 1;
  }

  if (selectedSaveSlot < 1 || selectedSaveSlot > DSMON_SAVE_SLOT_COUNT) {
    selectedSaveSlot = 1;
  }

  saveSlotsList.innerHTML = existingSlots.map(({ slot, save }) => {
    const selected = selectedSaveSlot === slot;
    const summary = getSaveSummary(save);
    const classes = `save-slot${selected ? " selected" : ""}${save ? "" : " empty"}`;
    const title = save ? save.name : "[ EMPTY ]";
    const time = save
      ? `Último acesso: ${formatSaveDate(save.updatedAt)}`
      : "Slot disponível para um novo jogo";

    return `
      <button class="${classes}" data-save-slot="${slot}" type="button" aria-pressed="${selected}">
        <span class="save-slot-number">${String(slot).padStart(2, "0")}</span>
        <span class="save-slot-main">
          <strong class="save-slot-title">${title}</strong>
          <span class="save-slot-line">${summary.line}</span>
          <span class="save-slot-time">${time}</span>
        </span>
        <span class="save-slot-status">${summary.status}</span>
      </button>
    `;
  }).join("");

  saveSlotsList.querySelectorAll("[data-save-slot]").forEach((button) => {
    const slot = Number(button.dataset.saveSlot);

    button.addEventListener("pointerenter", () => {
      playSound("hover");
    });

    button.addEventListener("click", (event) => {
      event.stopPropagation();
      unlockAudio();
      selectedSaveSlot = slot;
      playSound("click");
      triggerScreenShake();
      renderSaveSlots();
    });
  });

  updateSaveButtons();
}

function updateSaveButtons() {
  if (!loadSaveButton || !newSaveButton || !deleteSaveButton) return;

  const save = selectedSaveSlot ? readSaveSlot(selectedSaveSlot) : null;
  const hasSave = Boolean(save);

  loadSaveButton.disabled = !hasSave;
  deleteSaveButton.disabled = !hasSave;
  newSaveButton.disabled = hasSave;

  if (saveSelectHint) {
    if (save) {
      saveSelectHint.textContent = `Arquivo ${String(selectedSaveSlot).padStart(2, "0")} selecionado • ${save.name}`;
    } else {
      saveSelectHint.textContent = `Slot ${String(selectedSaveSlot).padStart(2, "0")} livre • um novo jogo será criado aqui.`;
    }
  }
}

function openSaveSelectPanel() {
  selectedSaveSlot = null;
  migrateLegacySave();
  renderSaveSlots();
  openPanel(saveSelectPanel);
}

function beginSelectedSave() {
  if (!selectedSaveSlot) return;
  const save = readSaveSlot(selectedSaveSlot);
  if (!save) return;

  setActiveSaveSlot(selectedSaveSlot);
  saveActiveGameData();
  closePanels();
  if (getActiveSaveData()?.quizCompleted) {
    // Saves antigos com mundo iniciado não serão obrigados a personalizar.
    // Saves novos, com quiz já concluído, voltam ao criador se faltou confirmar.
    startAdventureWithCharacter();
  } else {
    beginProgrammingChallenge();
  }
}

function beginNewSave() {
  if (!selectedSaveSlot || readSaveSlot(selectedSaveSlot)) return;
  if (!createNewSave(selectedSaveSlot)) return;

  closePanels();
  beginProgrammingChallenge();
}

function startAdventureWithCharacter(force=false) {
  const save=getActiveSaveData();
  const creator=window.dsmonCharacterCreator;
  if(creator && (force || creator.needsNewCharacter(save))) {
    closePanels();
    creator.open({initial:save?.characterAppearance?.model || 'player',
      onConfirm:(choice)=>{
        if(creator.saveChoice(choice))startLoadingScreen();
        else {console.warn('[DSMON] Não foi possível salvar personagem');openSaveSelectPanel();}
      },
      onBack:()=>openSaveSelectPanel()
    });
    return;
  }
  startLoadingScreen();
}

/* Abre o quiz após o save ter sido escolhido (ou criado).
   Somente quando a rodada termina é que iniciamos o loading. */
function beginProgrammingChallenge() {
  if (!window.dsmonQuiz) {
    console.error("Não foi possível carregar o módulo de perguntas.");
    openSaveSelectPanel();
    return;
  }
  window.dsmonQuiz.open(() => {
    closePanels();
    startAdventureWithCharacter(true);
  });
}

/* Uma unica confirmacao ativa; o slot e o conteudo sao fixados ao abrir.
   A exclusao nunca depende da selecao que possa mudar por outra interface. */
const saveEraseDialog = {
  slot: null, originalRaw: null, busy: false, closing: false, closeTimer: null
};

const saveEraseOverlay = document.getElementById("saveConfirmOverlay");
const saveEraseCancel = document.getElementById("saveConfirmCancel");
const saveEraseDelete = document.getElementById("saveConfirmDelete");
const saveEraseDescription = document.getElementById("saveConfirmDescription");
const saveEraseError = document.getElementById("saveConfirmError");

function isSaveEraseVisible() {
  return Boolean(saveEraseOverlay && !saveEraseOverlay.classList.contains("hidden"));
}

function showSaveEraseError(message) {
  saveEraseError.textContent = message;
  saveEraseError.classList.remove("hidden");
}

function closeSaveEraseDialog() {
  if (!isSaveEraseVisible() || saveEraseDialog.busy || saveEraseDialog.closing) return;
  saveEraseDialog.closing = true;
  saveEraseOverlay.classList.add("is-closing");
  saveEraseOverlay.setAttribute("aria-hidden", "true");
  const finish = () => {
    saveEraseOverlay.classList.add("hidden");
    saveEraseOverlay.classList.remove("is-closing");
    saveEraseDialog.closing = false;
    saveEraseDialog.slot = null;
    saveEraseDialog.originalRaw = null;
    saveEraseDialog.closeTimer = null;
    if (saveSelectPanel && !saveSelectPanel.classList.contains("hidden") &&
        deleteSaveButton && !deleteSaveButton.disabled) deleteSaveButton.focus();
    else if (saveSelectPanel && !saveSelectPanel.classList.contains("hidden"))
      saveSlotsList?.querySelector('[data-save-slot]')?.focus();
  };
  // Fecha com transicao curta. Nao permite a abertura de um segundo modal.
  saveEraseDialog.closeTimer = setTimeout(finish, 180);
}

function eraseSelectedSave() {
  if (!saveEraseOverlay || isSaveEraseVisible() || saveEraseDialog.busy) return;
  if (!saveSelectPanel || saveSelectPanel.classList.contains("hidden")) return;
  const slot = selectedSaveSlot;
  if (!Number.isInteger(slot) || slot < 1 || slot > DSMON_SAVE_SLOT_COUNT) return;
  const save = readSaveSlot(slot);
  if (!save) return;

  // Registra o slot ANTES da confirmacao, para nunca apagar outro arquivo.
  saveEraseDialog.slot = slot;
  try {
    saveEraseDialog.originalRaw = localStorage.getItem(getSaveKey(slot));
  } catch (error) {
    console.error("[DSMON] Não foi possível consultar o save:", error);
    if (saveSelectHint) saveSelectHint.textContent = "Não foi possível ler este save. Tente novamente.";
    return;
  }
  if (saveEraseDialog.originalRaw === null) return;
  saveEraseDialog.busy = false;
  saveEraseDialog.closing = false;
  saveEraseError.textContent = "";
  saveEraseError.classList.add("hidden");
  saveEraseCancel.disabled = false;
  saveEraseDelete.disabled = false;
  saveEraseDescription.textContent = `Tem certeza que deseja apagar o arquivo ${save.name}?`;
  saveEraseOverlay.classList.remove("hidden", "is-closing");
  saveEraseOverlay.setAttribute("aria-hidden", "false");
  saveEraseCancel.focus({ preventScroll: true });
}

function confirmSaveErasure() {
  if (!isSaveEraseVisible() || saveEraseDialog.busy || saveEraseDialog.closing) return;
  const slot = saveEraseDialog.slot;
  // Alteracoes externas e troca inesperada de selecao invalidam o pedido.
  let unchanged = false;
  try {
    unchanged = selectedSaveSlot === slot &&
      localStorage.getItem(getSaveKey(slot)) === saveEraseDialog.originalRaw;
  } catch (error) {
    console.error("[DSMON] Falha ao verificar o save:", error);
  }
  if (!unchanged) {
    showSaveEraseError("Este save foi alterado ou não pôde ser lido. Feche a janela e selecione o arquivo novamente.");
    saveEraseCancel.focus();
    return;
  }
  saveEraseDialog.busy = true;
  saveEraseDelete.disabled = true;
  saveEraseCancel.disabled = true;
  const deleted = deleteSaveSlot(slot);
  saveEraseDialog.busy = false;
  if (!deleted) {
    saveEraseCancel.disabled = false;
    saveEraseDelete.disabled = false;
    showSaveEraseError("Não foi possível apagar o save. Seus dados foram preservados sempre que possível.");
    saveEraseCancel.focus();
    return;
  }
  playSound("click");
  renderSaveSlots();
  if (saveSelectHint) saveSelectHint.textContent = `Arquivo ${String(slot).padStart(2, "0")} apagado.`;
  closeSaveEraseDialog();
}

// Apenas os botoes podem confirmar; o fundo nunca apaga e ESC cancela.
if (saveEraseOverlay && saveEraseCancel && saveEraseDelete) {
  saveEraseOverlay.addEventListener("click", event => event.stopPropagation());
  saveEraseCancel.addEventListener("click", event => {
    event.stopPropagation();
    if (!saveEraseDialog.busy) { playSound("click"); closeSaveEraseDialog(); }
  });
  saveEraseDelete.addEventListener("click", event => {
    event.stopPropagation();
    confirmSaveErasure();
  });
  // Captura antes dos atalhos do menu (Delete, Enter, Esc, setas e W/S).
  document.addEventListener("keydown", event => {
    if (!isSaveEraseVisible()) return;
    event.stopImmediatePropagation();
    const key = event.key;
    if (key === "Escape") {
      event.preventDefault();
      if (!saveEraseDialog.busy) { playSound("click"); closeSaveEraseDialog(); }
    } else if (key === "Tab") {
      event.preventDefault();
      const next = document.activeElement === saveEraseCancel ? saveEraseDelete : saveEraseCancel;
      (saveEraseDialog.busy ? saveEraseCancel : next).focus();
    } else if (key === "ArrowLeft" || key === "ArrowRight") {
      event.preventDefault();
      (document.activeElement === saveEraseCancel ? saveEraseDelete : saveEraseCancel).focus();
    } else if (key === "Enter" || key === " ") {
      event.preventDefault();
      if (!saveEraseDialog.busy && !saveEraseDialog.closing) {
        (document.activeElement === saveEraseDelete ? saveEraseDelete : saveEraseCancel).click();
      }
    } else {
      // Letras, Delete e Backspace nao acionam o menu sob o modal.
      event.preventDefault();
    }
  }, true);
}


migrateLegacySave();


