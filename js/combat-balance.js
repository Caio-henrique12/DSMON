/* DSMON combat rules v2. Independent pure functions allow repeatable balance tests. */
(function (root) {
  'use strict';
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,Number(n)||0));
  const QUIZ={hp:[-6,18],attack:[-2,5],defense:[-2,6]};
  const bonus=(data)=>Object.fromEntries(Object.entries(QUIZ).map(([key,limits])=>[key,clamp(data?.[key],...limits)]));
  const Elements=root.DSMONElements||(typeof require==='function'?require('./elemental-types.js'):null);
  const typeMultiplier=(a,d)=>Elements.multiplier(a,d);
  const stageLimit=(level)=>level<5?2:level<9?3:4;
  function resolve({attacker,target,skill,world=true,arenaType=null,random=Math.random}){
    if(!attacker||!target||!skill)throw new Error('Parâmetros do dano inválidos');
    const accuracy=clamp(skill.accuracy??100,1,100);
    if(random()*100>=accuracy)return {hit:false,damage:0,critical:false,type:1};
    const level=clamp(attacker.level||1,1,100);
    const attack=clamp(attacker.attack||1,1,260);
    const defense=clamp(target.defense||1,1,260);
    const power=clamp(skill.power||0,0,100);
    // On a same-level matchup, basic attacks start around 5-10 at Lv5.
    // Damage grows more slowly than HP. Low levels cannot burst a high-level foe.
    const effectiveLevel=world?level:root.DSMONProgression?.classicLevel(level)||level;
    const enemyLevel=world?clamp(target.level||1,1,100):root.DSMONProgression?.classicLevel(target.level||1)||1;
    const gapFactor=clamp(1+(effectiveLevel-enemyLevel)*.018,.52,1.16);
    const attackPart=(power*.28+attack*.43+effectiveLevel*.12+.6)*gapFactor;
    const defensePart=clamp((10+effectiveLevel*.78)/(10+defense),.52,1.35);
    const type=typeMultiplier(Elements.moveType(skill,attacker),Elements.typeOf(target));
    // Existing digital arena used ELECTRIC for the Python and Phavion families.
    // Both retain their old arena affinity after being reclassified.
    const skillType=Elements.moveType(skill,attacker);
    const arena=(!world&&(arenaType===skillType||(arenaType==='electric'&&['dragon','flying'].includes(skillType))))?1.06:1;
    const critical=random()<.045;
    const variance=.92+random()*.08;
    const multiplier=type*arena*(critical?1.4:1)*variance;
    const damage=power===0?0:Math.max(1,Math.round(attackPart*defensePart*multiplier));
    return {hit:true,damage,critical,type};
  }
  function enemyPick(enemy,player,tier='normal',random=Math.random){
    const available=(enemy.skills||[]).map((skill,index)=>({skill,index}))
      .filter(({index})=>(enemy.currentPP?.[index]??0)>0);
    if(!available.length)return {skill:{name:'Esforço',power:8,type:enemy.type,pp:999,accuracy:100},index:-1};
    if(tier==='tutorial')return available[Math.floor(random()*Math.min(2,available.length))];
    if(tier==='early')return available[Math.floor(random()*available.length)];
    if(random()<(tier==='expert'?.80:.48)){
      return available.reduce((best,item)=>{
        const score=it=>it.skill.power*typeMultiplier(Elements.moveType(it.skill,enemy),Elements.typeOf(player))+(it.skill.heal&&enemy.hp<enemy.maxHp*.38?25:0);
        return score(item)>score(best)?item:best;
      },available[0]);
    }
    return available[Math.floor(random()*available.length)];
  }
  const stageFor=(level)=>level<9?'tutorial':level<20?'early':level<44?'normal':'expert';
  const api=Object.freeze({clamp,bonus,resolve,typeMultiplier,enemyPick,stageFor,stageLimit});
  root.DSMONCombatBalance=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
