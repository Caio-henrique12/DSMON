/* Audio bridge to DSMON's existing parent menu. No new game state in saves. */
const AudioBridge = (() => {
  let sceneKey = '';
  const master = () => {try {return window.parent !== window ? window.parent.AudioDirector : null;}catch(_){return null;}};
  function cue(event){return Boolean(master()?.sfx(event));}
  function step(tile){return Boolean(master()?.foot(tile,Game.player?.map));}
  function sync(){
    if(!Game?.player || !['overworld','battle'].includes(Game.mode))return;
    const k=Game.mode+':'+Game.player.map;
    if(k===sceneKey)return;sceneKey=k;
    if(Game.mode==='overworld')master()?.scene('map',Game.player.map);
  }
  // The old M shortcut must also mute music and new audio buses, not just oscillators.
  const originalToggle=Sfx.toggle.bind(Sfx);
  Sfx.toggle=function(){
    const engine=master();
    if(!engine)return originalToggle();
    const next=!engine.getSettings().mute;
    engine.save('mute',next);
    return !next;
  };
  // Preserve standalone WebAudio fallbacks when opening aventura/index.html directly.
  for(const key of Object.keys(Sfx)) {
    if(['unlock','toggle','isOn'].includes(key) || typeof Sfx[key]!=='function')continue;
    const original=Sfx[key].bind(Sfx);
    Sfx[key]=function(...args){if(master()){cue(key);return;}return original(...args);};
  }
  return {cue,step,sync,attack:move=>Boolean(master()?.attack(move))};
})();
