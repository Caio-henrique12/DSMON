/*
 * DSMON — Animação de captura (isolada do quiz, mapas e sistema de batalha).
 * Usa Web Animations API e áudio sintetizado localmente; não depende da internet.
 */
(() => {
  const stage = document.getElementById('capture-stage');
  const capsule = document.getElementById('capture-capsule');
  const glow = document.getElementById('capture-glow');
  const trainer = document.getElementById('capture-trainer');
  const particles = document.getElementById('capture-particles');
  const popup = document.getElementById('capture-result');
  const resultHeading = document.getElementById('capture-heading');
  const resultSubtitle = document.getElementById('capture-subtitle');
  const resultImage = document.getElementById('capture-image');
  const resultContinue = document.getElementById('capture-continue');
  const feedback = document.getElementById('capture-feedback');
  if (![stage,capsule,glow,particles,popup,resultHeading,resultSubtitle,resultImage,resultContinue,feedback].every(Boolean)) return;

  let active = false;
  let audioContext = null;
  let runId = 0;
  let hideFeedbackTimer = null;
  let resolveSuccess = null;
  const wait = ms => new Promise(resolve => setTimeout(resolve,ms));
  const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const timing = ms => reduced() ? Math.max(60,Math.round(ms*.2)) : ms;
  const isCurrent = token => token === runId;

  function audio(notes = [], kind = 'sine') {
    if(window.AudioDirector){window.AudioDirector.playNotes(notes,kind);return;}
    // A opção de som do DSMON original governa também os novos efeitos.
    try {
      const settings=window.AudioDirector?.getSettings();
      if(settings ? (settings.mute || !settings.master || !settings.sfx) : localStorage.getItem('dsmon_muted')==='true')return;
      const sharedGain=settings ? settings.master*settings.sfx*.32 : .20;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioContext ||= new Ctx();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
      notes.forEach(([freq,offset,seconds,volume = .06]) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.type = kind;
        oscillator.frequency.setValueAtTime(freq, audioContext.currentTime + offset);
        gain.gain.setValueAtTime(.0001, audioContext.currentTime + offset);
        gain.gain.exponentialRampToValueAtTime(Math.max(.0001,volume*sharedGain), audioContext.currentTime + offset + .012);
        gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + offset + seconds);
        oscillator.connect(gain).connect(audioContext.destination);
        oscillator.start(audioContext.currentTime + offset);
        oscillator.stop(audioContext.currentTime + offset + seconds + .02);
      });
    } catch (_) { /* Som opcional, nunca impede a captura. */ }
  }

  function resetVisual() {
    capsule.getAnimations().forEach(anim => anim.cancel());
    if (trainer) trainer.classList.remove('throwing');
    capsule.className = 'dsmon-capture-ball';
    capsule.style.cssText = '';
    glow.className = 'dsmon-capture-glow';
    particles.replaceChildren();
    stage.classList.remove('active');
    popup.classList.remove('open');
    popup.setAttribute('aria-hidden','true');
    feedback.classList.remove('visible');
  }

  function cancel() {
    runId++;
    active = false;
    clearTimeout(hideFeedbackTimer);
    if (resolveSuccess) {const resolve = resolveSuccess;resolveSuccess=null;resolve();}
    document.getElementById('ew')?.classList.remove('dsmon-being-captured','dsmon-captured');
    resetVisual();
  }

  function emitStars(cx,cy, count = 13) {
    const box = stage.getBoundingClientRect();
    for (let i = 0; i < count; i++) {
      const star = document.createElement('span');
      star.className = 'dsmon-capture-particle';
      star.textContent = i % 3 === 0 ? '✦' : '✧';
      const theta = (i / count) * Math.PI * 2;
      const radius = Math.max(30,Math.min(box.width,box.height)*.2)*(i % 2 ? .8 : 1.3);
      star.style.left = `${cx}px`;
      star.style.top = `${cy}px`;
      star.style.setProperty('--dx', `${Math.cos(theta) * radius}px`);
      star.style.setProperty('--dy', `${Math.sin(theta) * radius}px`);
      star.style.animationDuration = `${timing(850)}ms`;
      particles.appendChild(star);
    }
    setTimeout(() => { if (particles.isConnected) particles.replaceChildren(); },timing(950));
  }

  function flash(cx,cy) {
    glow.style.left = `${cx}px`;
    glow.style.top = `${cy}px`;
    glow.classList.remove('burst');
    void glow.offsetWidth;
    glow.classList.add('burst');
    emitStars(cx,cy,8);
  }

  function bubbleText(message) {
    feedback.textContent = message;
    feedback.classList.add('visible');
    clearTimeout(hideFeedbackTimer);
    hideFeedbackTimer = setTimeout(() => feedback.classList.remove('visible'),timing(2100));
  }

  async function showSuccess({name,image,ballType,onContinue},token) {
    if (!isCurrent(token)) return;
    popup.classList.add('open');
    popup.setAttribute('aria-hidden','false');
    resultHeading.textContent = `Parabéns! Você capturou ${name}!`;
    resultSubtitle.textContent = 'Seu novo DSMON foi registrado na coleção e salvo no jogo.';
    resultImage.src = image;
    resultImage.alt = name;
    resultContinue.focus({preventScroll:true});
    await new Promise(resolve => {
      const done = () => {
        resultContinue.removeEventListener('click',done);
        resolveSuccess = null;
        resolve();
      };
      resolveSuccess = () => {resultContinue.removeEventListener('click',done);resolve();};
      resultContinue.addEventListener('click',done,{once:true});
    });
    if (!isCurrent(token)) return;
    cancel();
    onContinue?.();
  }

  async function play({name,image,ballType = 'pokeball',shakes = 3,success = false,onContinue,onSuccessRecorded}) {
    if (active) return false;
    active = true;
    const token = ++runId;
    const enemy = document.getElementById('ew');
    if (!enemy) {cancel();return false;}
    const field = stage.getBoundingClientRect();
    const target = enemy.getBoundingClientRect();
    const x0 = Math.max(22,Math.min(field.width*.24,field.width*.15 + 32));
    const y0 = Math.max(20,field.height*.72);
    const x1 = Math.min(field.width - 25,target.left - field.left + target.width*.5);
    const y1 = Math.max(18,Math.min(field.height*.66,target.top-field.top+target.height*.47));
    const groundY = Math.max(y1 + 25,Math.min(field.height-20,target.bottom-field.top-20));
    const length = Math.max(30,Math.abs(x1-x0));

    popup.classList.remove('open');
    feedback.classList.remove('visible');
    particles.replaceChildren();
    stage.classList.add('active');
    capsule.className = `dsmon-capture-ball ${ballType === 'greatball' ? 'plus' : ''}`;
    capsule.style.left = `${x0}px`;
    capsule.style.top = `${y0}px`;
    capsule.style.opacity = '1';
    capsule.style.transform = 'translate(0px,0px)';
    enemy.classList.remove('dsmon-being-captured','dsmon-captured');
    if (trainer) {
      trainer.style.left = `${Math.max(8,x0 - 53)}px`;
      trainer.style.top = `${Math.max(0,y0 - 45)}px`;
      trainer.classList.add('throwing');
      setTimeout(() => { if (isCurrent(token)) trainer.classList.remove('throwing'); },timing(800));
    }

    window.AudioDirector?.effect('orb_throw',{gain:.65});
    audio([[580,0,.11],[710,.11,.09]],'triangle');
    bubbleText('Cápsula lançada!');
    const arc = capsule.animate([
      {transform:'translate(0px,0px) rotate(-24deg)',offset:0},
      {transform:`translate(${(x1-x0)*.5}px,${(y1-y0)*.5 - Math.min(115,length*.33)}px) rotate(185deg)`,offset:.5},
      {transform:`translate(${x1-x0}px,${y1-y0}px) rotate(365deg)`,offset:1}
    ],{duration:timing(740),easing:'ease-in-out',fill:'forwards'});
    await arc.finished.catch(() => {});
    if (!isCurrent(token)) return false;

    capsule.style.transform = `translate(${x1-x0}px,${y1-y0}px)`;
    arc.cancel();
    flash(x1,y1);
    audio([[940,0,.18],[1180,.1,.23]],'sine');
    enemy.classList.add('dsmon-being-captured');
    bubbleText(`${name} está entrando na cápsula...`);
    await wait(timing(540));
    if (!isCurrent(token)) return false;
    enemy.classList.add('dsmon-captured');
    capsule.classList.add('is-falling');
    const drop = capsule.animate([
      {transform:`translate(${x1-x0}px,${y1-y0}px) scale(1.08)`,offset:0},
      {transform:`translate(${x1-x0}px,${groundY-y0}px) scale(1)`,offset:.75},
      {transform:`translate(${x1-x0}px,${groundY-y0-12}px) scale(1)`,offset:.88},
      {transform:`translate(${x1-x0}px,${groundY-y0}px) scale(1)`,offset:1}
    ],{duration:timing(460),easing:'ease-in',fill:'forwards'});
    await drop.finished.catch(() => {});
    if (!isCurrent(token)) return false;
    drop.cancel();
    capsule.style.transform = `translate(${x1-x0}px,${groundY-y0}px)`;
    capsule.classList.remove('is-falling');
    audio([[250,0,.1]],'triangle');
    bubbleText('Será que a captura vai funcionar?');
    await wait(timing(200));

    for (let i = 0; i < shakes; i++) {
      if (!isCurrent(token)) return false;
      const sway = capsule.animate([
        {transform:`translate(${x1-x0}px,${groundY-y0}px) rotate(0deg)`},
        {transform:`translate(${x1-x0}px,${groundY-y0}px) rotate(-22deg)`,offset:.28},
        {transform:`translate(${x1-x0}px,${groundY-y0}px) rotate(22deg)`,offset:.7},
        {transform:`translate(${x1-x0}px,${groundY-y0}px) rotate(0deg)`}
      ],{duration:timing(420),easing:'ease-in-out'});
      window.AudioDirector?.effect('orb_shake',{gain:.45,cooldown:120});
      audio([[360+i*55,0,.11]],'square');
      await sway.finished.catch(() => {});
      await wait(timing(180));
    }
    if (!isCurrent(token)) return false;
    if (success) {
      capsule.classList.add('is-secured');
      emitStars(x1,groundY,18);
      window.AudioDirector?.effect('orb_success',{gain:.75});
      audio([[590,0,.13],[740,.12,.14],[880,.25,.17],[1175,.4,.35]],'triangle');
      bubbleText('CAPTURA CONCLUÍDA!');
      // Dados persistidos antes do botão Continuar: recarregar não perde a captura.
      onSuccessRecorded?.();
      await wait(timing(870));
      if (!isCurrent(token)) return false;
      await showSuccess({name,image,ballType,onContinue},token);
      return true;
    }
    capsule.classList.add('is-open');
    window.AudioDirector?.effect('orb_fail',{gain:.7});
    flash(x1,groundY);
    audio([[770,0,.11],[410,.12,.19],[210,.23,.22]],'sawtooth');
    enemy.classList.remove('dsmon-captured','dsmon-being-captured');
    enemy.classList.add('dsmon-escaped');
    bubbleText('Ah, não! O Pokémon escapou da Pokébola!');
    await wait(timing(1400));
    if (isCurrent(token)) {
      enemy.classList.remove('dsmon-escaped');
      active = false;
      resetVisual();
    }
    return false;
  }

  // Teclas de atalhos não devem fechar a tela de sucesso antes de Continuar.
  window.DsmonCaptureAnimation = {play,cancel,isActive:()=>active};
})();
