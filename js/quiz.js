/* =========================================================
   QUIZ DE PROGRAMAÇÃO
   - O save é escolhido antes do quiz (no menu-save.js).
   - São sorteadas 3 perguntas DIFERENTES do nível escolhido.
   - Todos os níveis têm alternativas; em PRATICANDO também é possível digitar.
   - Acertar aumenta HP máximo, ataque OU defesa aleatoriamente.
     Errar reduz um desses atributos. Tudo fica salvo por slot.
   - Os bônus serão aplicados à criatura pelo battle.js.
   ========================================================= */
(() => {
  "use strict";

  const panel = document.getElementById("quizPanel");
  if (!panel) return;

  const subtitle = document.getElementById("quizSubtitle");
  const levels = document.getElementById("quizChooseDifficulty");
  const questionArea = document.getElementById("quizQuestionArea");
  const progress = document.getElementById("quizProgress");
  const prompt = document.getElementById("quizPrompt");
  const hint = document.getElementById("quizCodeHint");
  const choices = document.getElementById("quizChoices");
  const hardForm = document.getElementById("quizHardForm");
  const hardInput = document.getElementById("quizAnswerInput");
  const feedback = document.getElementById("quizFeedback");
  const next = document.getElementById("quizNextButton");
  const summary = document.getElementById("quizSummary");
  const back = document.getElementById("quizBackButton");
  const answerMode = document.getElementById("quizAnswerMode");

  // Banco de questões amigável a iniciantes. IDs de dificuldade preservados
  // para manter a compatibilidade com quizDifficulty dos saves anteriores.
  const QUESTIONS = window.DSMONBeginnerQuizQuestions;

  const LIMITS = { hp: [-30, 60], attack: [-10, 20], defense: [-12, 20] };
  const LABELS = { hp: "HP MÁXIMO", attack: "ATAQUE", defense: "DEFESA" };
  const REWARDS = {
    easy: { hp: 6, attack: 1, defense: 1 },
    medium: { hp: 10, attack: 2, defense: 2 },
    hard: { hp: 14, attack: 3, defense: 3 }
  };
  let currentLevel = null;
  let round = [];
  let position = 0;
  let score = 0;
  let answered = false;
  let onComplete = null;
  let quizMode = "initial";
  let hardModeWriting = false;
  const qte=document.getElementById('quizQteClock');
  const qteCount=document.getElementById('quizQteCount');
  const qteFill=document.getElementById('quizQteFill');
  let qteTimer=null;
  function stopQte(){if(qteTimer!==null){clearInterval(qteTimer);qteTimer=null;}qte?.classList.add('hidden');}
  function startQte(seconds){
    stopQte();if(!qte)return;
    let remaining=seconds,last=performance.now();qte.classList.remove('hidden');
    const tick=()=>{const now=performance.now();if(!document.hidden)remaining-=(now-last)/1000;
      last=now;remaining=Math.max(0,remaining);
      qteCount.textContent=Math.ceil(remaining)+'s';qteFill.style.width=`${remaining/seconds*100}%`;
      if(remaining<=0){stopQte();if(!answered){const q=round[position];evaluate(false,q.options?.[q.correct]||q.answers?.[0]||'');}}
    };
    tick();qteTimer=setInterval(tick,120);
  }
  function explanationFor(question){
    if(question.explanation)return question.explanation;
    const t=(question.text||'').toLowerCase();
    if(/python|range|print\(|while|for |soma/.test(t))return 'Leia a sintaxe e acompanhe cada instrução em ordem.';
    if(/array|lista|pilha|fifo|lifo|map\(|filter\(/.test(t))return 'Estruturas de dados organizam informações; observe os índices e a ordem.';
    if(/javascript|===|boolean|let |const /.test(t))return 'Considere o tipo do valor e o operador usado no JavaScript.';
    if(/if|condiç/.test(t))return 'Condições decidem qual caminho o programa executa.';
    return 'Experimente reler o enunciado e identificar o conceito essencial.';
  }
  function makeRound(level,battle){
    const extra=window.DSMONEducationalQuestions?.[level]||[];
    const pool=shuffle(QUESTIONS[level].concat(extra));
    if(!battle)return pool.slice(0,3);
    const map=getActiveSaveData()?.worldState?.map;
    const biome=window.DSMONBiome?.forMap(map);
    const contextual=shuffle(extra.filter(q=>q.biomes?.includes(biome)))[0];
    return contextual?[contextual,...pool.filter(q=>q!==contextual).slice(0,2)]:pool.slice(0,3);
  }

  function shuffle(list) {
    // Fisher-Yates: a rodada sorteia perguntas sem repetição.
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getModifiers() {
    const saved = getActiveSaveData();
    return saved?.quizModifiers || { hp: 0, attack: 0, defense: 0 };
  }

  function signed(value) {
    return `${value > 0 ? "+" : ""}${value}`;
  }

  function renderBattleSummary() {
    const target = document.getElementById("dsmonQuizSummary");
    if (!target) return;
    const m = getModifiers();
    target.textContent = `EFEITOS DO QUIZ NO SAVE • HP ${signed(m.hp)} • ATK ${signed(m.attack)} • DEF ${signed(m.defense)}`;
  }

  function giveEffect(isCorrect) {
    const stat = shuffle(Object.keys(LABELS))[0];
    const change = REWARDS[currentLevel][stat] * (isCorrect ? 1 : -1);
    const before = getModifiers()[stat];
    let actual = 0;
    const written = updateActiveSave((save) => {
      const old = save.quizModifiers || { hp: 0, attack: 0, defense: 0 };
      const start = Number(old[stat]) || 0;
      const [minimum, maximum] = LIMITS[stat];
      const updated = Math.min(maximum, Math.max(minimum, start + change));
      actual = updated - start;
      save.quizModifiers = { ...old, [stat]: updated };
    });
    if (!written) console.warn("Não foi possível salvar o efeito da pergunta.");
    renderBattleSummary();
    return { stat, actual: written ? actual : 0, previous: before };
  }

  function normalizeCode(text) {
    // Ignora espaços fora de strings, preserva conteúdo digitado entre aspas.
    const source = String(text).trim();
    let quoted = null;
    let result = "";
    for (const char of source) {
      if ((char === '"' || char === "'") && !quoted) {
        quoted = char;
        result += '"';
      } else if (quoted === char) {
        quoted = null;
        result += '"';
      } else if (quoted || !/\s/.test(char)) {
        result += char;
      }
    }
    return result.replace(/;$/, "");
  }

  function showQuestion() {
    stopQte();
    const question = round[position];
    answered = false;
    const topic=question.topic?` • ${question.topic.toUpperCase()}`:'';
    const name = {easy:"COMEÇANDO",medium:"APRENDENDO",hard:"PRATICANDO"}[currentLevel] || currentLevel.toUpperCase();
    progress.textContent = `${name}${topic} • PERGUNTA ${position + 1} DE ${round.length}`;
    prompt.textContent = question.text;
    hint.textContent = [question.code,question.hint||(!question.code?'Escolha a alternativa correta.':'')].filter(Boolean).join('\n');
    choices.innerHTML = "";
    feedback.textContent = "";
    feedback.className = "quiz-feedback hidden";
    next.classList.add("hidden");
    hardInput.value = "";

    // Todas as dificuldades começam com alternativas, inclusive PRATICANDO.
    // Quem quiser pode alternar para digitar o código, sem perder essa função.
    const allowsWriting = currentLevel === "hard" && Array.isArray(question.answers);
    if (!allowsWriting) hardModeWriting = false;
    answerMode.classList.toggle("hidden", !allowsWriting);
    const showWriting = allowsWriting && hardModeWriting;
    hardForm.classList.toggle("hidden", !showWriting);
    choices.classList.toggle("hidden", showWriting);
    hardInput.disabled = !showWriting;
    hardForm.querySelector('button[type="submit"]').disabled = !showWriting;
    answerMode.textContent = showWriting ? "← VER ALTERNATIVAS" : "✎ PREFIRO DIGITAR";
    // As alternativas são sorteadas sem mudar o índice da resposta certa.
    shuffle(question.options.map((name, index) => ({ name, index }))).forEach(({ name, index }) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quiz-choice";
      button.textContent = name;
      button.addEventListener("click", () => evaluate(index === question.correct, question.options[question.correct]));
      choices.appendChild(button);
    });
    if (showWriting) hardInput.focus();
    // O desafio rápido só ocorre em uma pergunta por batalha e tem
    // tempo generoso para quem está começando.
    if (quizMode === 'battle' && position === 0 && !allowsWriting)
      startQte(currentLevel === 'easy' ? 60 : 75);
  }

  function evaluate(correct, correctAnswer) {
    // Impede duplo clique de receber múltiplos buffs/debuffs.
    if (answered) return;
    answered = true;
    stopQte();
    if (correct) score++;
    choices.querySelectorAll("button").forEach(button => { button.disabled = true; });
    answerMode.classList.add("hidden");
    hardInput.disabled = true;
    hardForm.querySelector('button[type="submit"]').disabled = true;

    // O quiz pré-batalha é educativo: não modifica dinheiro, atributos nem
    // a campanha. Somente o desafio inicial mantém seus bônus originais.
    const effect = quizMode === "initial" ? (() => {
      const { stat, actual } = giveEffect(correct);
      return actual === 0 ? `O atributo ${LABELS[stat]} já atingiu seu limite.`
        : `${LABELS[stat]} ${signed(actual)} (${actual > 0 ? "BUFF" : "PENALIDADE"})`;
    })() : "Prepare-se para o combate";
    const answerLine = correct ? "" : ` Resposta: ${correctAnswer}.`;
    feedback.textContent = `${correct ? "✓ MANDOU BEM!" : "SEM PROBLEMA! VAMOS APRENDER."} ${effect}.${answerLine} ${explanationFor(round[position])}`;
    feedback.className = `quiz-feedback ${correct ? "quiz-positive" : "quiz-negative"}`;
    next.textContent = position + 1 < round.length ? "PRÓXIMA PERGUNTA →" : "VER RESULTADO →";
    next.classList.remove("hidden");
    next.focus();
    if (typeof playSound === "function") playSound(correct ? "hover" : "click");
  }

  function showResults() {
    // Só conclui após responder todas as questões da rodada.
    // O resultado é persistido no slot ativo, sem resetar os bônus.
    if (quizMode === "initial" && round.length && position >= round.length) {
      const saved = updateActiveSave((save) => {
        save.quizCompleted = true;
        save.quizDifficulty = currentLevel;
      });
      if (!saved) console.warn("Não foi possível registrar a conclusão do quiz.");
    }
    questionArea.classList.add("hidden");
    summary.classList.remove("hidden");
    const m = getModifiers();
    summary.replaceChildren();
    const heading = document.createElement("h3");
    heading.textContent = `FIM DO DESAFIO • ${score}/${round.length} ACERTOS`;
    const line = document.createElement("p");
    line.textContent = quizMode === "battle"
      ? `DIFICULDADE ${currentLevel.toUpperCase()} • ${score} DE ${round.length} ACERTOS`
      : `EFEITOS TOTAIS DO SAVE: HP ${signed(m.hp)} • ATK ${signed(m.attack)} • DEF ${signed(m.defense)}`;
    const explanation = document.createElement("p");
    explanation.textContent = quizMode === "battle"
      ? "A batalha vai começar. Suas respostas não alteram os atributos nem o progresso do save."
      : "Esses atributos serão aplicados ao seu DSMON e permanecem salvos neste arquivo.";
    const start = document.createElement("button");
    start.type = "button";
    start.className = "panel-button panel-button-pixel";
    start.textContent = quizMode === "battle" ? "INICIAR BATALHA →" : "INICIAR AVENTURA →";
    start.addEventListener("click", () => {
      stopQte();
      const callback = onComplete;
      onComplete = null;
      panel.classList.add("hidden");
      panel.classList.remove("quiz-prebattle");
      back.classList.remove("hidden");
      quizMode = "initial";
      if (typeof callback === "function") callback();
    }, { once: true });
    summary.append(heading, line, explanation, start);
    start.focus();
  }

  function selectLevel(level) {
    if (!QUESTIONS[level]) return;
    currentLevel = level;
    if (quizMode === "initial") {
      const stored = updateActiveSave(save => { save.quizDifficulty = level; });
      if (!stored) console.warn("Não foi possível registrar a dificuldade do save.");
    }
    round = makeRound(level,false);
    hardModeWriting = false;
    position = 0;
    score = 0;
    subtitle.textContent = "Três perguntas curtinhas! Você aprende enquanto joga.";
    levels.classList.add("hidden");
    questionArea.classList.remove("hidden");
    showQuestion();
  }

  function open(callback) {
    stopQte();
    quizMode = "initial";
    back.classList.remove("hidden");
    panel.classList.remove("quiz-prebattle");
    onComplete = callback;
    currentLevel = null;
    round = [];
    position = 0;
    score = 0;
    levels.classList.remove("hidden");
    questionArea.classList.add("hidden");
    summary.classList.add("hidden");
    summary.replaceChildren();
    subtitle.textContent = "Nunca programou? Pode começar por COMEÇANDO. Todos os níveis são acessíveis!";
    openPanel(panel);
  }

  function openBattle(callback) {
    stopQte();
    if (typeof callback !== "function" || !panel.classList.contains("hidden")) return false;
    const save = getActiveSaveData();
    if (!save || save.quizCompleted !== true) return false;
    quizMode = "battle";
    currentLevel = QUESTIONS[save.quizDifficulty] ? save.quizDifficulty : "easy";
    onComplete = callback;
    round = makeRound(currentLevel,true);
    hardModeWriting = false;
    position = 0;
    score = 0;
    levels.classList.add("hidden");
    questionArea.classList.remove("hidden");
    summary.classList.add("hidden");
    summary.replaceChildren();
    back.classList.add("hidden");
    panel.classList.add("quiz-prebattle");
    subtitle.textContent = "Aprenda com três perguntas simples antes da batalha.";
    openPanel(panel);
    showQuestion();
    return true;
  }

  levels.querySelectorAll("[data-quiz-level]").forEach(button => {
    button.addEventListener("click", () => selectLevel(button.dataset.quizLevel));
    button.addEventListener("pointerenter", () => playSound("hover"));
  });
  answerMode.addEventListener("click", () => {
    if (answered || currentLevel !== "hard") return;
    hardModeWriting = !hardModeWriting;
    const writing = hardModeWriting;
    choices.classList.toggle("hidden", writing);
    hardForm.classList.toggle("hidden", !writing);
    hardInput.disabled = !writing;
    hardForm.querySelector('button[type="submit"]').disabled = !writing;
    answerMode.textContent = writing ? "← VER ALTERNATIVAS" : "✎ PREFIRO DIGITAR";
    if (writing) hardInput.focus();
  });
  hardForm.addEventListener("submit", event => {
    event.preventDefault();
    if (answered || !hardInput.value.trim()) return;
    const question = round[position];
    const actual = normalizeCode(hardInput.value);
    const correct = question.answers.some(value => normalizeCode(value) === actual);
    evaluate(correct, question.answers[0]);
  });
  next.addEventListener("click", () => {
    if (!answered) return;
    position++;
    if (position < round.length) showQuestion();
    else showResults();
  });
  // O quiz obrigatório não pode ser descartado por ESC: o encontro já está
  // aguardando no motor da exploração. Somente a rodada inicial aceita voltar.
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && quizMode === "battle" && !panel.classList.contains("hidden")) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  back.addEventListener("click", () => {
    // Voltar não apaga stats já obtidos, nem remove o slot de save.
    onComplete = null;
    quizMode = "initial";
    panel.classList.remove("quiz-prebattle");
    closePanels();
  });

  // API mínima para os outros arquivos, sem alterar as funções do save original.
  window.dsmonQuiz = Object.freeze({ open, openBattle, getModifiers, renderBattleSummary });
})();
