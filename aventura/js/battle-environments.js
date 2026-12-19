/* DSMON procedural 2D arenas: original vector scenery, five depth layers, moving details. */
const BattleEnvironments=(()=>{
 const cache=new Map();
 const color=(key)=>DSMONBiome.PALETTES[key]||DSMONBiome.PALETTES.data;
 function hill(ctx,width,y,depth,tint){
   ctx.fillStyle=tint;ctx.beginPath();ctx.moveTo(0,160);
   for(let x=-25;x<=width+25;x+=24){ctx.lineTo(x,y+Math.sin(x*.045+depth)*8+Math.sin(x*.09+depth)*3);}
   ctx.lineTo(width,160);ctx.closePath();ctx.fill();
 }
 function staticLayer(ctx,W,theme){
  const p=color(theme);const gradient=ctx.createLinearGradient(0,0,0,160);
  gradient.addColorStop(0,p.sky);gradient.addColorStop(.67,p.glow);gradient.addColorStop(1,p.horizon);
  ctx.fillStyle=gradient;ctx.fillRect(0,0,W,160);
  // distant circuit architecture and layered silhouettes
  ctx.strokeStyle=p.line;ctx.globalAlpha=.18;ctx.lineWidth=.6;
  for(let x=6;x<W;x+=25){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,43+(x%17));ctx.lineTo(x+9,52+(x%21));ctx.stroke();ctx.fillRect(x-1,18+(x%29),2,2);}
  ctx.globalAlpha=1;
  hill(ctx,W,82,0,p.horizon);hill(ctx,W,100,2,p.ground);
  ctx.fillStyle=p.ground;ctx.fillRect(0,112,W,48);
  // environment-specific silhouettes behind the combatants
  if(theme==='forest'){
    for(let x=4;x<W+10;x+=27){ctx.fillStyle='#152f32';ctx.fillRect(x+5,63,3,57);
      ctx.fillStyle='#215644';ctx.beginPath();ctx.arc(x+5,63+(x%11),14,0,7);ctx.fill();}
  } else if(theme==='ocean'){
    ctx.fillStyle='#175576';ctx.fillRect(0,89,W,23);
    ctx.strokeStyle='#9ae8ec';ctx.globalAlpha=.4;
    for(let y=91;y<111;y+=5){ctx.beginPath();for(let x=0;x<W;x+=8)ctx.lineTo(x,y+Math.sin(x*.07+y)*2);ctx.stroke();}ctx.globalAlpha=1;
  } else if(theme==='lava'){
    for(let x=0;x<W;x+=32){ctx.fillStyle='#6d2736';ctx.beginPath();ctx.moveTo(x-18,104);ctx.lineTo(x+1,55+(x%17));ctx.lineTo(x+21,104);ctx.fill();}
    ctx.fillStyle='#dc6b34';ctx.fillRect(0,114,W,4);
  } else if(theme==='cipher'||theme==='void'){
    ctx.fillStyle='#1c1634';for(let x=2;x<W;x+=37){ctx.fillRect(x,42,9,65);ctx.fillRect(x-4,39,17,5);}
  } else {
    ctx.fillStyle='#142e3d';for(let x=5;x<W;x+=26){ctx.fillRect(x,51+(x%17),12,58);ctx.fillRect(x+2,48+(x%17),8,2);}
  }
  // near-ground circuits/tilework at different depth
  ctx.strokeStyle=p.edge;ctx.globalAlpha=.25;ctx.lineWidth=.65;
  for(let y=124;y<164;y+=10){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
  for(let x=0;x<W;x+=19){ctx.beginPath();ctx.moveTo(x,113);ctx.lineTo(x+12,160);ctx.stroke();}
  ctx.globalAlpha=1;
  // coding landmark: a small distant terminal, not text that obscures actors
  ctx.fillStyle='#111d29';ctx.fillRect(W/2-13,64,26,20);
  ctx.fillStyle=p.edge;ctx.fillRect(W/2-11,66,22,13);
  ctx.fillStyle='#0e2030';ctx.fillRect(W/2-10,67,20,11);
  ctx.fillStyle=p.line;ctx.font='4px monospace';ctx.fillText('> run()',W/2-9,73);
  ctx.fillText('if (ok)',W/2-9,78);
 }
 function getStatic(theme,W){const key=theme+'|'+W;if(cache.has(key))return cache.get(key);
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=160;
  staticLayer(canvas.getContext('2d'),W,theme);
  if(cache.size>12)cache.clear();cache.set(key,canvas);return canvas;}
 function background(ctx,mapId,W,now){
  const theme=DSMONBiome.forMap(mapId);const p=color(theme);ctx.drawImage(getStatic(theme,W),0,0);
  const t=now/1000;ctx.save();ctx.globalAlpha=.25;
  ctx.fillStyle=p.line;
  for(let i=0;i<12;i++){
    const x=(i*41+Math.sin(t*.45+i)*12+W)%W;
    const y=18+(i*27)%100+Math.sin(t*.7+i)*3;
    if(theme==='ocean'){ctx.fillRect(x,y,7,1);}else{ctx.fillRect(x,y,2,2);}
  }ctx.restore();
 }
 function pad(ctx,x,y,rx,theme){
  const p=color(theme);
  // platform top exactly aligned with existing sprite feet and dynamic shadows
  ctx.save();ctx.fillStyle='rgba(0,0,0,.24)';ctx.beginPath();ctx.ellipse(x,y+4,rx+5,9,0,0,7);ctx.fill();
  ctx.fillStyle=p.ground;ctx.beginPath();ctx.ellipse(x,y,rx,8,0,0,7);ctx.fill();
  ctx.strokeStyle=p.edge;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y-2,rx,6,0,Math.PI,2*Math.PI);ctx.stroke();
  ctx.strokeStyle=p.line;ctx.globalAlpha=.4;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(x-rx*.6,y);ctx.lineTo(x+rx*.6,y);ctx.stroke();ctx.restore();
 }
 function platforms(ctx,mapId,enemy,player){const theme=DSMONBiome.forMap(mapId);
   // x values follow active battle animation; platforms themselves remain fixed
   if(enemy)pad(ctx,172,90,41,theme);
   if(player)pad(ctx,66,128,46,theme);
 }
 function foreground(ctx,mapId,W,now){const theme=DSMONBiome.forMap(mapId),p=color(theme);
  ctx.save();ctx.globalAlpha=.42;ctx.fillStyle=p.edge;
  for(let x=0;x<W;x+=17){const offset=Math.sin(now/900+x)*1.5;
    if(theme==='forest'){ctx.fillRect(x,151+offset,1,5);ctx.fillRect(x+2,153+offset,1,3);}
    else if(theme==='ocean'){ctx.fillRect(x,156+offset,10,1);}
    else {ctx.fillRect(x,156,4,1);}
  }ctx.restore();
 }
 return Object.freeze({background,platforms,foreground});
})();
