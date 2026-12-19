/* Identificação da região: utiliza s.story.visited já salvo por Story.visit.
 * O DOM permanece sobre o mapa, mas abaixo de diálogos e menus.
 * Não altera inventário, quiz, flags de missões ou mudanças de mapas.
 */
const RegionDiscovery=(()=>{
  let token=0,hiddenTimer=0,clearTimer=0,lastRegion=null;
  let el=null,nameEl=null,kicker=null;
  function elements(){
    el ||= document.getElementById('region-notice');
    nameEl ||= document.getElementById('region-name');
    kicker ||= document.getElementById('region-kicker');
    return Boolean(el&&nameEl&&kicker);
  }
  function hide(){
    token++;clearTimeout(hiddenTimer);clearTimeout(clearTimer);
    if(el){el.classList.remove('visible');el.setAttribute('aria-hidden','true');}
  }
  // first visit is based on Story.visit's return value (before existing flag changes).
  // The `lastRegion` check guards against duplicate events during transitions.
  function enter(id,firstVisit=false){
    const map=typeof MAPS!=='undefined'?MAPS[id]:null;
    if(!map || !map.outdoor || !elements())return false;
    if(lastRegion===id && el.classList.contains('visible'))return false;
    hide();const current=token;lastRegion=id;
    nameEl.textContent=map.name.toLocaleUpperCase('pt-BR');
    kicker.textContent=firstVisit?'NOVA ÁREA DESCOBERTA':'';
    el.classList.toggle('first-visit',Boolean(firstVisit));
    el.classList.remove('visible');el.setAttribute('aria-hidden','false');
    void el.offsetWidth;
    el.classList.add('visible');
    if(firstVisit){try{Sfx.discover?.();}catch(e){console.warn('Som de descoberta indisponível',e);}}
    const duration=firstVisit?4000:2000;
    hiddenTimer=setTimeout(()=>{
      if(current!==token)return;
      el.classList.remove('visible');el.setAttribute('aria-hidden','true');
      clearTimer=setTimeout(()=>{if(current===token)lastRegion=null;},360);
    },duration);
    return true;
  }
  function sync(){
    if(!el||!el.classList.contains('visible'))return;
    if(typeof Game!=='undefined'&&Game.mode!=='overworld')hide();
  }
  return {enter,hide,sync};
})();
