/* DSMON — migração não destrutiva das 5 espécies provisórias, versão visual.
 * Preserva UID, shiny, status, nível, experiência, localização e histórico.
 * O código antigo permanece apenas em `legacySpecies` para rastreabilidade.
 */
const DSMON_RETIRED_SPECIES = Object.freeze({
  packetix:'pythos',routeron:'python',cryptowl:'codewisp',
  cacheling:'stackonix',nullbyte:'rubyrion'
});
function migrateVisualCreatures(player) {
  if(!player || typeof player!=='object')return false;
  let changed=false;
  for(const creature of [...(Array.isArray(player.party)?player.party:[]),
                         ...(Array.isArray(player.vault)?player.vault:[])]) {
    if(!creature || !Object.hasOwn(DSMON_RETIRED_SPECIES,creature.species))continue;
    const old=creature.species, target=DSMON_RETIRED_SPECIES[old];
    const fraction=Number(creature.maxHp)>0
      ? Math.max(0,Math.min(1,(Number(creature.hp)||0)/Number(creature.maxHp))) : 1;
    creature.legacySpecies=creature.legacySpecies||old;
    creature.species=target;
    creature.level=Math.max(1,Math.min(100,Number(creature.level)||5));
    const previousMoves=Array.isArray(creature.moves)?creature.moves.map(m=>({...m})):[];
    const allowed=movesAtLevel(target,creature.level);
    creature.moves=allowed.map((id,i)=>{
      const full=MOVES[id].pp;
      const prev=previousMoves[i];
      const ppRatio=prev&&Number(prev.maxPp)>0?Math.max(0,Math.min(1,Number(prev.pp)/Number(prev.maxPp))):1;
      return {id,pp:Math.round(full*ppRatio),maxPp:full};
    });
    calcStats(creature);
    creature.hp=fraction===0?0:Math.max(1,Math.round(creature.maxHp*fraction));
    changed=true;
  }
  // Old starter ID only changes if it references a retired placeholder.
  const starter=player.flags?.starter_id;
  if(Object.hasOwn(DSMON_RETIRED_SPECIES,starter)){
    player.flags.starter_id=DSMON_RETIRED_SPECIES[starter];changed=true;
  }
  return changed;
}
// Remove provisional species/visuals from *playable* runtime. Save migration
// deliberately does not require the retired species definitions anymore.
for(const species of Object.keys(DSMON_RETIRED_SPECIES)){
  delete SPECIES[species];
  delete DSMON_ART[species];
}

// Save antigo localizado numa árvore nova da Trilha das Variáveis:
// move apenas o necessário para um tile seguro, sem reiniciar mapa/missões.
function recoverVisualSpawn(player) {
  const id=player?.map;
  if(!player||!id||!(id==='route2'||/^center_|^shop_|^info_|^leaguehall$/.test(id)))return false;
  const map=MAPS[id];
  if(!map)return false;
  const x=Math.trunc(Number(player.x)), y=Math.trunc(Number(player.y));
  const walkable=(xx,yy)=>xx>=0&&yy>=0&&yy<map.rows.length&&xx<map.rows[0].length&&
    !SOLID_TILES.has(map.rows[yy][xx]) &&
    !(map.npcs||[]).some(n=>n.x===xx&&n.y===yy);
  // Um tile pode continuar livre mas ficar isolado depois do redesenho.
  // Verificar a conexão com a rota principal evita saves presos numa clareira.
  const start=id==='route2'?[9,map.rows.length-1]:[6,9];
  const seen=new Set(),queue=[start];
  for(let i=0;i<queue.length;i++){
    const [xx,yy]=queue[i],key=`${xx},${yy}`;
    if(seen.has(key)||!walkable(xx,yy))continue;
    seen.add(key);
    queue.push([xx+1,yy],[xx-1,yy],[xx,yy+1],[xx,yy-1]);
  }
  if(seen.has(`${x},${y}`))return false;
  const cx=Number.isFinite(x)?x:start[0],cy=Number.isFinite(y)?y:start[1];
  let best=null,bestDistance=Infinity;
  for(const key of seen){
    const [xx,yy]=key.split(',').map(Number);
    if(!walkable(xx,yy)||map.warps?.[key])continue;
    const dist=Math.abs(cx-xx)+Math.abs(cy-yy);
    if(dist<bestDistance){bestDistance=dist;best=[xx,yy];}
  }
  if(!best)return false;
  [player.x,player.y]=best;
  return true;
}
