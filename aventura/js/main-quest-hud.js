/* HUD de missão principal — lê apenas o progresso real do slot atual.
 * Nunca avança flags, cria missões paralelas ou modifica saves ao exibir.
 */
const MainQuestHUD=(()=>{
  let lastText='',lastShown=null;
  const el=()=>document.getElementById('main-quest-hud');
  function update(){
    const panel=el();if(!panel)return;
    const visible=Boolean(Game.player && Game.mode==='overworld' && !Game.busy);
    if(visible!==lastShown){panel.classList.toggle('hidden',!visible);panel.setAttribute('aria-hidden',String(!visible));lastShown=visible;}
    if(!visible)return;
    const objective=Campaign.objectives();
    const title=String(objective?.[0]||'SUA AVENTURA');
    const detail=String(objective?.[1]||'Explore o mundo DSMON.');
    const text=title+'|'+detail;
    if(text===lastText)return;
    panel.querySelector('.mq-name').textContent=title;
    panel.querySelector('.mq-detail').textContent=detail;
    lastText=text;
  }
  return {update};
})();
