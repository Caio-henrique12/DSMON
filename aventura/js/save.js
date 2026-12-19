// Três slots independentes + códigos portáteis; o quiz está salvo no player.
const SaveSys = (() => {
  const PREFIX='dsmon_firered_slot_v1_', ACTIVE='dsmon_firered_active';
  const MAGIC='DSMON1';
  let slot=1;
  function useSlot(n){ slot=Math.min(3,Math.max(1,Number(n)||1)); try{localStorage.setItem(ACTIVE, String(slot));}catch(_){} }
  function currentSlot(){return slot;}
  function snapshot(){return {v:1,player:Game.player};}
  function exportCode(){return MAGIC+btoa(unescape(encodeURIComponent(JSON.stringify(snapshot()))));}
  function decode(code){
    code=(code||'').replace(/\s+/g,'');
    if(!code.startsWith(MAGIC))throw Error('Código incompatível');
    const obj=JSON.parse(decodeURIComponent(escape(atob(code.slice(MAGIC.length)))));
    if(!obj.player||!Array.isArray(obj.player.party))throw Error('Save inválido');
    return obj;
  }
  function applyLoaded(data){
    const p=data.player;
    migrateVisualCreatures(p);
    recoverVisualSpawn(p);
    for(const c of p.party.concat(p.vault||[])) if(!SPECIES[c.species]) throw Error('Criatura desconhecida: '+c.species);
    p.quizCompleted = p.quizCompleted===true;
    p.quizModifiers = p.quizModifiers || {hp:0,attack:0,defense:0};
    p.flags=p.flags||{};
    Game.player=p;
    for(const c of p.party.concat(p.vault||[])) {
      // Migração conservadora: PP=0 continua 0, sem recuperar golpes ao carregar.
      for(const move of (c.moves||[])) {
        const defined = MOVES[move.id];
        if (!defined) continue;
        if (!(Number(move.maxPp)>0)) move.maxPp=defined.pp;
        if (move.pp == null) move.pp=move.maxPp;
        else move.pp=Math.max(0,Math.min(move.maxPp,Math.trunc(Number(move.pp)||0)));
      }
      const oldHp=c.hp,oldMax=c.maxHp;
      calcStats(c);c.hp=DSMONProgression.preserveHp(oldHp,oldMax,c.maxHp);
    }
  }
  function hasLocal(n=slot){try{return !!localStorage.getItem(PREFIX+n)}catch(_){return false}}
  function toLocal(){try{localStorage.setItem(PREFIX+slot,exportCode());return true}catch(e){console.warn(e);return false}}
  function fromLocal(){const c=localStorage.getItem(PREFIX+slot);if(!c)return false;applyLoaded(decode(c));return true}
  function fromCode(code){applyLoaded(decode(code));toLocal();return true}
  try {const v=Number(localStorage.getItem(ACTIVE));if(v>=1&&v<=3)slot=v;}catch(_){}
  return {useSlot,currentSlot,hasLocal,toLocal,fromLocal,fromCode,exportCode};
})();
