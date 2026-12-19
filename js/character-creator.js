/* DSMON — modelos COMPLETOS com 4 direções e 4 quadros por direção.
   As poses isoladas do pack Kenney não são usadas como personagem jogável. */
(() => {
  'use strict';
  const MODELS = Object.freeze([
    {id:'player',name:'Clássico',desc:'Boné vermelho • traje original'},
    {id:'villager_azul',name:'Explorador Azul',desc:'Jaqueta azul • mochila'},
    {id:'villager_verde',name:'Explorador Verde',desc:'Jaqueta verde • mochila'},
    {id:'villager2_turquesa',name:'Treinadora Turquesa',desc:'Cabelo curto • roupa turquesa'},
    {id:'villager2_violeta',name:'Treinadora Violeta',desc:'Cabelo curto • roupa violeta'},
    {id:'picnic_roxo',name:'Aventureira Roxa',desc:'Roupa roxa • cabelo castanho'},
    {id:'scout_verde',name:'Técnico Verde',desc:'Boné • uniforme verde'},
    {id:'scout_vermelho',name:'Técnico Vermelho',desc:'Boné • uniforme vermelho'},
  ]);
  const valid = new Set(MODELS.map(m=>m.id));
  const root=document.getElementById('character-creator');
  if(!root)return;
  const cards=document.getElementById('character-options');
  const canvas=document.getElementById('character-preview');
  const worldCanvas=document.getElementById('character-world-preview');
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
  const title=document.getElementById('character-selection-name');
  const caption=document.getElementById('character-preview-caption');
  const detail=document.getElementById('character-model-detail');
  const back=document.getElementById('character-back');
  const confirm=document.getElementById('character-confirm');
  const playButton=document.getElementById('character-play');
  const message=document.getElementById('character-message');
  const cache=new Map();
  let opened=false, model='player', facing='down', playing=true;
  let onConfirm=null,onBack=null,lastTime=0,activeSlot=null;
  const rows={down:0,left:1,right:2,up:3};
  const imageSrc=id=>`aventura/assets/characters/${id}.png`;
  function imgFor(id){
    if(!valid.has(id))return null;
    if(!cache.has(id)){
      const img=new Image();img.src=imageSrc(id);
      img.onload=()=>{if(opened)render();};
      cache.set(id,img);
    }
    return cache.get(id);
  }
  function select(id){
    if(!valid.has(id))return;
    model=id;
    const data=MODELS.find(m=>m.id===id);
    title.textContent=data.name;
    caption.textContent=data.desc;
    if(detail)detail.textContent=data.desc;
    for(const card of cards.querySelectorAll('[data-character]')){
      card.setAttribute('aria-pressed',String(card.dataset.character===id));
      card.classList.toggle('is-selected',card.dataset.character===id);
    }
    render();
  }
  function drawFrame(target,id,dir,frame){
    const cx=target.getContext('2d');cx.imageSmoothingEnabled=false;
    cx.clearRect(0,0,target.width,target.height);
    const img=imgFor(id);
    if(!img||!img.complete||!img.naturalWidth)return;
    const fw=img.naturalWidth/4,fh=img.naturalHeight/4;
    if(!Number.isInteger(fw)||!Number.isInteger(fh))return;
    const ratio=Math.max(1,Math.floor(Math.min((target.width-8)/fw,(target.height-8)/fh)));
    const dw=fw*ratio,dh=fh*ratio;
    cx.drawImage(img,frame*fw,rows[dir]*fh,fw,fh,
      Math.floor((target.width-dw)/2),Math.floor((target.height-dh)/2),dw,dh);
  }
  function drawWorldContext(id,dir,frame){
    if(!worldCanvas)return;
    const c=worldCanvas.getContext('2d');c.imageSmoothingEnabled=false;
    const w=worldCanvas.width,h=worldCanvas.height;
    c.clearRect(0,0,w,h);
    // Pequena prévia ilustrativa de escala, usando o MESMO spritesheet do jogo.
    // Não altera o sprite nem a movimentação original da exploração.
    for(let y=0;y<h;y+=16){
      for(let x=0;x<w;x+=16){
        const isPath=x>=64&&x<128;
        c.fillStyle=isPath?'#e8da83':'#6cc8a2';c.fillRect(x,y,16,16);
        if(isPath){
          c.fillStyle='#cfb87a';c.fillRect(x+((x+y)%3)*4+3,y+5,2,2);
        }else{
          c.fillStyle='#9ee0b4';c.fillRect(x+4,y+6,3,2);
          if((x+y)%4===0){c.fillStyle='#57ab81';c.fillRect(x+11,y+10,2,3)}
        }
      }
    }
    const img=imgFor(id);
    if(!img||!img.complete||!img.naturalWidth)return;
    const fw=img.naturalWidth/4,fh=img.naturalHeight/4;
    const scale=2;
    c.drawImage(img,frame*fw,rows[dir]*fh,fw,fh,
      Math.round((w-fw*scale)/2),Math.round((h-fh*scale)/2),fw*scale,fh*scale);
  }
  function render(time=0){
    if(!opened)return;
    const frame=playing?(Math.floor(time/165)%4):0;
    drawFrame(canvas,model,facing,frame);
    drawWorldContext(model,facing,frame);
    for(const card of cards.querySelectorAll('canvas')){
      drawFrame(card,card.dataset.thumb,'down',0);
    }
  }
  function loop(time){
    if(opened && (time-lastTime>65)){render(time);lastTime=time;}
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  MODELS.forEach(m=>{
    const btn=document.createElement('button');btn.type='button';btn.className='character-option menu-button';
    btn.dataset.character=m.id;btn.setAttribute('aria-pressed','false');
    const thumb=document.createElement('canvas');thumb.width=76;thumb.height=88;thumb.dataset.thumb=m.id;
    const label=document.createElement('span');label.textContent=m.name;
    btn.append(thumb,label);
    // Hover e foco são apenas visuais (CSS). Seleção somente por ativação
    // do botão: clique, Enter ou Espaço. Nunca altere a prévia ao mover o mouse.
    btn.addEventListener('click',()=>select(m.id));
    cards.append(btn);
  });
  const dirs=document.querySelectorAll('[data-character-direction]');
  dirs.forEach(btn=>btn.addEventListener('click',()=>{
    facing=btn.dataset.characterDirection;
    dirs.forEach(el=>{el.setAttribute('aria-pressed',String(el===btn));el.classList.toggle('is-selected',el===btn);});
    render();
  }));
  playButton.addEventListener('click',()=>{playing=!playing;playButton.textContent=playing?'PAUSAR ANIMAÇÃO':'ANIMAR CAMINHADA';render()});
  function hide(){opened=false;root.classList.add('hidden');root.setAttribute('aria-hidden','true');}
  back.addEventListener('click',(ev)=>{ev.stopPropagation();const cb=onBack;hide();cb?.();});
  confirm.addEventListener('click',(ev)=>{
    ev.stopPropagation();
    if(!valid.has(model)){message.textContent='Modelo não disponível.';return;}
    const chosen={model,completed:true,version:1};
    const cb=onConfirm;hide();cb?.(chosen);
  });
  // Protege o criador das teclas/clicks globais do menu original.
  root.addEventListener('click',event=>event.stopPropagation());
  root.addEventListener('keydown',event=>event.stopPropagation());
  // Navegação da galeria com setas/WASD; Enter ativa o botão focado nativamente.
  cards.addEventListener('keydown',event=>{
    const index=MODELS.findIndex(m=>m.id===document.activeElement?.dataset?.character);
    if(index<0)return;
    const perRow=window.matchMedia('(max-width: 700px)').matches?4:2;
    const delta={ArrowRight:1,ArrowLeft:-1,ArrowDown:perRow,ArrowUp:-perRow,
      d:1,a:-1,s:perRow,w:-perRow}[event.key];
    if(delta===undefined)return;
    event.preventDefault();event.stopPropagation();
    const next=Math.max(0,Math.min(MODELS.length-1,index+delta));
    cards.querySelectorAll('[data-character]')[next]?.focus({preventScroll:true});
  });
  // Estados de hover/foco das ações originais .menu-button: o JS aplica a classe
  // usada pela própria tela inicial (sem inventar uma segunda animação).
  const utilityButtons=[...dirs,playButton,back,confirm];
  utilityButtons.forEach(btn=>{
    const sync=()=>{
      const active=document.activeElement===btn || btn.matches(':hover') || btn.getAttribute('aria-pressed')==='true';
      btn.classList.toggle('is-selected',active);
    };
    btn.addEventListener('mouseenter',sync);
    btn.addEventListener('mouseleave',sync);
    btn.addEventListener('focus',sync);
    btn.addEventListener('blur',sync);
  });
  root.addEventListener('keydown',event=>{
    if(!opened)return;
    if(event.key==='Escape'){event.stopPropagation();event.preventDefault();back.click()}
  });
  function open({initial,onConfirm:confirmed,onBack:cancelled}={}){
    onConfirm=confirmed;onBack=cancelled;
    message.textContent='8 modelos completos • Aparência preservada no save';
    root.classList.remove('hidden');root.setAttribute('aria-hidden','false');opened=true;
    facing='down';playing=true;lastTime=0;
    dirs.forEach(el=>{el.setAttribute('aria-pressed',String(el.dataset.characterDirection==='down'));el.classList.toggle('is-selected',el.dataset.characterDirection==='down');});
    playButton.textContent='PAUSAR ANIMAÇÃO';
    select(valid.has(initial)?initial:'player');
    cards.querySelector('[data-character].is-selected')?.focus({preventScroll:true});
  }
  function needsNewCharacter(save){return Boolean(save?.quizCompleted && !save?.characterAppearance?.completed && !save?.worldState);}
  function saveChoice(appearance){
    if(!valid.has(appearance?.model))return false;
    return Boolean(updateActiveSave(save=>{
      save.characterAppearance={model:appearance.model,completed:true,version:1};
      if(save.worldState)save.worldState.characterAppearance={...save.characterAppearance};
    }));
  }
  window.dsmonCharacterCreator={open,hide,saveChoice,needsNewCharacter,validModel:id=>valid.has(id),models:MODELS};
})();
