// ===== DSMON — input + UI layer (dialog, menus, screens, battle HUD) =====

const wait = ms => new Promise(r => setTimeout(r, ms));
const randInt = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1)); // inclusive

// ---------------- Input ----------------
const Input = (() => {
  const held = {};
  const pressed = {};
  const listeners = [];
  const directions = ['up', 'down', 'left', 'right'];
  // Os eventos keyup podem ocorrer na janela principal enquanto o iframe do mapa
  // está oculto durante uma batalha. Nunca confiar no estado held anterior.
  function resetMovement() {
    for (const name of directions) {
      held[name] = false;
      pressed[name] = false;
    }
  }
  function resetControls() {
    for (const name of Object.keys(held)) held[name] = false;
    for (const name of Object.keys(pressed)) pressed[name] = false;
  }

  function mapKey(key) {
    switch (key) {
      case 'ArrowUp': case 'w': case 'W': return 'up';
      case 'ArrowDown': case 's': case 'S': return 'down';
      case 'ArrowLeft': case 'a': case 'A': return 'left';
      case 'ArrowRight': case 'd': case 'D': return 'right';
      case 'z': case 'Z': case ' ': return 'a';
      case 'x': case 'X': case 'Escape': case 'Backspace': return 'b';
      case 'Enter': return 'start';
      case 'm': case 'M': return 'mute';
      default: return null;
    }
  }

  // Shared entry point for keyboard AND touch controls — both produce the
  // exact same press/release semantics (held state + one-shot dispatch).
  function press(name) {
    const isDirection = directions.includes(name);
    const allowed = !isDirection ||
      (typeof Game !== 'undefined' && Game.mode === 'overworld' && !Game.busy);
    held[name] = allowed;
    Sfx.unlock();
    if (name === 'mute') { UI.toast(Sfx.toggle() ? 'SOM: LIGADO' : 'SOM: DESLIGADO'); return; }
    // A waiting async flow consumes the press first.
    for (let i = 0; i < listeners.length; i++) {
      const li = listeners[i];
      if (!li.keys || li.keys.includes(name)) {
        listeners.splice(i, 1);
        li.resolve(name);
        return;
      }
    }
    if (allowed) pressed[name] = true;
  }
  function release(name) {
    held[name] = false;
  }

  window.addEventListener('keydown', (e) => {
    if (e.target && e.target.tagName === 'TEXTAREA' && e.key !== 'Escape') return;
    const name = mapKey(e.key);
    if (!name) return;
    e.preventDefault();
    // Um keydown repetido nunca reativa uma direção invalidada pela batalha,
    // troca de aba ou perda de foco. Só um keydown novo (repeat=false) reativa.
    if (e.repeat) return;
    press(name);
  });
  window.addEventListener('keyup', (e) => {
    const name = mapKey(e.key);
    if (name) release(name);
  });
  // window.blur/visibilitychange são fundamentais quando o keyup vai para a
  // janela que exibe a batalha, outra aba ou o sistema operacional.
  window.addEventListener('blur', resetControls);
  window.addEventListener('pagehide', resetControls);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) resetControls();
  });

  return {
    held,
    dirHeld() {
      for (const d of ['up', 'down', 'left', 'right']) if (held[d]) return d;
      return null;
    },
    consume(name) {
      if (pressed[name]) { pressed[name] = false; return true; }
      return false;
    },
    clearPressed() { for (const k of Object.keys(pressed)) pressed[k] = false; },
    resetMovement, resetControls,
    waitButton(...keys) {
      return new Promise(resolve => listeners.push({ keys: keys.length ? keys : null, resolve }));
    },
    // Register a one-shot listener; returns an unsubscribe function.
    listen(keys, cb) {
      const li = { keys, resolve: cb };
      listeners.push(li);
      return () => { const i = listeners.indexOf(li); if (i >= 0) listeners.splice(i, 1); };
    },
    // Touch-control entry points (same semantics as keydown/keyup).
    press, release,
  };
})();

// ---------------- UI ----------------
const UI = (() => {
  const $ = id => document.getElementById(id);
  let dlg, dlgText, dlgArrow, menuLayer, fadeEl;

  function init() {
    dlg = $('dialog'); dlgText = $('dialog-text'); dlgArrow = $('dialog-arrow');
    menuLayer = $('menu-layer'); fadeEl = $('fade');

  }

  // Creature thumbnail: real front sprite if loaded, else the drawn fallback.
  function creatureThumb(species, px) {
    const el = document.createElement('img');
    el.src = DSMON_ART[species]?.idle || '';
    el.alt = SPECIES[species]?.name || 'DSMON';
    el.style.cssText = `width:${px}px;height:${px}px;image-rendering:auto;object-fit:contain`;
    return el;
  }

  // Item icon HTML (empty string when no icon is available).
  function itemIconHtml(itemId) {
    const url = GameAssets.itemIconUrl(itemId);
    return url ? `<img src="${url}" class="item-icon" onerror="this.remove()" alt="">` : '';
  }

  // ----- dialog / typewriter -----
  async function say(text, opts = {}) {
    dlg.classList.remove('hidden');
    dlgArrow.classList.add('hidden');
    dlgText.textContent = '';
    let i = 0, skipped = false;
    const unsub = Input.listen(['a', 'b', 'start'], () => { skipped = true; });
    while (i < text.length) {
      if (skipped) { dlgText.textContent = text; break; }
      i += 2;
      dlgText.textContent = text.slice(0, i);
      if (i % 6 === 0) Sfx.blip();
      await wait(26);
    }
    unsub();
    if (opts.noWait) { if (!opts.keep) dlg.classList.add('hidden'); return; }
    dlgArrow.classList.remove('hidden');
    await Input.waitButton('a', 'b', 'start');
    Sfx.select();
    dlgArrow.classList.add('hidden');
    if (!opts.keep) { dlg.classList.add('hidden'); dlgText.textContent = ''; }
  }

  async function sayLines(lines, opts = {}) {
    for (let i = 0; i < lines.length; i++) {
      await say(lines[i], { keep: opts.keep || i < lines.length - 1 });
    }
  }

  function setPrompt(text) {
    dlg.classList.remove('hidden');
    dlgArrow.classList.add('hidden');
    dlgText.textContent = text;
  }

  function hideDialog() {
    dlg.classList.add('hidden');
    dlgText.textContent = '';
    dlgArrow.classList.add('hidden');
  }

  // ----- generic keyboard + mouse menu -----
  // O mesmo menu fornece controles via mouse, sem deixar listeners pendentes.
  async function choose(options,opts={}) {
    const box=document.createElement('div');
    const original=Boolean(opts.className && /dsmon-(pause|confirm)-choices/.test(opts.className));
    box.className=original?'dsmon-original-menu-surface '+opts.className:'menu gba-box'+(opts.cols===2?' grid-menu':'')+(opts.className?' '+opts.className:'');
    if(!original)Object.assign(box.style,opts.style||{right:'14px',bottom:'126px'});
    if(opts.title){const h=document.createElement('h2');h.className='dsmon-pause-head';h.textContent=opts.title;box.appendChild(h);}
    if(opts.subtitle){const h=document.createElement('p');h.className='dsmon-pause-sub';h.textContent=opts.subtitle;box.appendChild(h);}
    const nav=original?document.createElement('nav'):box;
    if(original){nav.className='main-menu';box.appendChild(nav);}
    const items=options.map(o=>{
      const item=document.createElement(original?'button':'div');item.className=(original?'menu-button':'mi')+(o?.dim?' dim':'');
      if(original)item.type='button';
      item.textContent=typeof o==='string'?o:o.label;
      item.setAttribute('role','button');item.tabIndex=0;
      nav.appendChild(item);return item;
    });
    menuLayer.appendChild(box);
    let idx=opts.startIdx||0, finished=false;
    const cols=opts.cols||1;
    const paint=()=>items.forEach((item,i)=>{
      item.classList.toggle('sel',!original&&i===idx);
      item.classList.toggle('selected',original&&i===idx);
      item.classList.toggle('is-selected',original&&i===idx);
      if(original)item.setAttribute('aria-current',i===idx?'true':'false');
    });
    paint();
    let unsubscribe=()=>{};
    const promise=new Promise(resolve=>{
      const finish=value=>{
        if(finished)return;
        finished=true;unsubscribe();box.remove();Input.clearPressed();resolve(value);
      };
      const keys=['up','down','left','right','a','b','start'];
      const handle=k=>{
        if(finished)return;
        if(k==='a'||k==='start'){Sfx.select();finish(idx);return;}
        if(k==='b'){if(opts.canCancel===false){unsubscribe=Input.listen(keys,handle);return;}Sfx.cancel();finish(-1);return;}
        const n=options.length;let next=idx;
        if(cols===1){
          if(k==='up')next=(idx-1+n)%n;
          if(k==='down')next=(idx+1)%n;
        }else{
          if(k==='left'&&idx%cols>0)next=idx-1;
          if(k==='right'&&idx%cols<cols-1&&idx+1<n)next=idx+1;
          if(k==='up'&&idx-cols>=0)next=idx-cols;
          if(k==='down'&&idx+cols<n)next=idx+cols;
        }
        if(next!==idx){idx=next;Sfx.cursor();paint();}
        // Input.listen é one-shot: após uma seta, escutar novamente.
        if(!finished)unsubscribe=Input.listen(keys,handle);
      };
      unsubscribe=Input.listen(keys,handle);
      items.forEach((item,i)=>{
        item.addEventListener('mouseenter',()=>{if(idx!==i){idx=i;paint();}});
        if(original)item.addEventListener('focus',()=>{if(!finished){idx=i;paint();}});
        item.addEventListener('click',e=>{e.stopPropagation();idx=i;Sfx.select();finish(i)});
      });
    });
    return promise;
  }

  async function controlsTutorial(isReview=false){
    const panel=document.createElement('div');panel.className='dsmon-tutorial-choices';
    const card=document.createElement('div');card.className='dsmon-tutorial-card';
    const title=document.createElement('h2');title.textContent='CONTROLES DSMON';card.appendChild(title);
    for(const line of [
      'SETAS / WASD — MOVIMENTAR',
      'Z / ESPAÇO — INTERAGIR E CONFIRMAR',
      'ENTER — MENU DE PAUSA',
      'X / ESC — VOLTAR OU CANCELAR',
      'F — TELA CHEIA   •   M — SOM'
    ]){const item=document.createElement('p');item.textContent=line;card.appendChild(item);}
    const done=document.createElement('button');done.type='button';done.className='menu-button selected';done.textContent=isReview?'VOLTAR AO JOGO':'ENTENDI, COMEÇAR!';card.appendChild(done);
    panel.appendChild(card);menuLayer.appendChild(panel);
    Input.clearPressed();
    await new Promise(resolve=>{
      let closed=false;let unsubscribe=()=>{};
      const close=()=>{if(closed)return;closed=true;unsubscribe();panel.remove();Input.clearPressed();resolve()};
      unsubscribe=Input.listen(['a','b','start'],close);
      done.addEventListener('click',close);
    });
  }

  // Configurações de áudio do menu de pausa; compartilham o AudioDirector do menu inicial.
  // Não alteram o save, o jogo ou a aparência das outras telas.
  async function audioSettings() {
    let director=null;
    try{director=window.parent!==window?window.parent.AudioDirector:null;}catch(_){director=null;}
    if(!director){toast('Abra o DSMON pelo menu principal para configurar o áudio.');return;}
    const box=document.createElement('section');
    box.className='dsmon-original-menu-surface dsmon-audio-pause-settings';
    box.setAttribute('role','dialog');box.setAttribute('aria-label','Configurações de áudio');
    const title=document.createElement('h2');title.className='dsmon-pause-head';title.textContent='CONFIGURAÇÕES // ÁUDIO';
    box.appendChild(title);
    const container=document.createElement('div');container.className='dsmon-audio-pause-fields';
    box.appendChild(container);
    const fields=[['master','VOLUME GERAL'],['music','MÚSICA'],['sfx','EFEITOS'],['ambient','AMBIENTE']];
    const inputs=new Map();
    for(const [channel,label] of fields){
      const line=document.createElement('label');line.className='dsmon-audio-pause-row';
      const heading=document.createElement('span');heading.textContent=label;
      const input=document.createElement('input');input.type='range';input.min='0';input.max='100';input.step='1';
      input.setAttribute('aria-label',label);input.value=String(Math.round(director.getSettings()[channel]*100));
      const val=document.createElement('output');val.textContent=input.value+'%';
      input.addEventListener('input',()=>{val.textContent=input.value+'%';director.save(channel,Number(input.value)/100);});
      line.append(heading,input,val);container.appendChild(line);inputs.set(channel,{input,val});
    }
    const mute=document.createElement('button');mute.type='button';mute.className='menu-button dsmon-audio-pause-button';
    const back=document.createElement('button');back.type='button';back.className='menu-button dsmon-audio-pause-button';back.textContent='VOLTAR';
    const update=()=>{
      const cfg=director.getSettings();mute.textContent=cfg.mute?'SOM: DESLIGADO':'SOM: LIGADO';
      for(const [key,{input,val}] of inputs){input.value=String(Math.round(cfg[key]*100));val.textContent=input.value+'%';}
    };
    mute.addEventListener('click',()=>{director.save('mute',!director.getSettings().mute);update();});
    const actions=document.createElement('div');actions.className='dsmon-audio-pause-actions';actions.append(mute,back);box.appendChild(actions);
    menuLayer.appendChild(box);Input.clearPressed();update();
    return new Promise(resolve=>{
      let closed=false;
      function done(){if(closed)return;closed=true;window.parent?.removeEventListener('dsmon-audio-settings-changed',update);box.remove();Input.resetControls();resolve();}
      back.addEventListener('click',done);
      window.parent?.addEventListener('dsmon-audio-settings-changed',update);
      box.addEventListener('keydown',e=>{
        if(e.key==='Escape'||e.key==='Backspace'){e.preventDefault();e.stopPropagation();done();return;}
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
          e.stopPropagation();
          if(e.target instanceof HTMLInputElement && e.target.type==='range'){
            e.preventDefault();e.target.value=String(Math.max(0,Math.min(100,Number(e.target.value)+(e.key==='ArrowRight'?5:-5))));
            e.target.dispatchEvent(new Event('input',{bubbles:true}));
          }
        }
        if(e.key==='ArrowUp'||e.key==='ArrowDown')e.stopPropagation();
      });
      inputs.get('master').input.focus({preventScroll:true});
    });
  }

  async function yesNo(prompt) {
    if (prompt) await say(prompt, { noWait: true, keep: true });
    const r = await choose(['SIM', 'NÃO'], { style: { right: '14px', bottom: '126px' } });
    hideDialog();
    return r === 0;
  }

  // ----- toast -----
  let toastTimer = null;
  function toast(text) {
    let t = document.getElementById('ui-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'ui-toast';
      t.className = 'gba-box';
      Object.assign(t.style, {
        position: 'absolute', left: '12px', top: '12px', padding: '10px 14px',
        fontSize: '11px', zIndex: 95,
      });
      menuLayer.appendChild(t);
    }
    t.textContent = text;
    t.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.style.display = 'none'; }, 1200);
  }

  // ----- fades / flashes -----
  function fadeOut(ms = 300) {
    fadeEl.classList.remove('flash');
    fadeEl.style.transition = `opacity ${ms}ms linear`;
    fadeEl.classList.add('on');
    return wait(ms + 30);
  }
  function fadeIn(ms = 300) {
    fadeEl.classList.remove('flash');
    fadeEl.style.transition = `opacity ${ms}ms linear`;
    fadeEl.classList.remove('on');
    return wait(ms + 30);
  }
  async function flashScreen(times = 3) {
    fadeEl.classList.add('flash');
    for (let i = 0; i < times; i++) {
      fadeEl.classList.add('on'); await wait(70);
      fadeEl.classList.remove('on'); await wait(70);
    }
    fadeEl.classList.remove('flash');
  }

  // ----- battle HUD -----
  function hpClass(frac) { return frac > 0.5 ? '' : frac > 0.2 ? 'mid' : 'low'; }

  function boxEls(side) {
    const root = $(side === 'player' ? 'player-box' : 'enemy-box');
    return {
      root,
      name: root.querySelector('.ib-name'),
      lv: root.querySelector('.ib-lv'),
      st: root.querySelector('.ib-status'),
      fill: root.querySelector('.hp-fill'),
      hpnum: root.querySelector('.ib-hpnum'),
      exp: root.querySelector('.exp-fill'),
    };
  }

  function setBox(side, c) {
    const e = boxEls(side);
    e.root.classList.remove('hidden');
    e.name.textContent = creatureName(c);
    const t=window.DSMONElements.typeOf(c);
    const info=window.DSMONElements.INFO[t];
    if(info){
      const chip=document.createElement('span');
      chip.className='dsmon-type-badge dsmon-type-'+t;
      chip.textContent=`${info.icon} ${info.name}`;
      e.name.append(' ',chip);
    }
    e.lv.textContent = 'Lv' + c.level;
    setStatusChip(side, c.status);
    const frac = Math.max(0, c.hp / c.maxHp);
    e.fill.style.width = (frac * 100) + '%';
    e.fill.className = 'hp-fill ' + hpClass(frac);
    if (e.hpnum) e.hpnum.textContent = `${Math.max(0, c.hp)}/ ${c.maxHp}`;
    if (e.exp && side === 'player') e.exp.style.width = (expProgress(c) * 100) + '%';
  }

  function setStatusChip(side, status) {
    const e = boxEls(side);
    e.st.className = 'ib-status' + (status ? ` on st-${status}` : '');
    e.st.textContent = status || '';
  }

  // Trainer battles: show the opponent's team as ball icons, darkening each
  // one as it faints. Pass null (or a wild battle) to hide the row.
  function setEnemyBalls(party) {
    const row = document.querySelector('#enemy-box .ib-balls');
    if (!row) return;
    row.innerHTML = '';
    if (!party) return;
    const url = GameAssets.itemIconUrl('pokeball');
    for (const c of party) {
      const img = document.createElement('img');
      img.src = url;
      img.alt = '';
      if (c.hp <= 0) img.classList.add('down');
      row.appendChild(img);
    }
  }

  function hideBoxes() {
    $('player-box').classList.add('hidden');
    $('enemy-box').classList.add('hidden');
    const guide=$('adventure-type-guide');if(guide)guide.hidden=true;
    clearTimeout(elementalFxTimer);
    const fx=$('adventure-type-feedback');if(fx){fx.className='adventure-elemental-feedback';fx.textContent='';}
  }

  // Tween HP from -> to over ~600ms.
  function animateHp(side, from, to, max) {
    const e = boxEls(side);
    return new Promise(res => {
      const dur = Math.min(900, 250 + Math.abs(from - to) * 14);
      const t0 = performance.now();
      function step(t) {
        const k = Math.min(1, (t - t0) / dur);
        const hp = Math.round(from + (to - from) * k);
        const frac = Math.max(0, hp / max);
        e.fill.style.width = (frac * 100) + '%';
        e.fill.className = 'hp-fill ' + hpClass(frac);
        if (e.hpnum) e.hpnum.textContent = `${Math.max(0, hp)}/ ${max}`;
        if (k < 1) requestAnimationFrame(step); else res();
      }
      requestAnimationFrame(step);
    });
  }

  function animateExp(fromFrac, toFrac) {
    const e = boxEls('player');
    return new Promise(res => {
      const dur = 500;
      const t0 = performance.now();
      function step(t) {
        const k = Math.min(1, (t - t0) / dur);
        e.exp.style.width = ((fromFrac + (toFrac - fromFrac) * k) * 100) + '%';
        if (k < 1) requestAnimationFrame(step); else res();
      }
      requestAnimationFrame(step);
    });
  }

  let elementalFxTimer=null;
  function elementalFeedback(factor,moveType){
    const el=$('adventure-type-feedback');
    if(!el)return;
    clearTimeout(elementalFxTimer);
    el.className='adventure-elemental-feedback';
    if(factor===1){el.textContent='';return;}
    const info=window.DSMONElements.INFO[window.DSMONElements.normalize(moveType)];
    el.textContent=`${info?.icon||'✦'} ${window.DSMONElements.feedback(factor)}`;
    void el.offsetWidth;
    el.classList.add(factor>1?'strong':'weak','show');
    elementalFxTimer=setTimeout(()=>{el.classList.remove('show')},1250);
  }

  // ----- battle move menu -----
  async function moveMenu(c, target=null) {
    const box = document.createElement('div');
    box.className = 'menu gba-box grid-menu';
    Object.assign(box.style, {
      left: '10px', bottom: '10px', width: '486px', height: '108px',
      padding: '18px 20px',
    });
    const panel = document.createElement('div');
    panel.className = 'gba-box';
    panel.id = 'move-panel';
    menuLayer.appendChild(box);
    menuLayer.appendChild(panel);
    const items = c.moves.map(m => {
      const d = document.createElement('div');
      d.className = 'mi';
      const mv=MOVES[m.id];
      const elem=window.DSMONElements;
      const type=elem.moveType(mv,c);
      const factor=target?elem.multiplier(type,creatureTypes(target)):1;
      d.textContent=`${elem.INFO[type]?.icon||'✦'} ${mv.name} ${factor>1?'▲':factor<1?'▼':'·'}`;
      d.title=`${elem.INFO[type]?.name||'NEUTRO'} • ${elem.marker(factor)}`;
      box.appendChild(d);
      return d;
    });
    let idx = 0;
    const paint = () => {
      items.forEach((d, i) => d.classList.toggle('sel', i === idx));
      const m = c.moves[idx];
      const elem=window.DSMONElements;
      const move=MOVES[m.id],type=elem.moveType(move,c);
      const factor=target?elem.multiplier(type,creatureTypes(target)):1;
      panel.textContent=`PP ${m.pp}/${m.maxPp} · ${elem.INFO[type]?.icon||'✦'} ${elem.INFO[type]?.name||'NEUTRO'} · ${elem.marker(factor)}`;
      panel.className='gba-box elemental-move-panel '+(factor>1?'strong':factor<1?'weak':'neutral');
    };
    paint();
    try {
      while (true) {
        const k = await Input.waitButton('up', 'down', 'left', 'right', 'a', 'b', 'start');
        if (k === 'a' || k === 'start') {
          if (c.moves[idx].pp <= 0) { Sfx.cancel(); setPrompt("Este ataque está sem PP!"); await wait(900); continue; }
          Sfx.select(); return idx;
        }
        if (k === 'b') { Sfx.cancel(); return -1; }
        const n = items.length;
        let next = idx;
        if (k === 'left' && idx % 2 === 1) next = idx - 1;
        if (k === 'right' && idx % 2 === 0 && idx + 1 < n) next = idx + 1;
        if (k === 'up' && idx >= 2) next = idx - 2;
        if (k === 'down' && idx + 2 < n) next = idx + 2;
        if (next !== idx) { idx = next; Sfx.cursor(); paint(); }
      }
    } finally {
      box.remove(); panel.remove();
    }
  }

  // ----- party screen -----
  // mode: 'view' | 'switch' | 'target'  forced: can't cancel
  async function partyScreen(opts = {}) {
    const party = Game.player.party;
    const scr = document.createElement('div');
    scr.className = 'full-screen';
    scr.innerHTML = `<div class="fs-title">${opts.title || 'EQUIPE'}</div>
      <div class="fs-foot">${opts.forced ? 'Z: escolher' : 'Z: escolher &nbsp; X: voltar'}</div>`;
    const list = document.createElement('div');
    scr.appendChild(list);
    menuLayer.appendChild(scr);

    if (!party.length) {
      list.innerHTML = '<div style="font-size:12px;color:#9ab;padding:20px;line-height:1.8">Sua equipe está vazia.<br>Vá ao laboratório do Professor Thiago escolher seu primeiro DSMON!</div>';
      await Input.waitButton('a', 'b', 'start');
      Sfx.cancel();
      scr.remove();
      return -1;
    }

    function render(sel) {
      list.innerHTML = '';
      party.forEach((c, i) => {
        const slot = document.createElement('div');
        slot.className = 'party-slot' + (i === sel ? ' sel' : '') + (c.hp <= 0 ? ' fainted' : '');
        const cv = creatureThumb(c.species, 48, c.shiny);
        const frac = Math.max(0, c.hp / c.maxHp);
        const cls = frac > 0.5 ? '' : frac > 0.2 ? 'mid' : 'low';
        const stTag = c.hp <= 0 ? 'FNT' : c.status;
        slot.appendChild(cv);
        const info = document.createElement('div');
        info.className = 'ps-info';
        info.innerHTML = `<div class="ps-name">${creatureName(c)} <span style="color:#9ab">Lv${c.level}</span>
            ${stTag ? `<span class="ps-st st-${stTag}">${stTag}</span>` : ''}</div>
          <div class="ps-hpline"><div class="ps-hptrack"><div class="ps-hpfill ${cls}" style="width:${frac * 100}%"></div></div>
          <span>${Math.max(0, c.hp)}/${c.maxHp}</span></div>`;
        slot.appendChild(info);
        list.appendChild(slot);
      });
    }

    let idx = 0;
    render(idx);
    try {
      while (true) {
        const k = await Input.waitButton('up', 'down', 'a', 'b', 'start');
        if (k === 'up') { idx = (idx - 1 + party.length) % party.length; Sfx.cursor(); render(idx); }
        else if (k === 'down') { idx = (idx + 1) % party.length; Sfx.cursor(); render(idx); }
        else if (k === 'b') {
          if (opts.forced) { Sfx.cancel(); continue; }
          Sfx.cancel(); return -1;
        }
        else if (k === 'a' || k === 'start') { Sfx.select(); return idx; }
      }
    } finally {
      scr.remove();
    }
  }

  // ----- bag screen -----
  // Returns itemId or null. opts: {inBattle}
  async function bagScreen(opts = {}) {
    const entries = Object.entries(Game.player.bag).filter(([, n]) => n > 0);
    const scr = document.createElement('div');
    scr.className = 'full-screen';
    scr.innerHTML = `<div class="fs-title">MOCHILA</div>
      <div class="fs-foot">Z: usar &nbsp; X: voltar</div>`;
    const list = document.createElement('div');
    list.className = 'dsmon-items-scroll';
    const desc = document.createElement('div');
    desc.className = 'bag-desc';
    scr.appendChild(list); scr.appendChild(desc);
    menuLayer.appendChild(scr);

    if (!entries.length) {
      list.innerHTML = '<div style="font-size:12px;color:#9ab;padding:20px">Sua mochila está vazia.</div>';
      await Input.waitButton('a', 'b', 'start');
      Sfx.cancel();
      scr.remove();
      return null;
    }

    let idx = 0;
    const render = () => {
      list.innerHTML = '';
      entries.forEach(([id, n], i) => {
        const row = document.createElement('div');
        row.className = 'bag-row' + (i === idx ? ' sel' : '');
        row.innerHTML = `<span>${itemIconHtml(id)}${ITEMS[id].name}</span><span>x${String(n).padStart(2, ' ')}</span>`;
        list.appendChild(row);
      });
      desc.textContent = ITEMS[entries[idx][0]].desc;
      list.children[idx]?.scrollIntoView({block:'nearest'});
    };
    render();
    try {
      while (true) {
        const k = await Input.waitButton('up', 'down', 'a', 'b', 'start');
        if (k === 'up') { idx = (idx - 1 + entries.length) % entries.length; Sfx.cursor(); render(); }
        else if (k === 'down') { idx = (idx + 1) % entries.length; Sfx.cursor(); render(); }
        else if (k === 'b') { Sfx.cancel(); return null; }
        else if (k === 'a' || k === 'start') { Sfx.select(); return entries[idx][0]; }
      }
    } finally {
      scr.remove();
    }
  }

  // ----- Ether: choose exactly one move, showing its actual current/max PP -----
  async function choosePpMove(creature) {
    const scr = document.createElement('div');
    scr.className = 'full-screen';
    scr.innerHTML = '<div class="fs-title">ÉTER — ESCOLHA O ATAQUE</div>' +
      '<div class="fs-foot">Z: selecionar &nbsp; X: cancelar</div>';
    const list = document.createElement('div');
    list.className = 'dsmon-items-scroll';
    scr.appendChild(list);
    const description = document.createElement('div');
    description.className = 'bag-desc';
    description.textContent = 'Escolha um golpe que precise recuperar PP.';
    scr.appendChild(description);
    menuLayer.appendChild(scr);
    const moves = creature?.moves || [];
    if (!moves.length) { scr.remove(); return -1; }
    let idx = 0, closed = false, unsub = () => {};
    const render = () => {
      list.innerHTML = '';
      moves.forEach((move, i) => {
        const s = EtherItem.status(creature, i);
        const row = document.createElement('div');
        row.className = 'bag-row' + (i === idx ? ' sel' : '');
        if (!s || !s.missing) row.style.opacity = '.55';
        const name = document.createElement('span');
        name.textContent = s?.name || 'Ataque desconhecido';
        const pp = document.createElement('span');
        pp.textContent = s ? `${s.current}/${s.max} PP` : '—';
        row.append(name, pp);
        row.addEventListener('mouseenter', () => { if (idx !== i) { idx = i; render(); } });
        row.addEventListener('click', () => finish(i));
        list.appendChild(row);
      });
      const selected = EtherItem.status(creature, idx);
      description.textContent = selected?.missing
        ? `Éter restaura até ${Math.min(ITEMS.ether.amount, selected.missing)} PP deste ataque.`
        : 'Este ataque já possui todos os seus PP!';
      list.children[idx]?.scrollIntoView({block:'nearest'});
    };
    let finish;
    const promise = new Promise(resolve => {
      finish = result => {
        if (closed) return;
        closed = true; unsub(); scr.remove(); Input.clearPressed(); resolve(result);
      };
      const onKey = key => {
        if (closed) return;
        if (key === 'b') { Sfx.cancel(); finish(-1); return; }
        if (key === 'a' || key === 'start') { Sfx.select(); finish(idx); return; }
        idx = (idx + (key === 'up' ? -1 : 1) + moves.length) % moves.length;
        Sfx.cursor(); render();
        if (!closed) unsub = Input.listen(['up','down','a','b','start'],onKey);
      };
      unsub = Input.listen(['up','down','a','b','start'],onKey);
    });
    render();
    return promise;
  }

  // ----- shop -----
  async function shopScreen(stock = SHOP_STOCK) {
    const scr = document.createElement('div');
    scr.className = 'full-screen';
    scr.innerHTML = `<div class="fs-title">LOJA DSMON</div>
      <div class="money-chip gba-box">$<span id="shop-money"></span></div>
      <div class="fs-foot">Z: comprar &nbsp; ESQ/DIR: quantidade &nbsp; X: sair</div>`;
    const list = document.createElement('div');
    list.className = 'dsmon-items-scroll';
    const desc = document.createElement('div');
    desc.className = 'bag-desc';
    scr.appendChild(list); scr.appendChild(desc);
    menuLayer.appendChild(scr);

    let idx = 0, qty = 1;
    const render = () => {
      document.getElementById('shop-money').textContent = Game.player.money;
      list.innerHTML = '';
      stock.forEach((id, i) => {
        const row = document.createElement('div');
        row.className = 'bag-row' + (i === idx ? ' sel' : '');
        const q = i === idx ? ` x${qty} = $${ITEMS[id].price * qty}` : '';
        row.innerHTML = `<span>${itemIconHtml(id)}${ITEMS[id].name}</span><span>$${ITEMS[id].price}${q}</span>`;
        list.appendChild(row);
      });
      desc.textContent = ITEMS[stock[idx]].desc;
      list.children[idx]?.scrollIntoView({block:'nearest'});
    };
    render();
    try {
      while (true) {
        const k = await Input.waitButton('up', 'down', 'left', 'right', 'a', 'b', 'start');
        if (k === 'up') { idx = (idx - 1 + stock.length) % stock.length; qty = 1; Sfx.cursor(); render(); }
        else if (k === 'down') { idx = (idx + 1) % stock.length; qty = 1; Sfx.cursor(); render(); }
        else if (k === 'left') { qty = Math.max(1, qty - 1); Sfx.cursor(); render(); }
        else if (k === 'right') { qty = Math.min(99, qty + 1); Sfx.cursor(); render(); }
        else if (k === 'b') { Sfx.cancel(); return; }
        else if (k === 'a' || k === 'start') {
          const id = stock[idx];
          const cost = ITEMS[id].price * qty;
          if (Game.player.money < cost) { Sfx.cancel(); toast('Dinheiro insuficiente!'); continue; }
          Game.player.money -= cost;
          Game.player.bag[id] = (Game.player.bag[id] || 0) + qty;
          Sfx.buy(); toast(`Comprou ${qty} ${ITEMS[id].name}!`);
          qty = 1; render();
        }
      }
    } finally {
      scr.remove();
    }
  }

  // ----- starter choice -----
  async function starterChoice() {
    const ids = ['pythos','phplume','javaffe','codeswisp','rubynx'];
    const scr = document.createElement('div');
    scr.className = 'full-screen';
    scr.innerHTML = `<div class="fs-title" style="text-align:center;margin-top:20px">ESCOLHA SEU DSMON!</div>
      <div id="starter-row"></div>
      <div class="fs-foot">ESQ/DIR: navegar &nbsp; Z: escolher &nbsp; X/ESC: voltar</div>`;
    menuLayer.appendChild(scr);
    const row = scr.querySelector('#starter-row');
    const cards = ids.map(id => {
      const sp = SPECIES[id];
      const card = document.createElement('div');
      card.className = 'starter-card';
      card.appendChild(creatureThumb(id, 96));
      const t = sp.types[0];
      card.insertAdjacentHTML('beforeend',
        `<div class="sc-name">${sp.name}</div>
         <div class="sc-type" style="background:${TYPES[t].color}">${TYPES[t]?.name || t}</div>
         <div class="sc-blurb">${sp.blurb}</div>`);
      row.appendChild(card);
      return card;
    });
    let idx = 0;
    const paint = () => cards.forEach((c, i) => c.classList.toggle('sel', i === idx));
    paint();
    try {
      while (true) {
        const k = await Input.waitButton('left', 'right', 'a', 'b', 'start');
        if (k === 'left') { idx = (idx - 1 + ids.length) % ids.length; Sfx.cursor(); paint(); }
        else if (k === 'right') { idx = (idx + 1) % ids.length; Sfx.cursor(); paint(); }
        else if (k === 'b') { Sfx.cancel(); return null; }
        else { Sfx.select(); return ids[idx]; }
      }
    } finally {
      scr.remove();
    }
  }

  // ----- save / import modals -----
  function saveModal(code) {
    return new Promise((resolve) => {
      const scr = document.createElement('div');
      scr.className = 'full-screen save-modal';
      scr.innerHTML = `<div class="fs-title">CÓDIGO DO SAVE</div>
        <div style="font-size:10px;line-height:1.8;color:#b8c4cc;margin-bottom:10px">
          Guarde este código. Use IMPORTAR CÓDIGO no menu inicial para recuperar sua aventura.<br>
          (Também foi salvo neste navegador.)</div>
        <textarea readonly></textarea>
        <div class="modal-btns">
          <button id="sm-copy" class="menu-button selected is-selected">COPIAR</button>
          <button id="sm-close" class="menu-button">FECHAR</button>
        </div>
        <div class="fs-foot">X: fechar</div>`;
      const ta = scr.querySelector('textarea');
      ta.value = code;
      menuLayer.appendChild(scr);
      ta.focus(); ta.select();
      const unsub = Input.listen(['b'], () => done());
      function done() {
        unsub();
        Sfx.cancel();
        scr.remove();
        resolve();
      }
      scr.querySelector('#sm-copy').onclick = () => {
        ta.focus(); ta.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { /* fall through */ }
        if (!ok && navigator.clipboard) navigator.clipboard.writeText(code).then(() => {}, () => {});
        Sfx.select();
        toast('Código copiado!');
      };
      scr.querySelector('#sm-close').onclick = done;
    });
  }

  function importModal() {
    return new Promise((resolve) => {
      const scr = document.createElement('div');
      scr.className = 'full-screen save-modal';
      scr.innerHTML = `<div class="fs-title">IMPORTAR CÓDIGO DO SAVE</div>
        <div style="font-size:10px;line-height:1.8;color:#b8c4cc;margin-bottom:10px">
          Cole seu código de save abaixo e clique em CARREGAR.</div>
        <textarea></textarea>
        <div class="modal-btns">
          <button id="im-load" class="menu-button selected is-selected">CARREGAR</button>
          <button id="im-cancel" class="menu-button">CANCELAR</button>
        </div>
        <div class="fs-foot">ESC: cancelar</div>`;
      const ta = scr.querySelector('textarea');
      menuLayer.appendChild(scr);
      ta.focus();
      const done = (val) => {
        unsub();
        scr.remove();
        resolve(val);
      };
      const unsub = Input.listen(['b'], () => { Sfx.cancel(); done(null); });
      scr.querySelector('#im-load').onclick = () => {
        const code = ta.value.trim();
        if (!code) { Sfx.cancel(); toast('Cole um código de save primeiro!'); ta.focus(); return; }
        Sfx.select();
        done(code);
      };
      scr.querySelector('#im-cancel').onclick = () => { Sfx.cancel(); done(null); };
    });
  }

  return {
    init, say, sayLines, setPrompt, hideDialog, choose, yesNo, toast,
    fadeOut, fadeIn, flashScreen,
    setBox, setStatusChip, setEnemyBalls, hideBoxes, animateHp, animateExp,
    moveMenu, elementalFeedback, partyScreen, bagScreen, choosePpMove, shopScreen, starterChoice,
    saveModal, importModal, controlsTutorial, audioSettings,
  };
})();
