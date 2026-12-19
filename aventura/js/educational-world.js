/* Narrative and interactable lore, added to existing maps without adding blocking tiles. */
(()=>{
 const lore={
  rex:['REX: Tentei mandar meu DSMON atacar com um if... mas esqueci o else!','REX: Se a condição não acontece, o else decide o outro caminho. Foi assim que perdi o treino!'],
  aunt:['TIA DO REX: REX repete o mesmo treino todo dia. O professor chamou isso de loop.','TIA DO REX: Um for tem número de repetições; um while depende de uma condição.'],
  hv1:['MORADOR: Na Rota dos Bytes cada pacote é uma variável em movimento.','MORADOR: Quando eu mudo seu valor, mudo o destino do pacote!'],
  sv1:['MORADORA: Nossa loja usa uma lista para guardar os itens da mochila.','MORADORA: Os índices começam em zero, mas ninguém quis numerar as poções assim!'],
  sv2:['MORADOR: Um bug fechou o Centro DSMON. A enfermeira leu o erro no terminal.','MORADOR: Debugging é isso: encontrar a causa, não só reiniciar o programa.']
 };
 const oldDialog=Story.dialogFor;
 Story.dialogFor=function(npc){
   const original=oldDialog(npc);
   if(!npc || npc.trainer || npc.special || !lore[npc.id])return original;
   return [...original,...lore[npc.id]];
 };
 // Reuse installed signs. Their coordinates, collision and mission markers do not change.
 const notes={
  route2:'DICA DO TERMINAL: variáveis guardam valores; if escolhe caminhos.',
  floresta:'TRONCO DE DECISÃO: if (temChave) abrir(); else procurar();',
  coast:'PACOTES DE REDE: uma fila entrega o primeiro pacote que chegou (FIFO).',
  cryptpath:'CIFRA: uma função recebe dados como parâmetros e devolve um resultado.',
  corepath:'LOG DO NÚCLEO: para depurar, leia a mensagem de erro antes de alterar o código.',
  nullbase:'ARQUIVO NULL: try trata a tentativa; catch ajuda a lidar com falhas.'
 };
 for(const [id,note] of Object.entries(notes)){
   const signs=MAPS[id]?.signs;if(!signs)continue;
   const key=Object.keys(signs).find(k=>typeof signs[k]==='string'&&!signs[k].startsWith('__'));
   if(key && !signs[key].includes(note))signs[key]+='\n'+note;
 }
 // Draw a small, unobtrusive source-code rune at existing outdoor sign tiles.
 // Purely decorative: never changes collision, coordinates or warp behavior.
 const glyphs={'route2':'x=2','floresta':'if','coast':'[]','cryptpath':'{}','corepath':'<>','nullbase':'!'};
 function draw(ctx,mapId,camX,camY){
   const glyph=glyphs[mapId],m=MAPS[mapId];if(!glyph||!m?.outdoor)return;
   const key=Object.keys(m.signs||{}).find(k=>typeof m.signs[k]==='string'&&!m.signs[k].startsWith('__')) || Object.keys(m.signs||{})[0];
   if(!key)return;
   const [x,y]=key.split(',').map(Number);
   const px=x*16-camX,py=y*16-camY;
   if(px<0||py<0||px>Game.viewW||py>160)return;
   ctx.save();ctx.font='5px monospace';ctx.fillStyle='#fff1a3';ctx.shadowColor='#00cca8';ctx.shadowBlur=3;
   ctx.fillText(glyph,px+1,py-2);ctx.restore();
 }
 window.DSMONEducationalWorld=Object.freeze({draw});
})();
