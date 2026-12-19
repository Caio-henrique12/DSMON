/* DSMON — Refinamento visual sem alterar flags, warps, itens ou eventos. */
MAPS.route2.rows = ["TTTTTTTT::::TTTTTTTT", "T.......::::.......T", "T.T.TTF.::::.TT.Tt.T", "T..s:...::::.TTT...T", "T.T.Ttt:::::.tTTT..T", "Tt.::::::::::::::.tT", "T.t::..:.::::...t..T", "T.F::::::::::...WWWT", "T..::....::::...WWWT", "T.t::t...::::.t:WWWT", "Ttts::...::::..:...T", "T.tt:.t.t::::..:..tT", "T.TT:TT.::::::::.F.T", "T.TT:TTt::::t..:..tT", "TtTT:T..::::t.t:...T", "T.t::::::::::::::t.T", "T.tt..t.::::tTtT.TTT", "T..t...F.::::T.T.TTT", "T.t.ttt..::::TtTTTTT", "T..tt.t..::::TTTT.TT", "T........::::......T", "TTTTTTTTT::::TTTTTTT"];
MAPS.route2.npcs.find(n=>n.id==='route2_tr_0').trainer.name='Exploradora Luma';
MAPS.route2.npcs.find(n=>n.id==='route2_tr_1').trainer.name='Patrulheiro Téo';
MAPS.route2.npcs.find(n=>n.id==='route2_tr_0').trainer.intro=[
 'LUMA: O caminho tem dois desvios. Já explorou a clareira da esquerda?',
 'Uma batalha rápida vai ensinar o valor dos ataques básicos!'
];
MAPS.route2.npcs.find(n=>n.id==='route2_tr_1').trainer.intro=[
 'TÉO: As pegadas perto do lago mostram quantos treinadores passaram por aqui.',
 'Hora de ver como sua equipe lida com dois adversários!'
];
// Variações de roupa para coadjuvantes; personagens principais nunca são trocados.
const DSMON_NPC_VARIANTS = {
 villager:['villager_azul','villager_verde','villager'],
 villager2:['villager2_turquesa','villager2_violeta','villager2'],
 scout:['scout_vermelho','scout_verde','scout'],
 picnic:['picnic_azul','picnic_roxo','picnic'],
 hiker:['hiker_azul','hiker_verde','hiker']
};
for(const [mapId,m] of Object.entries(MAPS)){
 if(['bedroom','house','hometown','lab','rexhouse'].includes(mapId))continue;
 for(const npc of m.npcs||[]){
   const list=DSMON_NPC_VARIANTS[npc.kind];
   if(!list||npc.id==='mom'||npc.id?.startsWith('leader_'))continue;
   const hash=[...String(mapId+':'+npc.id)].reduce((h,c)=>h*31+c.charCodeAt(0),7)>>>0;
   npc.kind=list[hash%list.length];
   if(npc.trainer?.intro?.[0]?.startsWith('Aqui em ')){
     const profession=npc.trainer.name||'TREINADOR';
     const tips=['Prepare a equipe antes de entrar na grama!',
       'Os caminhos antigos guardam sinais importantes.',
       'Uma estratégia boa vale mais que um golpe forte.',
       'Há itens escondidos nas curvas da estrada.'];
     npc.trainer.intro=[`${profession}: ${tips[hash%tips.length]}`,
       `${profession}: Vamos ver como seus DSMONs trabalham juntos!`];
   }
 }
}

/* City-specific roof palettes: same silhouettes, doors, footprint and solid areas. */
for(const city of ['algoritmia','databurgh','cifraria','protocolia','portos','kernelcity','terminalcity','league']){
  const dec=MAP_DECALS[city]||[];
  for(const entry of dec){
    const original=entry.img;
    if(!['house','mart','center'].includes(original))continue;
    entry.img=original+'_'+city;
    BUILDING_BODY[entry.img]=BUILDING_BODY[original];
  }
  // Flowers near the outskirts; only replace empty grass (never a solid,
  // sign, warp, path, NPC or collision tile).
  const map=MAPS[city];if(!map)continue;
  const coords=[[2,2],[3,3],[5,3],[16,3],[17,4],[2,16],[3,18],[17,17],
    [7,13],[13,19],[5,19],[16,16]];
  const salt=city.length+city.charCodeAt(0);
  for(let i=0;i<coords.length;i++){
    if((i+salt)%3===0)continue;
    const [x,y]=coords[i];
    if(map.npcs?.some(n=>n.x===x&&n.y===y))continue;
    if(map.rows[y]?.[x]!=='.')continue;
    const chars=map.rows[y].split('');chars[x]='F';map.rows[y]=chars.join('');
  }
}
