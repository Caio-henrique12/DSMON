/* Shared, pure battle progression: loaded by both DSMON shells. No save schema changes. */
(function(root){
  'use strict';
  const HP_POINTS=[[1,15],[5,25],[10,40],[15,55],[20,75],[30,110],[50,180],[75,265],[100,355]];
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,Number(n)||0));
  function hpReference(level){
    const lv=clamp(Math.floor(level),1,100);
    for(let i=1;i<HP_POINTS.length;i++){
      const [x,y]=HP_POINTS[i];
      if(lv<=x){const [px,py]=HP_POINTS[i-1];return Math.round(py+(y-py)*(lv-px)/(x-px));}
    }
    return HP_POINTS[HP_POINTS.length-1][1];
  }
  function maxHp(level,base=55,bonus=0){
    // Species differ by about +/- 10%, while all follow the shared HP milestones.
    const speciesScale=clamp(1+(Number(base)-55)/220,.84,1.18);
    return Math.max(1,Math.round(hpReference(level)*speciesScale+clamp(bonus,-6,18)));
  }
  function stat(level,base=55,bonus=0){
    return Math.max(1,Math.floor(2*clamp(base,20,135)*clamp(level,1,100)/100)+5+clamp(bonus,-2,6));
  }
  function preserveHp(oldHp,oldMax,newMax){
    if(!(Number(oldHp)>0))return 0; // Fainted DSMONs stay fainted on migration/evolution.
    const fraction=Number(oldMax)>0?clamp(Number(oldHp)/Number(oldMax),0,1):1;
    return Math.min(newMax,Math.max(1,Math.round(newMax*fraction)));
  }
  function classicLevel(stage){return [5,15,30][clamp(Math.trunc(stage),1,3)-1];}
  function familyBase(baseHp,baseAttack){
    return {hp:clamp(55+(Number(baseHp)-108)*.8,35,85),
            atk:clamp(55+(Number(baseAttack)-15)*6,35,80),
            def:clamp(55+(Number(baseHp)-108)*.7,35,85),
            speed:clamp(55+(Number(baseAttack)-15)*5,35,85)};
  }
  const api=Object.freeze({hpReference,maxHp,stat,preserveHp,classicLevel,familyBase});
  root.DSMONProgression=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
